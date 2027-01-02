"use strict";

let lastExtraTooltipCycleTimeAuto = 0;
let lastExtraTooltipCycleTimeAuto_Delay = 1500;
let lastExtraTooltipCycleTimeAuto_ManualDelay = 30000;

let KDGamePlayerZIndex = 4.5;
let KDMenuPlayerZIndex = 4.5;

let KDPlayerPortraitWidth = 500;

let KDCenterPlayerOffset = 6;

let KDFastPathWidth = 5;
let KDFastPathWidthSlowed = 1.5;

let KDAutoPathEnemyWeight = 6;

interface KDLight {
	x: number,
	y: number,
	y_orig?: number,
	x_orig?: number,
	visualxoffset?: number,
	visualyoffset?: number,
	brightness: number,
	color: number,
	nobloom?: boolean,
}

let KDDebugOverlay = false;

function KDGetPlayerColor(): string {
	return KDPlayerDefaultColor;
}
let CHIBIMODEND: PoseMod[] = [
	{
		Layer: "HairBack",
		scale_x: 1.0,
		scale_y: 0.7,
		rotation_x_anchor: 1220,
		rotation_y_anchor: 420,
		offset_x: 1220,
		offset_y: 420,
	},
	{
		Layer: "HairPonytail",
		scale_x: 1.0,
		scale_y: 0.7,
		rotation_x_anchor: 1220,
		rotation_y_anchor: 420,
		offset_x: 1220,
		offset_y: 420,
	},
];let CHIBIMOD: PoseMod[] = [
	{
		Layer: "Head",
		scale_x: 2.25,
		scale_y: 2.25,
		rotation_x_anchor: 1190,
		rotation_y_anchor: 690,
		offset_x: 1100,
		offset_y: 620,
	},
];

let KDInspectCamera = {x: 0, y: 0};

let KDRecentRepIndex = 0;


let KDWallReplacers = "14f6,dDzZbgS";

/** For suppressing sprint reticule in one case */
let KinkyDungeonSuppressSprint = true;

let KDReturnButtonXX = 1450;

let KDIntenseFilter = null;

let KDButtonHovering = 0;

let KDDistractionFlashTime = 700;
let KDDistractionFlashStrengthTime = 200;
let KDDistractionFlashStrength = 0;
let KDDistractionFlashLastTime = 0;


let KDAnimTick = 0;
let KDAnimTickInterval = 2000;
let KDAnimTime = 1600;

let KDFloatAnimTime = 4000;
let KDSquishyAnimTime = 2000;
let KDBreathAnimTime = 1400;

let KDFlipPlayer = false;

let KDBaseButtonAlpha = 0.5;



let KDGameBoardAddedPathGFX = false;
let KDPathGraphics = new PIXI.Graphics;
KDPathGraphics.zIndex = 101;


// PIXI experimental
let pixiview: HTMLCanvasElement = null;
let pixirenderer = null;
let pixirendererKD = null;
let kdgamefog = new PIXI.Graphics();

let kdBGMask = new PIXI.Graphics();
kdBGMask.zIndex = -99;
//let kdgamefogmask = new PIXI.Graphics();
let kdgamefogsmoothDark = new PIXI.Container();
kdgamefogsmoothDark.zIndex = -1.05;
let kdgamefogsmooth = new PIXI.Container();
kdgamefogsmooth.zIndex = -1.1;
//kdgamefogsmooth.mask = kdgamefogmask;
kdgamefog.zIndex = -1;
let kdgamesound = new PIXI.Container();
kdgamesound.zIndex = 1;
let kdsolidcolorfilter = new PIXI.Filter(null, KDShaders.Solid.code, {});
let kdoutlinefilter = new PIXI.filters.OutlineFilter(2, 0xfffafa, 0.1, 0.5, true);
//let kdVisionBlurfilter = StandalonePatched ? new PIXI.filters.KawaseBlurFilter(10, 1) : undefined;

kdgamesound.filters = [kdoutlinefilter];


let KDOutlineFilterCache = new Map();

let kdminimap = new PIXI.Graphics();
kdminimap.x = 500;
kdminimap.y = 10;
kdminimap.zIndex = 80;
kdminimap.sortableChildren = true;

let kdmapboard = new PIXI.Container();
kdmapboard.zIndex = -2;
kdmapboard.filterArea = new PIXI.Rectangle(0, 0, 2000, 1000);

let kdlightmap = null;
let kdlightmapGFX = null;

let npcTooltipContainer = new PIXI.Container();
npcTooltipContainer.zIndex = 120;
let collectionNPCContainer = new PIXI.Container();
collectionNPCContainer.zIndex = 120;

let kdbrightnessmap = null;
let kdbrightnessmapGFX = null;

if (StandalonePatched) {
	let res = KDResolutionList[KDGetResolutionIndex()];
	kdbrightnessmapGFX = new PIXI.Container();
	kdbrightnessmap = PIXI.RenderTexture.create({ width: res > 1 ? 2047 : 2000, height: res > 1 ? 1023 : 1000,});

	kdlightmapGFX = new PIXI.Graphics();
	kdlightmap = PIXI.RenderTexture.create({ width: res > 1 ? 2047 : 2000, height: res > 1 ? 1023 : 1000,});
	//kdlightmapGFX.filterArea = new PIXI.Rectangle(0, 0, 2000, 1000);
}



let kddarkdesaturatefilter = new PIXI.Filter(null, KDShaders.Darkness.code, {
	radius: .02*72/2000,
	weight: 0.24,
	mult: 1.1,
	lum_cutoff: 0.65,
	lum_cutoff_rate: 3.5,
	brightness: 1,
	brightness_rate: 0.7,
	contrast: 1,
	contrast_rate: 0.03,
});
let kdfogfilter = new PIXI.Filter(null, KDShaders.FogFilter.code, {
	lightmap: kdlightmap,
	brightness: 1,
	brightness_rate: 0.,
	contrast: 1,
	contrast_rate: 0.03,
	saturation: 0,
});
//kdfogfilter.resolution = KDResolutionList[parseFloat(localStorage.getItem("KDResolution")) || 0];
let kdgammafilterstore = [1.0];
let kdgammafilter = new PIXI.Filter(null, KDShaders.GammaFilter.code, {
	gamma: kdgammafilterstore,
});
let kdmultiplyfilter = new PIXI.Filter(null, KDShaders.MultiplyFilter.code, {
	lightmap: kdbrightnessmap,
});

let KDBoardFilters = [kdmultiplyfilter, kdfogfilter];

kdmapboard.filters = [
	...KDBoardFilters,
	kdgammafilter,
];


let kdenemyboard = new PIXI.Container();
kdenemyboard.zIndex = 0;
kdenemyboard.sortableChildren = true;
let kdenemystatusboard = new PIXI.Container();
kdenemystatusboard.zIndex = 4;
kdenemystatusboard.sortableChildren = true;
let kdbulletboard = new PIXI.Container();
kdbulletboard.zIndex = 2.3;
kdbulletboard.sortableChildren = true;
let kdfriendlybulletboard = new PIXI.Container();
kdfriendlybulletboard.zIndex = -0.05;
kdfriendlybulletboard.sortableChildren = true;
let kdeffecttileboard = new PIXI.Container();
kdeffecttileboard.zIndex = -0.15;
kdeffecttileboard.sortableChildren = true;
let kdUItext = new PIXI.Container();
kdUItext.zIndex = 60;
kdUItext.sortableChildren = true;
let kdstatusboard = new PIXI.Container();
kdstatusboard.zIndex = 5;
kdstatusboard.sortableChildren = true;
let kdstatusboardunder = new PIXI.Container();
kdstatusboardunder.zIndex = -0.1;
kdstatusboardunder.sortableChildren = true;
let kdfloatercanvas = new PIXI.Container();
kdfloatercanvas.zIndex = 200;
kdfloatercanvas.sortableChildren = false;
kdstatusboard.addChild(kdfloatercanvas);

let kddialoguecanvas = new PIXI.Container();
kddialoguecanvas.zIndex = 60;
kddialoguecanvas.sortableChildren = false;
kdstatusboard.addChild(kddialoguecanvas);
let kdenemydialoguecanvas = new PIXI.Container();
kdenemydialoguecanvas.zIndex = 60;
kdenemydialoguecanvas.sortableChildren = false;
kdstatusboard.addChild(kdenemydialoguecanvas);


let kditemsboard = new PIXI.Container();
kditemsboard.zIndex = -0.1;
kditemsboard.sortableChildren = false;
let kdwarningboard = new PIXI.Container();
kdwarningboard.zIndex = -0.3;
kdwarningboard.sortableChildren = true;
let kdwarningboardOver = new PIXI.Container();
kdwarningboardOver.zIndex = 2.22;
kdwarningboardOver.sortableChildren = false;
// @ts-ignore
let kdgameboard = new PIXI.Container();
kdgameboard.sortableChildren = true;
kdgameboard.zIndex = -50;
kdgameboard.addChild(kdmapboard);
kdgameboard.addChild(kdwarningboard);
kdgameboard.addChild(kdbulletboard);
kdgameboard.addChild(kdfriendlybulletboard);
kdgameboard.addChild(kdenemyboard);
kdgameboard.addChild(kdeffecttileboard);
kdgameboard.addChild(kdgamesound);
kdgameboard.addChild(kdwarningboardOver);
kdgameboard.addChild(kditemsboard);
// @ts-ignore
let kdui = new PIXI.Graphics();
let kdcanvas = new PIXI.Container();
let kdpalettecontainer = new PIXI.Container();
kdcanvas.sortableChildren = true;
kdpalettecontainer.sortableChildren = true;
kdcanvas.addChild(kdstatusboard);
kdcanvas.addChild(kdstatusboardunder);

kdcanvas.addChild(kdenemystatusboard);
kdcanvas.addChild(kdUItext);
kdcanvas.addChild(kdminimap);
kdcanvas.addChild(kdpalettecontainer);

kdcanvas.addChild(kdBGMask);

kdcanvas.addChild(npcTooltipContainer);
kdcanvas.addChild(collectionNPCContainer);

//kdcanvas.addChild(new PIXI.Sprite(kdlightmap));

let statusOffset = 0;

kdgameboard.addChild(kdgamefogsmooth);
kdgameboard.addChild(kdgamefogsmoothDark);

if (StandalonePatched) {

	kdgameboard.addChild(kdgamefog);
	//kdgameboard.addChild(kdgamefogmask);
	kdcanvas.addChild(kdgameboard);
	

}


let kdparticles = new PIXI.Container();
kdparticles.zIndex = 10;
kdparticles.sortableChildren = false;
kdcanvas.addChild(kdparticles);
//kdgameboard.addChild(kdparticles);


let KDTutorialColor = KDBaseCyan;

let kdSpritesDrawn: Map<string, boolean> = new Map();
let kdRTlastLookup: Map<string, number> = new Map();
let kdTexlastLookup: Map<string, number> = new Map();


let kdlightsprites: Map<string, any> = new Map();
let kdpixisprites: Map<string, any> = new Map();
let kdRTcache: Map<string, PIXIRenderTexture> = new Map();
let kdRTSpritecache: Map<PIXIRenderTexture, PIXISprite> = new Map();
let kdTexcache: Map<string, PIXITexture> = new Map();
let kdminimapsprites: Map<string, any> = new Map();
let kdpixifogsprites: Map<string, any> = new Map();
let kdpixibrisprites: Map<string, any> = new Map();

/** Filters associated with a sprite, to be deleted*/
let kdFilterSprites: Map<PIXISprite | PIXITexture, {hash: string, filter: PIXIFilter}[]> = new Map();




let kdprimitiveparams: Map<string, any> = new Map();

let kdpixitex: Map<string, any> = new Map();

/**
 * @param x
 * @param y
 * @param [noReplace]
 */
function KDWallVert(x: number, y: number, noReplace?: string): boolean {
	//let tileUp = KinkyDungeonMapGet(x, y);
	let tileBelow = KinkyDungeonMapGet(x, y + 1);
	if (
		// These are the tiles that trigger a replacement
		(KDWallReplacers.includes(tileBelow)
		&& (!noReplace || !noReplace.includes(tileBelow)))
	)
		return true;

	if (!KinkyDungeonVisionGet(x, y + 1) && !(KinkyDungeonFogGet(x, y + 1) > 0)) return true;

	return false;
}
/**
 * @param x
 * @param y
 * @param [noReplace]
 */
function KDWallVertAbove(x: number, y: number, noReplace?: string): boolean {
	//let tileUp = KinkyDungeonMapGet(x, y);
	let tileAbove = KinkyDungeonMapGet(x, y - 1);
	if (
		// These are the tiles that trigger a replacement
		KDWallReplacers.includes(tileAbove)
		&& (!noReplace || !noReplace.includes(tileAbove))
	)
		return true;

	return false;
}
/**
 * @param x
 * @param y
 * @param [noReplace]
 */
function KDWallVertBoth(x: number, y: number, noReplace?: string): boolean {
	//let tileUp = KinkyDungeonMapGet(x, y);
	let tileBelow = KinkyDungeonMapGet(x, y + 1);
	let tileAbove = KinkyDungeonMapGet(x, y - 1);
	if (
		// These are the tiles that trigger a replacement
		KDWallReplacers.includes(tileBelow)
		&& (!noReplace || !noReplace.includes(tileBelow))
		&& KDWallReplacers.includes(tileAbove)
		&& (!noReplace || !noReplace.includes(tileAbove))
	)
		return true;

	return false;
}
/**
 * @param x
 * @param y
 */
function KDWallHorizTunnel(x: number, y: number): boolean {
	//let tileUp = KinkyDungeonMapGet(x, y);
	let tileUp = KinkyDungeonMapGet(x, y - 1);
	let tileBelow = KinkyDungeonMapGet(x, y + 1);
	if (
		// These are the tiles that trigger a replacement
		KinkyDungeonWallTiles.includes(tileUp)
		&& KinkyDungeonWallTiles.includes(tileBelow)
	)
		return true;

	return false;
}
/**
 * @param x
 * @param y
 * @returns {boolean}
 */
function KDWallVertTunnel(x: number, y: number): boolean {
	//let tileUp = KinkyDungeonMapGet(x, y);
	let tileRight = KinkyDungeonMapGet(x + 1, y);
	let tileLeft = KinkyDungeonMapGet(x - 1, y);
	if (
		// These are the tiles that trigger a replacement
		KinkyDungeonWallTiles.includes(tileRight)
		&& KinkyDungeonWallTiles.includes(tileLeft)
	)
		return true;

	return false;
}

let KDChainablePillar = 'bdD';


const KDSprites: KDSprites = {
	"5": (x, y, _Fog, _noReplace) => {
		let tile = KinkyDungeonTilesGet(x + "," + y);
		if (tile?.Sprite) return tile.Sprite;
		return "Floor";
	},
	"6": (x, y, _Fog, _noReplace) => {
		let tile = KinkyDungeonTilesGet(x + "," + y);
		if (tile?.Sprite) return tile.Sprite;
		return "Wall";
	},
	"1": (x, y, _Fog, noReplace) => {
		if (KDWallVert(x, y, noReplace))
			return "WallVert";
		return "Wall";
	},
	"f": (x, y, _Fog, noReplace) => { // Reinforced wall
		if (KDWallVert(x, y, noReplace))
			return "WallRVert";
		return "WallR";
	},
	"2": (_x, _y, _Fog, _noReplace) => {
		return "Brickwork";
	},
	"3": (_x, _y, Fog, _noReplace) => {
		return Fog ? "Doodad" : "MimicBlock";
	},
	"b": (x, y, _Fog, noReplace) => {
		if (KDWallVertAbove(x, y, noReplace))
			return KDChainablePillar.includes(KinkyDungeonMapGet(x, y-1)) ? "BarsVertCont" : "BarsVert";
		return "Bars";
	},
	"X": (_x, _y, _Fog, _noReplace) => {
		return "Doodad";
	},
	"4": (x, y, _Fog, noReplace) => {
		if (KDWallVert(x, y, noReplace))
			return "WallVert";
		return "Wall";
	},
	"L": (x, y, _Fog, _noReplace) => {
		if (KinkyDungeonTilesGet(x + "," + y)) {
			let furn = KinkyDungeonTilesGet(x + "," + y).Furniture ? KDFurniture[KinkyDungeonTilesGet(x + "," + y).Furniture] : undefined;
			if (furn) {
				return furn.floor;
			}
		}
		return "Barrel";
	},
	"F": (_x, _y, _Fog, _noReplace) => {
		return "Floor";
	},
	"?": (_x, _y, _Fog, _noReplace) => {
		return "Floor";
	},
	"/": (_x, _y, _Fog, _noReplace) => {
		return "RubbleLooted";
	},
	",": (x, y, _Fog, noReplace) => {
		if (KDWallVert(x, y, noReplace))
			return "WallVert";
		return "Wall";
	},
	"D": (x, y, Fog, noReplace) => {
		if (KinkyDungeonTilesGet(x + "," + y)?.DoorSkin) {
			if (KDWallVertBoth(x, y, noReplace)) return "Floor";
			return "Wall";
		}
		if (Fog) {
			if (KDMapData.TilesMemory[x + "," + y]) return KDMapData.TilesMemory[x + "," + y];
		}
		if (KDWallVertBoth(x, y, noReplace))
			KDMapData.TilesMemory[x + "," + y] = KDChainablePillar.includes(KinkyDungeonMapGet(x, y-1)) ? "DoorVertCont" : "DoorVert";
		else KDMapData.TilesMemory[x + "," + y] = "Door";
		return KDMapData.TilesMemory[x + "," + y];
	},
	"d": (x, y, Fog, noReplace) => {
		if (KinkyDungeonTilesGet(x + "," + y)?.DoorSkin) {
			if (KDWallVertBoth(x, y, noReplace)) return "Floor";
			return "Wall";
		}
		if (Fog) {
			if (KDMapData.TilesMemory[x + "," + y]) return KDMapData.TilesMemory[x + "," + y];
		}
		if (KDWallVertBoth(x, y, noReplace))
			KDMapData.TilesMemory[x + "," + y] = KDChainablePillar.includes(KinkyDungeonMapGet(x, y-1)) ? "DoorVertOpenCont" : "DoorVertOpen";
		else KDMapData.TilesMemory[x + "," + y] = "DoorOpen";
		return KDMapData.TilesMemory[x + "," + y];
	},
	"Z": (x, y, Fog, noReplace) => {
		if (Fog) {
			if (KDMapData.TilesMemory[x + "," + y]) return KDMapData.TilesMemory[x + "," + y];
		}
		if (KDWallVertBoth(x, y, noReplace))
			KDMapData.TilesMemory[x + "," + y] = KDChainablePillar.includes(KinkyDungeonMapGet(x, y-1)) ? "DoorVertCont" : "DoorVert";
		else KDMapData.TilesMemory[x + "," + y] = "Door";
		return KDMapData.TilesMemory[x + "," + y];
	},
	"z": (x, y, Fog, noReplace) => {
		if (Fog) {
			if (KDMapData.TilesMemory[x + "," + y]) return KDMapData.TilesMemory[x + "," + y];
		}
		if (KDWallVertBoth(x, y, noReplace))
			KDMapData.TilesMemory[x + "," + y] = KDChainablePillar.includes(KinkyDungeonMapGet(x, y-1)) ? "DoorVertOpenCont" : "DoorVertOpen";
		else KDMapData.TilesMemory[x + "," + y] = "DoorOpen";
		return KDMapData.TilesMemory[x + "," + y];
	},
	"a": (_x, _y, _Fog, _noReplace) => {
		return "ShrineBroken";
	},
	"A": (x, y, _Fog, _noReplace) => {
		return (KinkyDungeonTilesGet(x + "," + y) && KinkyDungeonTilesGet(x + "," + y).Type == "Shrine" && KinkyDungeonTilesGet(x + "," + y).Name == "Commerce") ? "ShrineC" : (
			(KinkyDungeonTilesGet(x + "," + y) && KinkyDungeonTilesGet(x + "," + y).drunk) ? "ShrineEmpty" : "Shrine"
		);
	},
	"H": (_x, _y, _Fog, _noReplace) => {
		return "Floor";
	},
	"s": (_x, _y, _Fog, _noReplace) => {
		return "Floor";
	},
	"S": (_x, _y, _Fog, _noReplace) => {
		return "Floor";
	},
	"g": (x, y, _Fog, _noReplace) => {
		if (KDWallHorizTunnel(x, y))
			return "GrateHoriz";
		else if (!KDWallVert(x, y)) {
			return "Grate";
		} else if (KDWallVertTunnel(x, y)) {
			return "GrateVert";
		}
		return "Grate";
	},
	"r": (_x, _y, _Fog, _noReplace) => {
		return "RubbleLooted";
	},
	"T": (_x, _y, _Fog, _noReplace) => {
		return (KinkyDungeonBlindLevel > 0) ?"Floor" : "Trap";
	},
	"Y": (_x, _y, _Fog, _noReplace) => {
		return "Doodad";
	},
	"R": (_x, _y, _Fog, _noReplace) => {
		return "RubbleLooted";
	},
	"m": (_x, _y, _Fog, _noReplace) => {
		return "Brickwork";
	},
	"M": (_x, _y, _Fog, _noReplace) => {
		return "Brickwork";
	},
	"O": (_x, _y, _Fog, _noReplace) => {
		return "OrbEmpty";
	},
	"P": (_x, _y, _Fog, _noReplace) => {
		return "OrbEmpty";
	},
	"p": (_x, _y, _Fog, _noReplace) => {
		return "OrbEmpty";
	},
	"o": (_x, _y, _Fog, _noReplace) => {
		return "OrbEmpty";
	},
	"w": (_x, _y, _Fog, _noReplace) => {
		return "Floor";
	},
	"W": (_x, _y, _Fog, _noReplace) => {
		return "Floor";
	},
	"]": (_x, _y, _Fog, _noReplace) => {
		return "Floor";
	},
	"[": (_x, _y, _Fog, _noReplace) => {
		return "Floor";
	},
	"=": (_x, _y, _Fog, _noReplace) => {
		return "Brickwork";
	},
	"+": (_x, _y, _Fog, _noReplace) => {
		return "Brickwork";
	},
	"-": (_x, _y, _Fog, _noReplace) => {
		return "Brickwork";
	},
	"l": (_x, _y, _Fog, _noReplace) => {
		return "Floor";
	},
	";": (_x, _y, _Fog, _noReplace) => {
		return "Floor";
	},
	"V": (_x, _y, _Fog, _noReplace) => {
		return "Floor";
	},
	"v": (_x, _y, _Fog, _noReplace) => {
		return "Floor";
	},
	"t": (_x, _y, _Fog, _noReplace) => {
		return "Floor";
	},
	"u": (_x, _y, _Fog, _noReplace) => {
		return "Floor";
	},
	"N": (_x, _y, _Fog, _noReplace) => {
		return "Floor";
	},
};

const KDOverlays: KDSprites = {
	"5": (x, y, _Fog, _noReplace) => {
		let tile = KinkyDungeonTilesGet(x + "," + y);
		if (tile?.Overlay) return tile.Overlay;
		return "";
	},
	"6": (x, y, _Fog, _noReplace) => {
		let tile = KinkyDungeonTilesGet(x + "," + y);
		if (tile?.Overlay) return tile.Overlay;
		return "";
	},
	"7": (x, y, _Fog, _noReplace) => {
		let tile = KinkyDungeonTilesGet(x + "," + y);
		if (tile?.Overlay) return tile.Overlay;
		return "";
	},
	"Z": (_x, _y, _Fog, _noReplace) => {
		return "Signal/AutoLock";
	},
	"H": (_x, _y, _Fog, _noReplace) => {
		let l = KinkyDungeonWallTiles.includes(KinkyDungeonMapGet(_x - 1, _y));
		let r = KinkyDungeonWallTiles.includes(KinkyDungeonMapGet(_x + 1, _y));
		let u = KinkyDungeonWallTiles.includes(KinkyDungeonMapGet(_x, _y - 1));
		let d = KinkyDungeonWallTiles.includes(KinkyDungeonMapGet(_x, _y + 1));
		return (u && !d && l && r) ? "StairsDown" : "SpiralStairsDown";
	},
	"s": (_x, _y, _Fog, _noReplace) => {
		let l = KinkyDungeonWallTiles.includes(KinkyDungeonMapGet(_x - 1, _y));
		let r = KinkyDungeonWallTiles.includes(KinkyDungeonMapGet(_x + 1, _y));
		let u = KinkyDungeonWallTiles.includes(KinkyDungeonMapGet(_x, _y - 1));
		let d = KinkyDungeonWallTiles.includes(KinkyDungeonMapGet(_x, _y + 1));
		return (!d && u) ? "StairsDown" : "SpiralStairsDown";
	},
	"S": (_x, _y, _Fog, _noReplace) => {
		let u = KinkyDungeonWallTiles.includes(KinkyDungeonMapGet(_x, _y - 1));
		let d = KinkyDungeonWallTiles.includes(KinkyDungeonMapGet(_x, _y + 1));
		return (u) ? "StairsUp" : "SpiralStairsUp";
	},
	"-": (_x, _y, _Fog, _noReplace) => {
		return "ChargerSpent";
	},
	"l": (_x, _y, _Fog, _noReplace) => {
		return "Leyline";
	},
	";": (x, y, _Fog, _noReplace) => {
		let tile = KinkyDungeonTilesGet(x + "," + y);
		if (tile?.Portal) return tile.Portal;
		return "";
	},
	"+": (_x, _y, _Fog, _noReplace) => {
		return "Charger";
	},
	"=": (_x, _y, _Fog, _noReplace) => {
		return "ChargerCrystal";
	},
	"Y": (_x, _y, _Fog, _noReplace) => {
		return "Rubble";
	},
	"/": (_x, _y, _Fog, _noReplace) => {
		return "Scrap";
	},
	"R": (_x, _y, _Fog, _noReplace) => {
		return "Rubble";
	},
	"$": (_x, _y, _Fog, _noReplace) => {
		return "Angel";
	},
	"m": (_x, _y, _Fog, _noReplace) => {
		return "TabletSpent";
	},
	"M": (x, y, _Fog, _noReplace) => {
		if (KinkyDungeonTilesGet(x + "," + y) && !Object.keys(KinkyDungeonGoddessRep).includes(KinkyDungeonTilesGet(x + "," + y).Name)) return "Tablet" + KinkyDungeonTilesGet(x + "," + y).Name;
		return "Tablet";
	},
	"[": (_x, _y, _Fog, _noReplace) => {
		return "Spores";
	},
	"]": (_x, _y, _Fog, _noReplace) => {
		return "HappyGas";
	},
	"w": (_x, _y, _Fog, _noReplace) => {
		return "Water";
	},
	"W": (_x, _y, _Fog, _noReplace) => {
		return "Water";
	},
	"O": (_x, _y, _Fog, _noReplace) => {
		return "Orb";
	},
	"P": (_x, _y, _Fog, _noReplace) => {
		return "Perk";
	},
	",": (_x, _y, _Fog, _noReplace) => {
		return "HookLow";
	},
	"?": (_x, _y, _Fog, _noReplace) => {
		return "HookHigh";
	},
	"B": (_x, _y, _Fog, _noReplace) => {
		return "Bed";
	},
	"G": (x, y, _Fog, _noReplace) => {
		let sprite = "Ghost";
		if (KinkyDungeonTilesGet(x + "," + y) && (KinkyDungeonTilesGet(x + "," + y).Msg || KinkyDungeonTilesGet(x + "," + y).Dialogue)) {
			sprite = "GhostImportant";
		}
		return sprite;
	},
	"L": (x, y, _Fog, _noReplace) => {
		if (KinkyDungeonTilesGet(x + "," + y)) {
			let furn = KinkyDungeonTilesGet(x + "," + y).Furniture ? KDFurniture[KinkyDungeonTilesGet(x + "," + y).Furniture] : undefined;
			if (furn) {
				return furn.sprite;
			}
		}
	},
	"F": (x, y, _Fog, _noReplace) => {
		let sprite = "Table";
		if (KinkyDungeonTilesGet(x + "," + y)) {
			let table = "Table";
			if (KinkyDungeonTilesGet(x + "," + y).Food) {
				sprite = table + KinkyDungeonTilesGet(x + "," + y).Food;
			}
		}
		return sprite;
	},
	"4": (x, y, _Fog, _noReplace) => {
		let left = KDInteractableTiles.includes(KinkyDungeonMapGet(x - 1, y));
		let right = KDInteractableTiles.includes(KinkyDungeonMapGet(x + 1, y));
		let up = KDInteractableTiles.includes(KinkyDungeonMapGet(x, y - 1));
		let down = KDInteractableTiles.includes(KinkyDungeonMapGet(x, y + 1));
		if (down) {
			return "Crack";
		} else if (up) {
			return "CrackHoriz";
		} else if (left && right) {
			return "CrackVert";
		} else if (left) {
			return "CrackLeft";
		} else if (right) {
			return "CrackRight";
		}
		return "CrackNone";
	},



	"c": (x, y, _Fog, _noReplace) => {
		return (KinkyDungeonTilesGet(x + "," + y) && (KinkyDungeonTilesGet(x + "," + y).Loot == "gold" || KinkyDungeonTilesGet(x + "," + y).Loot == "lessergold")) ? "ChestGoldOpen" :
		((KinkyDungeonTilesGet(x + "," + y) && (KDSpecialChests[KinkyDungeonTilesGet(x + "," + y).Loot])) ? KDSpecialChests[KinkyDungeonTilesGet(x + "," + y).Loot] + "Open" :
			((KinkyDungeonTilesGet(x + "," + y) && (KinkyDungeonTilesGet(x + "," + y).Loot == "blue")) ? "ChestBlueOpen" :
			((KinkyDungeonTilesGet(x + "," + y) && (KinkyDungeonTilesGet(x + "," + y).Loot == "dark")) ? "ChestDarkOpen" :
			((KinkyDungeonTilesGet(x + "," + y) && (KinkyDungeonTilesGet(x + "," + y).Loot == "pearl" || KinkyDungeonTilesGet(x + "," + y).Loot == "lesserpearl")) ? "ChestPearlOpen" : "ChestOpen"))));
	},

	"C": (x, y, _Fog, _noReplace) => {
		return (KinkyDungeonTilesGet(x + "," + y) && (KinkyDungeonTilesGet(x + "," + y).Loot == "gold" || KinkyDungeonTilesGet(x + "," + y).Loot == "lessergold")) ? "ChestGold" :
		((KinkyDungeonTilesGet(x + "," + y) && (KDSpecialChests[KinkyDungeonTilesGet(x + "," + y).Loot])) ? KDSpecialChests[KinkyDungeonTilesGet(x + "," + y).Loot] :
		((KinkyDungeonTilesGet(x + "," + y) && (KinkyDungeonTilesGet(x + "," + y).Loot == "blue")) ? "ChestBlue" :
		((KinkyDungeonTilesGet(x + "," + y) && (KinkyDungeonTilesGet(x + "," + y).Loot == "dark")) ? "ChestDark" :
		((KinkyDungeonTilesGet(x + "," + y) && (KinkyDungeonTilesGet(x + "," + y).Loot == "pearl" || KinkyDungeonTilesGet(x + "," + y).Loot == "lesserpearl")) ? "ChestPearl" : "Chest"))));
	},


	"@": (_x, _y, _Fog, _noReplace) => {
		return "Signal/Button";
	},
	"V": (x, y, _Fog, _noReplace) => {
		let tile = KinkyDungeonTilesGet(x + "," + y);
		if (tile) {
			let tU = KinkyDungeonTilesGet(x + "," + (y - 1));
			let tD = KinkyDungeonTilesGet(x + "," + (y + 1));
			let tR = KinkyDungeonTilesGet((x + 1) + "," + y);
			let tL = KinkyDungeonTilesGet((x - 1) + "," + y);

			let sprite = "";

			if (tile.DY == -1) {
				if (tD?.DY == -1) return "Conveyor/Up";
				if (tL?.DX == 1 && tR?.DX == -1) sprite = sprite + "LeftRight";
				else if (tL?.DX == 1) sprite = sprite + "Right";
				else if (tR?.DX == -1) sprite = sprite + "Left";
				sprite = sprite + "Up";
			} else if (tile.DY == 1) {
				if (tU?.DY == 1) return "Conveyor/Down";
				if (tL?.DX == 1 && tR?.DX == -1) sprite = sprite + "LeftRight";
				else if (tL?.DX == 1 && !(tR?.DX == -1)) sprite = sprite + "Right";
				else if (tR?.DX == -1 && !(tL?.DX == 1)) sprite = sprite + "Left";
				sprite = sprite + "Down";
			} else if (tile.DX == 1) {
				if (tU?.DY == 1 && tD?.DY == -1) sprite = sprite + "UpDown";
				else if (tU?.DY == 1) sprite = sprite + "Down";
				else if (tD?.DY == -1) sprite = sprite + "Up";
				sprite = sprite + "Right";
			} else if (tile.DX == -1) {
				if (tU?.DY == 1 && tD?.DY == -1) sprite = sprite + "UpDown";
				else if (tU?.DY == 1) sprite = sprite + "Down";
				else if (tD?.DY == -1) sprite = sprite + "Up";
				sprite = sprite + "Left";
			}


			return "Conveyor/" + sprite;
		}
		return "Conveyor/Conveyor";
	},
	"v": (x, y, _Fog, _noReplace) => {
		let tile = KinkyDungeonTilesGet(x + "," + y);
		if (tile) {
			let tU = KinkyDungeonTilesGet(x + "," + (y - 1));
			let tD = KinkyDungeonTilesGet(x + "," + (y + 1));
			let tR = KinkyDungeonTilesGet((x + 1) + "," + y);
			let tL = KinkyDungeonTilesGet((x - 1) + "," + y);

			let sprite = "";

			if (tile.DY == -1) {
				if (tD?.DY == -1) return "Conveyor/SafetyUp";
				if (tL?.DX == 1 && tR?.DX == -1) sprite = sprite + "LeftRight";
				else if (tL?.DX == 1) sprite = sprite + "Right";
				else if (tR?.DX == -1) sprite = sprite + "Left";
				sprite = sprite + "Up";
			} else if (tile.DY == 1) {
				if (tU?.DY == 1) return "Conveyor/SafetyDown";
				if (tL?.DX == 1 && tR?.DX == -1) sprite = sprite + "LeftRight";
				else if (tL?.DX == 1 && !(tR?.DX == -1)) sprite = sprite + "Right";
				else if (tR?.DX == -1 && !(tL?.DX == 1)) sprite = sprite + "Left";
				sprite = sprite + "Down";
			} else if (tile.DX == 1) {
				if (tU?.DY == 1 && tD?.DY == -1) sprite = sprite + "UpDown";
				else if (tU?.DY == 1) sprite = sprite + "Down";
				else if (tD?.DY == -1) sprite = sprite + "Up";
				sprite = sprite + "Right";
			} else if (tile.DX == -1) {
				if (tU?.DY == 1 && tD?.DY == -1) sprite = sprite + "UpDown";
				else if (tU?.DY == 1) sprite = sprite + "Down";
				else if (tD?.DY == -1) sprite = sprite + "Up";
				sprite = sprite + "Left";
			}


			return "Conveyor/Safety" + sprite;
		}
		return "Conveyor/Conveyor";
	},
	"t": (_x, _y, _Fog, _noReplace) => {
		return "DollTerminal";
	},
	"u": (_x, _y, _Fog, _noReplace) => {
		return "DollSupply";
	},
	"N": (x, y, _Fog, _noReplace) => {
		let tile = KinkyDungeonTilesGet(x + ',' + y);
		let tileAbove = KinkyDungeonMapGet(x, y - 1);
		let tileBelow = KinkyDungeonMapGet(x, y + 1);
		if ((tileAbove == 'V' || tileAbove == 'v') && KinkyDungeonTilesGet(x + "," + (y-1))?.DY == 1) {
			return `BondageMachine/${tile.Binding || "Latex"}Vert`;
		} else if ((tileBelow == 'V' || tileBelow == 'v') && KinkyDungeonTilesGet(x + "," + (y+1))?.DY == -1) {
			return `BondageMachine/${tile.Binding || "Latex"}Vert`;
		}


		return `BondageMachine/${tile.Binding || "Latex"}Horiz`;
	},

	"D": (x, y, Fog, noReplace) => {
		let ds = KinkyDungeonTilesGet(x + "," + y)?.DoorSkin;
		if (ds) {
			if (Fog) {
				if (KDMapData.TilesMemory[x + "," + y]) return KDMapData.TilesMemory[x + "," + y];
			}
			if (KDWallVertBoth(x, y, noReplace))
				KDMapData.TilesMemory[x + "," + y] = ds + (KDChainablePillar.includes(KinkyDungeonMapGet(x, y-1)) ? "DoorVertCont" : "DoorVert");
			else KDMapData.TilesMemory[x + "," + y] = ds + "Door";
			return KDMapData.TilesMemory[x + "," + y];
		}
		return "";
	},
	"d": (x, y, Fog, noReplace) => {
		let ds = KinkyDungeonTilesGet(x + "," + y)?.DoorSkin;
		if (ds) {
			if (Fog) {
				if (KDMapData.TilesMemory[x + "," + y]) return KDMapData.TilesMemory[x + "," + y];
			}
			if (KDWallVertBoth(x, y, noReplace))
				KDMapData.TilesMemory[x + "," + y] = ds + (KDChainablePillar.includes(KinkyDungeonMapGet(x, y-1)) ? "DoorVertOpenCont" : "DoorVertOpen");
			else KDMapData.TilesMemory[x + "," + y] = ds + "DoorOpen";
			return KDMapData.TilesMemory[x + "," + y];
		}
		return "";
	},
};

const KDOverlays2: KDSprites = {
	"V": (x, y, _Fog, _noReplace) => {
		let tile = KinkyDungeonTilesGet(x + "," + y);
		if (tile && tile.SwitchMode != undefined) {
			let sprite = "";

			if (tile.DY == -1) {
				sprite = sprite + "Up";
			} else if (tile.DY == 1) {
				sprite = sprite + "Down";
			} else if (tile.DX == 1) {
				sprite = sprite + "Right";
			} else if (tile.DX == -1) {
				sprite = sprite + "Left";
			}
			if (tile.SwitchMode) sprite = sprite + tile.SwitchMode;
			return "Conveyor/" + sprite;
		}
		return "";
	},
	"v": (x, y, _Fog, _noReplace) => {
		let tile = KinkyDungeonTilesGet(x + "," + y);
		if (tile && tile.SwitchMode != undefined) {
			let sprite = "";

			if (tile.DY == -1) {
				sprite = sprite + "Up";
			} else if (tile.DY == 1) {
				sprite = sprite + "Down";
			} else if (tile.DX == 1) {
				sprite = sprite + "Right";
			} else if (tile.DX == -1) {
				sprite = sprite + "Left";
			}
			if (tile.SwitchMode) sprite = sprite + tile.SwitchMode;
			return "Conveyor/Safety" + sprite;
		}
		return "";
	},
	"W": (_x, _y, _Fog, _noReplace) => {
		return "WaterFoam";
	},
};

function KinkyDungeonGetSprite(code: string, x: number, y: number, Fog: boolean, noReplace: string) {
	let sprite = "Floor";
	if (KDSprites[code]) sprite = KDSprites[code](x, y, Fog, noReplace);
	return sprite;
}

/** For multilayer sprites */
function KinkyDungeonGetSpriteOverlay2(code: string, x: number, y: number, Fog: boolean, noReplace: string) {
	let sprite = "";
	if (KDOverlays2[code]) sprite = KDOverlays2[code](x, y, Fog, noReplace);
	if (KinkyDungeonTilesGet(x + "," + y) && KinkyDungeonTilesGet(x + "," + y).Skin2) {
		sprite = KinkyDungeonTilesGet(x + "," + y).Skin2;
	}
	return sprite;
}

function KinkyDungeonGetSpriteOverlay(code: string, x: number, y: number, Fog: boolean, noReplace: string) {
	let sprite = "";
	if (KDOverlays[code]) sprite = KDOverlays[code](x, y, Fog, noReplace);
	if (KinkyDungeonTilesGet(x + "," + y) && KinkyDungeonTilesGet(x + "," + y).Skin) {
		sprite = KinkyDungeonTilesGet(x + "," + y).Skin;
	}
	return sprite;
}

let KDSpecialChests = {
	"silver" : "ChestSilver",
	"shadow" : "ChestShadow",
	"lessershadow" : "ChestShadow",
	"kitty" : "Chests/Kitty",
	"robot" : "Chests/Robot",
};

let KDLastKeyTime: Record<string, number> = {};

function KDDoModalX(_bdata) {
	KinkyDungeonTargetTile = null;
	KinkyDungeonTargetTileLocation = "";
	KDModalArea = false;
	KDPlayerSetPose = false;
}

function KDGetSpellRange(spell: spell): number {
	let data = {
		spell: spell,
		range: spell?.range || 0,
	};
	KinkyDungeonSendEvent("calcSpellRange", data);
	return data.range;
}

// Title draw text function
function KinkyDungeonDrawPlayerNameInMenus() {
	if (KDGameData.PlayerName) {
		DrawTextFitKD(KDGameData.PlayerName, 250, 25, 480, KDBaseWhite, KDTextGray0, 32, "center", 20);
	}
	if (KDPlayerTitlesEnabled) {
		if (KDGameData.currentTitle) {
			if (KDGameData.currentTitle == "Auto") {
				DrawTextFitKD(TextGet(`KDPlayerTitle_${KDGameData.currentTitleAuto}`), 250, 57, 480, KDPlayerTitles[KDGameData.currentTitleAuto]?.color ? KDPlayerTitles[KDGameData.currentTitleAuto]?.color : KDBaseWhite, KDTextGray0, 32, "center", 20);
			}
			else if (KDGameData.currentTitle != "None") {
				DrawTextFitKD(TextGet(`KDPlayerTitle_${KDGameData.currentTitle}`), 250, 57, 480, KDPlayerTitles[KDGameData.currentTitle]?.color ? KDPlayerTitles[KDGameData.currentTitle]?.color : KDBaseWhite, KDTextGray0, 32, "center", 20);
			}
		}
		// This is just code for a quick title selector where the title is displayed and has not been converted
		// Its not required to implement as players can enable titles on the dedicated title menu.
		/*
		if (MouseIn(100, 20, 350, 100) && !KDGameData.titleselecting) {
			DrawButtonKDEx("titledropdownbutton", (bdata) => {
				KDGameData.titleselecting = true;
				return true;
			}, true, 400, 37, 40, 40, "", KDBaseWhite, KinkyDungeonRootDirectory + "UI/LogDown.png", undefined, undefined, true);
		}
		if (KDGameData.titleselecting) {
			let offset = (KDGameData.titleselectingoffset ? KDGameData.titleselectingoffset : 0) * 10;
			// Clamp final page to just the last 10
			if (KDGameData.titlesUnlocked.length < offset + 10) {
				offset = KDGameData.titlesUnlocked.length - 10
			}
			if (offset < 0) { offset = 0 }
			let butlength = Math.min(KDGameData.titlesUnlocked.length, 10);
			for (let i = offset; i < butlength; i++) {
				let buttoncolor = window.PlayerTitles[KDGameData.titlesUnlocked[i]]?.color ? window.PlayerTitles[KDGameData.titlesUnlocked[i]]?.color : "#ffffff"
				if (KDGameData.titlesUnlocked[i] == "Auto") { buttoncolor = "#dddddd" }
				DrawButtonKDEx("titleselectiondropdown" + i, (_bdata) => {
					KDGameData.currentTitle = (KDGameData.titlesUnlocked[i])
					KDGameData.titleselecting = false;
					return true;
				}, true, 150, 89 + (32 * i), 200, 32, TextGet(`PlayerTitle_${KDGameData.titlesUnlocked[i]}`), buttoncolor, "");
			}
		}
		*/
	}
}

let KDAutowait_Slow = 25;
let KDAutowait_Med = 50;
let KDAutowait_Fast = 75;
let KDAutowait_Max = 200;

let KDHypnoAngle = KDRandom();
let KDHypnoTime = 6;
let KDHypnoWaveTime = 10;
let KDHypnoIntensity = 3;

// Draw function for the game portion
function KinkyDungeonDrawGame() {
	if (KDShowLoading) {
		if (Object.values(KDAssetsLoading).length > 0 || KDAtlasesLoading) {
			DrawTextFitKD(TextGet("KDLoadingGame"),
		PIXIWidth/2, PIXIHeight/2, 1000, KDBaseWhite, undefined, 36, undefined,
			501);
			FillRectKD(kdcanvas, kdpixisprites, "GenMapBG", {
				Left: 0,
				Top: 0,
				Width: PIXIWidth,
				Height: PIXIHeight,
				Color: KDBaseBlack,
				LineWidth: 1,
				zIndex: 500,
				alpha: 1
			});
			return;
		} else {
			KDShowLoading = false;
		}
	}

	KDCurrentEnemyTooltip = null;

	KinkyDungeonGridSizeDisplay = 72 + KDZoomLevels[KDZoomIndex] * 12;

	if (KDModalArea && KinkyDungeonState == "Game" && KinkyDungeonDrawState == "Game") {
		let w = 34;
		let h = 33;
		DrawButtonKDEx("modalX", (bdata) => {
			KDDoModalX(bdata);
			return true;
		}, true,
		KDModalArea_x + KDModalArea_width - w - 1,
		KDModalArea_y,
		w, h, "", KDBaseWhite, KinkyDungeonRootDirectory + "UI/Xgold.png", undefined, undefined, true
		);
	}

	// Breath the sound outlines
	if (StandalonePatched)
		kdoutlinefilter.alpha = 0.5 + 0.1 * Math.sin(2 * Math.PI * (CommonTime() % 2000 / 2000) );;


	let tooltips = [];

	if (KDPatched && KinkyDungeonDrawState == "Restart") {
		DrawTextFitKD(TextGet("KinkyDungeon") + " v" + TextGet("KDVersionStr"), 1990, 50, 200, KDBaseWhite, KDTextGray2, undefined, "right");
	}
	KDDrawMinimap(1990-KDMinimapWCurrent, 25);
	if (KDToggles.BuffSide && KDToggleShowAllBuffs)
		KDDrawPartyMembers(504, KDSideBuffBarBottomY + 8, tooltips);
	else
		KDDrawPartyMembers((KDToggles.BuffSide ? KDSideBuffBarRightX : 500) + 8, 60, tooltips);



	let wt = 50;
	if (KinkyDungeonAutoWait) {
		if (KDGameData.FocusControlToggle.AutoWaitSlow) wt = KDAutowait_Slow;
		else if (KDGameData.FocusControlToggle.AutoWaitNormal) wt = KDAutowait_Med;
		else if (KDGameData.FocusControlToggle.AutoWaitFast) wt = KDAutowait_Fast;
		else if (KDGameData.FocusControlToggle.AutoWaitVeryFast) wt = KDAutowait_Max;
	}

	if (!KDGameData.LastSave) KDGameData.LastSave = KinkyDungeonCurrentTick;
	if (KinkyDungeonCurrentTick > KDGameData.LastSave + wt && KinkyDungeonStatsChoice.get("saveMode")
		&& !KDSavingProgress()) {
		KDGameData.LastSave = KinkyDungeonCurrentTick
		KinkyDungeonSaveGame();
	}

	if (KDRefresh) {
		CharacterRefresh(KinkyDungeonPlayer);
	}
	KDNaked = false;
	KDRefresh = false;

	//let keyPressed = KinkyDungeonKeybindingCurrentKey ? KDCheckCustomKeypress() : false;

	
	KinkyDungeonCapStats();

	KinkyDungeonDrawDelta = Math.min(CommonTime() - KinkyDungeonLastDraw, KinkyDungeonLastDraw - KinkyDungeonLastDraw2);
	KinkyDungeonLastDraw2 = KinkyDungeonLastDraw;
	KinkyDungeonLastDraw = CommonTime();

	if (!(KinkyDungeonDrawState == "MagicSpells")) {
		KDSwapSpell = -1;
	}

	if (KinkyDungeonDrawState == "Game") {
		let tooltip = "";
		let tooltipX = 0;
		let tooltipY = 0;
		if ((KinkyDungeonIsPlayer() || (KinkyDungeonGameData && CommonTime() < KinkyDungeonNextDataLastTimeReceived + KinkyDungeonNextDataLastTimeReceivedTimeout))) {


			KinkyDungeonUpdateVisualPosition(KinkyDungeonPlayerEntity, KinkyDungeonDrawDelta);

			if (!KinkyDungeonInspect) {
				KDInspectCamera.x = KinkyDungeonPlayerEntity.x;
				KDInspectCamera.y = KinkyDungeonPlayerEntity.y;
			}
			let OX = KDInspectCamera.x - (KinkyDungeonPlayerEntity.x||0);
			let OY = KDInspectCamera.y - (KinkyDungeonPlayerEntity.y||0);

			let CamX = KinkyDungeonPlayerEntity.x - KDPlayerOffsetX() - Math.floor(KinkyDungeonGridWidthDisplay/2) + OX;//Math.max(0, Math.min(KDMapData.GridWidth - KinkyDungeonGridWidthDisplay, KinkyDungeonPlayerEntity.x - Math.floor(KinkyDungeonGridWidthDisplay/2)));
			let CamY = KinkyDungeonPlayerEntity.y - Math.floor(KinkyDungeonGridHeightDisplay/2) + OY;// Math.max(0, Math.min(KDMapData.GridHeight - KinkyDungeonGridHeightDisplay, KinkyDungeonPlayerEntity.y - Math.floor(KinkyDungeonGridHeightDisplay/2)));


			let CamX_offsetVis = (KinkyDungeonInspect ? KDInspectCamera.x : KinkyDungeonPlayerEntity.visual_x)
				- (KDToggles.Center ? 0 : Math.ceil(KinkyDungeonGridWidthDisplay/72 * KDCenterPlayerOffset)) - Math.floor(KinkyDungeonGridWidthDisplay/2) - CamX;//Math.max(0, Math.min(KDMapData.GridWidth - KinkyDungeonGridWidthDisplay, KinkyDungeonPlayerEntity.visual_x - Math.floor(KinkyDungeonGridWidthDisplay/2))) - CamX;
			let CamY_offsetVis = (KinkyDungeonInspect ? KDInspectCamera.y : KinkyDungeonPlayerEntity.visual_y) - Math.floor(KinkyDungeonGridHeightDisplay/2) - CamY;//Math.max(0, Math.min(KDMapData.GridHeight - KinkyDungeonGridHeightDisplay, KinkyDungeonPlayerEntity.visual_y - Math.floor(KinkyDungeonGridHeightDisplay/2))) - CamY;


			if (KinkyDungeonFlags.get("Hypnosis") && KDToggles.HypnoOverlay) {
				let hypnosis = KDEntityBuffedStat(KDPlayer(), "Hypnosis");
				KDHypnoAngle = KDHypnoAngle + Math.PI * 2 * KinkyDungeonDrawDelta * 0.001 / (KDHypnoTime);
				if (KDHypnoAngle > Math.PI * 2) KDHypnoAngle -= Math.PI * 2;
				let length = KDHypnoIntensity* 0.01 * hypnosis * Math.sin(
					((0.001 * CommonTime()) * (Math.PI * 2 / KDHypnoWaveTime)) % (Math.PI * 2))
					/ KinkyDungeonGridWidthDisplay;
				CamX_offsetVis += Math.cos(KDHypnoAngle) * length;
				CamY_offsetVis += Math.sin(KDHypnoAngle) * length;
			}


			KinkyDungeonCamXVis = CamX + CamX_offsetVis;
			KinkyDungeonCamYVis = CamY + CamY_offsetVis;

			if (CamX_offsetVis || CamY_offsetVis) {
				KDRedrawFog = 2;
			}

			if (StandalonePatched) {
				kdgameboard.x = (-CamX_offsetVis) * KinkyDungeonGridSizeDisplay;
				kdgameboard.y = (-CamY_offsetVis) * KinkyDungeonGridSizeDisplay;
				kdbrightnessmapGFX.x = (-CamX_offsetVis) * KinkyDungeonGridSizeDisplay;
				kdbrightnessmapGFX.y = (-CamY_offsetVis) * KinkyDungeonGridSizeDisplay;
				kdlightmapGFX.x = (-CamX_offsetVis) * KinkyDungeonGridSizeDisplay;
				kdlightmapGFX.y = (-CamY_offsetVis) * KinkyDungeonGridSizeDisplay;
				kdenemystatusboard.x = kdgameboard.x;
				kdenemystatusboard.y = kdgameboard.y;
				kdenemydialoguecanvas.x = kdgameboard.x;
				kdenemydialoguecanvas.y = kdgameboard.y;

			}

			let CamX_offset = (StandalonePatched ? 0 : CamX_offsetVis);
			let CamY_offset = (StandalonePatched ? 0 : CamY_offsetVis);



			KinkyDungeonCamXLast = KinkyDungeonCamX;
			KinkyDungeonCamYLast = KinkyDungeonCamY;
			KinkyDungeonCamX = CamX;
			KinkyDungeonCamY = CamY;
			let KinkyDungeonForceRender = "";

			let data = {
				CamX: CamX,
				CamY: CamY,
				CamX_offsetVis: CamX_offsetVis,
				CamY_offsetVis: CamY_offsetVis,
				delta: KDDrawDelta,
				tooltips: tooltips,
			};

			KinkyDungeonSetMoveDirection();

			if (KinkyDungeonCanvas) {
				KinkyDungeonContext.fillStyle = "rgba(0,0,0.0,1.0)";
				KinkyDungeonContext.fillRect(0, 0, KinkyDungeonCanvas.width, KinkyDungeonCanvas.height);
				KinkyDungeonContext.fill();
				let spriteRes = KDDrawMap(CamX, CamY, CamX_offset, CamY_offset, CamX_offsetVis, CamY_offsetVis, KDDebugOverlay);

				// Get lighting grid
				if (KinkyDungeonUpdateLightGrid) {
					KDUpdateFog = true;
					KDUpdateVision(CamX, CamY, CamX_offset, CamY_offset);
				}
				// Draw fog of war
				let CamPos = {x: CamX, y: CamY};
				if (CamPos.x != KDLastCamPos.x || CamPos.y != KDLastCamPos.y) KDUpdateFog = true;
				KDLastCamPos = CamPos;

				// Draw fog of war

				KDDrawFog(CamX, CamY, CamX_offset, CamY_offset, CamX_offsetVis, CamY_offsetVis);

				tooltip = spriteRes.tooltip;
				tooltipX = spriteRes.tooltipX;
				tooltipY = spriteRes.tooltipY;
				KinkyDungeonForceRender = spriteRes.KinkyDungeonForceRender;


				KDDrawEffectTiles(canvasOffsetX, canvasOffsetY, CamX+CamX_offset, CamY+CamY_offset);

				if (KDToggles.PlayerAura && (KDToggles.ForceWarnings || KDMouseInPlayableArea() || KDMousePlayableAreaStatusFade)) {
					let aura_scale = 0;
					let aura_scale_max = 0;
					for (let b of Object.values(KinkyDungeonPlayerBuffs)) {
						if (b && b.aura && b.duration > 0) {
							aura_scale_max += 1;
						}
					}
					let alpha = 1;
					if (aura_scale_max > 0) {
						let buffs = Object.values(KinkyDungeonPlayerBuffs);
						buffs = buffs.sort((a, b) => {return b.duration - a.duration;});
						for (let b of buffs) {
							if (b && b.aura && b.duration > 0 && !(b.auraSprite == "Null")) {
								aura_scale += 1/aura_scale_max;
								let s = aura_scale;
								if (b.scale) s = b.scale;
								if (KinkyDungeonSelectedBuffEntity == KDPlayer() && b.id == KinkyDungeonSelectedBuff) {
									alpha = (((((performance.now() * (KDAnimSpeed)) % (2000)) > ((performance.now() * (KDAnimSpeed || 0.25)) % 1000)) ? (1.0 - ((performance.now() * (KDAnimSpeed || 0.25)) % 1000 / 1000)) : ((performance.now() * (KDAnimSpeed || 0.25)) % 1000 / 1000)) + 0.3);
								}
								if (b.noAuraColor) {
									KDDraw(b.zIndex > 0 ? kdstatusboard : kdstatusboardunder, kdpixisprites, b.id, KinkyDungeonRootDirectory + "Aura/" + (b.auraSprite ? b.auraSprite : "PlayerAura") + ".png",
										(KinkyDungeonPlayerEntity.visual_x - CamX - CamX_offsetVis)*KinkyDungeonGridSizeDisplay - 0.5 * KinkyDungeonGridSizeDisplay * s,
										(KinkyDungeonPlayerEntity.visual_y - CamY - CamY_offsetVis)*KinkyDungeonGridSizeDisplay - 0.5 * KinkyDungeonGridSizeDisplay * s,
										KinkyDungeonGridSizeDisplay * (1 + s), KinkyDungeonGridSizeDisplay * (1 + s), undefined, {
											zIndex: b.zIndex || -0.1,
											alpha: alpha,
											//alpha: KDMousePlayableAreaStatusFade,
										});
								} else {
									KDDraw(b.zIndex > 0 ? kdstatusboard : kdstatusboardunder, kdpixisprites, b.id, KinkyDungeonRootDirectory + "Aura/" + (b.auraSprite ? b.auraSprite : "PlayerAura") + ".png",
										(KinkyDungeonPlayerEntity.visual_x - CamX - CamX_offsetVis)*KinkyDungeonGridSizeDisplay - 0.5 * KinkyDungeonGridSizeDisplay * s,
										(KinkyDungeonPlayerEntity.visual_y - CamY - CamY_offsetVis)*KinkyDungeonGridSizeDisplay - 0.5 * KinkyDungeonGridSizeDisplay * s,
										KinkyDungeonGridSizeDisplay * (1 + s), KinkyDungeonGridSizeDisplay * (1 + s), undefined, {
											tint: string2hex(b.aura),
											zIndex: b.zIndex || -0.1,
											alpha: alpha,
											//alpha: KDMousePlayableAreaStatusFade
										});
								}

							}
						}
					}
				}


				KinkyDungeonDrawItems(canvasOffsetX, canvasOffsetY, CamX+CamX_offset, CamY+CamY_offset);

				if (!kdpixitex.get("playertex")) {
					kdpixitex.set("playertex", PIXI.Texture.from(KinkyDungeonCanvasPlayer));
				}
				let playertex = kdpixitex.get("playertex");
				if (playertex) {
					KDDraw(kdstatusboard, kdpixisprites, "player", "playertex",
						(KinkyDungeonPlayerEntity.visual_x - CamX - CamX_offsetVis)*KinkyDungeonGridSizeDisplay, (KinkyDungeonPlayerEntity.visual_y - CamY - CamY_offsetVis)*KinkyDungeonGridSizeDisplay,
						KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, undefined, {
							zIndex: 0.01,
						});
				}

				if (KinkyDungeonStatFreeze > 0) {
					KDDraw(kdstatusboard, kdpixisprites, "c_freeze", KinkyDungeonRootDirectory + "Conditions/Freeze.png",
						(KinkyDungeonPlayerEntity.visual_x - CamX - CamX_offsetVis)*KinkyDungeonGridSizeDisplay,
						(KinkyDungeonPlayerEntity.visual_y - CamY - CamY_offsetVis)*KinkyDungeonGridSizeDisplay + statusOffset,
						KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay);
				} else
				if (KinkyDungeonStatBlind > 0 || KDGameData.SlowMoveTurns > 0) {
					KDDraw(kdstatusboard, kdpixisprites, "c_stun", KinkyDungeonRootDirectory + "Conditions/Stun.png",
						(KinkyDungeonPlayerEntity.visual_x - CamX - CamX_offsetVis)*KinkyDungeonGridSizeDisplay,
						(KinkyDungeonPlayerEntity.visual_y - CamY - CamY_offsetVis)*KinkyDungeonGridSizeDisplay + statusOffset,
						KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay);
				} else
				if (KinkyDungeonStatBind > 0) {
					KDDraw(kdstatusboard, kdpixisprites, "c_bind", KinkyDungeonRootDirectory + "Conditions/Bind.png",
						(KinkyDungeonPlayerEntity.visual_x - CamX - CamX_offsetVis)*KinkyDungeonGridSizeDisplay,
						(KinkyDungeonPlayerEntity.visual_y - CamY - CamY_offsetVis)*KinkyDungeonGridSizeDisplay + statusOffset,
						KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay);
				} else
				if ((KDGameData.MovePoints < 0 || KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "SlowLevel") > 0) && KinkyDungeonSlowLevel < 10) {
					KDDraw(kdstatusboard, kdpixisprites, "c_slow", KinkyDungeonRootDirectory + "Conditions/Slow.png",
						(KinkyDungeonPlayerEntity.visual_x - CamX - CamX_offsetVis)*KinkyDungeonGridSizeDisplay,
						(KinkyDungeonPlayerEntity.visual_y - CamY - CamY_offsetVis)*KinkyDungeonGridSizeDisplay,
						KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay);
				}


				if (KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "Sneak", undefined, true) > 0
				|| KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "SlowDetection", undefined, true) > 0) {
					KDDraw(kdstatusboard, kdpixisprites, "c_sneak", KinkyDungeonRootDirectory + "Conditions/Sneak.png",
						(KinkyDungeonPlayerEntity.visual_x - CamX - CamX_offsetVis)*KinkyDungeonGridSizeDisplay,
						(KinkyDungeonPlayerEntity.visual_y - CamY - CamY_offsetVis)*KinkyDungeonGridSizeDisplay + statusOffset,
						KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay);
				}

				if (KDToggles.PlayerAura && (KDToggles.ForceWarnings || KDMouseInPlayableArea() || KDMousePlayableAreaStatusFade)) {
					if (KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "AttackDmg", undefined, true) > 0 || KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "AttackAcc") > 0) {
						KDDraw(kdstatusboard, kdpixisprites, "c_buff", KinkyDungeonRootDirectory + "Conditions/Buff.png",
							(KinkyDungeonPlayerEntity.visual_x - CamX - CamX_offsetVis)*KinkyDungeonGridSizeDisplay,
							(KinkyDungeonPlayerEntity.visual_y - CamY - CamY_offsetVis)*KinkyDungeonGridSizeDisplay + statusOffset,
							KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay);
					} else
					if (KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "AttackDmg", undefined, true) < 0
					|| KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "AttackAcc", undefined, true) < 0) {
						KDDraw(kdstatusboard, kdpixisprites, "c_dbuff", KinkyDungeonRootDirectory + "Conditions/Debuff.png",
							(KinkyDungeonPlayerEntity.visual_x - CamX - CamX_offsetVis)*KinkyDungeonGridSizeDisplay,
							(KinkyDungeonPlayerEntity.visual_y - CamY - CamY_offsetVis)*KinkyDungeonGridSizeDisplay + statusOffset,
							KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay);
					}
					if (KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "Evasion", undefined, true) > 0) {
						KDDraw(kdstatusboard, kdpixisprites, "c_eva", KinkyDungeonRootDirectory + "Conditions/EvasionBuff.png",
							(KinkyDungeonPlayerEntity.visual_x - CamX - CamX_offsetVis)*KinkyDungeonGridSizeDisplay,
							(KinkyDungeonPlayerEntity.visual_y - CamY - CamY_offsetVis)*KinkyDungeonGridSizeDisplay + statusOffset,
							KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay);
					}
					if (KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "Block", undefined, true) > 0) {
						KDDraw(kdstatusboard, kdpixisprites, "c_blk", KinkyDungeonRootDirectory + "Conditions/BlockBuff.png",
							(KinkyDungeonPlayerEntity.visual_x - CamX - CamX_offsetVis)*KinkyDungeonGridSizeDisplay,
							(KinkyDungeonPlayerEntity.visual_y - CamY - CamY_offsetVis)*KinkyDungeonGridSizeDisplay + statusOffset,
							KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay);
					}
					if (KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "SpellResist", undefined, true) > 0) {
						KDDraw(kdstatusboard, kdpixisprites, "c_shield", KinkyDungeonRootDirectory + "Conditions/ShieldBuff.png",
							(KinkyDungeonPlayerEntity.visual_x - CamX - CamX_offsetVis)*KinkyDungeonGridSizeDisplay,
							(KinkyDungeonPlayerEntity.visual_y - CamY - CamY_offsetVis)*KinkyDungeonGridSizeDisplay + statusOffset,
							KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, undefined, {
								zIndex: 0.01,
							});
					}
					else if (KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "SpellResist", undefined, true) < 0) {
						KDDraw(kdstatusboard, kdpixisprites, "c_shield", KinkyDungeonRootDirectory + "Conditions/ShieldDeuff.png",
							(KinkyDungeonPlayerEntity.visual_x - CamX - CamX_offsetVis)*KinkyDungeonGridSizeDisplay,
							(KinkyDungeonPlayerEntity.visual_y - CamY - CamY_offsetVis)*KinkyDungeonGridSizeDisplay + statusOffset,
							KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, undefined, {
								zIndex: 0.01,
							});
					}
					if (KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "Armor", undefined, true) > 0) {
						KDDraw(kdstatusboard, kdpixisprites, "c_arm", KinkyDungeonRootDirectory + "Conditions/ArmorBuff.png",
							(KinkyDungeonPlayerEntity.visual_x - CamX - CamX_offsetVis)*KinkyDungeonGridSizeDisplay,
							(KinkyDungeonPlayerEntity.visual_y - CamY - CamY_offsetVis)*KinkyDungeonGridSizeDisplay + statusOffset,
							KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay);
					} else if (KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "Armor", undefined, true) < 0) {
						KDDraw(kdstatusboard, kdpixisprites, "c_armd", KinkyDungeonRootDirectory + "Conditions/ArmorDebuff.png",
							(KinkyDungeonPlayerEntity.visual_x - CamX - CamX_offsetVis)*KinkyDungeonGridSizeDisplay,
							(KinkyDungeonPlayerEntity.visual_y - CamY - CamY_offsetVis)*KinkyDungeonGridSizeDisplay + statusOffset,
							KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay);
					}
					if (KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "DamageAmp", undefined, true) > 0) {
						KDDraw(kdstatusboard, kdpixisprites, "c_amp", KinkyDungeonRootDirectory + "Conditions/DamageAmp.png",
							(KinkyDungeonPlayerEntity.visual_x - CamX - CamX_offsetVis)*KinkyDungeonGridSizeDisplay,
							(KinkyDungeonPlayerEntity.visual_y - CamY - CamY_offsetVis)*KinkyDungeonGridSizeDisplay + statusOffset,
							KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay);
					}
				}
				if (!KDCanAttack()) {
					KDDraw(kdstatusboard, kdpixisprites, "c_cantAttack", KinkyDungeonRootDirectory + "Conditions/Tired.png",
						(KinkyDungeonPlayerEntity.visual_x - CamX - CamX_offsetVis)*KinkyDungeonGridSizeDisplay,
						(KinkyDungeonPlayerEntity.visual_y - CamY - CamY_offsetVis)*KinkyDungeonGridSizeDisplay - KinkyDungeonGridSizeDisplay * 0.5 + statusOffset,
						KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay);
				}

				KinkyDungeonDrawFight(canvasOffsetX, canvasOffsetY, CamX+CamX_offset, CamY+CamY_offset);
				KinkyDungeonDrawEnemiesWarning(canvasOffsetX, canvasOffsetY, CamX+CamX_offset, CamY+CamY_offset);
				KinkyDungeonDrawEnemies(canvasOffsetX, canvasOffsetY, CamX+CamX_offset, CamY+CamY_offset);
				KinkyDungeonDrawEnemiesStatus(canvasOffsetX, canvasOffsetY, CamX+CamX_offset, CamY+CamY_offset);

				KDDoStatusFade(KDDrawDelta);

				KinkyDungeonSendEvent("draw",{update: KDDrawUpdate, CamX:CamX, CamY:CamY, CamX_offset: StandalonePatched ? CamX_offsetVis : CamX_offset, CamY_offset: StandalonePatched ? CamY_offsetVis : CamY_offset});
				KDDrawUpdate = 0;
				let SuppressSprintTo = (KinkyDungeonFastMovePath?.length > 0);
				if (KinkyDungeonSuppressSprint != SuppressSprintTo) {
					KDSendInput("setAutoSprint", {
						Auto: KDGameData.AutoSprintTriggered,
						Sprint: KinkyDungeonToggleAutoSprint,
						Suppress: SuppressSprintTo,
					})
				}

				// Draw targeting reticule
				if (!KinkyDungeonMessageToggle && !KDIsAutoAction()
					&& !(KinkyDungeonShowInventory && !KinkyDungeonTargetingSpell) && KinkyDungeonIsPlayer()
					&& KDMouseInPlayableArea()) {
					if (KinkyDungeonInspect) {
						if (!lastWasTouch)
							KinkyDungeonSetTargetLocation(false);

						KDDraw(kdstatusboard, kdpixisprites, "ui_spellreticule", KinkyDungeonRootDirectory + "TargetInspect.png",
							(KinkyDungeonTargetX - CamX)*KinkyDungeonGridSizeDisplay, (KinkyDungeonTargetY - CamY)*KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, undefined, {
								zIndex: 100,
							});
					} else if (KDInteracting) {
						if (!lastWasTouch)
							KinkyDungeonSetTargetLocation(false);

						KDDraw(kdstatusboard, kdpixisprites, "ui_spellreticule", KinkyDungeonRootDirectory + "UI/Interact.png",
							(KinkyDungeonTargetX - CamX)*KinkyDungeonGridSizeDisplay, (KinkyDungeonTargetY - CamY)*KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, undefined, {
								zIndex: 100,
							});
					} else if (KinkyDungeonTargetingSpell) {
						if (!lastWasTouch)
							KinkyDungeonSetTargetLocation(false);

						KDDraw(kdstatusboard, kdpixisprites, "ui_spellreticule", KinkyDungeonRootDirectory + "TargetSpell.png",
							(KinkyDungeonTargetX - CamX)*KinkyDungeonGridSizeDisplay, (KinkyDungeonTargetY - CamY)*KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, undefined, {
								zIndex: 100,
							});

						let str = "";
						if (KinkyDungeonTargetingSpellItem) {
							str = TextGet("KDUsing").replace("${Item}", KDGetItemName(KinkyDungeonTargetingSpellItem));
						} else if (KinkyDungeonTargetingSpellWeapon) {
							str = TextGet("KDAiming").replace("${Item}", KDGetItemName(KinkyDungeonTargetingSpellWeapon));
						} else {
							str = TextGet("KDCasting").replace("SPNME", TextGet("KinkyDungeonSpell" + KinkyDungeonTargetingSpell.name));
						}
						DrawTextKD(str,
							PIXIWidth/2 + (KDToggles.Center ? 0 : Math.ceil(KinkyDungeonGridWidthDisplay*(KDCenterPlayerOffset + 0.5))), 90,
							KDBaseLightBlue, undefined, undefined, undefined, 100.1
						);

						let spellRange = KDGetSpellRange(KinkyDungeonTargetingSpell) * KinkyDungeonMultiplicativeStat(-KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "spellRange"));

						KinkyDungeonSpellValid = KDSpellValid(KinkyDungeonTargetX, KinkyDungeonTargetY, spellRange);

						if (KDToggles.ShowSpellRange) {
							for (let X = 0; X < KinkyDungeonGridWidthDisplay; X++) {
								for (let Y = 0; Y < KinkyDungeonGridHeightDisplay; Y++) {
									let XX = X + CamX;
									let YY = Y + CamY;
									if (KDIsInBounds(XX, YY, 1)) {
										if (KDSpellValid(XX, YY, spellRange, true)) {
											KDDraw(kdstatusboard, kdpixisprites, XX + "," + YY + "_range", KinkyDungeonRootDirectory + "SpellRange.png",
												(X)*KinkyDungeonGridSizeDisplay, (Y)*KinkyDungeonGridSizeDisplay,
												KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, undefined, {
													zIndex: 98,
													alpha: 0.6,
												});
										}
									}

								}
							}
						}

						if (KinkyDungeonSpellValid)
							if (KinkyDungeonTargetingSpell.projectileTargeting === true
								|| KinkyDungeonTargetingSpell.drawProjectileTargeting
							) {
								KDCheckMagicPath(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y,
									KinkyDungeonTargetX, KinkyDungeonTargetY,
									KinkyDungeonTargetingSpell, (xx, yy, visible, hit, collision) => {
									if (!KinkyDungeonForceRender)
										KDDraw(kdstatusboard, kdpixisprites, 
											xx + "," + yy + "_target" + hit, 
											KinkyDungeonRootDirectory + (collision ? ((!hit && collision) ? "TargetHit2.png" : "TargetHit.png") : (
													visible ? "Target.png" : "TargetUnknown.png"
												)),
													(xx + KinkyDungeonPlayerEntity.x - CamX)*KinkyDungeonGridSizeDisplay, 
													(yy + KinkyDungeonPlayerEntity.y - CamY)*KinkyDungeonGridSizeDisplay,
													KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, 
													undefined, {
														zIndex: (!hit && collision) ? 98 : 99,
														alpha: (!hit && collision) ? 0.37 : 1
													});
									}, undefined, false, false);
							}
							else if (!KinkyDungeonForceRender) {
								let rad = KinkyDungeonTargetingSpell.aoe ? KinkyDungeonTargetingSpell.aoe : 0.5;
								for (let xxx = KinkyDungeonTargetX - Math.ceil(rad); xxx <= KinkyDungeonTargetX + Math.ceil(rad); xxx++)
									for (let yyy = KinkyDungeonTargetY - Math.ceil(rad); yyy <= KinkyDungeonTargetY + Math.ceil(rad); yyy++)
										if (
											AOECondition(KinkyDungeonTargetX, KinkyDungeonTargetY, xxx, yyy, rad, KinkyDungeonTargetingSpell.aoetype || "", KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y)
										)
											KDDraw(kdstatusboard, kdpixisprites, xxx + "," + yyy + "_target", KinkyDungeonRootDirectory + "Target.png",
												(xxx - CamX)*KinkyDungeonGridSizeDisplay, (yyy - CamY)*KinkyDungeonGridSizeDisplay,
												KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, undefined, {
													zIndex: 99,
												});
							}

					} else if ((KinkyDungeonFastMove
						&& !(!KinkyDungeonSuppressSprint && KinkyDungeonToggleAutoSprint && KDCanSprint())
						&& (KinkyDungeonMoveDirection.x != 0 || KinkyDungeonMoveDirection.y != 0))) {
						if (!lastWasTouch)
							KinkyDungeonSetTargetLocation(!KinkyDungeonTargetingSpell && KDToggles.Helper);

						KDPathGraphics.visible = true;
						
						if (!KDGameBoardAddedPathGFX) {
							kdstatusboard.addChild(KDPathGraphics);
							KDGameBoardAddedPathGFX = true;
						}
						KDPathGraphics.clear();

						let allowFog = KDAllowFog();
						//let originallyCanTargetSquare = KinkyDungeonVisionGet(KinkyDungeonTargetX, KinkyDungeonTargetY) > 0 || (allowFog && KinkyDungeonFogGet(KinkyDungeonTargetX, KinkyDungeonTargetY) > 0)
						//	|| KDistChebyshev(KinkyDungeonTargetX - KinkyDungeonPlayerEntity.x, KinkyDungeonTargetY - KinkyDungeonPlayerEntity.y) < 1.5;
						if (true) {
							let retType = KDGetTargetRetType(KinkyDungeonTargetX, KinkyDungeonTargetY);
							KDDraw(kdstatusboard, kdpixisprites, "ui_movereticule" + KinkyDungeonTargetX + "," + KinkyDungeonTargetY, 
								KinkyDungeonRootDirectory + "Target" + retType + ".png",
								(KinkyDungeonTargetX - CamX)*KinkyDungeonGridSizeDisplay, (KinkyDungeonTargetY - CamY)*KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, undefined, {
									zIndex: 100,
								tint: (retType == "Move" && KinkyDungeonFastMoveSuppress) ? 0xff7777 : 0xffffff
								});
							if (KinkyDungeonSlowLevel < 10) {
								//if (!KinkyDungeonEnemyAt(KinkyDungeonTargetX, KinkyDungeonTargetY)
								//|| KDCanPassEnemy(KinkyDungeonPlayerEntity, KinkyDungeonEnemyAt(KinkyDungeonTargetX, KinkyDungeonTargetY))) {
								let diststart = Math.max(1, Math.round(KinkyDungeonSlowLevel));
								let dist = diststart;
								//let path = KinkyDungeonFindPath(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, KinkyDungeonTargetX, KinkyDungeonTargetY, false, false, true, KinkyDungeonMovableTilesSmartEnemy, false, false, false);
								//let requireLight = KinkyDungeonVisionGet(KinkyDungeonTargetX, KinkyDungeonTargetY) > 0;
								let path = KDGetFastMovePath(KinkyDungeonTargetX, KinkyDungeonTargetY);
								if (path?.length > 1) {
									dist *= path.length;
								}
								let allDashed = KinkyDungeonSlowLevel > 1;
								let slowed = KDGameData.MovePoints < 0;
								if (KDGameData.MovePoints < 0) {
									if (path?.length > 1) {
										dist -= diststart;
										dist -= Math.min(0, KDGameData.MovePoints - 1);
									} else dist = 1 - KDGameData.MovePoints;
								} else if (!KDToggles.LazyWalk || KinkyDungeonInDanger()) {
									if (path?.length > 1) {
										dist -= Math.max(0, diststart - 1);
									} else dist = 1;
								}
								dist = Math.ceil(Math.max(0, dist));
								if (!KDDrewEnemyTooltip && !KDDrewEnemyTooltipThisFrame)
									DrawTextKD("x" + dist, (KinkyDungeonTargetX - CamX + 0.5)*KinkyDungeonGridSizeDisplay, (KinkyDungeonTargetY - CamY + 0.5)*KinkyDungeonGridSizeDisplay, "#ffaa44");
								
								if (path?.length > 0 && KDToggles.ShowPath && !(KinkyDungeonTargetX == KDPlayer().x && KinkyDungeonTargetY == KDPlayer().y)) {
									
									let lastP = KDPlayer();
									let color = KinkyDungeonFastMoveSuppress ? 0xff5555 : 0xffaaaa;
									let ii = 0;
									for (let p of path) {
										let singleDash = !allDashed
											&& KinkyDungeonVisionGet(p.x, p.y) > 0.1
											&& KinkyDungeonFogGet(p.x, p.y) > 0.1
											&& KDTileSlows(KDPlayer(), p.x, p.y);
										let lastSingleDash = !allDashed 
											&& KinkyDungeonVisionGet(lastP.x, lastP.y) > 0.1
											&& KinkyDungeonFogGet(lastP.x, lastP.y) > 0.1
											&& KDTileSlows(KDPlayer(), lastP.x, lastP.y);
										let dashed = allDashed;
										KDPathGraphics.lineStyle({
											width: slowed ? KDFastPathWidthSlowed : (dashed ? KDFastPathWidth : (KDFastPathWidth-1)),
											color: color,
											cap: PIXI.LINE_CAP.ROUND,
											join: PIXI.LINE_JOIN.ROUND,
											miterLimit: KDFastPathWidth});
										let edgeNode = p == path[0] || p == path[path.length-1];
										let fixedp = (p == path[0]) ? (((dashed || lastSingleDash) && path.length == 1) ? KDPathFixP_DashStart(lastP, p) : KDPathFixP_Edge(lastP, p)) : 
											(dashed || lastSingleDash ? (!edgeNode ? KDPathFixP_MiddleA(lastP, p) :
												KDPathFixP_Middle(lastP, p)) : KDPathFixP_MiddleSolid(lastP))
										if (dashed || lastSingleDash || p == path[0])
											KDPathGraphics.moveTo((fixedp.x - CamX)*KinkyDungeonGridSizeDisplay, (fixedp.y - CamY)*KinkyDungeonGridSizeDisplay);
										
										fixedp = (p == path[path.length-1]) ? KDPathFixP_Edge(p, lastP) : 
											(dashed || singleDash ? (!edgeNode ? KDPathFixP_MiddleB(lastP, p) :
												KDPathFixP_Middle(p, lastP)) : KDPathFixP_MiddleSolid(p))
										KDPathGraphics.lineTo((fixedp.x - CamX)*KinkyDungeonGridSizeDisplay, (fixedp.y - CamY)*KinkyDungeonGridSizeDisplay);
									
										if (!edgeNode && (dashed || singleDash)) {
											
											fixedp = KDPathFixP_MiddleA(p, lastP);
											KDPathGraphics.moveTo((fixedp.x - CamX)*KinkyDungeonGridSizeDisplay, (fixedp.y - CamY)*KinkyDungeonGridSizeDisplay);
											
											fixedp = KDPathFixP_MiddleB(p, lastP);
											KDPathGraphics.lineTo((fixedp.x - CamX)*KinkyDungeonGridSizeDisplay, (fixedp.y - CamY)*KinkyDungeonGridSizeDisplay);
										
										}
										lastP = p;
										/**
										if (p.x != KinkyDungeonTargetX || p.y != KinkyDungeonTargetY) {
											KDDraw(kdstatusboard, kdpixisprites, `ui_movereticule_${p.x},${p.y}`, KinkyDungeonRootDirectory + "UI/PathDisplay.png",
												(p.x - CamX)*KinkyDungeonGridSizeDisplay, (p.y - CamY)*KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, undefined, {
													zIndex: 100,
													tint: KinkyDungeonFastMoveSuppress ? 0xff7777 : 0xffffff
												});
										}
										*/
											
									}
								}
								//}
							}
						}
					} else if ((mouseDown && KDMouseInPlayableArea()) || (KinkyDungeonMoveDirection.x != 0 || KinkyDungeonMoveDirection.y != 0)) {
						let xx = KinkyDungeonMoveDirection.x + KinkyDungeonPlayerEntity.x;
						let yy = KinkyDungeonMoveDirection.y + KinkyDungeonPlayerEntity.y;
						if (KinkyDungeonSlowLevel < 2 && MouseIn(canvasOffsetX + (xx - CamX)*KinkyDungeonGridSizeDisplay, canvasOffsetY + (yy - CamY)*KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay)) {
							let SuppressSprintTo = true;
							
							if (KinkyDungeonSuppressSprint != SuppressSprintTo) {
								KDSendInput("setAutoSprint", {
									Auto: KDGameData.AutoSprintTriggered,
									Sprint: KinkyDungeonToggleAutoSprint,
									Suppress: SuppressSprintTo,
								})
							}
						}
						if (!KinkyDungeonSuppressSprint && KinkyDungeonToggleAutoSprint && (KDCanSprint())) {
							if (KinkyDungeonMoveDirection.x || KinkyDungeonMoveDirection.y) {
								let newX = KinkyDungeonMoveDirection.x * (KinkyDungeonSlowLevel < 2 ? 2 : 1) + KinkyDungeonPlayerEntity.x;
								let newY = KinkyDungeonMoveDirection.y * (KinkyDungeonSlowLevel < 2 ? 2 : 1) + KinkyDungeonPlayerEntity.y;
								let tile = KinkyDungeonMapGet(newX, newY);
								if (KinkyDungeonMovableTilesEnemy.includes(tile)
									&& KinkyDungeonNoEnemy(newX, newY)) {
									KDDraw(kdstatusboard, kdpixisprites, "ui_movesprint", KinkyDungeonRootDirectory + "Sprint.png",
										(newX - CamX)*KinkyDungeonGridSizeDisplay, (newY - CamY)*KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, undefined, {
											zIndex: 99,
										});
									DrawTextKD(Math.round(-KDSprintCost()*10) + TextGet("KDSprintCostUnit"),
										(newX - CamX + 0.5)*KinkyDungeonGridSizeDisplay,
										(newY - CamY - 0.25)*KinkyDungeonGridSizeDisplay, KDBaseMint,
									 undefined, undefined, undefined, 100.1);

									xx = newX;
									yy = newY;
								}
							}
						} else if ((KinkyDungeonSlowLevel > 1 || KDGameData.MovePoints < 0) && KinkyDungeonSlowLevel < 10) {
							if (!KinkyDungeonEnemyAt(xx, yy) || KDCanPassEnemy(KinkyDungeonPlayerEntity, KinkyDungeonEnemyAt(xx, yy))) {
								let dist = Math.max(1, Math.round(KinkyDungeonSlowLevel));

								if (KDGameData.MovePoints < 0) {
									dist = 1 - KDGameData.MovePoints;
								} else if (!KDToggles.LazyWalk || KinkyDungeonInDanger()) dist = 1;
								dist = Math.ceil(Math.max(0, dist));
								if (!KDDrewEnemyTooltip && !KDDrewEnemyTooltipThisFrame)
									DrawTextKD("x" + dist, (xx - CamX + 0.5)*KinkyDungeonGridSizeDisplay, 
									(yy - CamY + 0.5)*KinkyDungeonGridSizeDisplay, "#ffaa44",
									undefined, undefined, undefined, 100.1);
							}
						}
						KDDraw(kdstatusboard, kdpixisprites, "ui_movereticule" + KinkyDungeonTargetX + "," + KinkyDungeonTargetY, KinkyDungeonRootDirectory + "Target" + KDGetTargetRetType(xx, yy) + ".png",
							(xx - CamX)*KinkyDungeonGridSizeDisplay, (yy - CamY)*KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, undefined, {
								zIndex: 100,
							});

					}
				}


				let cursorX = Math.round((MouseX - KinkyDungeonGridSizeDisplay/2 - canvasOffsetX)/KinkyDungeonGridSizeDisplay) + KinkyDungeonCamX;
				let cursorY = Math.round((MouseY - KinkyDungeonGridSizeDisplay/2 - canvasOffsetY)/KinkyDungeonGridSizeDisplay) + KinkyDungeonCamY;
				if (NPCTooltipZoomIn) {
					NPCTooltipZoomIn = false;
				} else if (KDNPCTooltipZoomOutReady()) {
					NPCTooltipZoomCurrent = Math.max(1, NPCTooltipZoomCurrent - 1.4 * KDDrawDelta*0.001);
					if (NPCTooltipZoomX > 0) NPCTooltipZoomX = Math.max(0, NPCTooltipZoomX - 1.4 * KDDrawDelta*0.001);
					else if (NPCTooltipZoomX < 0) NPCTooltipZoomX = Math.min(0, NPCTooltipZoomX + 1.4 * KDDrawDelta*0.001);
					if (NPCTooltipZoomY > 0) NPCTooltipZoomY = Math.max(0, NPCTooltipZoomY - 1.4 * KDDrawDelta*0.001);
					else if (NPCTooltipZoomY < 0) NPCTooltipZoomY = Math.min(0, NPCTooltipZoomY + 1.4 * KDDrawDelta*0.001);
				}
				if (KDMouseInPlayableArea() && (KinkyDungeonVisionGet(cursorX, cursorY) > 0 || tooltips.length > 0)) {

					let ambushTile = "";
					let enemy = KinkyDungeonEnemyAt(cursorX, cursorY);
					if (enemy && KDCanSeeEnemy(KinkyDungeonEnemyAt(cursorX, cursorY))) {
						if (!enemy.ambushtrigger && KDAIType[KDGetAI(KinkyDungeonEnemyAt(cursorX, cursorY))]?.ambushtile) {
							ambushTile = KDAIType[KDGetAI(enemy)].ambushtile;
							KDShowExtraTooltipCycle = 0;
							KDShowExtraTooltipMaxCycle = 0;
						} else {
							tooltips.push((offset: number) => KDDrawEnemyTooltip(enemy, offset, true));
							if (KDToggles.ExtraTooltipCycle
								&& CommonTime() > lastExtraTooltipCycleTimeAuto_Delay + lastExtraTooltipCycleTimeAuto) {
									lastExtraTooltipCycleTimeAuto = CommonTime();
									KDShowExtraTooltipCycle = (KDShowExtraTooltipCycle + 1) % (KDShowExtraTooltipMaxCycle + 1);
								}
						}
					} else {
						KDShowExtraTooltipCycle = 0;
						KDShowExtraTooltipMaxCycle = 0;
					}

					if (!enemy && KDGameData.CurrentDialog) {
						enemy = KDGetSpeaker(true);
						if (enemy)
							tooltips.push((offset: number) => KDDrawEnemyDialogue(enemy, offset));
					}

					let items = KDMapData.GroundItems.filter((item) => {return item.x == cursorX && item.y == cursorY;});
					if (items.length > 0) {
						tooltips.push((offset: number) => KDDrawItemsTooltip(items, offset));
					}

					let eTiles = KDGetEffectTiles(cursorX, cursorY);
					for (let etile of Object.values(eTiles)) {
						if (KDEffectTileTooltips[etile.name] && KDCanSeeEffectTile(etile)) {
							tooltips.push((offset: number) => KDDrawEffectTileTooltip(etile, cursorX, cursorY, offset));
						}
					}
					let tile = ambushTile || KinkyDungeonMapGet(cursorX, cursorY);
					if (KDTileTooltips[tile] && (KinkyDungeonInspect || KDInteracting || KDTileTooltips[tile](cursorX, cursorY).noInspect)) {
						tooltips.push((offset: number) => KDDrawTileTooltip(tile, cursorX, cursorY, offset));
					}
				} else if (KDGameData.CurrentDialog) {
					let enemy = KDGetSpeaker();
					if (enemy)
						tooltips.push((offset: number) => KDDrawEnemyDialogue(enemy, offset));
				}

				let tooltipOffset = KDFocusControls ? 70 : 0;
				for (let t of tooltips) {
					tooltipOffset = t(tooltipOffset);
				}

				if (KinkyDungeonFastMoveSuppress) {
					DrawRectKD(kdcanvas, kdpixisprites, "redborder", {
						Left: canvasOffsetX,
						Top: canvasOffsetY,
						Width: KinkyDungeonCanvas.width,
						Height: KinkyDungeonCanvas.height,
						Color: "#ff4444",
						LineWidth: 2,
						zIndex: 10,
					});
					/*KinkyDungeonContext.beginPath();
					KinkyDungeonContext.rect(0, 0, KinkyDungeonCanvas.width, KinkyDungeonCanvas.height);
					KinkyDungeonContext.lineWidth = 4;
					KinkyDungeonContext.strokeStyle = "#ff4444";
					KinkyDungeonContext.stroke();*/
				}

				if (KinkyDungeonLastTurnAction == "Struggle" && KinkyDungeonCurrentEscapingItem && KinkyDungeonCurrentEscapingItem.lock) {
					KDDraw(kdstatusboard, kdpixisprites, "ui_lock", KinkyDungeonRootDirectory + "Lock.png",
						(KinkyDungeonPlayerEntity.visual_x - CamX - CamX_offsetVis)*KinkyDungeonGridSizeDisplay,
						(KinkyDungeonPlayerEntity.visual_y - CamY - CamY_offsetVis)*KinkyDungeonGridSizeDisplay - 60,
						KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay);
				}

				// Cull the sprites that werent rendered or updated this frame
				for (let sprite of kdpixisprites.entries()) {
					if (!kdSpritesDrawn.has(sprite[0]) && sprite[1] && sprite[1].parent == kdgameboard) {
						sprite[1].parent.removeChild(sprite[1]);
						if (kdprimitiveparams.has(sprite[0])) kdprimitiveparams.delete(sprite[0]);
						kdpixisprites.delete(sprite[0]);
						delete sprite[1].filters;
						sprite[1].destroy();
					}
				}



			}

			if (StandalonePatched) {
				if (KDBGColor) {
					FillRectKD(kdcanvas, kdpixisprites, "playerbg", {
						Left: 0,
						Top: 0,
						Width: KinkyDungeonDrawState == "Game" ? 500 : 2000,
						Height: 1000,
						Color: KDBGColor,
						zIndex: KinkyDungeonDrawState == "Game" ? -1 : -1000,
						alpha: StandalonePatched ? KDUIAlpha : 0.01,
					});
				}
				if (KinkyDungeonCheckClothesLoss) KinkyDungeonDressPlayer();
				DrawCharacter(KinkyDungeonPlayer, 
					KDPlayerPos().x, 
					KDPlayerPos().y, KDCharSize, 
					undefined, undefined, undefined, 
					undefined, KinkyDungeonDrawState == "Game" ? KDGamePlayerZIndex : - 20, KDToggles.FlipPlayer,
					undefined, KDMAINPORTRAITID);

			}
			if (KinkyDungeonSleepiness) {
				CharacterSetFacialExpression(KinkyDungeonPlayer, "Emoticon", "Sleep");
			} else CharacterSetFacialExpression(KinkyDungeonPlayer, "Emoticon", null);

			// Draw the player no matter what

			let PlayerModel = StandalonePatched ? KDCurrentModels.get(KinkyDungeonPlayer) : null;
			let zoom = KDPlayerZoom(PlayerModel);

			if (KDDrawPlayer)
				KDDrawChibi(PlayerModel.Character,
					canvasOffsetX
						+ (KinkyDungeonPlayerEntity.visual_x - CamX - CamX_offsetVis)*KinkyDungeonGridSizeDisplay
						+ (KinkyDungeonGridSizeDisplay/4),
					canvasOffsetY
						+ (KinkyDungeonPlayerEntity.visual_y - CamY - CamY_offsetVis)*KinkyDungeonGridSizeDisplay
						+ (KinkyDungeonGridSizeDisplay/6),
						zoom, "MainPlayerChibi");

			if ((KDToggles.ShowFacing || KDGetInertia(KDPlayer()) > 0)
					&& (KinkyDungeonPlayerEntity.facing_y || KinkyDungeonPlayerEntity.facing_x)) {
				KDDraw(kdstatusboard, kdpixisprites, "ui_playerfacing", KinkyDungeonRootDirectory + "UI/PlayerFacing.png",
					(KinkyDungeonPlayerEntity.x + KinkyDungeonPlayerEntity.facing_x - CamX + 0.5)*KinkyDungeonGridSizeDisplay,
					(KinkyDungeonPlayerEntity.y + KinkyDungeonPlayerEntity.facing_y - CamY + 0.5)*KinkyDungeonGridSizeDisplay,
					KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, Math.atan2(KinkyDungeonPlayerEntity.facing_y, KinkyDungeonPlayerEntity.facing_x), {
						zIndex: 100,
						anchorx: 0.5,
						anchory: 0.5,
					});
			}


			KinkyDungeonDrawEnemiesHP(KDDrawDelta || 0, canvasOffsetX, canvasOffsetY, CamX+CamX_offset, CamY+CamY_offset,
				StandalonePatched ? CamX_offsetVis : 0, StandalonePatched ? CamY_offsetVis : 0);
			KinkyDungeonDrawFloaters(CamX+CamX_offsetVis, CamY+CamY_offsetVis);

			if (KinkyDungeonCanvas) {
				if (KDToggles.ForceWarnings || KDMouseInPlayableArea() || KDMousePlayableAreaStatusFade) {
					let barInt = 0;
					if (KinkyDungeonStatStamina < KinkyDungeonStatStaminaMax*0.99) {
						if (KinkyDungeonStatStamina != undefined && !(KinkyDungeonPlayerEntity.visual_stamina == KinkyDungeonStatStamina)) {
							KinkyDungeonPlayerEntity.visual_stamina = KDEaseValue(KDDrawDelta || 0, (KinkyDungeonPlayerEntity.visual_stamina != undefined ? KinkyDungeonPlayerEntity.visual_stamina : KinkyDungeonStatStaminaMax), KinkyDungeonStatStamina, KDBarAdvanceRate, KDBarAdvanceRateMin * KinkyDungeonStatStaminaMax);
						}
						KinkyDungeonBarTo(kdenemystatusboard,
							canvasOffsetX + (KinkyDungeonPlayerEntity.visual_x - CamX)*KinkyDungeonGridSizeDisplay,
							canvasOffsetY + (KinkyDungeonPlayerEntity.visual_y - CamY)*KinkyDungeonGridSizeDisplay - 12 - 13 * barInt,
							KinkyDungeonGridSizeDisplay, 8, 100 * KinkyDungeonPlayerEntity.visual_stamina / KinkyDungeonStatStaminaMax, !KDCanAttack() ? KDBaseRed : "#44ff44", KDTextGray0);
						barInt += 1;
					}
					if (KinkyDungeonStatMana < KinkyDungeonStatManaMax*0.99 || KinkyDungeonTargetingSpell || KDFlashMana > 0) {
						KDFlashMana = Math.max(0, KDFlashMana - KDDrawDelta);
						if (KinkyDungeonStatMana != undefined && !(KinkyDungeonPlayerEntity.visual_mana == KinkyDungeonStatMana)) {
							KinkyDungeonPlayerEntity.visual_mana = KDEaseValue(KDDrawDelta || 0, (KinkyDungeonPlayerEntity.visual_mana != undefined ? KinkyDungeonPlayerEntity.visual_mana : KinkyDungeonStatManaMax), KinkyDungeonStatMana, KDBarAdvanceRate, KDBarAdvanceRateMin * KinkyDungeonStatManaMax);
						}
						KinkyDungeonBarTo(kdenemystatusboard,
							canvasOffsetX + (KinkyDungeonPlayerEntity.visual_x - CamX)*KinkyDungeonGridSizeDisplay,
							canvasOffsetY + (KinkyDungeonPlayerEntity.visual_y - CamY)*KinkyDungeonGridSizeDisplay - 12 - 13 * barInt,
							KinkyDungeonGridSizeDisplay, 8, 100 * KinkyDungeonPlayerEntity.visual_mana / KinkyDungeonStatManaMax, (KDFlashMana > 0 || (KinkyDungeonTargetingSpell && KinkyDungeonStatMana <
								KinkyDungeonGetManaCost(
									KinkyDungeonTargetingSpell,
									!KinkyDungeonTargetingSpell.active && KinkyDungeonTargetingSpell.passive,
									!KinkyDungeonTargetingSpell.active && KinkyDungeonTargetingSpell.type == "passive"))) ?
								(KDFlashMana % 500 > 250 ? KDBaseWhite : "#888888") : KDBaseLightBlue, (KDFlashMana % 500 > 250 ? "#444444" : KDTextGray0));
						barInt += 1;
					}
				}
				/*for (let b of Object.values(KinkyDungeonPlayerBuffs)) {
					if (b && b.aura && b.duration > 0 && b.duration < 999) {
						if (!b.maxduration) b.maxduration = b.duration;
						KinkyDungeonBar(canvasOffsetX + (KinkyDungeonPlayerEntity.visual_x - CamX-CamX_offsetVis)*KinkyDungeonGridSizeDisplay, canvasOffsetY + (KinkyDungeonPlayerEntity.visual_y - CamY-CamY_offsetVis)*KinkyDungeonGridSizeDisplay - 12 - 13 * barInt,
							KinkyDungeonGridSizeDisplay, 12, 100 * b.duration / b.maxduration, b.aura, KDTextGray0);
						barInt += 1;
					}
				}*/





				if (KinkyDungeonCurrentEscapingItem && KinkyDungeonFlags.get("escaping")) {
					let item = KinkyDungeonCurrentEscapingItem;
					let value = 0;
					let value2 = 0;
					let color = "#ecebe7";
					let color2 = KDBaseRed;
					if (KinkyDungeonCurrentEscapingMethod == "Struggle") {
						if (item.struggleProgress)
							value = item.struggleProgress;
						if (item.cutProgress)
							value2 = item.cutProgress;
					} else if (KinkyDungeonCurrentEscapingMethod == "Pick" && item.pickProgress) {
						value = item.pickProgress;
						color = "#ceaaed";
					} else if (KinkyDungeonCurrentEscapingMethod == "Remove") {
						if (item.struggleProgress)
							value = item.struggleProgress;
						if (item.cutProgress)
							value2 = item.cutProgress;
					} else if (KinkyDungeonCurrentEscapingMethod == "Cut") {
						if (item.struggleProgress)
							value = item.struggleProgress;
						if (item.cutProgress)
							value2 = item.cutProgress;
					} else if (KinkyDungeonCurrentEscapingMethod == "Unlock" && item.unlockProgress) {
						value = item.unlockProgress;
						color = "#d0ffea";
					}
					let xAdd = 0;
					let yAdd = 0;
					if (KinkyDungeonStruggleTime > CommonTime()) {
						xAdd = Math.round(-1 + 2*Math.random());
						yAdd = Math.round(-1 + 2*Math.random());
					}
					if (value <= 1)
						KinkyDungeonBar(canvasOffsetX + xAdd + (KinkyDungeonPlayerEntity.visual_x - CamX-CamX_offsetVis)*KinkyDungeonGridSizeDisplay, canvasOffsetY + yAdd + (KinkyDungeonPlayerEntity.visual_y - CamY-CamY_offset)*KinkyDungeonGridSizeDisplay - 24,
							KinkyDungeonGridSizeDisplay, 12, Math.max(7, Math.min(100, 100 * (value + value2))), color, KDTextGray0);
					if (value2 && value <= 1) {
						KinkyDungeonBar(canvasOffsetX + xAdd + (KinkyDungeonPlayerEntity.visual_x - CamX-CamX_offsetVis)*KinkyDungeonGridSizeDisplay, canvasOffsetY + yAdd + (KinkyDungeonPlayerEntity.visual_y - CamY-CamY_offset)*KinkyDungeonGridSizeDisplay - 24,
							KinkyDungeonGridSizeDisplay, 12, Math.max(7, 100 * value2), color2, "none");
					}
				}

				KinkyDungeonDrawTethers(CamX+CamX_offset, CamY+CamY_offset);

				if (tooltip && KDMouseInPlayableArea()) {
					DrawTextFitKD(tooltip, 
						canvasOffsetX + (tooltipX - CamX + 0.5)*KinkyDungeonGridSizeDisplay, 
						canvasOffsetY + (tooltipY - CamY)*KinkyDungeonGridSizeDisplay, 
						200, KDBaseWhite, KDTextGray2);
				}
			}

			if (KinkyDungeonPlayerEntity.dialogue) {
				let yboost = 0;//-1*KinkyDungeonGridSizeDisplay/7;
				let xx = canvasOffsetX + (KinkyDungeonPlayerEntity.visual_x - CamX-CamX_offsetVis)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/2;
				let yy = yboost + canvasOffsetY + (KinkyDungeonPlayerEntity.visual_y - CamY-CamY_offsetVis)*KinkyDungeonGridSizeDisplay - KinkyDungeonGridSizeDisplay/2;
				DrawTextFitKDTo(kddialoguecanvas, KinkyDungeonPlayerEntity.dialogue,
					xx,
					yy,
					700, KinkyDungeonPlayerEntity.dialogueColor, KDTextGray0, 24, undefined, undefined,
				(KDFloaterGridCache[Math.round(KDFloaterGridRes * xx / PIXIWidth)
					+ "," + Math.round(KDFloaterGridRes * yy / PIXIHeight)]) ? KDFloaterGridWipedOutAlpha : undefined);
			}



			let altType = KDGetAltType(MiniGameKinkyDungeonLevel);
			if (altType?.drawscript) {
				altType.drawscript(KDDrawDelta, CamX, CamY, CamX_offsetVis, CamY_offsetVis);
			}

			if (!KDModalArea) {
				KDModalArea_x = 600;
				KDModalArea_y = 700;
				KDModalArea_width = 800;
				KDModalArea_height = 100;
			}

			KinkyDungeonDrawInterface(KinkyDungeonIsPlayer());

			if (KDGameData.CurrentDialog) {
				KDDrawDialogue(KinkyDungeonDrawDelta);
			}

			if (!KinkyDungeonTargetingSpell)
				KinkyDungeonDrawMessages();

			// Draw the quick inventory
			if (KDShowQuickInv()) {
				KinkyDungeonDrawQuickInv();
			}

			KinkyDungeonSendEvent("afterDrawFrame", data);
		}
		/*else {
			DrawTextKD(TextGet("KinkyDungeonLoading"), 1100, 500, KDBaseWhite, KDTextGray2);
			if (CommonTime() > KinkyDungeonGameDataNullTimerTime + KinkyDungeonGameDataNullTimer) {
				ServerSend("ChatRoomChat", { Content: "RequestFullKinkyDungeonData", Type: "Hidden", Target: KinkyDungeonPlayerCharacter.MemberNumber });
				KinkyDungeonGameDataNullTimerTime = CommonTime();
			}
		}*/
	} else {


		if (KDCustomDraw[KinkyDungeonDrawState]) {
			KDCustomDraw[KinkyDungeonDrawState]();
		}
		else if (KinkyDungeonDrawState == "Orb") {
			KinkyDungeonDrawOrb();
			KinkyDungeonDrawPlayerNameInMenus()
		} else if (KinkyDungeonDrawState == "PerkOrb") {
			KinkyDungeonDrawPerkOrb();
			KinkyDungeonDrawPlayerNameInMenus()
		} else if (KinkyDungeonDrawState == "Heart") {
			KinkyDungeonDrawHeart();
			KinkyDungeonDrawPlayerNameInMenus()
		} else if (KinkyDungeonDrawState == "Magic") {
			KDDrawNavBar(-2);
			KinkyDungeonDrawPlayerNameInMenus()
			//DrawButtonKDEx("return", (bdata) => {KDGoToScreen("Game"); return true;}, true, KDReturnButtonXX, 925, 165, 60, TextGet("KinkyDungeonGame"), KDBaseWhite, "", "");
			KinkyDungeonDrawMagic();
		} else if (KinkyDungeonDrawState == "MagicSpells") {
			//DrawButtonKDEx("return", (bdata) => {KDGoToScreen("Game"); return true;}, true, KDReturnButtonXX, 925, 165, 60, TextGet("KinkyDungeonGame"), KDBaseWhite, "", "");
			KDDrawNavBar(2);
			KinkyDungeonDrawPlayerNameInMenus()
			KinkyDungeonDrawMagicSpells();
		} else if (KinkyDungeonDrawState == "Inventory") {
			//DrawButtonKDEx("return", (bdata) => {KDGoToScreen("Game"); return true;}, true, KDReturnButtonXX, 925, 165, 60, TextGet("KinkyDungeonGame"), KDBaseWhite, "", "");
			KDDrawNavBar(1);
			KinkyDungeonDrawPlayerNameInMenus()
			KinkyDungeonDrawInventory();
		} else if (KinkyDungeonDrawState == "Logbook") {
			KDDrawNavBar(3);
			KinkyDungeonDrawPlayerNameInMenus()
			//DrawButtonKDEx("return", (bdata) => {KDGoToScreen("Game"); return true;}, true, KDReturnButtonXX, 925, 165, 60, TextGet("KinkyDungeonGame"), KDBaseWhite, "", "");
			KinkyDungeonDrawLore();
		} else if (KinkyDungeonDrawState == "Quest") {
			KDDrawNavBar(3);
			KinkyDungeonDrawPlayerNameInMenus()
			KinkyDungeonDrawQuest();
		} else if (KinkyDungeonDrawState == "Titles") {
			KDDrawNavBar(3);
			KinkyDungeonDrawPlayerNameInMenus()
			KinkyDungeonDrawTitles();
		} else if (KinkyDungeonDrawState == "Collection") {
			KDDrawNavBar(4);
			KinkyDungeonDrawPlayerNameInMenus()
			KinkyDungeonDrawCollection();
		} else if (KinkyDungeonDrawState == "Facilities") {
			KDDrawNavBar(4);
			KinkyDungeonDrawPlayerNameInMenus()
			KinkyDungeonDrawFacilities();
		}  else if (KinkyDungeonDrawState == "Progress") {
			KDDrawNavBar(1);
			KinkyDungeonDrawPlayerNameInMenus()
			KinkyDungeonDrawProgress();
		} else if (KinkyDungeonDrawState == "Container" && KDUI_CurrentContainer) {
			KDDrawNavBar(1);
			KinkyDungeonDrawPlayerNameInMenus()
			KDDrawContainer(KDUI_CurrentContainer, undefined, KDGameData.Containers[KDUI_CurrentContainer]?.filters, KDValidateContainer(KDGameData.Containers[KDUI_CurrentContainer]));
		} 


		else if (KinkyDungeonDrawState == "Reputation") {
			//DrawButtonKDEx("return", (bdata) => {KDGoToScreen("Game"); return true;}, true, KDReturnButtonXX, 925, 165, 60, TextGet("KinkyDungeonGame"), KDBaseWhite, "", "");
			KDDrawNavBar(3);
			KinkyDungeonDrawPlayerNameInMenus()
			KinkyDungeonDrawReputation();
		} else if (KinkyDungeonDrawState == "Restart") {
			KDDrawNavBar(0);
			if (TestMode) {
				DrawCheckboxVis(600, 20, 64, 64, TextGet("KDDebug_DebugMode"), KDDebugMode, false, KDBaseWhite);
				if (KDDebugMode) {
					ElementPosition("DebugItem", 1650, 212, 300, 64);
					ElementPosition("DebugEnemy", 1650, 52, 300, 64);
					

					let Di = ElementValue("DebugItem");
					let De = ElementValue("DebugEnemy");
					let dd = 30;
					let i = 0;
					for (let r of KinkyDungeonRestraints) {
						if (i * dd < 1200 && r.name.includes(Di)) {
							DrawTextFitKD(r.name, 0, 15 + i * dd, 200, KDBaseWhite, KDTextGray0, undefined, "left");
							i++;
						}
					}
					i = 0;
					for (let r of Object.values(KinkyDungeonConsumables)) {
						if (i * dd < 1200 && r.name.includes(Di)) {
							DrawTextFitKD(r.name, 200, 15 + i * dd, 200, KDBaseLightBlue, KDTextGray0, undefined, "left");
							i++;
						}
					}
					i = 0;
					for (let r of KinkyDungeonEnemies) {
						if (i * dd < 1200 && r.name.includes(De)) {
							DrawTextFitKD(r.name, 400, 15 + i * dd, 200, KDBaseRed, KDTextGray0);
							i++;
						}
					}
					i = 0;
					for (let r of Object.values(KinkyDungeonWeapons)) {
						if (i * dd < 1200 && r.name.includes(Di)) {
							DrawTextFitKD(r.name, 1800, 15 + i * dd, 200, "orange", KDTextGray0);
							i++;
						}
					}
					i = 0;
					for (let r of KinkyDungeonOutfitsBase) {
						if (i * dd < 1200 && r.name.includes(Di)) {
							DrawTextFitKD(r.name, 900, 15 + i * dd, 200, KDBaseLightGreen, KDTextGray0);
							i++;
						}
					}

					DrawCheckboxVis(1100, 20, 64, 64, TextGet("KDDebug_VerboseConsole"), KDDebug, false, KDBaseWhite);
					DrawCheckboxVis(1100, 90, 64, 64, TextGet("KDDebug_ChangeablePerks"), KDDebugPerks, false, KDBaseWhite);
					DrawCheckboxVis(1100, 160, 64, 64, TextGet("KDDebug_UnlimitedGold"), KDDebugGold, false, KDBaseWhite);
					//DrawCheckboxVis(850, 300, 64, 64, "Link Under", KDDebugLink, false, KDBaseWhite);
					DrawCheckboxKDEx("debujgforceadd", ()=>{KDDebugforceadds = !KDDebugforceadds; return true;},
						true,850, 230, 64, 64, TextGet("KDDebug_ForciblyAddRestraintsFromInv"), KDDebugforceadds, false, KDBaseWhite);
					DrawCheckboxKDEx("debuglinkunder", ()=>{KDDebugLink = !KDDebugLink; return true;},
						true,850, 300, 64, 64, TextGet("KDDebug_LinkUnder"), KDDebugLink, false, KDBaseWhite);

					DrawButtonVis(1500, 100, 100, 64, TextGet("KDDebug_Enemy"), KDBaseWhite, "");
					DrawButtonVis(1600, 100, 100, 64, TextGet("KDDebug_Ally"), KDBaseWhite, "");
					DrawButtonVis(1700, 100, 100, 64, TextGet("KDDebug_Shop"), KDBaseWhite, "");
					DrawButtonVis(1500, 260, 300, 64, TextGet("KDDebug_AddToInventory"), KDBaseWhite, "");
					DrawButtonKDEx("debugtelestairs", () => {
						KDMapData.KeyQuota=0;
						KDMapData.ChestQuota=0;
						for (let enemy of KDMapData.Entities) {
							if (KDEnemyHasFlag(enemy, "killtarget")) {
								KinkyDungeonSetEnemyFlag(enemy, "killtarget", 0);
							}
						}
						if (KDMapData.EndPosition.x < 2) KDMapData.EndPosition.x = 2;
						if (KDMapData.EndPosition.y < 2) KDMapData.EndPosition.x = 2;
						if (KinkyDungeonWallTiles.includes(KinkyDungeonMapGet(KDMapData.EndPosition.x, KDMapData.EndPosition.y))) {
							KinkyDungeonMapSet(KDMapData.EndPosition.x, KDMapData.EndPosition.y, 's');
						}
						KDMovePlayer(KDMapData.EndPosition.x, KDMapData.EndPosition.y, false);
						KDMapData.TrapQuota=0;
						KDMapData.QuestQuota=0;
						KDGameData.DragonCaptured = true;
						KinkyDungeonSetFlag("BossUnlocked", -1);
						KinkyDungeonUpdateLightGrid = true;
						return true;
					}, true, 1100, 300, 300, 64, TextGet("KDDebug_TeleportToStairs"), KDBaseWhite, "");
					DrawButtonVis(1500, 320, 300, 64, TextGet("KDDebug_GetSaveCode"), KDBaseWhite, "");
					DrawButtonVis(1100, 370, 300, 64, TextGet("KDDebug_EnterParoleMode"), KDBaseWhite, "");
					DrawButtonKDEx("debugDefeat", (_bdata) => {
                        console.log("Defeat Enemy...");
                        KinkyDungeonTargetingSpell = KinkyDungeonHandleSpellCast({ name: "debugDefeat",
                            tags: ["metal", "binding", "utility"],
                            sfx: "MagicSlash",
                            school: "Conjure",
                            manacost: 0,
                            components: [],
                            mustTarget: true,
                            level: 1,
                            type: "special", special: "debugDefeat",
                            onhit: "", time: 1, power: 3.5, range: 15, size: 1, damage: "" }
                        )
                        KinkyDungeonTargetingSpellItem = null;
                        KinkyDungeonTargetingSpellWeapon = null;
                        KDGoToScreen("Game")
						KDResetAlternateInventoryRender();
                        return true;
                    }, true, 500, 96, 145, 48, TextGet("KDDebug_Defeat"), KDBaseWhite, "");
                    DrawButtonKDEx("debugBind", (_bdata) => {
                        console.log("Bind Enemy...");
                        KinkyDungeonTargetingSpell = KinkyDungeonHandleSpellCast({ name: "debugBind",
                            tags: ["metal", "binding", "utility"],
                            sfx: "MagicSlash",
                            school: "Conjure",
                            manacost: 0,
                            components: [],
                            mustTarget: true,
                            level: 1,
                            type: "special", special: "debugBind",
                            onhit: "", time: 1, power: 3.5, range: 15, size: 1, damage: "" }
                        )
                        KinkyDungeonTargetingSpellItem = null;
                        KinkyDungeonTargetingSpellWeapon = null;
                        KDGoToScreen("Game")
						KDResetAlternateInventoryRender();
                        return true;
                    }, true, 655, 96, 145, 48, TextGet("KDDebug_Bind"), KDBaseWhite, "");
					DrawButtonKDEx("debugAddKey", (_bdata) => {
						KDAddConsumable("Pick", 10);
						KDAddConsumable("RedKey", 10);
						KDAddConsumable("BlueKey", 10);
						return true;
					}, true, 500, 160, 300, 64, TextGet("KDDebug_AddKeysAndLockpicks"), KDBaseWhite, "");
					DrawButtonKDEx("debugAddVision", (_bdata) => {
						KinkyDungeonSeeAll = !KinkyDungeonSeeAll;
						return true;
					}, true, 500, 240, 300, 64, TextGet("KDDebug_ToggleOmniVision"), KDBaseWhite, "");
					DrawButtonKDEx("debugAddSP", (_bdata) => {
						KinkyDungeonSpellPoints += 10;
						return true;
					}, true, 500, 320, 300, 64, TextGet("KDDebug_Add10SpellPoints"), KDBaseWhite, "");
					DrawButtonKDEx("debugClearQuickInv", (_bdata) => {
						KinkyDungeonInventory.get('looserestraint').clear();
						KinkyDungeonAdvanceTime(0, true);
						return true;
					}, true, 500, 400, 300, 64, TextGet("KDDebug_ClearLooseRestraints"), KDBaseWhite, "");
					DrawButtonKDEx("debugClearPlayerInv", (_bdata) => {
						KinkyDungeonInventory.get('restraint').clear();
						KinkyDungeonAdvanceTime(0, true);
						return true;
					}, true, 500, 480, 300, 64, TextGet("KDDebug_ClearWornRestraints"), KDBaseWhite, "");


					DrawButtonKDEx("debugVisitStorage", (_bdata) => {
						KinkyDungeonSetFlag("storageChestOpened", -1);
						KDGetContainer("PlayerChest", undefined, undefined, true, KDPlayerChestFilters);

						KDUI_ContainerBackScreen = KinkyDungeonDrawState;
						KDGoToScreen("Container"),
						KinkyDungeonCurrentFilter = "All";
						KDUI_CurrentContainer = "PlayerChest";
						return true;
					}, true, 710, 560, 200, 64, TextGet("KDDebug_OpenStorage"), KDBaseWhite, "");


					DrawButtonKDEx("debugaddallrest", (_bdata) => {
						// eslint-disable-next-line no-unused-vars
						for (let r of KinkyDungeonRestraints) {
							if (!KinkyDungeonInventoryGetLoose(r.name))
								KinkyDungeonInventoryAddLoose(r.name);
						}
						return true;
					}, true, 500, 560, 200, 64, TextGet("KDDebug_AddAllRestraints"), KDBaseWhite, "");
					DrawButtonKDEx("debugIncFloor", (_bdata) => {
						MiniGameKinkyDungeonLevel += 1;
						KDCurrentWorldSlot.y += 1;
						KDGameData.JourneyY += 1;
						KinkyDungeonSendEvent("tickFlags", {delta: 1});
						KDTickSpecialStats();
						return true;
					}, true, 500, 640, 300, 64, TextGet("KDDebug_IncrementFloor"), KDBaseWhite, "");
					DrawButtonKDEx("RestSP", (_bdata) => {
                        KDChangeStamina("","","",100)
                        return true;
                    }, true, 500, 720, 145, 48, TextGet("KDDebug_RestSP"), KDBaseWhite, "")
                    DrawButtonKDEx("+maxSP", (_bdata) => {
                        KDGameData.StatMaxBonus.SP += 10;
                        return true;
                    }, true, 655, 720, 145, 48, TextGet("KDDebug_PlusMaxSP"), "#44ff00", "")
                    DrawButtonKDEx("RestMP", (_bdata) => {
                        KDChangeMana("","","",100)
                        return true;
                    }, true, 500, 780, 145, 48, TextGet("KDDebug_RestMP"), KDBaseWhite, "")
                    DrawButtonKDEx("+maxMP", (_bdata) => {
                        KDGameData.StatMaxBonus.MP += 10;
                        return true;
                    }, true, 655, 780, 145, 48, TextGet("KDDebug_PlusMaxMP"), KDBaseBaby, "")
                    DrawButtonKDEx("RestWP", (_bdata) => {
                        KDChangeWill("","","",100)
                        return true;
                    }, true, 500, 840, 145, 48, TextGet("KDDebug_RestWP"), KDBaseWhite, "")
                    DrawButtonKDEx("+maxWP", (_bdata) => {
                        KDGameData.StatMaxBonus.WP += 10;
                        return true;
                    }, true, 655, 840, 145, 48, TextGet("KDDebug_PlusMaxWP"), KDBaseRed, "")
                    DrawButtonKDEx("RestDP", (_bdata) => {
                        KDChangeDistraction("","","",-100)
                        KDChangeDesire("","","",-100,true)
                        return true;
                    }, true, 500, 900, 145, 48, TextGet("KDDebug_RestDP"), KDBaseWhite, "")
                    DrawButtonKDEx("+maxDP", (_bdata) => {
                        KDGameData.StatMaxBonus.AP += 10;
                        return true;
                    }, true, 655, 900, 145, 48, TextGet("KDDebug_PlusMaxDP"), "#ffaaaa", "")



				}
			}


			DrawTextFitKD(TextGet("KinkyDungeonRestartConfirm"), 1250, 400, 1000, KDBaseWhite, "#333333");
			DrawButtonKDEx("returnbutton", () => {
				KDResetAlternateInventoryRender();
				KDGoToScreen("Game");

				KDRefreshCharacter.set(KinkyDungeonPlayer, true);
				KinkyDungeonDressPlayer();
				return true;
			}, true, 975, 550, 550, 64, TextGet("KinkyDungeonRestartNo"), KDBaseWhite, "");
			DrawButtonKDEx("quit", () => {

				if (KDIsTestGame()) {
					KDReturnToTestState();
				} else if (KinkyDungeonIsPlayer()) {
					
					if (KDSavingProgress()) {
						if (KDSoundEnabled())
							AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/" + "LockLight" + ".ogg");
					} else {
						KinkyDungeonSaveGame();
						KinkyDungeonState = "Menu";
						let itt = localStorage.getItem("kinkydungeonappearance" + KDCurrentOutfit);
						if (itt) {
							CharacterAppearanceRestore(KinkyDungeonPlayer, itt, false);

							
							KinkyDungeonNewDress = true;
							KinkyDungeonDressSet();
							
							KinkyDungeonCheckClothesLoss = true;
							KinkyDungeonDressPlayer();
						}
						KinkyDungeonInitialize(0);
					}
				}
				
				return true;
			}, true,
				
				975, 650, 550, 64, TextGet(KDGameData.TestState ? "KDRestartTestState_" + KDGameData.TestState : KDSaveBusy ? "KDSaveBusy"
				: (KDGameData.CurrentDialog ? "KinkyDungeonRestartQuitInDialogue" : "KinkyDungeonRestartQuitNoErase")
			), KDBaseWhite, "");
			if (!KDGameData.TestState)
				DrawButtonKDEx("jailCapture", () => {
					if (KinkyDungeonIsPlayer() && KDGameData.PrisonerState != 'jail' && KinkyDungeonNearestJailPoint(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y)) {

						if (KDConfirmDeleteSave) {
							KDSendInput("defeat", {});
							KDResetAlternateInventoryRender();
							KDGoToScreen("Game");


							KDRefreshCharacter.set(KinkyDungeonPlayer, true);
							KinkyDungeonDressPlayer();
						} else {
							KDConfirmDeleteSave = true;
							
							if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/ClickError.ogg");
						}
					}
					return true;
				}, true,
					975, 800, 550, 64, 
					TextGet("KinkyDungeonRestartCapture" + (KDConfirmDeleteSave ? "Confirm" : "")),  
					(KDGameData.PrisonerState == 'jail' ||
						!KinkyDungeonNearestJailPoint(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y)) ? "Pink" : KDBaseWhite,
						"");
			DrawButtonKDEx("chechperks", () => {
				KDGoToScreen("Perks2");
				return true;
			}, true, 1650, 900, 300, 64, TextGet("KinkyDungeonCheckPerks"), KDBaseWhite, "");

			DrawButtonKDEx("GameToggles", () => {
				KinkyDungeonState = "Toggles";
				KDOptionFilter = "";
				return true;
			}, true, 1265, 450, 260, 64, TextGet("GameToggles"), KDBaseWhite, "");
			DrawButtonKDEx("ConsentToggles", () => {
					
				KinkyDungeonPreviousState = KinkyDungeonState;
				KinkyDungeonState = "CConsent";
				KDConsentFilter = "";
				return true;
			}, KDCanConsentIngame(), 975, 450, 260, 64, 
			KDCanConsentIngame() ? TextGet("GameConsent") : TextGet("KDConsentMenuLocked"), 
			KDCanConsentIngame() ? KDBaseWhite: KDBaseLightGrey, "");


		} else if (KinkyDungeonDrawState == "Perks2") {
			KinkyDungeonDrawPerks(!KDDebugPerks);
			DrawButtonVis(1650, 920, 300, 64, TextGet("KinkyDungeonLoadBack"), KDBaseWhite, "");

			if (!KDClipboardDisabled)
				DrawButtonKDEx("copyperks", (_bdata) => {
					let txt = "";
					for (let k of KinkyDungeonStatsChoice.keys()) {
						if (!k.startsWith("arousal") && !k.endsWith("Mode")) txt += (txt ? "\n" : "") + k;
					}
					navigator.clipboard.writeText(txt);
					return true;
				}, true, 1400, 930, 200, 54, TextGet("KinkyDungeonCopyPerks"), KDBaseWhite, "");
			else
				KDDrawCopyPerksField(1400, 930, 200, 54, KDDebugPerks);
		} else if (KDCustomDrawState[KinkyDungeonDrawState]) {
			KDCustomDrawState[KinkyDungeonDrawState]();
		}
		if (KDShouldDrawFloaters())
			KinkyDungeonDrawFloaters(0, 0, true);
	}

	if (KinkyDungeonDrawState == "Game") {
		if (KinkyDungeonFlags.get("PlayerOrgasmFilter")) {
			/*if (KDToggles.IntenseOrgasm) {
				if (!KDIntenseFilter) {
					KDIntenseFilter = PIXI.Sprite.from(KinkyDungeonRootDirectory + 'displacement_map_repeat.jpg');
					// Make sure the sprite is wrapping.
					KDIntenseFilter.texture.baseTexture.wrapMode = PIXI.WRAP_MODES.REPEAT;
					const displacementFilter = new PIXI.filters.DisplacementFilter(KDIntenseFilter);
					displacementFilter.padding = 10;

					kdgameboard.addChild(KDIntenseFilter);

					kdgameboard.filters = [displacementFilter];

					displacementFilter.scale.x = 30;
					displacementFilter.scale.y = 60;
				}
			} else {*/
			FillRectKD(kdcanvas, kdpixisprites, "screenoverlayor", {
				Left: 0,
				Top: 0,
				Width: 2000,
				Height: 1000,
				Color: "#B200FF",
				LineWidth: 1,
				zIndex: 1,
				alpha: 0.1,
			});
			//}
		} else if (KinkyDungeonStatFreeze > 0) {
			FillRectKD(kdcanvas, kdpixisprites, "screenoverlayfr", {
				Left: 0,
				Top: 0,
				Width: 2000,
				Height: 1000,
				Color: "#92e8c0",
				LineWidth: 1,
				zIndex: 1,
				alpha: 0.1,
			});
		} else if (KDToggles.StunFlash && (KinkyDungeonFlags.get("playerStun"))) {
			FillRectKD(kdcanvas, kdpixisprites, "screenoverlayst", {
				Left: 0,
				Top: 0,
				Width: 2000,
				Height: 1000,
				Color: "#aaaaaa",
				LineWidth: 1,
				zIndex: 1,
				alpha: 0.07,
			});
		} else if (KDToggles.ArousalHearts) {
			KDDrawArousalParticles(KDGameData.OrgasmTurns/KinkyDungeonOrgasmTurnsMax, KinkyDungeonStatDistraction / KinkyDungeonStatDistractionMax,
				(KDGameData.OrgasmStage / KinkyDungeonMaxOrgasmStage)
			);
		}
		KDDrawArousalScreenFilter(0, 1000, 2000, KinkyDungeonStatDistraction * 100 / KinkyDungeonStatDistractionMax);


		if (KDToggles.VibeHearts) {
			KDDrawVibeParticles(KinkyDungeonStatDistraction / KinkyDungeonStatDistractionMax);
		}
		KDDrawHypnoOverlay(canvasOffsetX
						+ (KinkyDungeonPlayerEntity.visual_x - KinkyDungeonCamXVis)*KinkyDungeonGridSizeDisplay,
					canvasOffsetY
						+ (KinkyDungeonPlayerEntity.visual_y - KinkyDungeonCamYVis)*KinkyDungeonGridSizeDisplay, 
						KinkyDungeonGridSizeDisplay,
						KinkyDungeonGridSizeDisplay, 1);

		/*if (!KinkyDungeonFlags.get("PlayerOrgasmFilter") && KDIntenseFilter) {
			kdgameboard.removeChild(KDIntenseFilter);
			kdgameboard.filters = kdgameboard.filters.filter((filter) => {return filter != KDIntenseFilter;});
			KDIntenseFilter = null;
		}*/
	}


	if (!KDPatched)
		DrawButtonVis(1885, 25, 90, 90, "", KDBaseWhite, KinkyDungeonRootDirectory + "UI/Exit.png");



	
	if (KinkyDungeonKeybindingCurrentKey && KinkyDungeonGameKeyDown()) {
		if (KinkyDungeonKeybindingCurrentKey)
			KDLastKeyTime[KinkyDungeonKeybindingCurrentKey] = CommonTime();
		KinkyDungeonKeybindingCurrentKey = '';
	}

	if ((KinkyDungeonGameKey.keyPressed[9]) && !KinkyDungeonDrawStatesModal.includes(KinkyDungeonDrawState)) {
		if (!KinkyDungeonKeybindingCurrentKey && !KDCurrentKeyBindSet) {
			KinkyDungeonKeybindingCurrentKey = KinkyDungeonKeySkip[0];

			KDCheckCustomKeypress();

			KinkyDungeonKeybindingCurrentKey = "";
		}
	}

	// @ts-ignore
	if ((KinkyDungeonGameKey.keyPressed[9] && KinkyDungeonKeybindingCurrentKey != KinkyDungeonKeySkip[0]) && !KinkyDungeonDrawStatesModal.includes(KinkyDungeonDrawState)) {

		// @ts-ignore
		if (KDIsFocusable(document.activeElement)) {
			KinkyDungeonGameKey.keyPressed[9] = false;
		} else {
			let cancelType = null;
			for (let cancelT of KDCustomCancels) {
				if (cancelT.condition()) {
					cancelType = cancelT.cancel;
					break;
				}
			}
			if (cancelType) {
				if (cancelType()) {
					KDContextMenu = false;
				}
			} else if (KinkyDungeonDrawState == "Magic") {
				KDGoToScreen("MagicSpells");
				KinkyDungeonGameKey.keyPressed[9] = false;
				KinkyDungeonKeybindingCurrentKey = '';
				KDCancelConfirmBasic();
			} else if ((KinkyDungeonDrawState == "Collection" || KinkyDungeonDrawState == "Bondage")
					&& (KDCollectionTab || KDCurrentRestrainingTarget || KDCurrentFacilityTarget)) {
				if (KDCurrentFacilityTarget) {
					KDCurrentFacilityTarget = "";
					KDFacilityCollectionCallback = null;
					KDGoToScreen("Facilities");
				}
				KDResetCollectionScreen();
				KDCurrentRestrainingTarget = 0;
				KinkyDungeonGameKey.keyPressed[9] = false;
				KinkyDungeonKeybindingCurrentKey = '';
				KDCancelConfirmBasic();
			} else if (KinkyDungeonDrawState == "Collection" && KDCollectionSelected) {
				KDCollectionSelected = 0;
				KDResetCollectionUI();
				KinkyDungeonGameKey.keyPressed[9] = false;
				KinkyDungeonKeybindingCurrentKey = '';
				KDCancelConfirmBasic();
			} else if (KDAlternateInventoryRender()) {
				KDResetAlternateInventoryRender();
				KinkyDungeonGameKey.keyPressed[9] = false;
				KinkyDungeonKeybindingCurrentKey = '';
				KDCancelConfirmBasic();
			} else {
				KDCancelConfirmAllGame();
				
				KinkyDungeonGameKey.keyPressed[9] = false;
			}
		}
	}


	if (KinkyDungeonDrawState == "Game")
		KinkyDungeonListenKeyMove();

	KDProcessInputs();

	if (KDDrewEnemyTooltipThisFrame) {
		KDDrewEnemyTooltip = KDDrewEnemyTooltipThisFrame;
	} else {
		KDDrewEnemyTooltip = "";
	}
	KDDrewEnemyTooltipThisFrame = "";

	KinkyDungeonSelectedBuff = "";
	KinkyDungeonSelectedBuff = null;

}

function KDShouldDrawFloaters() {
	return true;
}


/**
 * Draws arousal screen filter
 * @param y1 - Y to draw filter at.
 * @param h - Height of filter
 * @param Width - Width of filter
 * @param ArousalOverride - Override to the existing arousal value
 */
function KDDrawArousalScreenFilter(_y1: number, _h: number, _Width: number, _ArousalOverride: number, _Color: string = '255, 100, 176', _AlphaBonus: number = 0): void {


	if ((KDToggles.OScreenFilter && (
		KinkyDungeonFlags.get("OrgAfterglow")
		|| KinkyDungeonFlags.get("OrgDenied")
		|| KinkyDungeonFlags.get("OrgEdged")

	)) || (
		KDToggles.DistractScreenFilter
		&& KDDistractionFlashStrength
		&& (CommonTime() - KDDistractionFlashLastTime) < (KDDistractionFlashTime + KDDistractionFlashStrength * KDDistractionFlashStrengthTime)
	)) {
		let mag = Math.max(0.0,
			Math.min(1.0,
				1 - (CommonTime() - KDDistractionFlashLastTime)
				/ (KDDistractionFlashTime + KDDistractionFlashStrength * KDDistractionFlashStrengthTime)),
			Math.min(1.0,
				(
					KinkyDungeonFlags.get("OrgAfterglow")
					|| KinkyDungeonFlags.get("OrgDenied")
					|| KinkyDungeonFlags.get("OrgEdged")
				)/KDOrgAfterglowTime || 0));
		FillRectKD(kdcanvas, kdpixisprites, "OrgAfterglowFilter", {
			Left: 0,
			Top: 0,
			Width: 2000,
			Height: 1000,
			Color: "#FF00DC",
			LineWidth: 1,
			zIndex: 1,
			alpha: mag * 0.1,
		});
	} else {
		KDDistractionFlashStrength = 0;
	}

}

function KDCanAttack() {
	let attackCost = KDAttackCost().attackCost;
	return KinkyDungeonHasStamina(Math.abs(attackCost), true);
}

let KinkyDungeonFloaters: KDFloater[] = [];
let KinkyDungeonLastFloaterTime = 0;

let KDTimescale = 0.004;
let KDBulletSpeed = 40;

// We use this to offset floaters
let KDEntitiesFloaterRegisty = new Map();
/// @ts-ignore   Weird tsserver error about `KinkyDungeonGridSizeDisplay` being used before being defined.  `tsc` doesn't seem to care.
let KDFloaterSpacing = 18 / KinkyDungeonGridSizeDisplay;
let KDFloaterSpacingOverride = 18;
let KDFloaterRefreshTime = 1000;

function KinkyDungeonSendFloater(Entity: entity, Amount: number | string, Color: string, Time?: number,
	LocationOverride?: boolean, suff: string = "", size?: number, prefix?: string,
	zIndexBonus?: number) {
	if (Entity.x && Entity.y) {
		let II = KDEntitiesFloaterRegisty.get(Entity) || 1;
		II += 1;
		KDEntitiesFloaterRegisty.set(Entity, II);
		let floaterMult = KDToggles.FastFloaters ? 0.33 : 1;
		let stringFloaterMult = KDToggles.FastFloaters ? 0.7 : 1;
		let floater: KDFloater = {
			x: Entity.x + (LocationOverride ? 0 : 0.5) + (II - 1) * (LocationOverride ? KDFloaterSpacingOverride : KDFloaterSpacing),// + Math.random(),
			y: Entity.y + (II - 1) * (LocationOverride ? KDFloaterSpacingOverride : KDFloaterSpacing),// + Math.random(),
			override: LocationOverride,
			speed: 30,// + (Time ? Time : 0) + Math.random()*10,
			t: 0,
			color: Color,
			size: size,
			id: KDFloaterID++,
			text: "" + ((typeof Amount === "string") ? Amount : (prefix || "") + Math.round(Amount * 10)/10) + suff,
			lifetime: Time ? stringFloaterMult*Time : ((typeof Amount === "string") ? stringFloaterMult*4 : floaterMult*((Amount < 3) ? 2 : (Amount > 5 ? 3 : 2))),
		};
		if (zIndexBonus) floater.zIndexBonus = zIndexBonus;
		KinkyDungeonFloaters.push(floater);
		if (KDFloaterID > 1000000000) KDFloaterID = 0;
	}
}

interface KDFloater {
	x: number,
	y: number,
	speed: number,
	override: boolean,
	t: number,
	color: string,
	size: number,
	text: string,
	lifetime: number,
	id: number,
	zIndexBonus?: number,
}

let KDFloaterGridRes = 10; // How many sections the screen is split into
let KDFloaterGridCache: Record<string, number> = {};
let KDFloaterGridWipedOutAlpha = 0.25;
let KDFloaterID = 0;

function KinkyDungeonDrawFloaters(CamX: number, CamY: number, onlyAbs: boolean = false) {
	KDFloaterGridCache = {};

	const delta = CommonTime() - KinkyDungeonLastFloaterTime;
	const max = 40;
	const floatermult = 1.5; // Global tweak value
	const floaterdelta = floatermult * delta / 1000;
	const keys = new Array<[string, number]>(5);

outer:
	for (let i = 0; i < Math.min(KinkyDungeonFloaters.length, max); ++i) {
		let floater = KinkyDungeonFloaters[i];
		floater.t += floaterdelta;
		while (floater.t >= floater.lifetime) {
			KinkyDungeonFloaters[i] = KinkyDungeonFloaters[KinkyDungeonFloaters.length - 1];
			--KinkyDungeonFloaters.length;
			if (KinkyDungeonFloaters.length == 0) {
				break outer;
			}
			if (i >= KinkyDungeonFloaters.length) {
				break outer;
			}
			floater = KinkyDungeonFloaters[i];
			floater.t += floaterdelta;
		}

		if (!floater.override && onlyAbs) {
			continue;
		}

		const alpha = KDEase(floater.t / floater.lifetime);
		const lessAlpha = alpha * 0.7;
		const x = floater.override ? floater.x : canvasOffsetX + (floater.x - CamX) * KinkyDungeonGridSizeDisplay;
		const y = floater.override ? floater.y : canvasOffsetY + (floater.y - CamY) * KinkyDungeonGridSizeDisplay;
		const yAdj = y - floater.speed * floater.t / floatermult;

		const gx = Math.round(KDFloaterGridRes * x / PIXIWidth);
		const gy = Math.round(KDFloaterGridRes * yAdj / PIXIHeight);
		keys[0] = [`${gx},${gy}`, alpha];
		keys[1] = [`${gx + 1},${gy}`, lessAlpha];
		keys[2] = [`${gx - 1},${gy}`, lessAlpha];
		keys[3] = [`${gx},${gy + 1}`, lessAlpha];
		keys[4] = [`${gx},${gy - 1}`, lessAlpha];
		for (const k of keys) {
			KDFloaterGridCache[k[0]] = Math.max(KDFloaterGridCache[k[0]] || 0, k[1]);
		}

		DrawTextFitKDTo(
			kdfloatercanvas,
			floater.text,
			x,
			yAdj,
			1000,
			floater.color,
			KDTextGray1,
			floater.size || 20,
			undefined,
			110 + (floater.zIndexBonus || 0) * 0.1,
			alpha,
			undefined,
			undefined,
			undefined,
			undefined,
			`KDFloater_${floater.id}`
		);
	}

	KinkyDungeonLastFloaterTime = CommonTime();
}

/**
 * Easing function makes things smooth
 * @param value
 */
function KDEase(value: number): number {
	if (value < 0.25)
		return Math.sin(value * Math.PI * 2);
	else if (value > 0.75)
		return Math.sin(-value * Math.PI * 2);
	else return 1;
}

let KinkyDungeonMessageToggle = false;
let KinkyDungeonMessageLog = [];
let KDLogDist = 22;
let KDMSGFontSize = 20;
let KDLogHeight = 700;
let KDMaxLog = Math.floor(700/KDLogDist);
let KDLogTopPad = 25;

let KDLogIndex = 0;
let KDLogIndexInc = 3;

let KDMsgWidth = 840;
let KDMsgWidthMin = 840;
let KDMsgX = 640; // 720
let KDMsgFadeTime = 10;

let KDMaxConsoleMsg = 6;

let KDLogFilters = [
	"Action",
	"Combat",
	"TotalDamage",
	"Critical",
	"Self",
	"Struggle",
	"Ambient",
	"Dialogue",
	"Items",
	"Kills",
];
let KDLogFilterDefault = {
	TotalDamage: false,
}

function KinkyDungeonDrawMessages(NoLog?: boolean, shiftx: number = 0, noBG: boolean = false, width: number = KDMsgWidthMin, heightBonus = 0, subLines = 0) {
	if (!NoLog) {
		DrawButtonKDEx("logtog", (_bdata) => {
			KinkyDungeonMessageToggle = !KinkyDungeonMessageToggle;
			KDLogIndex = 0;
			return true;
		}, true, KDMsgWidthMin + KDMsgX + shiftx + 70, heightBonus + 4, 52, 52, "", KDBaseWhite,
		KinkyDungeonRootDirectory + (KinkyDungeonMessageToggle ? "UI/LogUp.png" : "UI/LogDown.png"), undefined, undefined, !KinkyDungeonMessageToggle, undefined, undefined, undefined, {
			hotkey: KDHotkeyToText(KinkyDungeonKeyToggle[0]),
			hotkeyPress: KinkyDungeonKeyToggle[0],
			scaleImage: true,
		});
		if (!KDGameData.LogFilters) {
			KDGameData.LogFilters = {};
			for (let filter of KDLogFilters) {
				KDGameData.LogFilters[filter] = KDLogFilterDefault[filter] != undefined ? KDLogFilterDefault[filter] : true;
			}
		}
		let spacing = 51;
		let size = 48;
		let filterCols = 2;
		let filterX = KDMsgWidthMin + KDMsgX + shiftx + 70 + 60;
		let yyy = KDLogFilters.length * spacing/filterCols + 30;
		if (MouseIn(KDMsgWidthMin + KDMsgX + shiftx + 70, heightBonus + 0, 300, yyy)
			&& !KinkyDungeonTargetingSpell && !KDModalArea
			&& !KDExpandMinimap && !KinkyDungeonMessageToggle) {
			DrawTextFitKD(TextGet("KDLogFilterExpand"), 
						filterX, 20, 300, 
						KDBaseWhite, KDTextGray1, 16, "left");
		}
		if (KinkyDungeonMessageToggle) {
			let filterY = heightBonus + 4;
			let ii = 0;
			for (let filter of KDLogFilters) {
				if (!KDGameData.LogFilters) KDGameData.LogFilters = {};
				if (KDGameData.LogFilters[filter] == undefined) KDGameData.LogFilters[filter] = KDLogFilterDefault[filter] != undefined ? KDLogFilterDefault[filter] : true;
				if (
					DrawButtonKDEx("logtog" + filter, (_bdata) => {
						KDGameData.LogFilters[filter] = !KDGameData.LogFilters[filter];
						return true;
					}, true, filterX + spacing * (ii%filterCols), filterY + spacing*Math.floor(ii/filterCols), size, size, "", KDBaseWhite,
					KinkyDungeonRootDirectory + "UI/Log/" + filter + ".png", undefined, undefined,
					!KDGameData.LogFilters[filter], undefined, undefined, undefined, {
						//hotkey: KDHotkeyToText(KinkyDungeonKeyToggle[0]),
						//hotkeyPress: KinkyDungeonKeyToggle[0],
						scaleImage: true,
					})) {
					DrawTextFitKD(TextGet("KDLogFilter" + filter), 
					filterX, yyy, 300, KDBaseWhite, KDTextGray1, 14, "left");
				}
				ii++;
			}
		}

	}
	if (!KinkyDungeonMessageToggle || NoLog) {
		let zLevel = KDModalArea ? 50 : undefined;
		let i = 0;
		if (!MouseIn(KDMsgX + shiftx + (KDMsgWidth - KDMsgWidthMin)/2, heightBonus + 0, KDMsgWidthMin, 62 + KDLogDist*(2 + (KDMaxConsoleMsg - subLines))) || KinkyDungeonDrawState != "Game") {
			let msg2nd = [];
			let ignoreMSG = [];
			let spacing = KDLogDist;
			if (KinkyDungeonActionMessageTime > 0 && KinkyDungeonActionMessageNoPush) {
				DrawTextFitKD(KinkyDungeonActionMessage, KDMsgX + shiftx + (KDToggles.CenteredLog ? KDMsgWidth/2 : 0), 
					heightBonus + 15 + spacing * i, 
					width - 40, KinkyDungeonActionMessageColor, KDTextGray1, KDMSGFontSize, 
					KDToggles.CenteredLog ? "center" : "left", zLevel);
				ignoreMSG.push(KinkyDungeonActionMessage);
				i++;
			}
			if (KinkyDungeonTextMessageTime > 0 && KinkyDungeonTextMessageNoPush) {
				DrawTextFitKD(KinkyDungeonTextMessage, KDMsgX + shiftx + (KDToggles.CenteredLog ? KDMsgWidth/2 : 0), 
				heightBonus + 15 + spacing * i, 
					width - 40, KinkyDungeonTextMessageColor, KDTextGray1, KDMSGFontSize, 
					KDToggles.CenteredLog ? "center" : "left", zLevel);
				ignoreMSG.push(KinkyDungeonTextMessage);
				i++;
			}
			for (let ii = 0; ii < KinkyDungeonMessageLog.length && ii < 100; ii++) {
				let index = KinkyDungeonMessageLog.length - 1 - ii;
				let msg = KinkyDungeonMessageLog[index];
				if (!msg) break;
				if (ignoreMSG.includes(msg.text)) {
					ignoreMSG.splice(ignoreMSG.indexOf(msg.text), 1);
					continue;
				}
				if (KinkyDungeonCurrentTick - msg.time < KDMsgFadeTime) {
					let count = 1;
					for (let iii = 1; iii < 100; iii++) {
						if (KinkyDungeonMessageLog[index - iii] && KinkyDungeonMessageLog[index-iii].text == msg.text) {
							count += 1;
							//KinkyDungeonMessageLog.splice(ii+iii, 1);
							//ii -= 1;
						} else break;
					}
					if (count > 1) {
						ii += count - 1;
					}
					msg2nd.push(count == 1 ? msg : Object.assign({}, {text: msg.text + ` (x${count})`, color: msg.color, time: msg.time}));
				}
			}
			if (msg2nd.length > 0) {
				let alpha = 1;
				let alphamin = 0.4;
				for (let msg of msg2nd) {
					if (i > (KDMaxConsoleMsg - subLines) || (KinkyDungeonDrawState != "Game" && i > 3)) break;
					if (alpha > 0) {
						if (msg.filter && KDGameData.LogFilters && KDGameData.LogFilters[msg.filter] == false) {
							continue;
						}
						if (msg.antifilter && KDGameData.LogFilters && KDGameData.LogFilters[msg.antifilter] == true) {
							continue;
						}
						alpha = Math.max(0, Math.min(1, 2.0 - i / (KDMaxConsoleMsg - subLines))) * (1 - Math.max(0, Math.min(1, Math.max(0, KinkyDungeonCurrentTick - msg.time - 1)/KDMsgFadeTime)));
						DrawTextFitKD(msg.text, KDMsgX + shiftx + (KDToggles.CenteredLog ? KDMsgWidth/2 : 0), 
						heightBonus + 15 + spacing * i, 
							width - 40, msg.color, KDTextGray1, KDMSGFontSize, 
							KDToggles.CenteredLog ? "center" : "left", zLevel, alphamin + (1 - alphamin) * alpha);
						if (msg.time && (msg.time - KinkyDungeonCurrentTick < 0))
							DrawTextFitKD("(" + (msg.time - KinkyDungeonCurrentTick) + ")", KDMsgX + shiftx + KDMsgWidth, 
								heightBonus + 15 + spacing * i, 
								width, KDTextGray3, KDBaseBlack, KDMSGFontSize - 4, 
								"right", zLevel, alphamin + (1 - alphamin) * alpha);
						i++;
					}
				}
			}

		}
		if (!noBG)
			if (i > 0)
				FillRectKD(kdcanvas, kdpixisprites, "msglogbg", {
					Left: KDMsgX + shiftx + (KDMsgWidth - KDMsgWidthMin)/2 - 4,
					Top: heightBonus + 0,
					Width: KDMsgWidthMin + 4,
					Height: 22 + KDLogDist*(i),
					Color: KDBaseBlack,
					LineWidth: 1,
					zIndex: (zLevel || 101) - 1,
					alpha: 0.45,
				});


	} else {
		if (!noBG)
			FillRectKD(kdcanvas, kdpixisprites, "msglogbg", {
				Left: KDMsgX + shiftx - 4,
				Top: heightBonus + 0,
				Width: KDMsgWidth + 4,
				Height: KDLogTopPad + KDLogHeight,
				Color: KDTextGray0,
				LineWidth: 1,
				zIndex: 100,
				alpha: 0.6,
			});
		let ii = 0;
		for (let i = 0; i < KinkyDungeonMessageLog.length && i < KDMaxLog; i++) {
			let log = KinkyDungeonMessageLog[Math.max(0, KinkyDungeonMessageLog.length - 1 - (i + KDLogIndex))];
			if (log.filter && KDGameData.LogFilters && KDGameData.LogFilters[log.filter] == false) {
				continue;
			}
			if (log.antifilter && KDGameData.LogFilters && KDGameData.LogFilters[log.antifilter] == true) {
				continue;
			}

			let col = log.color;
			DrawTextFitKD(log.text, KDMsgX + shiftx + (KDToggles.CenteredLog ? KDMsgWidth/2 : 0), 
				heightBonus + KDLogTopPad + ii * KDLogDist + KDLogDist/2, 
				KDMsgWidth - 40, col, KDTextGray1, KDMSGFontSize, 
				KDToggles.CenteredLog ? "center" : "left", 101);
				
			if (log.time && (log.time - KinkyDungeonCurrentTick < 0))
				DrawTextFitKD("(" + (log.time - KinkyDungeonCurrentTick) + ")", 
				KDMsgX + shiftx + KDMsgWidth, 
					heightBonus + KDLogTopPad + ii * KDLogDist + KDLogDist/2, 
					KDMsgWidth, KDTextGray3, KDBaseBlack, KDMSGFontSize - 4, 
					"right", 101);
			ii++;
		}
		if (KinkyDungeonMessageLog.length > KDMaxLog) {
			DrawButtonKDEx("logscrollup", (_bdata) => {
				if (KDLogIndex > 0)
					KDLogIndex = Math.max(0, KDLogIndex - KDLogIndexInc);
				return true;
			}, true, 1500, heightBonus + 60, 90, 40, "", KDBaseWhite, KinkyDungeonRootDirectory + "Up.png");
			//KDMsgX + shiftx + KDMsgWidth/2 - 45, KDLogTopPad + KDLogHeight + 10
			DrawButtonKDEx("logscrolldown", (_bdata) => {
				if (KDLogIndex < KinkyDungeonMessageLog.length - KDMaxLog)
					KDLogIndex = Math.min(Math.max(0, KinkyDungeonMessageLog.length - KDMaxLog), KDLogIndex + KDLogIndexInc);
				return true;
			}, true,1500, heightBonus + 100, 90, 40, "", KDBaseWhite, KinkyDungeonRootDirectory + "Down.png");

			if (KinkyDungeonMessageLog.length > KDMaxLog * 100) {
				KinkyDungeonMessageLog.splice(0, KDMaxLog * 100 - KinkyDungeonMessageLog.length);
			}
		}

	}
}

function KDhexToRGB(h: string) {
	let r = "", g = "", b = "";

	// TODO: Sanity check that h[0] == '#'
	// 3 digits
	if (h.length == 4) {
		r = h[1] + h[1];
		g = h[2] + h[2];
		b = h[3] + h[3];

		// 6 digits
	} else if (h.length == 7) {
		r = h[1] + h[2];
		g = h[3] + h[4];
		b = h[5] + h[6];
	}

	return {r:r, g:g, b:b};
}

function KDSyncVisualPosition(Entity: entity) {
	if (!Entity) return;
	Entity.visual_x = Entity.x;
	Entity.visual_y = Entity.y;
}

function KinkyDungeonUpdateVisualPosition(Entity: any /*entity | KDBulletVisual*/, amount: number) {
	// TODO refactor this to somehow allow the handling of both entity and KDBulletVisual
	if (amount < 0 || Entity.visual_x == undefined || Entity.visual_y == undefined) {
		Entity.visual_x = (Entity.xx != undefined) ? Entity.xx : Entity.x;
		Entity.visual_y = (Entity.yy != undefined) ? Entity.yy : Entity.y;
		return -1;
	} else {
		let speed = 50 + KDAnimSpeed * 50;
		if (Entity.player && KinkyDungeonSlowLevel > 0 && KDGameData.KinkyDungeonLeashedPlayer < 2 && (KinkyDungeonFastMovePath.length < 1 || KinkyDungeonSlowLevel > 1)) speed += KDAnimSpeed * 50 * KinkyDungeonSlowLevel;
		if (KDGameData.SleepTurns > 0) speed = 100;
		if (speed > 300) speed = 250;
		if (Entity.scale) speed = KDBulletSpeed;
		let value = amount/speed;// How many ms to complete a move
		// xx is the true position of a bullet
		let tx = (Entity.xx != undefined) ? Entity.xx : Entity.x;
		let ty = (Entity.yy != undefined) ? Entity.yy : Entity.y;

		let offX = 0;
		let offY = 0;
		if (Entity.Enemy && KinkyDungeonVisionGet(Entity.x, Entity.y) > 0) {
			let ret = KDAnimEnemy(Entity);
			offX = ret.offX;
			offY = ret.offY;
		}

		tx += offX;
		ty += offY;

		let dist = Math.sqrt((Entity.visual_x - tx) * (Entity.visual_x - tx) + (Entity.visual_y - ty) * (Entity.visual_y - ty));
		if (dist > 5) {
			value = 1;
		}
		if (Entity.scale != undefined) {
			let scalemult = 0.9;
			if (dist > 0 || !Entity.end || !(Entity.vx || Entity.vy)) {
				if (Entity.vx || Entity.vy) {
					scalemult = KDistEuclidean(Entity.vx, Entity.vy);
				}
				Entity.scale = Math.min(1.0, Entity.scale + KDTimescale*amount*scalemult);
			} else {
				Entity.scale = Math.max(0.0, Entity.scale - KDTimescale*amount*scalemult);
			}
		}
		if (Entity.alpha != undefined) {
			let alphamult = 0.28;
			if (dist > 0 || !Entity.end) {
				Entity.alpha = Math.min(1.0, Entity.alpha + KDTimescale*amount*3.0);
			} else {
				if ((Entity.vx || Entity.vy) || Entity.time > 1) {
					alphamult = 0;
				}
				Entity.alpha = Math.min(1, Math.max(0.0, Entity.alpha - KDTimescale*amount*alphamult));
			}
		}

		if (Entity.spin != undefined && Entity.spinAngle != undefined) {
			Entity.spinAngle += Entity.spin * KDTimescale*amount;
			if (Entity.spinAngle > Math.PI * 2) Entity.spinAngle -= Math.PI*2;
			else if (Entity.spinAngle < 0) Entity.spinAngle += Math.PI*2;
			//Math.min(1.0, Entity.alpha + KDTimescale*amount*3.0);
		}

		if (dist == 0) return dist;
		// Increment
		let weightx = Math.abs(Entity.visual_x - tx)/(dist);
		let weighty = Math.abs(Entity.visual_y - ty)/(dist);
		//if (weightx != 0 && weightx != 1 && Math.abs(weightx - weighty) > 0.01)
		//console.log(weightx + ", " + weighty + ", " + (Entity.visual_x - tx) + ", " + (Entity.visual_y - ty) + ", dist = " + dist, "x = " + Entity.visual_x + ", y = " + Entity.visual_y)

		if (Entity.visual_x > tx) Entity.visual_x = Math.max(Entity.visual_x - value*weightx, tx);
		else Entity.visual_x = Math.min(Entity.visual_x + value*weightx, tx);

		if (Entity.visual_y > ty) Entity.visual_y = Math.max(Entity.visual_y - value*weighty, ty);
		else Entity.visual_y = Math.min(Entity.visual_y + value*weighty, ty);
		return dist;
		//console.log("x = " + Entity.visual_x + ", y = " + Entity.visual_y + ", tx = " + tx + ", ty = " + ty)
	}
}

/**
 * Sets the target location based on MOUSE location
 */
function KinkyDungeonSetTargetLocation(helper: boolean = true, mx?: number, my?: number) {
	if (mx == undefined) mx = MouseX;
	if (my == undefined) my = MouseY;
	//let OX = KDInspectCamera.x - (KinkyDungeonPlayerEntity.x||0);
	//let OY = KDInspectCamera.y - (KinkyDungeonPlayerEntity.y||0);
	KinkyDungeonTargetX = Math.round((mx - KinkyDungeonGridSizeDisplay/2 - canvasOffsetX)/KinkyDungeonGridSizeDisplay) + (KinkyDungeonCamX);
	KinkyDungeonTargetY = Math.round((my - KinkyDungeonGridSizeDisplay/2 - canvasOffsetY)/KinkyDungeonGridSizeDisplay) + (KinkyDungeonCamY);

	if (helper) {
		// The helper helps snap away from walls to make moving around less frustrating
		if (KinkyDungeonWallTiles.includes(KinkyDungeonMapGet(KinkyDungeonTargetX, KinkyDungeonTargetY))
			&& !(KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY)?.Type)
		) {
			let remainderX = (mx - KinkyDungeonGridSizeDisplay/2 - canvasOffsetX)/KinkyDungeonGridSizeDisplay - Math.round((mx - KinkyDungeonGridSizeDisplay/2 - canvasOffsetX)/KinkyDungeonGridSizeDisplay);
			let remainderY = ((my - KinkyDungeonGridSizeDisplay/2 - canvasOffsetY)/KinkyDungeonGridSizeDisplay) - Math.round((my - KinkyDungeonGridSizeDisplay/2 - canvasOffsetY)/KinkyDungeonGridSizeDisplay);
			let aimThresh = 0.2;
			let aimed = false;
			if (remainderX > aimThresh) {
				if (!KinkyDungeonWallTiles.includes(KinkyDungeonMapGet(KinkyDungeonTargetX + 1, KinkyDungeonTargetY))) {KinkyDungeonTargetX += 1; aimed = true;}
			}
			if (!aimed && remainderX < -aimThresh) {
				if (!KinkyDungeonWallTiles.includes(KinkyDungeonMapGet(KinkyDungeonTargetX - 1, KinkyDungeonTargetY))) {KinkyDungeonTargetX -= 1; aimed = true;}
			}
			if (!aimed && remainderY > aimThresh) {
				if (!KinkyDungeonWallTiles.includes(KinkyDungeonMapGet(KinkyDungeonTargetX, KinkyDungeonTargetY + 1))) {KinkyDungeonTargetY += 1; aimed = true;}
			}
			if (!aimed && remainderY < -aimThresh) {
				if (!KinkyDungeonWallTiles.includes(KinkyDungeonMapGet(KinkyDungeonTargetX , KinkyDungeonTargetY - 1))) {KinkyDungeonTargetY -= 1;}
			}
		}
	}
}

function KDGetMoveDirection() {
	let tx = //(MouseX - ((KinkyDungeonPlayerEntity.x - KinkyDungeonCamX)*KinkyDungeonGridSizeDisplay + canvasOffsetX + KinkyDungeonGridSizeDisplay / 2))/KinkyDungeonGridSizeDisplay
		Math.round((MouseX - KinkyDungeonGridSizeDisplay/2 - canvasOffsetX)/KinkyDungeonGridSizeDisplay) + KinkyDungeonCamX;
	let ty = //(MouseY - ((KinkyDungeonPlayerEntity.y - KinkyDungeonCamY)*KinkyDungeonGridSizeDisplay + canvasOffsetY + KinkyDungeonGridSizeDisplay / 2))/KinkyDungeonGridSizeDisplay)
		Math.round((MouseY - KinkyDungeonGridSizeDisplay/2 - canvasOffsetY)/KinkyDungeonGridSizeDisplay) + KinkyDungeonCamY;

	return {x: tx, y: ty};
}

/**
 * Sets the move direction based on MOUSE location
 */
function KinkyDungeonSetMoveDirection() {

	let point = KDGetMoveDirection();


	KDSendInput("setMoveDirection", {dir: KDGetDirGeometric(
		point.x - KinkyDungeonPlayerEntity.x,
		point.y - KinkyDungeonPlayerEntity.y)}, true, true);

}

type RectParams = {
	Left:       number,
	Top:        number,
	Width:      number,
	Height:     number,
	Color:      string,
	zIndex:     number,
	LineWidth?: number,
	alpha?:     number
	hidden?: 	boolean,
	blockControl?: 	boolean,
}

type CircParams = {
	Left:        		number,
	Top:         		number,
	Radius:      		number,
	StartAngle:  		number,
	EndingAngle: 		number,
	CounterClockwise: 	boolean,
	Color:       		string,
	zIndex:      		number,
	LineWidth?:  		number,
	alpha?:      		number,
	Rotation?: 			number,
	hidden?: 	boolean,
	blockControl?: 	boolean,
}

type CircleParams = {
	Left:       number,
	Top:        number,
	Radius:     number,
	Color:      string,
	zIndex:     number,
	LineWidth?: number,
	alpha?:     number,
	hidden?: 	boolean,
	blockControl?: 	boolean,
}

/** Rectangle, or a circle centered on Left/Top if Radius is set */
type KDBlockControlArea = {
	Left:    number,
	Top:     number,
	Width?:  number,
	Height?: number,
	Radius?: number,
}

function KDPointInBlockControlArea(X: number, Y: number, area: KDBlockControlArea): boolean {
	if (area.Radius != undefined)
		return PointInRadius(X, Y, area.Left, area.Top, area.Radius);
	else
		return PointIn(X, Y, area.Left, area.Top, area.Width, area.Height);
}

let KDBoxThreshold = 60;
let KDTooltipColor = "rgb(25,29,36)"
let KDPMColor = "rgb(25,29,36)"
let KDButtonColor = "rgba(5, 5, 5, 0.5)";
let KDButtonColorIntense = "rgba(5, 5, 5, 0.8)";
let KDButtonColorLight = "rgba(45, 45, 45, 0.5)";
let KDButtonColorLightGrey = "rgba(141, 141, 141, 0.5)";
let KDBorderColor = KDBaseLightGrey;
let KDUIColorHighlight = KDBaseLightGrey;//"#ffee83";
let KDHighlightColor = 'rgb(220, 207, 178)';//'rgb(225, 187, 104)'
let KDStrongHighlightColor = 'rgb(217, 173, 78)';




/**
 * Draws a box component
 * @param Left - Position of the component from the left of the canvas
 * @param Top - Position of the component from the top of the canvas
 * @param Width - Width of the component
 * @param Height - Height of the component
 * @param Color - Color of the component
 * @param [NoBorder] - Color of the component
 * @param [Alpha] - Transparency of the box
 * @param [zIndex] - z Index
 * @returns - Nothing
 */
function DrawBoxKD(Left: number, Top: number, Width: number, Height: number, Color: string, NoBorder?: boolean, Alpha?: number, zIndex: number = 90): void {
	DrawBoxKDTo(kdcanvas, Left, Top, Width, Height, Color, NoBorder, Alpha, zIndex);
}

/**
 * Draws a box component
 * @param Container - Container to draw to
 * @param Left - Position of the component from the left of the canvas
 * @param Top - Position of the component from the top of the canvas
 * @param Width - Width of the component
 * @param Height - Height of the component
 * @param Color - Color of the component
 * @param [NoBorder] - Color of the component
 * @param [Alpha] - Transparency of the box
 * @param [zIndex] - z Index
 * @returns - Nothing
 */
function DrawBoxKDTo(Container: PIXIContainer, Left: number, Top: number, Width: number, Height: number, Color: string,
	NoBorder?: boolean, Alpha?: number, zIndex: number = 90, bordercolor?: string, name?: string): void {
	FillRectKD(Container || kdcanvas, kdpixisprites, name ? name + "fill"
		: ("box" + Left + "," + Top + "," + Width + "," + Height + Color + zIndex), {
		Left: Left,
		Top: Top,
		Width: Width,
		Height: Height,
		Color: Color,
		zIndex: zIndex,
		alpha: Alpha != undefined ? Alpha : 1,
	});

	if (!NoBorder) {
		DrawRectKD(Container || kdcanvas, kdpixisprites, name ? name + "border"
			: ("boxBorder" + Left + "," + Top + "," + Width + "," + Height + zIndex), {
			Left: Left,
			Top: Top,
			Width: Width,
			Height: Height,
			Color: bordercolor || KDBorderColor,
			LineWidth: 1.1,
			zIndex: zIndex + 0.005,
		});
	}
}

let KD9SliceScale = 1;
/** Fill color at the center of the Gui panels */
let KDPanelFillColor = "#1b1c1e";

function KDTabPos(index: number, count: number): "Left" | "Mid" | "Right" {
	if (count <= 1) return undefined;
	return index == 0 ? "Left" : (index >= count - 1 ? "Right" : "Mid");
}

function KDListPos(index: number, count: number): "Top" | "Mid" | "Bot" | "Single" {
	if (count <= 0) return undefined;
	if (count == 1) return "Single";
	return index == 0 ? "Top" : (index >= count - 1 ? "Bot" : "Mid");
}

let KD9SliceLayers: WeakMap<PIXIContainer, Map<number, string>> = new WeakMap();
let KD9SliceLayerCount = 0;

function KDGet9SliceContainer(Container: PIXIContainer, zIndex: number): PIXIContainer {
	let layers = KD9SliceLayers.get(Container);
	if (!layers) {
		layers = new Map();
		KD9SliceLayers.set(Container, layers);
	}
	let id = layers.get(zIndex);
	if (!id) {
		id = "9slicelayer_" + KD9SliceLayerCount++;
		layers.set(zIndex, id);
	}

	// cache layers in kdpixisprites
	let layer: PIXIContainer = kdpixisprites.get(id);
	if (!layer || layer.destroyed || layer.parent != Container) {
		if (layer && !layer.destroyed) layer.destroy();
		layer = new PIXI.Container();
		layer.name = id;
		layer.sortableChildren = false;
		layer.zIndex = zIndex;
		Container.addChild(layer);
		kdpixisprites.set(id, layer);
	}
	layer.visible = true;
	kdSpritesDrawn.set(id, true);
	return layer;
}

function KDGet9SliceTex(Panel: string): PIXITexture {
	let tex = KDTex("Gui/" + Panel + ".png", true);
	if (!tex?.valid) return null;
	if (tex.baseTexture.scaleMode != PIXI.SCALE_MODES.NEAREST) tex.baseTexture.scaleMode = PIXI.SCALE_MODES.NEAREST;
	return tex;
}

function Draw9SliceKD(Panel: string, Left: number, Top: number, Width: number, Height: number,
	Alpha: number = 1, zIndex: number = 90, name?: string, tint?: string, Scale: number = KD9SliceScale): boolean {
	return Draw9SliceKDTo(kdcanvas, Panel, Left, Top, Width, Height, Alpha, zIndex, name, tint, Scale);
}

/** Same as FillRectKD, but draws a background panel picked by size. Falls back to the fill if the panel isn't loaded */
function KDDrawPanelRectKD(Container: PIXIContainer, Map: Map<string, any>, id: string, Params: RectParams, Dark: boolean = false): void {
	if (Params.blockControl) {
		KDBlockControlCache[id] = {Left: Params.Left, Top: Params.Top, Width: Params.Width, Height: Params.Height};
	}
	if (Params.hidden) return;
	let panel = ((Params.Width >= PanelThreshSmall && Params.Height >= PanelThreshSmall) ? "PanelGrey" : "PanelGreySmall") + (Dark ? "Dark" : "");
	if (!Draw9SliceKDTo(Container, panel, Params.Left, Params.Top, Params.Width, Params.Height,
		Params.alpha ?? 1, Params.zIndex ?? 0, id))
		FillRectKD(Container, Map, id + "_fill", Object.assign({}, Params, {blockControl: false}));
}

/** Draws a background panel picked by size, falling back to a box if the panel isn't loaded */
function KDDrawPanelBoxKD(Left: number, Top: number, Width: number, Height: number, zIndex: number = 90,
	Dark: boolean = false, Alpha: number = 1, FallbackColor: string = KDButtonColor, FallbackAlpha: number = 0.5): void {
	let panel = ((Width >= PanelThreshSmall && Height >= PanelThreshSmall) ? "PanelGrey" : "PanelGreySmall") + (Dark ? "Dark" : "");
	if (!Draw9SliceKD(panel, Left, Top, Width, Height, Alpha, zIndex))
		DrawBoxKD(Left, Top, Width, Height, FallbackColor, Dark, FallbackAlpha, zIndex);
}

function Draw9SliceKDTo(Container: PIXIContainer, Panel: string, Left: number, Top: number, Width: number, Height: number,
	Alpha: number = 1, zIndex: number = 90, name?: string, tint?: string, Scale: number = KD9SliceScale): boolean {
	let tex = KDGet9SliceTex(Panel);
	if (!tex) return false;

	let tilew = Math.floor(tex.orig.width / 3);
	let tileh = Math.floor(tex.orig.height / 3);
	let scale = Math.min(Scale, Width / (2 * tilew), Height / (2 * tileh));
	if (!(scale > 0)) return false;

	let x = Math.round(Left);
	let y = Math.round(Top);
	let w = (Math.round(Left + Width) - x) / scale;
	let h = (Math.round(Top + Height) - y) / scale;

	let id = name || ("panel" + Panel + Left + "," + Top + "," + Width + "," + Height + zIndex);
	let layer = KDGet9SliceContainer(Container || kdcanvas, zIndex);
	let plane: PIXINineSlicePlane = kdpixisprites.get(id);

	if (!plane || plane.destroyed || !plane.parent) {
		if (plane && !plane.destroyed) plane.destroy();

		plane = new PIXI.NineSlicePlane(tex, tilew, tileh, tilew, tileh);
		plane.name = id;
		plane.interactive = false;
		kdpixisprites.set(id, plane);
	} else if (plane.texture != tex) {
		plane.texture = tex;
		plane.leftWidth = tilew;
		plane.rightWidth = tilew;
		plane.topHeight = tileh;
		plane.bottomHeight = tileh;
	}
	if (plane.parent != layer) layer.addChild(plane);

	plane.visible = true;
	plane.position.set(x, y);
	plane.scale.set(scale);

	if (plane.width != w) plane.width = w;
	if (plane.height != h) plane.height = h;
	
	plane.alpha = Alpha;
	plane.tint = tint || "#ffffff";
	kdSpritesDrawn.set(id, true);
	return true;
}

let KDFont = 'Arial';

/**
 * @param Text
 * @param X
 * @param Y
 * @param Width
 * @param Color
 * @param [BackColor]
 * @param [FontSize]
 * @param [Align]
 * @param [zIndex]
 * @param [alpha]
 * @param [border]
 * @param [unique] - This button is not differentiated by position. can be string (for id) or bool
 * @param [font] - This button is not differentiated by position
 */
function DrawTextFitKD (
	Text:       string,
	X:          number,
	Y:          number,
	Width:      number,
	Color:      string,
	BackColor?: string,
	FontSize?:  number,
	Align?:     string,
	zIndex:     number = 110,
	alpha:      number = 1.0,
	border:     number = undefined,
	unique:     boolean | string = undefined,
	font?:		string,
	wordwrap: 	boolean = false
): void {
	return DrawTextFitKDTo(kdcanvas, Text, X, Y, Width, Color, BackColor, FontSize, Align, zIndex, alpha, border, unique, font, wordwrap);
}
//only used once in KinkyDungeonPerks.ts
function DrawTextFitKDgetHeight(
	Text:       string,
	X:          number,
	Y:          number,
	Width:      number,
	Color:      string,
	BackColor?: string,
	FontSize?:  number,
	Align?:     string,
	zIndex:     number = 110,
	alpha:      number = 1.0,
	border:     number = undefined,
	unique:     boolean | string = undefined,
	font?:		string,
	wordwrap: 	boolean = false,
	valign?: 	string,
	lineHeight?: number,
): number {
	//does the job of both DrawTextFitKD and DrawTextFitKDTo because editing the output of DrawTextFitKDTo would lead to a lot of changes
	if (!Text) return 0;
	let alignment = Align ? Align : "center";

	return DrawTextVisKD(kdcanvas, kdpixisprites, KDTextSpriteID(Text, X, Y, unique), {
		Text: Text,
		X: X,
		Y: Y,
		Width: Width,
		Color: Color,
		BackColor: BackColor ? BackColor : (Color == KDTextGray2 ? KDTextGray0 : (Color == KDTextGray0 ? KDTextGray3 : KDTextGray2)),
		FontSize: FontSize ? FontSize : 30,
		align: alignment,
		zIndex: zIndex,
		alpha: alpha,
		border: border,
		unique: unique,
		font: font,
		wordwrap: wordwrap,
		valign: valign,
		lineHeight: lineHeight,
		return: true
	})[1];//return the height
}



/**
 * @param Text
 * @param X
 * @param Y
 * @param Width
 * @param Color
 * @param [BackColor]
 * @param [FontSize]
 * @param [Align]
 * @param [zIndex]
 * @param [alpha]
 * @param [border]
 * @param [unique] - This button is not differentiated by position. can be string (for id) or bool
 * @param [font] - This button is not differentiated by position
 */
function RetDrawTextFitKD (
	Text:       string,
	X:          number,
	Y:          number,
	Width:      number,
	Color:      string,
	BackColor?: string,
	FontSize?:  number,
	Align?:     string,
	zIndex:     number = 110,
	alpha:      number = 1.0,
	border:     number = undefined,
	unique:     boolean | string = undefined,
	font?:		string,
	wordwrap: 	boolean = false
): KDPoint {
	return RetDrawTextFitKDTo(kdcanvas, Text, X, Y, Width, Color, 
		BackColor, FontSize, Align, zIndex, alpha, 
		border, unique, font, wordwrap);
}
//only used once in KinkyDungeonPerks.ts
function RetDrawTextFitKDgetHeight(
	Text:       string,
	X:          number,
	Y:          number,
	Width:      number,
	Color:      string,
	BackColor?: string,
	FontSize?:  number,
	Align?:     string,
	zIndex:     number = 110,
	alpha:      number = 1.0,
	border:     number = undefined,
	unique:     boolean | string = undefined,
	font?:		string,
	wordwrap: 	boolean = false,
	valign?: 	string,
	lineHeight?: number,
): number {
	//does the job of both DrawTextFitKD and DrawTextFitKDTo because editing the output of DrawTextFitKDTo would lead to a lot of changes
	if (!Text) return 0;
	let alignment = Align ? Align : "center";

	return DrawTextVisKD(kdcanvas, kdpixisprites, KDTextSpriteID(Text, X, Y, unique), {
		Text: Text,
		X: X,
		Y: Y,
		Width: Width,
		Color: Color,
		BackColor: BackColor ? BackColor : (Color == KDTextGray2 ? KDTextGray0 : (Color == KDTextGray0 ? KDTextGray3 : KDTextGray2)),
		FontSize: FontSize ? FontSize : 30,
		align: alignment,
		zIndex: zIndex,
		alpha: alpha,
		border: border,
		unique: unique,
		font: font,
		wordwrap: wordwrap,
		valign: valign,
		lineHeight: lineHeight,
		return: true
	})[1];//return the height
}

type KDTooltipDescData = {
	extraLines: string[],
	extraLineColor: string[],
	extraLineColorBG: string[],
	extraLinesPre: string[],
	extraLineColorPre: string[],
	extraLineColorBGPre: string[],
};

/**
 * Draws stacked wrapped tooltip description sections (`extraLinesPre`, `desc2`, `extraLines`)
 * and returns the next Y coordinate below the rendered stack.
 */
function KDDrawTooltipDescStack(
	x: number,
	startY: number,
	width: number,
	fontSize: number,
	lineHeight: number,
	zIndex: number,
	textColor: string,
	backColor: string,
	data: KDTooltipDescData,
	desc2: string,
	showExtraLines: boolean = true,
): number {
	const segments: { text: string, color: string, bg: string }[] = [];
	for (let i = 0; i < data.extraLinesPre.length; i++) {
		segments.push({ text: data.extraLinesPre[i], color: data.extraLineColorPre[i], bg: data.extraLineColorBGPre[i] });
	}
	if (desc2) {
		segments.push({ text: desc2, color: textColor, bg: backColor });
	}
	if (showExtraLines) {
		for (let i = 0; i < data.extraLines.length; i++) {
			segments.push({ text: data.extraLines[i], color: data.extraLineColor[i], bg: data.extraLineColorBG[i] });
		}
	}
	let curY = startY;
	for (const seg of segments) {
		if (!seg.text) continue;
		const h = DrawTextFitKDgetHeight(
			seg.text, x, curY, width, seg.color, seg.bg,
			fontSize, undefined, zIndex, 1.0, undefined, undefined, undefined, true, "top", lineHeight
		);
		if (h > 0) {
			curY += Math.max(lineHeight, h);
		}
	}
	return curY;
}

function KDTextSpriteID(Text: string, X: number, Y: number, unique: boolean | string): string {
	if (typeof unique == "string") return unique;
	return "tx|" + Text + (!unique ? "," + X + "," + Y : "_unique");
}

type TextParamsType = {
	Text:      string,
	X:         number,
	Y:         number,
	Width?:    number,
	Color:     string,
	BackColor: string,
	FontSize?: number,
	align?:    string,
	zIndex?:   number,
	alpha?:    number,
	border?:   number,
	unique?:   boolean | string,
	font?:     string,
	wordwrap?: boolean,
	valign?: 	string,
	lineHeight?: number,
	return?: boolean
}

/**
 * @param Container
 * @param Text
 * @param X
 * @param Y
 * @param Width
 * @param Color
 * @param [BackColor]
 * @param [FontSize]
 * @param [Align]
 * @param [zIndex]
 * @param [alpha]
 * @param [border]
 * @param [unique] - This button is not differentiated by position. can be string (for id) or bool
 * @param [font] - This button is not differentiated by position
 */
function DrawTextFitKDTo (
	Container:  PIXIContainer,
	Text:       string,
	X:          number,
	Y:          number,
	Width:      number,
	Color:      string,
	BackColor?: string,
	FontSize?:  number,
	Align?:     string,
	zIndex:     number = 110,
	alpha:      number = 1.0,
	border:     number = undefined,
	unique:     boolean | string = undefined,
	font?: 		string,
	wordwrap:	boolean = false,
	id?: string
): void {
	
	if (id) unique = true;
	if (!Text) return;
	let alignment = Align ? Align : "center";

	DrawTextVisKD(Container || kdcanvas, kdpixisprites, id ? id : KDTextSpriteID(Text, X, Y, unique), {
		Text: Text,
		X: X,
		Y: Y,
		Width: Width,
		Color: Color,
		BackColor: BackColor ? BackColor : (Color == KDTextGray2 ? KDTextGray0 : (Color == KDTextGray0 ? KDTextGray3 : KDTextGray2)),
		FontSize: FontSize ? FontSize : 30,
		align: alignment,
		zIndex: zIndex,
		alpha: alpha,
		border: border,
		unique: unique,
		font: font,
		wordwrap: wordwrap
	});
}

/**
 * @param Container
 * @param Text
 * @param X
 * @param Y
 * @param Width
 * @param Color
 * @param [BackColor]
 * @param [FontSize]
 * @param [Align]
 * @param [zIndex]
 * @param [alpha]
 * @param [border]
 * @param [unique] - This button is not differentiated by position. can be string (for id) or bool
 * @param [font] - This button is not differentiated by position
 */
function RetDrawTextFitKDTo (
	Container:  PIXIContainer,
	Text:       string,
	X:          number,
	Y:          number,
	Width:      number,
	Color:      string,
	BackColor?: string,
	FontSize?:  number,
	Align?:     string,
	zIndex:     number = 110,
	alpha:      number = 1.0,
	border:     number = undefined,
	unique:     boolean | string = undefined,
	font?: 		string,
	wordwrap:	boolean = false,
	id?: string
): KDPoint {
	
	if (id) unique = true;
	if (!Text) return {x: 0, y: 0};
	let alignment = Align ? Align : "center";

	let ret = DrawTextVisKD(Container || kdcanvas, kdpixisprites, id ? id : KDTextSpriteID(Text, X, Y, unique), {
		Text: Text,
		X: X,
		Y: Y,
		Width: Width,
		Color: Color,
		BackColor: BackColor ? BackColor : (Color == KDTextGray2 ? KDTextGray0 : (Color == KDTextGray0 ? KDTextGray3 : KDTextGray2)),
		FontSize: FontSize ? FontSize : 30,
		align: alignment,
		zIndex: zIndex,
		alpha: alpha,
		border: border,
		unique: unique,
		font: font,
		wordwrap: wordwrap,
		return: true
	});
	return {x: ret[0], y: ret[1]};
}


/**
 * @param Container
 * @param Text
 * @param X
 * @param Y
 * @param Width
 * @param Color
 * @param [BackColor]
 * @param [FontSize]
 * @param [Align]
 * @param [zIndex]
 * @param [alpha]
 * @param [border]
 * @param [unique] - This button is not differentiated by position. can be string (for id) or bool
 * @param [font] - This button is not differentiated by position
 */
function DrawTextFitKDTo2 (
	Container:  PIXIContainer,
	Map: Map<string, any>,
	Text:       string,
	X:          number,
	Y:          number,
	Width:      number,
	Color:      string,
	BackColor?: string,
	FontSize?:  number,
	Align?:     string,
	zIndex:     number = 110,
	alpha:      number = 1.0,
	border:     number = undefined,
	unique:     boolean | string = undefined,
	font?:     string
): void {
	if (!Text) return;
	let alignment = Align ? Align : "center";

	DrawTextVisKD(Container || kdcanvas, Map, KDTextSpriteID(Text, X, Y, unique), {
		Text: Text,
		X: X,
		Y: Y,
		Width: Width,
		Color: Color,
		BackColor: BackColor ? BackColor : (Color == KDTextGray2 ? KDTextGray0 : (Color == KDTextGray0 ? KDTextGray3 : KDTextGray2)),
		FontSize: FontSize ? FontSize : 30,
		align: alignment,
		zIndex: zIndex,
		alpha: alpha,
		border: border,
		unique: unique,
		font: font,
	});
}



/**
 * @param Text
 * @param X
 * @param Y
 * @param Color
 * @param [BackColor]
 * @param [FontSize]
 * @param [Align]
 * @param [zIndex]
 * @param [alpha]
 */
function DrawTextKD (
	Text:       string,
	X:          number,
	Y:          number,
	Color:      string,
	BackColor?: string,
	FontSize?:  number,
	Align?:     string,
	zIndex:     number = 110,
	alpha:      number = 1.0,
	border:     number = undefined
): void {
	if (!Text) return;
	let alignment = Align ? Align : "center";

	DrawTextVisKD(kdcanvas, kdpixisprites, "tx|" + Text + "," + X + "," + Y, {
		Text: Text,
		X: X,
		Y: Y,
		Width: undefined,
		Color: Color,
		BackColor: BackColor,
		FontSize: FontSize ? FontSize : 30,
		align: alignment,
		zIndex: zIndex,
		alpha: alpha,
		border: border,
	});
}



/**
 * @param Text
 * @param X
 * @param Y
 * @param Color
 * @param [BackColor]
 * @param [FontSize]
 * @param [Align]
 * @param [zIndex]
 * @param [alpha]
 */
function RetDrawTextKD (
	Text:       string,
	X:          number,
	Y:          number,
	Color:      string,
	BackColor?: string,
	FontSize?:  number,
	Align?:     string,
	zIndex:     number = 110,
	alpha:      number = 1.0,
	border:     number = undefined
): number {
	if (!Text) return 0;
	let alignment = Align ? Align : "center";

	return DrawTextVisKD(kdcanvas, kdpixisprites, "tx|" + Text + "," + X + "," + Y, {
		Text: Text,
		X: X,
		Y: Y,
		Width: undefined,
		Color: Color,
		BackColor: BackColor,
		FontSize: FontSize ? FontSize : 30,
		align: alignment,
		zIndex: zIndex,
		alpha: alpha,
		border: border,
		return: true
	})[0];
}



let KDAllowText = true;

let kdWrapMeasureCanvas: HTMLCanvasElement = null;
const kdWrapOpenPunctRe = /^[(\[{（【《「『“‘｢]$/;
const kdWrapClosePunctRe = /^[),.\]}!?:;%~，。、；：？！）】》」』”’…～·｡｣､ｰﾞﾟーぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶｧｨｩｪｫｯｬｭｮ]$/;
const kdWrapCJKCharRe = /[\u3001-\u30ff\u3190-\u9fff\uff01-\uff9d]/;
const kdWrapHangulRe = /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7af\uffa0-\uffdc]/;
const kdWrapAsciiRunJoinerRe = /[.:/\-]/;
const isWrapSpace = (ch: string): boolean => ch === " " || ch === "\t" || ch === "\u3000";

/**
 * Tokenizes text for CJK-friendly wrapping: CJK ideographs and kana break individually,
 * Korean/ASCII words and numbers stay intact, opening punctuation binds forward, and closing punctuation/dakuten bind backward.
 */
function KDTokenizeForCJKWrap(paragraph: string): { text: string, isSpace: boolean }[] {
	const base: { text: string, kind: "space" | "open" | "close" | "unit" }[] = [];
	let i = 0;
	while (i < paragraph.length) {
		const ch = paragraph[i];
		if (isWrapSpace(ch)) {
			base.push({ text: ch, kind: "space" });
			i++;
		} else if (kdWrapOpenPunctRe.test(ch)) {
			base.push({ text: ch, kind: "open" });
			i++;
		} else if (kdWrapClosePunctRe.test(ch)) {
			base.push({ text: ch, kind: "close" });
			i++;
		} else if (kdWrapCJKCharRe.test(ch)) {
			base.push({ text: ch, kind: "unit" });
			i++;
		} else {
			let run = ch;
			i++;
			while (i < paragraph.length) {
				const next = paragraph[i];
				if (isWrapSpace(next) || kdWrapOpenPunctRe.test(next) || kdWrapCJKCharRe.test(next)) {
					break;
				}
				if (kdWrapClosePunctRe.test(next)) {
					const after = paragraph[i + 1];
					if (kdWrapAsciiRunJoinerRe.test(next) && after && !isWrapSpace(after)
						&& !kdWrapOpenPunctRe.test(after) && !kdWrapClosePunctRe.test(after) && !kdWrapCJKCharRe.test(after)) {
						run += next;
						i++;
						continue;
					}
					break;
				}
				run += next;
				i++;
			}
			base.push({ text: run, kind: "unit" });
		}
	}

	const merged: { text: string, isSpace: boolean }[] = [];
	let pendingOpen = "";
	for (const tok of base) {
		if (tok.kind === "space") {
			if (pendingOpen) {
				merged.push({ text: pendingOpen, isSpace: false });
				pendingOpen = "";
			}
			merged.push({ text: tok.text, isSpace: true });
		} else if (tok.kind === "open") {
			pendingOpen += tok.text;
		} else if (tok.kind === "close") {
			if (pendingOpen) {
				pendingOpen += tok.text;
			} else if (merged.length > 0 && !merged[merged.length - 1].isSpace) {
				merged[merged.length - 1].text += tok.text;
			} else {
				merged.push({ text: tok.text, isSpace: false });
			}
		} else {
			merged.push({ text: pendingOpen + tok.text, isSpace: false });
			pendingOpen = "";
		}
	}
	if (pendingOpen) {
		merged.push({ text: pendingOpen, isSpace: false });
	}
	return merged;
}

/**
 * Wraps CJK / mixed-language text to `style.wordWrapWidth` using Canvas text metrics
 * without breaking prematurely at spaces before long CJK segments, while keeping Hangul words intact unless oversized.
 */
function KDWrapCJKText(text: string, style: import('pixi.js').TextStyle): string {
	const maxWidth = style.wordWrapWidth;
	if (!maxWidth || maxWidth <= 0 || !text) return text;
	if (!kdWrapMeasureCanvas) {
		kdWrapMeasureCanvas = document.createElement("canvas");
	}
	const ctx = kdWrapMeasureCanvas.getContext("2d");
	if (!ctx) return text;

	ctx.font = style.toFontString();
	const strokeThickness = style.strokeThickness || 0;
	const letterSpacing = style.letterSpacing || 0;
	const measureLine = (s: string): number => {
		if (!s) return strokeThickness;
		let w = ctx.measureText(s).width;
		if (letterSpacing && s.length > 1) {
			w += (s.length - 1) * letterSpacing;
		}
		return w + strokeThickness;
	};

	const paragraphs = text.split(/(?:\r\n|\r|\n)/);
	const outLines: string[] = [];
	for (const paragraph of paragraphs) {
		if (!paragraph) {
			outLines.push("");
			continue;
		}
		const tokens = KDTokenizeForCJKWrap(paragraph);
		let cur = "";
		for (const tok of tokens) {
			if (tok.isSpace) {
				if (cur.length > 0) {
					cur += tok.text;
				}
				continue;
			}
			const candidate = cur + tok.text;
			if (cur.length === 0 && measureLine(tok.text) <= maxWidth) {
				cur = tok.text;
			} else if (cur.length > 0 && measureLine(candidate) <= maxWidth) {
				cur = candidate;
			} else {
				if (cur.length > 0) {
					outLines.push(cur.replace(/[ \t\u3000]+$/, ""));
					cur = "";
				}
				if (measureLine(tok.text) > maxWidth && kdWrapHangulRe.test(tok.text)) {
					// Break oversized unspaced Hangul token by syllable so it does not shrink the whole block
					for (const ch of tok.text) {
						if (cur.length === 0 || measureLine(cur + ch) <= maxWidth || kdWrapClosePunctRe.test(ch)) {
							cur += ch;
						} else {
							outLines.push(cur);
							cur = ch;
						}
					}
				} else {
					cur = tok.text;
				}
			}
		}
		outLines.push(cur.replace(/[ \t\u3000]+$/, ""));
	}
	return outLines.join("\n");
}

/**
 * @returns  True if it worked
 */
function DrawTextVisKD (Container: PIXIContainer, Map: Map<string, any>, id: string, Params: TextParamsType): number[] {
	if (!KDAllowText) return [0, 0];
	let sprite: PIXIText = Map.get(id);
	let same = true;
	let par = kdprimitiveparams.get(id);
	if (sprite && par) {
		for (let p of Object.entries(kdprimitiveparams.get(id))) {
			if (Params[p[0]] != p[1] && ((p[0] != 'X' && p[0] != 'Y') || !Params.unique)) {
				same = false;
				//if (!Params.unique)
				//console.log(p)
				break;
			}
		}
		for (let p of Object.entries(Params)) {
			if (par[p[0]] != p[1] && ((p[0] != 'X' && p[0] != 'Y') || !Params.unique)) {
				same = false;
				//if (!Params.unique)
				//console.log(p)
				break;
			}
		}
	}
	let fontsize = Params.FontSize ? Params.FontSize : 30;
	if (!sprite || !same) {
		if (sprite) {
			sprite.destroy(true);
		}
		let wrap = Params.wordwrap || Params.Text.includes('|') || Params.Text.includes('\\n');
		let renderText = wrap ?
			//@ts-ignore
			Params.Text.replaceAll('|', "\n").replaceAll('\\n', "\n")
			: Params.Text;
		const useCJKWrap = !!(Params.wordwrap && Params.Width && CharacterCheckerHasCJK(renderText));
		const textStyle = new PIXI.TextStyle({
			fontFamily : Params.font || KDSelectedFont || KDFontName,
			fontSize: fontsize,
			fill : string2hex(Params.Color),
			stroke : Params.BackColor != "none" ? (Params.BackColor ? string2hex(Params.BackColor) : "#333333") : 0x010203,
			strokeThickness: Params.border != undefined ? Params.border
				: (Params.BackColor != "none" ?
					(Params.FontSize ? Math.ceil(Params.FontSize / 8) : 2)
					: 1),
			miterLimit: 2,
			padding: 5,
			wordWrap: Params.wordwrap && !useCJKWrap,
			wordWrapWidth: Params.Width,
			breakWords: false,
			lineHeight: Params.lineHeight,
			//@ts-ignore
			align: Params?.align
		});
		if (useCJKWrap) {
			renderText = KDWrapCJKText(renderText, textStyle);
		}
		// Make the prim
		sprite = new PIXI.Text(renderText, textStyle);

		//console.log(Params)
		if (Params.Width) {
			sprite.scale.x = Math.min(1, Params.Width / Math.max(1, sprite.width));
			sprite.scale.y = sprite.scale.x;
		}

		sprite.roundPixels = true;
		// Add it to the container
		Map.set(id, sprite);
		Container.addChild(sprite);
		if (!kdprimitiveparams.has(id) || !same)
			kdprimitiveparams.set(id, Params);
	}
	if (sprite) {
		let wrap = true; // Params.valign == 'top' ? false :
			//(Params.wordwrap || Params.Text.includes('|') || Params.Text.includes('\\n'))
		sprite.visible = true;
		// Modify the sprite according to the params
		sprite.name = id;
		//sprite.cacheAsBitmap = true;
		sprite.position.x = Params.X + (Params.align == 'center' ? -sprite.width/2 : (Params.align == 'right' ? -sprite.width : 0));
		sprite.position.y = Params.Y + (Params.valign == 'top' ? 0 : (Params.valign == 'bottom'
			? - Math.ceil(wrap ? sprite.height : fontsize)
			: - Math.ceil(wrap ? sprite.height/2 : (fontsize/2))))
		sprite.zIndex = Params.zIndex ? Params.zIndex : 0;
		sprite.alpha = Params.alpha ? Params.alpha : 1;
		kdSpritesDrawn.set(id, true);
		return Params?.return ? [sprite.width, sprite.height] : [0, 0];
	}
	return [0, 0];
}

/**
 * Draws a basic rectangle filled with a given color
 * @param Container
 * @param Map
 * @param Params - rect parameters
 * @param Params - rect parameters
 * @returns - If it worked
 */
function DrawRectKD (Container: PIXIContainer, Map: Map<string, any>, id: string, Params: RectParams): boolean {
	if (Params.blockControl) {
		KDBlockControlCache[id] = {Left: Params.Left, Top: Params.Top, Width: Params.Width, Height: Params.Height};
	}
	
	if (Params.hidden) return false;
	let sprite = Map.get(id);
	let same = true;
	if (sprite && kdprimitiveparams.has(id)) {
		for (let p of Object.entries(kdprimitiveparams.get(id))) {
			if (Params[p[0]] != p[1]) {
				same = false;
				break;
			}
		}
	}
	if (!sprite || !same) {
		if (sprite) {
			sprite.clear();
			sprite.destroy(true);
		}
		// Make the prim
		sprite = new PIXI.Graphics();
		sprite.lineStyle(Params.LineWidth ? Params.LineWidth : 1, string2hex(Params.Color), 1);
		sprite.drawRect(0, 0, Params.Width, Params.Height);
		// Add it to the container
		Map.set(id, sprite);
		Container.addChild(sprite);
		if (!kdprimitiveparams.has(id) || !same)
			kdprimitiveparams.set(id, Params);
	}
	if (sprite) {
		sprite.visible = true;
		// Modify the sprite according to the params
		sprite.name = id;
		sprite.position.x = Params.Left;
		sprite.position.y = Params.Top;
		sprite.width = Params.Width;
		sprite.height = Params.Height;
		sprite.zIndex = Params.zIndex ? Params.zIndex : 0;
		sprite.alpha = Params.alpha ? Params.alpha : 1;
		kdSpritesDrawn.set(id, true);
		return true;
	}
	return false;
}
/**
 * Draws a hollow circle
 * @param Container
 * @param Map
 * @param Params - Circle drawing parameters (a circle is very blunt rectangle)
 * @returns - If it worked
 */
function DrawCircleKD(Container: PIXIContainer, Map: Map<string, any>, id: string, Params: RectParams): boolean {
	// Drawn with radius Width/2 from the top left corner
	if (Params.blockControl) {
		KDBlockControlCache[id] = {Left: Params.Left + Params.Width/2, Top: Params.Top + Params.Width/2,
			Radius: Params.Width/2};
	}
	
	if (Params.hidden) return false;
	let sprite = Map.get(id);
	let same = true;
	if (sprite && kdprimitiveparams.has(id)) {
		for (let p of Object.entries(kdprimitiveparams.get(id))) {
			if (Params[p[0]] != p[1]) {
				same = false;
				break;
			}
		}
	}
	if (!sprite || !same) {
		if (sprite) {
			sprite.clear();
			sprite.destroy(true);
		}
		// Make the prim
		sprite = new PIXI.Graphics();
		sprite.lineStyle(Params.LineWidth ? Params.LineWidth : 1, string2hex(Params.Color), 1);
		sprite.drawCircle(Params.Width/2, Params.Width/2, Params.Width/2);
		// Add it to the container
		Map.set(id, sprite);
		Container.addChild(sprite);
		if (!kdprimitiveparams.has(id) || !same)
			kdprimitiveparams.set(id, Params);
	}
	if (sprite) {
		sprite.visible = true;
		// Modify the sprite according to the params
		sprite.name = id;
		sprite.position.x = Params.Left;
		sprite.position.y = Params.Top;
		sprite.width = Params.Width;
		sprite.height = Params.Height;
		sprite.zIndex = Params.zIndex ? Params.zIndex : 0;
		sprite.alpha = Params.alpha ? Params.alpha : 1;
		kdSpritesDrawn.set(id, true);
		return true;
	}
	return false;
}


/**
 * Draws a +
 * @param Container
 * @param Map
 * @param Params - rendering parameters
 * @returns - If it worked
 */
function DrawCrossKD(Container: PIXIContainer, Map: Map<string, any>, id: string, Params: RectParams): boolean {
	let sprite = Map.get(id);
	let same = true;
	if (sprite && kdprimitiveparams.has(id)) {
		for (let p of Object.entries(kdprimitiveparams.get(id))) {
			if (Params[p[0]] != p[1]) {
				same = false;
				break;
			}
		}
	}
	if (!sprite || !same) {
		if (sprite) {
			sprite.clear();
			sprite.destroy(true);
		}
		// Make the prim
		let linewidth = Params.LineWidth || 2;
		sprite = new PIXI.Graphics();
		sprite.beginFill(string2hex(Params.Color));
		sprite.drawRect(Params.Width/2 -linewidth/2, 0, linewidth, Params.Height);
		sprite.drawRect(0, Params.Height/2 -linewidth/2, Params.Width, linewidth);
		// Add it to the container
		Map.set(id, sprite);
		Container.addChild(sprite);
		if (!kdprimitiveparams.has(id) || !same)
			kdprimitiveparams.set(id, Params);
	}
	if (sprite) {
		sprite.visible = true;
		// Modify the sprite according to the params
		sprite.name = id;
		sprite.position.x = Params.Left;
		sprite.position.y = Params.Top;
		sprite.width = Params.Width;
		sprite.height = Params.Height;
		sprite.zIndex = Params.zIndex ? Params.zIndex : 0;
		sprite.alpha = Params.alpha ? Params.alpha : 1;
		kdSpritesDrawn.set(id, true);
		return true;
	}
	return false;
}


//Just a copy of FillRectKD, but for circle
function FillCircleKD(Container: PIXIContainer, Map: Map<string, any>, id: string, Params: CircleParams): PIXISprite {
	// Left/Top is the center
	if (Params.blockControl) {
		KDBlockControlCache[id] = {Left: Params.Left, Top: Params.Top, Radius: Params.Radius};
	}
	
	if (Params.hidden) return null;
	let sprite = Map.get(id);
	let same = true;
	if (sprite && kdprimitiveparams.has(id)) {
		for (let p of Object.entries(kdprimitiveparams.get(id))) {
			if (Params[p[0]] != p[1]) {
				same = false;
				break;
			}
		}
	}
	if (!sprite || !same) {
		if (sprite) {
			sprite.clear();
			sprite.destroy(true);
		}
		// Make the prim
		sprite = new PIXI.Graphics();
		sprite.beginFill(string2hex(Params.Color));
		sprite.drawCircle(Params.Radius, Params.Radius, Params.Radius);
		// Add it to the container
		Map.set(id, sprite);
		Container.addChild(sprite);
		if (!kdprimitiveparams.has(id) || !same)
			kdprimitiveparams.set(id, Params);
	}
	if (sprite) {
		// Modify the sprite according to the params
		sprite.name = id;
		sprite.position.x = Params.Left - Params.Radius;
		sprite.position.y = Params.Top - Params.Radius;
		sprite.zIndex = Params.zIndex ? Params.zIndex : 0;
		sprite.alpha = Params.alpha ? Params.alpha : 1;
		kdSpritesDrawn.set(id, true);
		return sprite;
	}
	return null;
}


/**
 * Draws a basic rectangle filled with a given color
 * @param Container
 * @param Map
 * @param Params - rect parameters
 * @returns - If it worked
 */
function FillRectKD(Container: PIXIContainer, Map: Map<string, any>, id: string, Params: RectParams): PIXISprite {
	if (Params.blockControl) {
		KDBlockControlCache[id] = {Left: Params.Left, Top: Params.Top, Width: Params.Width, Height: Params.Height};
	}
	
	if (Params.hidden) return null;
	let sprite = Map.get(id);
	let same = true;
	if (sprite && kdprimitiveparams.has(id)) {
		for (let p of Object.entries(kdprimitiveparams.get(id))) {
			if (Params[p[0]] != p[1]) {
				same = false;
				break;
			}
		}
	}
	if (!sprite || !same) {
		if (sprite) {
			sprite.clear();
			sprite.destroy(true);
		}
		// Make the prim
		sprite = new PIXI.Graphics();
		sprite.beginFill(string2hex(Params.Color));
		sprite.drawRect(0, 0, Params.Width, Params.Height);
		// Add it to the container
		Map.set(id, sprite);
		Container.addChild(sprite);
		if (!kdprimitiveparams.has(id) || !same)
			kdprimitiveparams.set(id, Params);
	}
	if (sprite) {
		sprite.visible = true;
		// Modify the sprite according to the params
		sprite.name = id;
		sprite.position.x = Params.Left;
		sprite.position.y = Params.Top;
		sprite.width = Params.Width;
		sprite.height = Params.Height;
		sprite.zIndex = Params.zIndex ? Params.zIndex : 0;
		sprite.alpha = Params.alpha ? Params.alpha : 1;
		kdSpritesDrawn.set(id, true);
		return sprite;
	}
	return null;
}

/**
 * Draws a basic rectangle filled with a given color
 * @param Container
 * @param Map
 * @param Params - rect parameters
 * @returns - If it worked
 */
function FillCircleBarKD(Container: PIXIContainer, Map: Map<string, any>, id: string, Params: CircParams): boolean {
	// Left/Top is the center, block the whole circle rather than just the arc
	if (Params.blockControl) {
		KDBlockControlCache[id] = {Left: Params.Left, Top: Params.Top,
			Radius: Params.Radius ? Params.Radius : 10};
	}
	
	if (Params.hidden) return false;
	let sprite = Map.get(id);
    let same = true;
    if (sprite && kdprimitiveparams.has(id)) {
        for (let p of Object.entries(kdprimitiveparams.get(id))) {
            if (Params[p[0]] != p[1]) {
                same = false;
                break;
            }
        }
    }
    if (!sprite || !same) {
        let linethickness = (Params.LineWidth ? Params.LineWidth : 2)
        let linecolor = (Params.Color ? string2hex(Params.Color) : 0xE30022)
        let radius = (Params.Radius ? Params.Radius : 10)
        let startingangle = (Params.StartAngle ? Params.StartAngle : 0) // Angle is in Rad
        let endingangle = (Params.EndingAngle ? Params.EndingAngle : Math.PI) // 50% progress
        let counterclockwise = (Params.CounterClockwise ? Params.CounterClockwise : false); // We probably want to go clockwise

		if (sprite) {
			sprite.clear();
			sprite.destroy(true);
		}

        sprite = new PIXI.Graphics();
        sprite.lineStyle(linethickness, linecolor);
        sprite.arc(0, 0, radius, startingangle, endingangle, counterclockwise)
        Map.set(id, sprite);
        Container.addChild(sprite);
        if (!kdprimitiveparams.has(id) || !same)
            kdprimitiveparams.set(id, Params);
    }
    if (sprite) {
        let rotation = (Params.Rotation ? Params.Rotation : (0 - Math.PI / 2)) // Point upwards

        sprite.name = id;
        sprite.position.x = Params.Left;
        sprite.position.y = Params.Top;
        sprite.rotation = rotation;
        sprite.zIndex = Params.zIndex ? Params.zIndex : 0;
        sprite.alpha = Params.alpha ? Params.alpha : 1;
        kdSpritesDrawn.set(id, true);
        return true;
    }
    return false;
}

type ButtonOptions = {
	tab?: "Left" | "Mid" | "Right";
	tabGap?: number;
	list?: "Top" | "Mid" | "Bot" | "Single";
	listGap?: number;
	/** Don't draw the automatic panel */
	nopanel?: boolean;
	/** Always use the small panel */
	smallpanel?: boolean;
	paneltint?: string;
	///  Dont show text backgrounds
	noTextBG?:    boolean;
	alpha?:       number;
	textalpha?: number,
	/// zIndex
	zIndex?:      number;
	/// This button is not differentiated by position
	unique?:      boolean;
	/// Scale image to fit
	scaleImage?:  boolean;
	/// centered
	centered?:    boolean
	/// centered
	centerText?:  boolean;
	/// tint
	tint?:        string;
	/// hotkey
	hotkey?:      string;
	/// hotkey
	subtitle?:      string;
	
	/// hotkey
	hotkeyPress?: string;
	/** wraps the text if its too big */
	wrap?: boolean,
	/// filters
	filters?:     any[];
	font?:        string;
	fontSize?:    number;
	maxWidth?:    number;
	spritealpha?: number,
	bordercolor?: string,
	fillcolor?: string,
	highlightcolor?: string,
	/** 9 slice panel */
	panel?: string,
	/** hovering in here counts as not being in playable area
	 * DEPRECATED is the default behavior no
	 */
	nonplayable?: boolean,
	/** Registers the button for clicks/hotkeys without drawing it */
	invisible?: boolean,
	/** Hovering this button does not block the playable area, use for tooltips that dont block the play area but desire a button (e.g. targeting? in future?)*/
	noblockplayable?: boolean,
	
	/// Custom data passed to onHover callback
	hoverData?:   any;
	/// Callback when button is hovered
	onHover?:     (button: KDButtonParamData) => void;
}

/**
 * Draws a button component
 * @param Left - Position of the component from the left of the canvas
 * @param Top - Position of the component from the top of the canvas
 * @param Width - Width of the component
 * @param Height - Height of the component
 * @param Label - Text to display in the button
 * @param Color - Color of the component
 * @param [Image] - URL of the image to draw inside the button, if applicable
 * @param [HoveringText] - Text of the tooltip, if applicable
 * @param [Disabled] - Disables the hovering options if set to true
 * @param [NoBorder] - Disables the button border and only draws the image and selection halo
 * @param [FillColor] - Color of the background
 * @param [FontSize] - Color of the background
 * @param [ShiftText] - Shift text to make room for the button
 * @param [Stretch] - Stretch the image to fit
 * @param [zIndex] - Stretch the image to fit
 * @param [options] - Additional options
 * @param [options.noTextBG] - Dont show text backgrounds
 * @param [options.alpha]
 * @param [options.zIndex] - zIndex
 * @param [options.scaleImage] - zIndex
 * @param [options.centered] - centered
 * @param [options.centerText] - centered
 * @param [options.tint] - tint
 * @param [options.hotkey] - hotkey
 * @param [options.hotkeyPress] - hotkey
 * @param [options.filters] - filters
 */
function DrawButtonVis (
	Left:          number,
	Top:           number,
	Width:         number,
	Height:        number,
	Label:         string,
	Color:         string,
	Image?:        string | string[],
	HoveringText?: string,
	Disabled?:     boolean,
	NoBorder?:     boolean,
	FillColor?:    string,
	FontSize?:     number,
	ShiftText?:    boolean,
	Stretch?:      boolean,
	zIndex:        number = 100,
	options?:      ButtonOptions,
	name?: string
): void
{
	DrawButtonVisTo(kdcanvas, Left, Top, Width, Height, Label, Color, Image, HoveringText, Disabled, NoBorder, FillColor, FontSize, ShiftText, Stretch, zIndex, options, name);
}


let PanelThreshSmall = 49;

/**
 * Draws a button component
 * @param Container - Container to draw to
 * @param Left - Position of the component from the left of the canvas
 * @param Top - Position of the component from the top of the canvas
 * @param Width - Width of the component
 * @param Height - Height of the component
 * @param Label - Text to display in the button
 * @param Color - Color of the component
 * @param [Image] - URL of the image to draw inside the button, if applicable
 * @param [HoveringText] - Text of the tooltip, if applicable
 * @param [Disabled] - Disables the hovering options if set to true
 * @param [NoBorder] - Disables the button border and only draws the image and selection halo
 * @param [FillColor] - Color of the background
 * @param [FontSize] - Color of the background
 * @param [ShiftText] - Shift text to make room for the button
 * @param [Stretch] - Stretch the image to fit
 * @param [zIndex] - Stretch the image to fit
 * @param [options] - Additional options
 * @param [options.noTextBG] - Dont show text backgrounds
 * @param [options.alpha]
 * @param [options.zIndex] - zIndex
 * @param [options.unique] - This button is not differentiated by position
 * @param [options.scaleImage] - zIndex
 * @param [options.centered] - centered
 * @param [options.centerText] - centered
 * @param [options.tint] - tint
 * @param [options.hotkey] - hotkey
 * @param [options.hotkeyPress] - hotkey
 * @param [options.filters] - filters
 */
function DrawButtonVisTo (
	Container:     PIXIContainer,
	Left:          number,
	Top:           number,
	Width:         number,
	Height:        number,
	Label:         string,
	Color:         string,
	Image?:        string | string[],
	HoveringText?: string,
	Disabled?:     boolean,
	NoBorder?:     boolean,
	FillColor?:    string,
	FontSize?:     number,
	ShiftText?:    boolean,
	Stretch?:      boolean,
	zIndex:        number = 100,
	options?:      ButtonOptions,
	name?: string
): void
{
	let hover = ((MouseX >= Left) && (MouseX <= Left + Width) && (MouseY >= Top) && (MouseY <= Top + Height) && !CommonIsMobile && !Disabled);
	let panel = options?.panel;
	let darkPanel = false;
	let tab = FillColor == KDButtonColor;
	let panelLeft = Left;
	let panelRight = Left + Width;
	let panelTop = Top;
	let panelBot = Top + Height;
	if (!panel && !options?.nopanel && !options?.fillcolor && !options?.bordercolor && !options?.alpha && (!FillColor || tab)) {
		panel = (!options?.smallpanel && Width >= PanelThreshSmall && Height >= PanelThreshSmall) ? "PanelGrey" : "PanelGreySmall";
		if (options?.tab) {
			panel = "TabGrey" + options.tab;
			let gap = (options.tabGap || 0) / 2;
			if (options.tab != "Left") panelLeft -= gap;
			if (options.tab != "Right") panelRight += gap;
		} else if (options?.list) {
			panel = "ButtonGrey" + (options.list == "Single" ? "" : options.list);
			let gap = (options.listGap || 0) / 2;
			if (options.list == "Mid" || options.list == "Bot") panelTop -= gap;
			if (options.list == "Mid" || options.list == "Top") panelBot += gap;
		}
		if (NoBorder) {
			panel = panel + "Dark";
			darkPanel = true;
		}
	} else if (panel && options?.panel && NoBorder) {
		panel = panel + "Dark";
		darkPanel = true;
	}
	let panelDrawn = panel && (!NoBorder || darkPanel) && (options?.panel || !FillColor || tab) && Draw9SliceKDTo(Container, panel,
		panelLeft, panelTop, panelRight - panelLeft, panelBot - panelTop,
		options?.alpha ?? 1, zIndex, name ? name + "_|||panel" : undefined, options?.paneltint);
	if (!panelDrawn && (!NoBorder || FillColor))
		DrawBoxKDTo(Container, Left, Top, Width, Height,
			options?.fillcolor != undefined ? options.fillcolor : (FillColor ? FillColor : (hover ? (KDTextGray2) : KDButtonColor)),
			NoBorder, options?.alpha || KDBaseButtonAlpha, zIndex,
			options?.bordercolor != undefined ? options.bordercolor : undefined, name ? name + "_|||box" : undefined
		);
	if (hover) {
		let pad = 1;
		let border = panelDrawn ? KD9SliceBorder[panel] : undefined;
		// Draw the button rectangle (makes the background color cyan if the mouse is over it)
		if (!border || !Draw9SliceKDTo(Container, border, Left, Top, Width, Height, 1, zIndex + 0.005,
			name ? name + "_|||hoverpanel" : undefined, options?.highlightcolor || KDHighlightColor))
		DrawRectKD(Container || kdcanvas, kdpixisprites, name ? name + "_|||hover" : (
			Left + "," + Top + Image + "w" + Width + "h" + Height + "out"
		), {
			Left: Left + pad,
			Top: Top + pad,
			Width: Width - 2 * pad + 1,
			Height: Height - 2 * pad + 1,
			Color: options?.highlightcolor || KDHighlightColor,
			LineWidth: 2,
			zIndex: zIndex + 0.005,
		});
		if (!options?.noblockplayable) KDButtonHovering = 2;
	}

	// Draw the text or image
	let textPush = 0;
	// Normalize Image to array for uniform handling
	let images = Image == null ? [] : (Array.isArray(Image) ? Image : [Image]);
	for (let imgIdx = 0; imgIdx < images.length; imgIdx++) {
		let imgPath = images[imgIdx];
		if (!imgPath) continue;
		let img = KDTex(imgPath);
		if (Stretch || options?.scaleImage) {
			let o = {
				zIndex: zIndex + 0.01 + imgIdx * 0.001,
				filters: options?.filters,
			};
			if (options?.tint) o['tint'] = options.tint;
			if (options?.spritealpha) o['alpha'] = options.spritealpha;
			KDDraw(Container || kdcanvas, kdpixisprites, name ? name + "_|||sprite" + (imgIdx || "") : (
				Left + "," + Top + imgPath + "w" + Width + "h" + Height
			),
				imgPath, Left, Top,
				Math.min(Height, Width), Math.min(Height, Width), undefined, o);
		} else {
			let o = {
				zIndex: zIndex + 0.01 + imgIdx * 0.001,
				filters: options?.filters,
			};
			if (options?.tint) o['tint'] = options.tint;
			if (options?.spritealpha) o['alpha'] = options.spritealpha;
			let centered = options?.centered
				|| (img.orig.width > Width
				&& img.orig.height > Height)
			KDDraw(Container || kdcanvas, kdpixisprites, name ? name + "_|||spritestre" + (imgIdx || "") : (
				Left + "," + Top + imgPath + "w" + Width + "h" + Height
			),
				imgPath, (centered ? Width/2 - img.orig.width/2 : 2) + Left,
				Top + Height/2 - img.orig.height/2, img.orig.width, img.orig.height, undefined, o);
		}
		if (imgIdx == 0) textPush = options?.scaleImage ? (Math.min(Width, Height)) : img.orig.width;
	}

	// Draw the tooltip
	if ((HoveringText) && (MouseX >= Left) && (MouseX <= Left + Width) && (MouseY >= Top) && (MouseY <= Top + Height)) {
		DrawTextFitKDTo(Container || kdcanvas, HoveringText, Left + Width / 2 + (ShiftText ? textPush*0.5 : 0),
			Top + Math.floor(Height / 2), Width - 4 - Width*0.04 - (textPush ? (textPush + (ShiftText ? 0 : Width*0.04)) : Width*0.04),
			KDBaseWhite, undefined, undefined, undefined, zIndex + 1, 
			undefined, undefined, undefined, KDButtonFont, undefined, 
			name ? name + "_|||texthover" : undefined);
		//DrawHoverElements.push(() => DrawButtonHover(Left, Top, Width, Height, HoveringText));
	} else if (Label)
		DrawTextFitKDTo(Container || kdcanvas, Label, Left + Width / 2 + (ShiftText ? textPush*0.5 : 0),
			Top + Math.floor(Height / 2), (options?.centerText) ? Width : (Width - 4 - Width*0.04 - (textPush ? (textPush + (ShiftText ? 0 : Width*0.04)) : Width*0.04)),
			Color,
			(options && options.noTextBG) ? "none" : undefined,
			FontSize, undefined, zIndex + 0.009, options?.textalpha, 
			undefined,
			options?.unique, KDButtonFont, options?.wrap,
			name ? name + "_|||text" : undefined);
		
		

	if (options?.hotkey) {
		let size = (FontSize*0.6) || 14;
		DrawTextFitKDTo(Container || kdcanvas, options?.hotkey, Left + Width - 4,
			Top + (size / 2) + 2, Width*0.7,
			KDBaseVLightGrey,
			(options && options.noTextBG) ? "none" : undefined,
			size, "right", zIndex + 0.02, options?.textalpha, undefined, 
			undefined, KDButtonFont, undefined, name ? name + "_|||hotkey" : undefined);
	}
	if (options?.subtitle) {
		let size = (FontSize*0.6) || 14;
		DrawTextFitKDTo(Container || kdcanvas, options?.subtitle, Left + Width - 4,
			Top + Height - (size / 2) - 2, Width*0.7,
			KDBaseVLightGrey,
			(options && options.noTextBG) ? "none" : undefined,
			size, "right", zIndex + 0.02, options?.textalpha, undefined, 
			undefined, KDButtonFont, undefined, name ? name + "_|||sub" : undefined);
	}
}



/**
 * Draws a checkbox component
 * @param Left - Position of the component from the left of the canvas
 * @param Top - Position of the component from the top of the canvas
 * @param Width - Width of the component
 * @param Height - Height of the component
 * @param Text - Label associated with the checkbox
 * @param IsChecked - Whether or not the checkbox is checked
 * @param [Disabled] - Disables the hovering options if set to true
 * @param [TextColor] - Color of the text
 * @param [options] - Additional options
 * @param [options.noTextBG] - Dont show text backgrounds
 * @param [options.alpha]
 * @param [options.zIndex] - zIndex
 */
function DrawCheckboxVis (
	Left:        number,
	Top:         number,
	Width:       number,
	Height:      number,
	Text:        string,
	IsChecked:   boolean,
	Disabled:    boolean = false,
	TextColor:   string = KDTextGray0,
	CheckImage: string = "UI/Checked.png",
	options?:    ButtonOptions
): void
{
	DrawTextFitKD(Text, Left + 100, Top + 33, 1000, TextColor, "#333333", undefined, "left");
	DrawButtonVis(Left, Top, Width, Height, "", Disabled ? "#ebebe4" : KDBaseWhite, IsChecked ? (KinkyDungeonRootDirectory + CheckImage) : "", null, Disabled,
		undefined, undefined, undefined, undefined, undefined, options?.zIndex, options);
}



/**
 * Draws a checkbox component
 * @param name - Name of the button element
 * @param func - Whether or not you can click on it
 * @param enabled - Whether or not you can click on it
 * @param Left - Position of the component from the left of the canvas
 * @param Top - Position of the component from the top of the canvas
 * @param Width - Width of the component
 * @param Height - Height of the component
 * @param Text - Label associated with the checkbox
 * @param IsChecked - Whether or not the checkbox is checked
 * @param [Disabled] - Disables the hovering options if set to true
 * @param [TextColor] - Color of the text
 * @param [options] - Additional options
 * @param [options.noTextBG] - Dont show text backgrounds
 * @param [options.alpha]
 * @param [options.zIndex] - zIndex
 * @param [options.maxWidth] - Max width
 * @param [options.fontSize] - fontSize
 * @param [options.scaleImage] - zIndex
 */
function DrawCheckboxKDEx (
	name:         string,
	func:         (bdata: any) => boolean,
	enabled:      boolean,
	Left:         number,
	Top:          number,
	Width:        number,
	Height:       number,
	Text:         string,
	IsChecked:    boolean,
	Disabled:     boolean = false,
	TextColor:    string = KDTextGray0,
	CheckImage:  string = "UI/Checked.png",
	options?:     ButtonOptions,
	Hover?:       HoverObject,
): void
{
	DrawTextFitKD(Text, Left + 10 + Width, Top + Height/2+1, options?.maxWidth || 1000, TextColor, "#333333", options?.fontSize, "left");
	DrawButtonKDEx(name, func, enabled, Left, Top, Width, Height, "", Disabled ? "#ebebe4" : KDBaseWhite, IsChecked ? (KinkyDungeonRootDirectory + CheckImage) : "", null, Disabled,
		undefined, undefined, undefined, undefined, options, Hover);
}



/**
 * Draws a checkbox component
 * @param name - Name of the button element
 * @param func - Whether or not you can click on it
 * @param enabled - Whether or not you can click on it
 * @param Left - Position of the component from the left of the canvas
 * @param Top - Position of the component from the top of the canvas
 * @param Width - Width of the component
 * @param Height - Height of the component
 * @param Text - Label associated with the checkbox
 * @param IsChecked - Whether or not the checkbox is checked
 * @param [Disabled] - Disables the hovering options if set to true
 * @param [TextColor] - Color of the text
 * @param [options] - Additional options
 * @param [options.noTextBG] - Dont show text backgrounds
 * @param [options.alpha]
 * @param [options.zIndex] - zIndex
 * @param [options.maxWidth] - Max width
 * @param [options.fontSize] - fontSize
 * @param [options.scaleImage] - zIndex
 */
function DrawCheckboxKDExTo (
	canvas: PIXIContainer,
	name:         string,
	func:         (bdata: any) => boolean,
	enabled:      boolean,
	Left:         number,
	Top:          number,
	Width:        number,
	Height:       number,
	Text:         string,
	IsChecked:    boolean,
	Disabled:     boolean = false,
	TextColor:    string = KDTextGray0,
	CheckImage:  string = "UI/Checked.png",
	options?:     ButtonOptions,
	priority = 0,
): void
{
	DrawTextFitKDTo(canvas, Text, Left + 10 + Width, Top + Height/2+1, options?.maxWidth || 1000, TextColor, "#333333", options?.fontSize, "left");
	DrawButtonKDExTo(canvas, name, func, enabled, Left, Top, Width, Height, "", Disabled ? "#ebebe4" : KDBaseWhite, IsChecked ? (KinkyDungeonRootDirectory + CheckImage) : "", null, Disabled,
		undefined, undefined, undefined, undefined, options, priority);
}


/**
 * Draw a back & next button component
 * @param Left - Position of the component from the left of the canvas
 * @param Top - Position of the component from the top of the canvas
 * @param Width - Width of the component
 * @param Height - Height of the component
 * @param Label - Text inside the component
 * @param Color - Color of the component
 * @param [Image] - Image URL to draw in the component
 * @param [BackText] - Text for the back button tooltip
 * @param [NextText] - Text for the next button tooltip
 * @param [Disabled] - Disables the hovering options if set to true
 * @param [ArrowWidth] - How much of the button the previous/next sections cover. By default, half each.
 * @param [NoBorder] - Disables the hovering options if set to true
 * @param [options] - Additional options
 * @param [options.noTextBG] - Dont show text backgrounds
 * @param [options.alpha]
 * @param [options.font]
 */
function DrawBackNextButtonVis (
	Left:         number,
	Top:          number,
	Width:        number,
	Height:       number,
	Label:        string,
	_Color:       string,
	Image?:       string,
	_BackText?:   () => string,
	_NextText?:   () => string,
	Disabled?:    boolean,
	ArrowWidth?:  number,
	_NoBorder?:   boolean,
	options?:     ButtonOptions
): void
{
	//let id = "BackNext" + Left + "," + Top + "," + Width + Color;
	// Set the widths of the previous/next sections to be colored cyan when hovering over them
	// By default each covers half the width, together covering the whole button
	if (ArrowWidth == null || ArrowWidth > Width / 2) ArrowWidth = Width / 2;
	const LeftSplit = Left + ArrowWidth;
	const RightSplit = Left + Width - ArrowWidth;

	if (options?.alpha || !Draw9SliceKD(options?.panel
		|| ((Width >= PanelThreshSmall && Height >= PanelThreshSmall) ? "PanelGrey" : "PanelGreySmall"), Left, Top, Width, Height))
		DrawBoxKD(Left, Top, Width, Height,
			KDButtonColor, undefined, options?.alpha || KDBaseButtonAlpha
		);

	// Draw the button rectangle


	if (MouseIn(Left, Top, Width, Height) && !CommonIsMobile && !Disabled) {
		if (MouseX > RightSplit) {
			DrawRectKD(kdcanvas, kdpixisprites, Left + "," + Top + Image + "w" + Width + "h" + Height + "a", {
				Left: RightSplit + 4,
				Top: Top + 4,
				Width: ArrowWidth - 8,
				Height: Height - 8,
				Color: KDBaseWhite,
				LineWidth: 1,
				zIndex: 101,
			});
			//MainCanvas.rect(RightSplit + 4, Top + 4, ArrowWidth - 8, Height - 8);
		}
		else if (MouseX <= LeftSplit) {
			DrawRectKD(kdcanvas, kdpixisprites, Left + "," + Top + Image + "w" + Width + "h" + Height + "a", {
				Left: Left + 4,
				Top: Top + 4,
				Width: ArrowWidth - 8,
				Height: Height - 8,
				Color: KDBaseWhite,
				LineWidth: 1,
				zIndex: 101,
			});
			//MainCanvas.rect(Left + 4, Top + 4, ArrowWidth - 8, Height - 8);
		} else {
			DrawRectKD(kdcanvas, kdpixisprites, Left + "," + Top + Image + "w" + Width + "h" + Height + "a", {
				Left: Left + ArrowWidth + 4,
				Top: Top + 4,
				Width: Width - ArrowWidth * 2 - 8,
				Height: Height - 8,
				Color: KDBaseWhite,
				LineWidth: 1,
				zIndex: 101,
			});
			//MainCanvas.rect(Left + 4 + ArrowWidth, Top + 4, Width - ArrowWidth * 2 - 8, Height - 8);
		}
	}
	else if (CommonIsMobile && ArrowWidth < Width / 2 && !Disabled) {
		// Fill in the arrow regions on mobile

		DrawRectKD(kdcanvas, kdpixisprites, Left + "," + Top + Image + "w" + Width + "h" + Height + "a1", {
			Left: Left + 4,
			Top: Top + 4,
			Width: ArrowWidth - 8,
			Height: Height - 8,
			Color: KDBaseWhite,
			LineWidth: 1,
			zIndex: 101,
		});
		DrawRectKD(kdcanvas, kdpixisprites, Left + "," + Top + Image + "w" + Width + "h" + Height + "a2", {
			Left: RightSplit + 4,
			Top: Top + 4,
			Width: ArrowWidth - 8,
			Height: Height - 8,
			Color: KDBaseWhite,
			LineWidth: 1,
			zIndex: 101,
		});
	}
	/*MainCanvas.beginPath();
	MainCanvas.lineWidth = 1;
	MainCanvas.strokeStyle = '#ffffff';
	MainCanvas.stroke();

	MainCanvas.stroke();
	MainCanvas.closePath();*/

	// Draw the back/next arrows, Left.png and Right.png are 36x86
	const arrowAspect = KDTex(KinkyDungeonRootDirectory + "Left.png").width/KDTex(KinkyDungeonRootDirectory + "Left.png").height;
	const arrowH = Height;
	const arrowW = arrowH * arrowAspect;
	const arrowPad = 6;
	const arrowOptions = {zIndex: 101, alpha: Disabled ? 0.5 : 1};
	KDDraw(kdcanvas, kdpixisprites, Left + "," + Top + "w" + Width + "h" + Height + "bnL", 
		KinkyDungeonRootDirectory + "Left.png",
		Left + arrowPad, Top + (Height - arrowH) / 2, 
		arrowW, arrowH, undefined, arrowOptions);
	KDDraw(kdcanvas, kdpixisprites, Left + "," + Top + "w" + Width + "h" + Height + "bnR", 
		KinkyDungeonRootDirectory + "Right.png",
		Left + Width - arrowPad - arrowW, Top + (Height - arrowH) / 2, 
		arrowW, arrowH, undefined, arrowOptions);

	// Draw the text or image
	DrawTextFitKD(Label, Left + Width / 2, Top + (Height / 2) + 1, Width - 2 * (arrowW + arrowPad + 4), 
		KDBaseWhite, undefined, options?.fontSize || 20, undefined, undefined, 
		undefined, undefined, undefined, options?.font);

	// Draw the back arrow
	/*MainCanvas.beginPath();
	MainCanvas.fillStyle = KDTextGray0;
	MainCanvas.moveTo(Left + 15, Top + Height / 5);
	MainCanvas.lineTo(Left + 5, Top + Height / 2);
	MainCanvas.lineTo(Left + 15, Top + Height - Height / 5);
	MainCanvas.stroke();
	MainCanvas.closePath();

	// Draw the next arrow
	MainCanvas.beginPath();
	MainCanvas.fillStyle = KDTextGray0;
	MainCanvas.moveTo(Left + Width - 15, Top + Height / 5);
	MainCanvas.lineTo(Left + Width - 5, Top + Height / 2);
	MainCanvas.lineTo(Left + Width - 15, Top + Height - Height / 5);
	MainCanvas.stroke();
	MainCanvas.closePath();*/
}


/**
 * @param CamX
 * @param CamY
 * @param CamX_offset
 * @param CamY_offset
 * @param [Debug]
 */
function KDDrawMap(CamX: number, CamY: number, CamX_offset: number, CamY_offset: number, _CamX_offsetVis: number, _CamY_offsetVis: number, Debug?: boolean): any {
	let tooltip = "";
	let tooltipX = 0;
	let tooltipY = 0;
	let KinkyDungeonForceRender = "";
	let KinkyDungeonForceRenderFloor = "";

	for (let b of Object.values(KinkyDungeonPlayerBuffs)) {
		if (b && b.mushroom) {
			KinkyDungeonForceRender = '2';
			KinkyDungeonForceRenderFloor = "cry";
		}
	}


	let altType = KDGetAltType(MiniGameKinkyDungeonLevel);
	let drawFloor = altType?.skin ? altType.skin : (KinkyDungeonMapIndex[MiniGameKinkyDungeonCheckpoint] || MiniGameKinkyDungeonCheckpoint);

	let noReplace = "";
	let noReplace_skin = {};
	for (let tile of Object.values(KDMapData.TilesSkin)) {
		if (tile.skin && noReplace_skin[tile.skin] != undefined) {
			let paramskin = KinkyDungeonMapParams[drawFloor];
			if (paramskin.noReplace)
				noReplace_skin[tile.skin] = paramskin.noReplace;
			else noReplace_skin[tile.skin] = "";
		}
	}

	let params = KinkyDungeonMapParams[drawFloor];
	if (params?.noReplace)
		noReplace = params.noReplace;
	// Draw the grid and tiles
	let rows = KDMapData.Grid.split('\n');
	for (let R = -1; R <= KinkyDungeonGridHeightDisplay + 1; R++)  {
		for (let X = -1; X <= KinkyDungeonGridWidthDisplay + 1; X++)  {
			let RY = R+CamY;
			let RX = X+CamX;
			if (!rows[RY]) continue;
			let allowFog = KDAllowFog();
			if (RY >= 0 && RY < KDMapData.GridHeight && RX >= 0 && RX < KDMapData.GridWidth && (KinkyDungeonVisionGet(RX, RY) > 0 || (allowFog && KinkyDungeonFogGet(RX, RY) > 0))) {
				if (Debug) {
					if (KDCommanderChokes && KDCommanderChokes[RX + "," + RY]) {
						DrawTextFitKD("Choke", (-CamX_offset + X)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/2, (-CamY_offset+R)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/2, KinkyDungeonGridSizeDisplay, "#aaaaaA");

					}

					if ( KinkyDungeonTilesGet(RX + "," + RY)) {
						if (KinkyDungeonTilesGet(RX + "," + RY).Lock)
							DrawTextFitKD(KinkyDungeonTilesGet(RX + "," + RY).Lock, (-CamX_offset + X)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/2, (-CamY_offset+R)*KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, "#aaaaaA");
						if (KinkyDungeonTilesGet(RX + "," + RY).MazeBlock)
							DrawTextFitKD("MazeBlock", (-CamX_offset + X)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/2, (-CamY_offset+R)*KinkyDungeonGridSizeDisplay + 10, KinkyDungeonGridSizeDisplay, "#aaaaaA");
						if (KinkyDungeonTilesGet(RX + "," + RY).MazeSeed)
							DrawTextFitKD("MazeSeed", (-CamX_offset + X)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/2, (-CamY_offset+R)*KinkyDungeonGridSizeDisplay + 10, KinkyDungeonGridSizeDisplay, "#aaaaaA");

						if (KinkyDungeonTilesGet(RX + "," + RY).AI)
							DrawTextFitKD(KinkyDungeonTilesGet(RX + "," + RY).AI, (-CamX_offset + X)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/2, (-CamY_offset+R)*KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, "#aaaaaA");

						if (KinkyDungeonTilesGet(RX + "," + RY).Type == "Prisoner")
							DrawTextFitKD("Prisoner", (-CamX_offset + X)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/2, (-CamY_offset+R)*KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, "#aaaaaA");

						if (KinkyDungeonTilesGet(RX + "," + RY).required && KinkyDungeonTilesGet(RX + "," + RY).required)
							DrawTextFitKD(KinkyDungeonTilesGet(RX + "," + RY).required[0], (-CamX_offset + X)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/2, (-CamY_offset+R)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/3, KinkyDungeonGridSizeDisplay, "#aaaaaA");

						if (KinkyDungeonTilesGet(RX + "," + RY).Label && KinkyDungeonTilesGet(RX + "," + RY).required)
							DrawTextFitKD(KinkyDungeonTilesGet(RX + "," + RY).required[0], (-CamX_offset + X)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/2, (-CamY_offset+R)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/1.5, KinkyDungeonGridSizeDisplay, "#aaaaaA");
						if (KDMapData.Traffic[RY][RX] && KinkyDungeonState == "Game")
							DrawTextFitKD("traffic_" + KDMapData.Traffic[RY][RX], (-CamX_offset + X)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/2, (-CamY_offset+R)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/3, KinkyDungeonGridSizeDisplay, KDBaseNeon);

						if (KinkyDungeonTilesGet(RX + "," + RY).OL)
							DrawTextFitKD("Offlimits", (-CamX_offset + X)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/2, (-CamY_offset+R)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/3, KinkyDungeonGridSizeDisplay, KDBaseRed);
						if (KinkyDungeonTilesGet(RX + "," + RY).NW)
							DrawTextFitKD("NoWander", (-CamX_offset + X)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/2, (-CamY_offset+R)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/4, KinkyDungeonGridSizeDisplay, KDBaseRed);
						if (KinkyDungeonTilesGet(RX + "," + RY).Jail)
							DrawTextFitKD("Jail", (-CamX_offset + X)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/2, (-CamY_offset+R)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/5, KinkyDungeonGridSizeDisplay, KDBaseRed);
						if (KinkyDungeonTilesGet(RX + "," + RY).Priority)
							DrawTextFitKD("Priority", (-CamX_offset + X)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/2, (-CamY_offset+R)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay*0.67, KinkyDungeonGridSizeDisplay, KDBaseNeon);
					}

					for (let p of KinkyDungeonPOI) {
						if (p.x == RX && p.y == RY) {
							DrawTextFitKD("POI" + (p.requireTags && p.requireTags.includes("endpoint") ? "Endpoint" : ""), (-CamX_offset + X)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/2, (-CamY_offset+R)*KinkyDungeonGridSizeDisplay - KinkyDungeonGridSizeDisplay/3, KinkyDungeonGridSizeDisplay, "#999999");
							DrawTextFitKD((p.favor && p.favor.length > 0 ? p.favor[0] : ""), (-CamX_offset + X)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/2, (-CamY_offset+R)*KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, "#999999");
							DrawTextFitKD((p.chance || 1.0) * 100 + "%", (-CamX_offset + X)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/2, (-CamY_offset+R)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/3, KinkyDungeonGridSizeDisplay, "#999999");
						}
					}
					if (KDMapData.Labels)
						for (let k of Object.values(KDMapData.Labels)) {
							for ( let p of k) {
								if (p.x == RX && p.y == RY) {
									DrawTextFitKD(p.name, (-CamX_offset + X)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/2, (-CamY_offset+R)*KinkyDungeonGridSizeDisplay - KinkyDungeonGridSizeDisplay/3, KinkyDungeonGridSizeDisplay, "#999999");
									DrawTextFitKD(p.type, (-CamX_offset + X)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/2, (-CamY_offset+R)*KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, "#999999");
								}
							}
						}
					for (let p of KDGameData.KeyringLocations) {
						if (p.x == RX && p.y == RY) {
							DrawTextFitKD("Keyring", (-CamX_offset + X)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/2, (-CamY_offset+R)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/3, KinkyDungeonGridSizeDisplay, "#999999");
						}
					}
				}
				let loc = RX + "," + RY;
				let floor = KDMapData.TilesSkin[loc] ?
					(KDMapData.TilesSkin[loc].force ? KDMapData.TilesSkin[loc].skin : KinkyDungeonMapIndex[KDMapData.TilesSkin[loc].skin] || KDMapData.TilesSkin[loc].skin)
					: drawFloor;
				let vision = KinkyDungeonVisionGet(RX, RY);
				let nR = KDMapData.TilesSkin[loc] ? noReplace : noReplace_skin[floor];
				let code = KinkyDungeonTilesGet(loc)?.SkinCode || rows[RY][RX];
				let sprite = KinkyDungeonGetSprite(code, RX, RY, vision == 0, nR);
				let sprite2 = KinkyDungeonGetSpriteOverlay(code, RX, RY, vision == 0, nR);
				let sprite3 = KinkyDungeonGetSpriteOverlay2(code, RX, RY, vision == 0, nR);
				if (KinkyDungeonForceRender) {
					sprite = KinkyDungeonGetSprite(KinkyDungeonForceRender, RX, RY, vision == 0, nR);
					sprite2 = null;
					sprite3 = null;
				}
				if (KinkyDungeonForceRenderFloor != "") floor = KinkyDungeonForceRenderFloor;
				let lightColor = (StandalonePatched && KDToggles.LightmapFilter) ? 0xfffafa : KDGetLightColor(RX, RY);

				KDDraw(kdmapboard, kdpixisprites, loc, KinkyDungeonRootDirectory + "Floors/Floor_" + floor + "/" + sprite + ".png",
					Math.round(-CamX_offset + X)*KinkyDungeonGridSizeDisplay, Math.round(-CamY_offset+R)*KinkyDungeonGridSizeDisplay,
					 KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, undefined, {
						zIndex: -2,
						tint: (StandalonePatched && KDToggles.LightmapFilter) ? undefined : lightColor,
					}, undefined, undefined, undefined, true);
				if (sprite2)
					KDDraw(kdmapboard, kdpixisprites, loc + "_o", KinkyDungeonRootDirectory + "FloorGeneric/" + sprite2 + ".png",
						(-CamX_offset + X)*KinkyDungeonGridSizeDisplay, (-CamY_offset+R)*KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, undefined, {
							zIndex: -1.1,
							tint: (StandalonePatched && KDToggles.LightmapFilter) ? undefined : lightColor,
						});

				if (sprite3)
					KDDraw(kdmapboard, kdpixisprites, loc + "_o2", KinkyDungeonRootDirectory + "FloorGeneric/" + sprite3 + ".png",
						(-CamX_offset + X)*KinkyDungeonGridSizeDisplay, (-CamY_offset+R)*KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, undefined, {
							zIndex: -1,
							tint: (StandalonePatched && KDToggles.LightmapFilter) ? undefined : lightColor,
						});

				if (rows[RY][RX] == "A") {
					let color = "";
					if (KinkyDungeonTilesGet(loc)) {
						color = KDGoddessColor(KinkyDungeonTilesGet(loc).Name);
					}
					if (color)
						KDDraw(kdmapboard, kdpixisprites, loc + "_a", KinkyDungeonRootDirectory + "ShrineAura.png",
							(-CamX_offset + X)*KinkyDungeonGridSizeDisplay, (-CamY_offset+R)*KinkyDungeonGridSizeDisplay,
							KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, undefined, {
								tint: string2hex(color),
							});
					if (KinkyDungeonTilesGet(loc)?.Quest)
						KDDraw(kdmapboard, kdpixisprites, loc + "_a2", KinkyDungeonRootDirectory + "ShrineAuraQuest.png",
							(-CamX_offset + X)*KinkyDungeonGridSizeDisplay, (-CamY_offset+R)*KinkyDungeonGridSizeDisplay,
							KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, undefined, {
								tint: color ? string2hex(color) : 0xfffafa,
							});
				}
				if (KinkyDungeonVisionGet(RX, RY) > 0
					&& (KinkyDungeonTilesGet(loc) && rows[RY][RX] == "A" || KinkyDungeonTilesGet(loc) && rows[RY][RX] == "M")
					&& MouseIn(canvasOffsetX + (-CamX_offset + X)*KinkyDungeonGridSizeDisplay, 
					canvasOffsetY + (-CamY_offset+R)*KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay)) {
					tooltip = TextGet("KinkyDungeon" + KinkyDungeonTilesGet(loc).Type + "Tooltip").replace("SHRINETYPE", TextGet("KinkyDungeonShrine" + KinkyDungeonTilesGet(loc).Name));
					tooltipX = RX;
					tooltipY = RY;
				}
			}
		}
	}


	return {
		tooltip: tooltip,
		tooltipX: tooltipX,
		tooltipY: tooltipY,
		KinkyDungeonForceRender: KinkyDungeonForceRender,
	};
}

/**
 * @param Container
 * @param Map
 * @param id
 * @param Image
 * @param Left
 * @param Top
 * @param Width
 * @param Height
 * @param [Rotation]
 * @param [options]
 * @param [Centered]
 * @param [SpritesDrawn]
 * @param [Scale]
 * @param [Nearest]
 * @returns {any}
 */
function KDDraw (
	Container:     PIXIContainer,
	Map:           Map<string, any>,
	id:            string,
	Image:         string,
	Left:          number,
	Top:           number,
	Width:         number,
	Height:        number,
	Rotation?:     number,
	options?:      any,
	Centered?:     boolean,
	SpritesDrawn?: Map<string, boolean>,
	Scale?:        number,
	Nearest?:      boolean
): any
{
	let sprite: PIXISprite = Map.get(id);
	if (!sprite?.parent) {
		sprite = null;
		Map.delete(id);
	};
	if (!sprite || !sprite.texture || !sprite.texture.orig) {
		if (sprite) {
			KDSpritesToCull.push(sprite);
			sprite.removeFromParent();
		}
		// Load the texture
		let tex = KDTex(Image, Nearest);

		if (tex) {
			// Create the sprite
			if (Nearest)
				sprite = PIXI.Sprite.from(KDTex(Image, Nearest), {
					scaleMode: PIXI.SCALE_MODES.NEAREST,
				});
			else
				sprite = PIXI.Sprite.from(KDTex(Image));
			Map.set(id, sprite);
			// Add it to the container
			Container.addChild(sprite);
		}
	} else {
		if (KDImageAtlasCache[Image]) KDModelAtlasHits[KDImageAtlasCache[Image]] = (KDModelAtlasHits[KDImageAtlasCache[Image]] || 0) + 1;
	}
	if (sprite) {
		sprite.visible = true;
		//sprite.roundPixels = true;
		sprite.interactive = false;
		// Modify the sprite according to the params
		let tex = KDTex(Image);
		if (tex) sprite.texture = tex;
		sprite.name = id;
		sprite.position.x = Left;
		sprite.position.y = Top;
		if (Width)
			sprite.width = Width;
		if (Height)
			sprite.height = Height;
		if (Scale) {
			sprite.scale.x = Scale;
			sprite.scale.y = Scale;
		}
		if (Centered) {
			sprite.anchor.set(0.5);
		}
		if (Rotation != undefined)
			sprite.rotation = Rotation;
		if (options) {
			if (options.filters && sprite.cacheAsBitmap) {
				sprite.filters = null;
			} else {
				for (let [k, v] of Object.entries(options)) {
					if (v != undefined || k != "tint")
						sprite[k] = v;
				}
			}

			if (options.zIndex != undefined) {
				sprite.zIndex = options.zIndex;
			}
			if (options.scalex != undefined) {
				sprite.scale.x = sprite.scale.x * options.scalex;
			}
			if (options.scaley != undefined) {
				sprite.scale.y = sprite.scale.y * options.scaley;
			}
			if (options.anchorx != undefined) {
				if (options.normalizeAnchorX) {
					sprite.anchor.x = options.anchorx * (options.normalizeAnchorX/sprite.texture.width);
				} else {
					sprite.anchor.x = options.anchorx;
				}

			}
			if (options.anchory != undefined) {
				if (options.normalizeAnchorY) {
					sprite.anchor.y = options.anchory * (options.normalizeAnchorY/sprite.texture.height);
				} else {
					sprite.anchor.y = options.anchory;
				}
			}
			// not needed
		}
		if (SpritesDrawn)
			SpritesDrawn.set(id, true);
		else
			kdSpritesDrawn.set(id, true);
		return sprite;
	}
	return null;
}


let KDAdaptiveTexCache: Map<string, number> = new Map();
let KDAdaptiveTexCacheThreshold = 2; // 2 consecutive lookups
let KDAdaptiveTexCacheMax = 10; // 10 consecutive lookups

function KDTickAdaptiveTexCache(delta: number) {
	if (delta > 0)
		for (let entry of KDAdaptiveTexCache.entries()) {
			KDAdaptiveTexCache.set(entry[0], entry[1] - delta);
			if (!KDAdaptiveTexCache.get(entry[0]) || KDAdaptiveTexCache.get(entry[0]) < 0)
				KDAdaptiveTexCache.delete(entry[0]);
		}
}
function KDDoAdaptiveTexCache(id: string, delta: number): boolean {
	let curr = KDAdaptiveTexCache.get(id) || 0;
	KDAdaptiveTexCache.set(id, Math.min(curr + delta, KDAdaptiveTexCacheMax));
	return curr + delta > KDAdaptiveTexCacheThreshold;
}


let KDRTLookupTime: Map<PIXIRenderTexture, number> = new Map();

function KDTickRTCache() {
	let time = CommonTime();

	for (let entry of KDRTAvailable.entries()) {
		let rtlist = entry[1];
		let toCull: PIXIRenderTexture[] = [];
		for (let rt of rtlist) {
			if (KDRTLookupTime.get(rt) != undefined && KDRTLookupTime.get(rt) < time) {
				KDRTLookupTime.delete(rt);
				toCull.push(rt);
			}
		}
		for (let rt of toCull) {
			let ind = rtlist.indexOf(rt);
			KDRenderTexToDestroy.push(rt);
			if (ind > -1)
				rtlist.splice(ind, 1);
			if (rtlist.length == 0)
				KDRTAvailable.delete(entry[0]);
		}
	}
}

/** The purpose of this is to prerender a rendertexture with a specific set of filters
 * This is important because we dont want to rerender those filters constantly
 * if there are no filters then its unnecessary
 */
function KDGetOrMakeRenderTexture(Image: string, Nearest: boolean, id: string = "", filters: PIXIFilter[],
		force: boolean = false, useAtlas: boolean = true, resolution: number = 1): PIXITexture {
	let baseTex = KDTex(Image, Nearest);

	if (!force && (!filters || filters.length == 0)) return baseTex;

	kdTexlastLookup.set(Image + id, CommonTime());

	if (!baseTex) return null;

	let res = useAtlas ? baseTex.baseTexture.resource.src : Image;

	// TODO add adaptive decision making based on how often this sprite is referenced

	if (!res || (!force && !KDDoAdaptiveTexCache(res + id, 1) && !kdRTcache.get(res + id))) return null;

	kdRTlastLookup.set(res + id, CommonTime());
	let rt: PIXIRenderTexture = kdRTcache.get(res + id) || KDGetRenderTexture(
		useAtlas ? baseTex.baseTexture.width : baseTex.width,
		useAtlas ? baseTex.baseTexture.height : baseTex.height,
		resolution * (useAtlas ? baseTex.baseTexture.resolution : baseTex.resolution)
	)
	
	/*PIXI.RenderTexture.create({
		width: useAtlas ? baseTex.baseTexture.width : baseTex.width,
		height: useAtlas ? baseTex.baseTexture.height : baseTex.height,
		resolution: resolution * (useAtlas ? baseTex.baseTexture.resolution : baseTex.resolution)
	});*/
	if (!kdRTcache.get(res + id) && res) {
		// do the rendering fr
		let sprite: PIXISprite = (kdpixisprites.get(res + id) && !kdpixisprites.get(res + id).destroyed) ?
			kdpixisprites.get(res + id) : PIXI.Sprite.from(
				useAtlas ? baseTex.baseTexture : baseTex);

		sprite.setTransform();
		sprite.filters = filters;

		PIXIapp.renderer.render(sprite, {
			renderTexture: rt,
		});
		kdpixisprites.set(res + id, sprite);

		kdRTSpritecache.set(rt, sprite);

		if (!kdRTcache.get(res + id)) kdRTcache.set(res + id, rt);
	}

	let tex = kdTexcache.get(Image + id)
		|| new PIXI.Texture(
			rt.baseTexture,
			useAtlas ? baseTex.frame : undefined,
			useAtlas ? baseTex.orig : undefined,
			useAtlas ? baseTex.trim : undefined,
			useAtlas ? baseTex.rotate : undefined,
			useAtlas ? baseTex.defaultAnchor : undefined,
			useAtlas ? baseTex.defaultBorders : undefined);
	if (!kdTexcache.get(Image + id)) kdTexcache.set(Image + id, tex);

	// We rendered the atlas, now we generate a new texture from the atlas based on the basetexture
	return tex;
}


/**
 * Current use is to create a rendertexture for filter purposes so that they can be atlased
 * 
 * @param Container
 * @param Map
 * @param id
 * @param Image
 * @param Left
 * @param Top
 * @param Width
 * @param Height
 * @param [Rotation]
 * @param [options]
 * @param [Centered]
 * @param [SpritesDrawn]
 * @param [Scale]
 * @param [Nearest]
 * @returns {any}
 */
function KDDrawRT (
	Container:     PIXIContainer,
	Map:           Map<string, any>,
	id:            string,
	filterid: string,
	Image:         string,
	Left:          number,
	Top:           number,
	Width:         number,
	Height:        number,
	Rotation?:     number,
	options?:      any,
	Centered?:     boolean,
	SpritesDrawn?: Map<string, boolean>,
	Scale?:        number,
	Nearest?:      boolean,
	/** The filters to be used in render texture */
	baseFilters?: PIXIFilter[],
	/** force to use RT regardless of filters */
	force: boolean = false,
	/** force to use RT regardless of filters */
	useAtlas: boolean = true,
	resolution: number = 1,
	autoAdd: boolean = true,
): any
{
	let sprite: PIXISprite = Map.get(id);
	if (!sprite?.parent) {
		sprite = null;
		Map.delete(id);
	};
	let mergeFilters = false;
	if (!sprite) {
		let tex = KDGetOrMakeRenderTexture(Image, Nearest, filterid, baseFilters,
			force, useAtlas, resolution);

		if (tex) {
			// Create the sprite by making a rendertexture
			sprite = new PIXI.Sprite(tex);
			Map.set(id, sprite);
			// Add it to the container
			if (autoAdd)
				Container.addChild(sprite);
		} else {
			mergeFilters = true;
			if (Nearest)
				sprite = PIXI.Sprite.from(KDTex(Image, Nearest), {
					scaleMode: PIXI.SCALE_MODES.NEAREST,
				});
			else
				sprite = PIXI.Sprite.from(KDTex(Image));
			Map.set(id, sprite);
			// Add it to the container
			if (autoAdd)
				Container.addChild(sprite);
		}
	}
	if (sprite && sprite.texture && sprite.texture.orig) {
		sprite.visible = true;
		//sprite.roundPixels = true;
		sprite.interactive = false; 
		// Modify the sprite according to the params
		//let tex = KDTex(Image);
		//let tex = KDGetOrMakeRenderTexture(Image, Nearest, filterid, baseFilters);
		//if (tex) sprite.texture = tex;
		sprite.name = id;
		//@ts-ignore
		sprite.path = Image;
		sprite.position.x = Left;
		sprite.position.y = Top;
		if (Width)
			sprite.width = Width;
		if (Height)
			sprite.height = Height;
		if (Scale) {
			sprite.scale.x = Scale;
			sprite.scale.y = Scale;
		}
		if (Centered) {
			sprite.anchor.set(0.5);
		}
		if (Rotation != undefined)
			sprite.rotation = Rotation;
		if (options) {
			if (options.filters && sprite.cacheAsBitmap) {
				sprite.filters = null;
			} else {
				for (let [k, v] of Object.entries(options)) {
					if (v != undefined || k != "tint")
						sprite[k] = v;
				}
			}
			if (mergeFilters && baseFilters?.length > 0 && options?.filters) {
				sprite.filters = [...options.filters, ...baseFilters];
			}

			if (options.zIndex != undefined) {
				sprite.zIndex = options.zIndex;
			}
			if (options.scalex != undefined) {
				sprite.scale.x = sprite.scale.x * options.scalex;
			}
			if (options.scaley != undefined) {
				sprite.scale.y = sprite.scale.y * options.scaley;
			}
			if (options.anchorx != undefined) {
				if (options.normalizeAnchorX) {
					sprite.anchor.x = options.anchorx * (options.normalizeAnchorX/sprite.texture.width);
				} else {
					sprite.anchor.x = options.anchorx;
				}

			}
			if (options.anchory != undefined) {
				if (options.normalizeAnchorY) {
					sprite.anchor.y = options.anchory * (options.normalizeAnchorY/sprite.texture.height);
				} else {
					sprite.anchor.y = options.anchory;
				}
			}
		}
		if (SpritesDrawn)
			SpritesDrawn.set(id, true);
		else
			kdSpritesDrawn.set(id, true);
		return sprite;
	}
	return null;
}

let OPTIONS_NEAREST = {scaleMode: PIXI.SCALE_MODES.NEAREST};

let errorImg = {};

let KDAssetNeedsLoading = false;
let KDAssetsLoading : Record<string, boolean> = {};
let KDAtlasesLoading : Record<string, boolean> = {};


/**
 * Returns a PIXI.Texture, or null if there isnt one
 * @param Image
 * @param [Nearest] - Use "nearest" scale mode
 * @returns - Requested texture
 */
function KDTex(Image: string, Nearest?: boolean): PIXITexture {
	KDAssetNeedsLoading = false;
	if (kdpixitex.has(Image)) return kdpixitex.get(Image);
	if (errorImg[KDModFiles[Image] || Image]) return null;
	
	if (KDAssetsLoading[Image]) {
		KDAssetNeedsLoading = true;
		return null;
	}
	// This loop is NOT used if assets are preloaded
	if (!preloaded) {
		KDImageAtlasCache[Image] = KDGetModelAtlasID(Image);
		if (KDImageAtlasCache[Image] && KDModelAtlases[KDImageAtlasCache[Image]] != undefined) {
			
			if (KDAtlasesLoading[KDImageAtlasCache[Image]]) {
				KDAssetNeedsLoading = true;
				return null;
			}
			let startload = KDHitModelFolderAtlas(KDImageAtlasCache[Image], () => {
				if (!kdpixitex.get(Image) && !errorImg[KDModFiles[Image] || Image]) {
					let tex = Nearest ? PIXI.Texture.from(KDModFiles[Image] || Image, OPTIONS_NEAREST)
						: PIXI.Texture.from(KDModFiles[Image] || Image);
					if (!tex) {
						errorImg[KDModFiles[Image] || Image] = true;
					} else {
						kdpixitex.set(Image, tex);
					}
				}
				delete KDAssetsLoading[Image];
			}, () => {
				delete KDAssetsLoading[Image];
			});
			
			if (startload || !KDModelTexturesToRemove[KDImageAtlasCache[Image]]) {
				if (startload)
					KDAssetsLoading[Image] = true;
				setTimeout(() => {
					delete KDAssetsLoading[Image];
				}, 1000);
				KDAssetNeedsLoading = true;
				return null;
			}
		}
	}
	if (KDImageAtlasCache[Image]) KDModelAtlasHits[KDImageAtlasCache[Image]] = (KDModelAtlasHits[KDImageAtlasCache[Image]] || 0) + 1;
	try {
		if (KDAssetNeedsLoading) return null;
		let tex = Nearest ? PIXI.Texture.from(KDModFiles[Image] || Image, OPTIONS_NEAREST)
		: PIXI.Texture.from(KDModFiles[Image] || Image);
		if (!tex) {
			errorImg[KDModFiles[Image] || Image] = true;
		} else {
			kdpixitex.set(Image, tex);
		}
		return tex;
	} catch (e) {
		console.log("Failed to find texture " + Image);
		errorImg[KDModFiles[Image] || Image] = true;
		return null;
	}
}

function string2hex(str: string) {
	return PIXI.utils.string2hex(str);
}

function GetAdjacentList(list: string[], index: number, width: number) {
	return {
		left: list.slice(0, index),
		right: list.slice(index+width),
	};
}


function KDEnumLights(data: {
	lights: KDLight[],
	maplights: KDLight[],
	effecttilelights: KDLight[],
}) {
	let l = null;
	for (let t of Object.keys(KDMapData.Tiles)) {
		let tile = KinkyDungeonTilesGet(t);
		let x = parseInt(t.split(',')[0]);
		let y = parseInt(t.split(',')[1]);
		if (tile && tile.Light && x && y) {
			l = {x: x, y:y + (tile.Offset ? 1 : 0), y_orig: y, brightness: tile.Light, color: tile.lightColor};
			data.lights.push(l);
			data.maplights.push(l);
		}
	}
	for (let b of KDMapData.Bullets) {
		if (b.bullet?.bulletColor && b.bullet.bulletLight > 0) {
			l = {x: b.x, y:b.y, y_orig: b.y, brightness: b.bullet.bulletLight, color: b.bullet.bulletColor};
			data.lights.push(l);
		}
	}
	for (let location of Object.values(KDMapData.EffectTiles)) {
		for (let tile of Object.values(location)) {
			if (tile.duration > 0) {
				if (tile.lightColor) {
					l = {x: tile.x + Math.round((tile.xoffset - 0.49) || 0), y:tile.y + Math.round((tile.yoffset - 0.49) || 0), y_orig: tile.y, brightness: tile.brightness, color: tile.lightColor};
					//data.lights.push(l);
					data.effecttilelights.push(l);
				}
			}
		}
	}
}

function KDUpdateVision(CamX?: number, CamY?: number, _CamX_offset?: number, _CamY_offset?: number) {
	KinkyDungeonUpdateLightGrid = false;
	KDRedrawFog = 2;

	let viewpoints = [ {x: KinkyDungeonPlayerEntity.x, y:KinkyDungeonPlayerEntity.y, brightness: KinkyDungeonDeaf ? 2 : 4 }];

	let data: {
		lights: KDLight[],
		maplights: KDLight[],
		effecttilelights: KDLight[],
	} = {
		lights: [],
		maplights: [],
		effecttilelights: [],
	};
	KDEnumLights(data);
	KinkyDungeonSendEvent("getLights", data);

	KinkyDungeonMakeBrightnessMap(KDMapData.GridWidth, KDMapData.GridHeight, KDMapData.MapBrightness, data.lights, KDVisionUpdate);
	KinkyDungeonMakeVisionMap(KDMapData.GridWidth, KDMapData.GridHeight, viewpoints, data.lights, KDVisionUpdate, KDMapData.MapBrightness);
	if (KinkyDungeonUpdateLightGrid) {
		// Do it again!
		KinkyDungeonMakeVisionMap(KDMapData.GridWidth, KDMapData.GridHeight, viewpoints, data.lights, 0, KDMapData.MapBrightness);
	}

	if (CamX != undefined) {
		if (KDToggles.Bloom && !(KinkyDungeonBlindLevel >= 2)) {
			let pad = (324-KinkyDungeonGridSizeDisplay)/2;
			for (let light of [...data.lights, ...data.maplights, ...data.effecttilelights]) {
				if (!light.nobloom && KinkyDungeonVisionGet(light.x_orig || light.x, light.y_orig || light.y)) {
					KDDraw(kdgameboard, kdlightsprites, `${light.x},${light.y}_${light.brightness}_${light.color || 0xfffafa}`,
						KinkyDungeonRootDirectory + "Light.png",
						(light.x - CamX + (light.visualxoffset || 0))*KinkyDungeonGridSizeDisplay - pad,
						(-CamY + light.y + (light.visualyoffset || 0))*KinkyDungeonGridSizeDisplay - pad,
						KinkyDungeonGridSizeDisplay + pad*2, KinkyDungeonGridSizeDisplay + pad*2,
						undefined, {
							tint: light.color || 0xfffafa,
							alpha: Math.min(1, (1 - 0.5 * (KDGameData.visionAdjust || 0)) * Math.max(0.001, light.brightness/20)),
							blendMode: PIXI.BLEND_MODES.ADD,
							zIndex: -0.1,
						},
					);
				}
			}
		}

		KDCullSpritesList(kdlightsprites);
	}

	KDVisionUpdate = 0;
}

function KDObjectTooltip(x: number, y: number, fallback: string): string {
	let tile = KinkyDungeonTilesGet(x + "," + y);
	if (tile) {
		let Type = tile.Type;
		if (Type
			&& TileTypeTooltipOverride[Type]
			&& tile[Type]
			&& TileTypeTooltipOverride[Type][tile[Type]]) {
			Type = TileTypeTooltipOverride[Type][tile[Type]];
		}
		// Allow recursion... once
		if (Type
			&& TileTypeTooltipOverride[Type]
			&& tile[Type]
			&& TileTypeTooltipOverride[Type][tile[Type]]) {
			Type = TileTypeTooltipOverride[Type][tile[Type]];
		}
		return Type != undefined ? Type : fallback;
	}


	return fallback;

}

let KDTileTooltips: Record<string, (x: number, y: number) => {color: string, text: string, desc?: string, noInspect?: boolean}> = {
	'1': () => {return {color: "#aaaaaa", text: "1"};},
	'0': () => {return {color: "#444444", text: "0"};},
	'2': () => {return {color: "#444444", text: "2"};},
	'R': () => {return {color: KDBaseWhite, noInspect: true, text: "R"};},
	'Y': () => {return {color: KDBaseWhite, noInspect: true, text: "Y"};},
	'L': () => {return {color: "#812913", noInspect: true, text: "L"};},
	'F': () => {return {color: "#812913", noInspect: true, text: "F"};},
	'A': () => {return {color: "#6d89d7", noInspect: true, text: "A"};},
	'M': () => {return {color: "#cb6161", noInspect: true, text: "M"};},
	'a': () => {return {color: KDBaseWhite, text: "a"};},
	'O': () => {return {color: "#92e8c0", text: "O"};},
	'o': () => {return {color: KDBaseWhite, text: "o"};},
	'C': (x, y) => {
		let tile = KinkyDungeonTilesGet(x + ',' + y);
		return {color: "#ffee83", noInspect: true, text: tile?.Faction ? "C2" : "C", desc:
			tile?.Faction ? TextGet("KDChestTooltip") + TextGet("KinkyDungeonFaction" + (tile.Faction))
			: undefined};},
	'c': () => {return {color: KDBaseWhite, text: "c"};},
	'T': () => {return {color: "#444444", text: "T"};},
	'4': () => {return {color: "#898989", noInspect: true, text: "4"};},
	'X': () => {return {color: "#aaaaaa", text: "X"};},
	'?': () => {return {color: KDBaseWhite, noInspect: true, text: "Hook"};},
	',': () => {return {color: KDBaseWhite, noInspect: true, text: "Hook"};},
	'S': () => {return {color: "#6a8eb3", noInspect: true, text: "S"};},
	's': () => {return {color: "#96caff", noInspect: true, text: "s"};},
	'5': (x, y) => {
		let tile = KinkyDungeonTilesGet(x + ',' + y);
		return {color: KDBaseWhite, noInspect: true, text: tile?.Tooltip ? tile.Tooltip : "5",
			desc: tile?.Tooltip ? TextGet("KDEffectTileTooltip" + tile.Tooltip + "Desc") : undefined};},
	'6': (x, y) => {
		let tile = KinkyDungeonTilesGet(x + ',' + y);
		return {color: KDBaseWhite, noInspect: true, text: tile?.Tooltip ? tile.Tooltip : "6",
			desc: tile?.Tooltip ? TextGet("KDEffectTileTooltip" + tile.Tooltip + "Desc") : undefined};},
	'7': (x, y) => {
		let tile = KinkyDungeonTilesGet(x + ',' + y);
		return {color: KDBaseWhite, noInspect: true, text: tile?.Tooltip ? tile.Tooltip : "7",
			desc: tile?.Tooltip ? TextGet("KDEffectTileTooltip" + tile.Tooltip + "Desc") : undefined};},
	'H': (x, y) => {
		let tile = KinkyDungeonTilesGet(x + ',' + y);
		return {color: "#96caff", noInspect: true, text: "H", desc:
			TextGet("KDLeadsTo").replace("PLCE", KDGetDungeonName({
				mapX: KDGetCurrentLocation().mapX,
				mapY: KDGetCurrentLocation().mapY,
				room: tile?.RoomType
			}))};
		},
	'G': () => {return {color: "#69bf3e", noInspect: true, text: "G"};},
	'g': () => {return {color: "#aaaaaa", noInspect: true, text: "g", desc: TextGet("KDTileTooltipDescg")};},
	']': () => {return {color: "#52244a", noInspect: true, text: "]", desc: TextGet("KDTileTooltipDesc]")};},
	'[': () => {return {color: "#4b357a", noInspect: true, text: "[", desc: TextGet("KDTileTooltipDesc[")};},
	'B': () => {return {color: "#5151fb", noInspect: true, text: "B"};},
	'@': () => {return {color: KDBaseWhite, noInspect: true, text: "@"};},
	'b': () => {return {color: "#aaaaaa", noInspect: true, text: "b"};},
	'D': () => {return {color: "#9c4f3e", noInspect: true, text: "D"};},
	'd': () => {return {color: "#7e4336", noInspect: true, text: "d"};},
	'Z': () => {return {color: KDBaseWhite, noInspect: true, text: "Z"};},
	'z': () => {return {color: KDBaseWhite, noInspect: true, text: "z"};},
	't': () => {return {color: "#aa55ff", noInspect: true, text: "t"};},
	'u': () => {return {color: KDBaseWhite, noInspect: true, text: "u"};},
	'V': () => {return {color: KDBaseWhite, noInspect: true, text: "V"};},
	'v': () => {return {color: KDBaseWhite, noInspect: true, text: "v"};},
	'N': () => {return {color: "#4c6885", noInspect: true, text: "N"};},
	'=': () => {return {color: "#aaaaaa", noInspect: true, text: "="};},
	'+': () => {return {color: KDBaseWhite, noInspect: true, text: "+"};},
};

function KDGetTileColor(x: number, y: number): string {
	let color = "";

	if (!KDIsInBounds(x, y, 0)) return KDBaseBlack;
	let eTile = KDGetEffectTiles(x, y);
	let maxPri = -1000;
	let maxTile = null;
	for (let tile of Object.entries(eTile)) {
		if (tile[1].priority > maxPri && KDEffectTileTooltips[tile[0]] && KDCanSeeEffectTile(tile[1])) {
			maxTile = tile[0];
			maxPri = tile[1].priority;
		}
	}

	if (maxTile) {
		color = KDEffectTileTooltips[maxTile].color;
	} else {
		let tile = KinkyDungeonMapGet(x, y);
		if (KDTileTooltips[tile]) {
			color = KDTileTooltips[tile](x, y).color;
		}
	}

	return color || "#444444";
}


function KDDrawTileTooltip(maptile: string, x: number, y: number, offset: number) {
	let TooltipList = [];
	TooltipList.push({
		str: TextGet("KDTileTooltip" + KDTileTooltips[maptile](x, y).text),
		fg: KDTileTooltips[maptile](x, y).color,
		bg: KDBaseBlack,
		size: 24,
		center: true,
	});
	if (KDTileTooltips[maptile](x, y).desc)
		TooltipList.push({
			str: KDTileTooltips[maptile](x, y).desc,
			fg: KDBaseWhite,
			bg: KDBaseBlack,
			size: 18,
			center: true,
		});


	return KDDrawTooltip(TooltipList, offset);
}


/**
 */
let KDEffectTileTooltips: Record<string, {color: string, code: (tile: effectTile, x: number, y: number, TooltipList: any[]) => void}> = {
	'Portals/DarkPortal': {
		color: "#8b53e9",
		code: (tile, _x, _y, TooltipList) => {
			TooltipList.push({
				str: TextGet("KDEffectTileTooltip" + tile.name),
				fg: "#8b53e9",
				bg: KDBaseBlack,
				size: 24,
				center: true,
			});
			TooltipList.push({
				str: TextGet("KDEffectTileTooltip" + tile.name + "Desc"),
				fg: KDBaseWhite,
				bg: KDBaseBlack,
				size: 16,
				center: true,
			});
		},
	},
	'DistractionMote': {
		color: "#8b53e9",
		code: (tile, _x, _y, TooltipList) => {
			TooltipList.push({
				str: TextGet("KDEffectTileTooltip" + tile.name),
				fg: "#ff8ed1",
				bg: KDBaseBlack,
				size: 24,
				center: true,
			});
			TooltipList.push({
				str: TextGet("KDEffectTileTooltip" + tile.name + "Desc"),
				fg: KDBaseWhite,
				bg: KDBaseBlack,
				size: 16,
				center: true,
			});
		},
	},
	'DistractionMoteContact': {
		color: "#8b53e9",
		code: (tile, _x, _y, TooltipList) => {
			TooltipList.push({
				str: TextGet("KDEffectTileTooltip" + tile.name),
				fg: "#ff8ed1",
				bg: KDBaseBlack,
				size: 24,
				center: true,
			});
			TooltipList.push({
				str: TextGet("KDEffectTileTooltip" + tile.name + "Desc"),
				fg: KDBaseWhite,
				bg: KDBaseBlack,
				size: 16,
				center: true,
			});
		},
	},
	'SealSigil': {
		color: "#534fc1",
		code: (tile, _x, _y, TooltipList) => {
			TooltipList.push({
				str: TextGet("KDEffectTileTooltip" + tile.name),
				fg: "#b38eff",
				bg: KDBaseBlack,
				size: 24,
				center: true,
			});
			TooltipList.push({
				str: TextGet("KDEffectTileTooltip" + tile.name + "Desc"),
				fg: KDBaseWhite,
				bg: KDBaseBlack,
				size: 16,
				center: true,
			});
		},
	},
	'Runes': {
		color: KDBaseRed,
		code: (tile, _x, _y, TooltipList) => {
			TooltipList.push({
				str: TextGet("KDEffectTileTooltip" + tile.name),
				fg: KDBaseRed,
				bg: KDBaseBlack,
				size: 24,
				center: true,
			});
			TooltipList.push({
				str: TextGet("KDEffectTileTooltip" + tile.name + "Desc"),
				fg: KDBaseWhite,
				bg: KDBaseBlack,
				size: 16,
				center: true,
			});
		}
	},
	'RunesTrap': {
		color: "#92e8c0",
		code: (tile, _x, _y, TooltipList) => {
			TooltipList.push({
				str: TextGet("KDEffectTileTooltip" + tile.name),
				fg: "#92e8c0",
				bg: KDBaseBlack,
				size: 24,
				center: true,
			});
			TooltipList.push({
				str: TextGet("KDEffectTileTooltip" + tile.name + "Desc"),
				fg: KDBaseWhite,
				bg: KDBaseBlack,
				size: 16,
				center: true,
			});
		}
	},
	'BoobyTrapMagic': {
		color: "#92e8c0",
		code: (tile, _x, _y, TooltipList) => {
			TooltipList.push({
				str: TextGet("KDEffectTileTooltip" + tile.name),
				fg: "#92e8c0",
				bg: KDBaseBlack,
				size: 24,
				center: true,
			});
			TooltipList.push({
				str: TextGet("KDEffectTileTooltip" + tile.name + "Desc"),
				fg: KDBaseWhite,
				bg: KDBaseBlack,
				size: 16,
				center: true,
			});
		}
	},
	'BoobyTrap': {
		color: KDBaseWhite,
		code: (tile, _x, _y, TooltipList) => {
			TooltipList.push({
				str: TextGet("KDEffectTileTooltip" + tile.name),
				fg: KDBaseWhite,
				bg: KDBaseBlack,
				size: 24,
				center: true,
			});
			TooltipList.push({
				str: TextGet("KDEffectTileTooltip" + tile.name + "Desc"),
				fg: KDBaseWhite,
				bg: KDBaseBlack,
				size: 16,
				center: true,
			});
		}
	},
	'NoTeleportPlate': {
		color: KDBaseWhite,
		code: (tile, _x, _y, TooltipList) => {
			TooltipList.push({
				str: TextGet("KDEffectTileTooltip" + tile.name),
				fg: KDBaseWhite,
				bg: KDBaseBlack,
				size: 24,
				center: true,
			});
			TooltipList.push({
				str: TextGet("KDEffectTileTooltip" + tile.name + "Desc"),
				fg: KDBaseWhite,
				bg: KDBaseBlack,
				size: 16,
				center: true,
			});
		}
	},
	'TeleportPlateMana': {
		color: KDBaseWhite,
		code: (tile, _x, _y, TooltipList) => {
			TooltipList.push({
				str: TextGet("KDEffectTileTooltip" + tile.name),
				fg: KDBaseWhite,
				bg: KDBaseBlack,
				size: 24,
				center: true,
			});
			TooltipList.push({
				str: TextGet("KDEffectTileTooltip" + tile.name + "Desc"),
				fg: KDBaseWhite,
				bg: KDBaseBlack,
				size: 16,
				center: true,
			});
		}
	},
	'TeleportPlate': {
		color: KDBaseWhite,
		code: (tile, _x, _y, TooltipList) => {
			TooltipList.push({
				str: TextGet("KDEffectTileTooltip" + tile.name),
				fg: KDBaseWhite,
				bg: KDBaseBlack,
				size: 24,
				center: true,
			});
			TooltipList.push({
				str: TextGet("KDEffectTileTooltip" + tile.name + "Desc"),
				fg: KDBaseWhite,
				bg: KDBaseBlack,
				size: 16,
				center: true,
			});
		}
	},
	'Inferno': {
		color: KDBaseOrange,
		code: (tile, _x, _y, TooltipList) => {
			TooltipList.push({
				str: TextGet("KDEffectTileTooltip" + tile.name),
				fg: KDBaseOrange,
				bg: KDBaseBlack,
				size: 24,
				center: true,
			});
			TooltipList.push({
				str: TextGet("KDEffectTileTooltip" + tile.name + "Desc").replace("DAMAGEDEALT", "" + Math.round(10 * KDGetEnvironmentalDmg())),
				fg: "#ffaa55",
				bg: KDBaseBlack,
				size: 16,
				center: true,
			});
		}
	},
	'Ember': {
		color: "#ffaa88",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, "#ffaa88");}},
	'Ice': {
		color: "#88ffff",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, "#88ffff");}},
	'Water': {
		color: KDBaseLightBlue,
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, KDBaseLightBlue);}},
	'Vines': {
		color: "#44ff44",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, "#44ff44", "KDEffectTileTooltipCMDBindings");}},
	'Ropes': {
		color: "#ffae70",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, "#ffae70", "KDEffectTileTooltipCMDBindings");}},
	'Chains': {
		color: "#aaaaaa",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, "#aaaaaa", "KDEffectTileTooltipCMDBindings");}},
	'Belts': {
		color: "#8f4d57",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, "#8f4d57", "KDEffectTileTooltipCMDBindings");}},
	'Fabric': {
		color: KDBaseRed,
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, KDBaseRed, "KDEffectTileTooltipCMDBindings");}},
	'FabricGreen': {
		color: "#4fd658",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, "#4fd658", "KDEffectTileTooltipCMDBindings");}},
	'Slime': {
		color: "#d952ff",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, "#d952ff", "KDEffectTileTooltipCMDSlime");}},
	'Glue': {
		color: "#e7cf1a",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, "#e7cf1a", "KDEffectTileTooltipCMDGlue");}},
	'Radiance': {
		color: "#ffff00",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, KDBaseYellow);}},
	'Latex': {
		color: "#d952ff",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, "#d952ff");}},
	'Scanning': {
		color: "#ff527a",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, "#ff527a");}},
	'LatexThin': {
		color: "#d952ff",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, "#d952ff");}},
	'LatexBlue': {
		color: "#5294ff",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, "#5294ff");}},
	'LatexThinBlue': {
		color: "#5294ff",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, "#5294ff");}},
	'LatexGreen': {
		color: "#52ff9d",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, "#52ff9d");}},
	'LatexThinGreen': {
		color: "#52ff9d",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, "#52ff9d");}},
	'LatexPink': {
		color: "#d952ff",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, "#d952ff");}},
	'LatexThinPink': {
		color: "#d952ff",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, "#d952ff");}},
	'Steam': {
		color: KDBaseWhite,
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, KDBaseWhite);}},
	'Smoke': {
		color: KDBaseBlack,
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, "#888888");}},
	'Torch': {
		color: "#ff8933",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, KDBaseWhite);}},
	'TorchUnlit': {
		color: "#888888",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, KDBaseWhite);}},
	'Lantern': {
		color: "#ff8933",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, KDBaseWhite);}},
	'LanternUnlit': {
		color: "#888888",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, KDBaseWhite);}},
	'IllusOrb': {
		color: "#ff8933",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, KDBaseWhite);}},
	'IllusOrbDead': {
		color: "#555555",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, KDBaseWhite);}},
	'EdgeOrb': {
		color: "#ff8933",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, KDBaseWhite);}},
	'MotionLamp': {
		color: "#ff8933",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, KDBaseWhite);}},
	'SpikeTrap': {
		color: KDBaseWhite,
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, KDBaseWhite);}},
	'SpikeTrapSeen': {
		color: KDBaseWhite,
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, KDBaseWhite);}},
	'ManaEmpty': {
		color: "#ff8933",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, KDBaseWhite);}},
	'ManaPartial': {
		color: KDBaseWhite,
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, KDBaseWhite);}},
	'ManaFull': {
		color: KDBaseWhite,
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, KDBaseWhite);}},
	'EdgeOrbDead': {
		color: "#555555",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, KDBaseWhite);}},
	'TorchOrb': {
		color: "#ff8933",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, KDBaseWhite);}},
	'OrbLantern': {
		color: "#ff8933",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, KDBaseWhite);}},
	'Cracked': {
		color: "#ff8844",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, "#ff8844");}},
	'Rubble': {
		color: "#ff8844",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, "#ff8844");}},
	'RubbleNoMend': {
		color: "#ff8844",
		code: (tile, _x, _y, TooltipList) => {KDETileTooltipSimple(tile, TooltipList, "#ff8844");}},
};
/**
 * @param tile
 * @param TooltipList
 * @param color
 * @param [extra]
 * @param [descColor]
 * @param [extraColor]
 */
function KDETileTooltipSimple(tile: effectTile, TooltipList: any[], color: string, extra?: string, descColor: string = KDBaseWhite, extraColor: string = KDBaseWhite) {
	TooltipList.push({
		str: TextGet("KDEffectTileTooltip" + tile.name),
		fg: color,
		bg: KDBaseBlack,
		size: 24,
		center: true,
	});
	TooltipList.push({
		str: TextGet("KDEffectTileTooltip" + tile.name + "Desc"),
		fg: descColor,
		bg: KDBaseBlack,
		size: 16,
		center: true,
	});
	if (extra) {
		TooltipList.push({
			str: TextGet(extra),
			fg: extraColor,
			bg: KDBaseBlack,
			size: 16,
			center: true,
		});
	}
}

/**
 * @param tile
 * @param x
 * @param y
 * @param offset
 */
function KDDrawEffectTileTooltip(tile: effectTile, x: number, y: number, offset: number): number {
	let TooltipList = [];
	KDEffectTileTooltips[tile.name].code(tile, x, y, TooltipList);

	return KDDrawTooltip(TooltipList, offset);
}

let KDInspectTooltipZoomedSize = 600;

function KDDrawTooltip(TooltipList: any[], offset: number, hidebg?: boolean): number {
	let TooltipWidth = 300;
	let TooltipHeight = 0;
	let extra = TooltipList.length < KDLARGETOOLTIPSIZE ? KDTOOLTIPSPACING : KDTOOLTIPSPACINGSMALL;
	for (let listItem of TooltipList) {
		TooltipHeight += listItem.size + extra;
	}
	TooltipHeight = Math.max(20, TooltipHeight);
	let tooltipX = 2000 - 250 - TooltipWidth;
	let tooltipY = 790 - TooltipHeight - offset;
	let YY = 0;

	if (!hidebg)
		FillRectKD(kdcanvas, kdpixisprites, "inspectTooltip" + offset, {
			Left: tooltipX,
			Top: tooltipY - 25,
			Width: TooltipWidth,
			Height: TooltipHeight + 20,
			Color: KDBaseBlack,
			LineWidth: 1,
			zIndex: 112,
			alpha: 0.7,
		});

	let pad = 10;

	for (let listItem of TooltipList) {
		if (listItem.str)
			DrawTextFitKD(listItem.str,
				tooltipX + (listItem.center ? TooltipWidth/2 : pad),
				tooltipY + YY, TooltipWidth - 2 * pad, listItem.fg, listItem.bg,
				listItem.size, listItem.center ? "center" : "left", 113);
		if (listItem.npcSprite) {
			let spriteX = tooltipX + (listItem.center ? TooltipWidth/2 : pad) - (listItem.size)/4;
			let spriteY = tooltipY + YY - 9;
			let spriteW = TooltipWidth;
			let spriteH = listItem.size;
			let spriteZoom = NPCTooltipZoomCurrent;

			if (listItem.inspect) {
				spriteX -= TooltipWidth * 1.5;
				spriteY = (PIXIHeight - KDInspectTooltipZoomedSize)/2
				spriteW = TooltipWidth * 2;
				spriteH = KDInspectTooltipZoomedSize;
				spriteZoom = NPCTooltipZoomCurrent;
			}

			// We refresh
			if (KDDrewEnemyTooltipThisFrame) {
				if (!KDDrewEnemyTooltip) {
					KDRefreshCharacter.set(listItem.npcSprite, true);
				}
			}
			if (KDRefreshCharacter.get(listItem.npcSprite)) {
				if (!NPCTags.get(listItem.npcSprite)) {
					NPCTags.set(listItem.npcSprite, new Map());
				}
				NPCTags.set(listItem.npcSprite, KinkyDungeonUpdateRestraints(listItem.npcSprite, listItem.id, 0));
				KDEntityRestraintMetadata.set(listItem.id, KDUpdateRestraintMetadata(listItem.id, 0));
			}
			KinkyDungeonDressPlayer(listItem.npcSprite, false, false, KDGameData.NPCRestraints ? KDGameData.NPCRestraints[listItem.id + ''] : undefined);

			let zoomX = 0;
			let zoomY = 0;
			let zoomed = false;

			if (!listItem.inspect && KDGameData.CurrentDialog && MouseIn(
				tooltipX + (listItem.center ? TooltipWidth/2 : pad) - (listItem.size)/4,
				tooltipY + YY - 9,
				TooltipWidth,
				listItem.size
			)) {
				zoomX = 0.8 - 1.6*(MouseX - (tooltipX + (listItem.center ? TooltipWidth/2 : pad) - (listItem.size)/4))/TooltipWidth;
				zoomY = 1 - 2*(MouseY - (tooltipY + YY - 9))/listItem.size;
				zoomed = true;
				NPCTooltipZoomIn = true;

				if (!KDNPCTooltipZoomReady()) {
					// nothing!
				} else if (NPCTooltipZoomCurrent == NPCTooltipZoomRatio) {
					NPCTooltipZoomX = zoomX;
					NPCTooltipZoomY = zoomY;
				} else {
					if (NPCTooltipZoomCurrent < NPCTooltipZoomRatio) {
						NPCTooltipZoomCurrent = Math.min(NPCTooltipZoomRatio, NPCTooltipZoomCurrent + 2.4 * KDDrawDelta*0.001);
					}


					if (NPCTooltipZoomX > zoomX) NPCTooltipZoomX = Math.max(zoomX, NPCTooltipZoomX - 2.4 * KDDrawDelta*0.001);
					else if (NPCTooltipZoomX < zoomX) NPCTooltipZoomX = Math.min(zoomX, NPCTooltipZoomX + 2.4 * KDDrawDelta*0.001);
					if (NPCTooltipZoomY > zoomY) NPCTooltipZoomY = Math.max(zoomY, NPCTooltipZoomY - 2.4 * KDDrawDelta*0.001);
					else if (NPCTooltipZoomY < zoomY) NPCTooltipZoomY = Math.min(zoomY, NPCTooltipZoomY + 2.4 * KDDrawDelta*0.001);
				}
			}


			

			let xx = (NPCTooltipZoomX * 500 * (TooltipWidth)/500)
					+ spriteX;
			let yy = (NPCTooltipZoomY * 1000 * (listItem.size)/1000)
					+ spriteY;
			let mesh = DrawCharacter(listItem.npcSprite,
				xx,
				yy,
				(listItem.size)/1000, false, 
				npcTooltipContainer, undefined, undefined, 120, false,
				undefined, "NPCTooltip" + KDGameData.CurrentDialog);

			if (mesh) {
				let zum = (listItem.size)/1000;
				mesh.scale.x = spriteZoom;
				mesh.scale.y = spriteZoom;
				KDDrawNPCTooltipMask(listItem.id, mesh, spriteX, spriteY, spriteW, spriteH);
			}

		}
		YY += extra + listItem.size;
	}
	return offset + TooltipHeight + 30;
}

let KDNPCTooltipMasks: Map<number, {mask: any, rect: string}> = new Map();
let KDNPCTooltipMasksDrawn: Map<number, boolean> = new Map();

function KDDrawNPCTooltipMask(id: number, mesh: PIXIMesh, x: number, y: number, w: number, h: number) {
	let entry = KDNPCTooltipMasks.get(id);
	if (!entry) {
		entry = {mask: new PIXI.Graphics(), rect: ""};
		KDNPCTooltipMasks.set(id, entry);
	}
	let rect = x + "," + y + "," + w + "," + h;
	if (entry.rect != rect) {
		entry.rect = rect;
		entry.mask.clear();
		entry.mask.beginFill(0xffffff);
		entry.mask.drawRect(x, y, w, h);
		entry.mask.endFill();
	}
	mesh.mask = entry.mask;
	KDNPCTooltipMasksDrawn.set(id, true);
}

let NPCTooltipZoomRatio = 2;
let NPCTooltipZoomCurrent = 1;
let NPCTooltipZoomX = 0;
let NPCTooltipZoomY = 0;

let NPCTooltipZoomIn = false;

let NPCTooltipZoomDelay = 200; //ms
let NPCTooltipZoomOutDelay = 100; //ms
let NPCTooltipZoomHoverStart = 0;
let NPCTooltipZoomHoverLast = 0;

function KDNPCTooltipZoomReady(): boolean {
	let time = CommonTime();
	if (time - NPCTooltipZoomHoverLast > Math.max(100, KDDrawDelta * 2)) NPCTooltipZoomHoverStart = time;
	NPCTooltipZoomHoverLast = time;
	return NPCTooltipZoomCurrent > 1
		|| time - NPCTooltipZoomHoverStart >= NPCTooltipZoomDelay;
}

function KDNPCTooltipZoomOutReady(): boolean {
	return CommonTime() - NPCTooltipZoomHoverLast >= NPCTooltipZoomOutDelay;
}


/**
 * Elements which are temporary and drawn using a declarative style
 * If not redrawn at the end of a frame, they will be removed
 */
let KDTempElements = new Map();
/**
 * Elements which are temporary and drawn using a declarative style
 * If not redrawn at the end of a frame, they will be removed
 */
let KDDrawnElements = new Map();

/**
 * Creates a text field with the specified params
 * @param Name
 * @param Left
 * @param Top
 * @param Width
 * @param Height
 */
function KDTextArea(Name: string, Left: number, Top: number, Width: number, Height: number) {
	let Element = KDTempElements.get(Name);
	let created = false;
	if (!Element) {
		ElementCreateTextArea(Name);
		Element = document.getElementById(Name);
		KDTempElements.set(Name, Element);
		if (Element) created = true;
	}
	KDElementPosition(Name, Left, Top, Width, Height);
	KDDrawnElements.set(Name, Element);
	return {Element: Element, Created: created};
}

/**
 * Creates a text field with the specified params
 * @param Name
 * @param Left
 * @param Top
 * @param Width
 * @param Height
 * @param [Type]
 * @param [Value]
 * @param [MaxLength]
 * @param [TextSize]
 */
function KDTextField(Name: string, Left: number, Top: number, Width: number, Height: number, Type: string = "text", Value: string = "", MaxLength: string = "30",
	TextSize?: number) {
	let Element: HTMLElement | any = KDTempElements.get(Name);
	let created = false;
	if (!Element) {
		ElementCreateInput(Name, Type, Value, MaxLength);
		Element = document.getElementById(Name);
		KDTempElements.set(Name, Element);
		if (Element) created = true;
		if (TextSize) {
			Element.setAttribute("fontSize", TextSize);
		}
	}
	KDElementPosition(Name, Left, Top, Width, Height, TextSize);
	KDDrawnElements.set(Name, Element);
	return {Element: Element, Created: created};
}


/**
 * Culls the text fields and other DOM elements created
 */
function KDCullTempElements(): void {
	for (let Name of KDTempElements.keys()) {
		if (!KDDrawnElements.get(Name)) {
			ElementRemove(Name);
			KDTempElements.delete(Name);
		}
	}

	KDDrawnElements = new Map();
}


/**
 * Draws an existing HTML element at a specific position within the document. The element is "centered" on the given coordinates by dividing its height and width by two.
 * @param ElementID - The id of the input tag to (re-)position.
 * @param X - Center point of the element on the X axis.
 * @param Y - Center point of the element on the Y axis.
 * @param W - Width of the element.
 * @param [H] - Height of the element.
 */
function KDElementPosition(ElementID: string, X: number, Y: number, W: number, H?: number, FS?: number): void {
	let E = document.getElementById(ElementID);

	if (!E) {
		console.warn("A call to ElementPosition was made on non-existent element with ID '" + ElementID + "'");
		return;
	}

	// For a vertical slider, swap the width and the height (the transformation is handled by CSS)
	if (E.tagName.toLowerCase() === "input" && E.getAttribute("type") === "range" && E.classList.contains("Vertical")) {
		let tmp = W;
		W = H;
		H = tmp;
	}
	documentcache.set(E, {
		x: X,
		y: Y,
	});


	// Different positions based on the width/height ratio

	if (!PIXICanvas) PIXICanvas = MainCanvas.canvas;
	const HRatio = (PIXICanvas.clientHeight || PIXICanvas.height || 1000) / 1000;
	const WRatio = (PIXICanvas.clientWidth || PIXICanvas.width || 2000) / 2000;
	const Font = (PIXICanvas.clientWidth || PIXICanvas.width || 1000) <= (PIXICanvas.clientHeight || PIXICanvas.height || 2000) * 2 ?
		(PIXICanvas.clientWidth || PIXICanvas.width || 1000) / 50 : (PIXICanvas.clientHeight || PIXICanvas.height || 2000) / 25;
	const Height = H ? H * HRatio : Font * 1.1;
	const Width = W * WRatio;
	const Top = (PIXICanvas.offsetTop || 0) + Y * HRatio - 4;
	const Left = (PIXICanvas.offsetLeft || 0) + (X) * WRatio + 4;

	// Sets the element style
	Object.assign(E.style, {
		fontSize: (FS ? FS : Font) + "px",
		fontFamily: "Verdana",
		position: "fixed",
		left: Left + "px",
		top: Top + "px",
		width: Width + "px",
		height: Height + "px",
		display: "inline"
	});
}

/**
 * Whether or not to show the quick inv
 */
function KDShowQuickInv(): boolean {
	return KinkyDungeonShowInventory || (KDGameData.CurrentDialog && KDDialogue[KDGameData.CurrentDialog] && KDDialogue[KDGameData.CurrentDialog].inventory);
}

let KDUpdateFog = false;
let KDLastCamPos = {x: 0, y: 0};

let KDDrawPlayer = true;


function KDPlayerDrawPoseButtons(C: Character) {
	if (!KDModalArea) {
		KDModalArea_x = 650;
		KDModalArea_y = 430;
		KDModalArea_width = 1000;
		KDModalArea_height = 370;
	}
	KDDrawPoseButtons(C, 700, 580, true, true, true);

}

/**
 * @returns  the color in hex
 */
function KDGetLightColor(x: number, y: number): number {
	let light = KinkyDungeonBrightnessGet(x, y);
	let color = KDAvgColor(KinkyDungeonColorGet(x, y), KinkyDungeonShadowGet(x, y), light, 1);
	color = KDAvgColor(color, 0xfffafa, 1, 0.5); // Brighten
	return color;
}

/**
 * @returns  the color in hex
 */
function KDGetLightColorGreyscale(x: number, y: number): number {
	let light = KinkyDungeonBrightnessGet(x, y);
	let color = KDAvgColor(0xaaaaff, 0x030303, light, 1);
	color = KDAvgColor(color, 0xfffafa, 1, 0.5); // Brighten
	return color;
}

function KDMouseInModalArea(): boolean {
	return KDPointInModalArea(MouseX, MouseY);
}

function KDPointInModalArea(X: number, Y: number): boolean {
	return (KDModalArea && PointIn(X, Y, KDModalArea_x, KDModalArea_y, KDModalArea_width, KDModalArea_height));
}


function KDPointInPlayableArea(X: number, Y: number): boolean {
	if (KDContextMenu && PointIn(X, Y, KDContextXX, KDContextYY, KDContextW, KDContextH)) return false;
	if (KinkyDungeonDrawState == "Game" && KDGameData.CurrentDialog && PointIn(X, Y, 
		PIXIWidth/2 - KDDialogueButtonWidth * 0.6, KDDialogueButtonY - 50, 
		KDDialogueButtonWidth * 1.2, KDDialogueButtonSpacing * KDMaxDialogue + 50)) return false;

	for (let cache of [KDLastBlockControlCache, KDBlockControlCache]) {
		for (let area of Object.values(cache)) {
			if (KDPointInBlockControlArea(X, Y, area)) return false;
		}
	}

	return PointIn(X, Y, canvasOffsetX, canvasOffsetY, KinkyDungeonCanvas.width, KinkyDungeonCanvas.height)
		&& !PointIn(X, Y, 0, 0, 500, PIXIHeight)
		&& !PointIn(X, Y, PIXIWidth-60, 0, 70, PIXIHeight)
		&& !PointIn(X, Y, 0, 920, PIXIWidth, 100)
		&& !PointIn(X, Y, PIXIWidth-270, 255, 255, 150)
		&& (!KDModalArea || !PointIn(X, Y, KDModalArea_x, KDModalArea_y, KDModalArea_width, KDModalArea_height));
}

function KDMouseInPlayableArea(): boolean {
	if (KDContextMenu && MouseIn(KDContextXX, KDContextYY, KDContextW, KDContextH))
		return false;

	
	return KDPointInPlayableArea(MouseX, MouseY)
		&& !KDButtonHovering;
}

function KDHotkeyToText(hotkey: string): string {
	if (!hotkey) return "---";
	return hotkey.replace("Digit", "").replace("Key", "").replace("Control", "Ctrl");
}
function KDHotkeyToTextSilent(hotkey: string): string {
	if (!hotkey) return undefined;
	return hotkey.replace("Digit", "").replace("Key", "").replace("Control", "Ctrl");
}



function KDGetTargetRetType(x: number, y: number): string {
	let player = KDPlayer();
	let enemy = KinkyDungeonEnemyAt(x, y);

	if (enemy && KinkyDungeonVisionGet(x, y) > 0.1) {
		let agg = KinkyDungeonAggressive(enemy);
		if (KDCanPassEnemy(player, enemy) &&
			(!agg || KDHelpless(enemy))) {
				return (enemy?.Enemy?.pathcondition
					&& (KDPathConditions[enemy?.Enemy?.pathcondition].customPassMarker || KDPathConditions[enemy?.Enemy?.pathcondition].customPassIcon)
				) ? (KDPathConditions[enemy?.Enemy?.pathcondition].customPassIcon(player, enemy) || KDPathConditions[enemy?.Enemy?.pathcondition].customPassMarker) : "Pass";
			}
		if (KDHostile(enemy) && agg) return "Attack";
		if (!KDHostile(enemy) && (agg
			|| (!KDTalkToEnemy(enemy) && (enemy.playWithPlayer && KDCanDom(enemy)))
		) && KDCanDom(enemy)) return "Sub";
		return "Talk";
	}

	let tile = KinkyDungeonMapGet(x, y);
	if (KinkyDungeonFogGet(x, y) > 0 && KDInteractableTiles.includes(tile) && !(KinkyDungeonMovableTilesEnemy.includes(tile))) return "Action";
	return "Move";
}

let KDPIXIPaletteFilters: Map<string, PIXIFilter[]> = new Map();

function KDDrawCustomPalettes(palettes: Record<string, Record<string, LayerFilter>>, paletteID: string,
	x: number, y: number, w: number, scale: number = 72, selected: string, callback?: (s: string) => void, text: string = "KDSelectPalette", deffault?: string) {
	if (selected == undefined) selected = (deffault != undefined ? deffault : KDDefaultPalette);
	let XX = x;
	let YY = y;
	//let row = 0;
	let column = 0;
	let spacing = 80;
	let zero: [string, Record<string, LayerFilter>] = ["", {Highlight: {"gamma":1,"saturation":1,"contrast":1,"brightness":1,"red":1,"green":1,"blue":1,"alpha":1}}];
	DrawTextFitKDTo(kdpalettecontainer, TextGet(text), x + scale*(0.25), y - 28, scale*w, KDBaseWhite, 
	KDTextGray0, 20, "left");

	for (let value of [zero, ...Object.entries(palettes)]) {
		if (!KDPIXIPaletteFilters.get(paletteID + value[0]))
			KDPIXIPaletteFilters.set(paletteID + value[0],
				[
					KDGetFilter(value[1].DarkNeutral),
					KDGetFilter(value[1].LightNeutral),
					KDGetFilter(value[1].Highlight),
					KDGetFilter(value[1].Catsuit),
				]);
		KDDraw(kdpalettecontainer, kdpixisprites, "palette" + value[0],
			KinkyDungeonRootDirectory + "UI/greyColor.png",
			XX, YY, scale, scale, undefined, {
				filters: [
					KDPIXIPaletteFilters.get(paletteID + value[0])[0],
				]
			});
		KDDraw(kdpalettecontainer, kdpixisprites, "paletteL" + value[0],
			KinkyDungeonRootDirectory + "UI/greyColorLight.png",
			XX, YY, scale, scale, undefined, {
				filters: [
					KDPIXIPaletteFilters.get(paletteID + value[0])[1],
				],
				zIndex: 2,
			});
		KDDraw(kdpalettecontainer, kdpixisprites, "paletteH" + value[0],
			KinkyDungeonRootDirectory + "UI/greyColorHighlight.png",
			XX, YY, scale, scale, undefined, {
				filters: [
					KDPIXIPaletteFilters.get(paletteID + value[0])[2],
				],
				zIndex: 3,
			});
		KDDraw(kdpalettecontainer, kdpixisprites, "paletteC" + value[0],
			KinkyDungeonRootDirectory + "UI/greyColorCatsuit.png",
			XX, YY, scale, scale, undefined, {
				filters: [
					KDPIXIPaletteFilters.get(paletteID + value[0])[3],
				],
				zIndex: 4,
			});
		
		DrawButtonKDExTo(kdpalettecontainer, "choosepalette" + value[0], (_b) => {
			if (callback) callback(value[0]);
			else {
				KDDefaultPalette = value[0];
				localStorage.setItem("KDDefaultPalette", value[0]);
				KDRefreshCharacter.set(KinkyDungeonPlayer, true);
				KinkyDungeonCheckClothesLoss = true;
				if (KDFactionRelations.get("Player")) {
					if (KinkyDungeonPlayerEntity && KDMapData) KinkyDungeonAdvanceTime(0, true, true);
					KinkyDungeonDressPlayer();
				}
			}
			return true;
		}, true, XX - 3, YY - 3, scale + 7, scale + 7, "", KDBaseWhite, "", undefined, false,
		value[0] != selected, KDButtonColor, undefined, undefined, {
			zIndex: -10,
		}
		);
		DrawTextFitKDTo(kdpalettecontainer, HasText("KDPalette" + value[0])
			? TextGet("KDPalette" + value[0])
			: (value[0]), XX + scale/2, YY + scale - 12, scale, KDBaseWhite, KDTextGray0, 18);
		column++;
		if (column >= w) {
			column = 0;
			//row++;
			YY += spacing;
			XX = x;
		} else {
			XX += spacing;
		}
	}
}


/**
 * @param x
 * @param y
 * @param w
 * @param [scale]
 * @param [selected]
 * @param [callback]
 * @parap [text]
 * @param [deffault]
 */
function KDDrawPalettes(x: number, y: number, w: number, scale: number = 72, selected: string, callback?: (s: string) => void, text: string = "KDSelectPalette", deffault?: string) {
	KDDrawCustomPalettes(KinkyDungeonFactionFilters, "", x, y, w, scale, selected, callback, text, deffault);
}

function KDGetOutlineFilter(color: number, alpha: number, quality: number, thickness: number): PIXIFilter {
	if (StandalonePatched) {
		if (!KDOutlineFilterCache.get(`${color}_${alpha}_${quality}`)) {
			KDOutlineFilterCache.set(`${color}_${alpha}_${quality}`, new PIXI.filters.OutlineFilter(thickness, color, quality, alpha, true));
		}
		return KDOutlineFilterCache.get(`${color}_${alpha}_${quality}`);
	}
	return null;
}

function KDClearOutlineFilterCache(): void {
	for (let f of KDOutlineFilterCache.values()) {
		f.destroy();
	}
	KDOutlineFilterCache = new Map();
}

let KDForceAllCull = false;
let KDLastFilterSpritesSanitize = 0;

function KDDoGraphicsSanitize(): void {
	for (let t of KDRenderTexToDestroy) {
		if (!t.destroyed)
			t.destroy(true);
	}
	KDRenderTexToDestroy = [];
	for (let t of KDMeshToDestroy) {
		if (!t.destroyed) {
			delete t.filters;
			t.destroy({
				children: true,
				texture: true,
				baseTexture: true,
			});
		}
		
	}
	KDMeshToDestroy = [];
	let map = new Map();
	for (let f of KDFilterCacheToDestroy) {
		if (f.uniformGroup?.uniforms) {
			f.destroy();
			map.set(f, true);
		}
	}
	
	let MCNumber = Math.max(1, KDCurrentModels.size);
	if (KDFilterCacheToDestroy.length > 0 && CommonTime() > KDLastFilterSpritesSanitize + Math.max(1000, KDCULLTIME/MCNumber)) {
		KDLastFilterSpritesSanitize = CommonTime();
		for (let f of kdFilterSprites.entries()) {
			f[1] = f[1].filter((ff) => {
				return !map.get(ff.filter);
			});
			if (f[1].length > 0) {
				kdFilterSprites.set(f[0], f[1]);
			} else {
				kdFilterSprites.delete(f[0]);
			}
		}
	}

	KDFilterCacheToDestroy = [];
	for (let s of KDSpritesToCull) {
		if (!s.destroyed) {
			KDPurgeSpriteRelatedFilters(s);
			delete s.filters;
			s.destroy();
		}
	}
	KDSpritesToCull = [];
}

function KDGetFontMult(font?: string) {
	if (!font) font = KDSelectedFont;
	if (KDFontsAlias.get(font)) {
		return KDFontsAlias.get(font).width;
	}
	return 1.0;
}


let KDCustomDraw = {
	"Bondage": () => {
		KDDrawNavBar(1);
		if (KDGameData.PlayerName) {
			DrawTextFitKD(KDGameData.PlayerName, 250, 25, 480, KDBaseWhite, KDTextGray0, 32, "center", 20);
		}
		KinkyDungeonDrawBondage();
	}
};

type InvColorFilterData = {
	restraints:  Record<string, NPCRestraint>;
	id:          number;
	entity:      entity;
	player:      entity;
	force:       boolean;
}

let KDCustomDrawInvColorFilter = {
	"Bondage": (data: InvColorFilterData) => {
		return (inv: any) => {
			let slot_temp = KDNPCBindingSelectedSlot;
			let row_temp = KDNPCBindingSelectedRow;

			if (!slot_temp) {
				let container = (data?.entity ? KDGetNPCBindingSlotForItem(KDRestraint(inv.item), data.entity?.id) : null);
				if (container) {
					slot_temp = container.sgroup;
					row_temp = container.row;
				}
			}

			if (slot_temp && data?.entity && KDGetNPCRestraints(data.entity.id)
				&& KDGetNPCRestraints(data.entity.id)[slot_temp.id]?.name == KDRestraint(inv)?.name
				&& !KDCanOverwriteNPCRestraint(inv, KDGetNPCRestraints(data.entity.id)[slot_temp.id])) {
			
				return "#e64539";
			}
			
			if (slot_temp && KDRowItemIsValid(KDRestraint(inv.item), 
			slot_temp, 
			row_temp, 
			data.restraints))
				return data.force ? KDTextGray1 : KDCanApplyBondage(data.entity, data.player,
					inv ? (
						KDRestraint(inv)?.quickBindCondition ?
						(t: entity, p: entity) => (KDQuickBindConditions[KDRestraint(inv)?.quickBindCondition](
							t, p,
							KDRestraint(inv),
							inv)) :
						undefined
					) : undefined, KDRestraint(inv.item)) ? "#63ab3f" : "#f0b541";
			return "#e64539";
		};
	},
};


function KDPlayerZoom(PlayerModel: ModelContainer): number {
	return PlayerModel ? KinkyDungeonGridSizeDisplay/1100
		: KinkyDungeonGridSizeDisplay/250;
}

function KDDrawChibi(Character: Character, x: number, y: number, zoom: number, id: string) {
	return DrawCharacter(Character,
		x, y,
		zoom, false, undefined,
		PIXI.SCALE_MODES.NEAREST, CHIBIMOD, undefined, KDFlipPlayer, ["Sprite"],
			id + zoom, CHIBIMODEND);


}

function MouseOverChar() {
	return MouseIn(0, 0, 500, 1000);
}



/** Shifts a box so its on screen, getting an offset */
function KDGetBoxShiftOffset(x: number, y: number, w: number, h: number, xpad: number = 5, ypad: number = 5): KDPoint {
	let xOff = 0;
	let yOff = 0;
	if (x < xpad) {
		xOff = x - xpad;
	} else if (x + w > PIXIWidth - xpad) {
		xOff = (PIXIWidth - xpad) - (x + w);
	}
	if (y < ypad) {
		yOff = y - ypad;
	} else if (y + h > PIXIHeight - ypad) {
		yOff = (PIXIHeight - ypad) - (y + h);
	}
	return {x: xOff, y: yOff};
}

let KDContextMenuFontSizeMobile = 32;
let KDContextMenuFontSize = 16;

function KDDrawContextMenu(draw: boolean, mouseX: number, mouseY: number,
	options: string[],
	optionImages: Record<string, string>,
	optionActions: Record<string, (mouseX: number, mouseY: number) => void>,
	optionGrey: Record<string, boolean>,
	optionText: Record<string, string>,
	optionColor: Record<string, string>,
	optionFilter: string[],
): string {
	let hovered = "";
	if (optionFilter) optionFilter.forEach((option) => {
		let ind = options.indexOf(option);
		if (ind >= 0) options.splice(ind, 1);
	})
	if (draw && options.length > 0) {

		let bheight = CommonIsMobile ? 64 : 40;
		let bpad = CommonIsMobile ? 10 : 5;
		let bwidth = CommonIsMobile ? 400 : 250;

		let offsets = KDGetBoxShiftOffset(KDContextX-bpad, KDContextY - bpad,
			bwidth + 3*bpad, 50 + options.length * (bheight + bpad))
		let XX = KDContextX + offsets.x + 24;
		let YY = KDContextY + offsets.y + 24;

		let II = 0;
		for (let o of options) {
			if (DrawButtonKDEx("contextoption" + II, () => {
				if (optionActions[o]) {
					optionActions[o](mouseX, mouseY);
				} else {KDContextMenu = false;}
				return true;
			}, true, XX, YY + II * (bheight + bpad), bwidth, bheight,
			optionText[o] ? optionText[o] : TextGet("KDContextMenu_" + o),
			(optionGrey[o] && !optionColor[o]) ? KDBaseLightGrey : (optionColor[o] ? optionColor[o] : KDBaseWhite),
			optionImages[o] ? (optionImages[o].startsWith(KinkyDungeonRootDirectory) ? optionImages[o]
				: KinkyDungeonRootDirectory
					+ "UI/ContextMenu/"
					+ optionImages[o] + ".png")
			 : "",
			undefined,
			undefined, optionGrey[o], optionGrey[o] ? KDBaseBlack : undefined,
			CommonIsMobile ? KDContextMenuFontSizeMobile : KDContextMenuFontSize,
			optionImages[o] ? true : false, {
				zIndex: 201,
				scaleImage: optionImages[o] ? true : false
				}
			) && !hovered) hovered = o;
			II++;
		}

		DrawBoxKD(XX - bpad, YY - bpad, bwidth + 2*bpad,
			options.length*(bheight + bpad)+bpad, "#222222",
			false, 0.8, 200
		);
		KDContextXX = XX - bpad;
		KDContextYY = YY - bpad;
		KDContextW = bwidth + 2*bpad;
		KDContextH = options.length*(bheight + bpad)+bpad;
	}

	return hovered;
}

function KDSpellValid(x: number, y: number, spellRange: number, projAimOverride?: boolean) : boolean {
	let free = KinkyDungeonOpenObjects.includes(KinkyDungeonMapGet(x, y)) || KinkyDungeonVisionGet(x, y) < 0.1;
	if (!KinkyDungeonTargetingSpell.projectileTargeting && !KinkyDungeonTargetingSpell.CastInDark && !KinkyDungeonVisionGet(x, y)) return false;
	let Valid = (!KinkyDungeonTargetingSpell.castCondition
		|| (!KDPlayerCastConditions[KinkyDungeonTargetingSpell.castCondition] || KDPlayerCastConditions[KinkyDungeonTargetingSpell.castCondition](KinkyDungeonPlayerEntity, x, y)))
		&& (
			((!projAimOverride && KinkyDungeonTargetingSpell.projectileTargeting)
			|| spellRange >= Math.sqrt((x - KinkyDungeonPlayerEntity.x) *(x - KinkyDungeonPlayerEntity.x) + (y - KinkyDungeonPlayerEntity.y) * (y - KinkyDungeonPlayerEntity.y)))
			&& (KinkyDungeonTargetingSpell.projectileTargeting || KinkyDungeonTargetingSpell.CastInWalls || free)
			&& (!KinkyDungeonTargetingSpell.WallsOnly || !KinkyDungeonOpenObjects.includes(KinkyDungeonMapGet(x, y))));
	if (KinkyDungeonTargetingSpell.noTargetEnemies) {
		let enemy = KinkyDungeonEnemyAt(x, y);
		let faction = KDGetFaction(enemy);
		if (enemy && (!KinkyDungeonTargetingSpell.exceptionFactions || !KinkyDungeonTargetingSpell.exceptionFactions.includes(faction)))
			Valid = false;
	}
	if (KinkyDungeonTargetingSpell.noTargetAllies) {
		let enemy = KinkyDungeonEnemyAt(x, y);
		if (enemy && KDAllied(enemy))
			Valid = false;
	}
	if (KinkyDungeonTargetingSpell.selfTargetOnly && (KinkyDungeonPlayerEntity.x != x || KinkyDungeonPlayerEntity.y != y)) Valid = false;
	if ((KinkyDungeonTargetingSpell.requireLOS || (projAimOverride && KinkyDungeonTargetingSpell.projectileTargeting
		&& (!KinkyDungeonTargetingSpell.piercing
			&& !KinkyDungeonTargetingSpell.noTerrainHit)
	)) &&
		!KinkyDungeonCheckPath(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, x, y,
			true, true, 1, true)) Valid = false;
	if (KinkyDungeonTargetingSpell.noTargetPlayer && KinkyDungeonPlayerEntity.x == x && KinkyDungeonPlayerEntity.y == y) Valid = false;
	if (KinkyDungeonTargetingSpell.mustTarget && KinkyDungeonNoEnemy(x, y, true)) Valid = false;
	if (KinkyDungeonTargetingSpell.minRange && KDistEuclidean(x - KinkyDungeonPlayerEntity.x, y - KinkyDungeonPlayerEntity.y) < KinkyDungeonTargetingSpell.minRange) Valid = false;

	return Valid;
}

let KDStatusFadeSpeed = 1;
let KDStatusToggle = true;
let KDMouseOtherStatusFade = 1;
let KDMousePlayableAreaStatusFade = 1;
function KDDoStatusFade(delta: number) {
	if (KDToggles.ForceWarnings) {
		KDMousePlayableAreaStatusFade = 1;
	} else {
		if (KDMouseInPlayableArea()) {
			KDMousePlayableAreaStatusFade = Math.min(1, KDMousePlayableAreaStatusFade + KDStatusFadeSpeed * delta/1000);
		} else {
			KDMousePlayableAreaStatusFade = Math.max(0, KDMousePlayableAreaStatusFade - KDStatusFadeSpeed * delta/1000);
		}
	}
	if (KDStatusToggle) {
		KDMouseOtherStatusFade = Math.min(1, KDMouseOtherStatusFade + KDStatusFadeSpeed * delta/1000);
	} else {
		KDMouseOtherStatusFade = Math.max(0, KDMouseOtherStatusFade - KDStatusFadeSpeed * delta/1000);
	}
	KDMousePlayableAreaStatusFade = Math.min(KDMousePlayableAreaStatusFade, KDMouseOtherStatusFade);
	kdenemystatusboard.alpha = KDMouseOtherStatusFade;
	kdstatusboard.alpha = KDMouseOtherStatusFade;
	kdstatusboardunder.alpha = KDMouseOtherStatusFade;
	kdwarningboardOver.alpha = KDMousePlayableAreaStatusFade;
	kdwarningboard.alpha = KDMousePlayableAreaStatusFade;
}

function KDCanConsentIngame() {
	return !KDConsentArray["ConsentIngame"];
}


function KDPlayerX(): number {
	// Returns offset of the player image area on the side of the screen
	return 0;
}
function KDPlayerY(): number {
	// Returns height of the player image area on the side of the screen
	return 0;
}

function KDPlayerPos() {
	return {
		x: KDPlayerX() + 250 - 250 * KDCharSize,
		y: KDPlayerY() + 0.5*PIXIHeight - 0.5 * PIXIHeight * KDCharSize + (1 - KDCharSize) * PIXIHeight*0.27,
	}
}

function KDGetFilter(filter: LayerFilter, auto: boolean = true) {
	if (filter?.hue != null && filter?.hue >= 0) {
		return new HSLFilter({
			alpha: filter.alpha == null ? 1 : filter.alpha, 
			hue: filter.hue,
			lightness: filter.brightness,
			contrast: filter.contrast,
			saturation: Math.max(-1, Math.min(
				filter.saturation - 1, 1)),
			auto: auto && !(filter.colorize > 0.5),
			colorize: filter.colorize > 0.5

		});
	} else {
		return new PIXI.filters.AdjustmentFilter(filter);
	}
}

function KDPathFixP_Middle(p: KDPoint, lastP: KDPoint) {
	return {x: p.x + (p.x > lastP.x ? 0.33 : (p.x < lastP.x ? 0.67: 0.5)), y: p.y + (p.y > lastP.y ? 0.33 : (p.y < lastP.y ? 0.67 : 0.5))}
}
function KDPathFixP_MiddleA(p: KDPoint, lastP: KDPoint) {
	return {x: p.x + (p.x > lastP.x ? 0.167 : (p.x < lastP.x ? 0.833: 0.5)), y: p.y + (p.y > lastP.y ? 0.167 : (p.y < lastP.y ? 0.833 : 0.5))}
}
function KDPathFixP_MiddleB(p: KDPoint, lastP: KDPoint) {
	return {x: p.x + (p.x > lastP.x ? 0.33 : (p.x < lastP.x ? 0.67: 0.5)), y: p.y + (p.y > lastP.y ? 0.33 : (p.y < lastP.y ? 0.67 : 0.5))}
}
function KDPathFixP_Edge(p: KDPoint, lastP: KDPoint) {
	return {x: p.x + (p.x > lastP.x ? -.167 : (p.x < lastP.x ? 1.167 : 0.5)), y: p.y + (p.y > lastP.y ? -.167 : (p.y < lastP.y ? 1.167 : 0.5))};
}
function KDPathFixP_DashStart(p: KDPoint, lastP: KDPoint) {
	return {x: p.x + (p.x > lastP.x ? 0 : (p.x < lastP.x ? 1 : 0.5)), y: p.y + (p.y > lastP.y ? 0 : (p.y < lastP.y ? 1 : 0.5))};
}

function KDPathFixP_MiddleSolid(p: KDPoint) {
	return {x: p.x + 0.5, y: p.y + 0.5}
}

function KDTileSlows(entity: entity, x: number, y: number) {
	let tags = KDEffectTileTags(x, y);
	if (tags.slow) {
		return true;
	}
	if (tags.ice && !KDChillWalk(entity)) {
		return true;
	}
	if ((tags.slime || tags.latex || tags.glue) && !KDSlimeWalker(entity)) {
		return true;
	}
	return "gW".includes(KinkyDungeonMapGet(x, y));
}

function KDCancelConfirmAllGame() {
	KinkyDungeonChestConfirm = false;
	KDLastForceRefresh = CommonTime() - KDLastForceRefreshInterval - 10;
	KDPlayerSetPose = false;
	KinkyDungeonInspect = false;
	KDInteracting = false;
	KinkyDungeonUpdateLightGrid = true;
	KDGoToScreen("Game");
	KDResetAlternateInventoryRender();
	KinkyDungeonMessageToggle = false;
	KinkyDungeonTargetingSpell = null;
	KinkyDungeonTargetingSpellItem = null;
	KinkyDungeonTargetingSpellWeapon = null;
	KinkyDungeonTargetTile = null;
	KinkyDungeonTargetTileLocation = "";
	KinkyDungeonInspect = false;
	KinkyDungeonSpellPress = "";
	KDModalArea = false;
	KDSetFocusControl("");
	KDCloseQuickInv();
	KDRepSelectionMode = "";
	KinkyDungeonKeybindingCurrentKey = '';
	KDRefreshCharacter.set(KinkyDungeonPlayer, true);
	KinkyDungeonDressPlayer();
}

function KDCancelConfirmBasic() {
	KinkyDungeonChestConfirm = false;
	KinkyDungeonInspect = false;
	KDInteracting = false;
	KDContextMenu = false;
}

function KDGetFastMovePath(x: number, y: number) {
	return KinkyDungeonFindPath(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, 
	x, y,
	true, false, false,
	KDToggles.FastMoveDoors ? KinkyDungeonMovableTilesSmartEnemy : KinkyDungeonMovableTilesEnemy,
	false, false, true,
	KDPlayer(), false, undefined, false, true, 
	KDToggles.FastMovePassable, undefined, undefined, false, 
	KDAutoPathEnemyWeight, false, true, true);

}

function KDPlayerOffsetX() {
	return (KDToggles.Center ? 0 : Math.ceil(KinkyDungeonGridWidthDisplay/72 * KDCenterPlayerOffset));
}

/**
 * 
 * @param folder 
 * @param cb 
 * @param reject 
 * @returns Whether or not it started a load process
 */
function KDHitModelFolderAtlas(folder: string, cb?: (value) => void, reject?: (value) => void): boolean {
	let loaded = false;
	if (KDAtlasRetryTime[folder] > CommonTime()) return false;
	if (!KDModelAtlasHits[folder]) {
		loaded = true;
		let url = KDGetModelAtlasURL(folder);
		KDAtlasesLoading[folder] = true;
		KDLoadAssetRetry(url, 2).then((value) => {
			delete KDAtlasFailCount[folder];
			delete KDAtlasRetryTime[folder];
			if (!KDModelTexturesToRemove[folder]) {
				KDModelTexturesToRemove[folder] = [];
			}
			
			for (let s of Object.values(value.linkedSheets)) {
				for (let t of Object.keys((s as any).textures)) {
					KDModelTexturesToRemove[folder].push(t);
				}
			}
			if (value.textures)
				for (let t of Object.keys(value.textures)) {
					KDModelTexturesToRemove[folder].push(t);
				}
			if (cb) cb(value);
			setTimeout(() => {
				delete KDAtlasesLoading[folder];
			}, 20);
		}, (value) => {
			console.error(value);
			delete KDAtlasesLoading[folder];
			delete KDModelAtlasHits[folder];
			let fails = (KDAtlasFailCount[folder] || 0) + 1;
			KDAtlasFailCount[folder] = fails;
			KDAtlasRetryTime[folder] = CommonTime() + 1000 * 2 ** Math.min(fails, KDAtlasMaxBackoff);
			if (reject) reject(value);
		});
	}
	KDModelAtlasHits[folder] = (KDModelAtlasHits[folder] || 0) + 1;
	return loaded;
}

function KDSavingProgress() {
	return KDSaveBusy || KDSaveQueue.length > 0;
}