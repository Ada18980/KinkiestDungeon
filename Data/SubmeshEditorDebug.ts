let KDSubmeshEditor = false;
let KDSubmeshChosen = "PantLeft";

let SubmeshEditorClosest = -1;
let SubmeshEditorClosestDist = 10000;
/** Buffer for each sg name */
let KDSubmeshEditorBuffers: Map<string, number[]> = new Map();

/** speed of shift slow drag */
let KDSubmeshEditorShiftDragMult = 0.05;

function KDSubmeshEditorWantsGrid(name: string): boolean {
	return KDSubmeshEditor && (name == KDSubmeshChosen || KDSubmeshEditorBuffers.has(name));
}


/**
 * Copies the saved edits for a submesh onto its vertex buffer
 * @returns The saved edits, if there are any
 */
function KDSubmeshEditorApply(name: string, buffer: PIXIBuffer): number[] {
	let edited = KDSubmeshEditor ? KDSubmeshEditorBuffers.get(name) : undefined;
	if (edited && edited.length == buffer.data.length) {
		for (let k = 0; k < edited.length; k++) buffer.data[k] = edited[k];
	}
	return edited;
}

let KDSubmeshEditorGridColor = 0x00ff00;
let KDSubmeshEditorGridHighlight = 0xffffff;

function KDSubmeshEditorScreenX(buffer: PIXIBuffer, i: number): number {
	return -50 + (buffer.data[i]*2 + -( MODELWIDTH*0.25 - MODEL_XOFFSET * 0.5))*.5;
}
function KDSubmeshEditorScreenY(buffer: PIXIBuffer, i: number): number {
	return -50 + (buffer.data[i+1]*2 + -(MODELHEIGHT*0.25))*.5;
}

/** The editor's grid overlay, cleared at the start of each frame it is drawn in */
function KDSubmeshEditorGrid(): PIXIGraphics {
	let id = "submeshEditorGrid";
	let grid = kdpixisprites.get(id) as PIXIGraphics;
	if (!grid || grid.destroyed) {
		grid = new PIXI.Graphics();
		grid.zIndex = 10000;
		kdcanvas.addChild(grid);
		kdpixisprites.set(id, grid);
	}
	if (!kdSpritesDrawn.has(id)) {
		grid.clear();
		grid.visible = true;
		kdSpritesDrawn.set(id, true);
	}
	return grid;
}

/**
 * Draws the grid lines from vertex i of a submesh to its right and lower neighbours,
 * and drags the vertex if it is the closest to the mouse
 */
function KDSubmeshEditorDrawVertex(name: string, buffer: PIXIBuffer, Zoom: number,
	x: number, width: number, y: number, height: number, i: number) {
	let inWindow = (xx: number, yy: number) => xx >= width*.25 && xx <= width*.75 && yy >= height*.25 && yy <= height*.75;
	if (!(KDSubmeshEditor && KDSubmeshChosen == name && Zoom == 1 && inWindow(x, y))) return;

	let xxx = KDSubmeshEditorScreenX(buffer, i);
	let yyy = KDSubmeshEditorScreenY(buffer, i);

	let grid = KDSubmeshEditorGrid();
	grid.lineStyle(2, KDSubmeshEditorGridColor, 0.8);
	if (inWindow(x + 1, y) && x + 1 < width) {
		grid.moveTo(xxx, yyy);
		grid.lineTo(KDSubmeshEditorScreenX(buffer, i + 2), KDSubmeshEditorScreenY(buffer, i + 2));
	}
	if (inWindow(x, y + 1) && y + 1 < height) {
		grid.moveTo(xxx, yyy);
		grid.lineTo(KDSubmeshEditorScreenX(buffer, i + 2*width), KDSubmeshEditorScreenY(buffer, i + 2*width));
	}

	let mx_eff = MouseX;
	let my_eff = MouseY;

	if (KDistEuclidean(mx_eff-xxx, my_eff-yyy) < 50) {
		if (i == SubmeshEditorClosest) {
			SubmeshEditorClosestDist = KDistEuclidean(mx_eff-xxx, my_eff-yyy);

			grid.lineStyle(0);
			grid.beginFill(KDSubmeshEditorGridHighlight, 1);
			grid.drawCircle(xxx, yyy, 6);
			grid.endFill();
			if (mouseDown) {
				MouseClicked = false;
				DisableButtonsOneFrame = true;

				lastGlobalRefresh = CommonTime() - GlobalRefreshInterval + 10;
				let mult = (KDLastKeyTime.ShiftLeft || KDLastKeyTime.ShiftRight) ? KDSubmeshEditorShiftDragMult : 1;
				// x
				buffer.data[i] = buffer.data[i] + (mx_eff - xxx)*MODEL_SCALE*mult;
				// y
				buffer.data[i+1] = buffer.data[i+1] + (my_eff - yyy)*MODEL_SCALE*mult;
				KDSubmeshEditorBuffers.set(name, Array.from(buffer.data));
			}
		} else if (KDistEuclidean(mx_eff-xxx, my_eff-yyy) < SubmeshEditorClosestDist) {
			SubmeshEditorClosestDist = KDistEuclidean(mx_eff-xxx, my_eff-yyy);
			SubmeshEditorClosest = i;
		}
	}
}

/** Discards the edits for a submesh and puts its meshes back to their unedited vertices */
function KDSubmeshEditorReset(name: string) {
	KDSubmeshEditorBuffers.delete(name);
	for (let MC of KDCurrentModels.values()) {
		for (let Container of MC.Containers.values()) {
			let submesh = Container.Submeshes.get(name);
			let buffer = submesh?.mesh?.geometry?.getBuffer('aVertexPosition');
			if (!buffer || submesh.matrix.length != buffer.data.length) continue;
			for (let k = 0; k < submesh.matrix.length; k++) buffer.data[k] = submesh.matrix[k];
			buffer.update();
		}
	}
	KDUpdateAllModels();
}

function KDDrawSubmeshEditorDebug() {
	DrawButtonKDEx("togglesubmesheditor",
		() => {
			KDSubmeshEditor = !KDSubmeshEditor;
			KDUpdateAllModels();
			return true;
		}, true, 510, 5, 100, 40, TextGet("KDWardrobeDebug_SubmeshEditor"), KDBaseWhite);

	if (!KDSubmeshEditor) return;

	if (KDSubmeshEditorBuffers.get(KDSubmeshChosen)) {
		DrawButtonKDEx("exportsubmeshdiff",
			() => {
				let data = KDSubmeshEditorBuffers.get(KDSubmeshChosen).map((a, index) => {
					return a - KDTemplateEmptyMesh[index];
				});
				console.log(data);
				return true;
			}, true, 605, 5, 100, 40, TextGet("KDWardrobeDebug_PrintSMToConsole"), KDBaseWhite);
		DrawButtonKDEx("resetsubmeshlayer",
			() => {
				KDSubmeshEditorReset(KDSubmeshChosen);
				return true;
			}, true, 605, 50, 100, 40, TextGet("KDWardrobeDebug_ResetSMLayer"), KDBaseWhite);
	}

	let CF = KDTextField("KDSubmesh", 10, 60, 480, 30,
		undefined, undefined, "300");
	if (CF.Created) {
		ElementValue("KDSubmesh", KDSubmeshChosen);
		CF.Element.oninput = (_event: any) => {
			let value = ElementValue("KDSubmesh");
			try {
				if (value && value != KDSubmeshChosen) {
					KDSubmeshChosen = value;
					KDUpdateAllModels();
				}
			} catch (err) {
				console.log("Invalid filter");
			}
		};
	}
}
