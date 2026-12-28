// Silhouette for automatic thigh squish algorithm

/** Left and Right are for layers on that side and block the other side's arm and leg. Torso blocks both arms */
type KDSilhouetteSide = "Left" | "Right" | "Torso";
let SILHOUETTESIDES: KDSilhouetteSide[] = ["Left", "Right", "Torso"];

/** Which outline a layer is squished against */
function KDSilhouetteSideFor(layer: string): KDSilhouetteSide {
	return layer.includes("Right") ? "Right" : (layer.includes("Left") ? "Left" : "Torso");
}

/** The block maps each outline uses, as part and side */
let KDSilhouetteSideBlocks: Record<KDSilhouetteSide, [string, string][]> = {
	Left: [["Arm", "Right"], ["Leg", "Right"]],
	Right: [["Arm", "Left"], ["Leg", "Left"]],
	// Arms next to the torso would otherwise count as body, and cloth between them would be pulled toward the arm
	Torso: [["Arm", "Right"], ["Arm", "Left"]],
};

let KDSilhouetteExcludedLayers: Record<string, boolean> = {
	ForeArmRight: true,
	ForeArmLeft: true,
	CrossArmRight: true,
	CrossArmLeft: true,
	ForeHandRight: true,
	ForeHandLeft: true,
};

let KDSilhouetteBodyLayerCache: Record<string, boolean> = null;

function KDGetSilhouetteBodyLayers(): Record<string, boolean> {
	if (!KDSilhouetteBodyLayerCache && ModelDefs.Body) {
		KDSilhouetteBodyLayerCache = {};
		for (let l of Object.values(ModelDefs.Body.Layers)) {
			KDSilhouetteBodyLayerCache[l.Layer] = true;
			/*if (l.SwapLayerPose) {
				for (let swap of Object.values(l.SwapLayerPose)) {
					KDSilhouetteBodyLayerCache[swap] = true;
				}
			}*/
		}
	}
	return KDSilhouetteBodyLayerCache || {};
}

/** Which block map a body layer belongs to, e.g. ArmRight or LegLeft. Empty for torso parts, which are never blocked */
function KDSilhouetteBlockKey(layer: string): string {
	let side = layer.includes("Right") ? "Right" : (layer.includes("Left") ? "Left" : "");
	if (!side) return "";
	if (layer.includes("Leg") || layer.includes("Foot")) return "Leg" + side;
	if (layer.includes("Arm") || layer.includes("Hand") || layer.includes("Shoulder")) return "Arm" + side;
	return "";
}


/** Combined alpha of the body layers, used by auto squish to find real outlines across sprite seams */
interface KDSilhouette {
	/** Copies of the body sprites, with their own erase and displacement filters */
	body: KDCopyLayer,
	/** Block key of each body copy */
	blockKeys: Map<string, string>,
	rts: Record<KDSilhouetteSide, PIXIRenderTexture>,
	/** Heavily blurred copies of rts, for finding baggy clothes outside the body */
	rtsBlur: Record<KDSilhouetteSide, PIXIRenderTexture>,
	blurSprite?: PIXISprite,
	blurFilter?: PIXIFilter,
	/** erase maps for blocking out parts of the body */
	blocks: Map<string, {sprite: PIXISprite, filter: PIXIFilter}>,
	/** Per side, the erase filter for each block key. Only applied to copies of those layers */
	blockFilters: Record<KDSilhouetteSide, Record<string, PIXIFilter>>,
	hash: string,
	/** Set when the outline was re-rendered this frame, so the model containers need to redraw too */
	rendered?: boolean,
	/** Frames spent re-rendering while some body texture wasnt loaded yet */
	retries?: number,
	/** Auto squish maps that use this outline, by squishing layer and side */
	squishSlots: Map<string, KDAutoSquishSlot>,
    
	recheck?: boolean,
	freshKeys?: Set<string>,
}




function KDDestroySilhouette(CC: ContainerInfo) {
	let sil = CC.Silhouette;
	if (!sil) return;
	KDCopyLayerDestroy(sil.body);
	for (let rt of [...Object.values(sil.rts), ...Object.values(sil.rtsBlur)]) {
		if (rt && !rt.destroyed) rt.destroy(true);
	}
	if (sil.blurSprite && !sil.blurSprite.destroyed) sil.blurSprite.destroy();
	for (let slot of sil.squishSlots.values()) {
		if (slot.mapKey) KDAutoSquishMapCache.get(slot.mapKey)?.users.delete(slot);
		KDCopyLayerDestroy(slot.rope);
		KDCopyLayerDestroy(slot.cloth);
	}
	CC.Silhouette = undefined;
}

function KDGetSilhouette(CC: ContainerInfo, Zoom: number): KDSilhouette {
	let w = MODELWIDTH * 2 * Zoom;
	let h = MODELHEIGHT * 2 * Zoom;
	// The baked maps are lower resolution than this anyway
	let res = Math.max(0.25, KDModelResolution * 0.5);
	let sil = CC.Silhouette;
	if (!sil || sil.body.container.destroyed) {
		sil = {
			body: KDNewCopyLayer(),
			blockKeys: new Map(),
			rts: {Left: null, Right: null, Torso: null},
			rtsBlur: {Left: null, Right: null, Torso: null},
			blocks: new Map(),
			blockFilters: {Left: {}, Right: {}, Torso: {}},
			hash: "",
			squishSlots: new Map(),
		};
		CC.Silhouette = sil;
	}
	for (let side of SILHOUETTESIDES) {
		for (let rts of [sil.rts, sil.rtsBlur]) {
			let rt = rts[side];
			if (rt && (rt.destroyed || Math.abs(rt.width - w) > 0.5 || Math.abs(rt.height - h) > 0.5 || rt.resolution != res)) {
				if (!rt.destroyed) rt.destroy(true);
				rt = null;
			}
			if (!rt) {
				rts[side] = PIXI.RenderTexture.create({width: w, height: h, resolution: res, scaleMode: PIXI.SCALE_MODES.LINEAR});
				sil.hash = "";
			}
		}
	}
	sil.body.used.clear();
	for (let slot of sil.squishSlots.values()) {
		slot.used = false;
		slot.masks = [];
		slot.rope.used.clear();
		slot.cloth.used.clear();
	}
	return sil;
}

function KDAddSilhouetteSprite(sil: KDSilhouette, id: string, spr: PIXISprite, filters: PIXIFilter[], layer: string) {
	KDCopyLayerAdd(sil.body, id, spr, filters);
	sil.blockKeys.set(id, KDSilhouetteBlockKey(layer));
}

/** A sprite in map space as seen from a given container, placed so its world transform is identity when that container renders */
function KDGetModelSpaceSprite(CC: ContainerInfo, cont: PIXIContainer, id: string, texture: PIXITexture): PIXISprite {
	let s: PIXISprite = CC.SpriteList.get(id);
	if (!s || s.destroyed || s.parent != cont) {
		if (s && !s.destroyed) s.destroy();
		s = new PIXI.Sprite(texture);
		s.name = id;
		cont.addChild(s);
		CC.SpriteList.set(id, s);
	}
	s.renderable = false;
	if (s.texture != texture) s.texture = texture;
	cont.transform.updateLocalTransform();
	s.transform.setFromMatrix(cont.transform.localTransform.clone().invert());
	CC.SpritesDrawn.set(id, true);
	return s;
}


let KDAutoSquishWaitStart: Map<string, number> = new Map();

/** Attempt to load and give up after 1s if the sprite never loads*/
function KDAutoSquishTexLoading(path: string, tex: PIXITexture): boolean {
	let needsLoading = KDAssetNeedsLoading;
	KDAssetNeedsLoading = false;
	if (tex?.baseTexture?.valid) {
		KDAutoSquishWaitStart.delete(path);
		return false;
	}
	if (!tex && !needsLoading) return false;
	let start = KDAutoSquishWaitStart.get(path);
	if (start == undefined) {
		KDAutoSquishWaitStart.set(path, CommonTime());
		return true;
	}
	return CommonTime() - start < 1000;
}

/** Returns the block map entry for a path, "loading" while it loads, or null if the file doesnt exist */
function KDGetSilhouetteBlock(sil: KDSilhouette, path: string): {sprite: PIXISprite, filter: PIXIFilter} | "loading" {
	let entry = sil.blocks.get(path);
	if (entry) {
		// Looking it up keeps the cached render texture from being culled
		let tex = KDTex(path)?.baseTexture?.valid ? KDGetOrMakeRenderTexture(path, false, "silblock", undefined, true, false) : null;
		if (tex && entry.sprite.texture == tex && KDSpriteAlive(entry.sprite)) return entry;
		sil.blocks.delete(path);
		if (!entry.sprite.destroyed) entry.sprite.destroy();
		entry.filter.destroy();
		sil.hash = "";
	}
	let base = KDTex(path);
	if (!base?.baseTexture?.valid) return KDAutoSquishTexLoading(path, base) ? "loading" : null;
	let tex = KDGetOrMakeRenderTexture(path, false, "silblock", undefined, true, false);
	if (!tex) return "loading";
	let spr = new PIXI.Sprite(tex);
	sil.body.container.addChild(spr);
	let filter = new EraseFilter(spr);
	filter.multisample = 0;
	entry = {sprite: spr, filter: filter};
	sil.blocks.set(path, entry);
	return entry;
}

/** Picks the arm and leg block maps for a side. Returns true if one is still loading */
function KDUpdateSilhouetteBlocks(sil: KDSilhouette, side: KDSilhouetteSide, Zoom: number, Poses: Record<string, boolean>): boolean {
	let loading = false;
	let filters: Record<string, PIXIFilter> = {};
	let parts: Record<string, [string[], string]> = {Arm: [ARMPOSES, "Free"], Leg: [LEGPOSES, "Spread"]};
	for (let [part, blockedSide] of KDSilhouetteSideBlocks[side]) {
		let [poses, fallback] = parts[part];
		let base = "DisplacementMaps/Block" + part + blockedSide;
		let pose = poses.find((pp) => {return Poses[pp];}) || fallback;
		let found: {sprite: PIXISprite, filter: PIXIFilter} = null;
		for (let path of (pose != fallback ? [base + pose + ".png", base + fallback + ".png"] : [base + fallback + ".png"])) {
			let entry = KDGetSilhouetteBlock(sil, path);
			if (entry == "loading") {
				loading = true;
				break;
			}
			if (entry) {
				found = entry;
				break;
			}
		}
		if (found) {
			found.sprite.renderable = false;
			found.sprite.position.set(0, 0);
			found.sprite.scale.set(Zoom, Zoom);
			filters[part + blockedSide] = found.filter;
		}
	}
	sil.blockFilters[side] = filters;
	return loading;
}

/** true if the outline hasn't loaded yet */
function KDRenderSilhouette(CC: ContainerInfo, sil: KDSilhouette, Zoom: number, Poses: Record<string, boolean>): boolean {
	KDCopyLayerPrune(sil.body);
	for (let id of [...sil.blockKeys.keys()]) {
		if (!sil.body.sprites.has(id)) sil.blockKeys.delete(id);
	}
	sil.rendered = false;
	let loading = false;
	for (let side of SILHOUETTESIDES) {
		if (KDUpdateSilhouetteBlocks(sil, side, Zoom, Poses)) loading = true;
	}

	let main = CC.Container;
	let body = KDCopyLayerHash(sil.body);
	let hash = body.hash + [...sil.blockKeys.values()].join(",") + "|"
		+ main.angle + "," + main.pivot.x + "," + main.pivot.y + "," + main.x + "," + main.y + "," + Zoom
		+ SILHOUETTESIDES.map((side) => {
			return "," + Object.entries(sil.blockFilters[side]).map(([k, bf]) => {return k + (bf as EraseFilter).maskSprite?._texture?.baseTexture?.uid;}).join("/");
		}).join("");
	let recheck = sil.recheck;
	sil.recheck = false;
	let hashChanged = hash != sil.hash;
	if (!hashChanged && !recheck) return loading;
	sil.hash = hash;
	if (body.ready) sil.retries = 0;
	else if ((sil.retries = (sil.retries || 0) + 1) < 60) {
		sil.hash = "";
		loading = true;
	}

	for (let side of SILHOUETTESIDES) {
		for (let [k, bf] of Object.entries(sil.blockFilters[side])) {
			let mask: PIXISprite = (bf as any).maskSprite;
			if (mask && !KDSpriteAlive(mask)) delete sil.blockFilters[side][k];
		}
	}

	KDUpdateContainerTransform(main);
	for (let sg of CC.SpriteGroups.values()) {
		KDUpdateContainerTransform(sg);
	}
	for (let side of SILHOUETTESIDES) {
        // block out arms and legs from respective silhouettes
		KDCopyLayerRender(sil.body, main, sil.rts[side], (id) => {
			let key = sil.blockKeys.get(id);
			return key ? sil.blockFilters[side][key] : undefined;
		});
	}

	if (!sil.blurSprite || sil.blurSprite.destroyed) {
		sil.blurSprite = new PIXI.Sprite(sil.rts.Left);
	}
	if (!sil.blurFilter) {
		sil.blurFilter = new PIXI.filters.BlurFilter(1, 4, 1, 9);
		sil.blurFilter.multisample = 0;
	}
	(sil.blurFilter as any).blur = KDAutoSquishBaggyMax * Zoom;
	sil.blurSprite.filters = [sil.blurFilter];
	for (let side of SILHOUETTESIDES) {
		sil.blurSprite.texture = sil.rts[side];
		PIXIapp.renderer.render(sil.blurSprite, {renderTexture: sil.rtsBlur[side], clear: true});
	}
	sil.rendered = true;
	if (hashChanged) sil.recheck = true;
	return loading;
}

function KDUpdateContainerTransform(container: PIXIContainer) {
	if (!container || container.destroyed) return;
	let cache = container.enableTempParent();
	container.updateTransform();
	container.disableTempParent(cache);
}


/** Draw copies onto a silhouette for rope squish purposes */
interface KDCopyLayer {
	container: PIXIContainer,
	sprites: Map<string, PIXISprite>,
	filters: Map<string, PIXIFilter[]>,
	used: Set<string>,
}

function KDNewCopyLayer(): KDCopyLayer {
	let container = new PIXI.Container();
	container.sortableChildren = true;
	return {container: container, sprites: new Map(), filters: new Map(), used: new Set()};
}

function KDCopyLayerAdd(cl: KDCopyLayer, id: string, spr: PIXISprite, filters: PIXIFilter[]) {
	let s = cl.sprites.get(id);
	if (!s || s.destroyed) {
		s = new PIXI.Sprite(spr.texture);
		cl.sprites.set(id, s);
		cl.container.addChild(s);
	}
	s.texture = spr.texture;
	s.anchor.x = spr.anchor.x;
	s.anchor.y = spr.anchor.y;
	s.position.x = spr.position.x;
	s.position.y = spr.position.y;
	s.scale = spr.scale;
	s.rotation = spr.rotation;
	s.zIndex = spr.zIndex;
	s.alpha = 1;
	s.renderable = true;
	cl.filters.set(id, filters);
	cl.used.add(id);
}

function KDCopyLayerPrune(cl: KDCopyLayer) {
	for (let [id, s] of [...cl.sprites.entries()]) {
		if (!cl.used.has(id)) {
			cl.sprites.delete(id);
			cl.filters.delete(id);
			if (!s.destroyed) s.destroy();
		}
	}
}

/** Everything that changes how the copies render. Not ready if a texture or mask is still loading */
function KDCopyLayerHash(cl: KDCopyLayer): {hash: string, ready: boolean} {
	let hash = "";
	let ready = true;
	for (let [id, s] of cl.sprites.entries()) {
		let bt = s.texture?.baseTexture;
		if (!bt?.valid) ready = false;
		hash += id + "," + s.x + "," + s.y + "," + s.rotation + "," + s.scale.x + "," + s.scale.y + "," + s.anchor.x + "," + s.anchor.y + "," + bt?.uid + ",";
		for (let f of (cl.filters.get(id) || [])) {
			let mask: PIXISprite = (f as any).maskSprite;
			if (mask && (!KDSpriteAlive(mask) || !mask._texture?.baseTexture?.valid)) ready = false;
			hash += mask?._texture?.baseTexture?.uid + "/";
		}
		hash += ";";
	}
	return {hash: hash, ready: ready};
}

/** extra adds one more filter per copy, by id */
function KDCopyLayerRender(cl: KDCopyLayer, main: PIXIContainer, rt: PIXIRenderTexture, extra?: (id: string) => PIXIFilter) {
	cl.container.angle = main.angle;
	cl.container.pivot.copyFrom(main.pivot);
	cl.container.position.copyFrom(main.position);
	cl.container.scale.copyFrom(main.scale);
	for (let [id, s] of cl.sprites.entries()) {
		let filters = (cl.filters.get(id) || []).filter((f) => {
			let mask: PIXISprite = (f as any).maskSprite;
			return !mask || KDSpriteAlive(mask);
		});
		let ef = extra ? extra(id) : undefined;
		if (ef) filters.push(ef);
		s.filters = filters.length > 0 ? filters : null;
	}
	PIXIapp.renderer.render(cl.container, {renderTexture: rt, clear: true});
}

function KDCopyLayerDestroy(cl: KDCopyLayer) {
	if (!cl.container.destroyed) cl.container.destroy({children: true});
	cl.sprites.clear();
	cl.filters.clear();
}

/** One squishing layer on one side: what it squishes, and the baked map for it */
interface KDAutoSquishSlot {
	side: KDSilhouetteSide,
	innerRadius: number,
	/** Sideways and vertical multipliers, relative to the body */
	scaleX: number,
	scaleY: number,
	/** The blurred squishing sprite */
	rope: KDCopyLayer,
	/** Every layer it squishes, combined */
	cloth: KDCopyLayer,
	used: boolean,
	/** Map sprites in the model containers, swapped to the map once baked */
	masks: PIXISprite[],
	map: PIXIRenderTexture,
	encScale: number,
	encBias: number,
	mapKey?: string,

	retries?: number,
}

let KDAutoSquishMapCache: Map<string, {rt: PIXIRenderTexture, encScale: number, encBias: number, lastUsed: number, users: Set<KDAutoSquishSlot>}> = new Map();
let KDAutoSquishMapLastCull = 0;

function KDCullAutoSquishMaps() {
	let now = CommonTime();
	if (now - KDAutoSquishMapLastCull < 10000) return;
	KDAutoSquishMapLastCull = now;
	for (let [key, entry] of [...KDAutoSquishMapCache.entries()]) {
		if (now - entry.lastUsed > KDAutoSquishMapCullTime) {
			KDAutoSquishMapCache.delete(key);
			if (!entry.rt.destroyed) entry.rt.destroy(true);
		}
	}
}

/** Keeps a cap on maps to keep it from growing too fast */
function KDEvictAutoSquishMaps() {
	if (KDAutoSquishMapCache.size <= KDAutoSquishMapMax) return;
	let free = [...KDAutoSquishMapCache.entries()].filter(([_key, entry]) => {return entry.users.size == 0;});
	free.sort((a, b) => {return a[1].lastUsed - b[1].lastUsed;});
	for (let [key, entry] of free) {
		if (KDAutoSquishMapCache.size <= KDAutoSquishMapMax) break;
		KDAutoSquishMapCache.delete(key);
		if (!entry.rt.destroyed) entry.rt.destroy(true);
	}
}

function KDGetAutoSquishSlot(sil: KDSilhouette, id: string, side: KDSilhouetteSide, innerRadius: number, scaleX: number = 1, scaleY: number = 1): KDAutoSquishSlot {
	let slot = sil.squishSlots.get(id);
	if (!slot) {
		slot = {
			side: side,
			innerRadius: innerRadius,
			scaleX: scaleX,
			scaleY: scaleY,
			rope: KDNewCopyLayer(),
			cloth: KDNewCopyLayer(),
			used: true,
			masks: [],
			map: null,
			encScale: 1,
			encBias: 0,
		};
		sil.squishSlots.set(id, slot);
	}
	slot.used = true;
	slot.innerRadius = innerRadius;
	slot.scaleX = scaleX;
	slot.scaleY = scaleY;
	return slot;
}

function KDAutoSquishAddRope(slot: KDAutoSquishSlot, spr: PIXISprite) {
	// Every container gets its own copy of the same sprite, one is enough
	KDCopyLayerAdd(slot.rope, "rope", spr, []);
}

function KDAutoSquishAddCloth(slot: KDAutoSquishSlot, id: string, spr: PIXISprite, filters: PIXIFilter[]) {
	KDCopyLayerAdd(slot.cloth, id, spr, filters);
}

/** The slot's map as seen from a container. Holds a placeholder of the same size until baked */
function KDGetAutoSquishMask(CC: ContainerInfo, sil: KDSilhouette, slot: KDAutoSquishSlot, slotId: string, cont: PIXIContainer, key: string): PIXISprite {
	let s = KDGetModelSpaceSprite(CC, cont, "asq_map_" + slotId + "_" + key, slot.map && !slot.map.destroyed ? slot.map : sil.rts[slot.side]);
	slot.masks.push(s);
	return s;
}

let KDAutoSquishFloat: boolean = undefined;

/** Half float maps keep the offsets precise, 8 bit only has a few pixels per step at this range */
function KDAutoSquishUseFloat(): boolean {
	if (KDAutoSquishFloat == undefined) {
		let r = PIXIapp.renderer as any;
		KDAutoSquishFloat = r?.context?.webGLVersion == 2 && !!r.gl?.getExtension("EXT_color_buffer_float");
	}
	return KDAutoSquishFloat;
}

let KDAutoSquishScratch: {rope: PIXIRenderTexture, cloth: PIXIRenderTexture, tmp: PIXIRenderTexture} = {rope: null, cloth: null, tmp: null};
let KDAutoSquishMesh: PIXIMesh = null;
let KDAutoSquishMeshSize = "";
let KDAutoSquishBakeShader: any = null;
let KDAutoSquishBlurShader: any = null;

function KDAutoSquishMapRT(w: number, h: number, res: number, float: boolean): PIXIRenderTexture {
	return PIXI.RenderTexture.create(float
		? {width: w, height: h, resolution: res, scaleMode: PIXI.SCALE_MODES.LINEAR, type: PIXI.TYPES.HALF_FLOAT, format: PIXI.FORMATS.RGBA}
		: {width: w, height: h, resolution: res, scaleMode: PIXI.SCALE_MODES.LINEAR});
}

function KDAutoSquishGetScratch(name: "rope" | "cloth" | "tmp", w: number, h: number, res: number, float: boolean): PIXIRenderTexture {
	let rt = KDAutoSquishScratch[name];
	if (rt && (rt.destroyed || Math.abs(rt.width - w) > 0.5 || Math.abs(rt.height - h) > 0.5 || rt.resolution != res)) {
		if (!rt.destroyed) rt.destroy(true);
		rt = null;
	}
	if (!rt) {
		rt = float ? KDAutoSquishMapRT(w, h, res, true)
			: PIXI.RenderTexture.create({width: w, height: h, resolution: res, scaleMode: PIXI.SCALE_MODES.LINEAR});
		KDAutoSquishScratch[name] = rt;
	}
	return rt;
}

/** A quad covering the whole map */
function KDAutoSquishGetMesh(w: number, h: number): PIXIMesh {
	if (!KDAutoSquishBakeShader) {
		KDAutoSquishBakeShader = PIXI.Shader.from(autosquishmapvertex, autosquishbakefragment, {
			bodySampler: PIXI.Texture.EMPTY,
			bodyBlurSampler: PIXI.Texture.EMPTY,
			ropeSampler: PIXI.Texture.EMPTY,
			clothSampler: PIXI.Texture.EMPTY,
			texel: new Float32Array([0, 0]),
			innerRadius: 0,
			outerRadius: 0,
			baggyReach: 0,
			baggySigma: 1,
			baggyStrength: 0,
			baggyUp: 0,
			baggyDown: 0,
			bodyRot: new Float32Array([1, 0]),
			squishScale: new Float32Array([1, 1]),
			baggyFalloff: 1,
			encScale: 1,
			encBias: 0,
		});
		KDAutoSquishBlurShader = PIXI.Shader.from(autosquishmapvertex, autosquishblurfragment, {
			src: PIXI.Texture.EMPTY,
			dir: new Float32Array([0, 0]),
		});
	}
	let size = w + "," + h;
	if (!KDAutoSquishMesh || KDAutoSquishMesh.destroyed || KDAutoSquishMeshSize != size) {
		if (KDAutoSquishMesh && !KDAutoSquishMesh.destroyed) KDAutoSquishMesh.destroy();
		let geometry = new PIXI.Geometry()
			.addAttribute("aVertexPosition", [0, 0, w, 0, w, h, 0, h], 2)
			.addAttribute("aUV", [0, 0, 1, 0, 1, 1, 0, 1], 2)
			.addIndex([0, 1, 2, 0, 2, 3]);
		KDAutoSquishMesh = new PIXI.Mesh(geometry, KDAutoSquishBakeShader);
		KDAutoSquishMesh.state.blend = false;
		KDAutoSquishMeshSize = size;
	}
	return KDAutoSquishMesh;
}

function KDBakeAutoSquishMap(CC: ContainerInfo, sil: KDSilhouette, slot: KDAutoSquishSlot, Zoom: number, target?: PIXIRenderTexture): {rt: PIXIRenderTexture, encScale: number, encBias: number} {
	let w = MODELWIDTH * 2 * Zoom;
	let h = MODELHEIGHT * 2 * Zoom;
	let res = Math.max(0.0625, KDModelResolution * KDAutoSquishMapResolution);
	let float = KDAutoSquishUseFloat();
	let reach = KDAutoSquishBaggyMax * Zoom;
	// 8 bit has to fit the largest offset around 0.5
	let encScale = float ? 1 : 2 * (slot.innerRadius + reach * Math.max(1, KDAutoSquishBaggyStrength))
		* Math.max(1, Math.abs(slot.scaleX), Math.abs(slot.scaleY));
	let encBias = float ? 0 : 0.5;

	KDUpdateContainerTransform(CC.Container);
	for (let sg of CC.SpriteGroups.values()) {
		KDUpdateContainerTransform(sg);
	}
	let rope = KDAutoSquishGetScratch("rope", w, h, res, false);
	let cloth = KDAutoSquishGetScratch("cloth", w, h, res, false);
	let tmp = KDAutoSquishGetScratch("tmp", w, h, res, float);
	KDCopyLayerRender(slot.rope, CC.Container, rope);
	KDCopyLayerRender(slot.cloth, CC.Container, cloth);

	let mesh = KDAutoSquishGetMesh(w, h);
	let map = target || KDAutoSquishMapRT(w, h, res, float);

	let u = KDAutoSquishBakeShader.uniforms;
	u.bodySampler = sil.rts[slot.side];
	u.bodyBlurSampler = sil.rtsBlur[slot.side];
	u.ropeSampler = rope;
	u.clothSampler = cloth;
	u.texel[0] = 1 / w;
	u.texel[1] = 1 / h;
	u.innerRadius = slot.innerRadius;
	u.outerRadius = slot.innerRadius * KDAutoSquishOuterRatio;
	u.baggyReach = reach;
	u.baggySigma = reach * 0.5;
	u.baggyStrength = KDAutoSquishBaggyStrength;
	u.baggyUp = KDAutoSquishBaggyUp;
	u.baggyDown = KDAutoSquishBaggyDown;
	u.bodyRot[0] = Math.cos(CC.Container.rotation);
	u.bodyRot[1] = Math.sin(CC.Container.rotation);
	u.squishScale[0] = slot.scaleX;
	u.squishScale[1] = slot.scaleY;
	u.baggyFalloff = Math.max(1, KDAutoSquishBaggyFalloff * Zoom);
	u.encScale = encScale;
	u.encBias = encBias;
	mesh.shader = KDAutoSquishBakeShader;
	PIXIapp.renderer.render(mesh, {renderTexture: map, clear: true});

	// Two pass blur, map -> tmp -> map
	let step = KDAutoSquishMapBlur * Zoom / 4;
	mesh.shader = KDAutoSquishBlurShader;
	KDAutoSquishBlurShader.uniforms.src = map;
	KDAutoSquishBlurShader.uniforms.dir[0] = step / w;
	KDAutoSquishBlurShader.uniforms.dir[1] = 0;
	PIXIapp.renderer.render(mesh, {renderTexture: tmp, clear: true});
	KDAutoSquishBlurShader.uniforms.src = tmp;
	KDAutoSquishBlurShader.uniforms.dir[0] = 0;
	KDAutoSquishBlurShader.uniforms.dir[1] = step / h;
	PIXIapp.renderer.render(mesh, {renderTexture: map, clear: true});

	return {rt: map, encScale: encScale, encBias: encBias};
}

/** Bakes or looks up the map for every slot used this draw. Loading means a slot is waiting on textures and should be redrawn */
function KDBakeAutoSquish(CC: ContainerInfo, sil: KDSilhouette, Zoom: number): {changed: boolean, loading: boolean} {
	KDCullAutoSquishMaps();
	let changed = false;
	let recheck = sil.freshKeys;
	sil.freshKeys = undefined;
	let loading = false;
	for (let [id, slot] of [...sil.squishSlots.entries()]) {
		if (!slot.used) {
			if (slot.mapKey) KDAutoSquishMapCache.get(slot.mapKey)?.users.delete(slot);
			KDCopyLayerDestroy(slot.rope);
			KDCopyLayerDestroy(slot.cloth);
			sil.squishSlots.delete(id);
			continue;
		}
		KDCopyLayerPrune(slot.rope);
		KDCopyLayerPrune(slot.cloth);
		let rope = KDCopyLayerHash(slot.rope);
		let cloth = KDCopyLayerHash(slot.cloth);
		let ready = rope.ready && cloth.ready;
		if (ready) slot.retries = 0;
		else if ((slot.retries = (slot.retries || 0) + 1) < 60) loading = true;
		if (ready && slot.rope.sprites.size > 0) {
			let key = [slot.side, slot.innerRadius, slot.scaleX, slot.scaleY, Zoom, KDModelResolution, KDAutoSquishMapResolution, KDAutoSquishMapBlur,
				KDAutoSquishBaggyMax, KDAutoSquishBaggyStrength, KDAutoSquishBaggyUp, KDAutoSquishBaggyDown, KDAutoSquishBaggyFalloff,
				CC.Container.angle, CC.Container.pivot.x, CC.Container.pivot.y, CC.Container.x, CC.Container.y, CC.Container.scale.x, CC.Container.scale.y,
				sil.hash, rope.hash, cloth.hash].join("|");
			let entry = KDAutoSquishMapCache.get(key);
			let redo = !!entry && !entry.rt.destroyed && !!recheck?.has(key);
			if (!entry || entry.rt.destroyed || redo) {
				if (redo) changed = true;
				else {
					if (!sil.freshKeys) sil.freshKeys = new Set();
					sil.freshKeys.add(key);
				}
                
				//  existing map has the right size to bake into
				let baked = KDBakeAutoSquishMap(CC, sil, slot, Zoom, redo ? entry.rt : undefined);
				entry = {rt: baked.rt, encScale: baked.encScale, encBias: baked.encBias, lastUsed: CommonTime(), users: entry?.users || new Set()};
				KDAutoSquishMapCache.set(key, entry);
			}
			entry.lastUsed = CommonTime();
			if (slot.mapKey != key) {
				if (slot.mapKey) KDAutoSquishMapCache.get(slot.mapKey)?.users.delete(slot);
				slot.mapKey = key;
			}
			entry.users.add(slot);
			if (slot.map != entry.rt) {
				slot.map = entry.rt;
				changed = true;
			}
			slot.encScale = entry.encScale;
			slot.encBias = entry.encBias;
		}
		for (let mask of slot.masks) {
			if (!mask.destroyed && slot.map && !slot.map.destroyed && mask.texture != slot.map) mask.texture = slot.map;
		}
	}
	KDEvictAutoSquishMaps();
	return {changed: changed, loading: loading};
}
