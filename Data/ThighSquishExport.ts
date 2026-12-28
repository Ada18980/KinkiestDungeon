// Turns baked auto squish maps into regular displacement maps, so items can ship a DisplacementSprite instead
// this function was AI generated, it is not actually part of the game
// Usage: KDExportThighSquish(item: string, pose: string)

// A dev tool, so it only exists when the game is served from this computer
if (["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) {

	/** Size of the model images */
	let KDModelImageWidth = 2480;
	let KDModelImageHeight = 3508;

	/** Combines the maps of up to three outline sides into one displacement map in model image space */
	let thighsquishexportfragment = `
	precision highp float;
	varying vec2 vUV;
	uniform sampler2D map0;
	uniform sampler2D map1;
	uniform sampler2D map2;
	// where each side's squished layers are, picks the side per pixel
	uniform sampler2D cloth0;
	uniform sampler2D cloth1;
	uniform sampler2D cloth2;
	uniform vec3 encScale;
	uniform vec3 encBias;
	uniform float count;
	// output uv to map uv
	uniform mat3 toMap;
	// map offset to model image offset
	uniform mat2 toModel;
	uniform float amount;
	// 1 = write the offset length instead, to size the amount
	uniform float measure;
	// the layer's own displacement map, applied before the squish, so the export does both
	uniform sampler2D baseMap;
	uniform float baseAmount;
	uniform vec2 imageSize;

	vec2 offsetOf(sampler2D m, float s, float b, vec2 uv) {
	    return toModel * ((texture2D(m, uv).xy - b) * s);
	}

	void main(void)
	{
	    vec2 uv = (toMap * vec3(vUV, 1.0)).xy;
	    vec2 off = vec2(0.0);
	    if (uv.x >= 0.0 && uv.y >= 0.0 && uv.x <= 1.0 && uv.y <= 1.0) {
	        vec2 o0 = offsetOf(map0, encScale.x, encBias.x, uv);
	        if (count < 1.5) {
	            off = o0;
	        } else {
	            vec2 o1 = offsetOf(map1, encScale.y, encBias.y, uv);
	            vec2 o2 = count > 2.5 ? offsetOf(map2, encScale.z, encBias.z, uv) : vec2(0.0);
	            float w0 = texture2D(cloth0, uv).a;
	            float w1 = texture2D(cloth1, uv).a;
	            float w2 = count > 2.5 ? texture2D(cloth2, uv).a : 0.0;
	            float wsum = w0 + w1 + w2;
	            if (wsum > 0.01) {
	                off = (o0 * w0 + o1 * w1 + o2 * w2) / wsum;
	            } else {
	                off = o0;
	                if (length(o1) > length(off)) off = o1;
	                if (length(o2) > length(off)) off = o2;
	            }
	        }
	    }
	    if (baseAmount > 0.0) {
	        // The squish samples p + off, and that point was moved by the old map first
	        vec4 b = texture2D(baseMap, vUV + off / imageSize);
	        off += baseAmount * (b.xy - 0.5 * b.a);
	    }
	    if (measure > 0.5) {
	        gl_FragColor = vec4(clamp(length(off) / amount, 0.0, 1.0), 0.0, 0.0, 1.0);
	        return;
	    }
	    // DisplaceFilter reads amount * (rg - 0.5 * a) from the premultiplied map, so no offset = no alpha
	    float a = clamp(length(off) * 2.0, 0.0, 1.0);
	    vec2 rg = clamp(0.5 + off / amount, 0.0, 1.0);
	    gl_FragColor = vec4(rg * a, 0.0, a);
	}
	`;

	let KDThighSquishExportShader: any = null;

	/** Every export this session by item and layer, so the printed code covers all poses exported so far */
	let KDThighSquishExports: Record<string, Record<string, KDThighSquishEntry>> = {};
	/** replaces is the layer's own DisplacementSprite, which got combined into this map */
	type KDThighSquishEntry = {amount: number, poses: string[], sprite: string, layers: string[], replaces?: string};
	/** Model source files as edited this session. Read from the server once, so later exports build on earlier ones without a rebuild */
	let KDThighSquishSources: Record<string, string> = {};
	/** Every file exported this session, so the latest zip has all of them */
	let KDThighSquishFiles: Record<string, Uint8Array> = {};

	/** Forgets this session's exports and edits, the next export reads the source files again */
	function KDThighSquishReset() {
		KDThighSquishExports = {};
		KDThighSquishSources = {};
		KDThighSquishFiles = {};
		(window as any).KDThighSquishExports = KDThighSquishExports;
	}

	/** download saves a PNG file instead of using the clipboard */
	async function KDCopyTextureToClipboard(src: PIXITexture | PIXIContainer, width: number = KDModelImageWidth, height: number = KDModelImageHeight, download: boolean = true, name: string = "export.png"): Promise<HTMLCanvasElement> {
		let rt = PIXI.RenderTexture.create({width: width, height: height, resolution: 1});
		let spr: PIXISprite = null;
		if (src instanceof PIXI.Texture) {
			spr = new PIXI.Sprite(src);
			spr.width = width;
			spr.height = height;
		}
		PIXIapp.renderer.render(spr || src as PIXIContainer, {renderTexture: rt, clear: true});
		let canvas = PIXIapp.renderer.extract.canvas(rt) as HTMLCanvasElement;
		rt.destroy(true);
		if (spr) spr.destroy();
		if (download) {
			KDDownloadCanvas(canvas, name);
			return canvas;
		}
		let blob: Blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
		try {
			// Clipboard only works while the page has focus, which it doesnt while typing in devtools
			if (!document.hasFocus()) {
				console.log("Click the game window to copy the image");
				await new Promise((resolve) => window.addEventListener("focus", resolve, {once: true}));
			}
			await navigator.clipboard.write([new (window as any).ClipboardItem({"image/png": blob})]);
			console.log("Copied " + width + "x" + height + " image to clipboard");
		} catch (e) {
			console.error("Clipboard write failed, use KDDownloadCanvas on the returned canvas instead", e);
		}
		return canvas;
	}

	/** Saves a blob as a file download */
	function KDDownloadBlob(blob: Blob, name: string) {
		let link = document.createElement("a");
		link.download = name;
		link.href = URL.createObjectURL(blob);
		link.click();
		setTimeout(() => URL.revokeObjectURL(link.href), 10000);
	}

	/** PNG file bytes of a render texture */
	async function KDRenderTextureToPNG(rt: PIXIRenderTexture): Promise<Uint8Array> {
		let canvas = PIXIapp.renderer.extract.canvas(rt) as HTMLCanvasElement;
		let blob: Blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
		return new Uint8Array(await blob.arrayBuffer());
	}

	/** Saves a canvas as a PNG download */
	function KDDownloadCanvas(canvas: HTMLCanvasElement, name: string = "export.png") {
		let link = document.createElement("a");
		link.download = name;
		link.href = canvas.toDataURL("image/png");
		link.click();
	}

	function KDThighSquishGetShader() {
		if (!KDThighSquishExportShader) {
			KDThighSquishExportShader = PIXI.Shader.from(autosquishmapvertex, thighsquishexportfragment, {
				map0: PIXI.Texture.EMPTY,
				map1: PIXI.Texture.EMPTY,
				map2: PIXI.Texture.EMPTY,
				cloth0: PIXI.Texture.EMPTY,
				cloth1: PIXI.Texture.EMPTY,
				cloth2: PIXI.Texture.EMPTY,
				encScale: new Float32Array([1, 1, 1]),
				encBias: new Float32Array([0, 0, 0]),
				count: 1,
				toMap: new Float32Array(9),
				toModel: new Float32Array(4),
				amount: 1,
				measure: 0,
				baseMap: PIXI.Texture.EMPTY,
				baseAmount: 0,
				imageSize: new Float32Array([KDModelImageWidth, KDModelImageHeight]),
			});
		}
		return KDThighSquishExportShader;
	}

	function KDThighSquishRender(width: number, height: number): PIXIRenderTexture {
		let out = PIXI.RenderTexture.create({width: width, height: height, resolution: 1});
		let mesh = KDAutoSquishGetMesh(width, height);
		mesh.shader = KDThighSquishGetShader();
		PIXIapp.renderer.render(mesh, {renderTexture: out, clear: true});
		return out;
	}

	/**
	 * Exports the baked auto squish of every AutoThighSquishLayers layer on an item as DisplacementMaps PNGs for one pose,
	 * then prints the layer code to use them. Put the character in that pose and wearing the item first.
	 * Run it once per pose, the printed code includes every pose exported so far.
	 * @param item - Model name, e.g. "RopeHarness"
	 * @param pose - The pose the maps are for, e.g. "Kneel". Becomes part of the file name and DisplacementPoses. "" exports one invariant map for every pose
	 * @param amount - DisplaceAmount. Default is measured from the map, and reused for later poses of the same layer
	 * @param download - Saves a zip with the maps under DisplacementMaps/, to unzip into the game folder. false copies each map to the clipboard instead
	 */
	async function KDExportThighSquish(item: string, pose: string, C: Character = KinkyDungeonPlayer, amount?: number, download: boolean = true, containerID?: string): Promise<string> {
		let MC = KDCurrentModels.get(C);
		if (!MC) {
			console.error("No models for that character");
			return "";
		}
		let m = MC.Models.get(item);
		if (!m) {
			console.error("The character isnt wearing " + item);
			return "";
		}
		if (pose && !MC.Poses[pose]) {
			console.error("Put the character in " + pose + " first. Current poses: " + Object.keys(MC.Poses).filter((p) => {return MC.Poses[p];}).join(", "));
			return "";
		}
		let CC: ContainerInfo = null;
		for (let [id, cc] of MC.Containers.entries()) {
			if ((!containerID || id == containerID) && cc.Silhouette?.squishSlots.size > 0) {
				CC = cc;
				break;
			}
		}
		if (!CC) {
			console.error("No container with auto squish maps");
			return "";
		}

		KDUpdateContainerTransform(CC.Container);
		for (let sg of CC.SpriteGroups.values()) {
			KDUpdateContainerTransform(sg);
		}
		CC.Container.transform.updateLocalTransform();
		let L = CC.Container.transform.localTransform;
		let W = KDModelImageWidth;
		let H = KDModelImageHeight;

		if (!KDThighSquishExports[item]) KDThighSquishExports[item] = {};
		let files: Record<string, Uint8Array> = {};
		for (let l of Object.values(m.Layers)) {
			if (!l.AutoThighSquishLayers) continue;
			let prefix = "asq_" + m.Name + "," + l.Name + "_";
			let slots = [...CC.Silhouette.squishSlots.entries()].filter(([id, slot]) => {
				return id.startsWith(prefix) && slot.map && !slot.map.destroyed;
			}).map(([id, slot]) => {return slot;});
			if (slots.length == 0) {
				console.log(l.Name + ": no baked map in this pose, skipped");
				continue;
			}

			let map0 = slots[0].map;
			let w = map0.width;
			let h = map0.height;
			let Zoom = w / (MODELWIDTH * 2);
			// Model image pixel * Zoom is container space, the container transform takes it to map space
			let toMap = new Float32Array([
				L.a * W * Zoom / w, L.b * W * Zoom / h, 0,
				L.c * H * Zoom / w, L.d * H * Zoom / h, 0,
				L.tx / w, L.ty / h, 1,
			]);
			let det = (L.a * L.d - L.b * L.c) * Zoom;
			let toModel = new Float32Array([L.d / det, -L.b / det, -L.c / det, L.a / det]);

			let u = KDThighSquishGetShader().uniforms;

			// A layer can only have one DisplacementSprite, so its own map gets combined into the export
			let base: PIXIRenderTexture = null;
			let replaces: string = undefined;
			u.baseAmount = 0;
			u.baseMap = PIXI.Texture.EMPTY;
			if (l.DisplacementSprite) {
				let sameLayers = !l.DisplaceLayerGroups && l.DisplaceLayers
					&& Object.keys(l.DisplaceLayers).sort().join(",") == Object.keys(l.AutoThighSquishLayers).sort().join(",");
				if (!sameLayers) {
					console.warn(l.Name + ": its DisplacementSprite \"" + l.DisplacementSprite + "\" displaces other layers than the squish, can't combine them");
					continue;
				}
				replaces = l.DisplacementSprite;
				let active = (!l.DisplacementPoses || l.DisplacementPoses.some((p) => {return MC.Poses[p];}))
					&& (!l.DisplacementPosesExclude || l.DisplacementPosesExclude.every((p) => {return !MC.Poses[p];}))
					&& !(l.CancelDisplacementPoses && l.CancelDisplacementPoses.some((p) => {return MC.Poses[p];}));
				if (active) {
					let path = ModelLayerStringCustom(m, l, MC.Poses, l.DisplacementSprite, "DisplacementMaps", false,
						l.DisplacementInvariant, l.DisplacementMorph, l.NoAppendDisplacement);
					let tex = KDTex(path);
					if (!tex?.baseTexture?.valid) {
						console.warn(l.Name + ": " + path + " isnt loaded, skipped");
						continue;
					}
					base = PIXI.RenderTexture.create({width: W, height: H, resolution: 1});
					let spr = new PIXI.Sprite(tex);
					PIXIapp.renderer.render(spr, {renderTexture: base, clear: true});
					spr.destroy();
					u.baseMap = base;
					u.baseAmount = l.DisplaceAmount || 50;
					console.log(l.Name + ": combining its own map " + path);
				}
			}

			let cloths: PIXIRenderTexture[] = [];
			for (let i = 0; i < 3; i++) {
				let slot = slots[i];
				let cloth: PIXIRenderTexture = null;
				if (slot && slots.length > 1) {
					cloth = PIXI.RenderTexture.create({width: w, height: h, resolution: map0.resolution});
					KDCopyLayerRender(slot.cloth, CC.Container, cloth);
					cloths.push(cloth);
				}
				u["map" + i] = slot ? slot.map : PIXI.Texture.EMPTY;
				u["cloth" + i] = cloth || PIXI.Texture.EMPTY;
				u.encScale[i] = slot ? slot.encScale : 1;
				u.encBias[i] = slot ? slot.encBias : 0;
			}
			u.count = slots.length;
			u.toMap = toMap;
			u.toModel = toModel;

			let entry = KDThighSquishExports[item][l.Name];
			let layerAmount = amount || entry?.amount;
			// Size the amount from the largest offset, a quarter size render is plenty for that
			let guess = 2 * (KDAutoSquishBaggyMax * Math.max(1, KDAutoSquishBaggyStrength) + slots[0].innerRadius / Zoom);
			u.amount = guess;
			u.measure = 1;
			let probe = KDThighSquishRender(Math.ceil(W / 4), Math.ceil(H / 4));
			let pixels = PIXIapp.renderer.extract.pixels(probe);
			probe.destroy(true);
			let maxOff = 0;
			for (let i = 0; i < pixels.length; i += 4) {
				if (pixels[i] > maxOff) maxOff = pixels[i];
			}
			maxOff = maxOff / 255 * guess;
			let fit = Math.max(10, Math.ceil(2.2 * maxOff / 5) * 5);
			if (!layerAmount) layerAmount = fit;
			else if (fit > layerAmount) {
				console.warn(l.Name + ": offsets reach " + Math.ceil(maxOff) + " px, more than DisplaceAmount " + layerAmount
					+ " can hold. Pass amount = " + fit + " and re-export the other poses of this layer");
			}

			u.amount = layerAmount;
			u.measure = 0;
			let out = KDThighSquishRender(W, H);
			for (let cloth of cloths) cloth.destroy(true);
			if (base) base.destroy(true);
			u.baseMap = PIXI.Texture.EMPTY;
			u.baseAmount = 0;

			let sprite = m.Name + l.Name + "Squish";
			let file = ModelLayerStringCustom(m, l, MC.Poses, sprite, "DisplacementMaps", false, true, pose ? {[pose]: pose} : undefined, true);
			if (download) files[file] = await KDRenderTextureToPNG(out);
			else await KDCopyTextureToClipboard(out, W, H, false);
			out.destroy(true);

			if (!entry) {
				entry = {amount: layerAmount, poses: [], sprite: sprite, layers: Object.keys(l.AutoThighSquishLayers)};
				KDThighSquishExports[item][l.Name] = entry;
			}
			if (replaces) entry.replaces = replaces;
			entry.amount = layerAmount;
			if (!entry.poses.includes(pose)) entry.poses.push(pose);
			console.log(l.Name + ": " + file + " from " + slots.length + " outline side(s), DisplaceAmount " + layerAmount);
		}

		if (download && Object.keys(files).length > 0) {
			let encoder = new TextEncoder();
			for (let [path, text] of Object.entries(await KDThighSquishEditSource(item))) {
				files[path] = encoder.encode(text);
			}
			Object.assign(KDThighSquishFiles, files);
			// PNGs are already compressed, so just store them
			let zip: Uint8Array = (window as any).fflate.zipSync(KDThighSquishFiles, {level: 0});
			let name = item + (pose ? "_" + pose : "") + "_ThighSquish.zip";
			KDDownloadBlob(new Blob([zip], {type: "application/zip"}), name);
			console.log("Saved " + name + " with every export this session (" + Object.keys(KDThighSquishFiles).length
				+ " files), unzip it into the game folder. KDThighSquishReset() starts over");
		}

		let code = KDThighSquishCode(item);
		console.log(code);
		return code;
	}

	/** The layer properties for every pose exported so far for an item */
	function KDThighSquishCode(item: string): string {
		let m = ModelDefs[item];
		let lines: string[] = ["// " + item + ", put the DisplacementMaps PNGs in DisplacementMaps/ and replace AutoThighSquishAmount/AutoThighSquishLayers on these layers"];
		for (let [layer, entry] of Object.entries(KDThighSquishExports[item] || {})) {
			let l = m?.Layers[layer];
			lines.push("// " + layer + ":");
			if (entry.replaces) lines.push("// replaces DisplacementSprite \"" + entry.replaces + "\", which is combined into this map");
			if (l?.DisplacementPoses) lines.push("// already has DisplacementPoses " + JSON.stringify(l.DisplacementPoses));
			lines.push(...KDThighSquishLayerLines(entry));
		}
		return lines.join("\n");
	}

	/** The displacement properties for one exported layer */
	function KDThighSquishLayerLines(entry: KDThighSquishEntry): string[] {
		let lines: string[] = [];
		lines.push("DisplacementSprite: \"" + entry.sprite + "\",");
		lines.push("DisplacementInvariant: true,");
		let posed = entry.poses.filter((p) => {return !!p;});
		if (posed.length > 0)
			lines.push("DisplacementMorph: {" + posed.map((p) => {return p + ": \"" + p + "\"";}).join(", ") + "},");
		// An invariant export covers the other poses, otherwise only the exported poses get a map
		if (!entry.poses.includes(""))
			lines.push("DisplacementPoses: [" + posed.map((p) => {return "\"" + p + "\"";}).join(", ") + "],");
		lines.push("DisplaceAmount: " + entry.amount + ",");
		lines.push("DisplaceLayers: ToMap([" + entry.layers.map((g) => {return "\"" + g + "\"";}).join(", ") + "]),");
		return lines;
	}

	async function KDThighSquishFetch(path: string): Promise<string> {
		try {
			let r = await fetch(path, {cache: "no-store"});
			return r.ok ? await r.text() : null;
		} catch (e) {
			return null;
		}
	}

	/** Index range of a model's AddModel block */
	function KDThighSquishFindModel(text: string, name: string): {start: number, end: number} {
		let re = new RegExp("AddModel\\(\\s*\\{\\s*Name:\\s*\"" + name + "\"\\s*,");
		let match = re.exec(text);
		if (!match) return null;
		let next = text.indexOf("AddModel(", match.index + 1);
		return {start: match.index, end: next < 0 ? text.length : next};
	}

	/** Index of the closing brace matching the one at open, skipping strings and comments */
	function KDThighSquishMatchBrace(text: string, open: number): number {
		let depth = 0;
		for (let i = open; i < text.length; i++) {
			let c = text[i];
			if (c == "/" && text[i + 1] == "/") {
				i = text.indexOf("\n", i);
				if (i < 0) return -1;
			} else if (c == "/" && text[i + 1] == "*") {
				i = text.indexOf("*/", i);
				if (i < 0) return -1;
				i++;
			} else if (c == "\"" || c == "'" || c == "`") {
				for (i++; i < text.length && text[i] != c; i++) {
					if (text[i] == "\\") i++;
				}
			} else if (c == "{") depth++;
			else if (c == "}") {
				depth--;
				if (depth == 0) return i;
			}
		}
		return -1;
	}

	let KDThighSquishKeys = ["AutoThighSquishAmount", "AutoThighSquishLayers", "DisplacementSprite", "DisplacementInvariant",
		"DisplacementMorph", "DisplacementPoses", "DisplaceAmount", "DisplaceLayers"];

	/** Swaps a layer's auto squish properties for the exported displacement ones. Returns the new text, or an error */
	function KDThighSquishEditLayer(text: string, open: number, close: number, props: string[], sprite: string, replaces?: string): {text?: string, error?: string} {
		let nl = text.includes("\r\n") ? "\r\n" : "\n";
		let rows = text.slice(open, close + 1).split(nl);
		let found: number[] = [];
		for (let i = 0; i < rows.length; i++) {
			let key = KDThighSquishKeys.find((k) => {return new RegExp("^\\s*" + k + "\\s*:").test(rows[i]);});
			if (!key) continue;
			if (i == 0 || !/,\s*$/.test(rows[i])) return {error: key + " isnt on its own line"};
			// Displacement already there is only replaced if it came from an earlier export
			if (key == "DisplacementSprite" && !rows[i].includes("\"" + sprite + "\"") && !(replaces && rows[i].includes("\"" + replaces + "\"")))
				return {error: "already has its own DisplacementSprite"};
			found.push(i);
		}
		if (!rows.some((r) => {return /^\s*AutoThighSquishLayers\s*:/.test(r) || r.includes("\"" + sprite + "\"");})) {
			if (found.length > 0) return {error: "already has its own displacement"};
			return {error: "no AutoThighSquishLayers line"};
		}
		let indent = rows[found[0]].match(/^\s*/)[0];
		let at = found[0];
		rows = rows.filter((r, i) => {return !found.includes(i);});
		rows.splice(at, 0, ...props.map((p) => {return indent + p;}));
		return {text: text.slice(0, open) + rows.join(nl) + text.slice(close + 1)};
	}

	/** Edits the model files for every layer exported so far. Returns the changed files by path */
	async function KDThighSquishEditSource(item: string): Promise<Record<string, string>> {
		let tsconfig = await KDThighSquishFetch("tsconfig.json");
		if (!tsconfig) {
			console.warn("Couldnt read tsconfig.json from the server, paste the code yourself");
			return {};
		}
		let texts = KDThighSquishSources;
		let changed: Record<string, string> = {};
		for (let path of [...new Set(tsconfig.match(/Data\/ModelList\w*\.ts/g) || [])]) {
			if (texts[path]) continue;
			let text = await KDThighSquishFetch(path);
			if (text) texts[path] = text;
		}

		/** Finds the layer under the model, or a model it takes layers from */
		let findLayer = (model: string, layer: string, seen: string[]): {path: string, open: number, close: number} => {
			if (seen.includes(model)) return null;
			seen.push(model);
			for (let [path, text] of Object.entries(texts)) {
				let range = KDThighSquishFindModel(text, model);
				if (!range) continue;
				let block = text.slice(range.start, range.end);
				let match = new RegExp("\\{\\s*Name:\\s*\"" + layer + "\"\\s*,").exec(block);
				if (match) {
					let open = range.start + match.index;
					let close = KDThighSquishMatchBrace(text, open);
					return close > open ? {path: path, open: open, close: close} : null;
				}
				for (let src of block.matchAll(/GetModelLayers\(\s*"(\w+)"/g)) {
					let res = findLayer(src[1], layer, seen);
					if (res) return res;
				}
				return null;
			}
			return null;
		};

		for (let [layer, entry] of Object.entries(KDThighSquishExports[item] || {})) {
			let where = findLayer(item, layer, []);
			if (!where) {
				console.warn(layer + ": couldnt find its definition, paste the code yourself");
				continue;
			}
			let res = KDThighSquishEditLayer(texts[where.path], where.open, where.close, KDThighSquishLayerLines(entry), entry.sprite, entry.replaces);
			if (res.error) {
				console.warn(layer + " in " + where.path + ": " + res.error + ", paste the code yourself");
				continue;
			}
			texts[where.path] = res.text;
			changed[where.path] = res.text;
			console.log(layer + ": edited in " + where.path);
		}
		return changed;
	}

	Object.assign(window, {
		KDModelImageWidth: KDModelImageWidth,
		KDModelImageHeight: KDModelImageHeight,
		KDThighSquishExports: KDThighSquishExports,
		KDCopyTextureToClipboard: KDCopyTextureToClipboard,
		KDDownloadBlob: KDDownloadBlob,
		KDRenderTextureToPNG: KDRenderTextureToPNG,
		KDDownloadCanvas: KDDownloadCanvas,
		KDExportThighSquish: KDExportThighSquish,
		KDThighSquishCode: KDThighSquishCode,
		KDThighSquishEditSource: KDThighSquishEditSource,
		KDThighSquishReset: KDThighSquishReset,
	});
}
