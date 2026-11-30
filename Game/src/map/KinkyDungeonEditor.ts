"use strict";


let KDMapTilesListEditor: Record<string, KDMapTile> = localStorage.getItem("KDMapTilesListEditor") ? JSON.parse(localStorage.getItem("KDMapTilesListEditor")) : Object.assign({}, KDMapTilesList);

let KDTileToTest = null;
/** Copy of the tile being tested, restored when returning to the editor */
let KDTileTestReturnTile: KDMapTile = null;

function KDIsTestGame() {
	return !!KDGameData.TestState;
}

function KDReturnToTestStateBefore() {

	let tileEditor = KDGameData.TestState == "TileEditor";
	
	if (tileEditor) {
		KinkyDungeonSeeAll = true;
	}
	return {
		tileEditor: tileEditor,
	}
}

function KDReturnToTestStateAfter(returnData) {
	if (returnData.tileEditor) {
		if (KDTileTestReturnTile)
			KDTE_LoadTile(KDTileTestReturnTile.name, KDTileTestReturnTile);
		else
			KDInitTileEditor();
	}
}

function KDReturnToTestState() {
	KDSaveQueue = [];
	KinkyDungeonState = KDGameData.TestState;

	let returnData = KDReturnToTestStateBefore();

	KinkyDungeonInitialize(0);
	KinkyDungeonDrawState = "Game";


	KDReturnToTestStateAfter(returnData);
	KinkyDungeonUpdateLightGrid = true;
	KDClearLightmaps();
}

function KDClearLightmaps() {
	kdlightmapGFX?.clear();

	if (kdbrightnessmap) {
		//@ts-ignore
		PIXIapp.renderer.renderTexture.bind(kdbrightnessmap)
		//@ts-ignore
		PIXIapp.renderer.renderTexture.clear()
	}
	if (kdlightmap) {
		//@ts-ignore
		PIXIapp.renderer.renderTexture.bind(kdlightmap)
		//@ts-ignore
		PIXIapp.renderer.renderTexture.clear()
	}

	let empty = new PIXI.Container();
	if (kdlightmap) PIXIapp.renderer.render(empty, {
		renderTexture: kdlightmap,
		clear: true});
	if (kdbrightnessmap) PIXIapp.renderer.render(empty, {
		renderTexture: kdbrightnessmap,
		clear: true});
	empty.destroy();

	
	KDCullSpritesList(kdpixifogsprites);
	KDCullSpritesList(kdpixibrisprites);
}

// localStorage.setItem("KDMapTilesListEditor", JSON.stringify(KDMapTilesList))

function KDInitTileEditor() {
	KDTE_Create(1, 1);
}

let KDEditorTileIndex = 'lr';
let KDEditorTileFlex = "";
let KDEditorTileFlexSuper = "";

let KDEditorTileIndexQuery = '1,1';

let KDEditorTileIndexStore: Record<string, string> = {
	"1,1": 'lr',
};
let KDEditorTileFlexStore: Record<string, string> = {
};
let KDEditorTileFlexSuperStore: Record<string, string> = {
};

let KDEditorCurrentMapTileName = 'test';
let KDEditorCurrentMapTile = null;

let KDTileIndices = {
	'udlr': true,
	'u': true,
	'd': true,
	'l': true,
	'r': true,
	'ud': true,
	'lr': true,
	'ul': true,
	'ur': true,
	'dl': true,
	'dr': true,
	'udl': true,
	'udr': true,
	'dlr': true,
	'ulr': true,
};

let KDEditorTileIndexHover = '';
let KDEditorTileNameIndex = 0;

let KDEditorTileBrush = 'Clear';
let KDEditorTileBrushIndex = 0;
let KDEditorTileBrushIndex2 = 0;

let KDTilePalette = {
	'Clear': {type: "clear", tile: '0'},
	'Wall': {type: "tile", tile: '1'},
	'WallReinforced': {type: "tile", tile: 'f'},
	'----Spawns----': {type: "none"},
	'Spawn': {type: "tile", tile: 'G', special: {Type: "Spawn", required: []}},
	'SpawnGuard': {type: "tile", tile: 'G', special: {Type: "Spawn", required: [], AI: "guard"}},
	'Prisoner': {type: "tile", tile: 'G', special: {Type: "Prisoner"}},
	'SpawnLooseGuard': {type: "tile", tile: 'G', special: {Type: "Spawn", required: [], AI: "looseguard"}},
	'SpawnMiniboss': {type: "tile", tile: 'G', special: {Type: "Spawn", required: ["miniboss"], AI: "guard"}},
	'SpawnBoss': {type: "tile", tile: 'G', special: {Type: "Spawn", required: ["boss"], AI: "guard"}},
	'----SpecifcSpawns----': {type: "none"},
	'SpawnStatue': {type: "tile", tile: '3', special: {Type: "ForceSpawn", required: ["statue"], Label: "Statue", tags: ["statue", "open"]}},
	'SpawnStatueRare': {type: "tile", tile: '3', special: {Type: "ForceSpawn", required: ["statue"], Label: "Statue", tags: ["statue", "open"], Chance: 0.4}},
	'SpawnObstacleDoor': {type: "tile", tile: 'G', special: {Type: "ForceSpawn", required: ["obstacledoor"], tags: ["obstacletile"], Label: "Door"}},
	'SpawnSoulCrys': {type: "tile", tile: '3', special: {Type: "ForceSpawn", required: ["soul"], tags: ["soul", "open"], Label: "SoulC"}},
	'SpawnSoulCrysActive': {type: "tile", tile: '3', special: {Type: "ForceSpawn", required: ["soul", "active"], tags: ["soul", "open"], Label: "SoulC_A"}},
	'SpawnChaosCrysRare': {type: "tile", tile: '3', special: {Type: "ForceSpawn", required: ["chaos", "inactive"], tags: ["chaos", "open"], Label: "ChaosC", Chance: 0.4}},
	'SpawnChaosCrys': {type: "tile", tile: '3', special: {Type: "ForceSpawn", required: ["chaos"], tags: ["chaos", "open"], Label: "ChaosC"}},
	'SpawnChaosCrysActive': {type: "tile", tile: '3', special: {Type: "ForceSpawn", required: ["chaos", "active"], tags: ["chaos", "open"], Label: "ChaosC_A"}},
	'SpawnMushroom': {type: "tile", tile: '3', special: {Type: "ForceSpawn", required: ["mushroom", "scenery"], tags: ["mushroom"], Label: "Mushroom"}},
	'SpawnMushroomRare': {type: "tile", tile: '3', special: {Type: "ForceSpawn", required: ["mushroom", "scenery"], tags: ["mushroom"], Label: "Mushroom", Chance: 0.4}},
	'SpawnCustom': {type: "tile", tile: '3', special: {Type: "Spawn", required: [], Label: "Custom"}, customfields: {
		required: {type: "array"},
		tags: {type: "array"},
		filterTags: {type: "array"},
		Label: {type: "string"},
		Chance: {type: "number"},
		AI: {type: "string"},
		force: {type: "boolean"},
		faction: {type: "string"},
		levelBoost: {type: "number"},
		forceIndex: {type: "string"},
	}},
	'ForceSpawnCustom': {type: "tile", tile: '3', special: {Type: "ForceSpawn", required: [], Label: "Custom"}, customfields: {
		required: {type: "array"},
		tags: {type: "array"},
		filterTags: {type: "array"},
		Label: {type: "string"},
		Chance: {type: "number"},
		AI: {type: "string"},
		force: {type: "boolean"},
		faction: {type: "string"},
		levelBoost: {type: "number"},
		forceIndex: {type: "string"},
	}},
	'----Tiles----': {type: "none"},
	'Brick': {type: "tile", tile: '2'},
	'Doodad': {type: "tile", tile: 'X'},
	'Grate': {type: "tile", tile: 'g'},
	'Bars': {type: "tile", tile: 'b'},
	'Bed': {type: "tile", tile: 'B'},
	'ClamBed': {type: "tile", tile: 'B', special: {Type: "Skin", Skin: "ClamBed"}},
	'Crack': {type: "tile", tile: '4'},
	'LatexPipe': {type: "tile", tile: '1', special: {Type: "Skin", Skin: "LatexPipe"}},
	'LatexThin':  {type: "effect", effectTile: "LatexThin"},
	'LatexThinBlue':  {type: "effect", effectTile: "LatexThinBlue"},
	'LatexThinGreen':  {type: "effect", effectTile: "LatexThinGreen"},
	'Latex':  {type: "effect", effectTile: "Latex"},
	'LatexPink':  {type: "effect", effectTile: "LatexPink"},
	'LatexBlue':  {type: "effect", effectTile: "LatexBlue"},
	'LatexGreen':  {type: "effect", effectTile: "LatexGreen"},
	'WallHook': {type: "tile", tile: ','},
	'CeilingHook': {type: "tile", tile: '?'},
	'----Deco----': {type: "none"},
	'Rubble(mend)':  {type: "effect", effectTile: "Rubble"},
	'Rubble(nomend)':  {type: "effect", effectTile: "RubbleNoMend"},
	'Pipe': {type: "tile", tile: '1', special: {Type: "Skin", Skin: "EmptyPipe"}},
	'InactiveTablet': {type: "tile", tile: 'm'},
	'BrokenShrine': {type: "tile", tile: 'a'},
	'BrokenOrb': {type: "tile", tile: 'o'},
	'BrokenCharger': {type: "tile", tile: '-'},
	'Dummy0': {type: "tile", tile: 'X', special: {Type: "SkinCode", SkinCode: "0", Skin2: "Dummy0"}},
	'Dummy1': {type: "tile", tile: 'X', special: {Type: "SkinCode", SkinCode: "0", Skin2: "Dummy1"}},
	'Dummy2': {type: "tile", tile: 'X', special: {Type: "SkinCode", SkinCode: "0", Skin2: "Dummy2"}},
	'----Doors----': {type: "none"},
	'Door': {type: "tile", tile: 'd', special: {Type: "Door"}},
	'DoorAlways': {type: "tile", tile: 'D', special: {Type: "Door", Priority: true, AlwaysClose: true}},
	'CyberDoor': {type: "tile", tile: 'D', special: {Type: "Door", Priority: true, AlwaysClose: true, Lock: "Cyber", DoorSkin: "Doors/Cyber"}},
	'Door_RedLock': {type: "tile", tile: 'D', special: {Type: "Door", Priority: true, AlwaysClose: true, Lock: "Red"}},
	'Door_PurpleLock': {type: "tile", tile: 'D', special: {Type: "Door", Priority: true, AlwaysClose: true, Lock: "Purple"}},
	'Door_BlueLock': {type: "tile", tile: 'D', special: {Type: "Door", Priority: true, AlwaysClose: true, Lock: "Blue"}},
	'AutoDoorToggle': {type: "tile", tile: 'Z', special: {Type: "AutoDoor", wireType: "AutoDoor_Toggle"}},
	'AutoDoorOpenToggle': {type: "tile", tile: 'z', special: {Type: "AutoDoor", wireType: "AutoDoor_Toggle"}},
	'AutoDoorHoldOpen': {type: "tile", tile: 'Z', special: {Type: "AutoDoor", wireType: "AutoDoor_HoldOpen", Label: "HoldOpen"}},
	'AutoDoorHoldClosed': {type: "tile", tile: 'Z', special: {Type: "AutoDoor", wireType: "AutoDoor_HoldClosed", Label: "HoldClosed"}},
	'AutoDoorOpen': {type: "tile", tile: 'Z', special: {Type: "AutoDoor", wireType: "AutoDoor_Open", Label: "Open"}},
	'AutoDoorClose': {type: "tile", tile: 'z', special: {Type: "AutoDoor", wireType: "AutoDoor_Close", Label: "Open"}},
	'----Furniture----': {type: "none"},
	'Table': {type: "tile", tile: 'F', special: {Type: "Table"}},
	'TableFood': {type: "tile", tile: 'F', special: {Type: "Table", Food: "Plate"}},
	'Rubble': {type: "tile", tile: 'R', special: {Type: "Rubble"}},
	'Sharp': {type: "tile", tile: '/', special: {Type: "Debris"}},
	'SharpAlways': {type: "tile", tile: '/', special: {Type: "Debris", Always: true}},
	'Barrel': {type: "tile", tile: 'L', special: {Type: "Barrel"}},
	'BarrelAlways': {type: "tile", tile: 'L', special: {Type: "Barrel", Always: true}},
	'Cage': {type: "tile", tile: 'L', special: {Type: "Cage", Furniture: "Cage"}, jail: {type: "furniture", radius: 1}},
	'AlwaysCage': {type: "tile", tile: 'L', special: {Type: "Cage", Furniture: "Cage"}, jail: {type: "furniture", radius: 1}},
	'FutureBox': {type: "tile", tile: 'L', special: {Type: "Furniture", Furniture: "FutureBox", }, jail: {type: "furniture", radius: 1}},
	'FutureBoxStorage': {type: "tile", tile: 'L', special: {Type: "Furniture", Furniture: "FutureBox", jail: {type: "storage", radius: 1}}, jail: {type: "storage", radius: 1}},
	'DollStand': {type: "tile", tile: 'L', special: {Type: "DollStand", Furniture: "DollStandReal"}, jail: {type: "furniture", radius: 1}},
	'DollStandSpreader': {type: "tile", tile: 'L', special: {Type: "DollStandSpreader", Furniture: "DollStandSpreaderReal"}, jail: {type: "furniture", radius: 1}},
	'DisplayStand': {type: "tile", tile: 'L', special: {Type: "DisplayStand", Furniture: "DisplayStand"}, jail: {type: "furniture", radius: 1}},
	'LatexDisplayStand': {type: "tile", tile: 'L', special: {Type: "DisplayStand", Furniture: "LatexDisplayStand"}, jail: {type: "furniture", radius: 1}},
	'DisplayEgyptian': {type: "tile", tile: 'L', special: {Type: "DisplayStand", Furniture: "DisplayEgyptian"}, jail: {type: "furniture", radius: 1}},
	'OneBarTrap': {type: "tile", tile: 'L', special: {Type: "OneBarTrap", Furniture: "OneBarTrap"}, jail: {type: "furniture", radius: 1}},
	'OneBarVibeTrap': {type: "tile", tile: 'L', special: {Type: "OneBarVibeTrap", Furniture: "OneBarVibeTrap"}, jail: {type: "furniture", radius: 1}},
	'OneBarSpreaderTrap': {type: "tile", tile: 'L', special: {Type: "OneBarSpreaderTrap", Furniture: "OneBarSpreaderTrap"}, jail: {type: "furniture", radius: 1}},
	'OneBarSpreaderVibeTrap': {type: "tile", tile: 'L', special: {Type: "OneBarSpreaderVibeTrap", Furniture: "OneBarSpreaderVibeTrap"}, jail: {type: "furniture", radius: 1}},
	'IceBase': {type: "tile", tile: 'L', special: {Type: "Furniture", Furniture: "IceBase"}, jail: {type: "furniture", radius: 1}},
	'CrystalBase': {type: "tile", tile: 'L', special: {Type: "Furniture", Furniture: "CrystalBase"}, jail: {type: "furniture", radius: 1}},
	'Sybia-n': {type: "tile", tile: 'L', special: {Type: "Furniture", Furniture: "Syb"}, jail: {type: "furniture", radius: 1}},
	'VineBase': {type: "tile", tile: 'L', special: {Type: "Furniture", Furniture: "VineBase"}, jail: {type: "furniture", radius: 1}},
	'ShadowBase': {type: "tile", tile: 'L', special: {Type: "Furniture", Furniture: "ShadowBase"}, jail: {type: "furniture", radius: 1}},
	'Sarco': {type: "tile", tile: 'L', special: {Type: "Furniture", Furniture: "Sarcophagus"}, jail: {type: "furniture", radius: 1}},
	'----Chests----': {type: "none"},
	'Chest': {type: "tile", tile: 'C', special: {Type: "Chest"}},
	'ChestRed': {type: "tile", tile: 'C', special: {Type: "Chest", Lock: "Red"}},
	'ChestBlue': {type: "tile", tile: 'C', special: {Type: "Chest", Lock: "Blue"}},
	'ChestOrShrine': {type: "tile", tile: 'O', special: {Type: "ChestOrShrine"}},
	'WallChestOrShrine': {type: "tile", tile: 'O', special: {Type: "ChestOrShrine", tile: '1'}},
	'HighPriorityChest': {type: "tile", tile: 'C', special: {Priority: true}},
	'SilverChest': {type: "tile", tile: 'C', special: {Type: "Chest", Loot: "silver", Priority: true}},
	'StorageChest': {type: "tile", tile: 'C', special: {Type: "Chest", Loot: "storage", Chance: 0.8, refill: true,}},
	'KinkyChest': {type: "tile", tile: 'C', special: {Type: "Chest", Loot: "kinky", Chance: 0.8, refill: true,}},
	'ChestCustom': {type: "tile", tile: 'C', special: {Type: "Chest", Loot: "storage"}, customfields: {
		Loot: {type: "string"},
		Faction: {type: "string"},
		NoTrap: {type: "boolean"},
		lootTrap: {type: "string"},
		Lock: {type: "string"},
		Priority: {type: "boolean"},
	}},
	'GuardedChest': {type: "tile", tile: 'C', special: {Type: "GuardedChest", Label: "Guarded"}},
	'GuardedChestLocked': {type: "tile", tile: 'C', special: {Type: "GuardedChest", Lock: "Red", Label: "Guarded"}},
	'----Shrines----': {type: "none"},
	'Shrine': {type: "tile", tile: 'A', special: {Type: "Shrine", Name: "Metal"}},
	'WallShrine': {type: "tile", tile: 'A', special: {Type: "Shrine", tile: '1', Name: "Metal"}},
	'HighPriorityShrine': {type: "tile", tile: 'A', special: {Type: "Shrine", Name: "Will", Priority: true}},
	'----Hazards----': {type: "none"},
	'SpikeTrap':  {type: "effect", effectTile: "SpikeTrap"},
	'Trap': {type: "tile", tile: 'T', special: {Type: "Trap", Always: true,}},
	'PotentialTrap': {type: "tile", tile: 'T', special: {Type: "Trap"}},
	'----Conveyors----': {type: "none"},
	'ConveyorUp': {type: "tile", tile: 'V', special: {Type: "Conveyor", Sprite: "Conveyor/Up", DX: 0, DY: -1,}},
	'ConveyorDown': {type: "tile", tile: 'V', special: {Type: "Conveyor", Sprite: "Conveyor/Down", DX: 0, DY: 1,}},
	'ConveyorLeft': {type: "tile", tile: 'V', special: {Type: "Conveyor", Sprite: "Conveyor/Left", DX: -1, DY: 0,}},
	'ConveyorRight': {type: "tile", tile: 'V', special: {Type: "Conveyor", Sprite: "Conveyor/Right", DX: 1, DY: 0,}},
	'SafetyConveyorUp': {type: "tile", tile: 'v', special: {Type: "SafetyConveyor", Sprite: "Conveyor/SafetyUp", DX: 0, DY: -1,}},
	'SafetyConveyorDown': {type: "tile", tile: 'v', special: {Type: "SafetyConveyor", Sprite: "Conveyor/SafetyDown", DX: 0, DY: 1,}},
	'SafetyConveyorLeft': {type: "tile", tile: 'v', special: {Type: "SafetyConveyor", Sprite: "Conveyor/SafetyLeft", DX: -1, DY: 0,}},
	'SafetyConveyorRight': {type: "tile", tile: 'v', special: {Type: "SafetyConveyor", Sprite: "Conveyor/SafetyRight", DX: 1, DY: 0,}},
	'ConveyorUpOn': {type: "tile", tile: 'V', special: {Type: "Conveyor", Sprite: "Conveyor/Up", DX: 0, DY: -1, wireType: "Conveyor_Toggle", SwitchMode: "On"}},
	'ConveyorDownOn': {type: "tile", tile: 'V', special: {Type: "Conveyor", Sprite: "Conveyor/Down", DX: 0, DY: 1, wireType: "Conveyor_Toggle", SwitchMode: "On"}},
	'ConveyorLeftOn': {type: "tile", tile: 'V', special: {Type: "Conveyor", Sprite: "Conveyor/Left", DX: -1, DY: 0, wireType: "Conveyor_Toggle", SwitchMode: "On"}},
	'ConveyorRightOn': {type: "tile", tile: 'V', special: {Type: "Conveyor", Sprite: "Conveyor/Right", DX: 1, DY: 0, wireType: "Conveyor_Toggle", SwitchMode: "On"}},
	'ConveyorUpOff': {type: "tile", tile: 'V', special: {Type: "Conveyor", Sprite: "Conveyor/Up", DX: 0, DY: -1, wireType: "Conveyor_Toggle", SwitchMode: "Off"}},
	'ConveyorDownOff': {type: "tile", tile: 'V', special: {Type: "Conveyor", Sprite: "Conveyor/Down", DX: 0, DY: 1, wireType: "Conveyor_Toggle", SwitchMode: "Off"}},
	'ConveyorLeftOff': {type: "tile", tile: 'V', special: {Type: "Conveyor", Sprite: "Conveyor/Left", DX: -1, DY: 0, wireType: "Conveyor_Toggle", SwitchMode: "Off"}},
	'ConveyorRightOff': {type: "tile", tile: 'V', special: {Type: "Conveyor", Sprite: "Conveyor/Right", DX: 1, DY: 0, wireType: "Conveyor_Toggle", SwitchMode: "Off"}},
	'ConveyorUpSwitch': {type: "tile", tile: 'V', special: {Type: "Conveyor", Sprite: "Conveyor/Up", DX: 0, DY: -1, wireType: "Conveyor_Switch", SwitchMode: "Switch"}},
	'ConveyorDownSwitch': {type: "tile", tile: 'V', special: {Type: "Conveyor", Sprite: "Conveyor/Down", DX: 0, DY: 1, wireType: "Conveyor_Switch", SwitchMode: "Switch"}},
	'ConveyorLeftSwitch': {type: "tile", tile: 'V', special: {Type: "Conveyor", Sprite: "Conveyor/Left", DX: -1, DY: 0, wireType: "Conveyor_Switch", SwitchMode: "Switch"}},
	'ConveyorRightSwitch': {type: "tile", tile: 'V', special: {Type: "Conveyor", Sprite: "Conveyor/Right", DX: 1, DY: 0, wireType: "Conveyor_Switch", SwitchMode: "Switch"}},
	'----Machines----': {type: "none"},
	'DollSupply': {type: "tile", tile: 'u', special: {Type: "DollSupply"}},
	'DollSupplyManual': {type: "tile", tile: 'u', special: {Type: "DollSupply", count: 0, wireType: "increment", rate: 3}},
	'DollTerminal': {type: "tile", tile: 't', special: {Type: "DollTerminal"}},
	'BondageMachineLatex': {type: "tile", tile: 'N', special: {Type: "BondageMachine", Binding: "Latex"}},
	'BondageMachinePlug': {type: "tile", tile: 'N', special: {Type: "BondageMachine", Binding: "Plug"}},
	'BondageMachineChastity': {type: "tile", tile: 'N', special: {Type: "BondageMachine", Binding: "Chastity"}},
	'BondageMachineTape': {type: "tile", tile: 'N', special: {Type: "BondageMachine", Binding: "Tape"}},
	'BondageMachineMetal': {type: "tile", tile: 'N', special: {Type: "BondageMachine", Binding: "Metal"}},
	'BondageMachineDoll': {type: "tile", tile: 'N', special: {Type: "BondageMachine", Binding: "Doll"}},
	'DollDropoffU': {type: "tile", tile: '5', special: {Type: "DollDropoff", Sprite: "Floor", Overlay: "DollDropoff", direction: {x: 0, y:-1}}},
	'DollDropoffD': {type: "tile", tile: '5', special: {Type: "DollDropoff", Sprite: "Floor", Overlay: "DollDropoffD", direction: {x: 0, y:1}}},
	'DollDropoffR': {type: "tile", tile: '5', special: {Type: "DollDropoff", Sprite: "Floor", Overlay: "DollDropoffR", direction: {x: 1, y:0}}},
	'DollDropoffL': {type: "tile", tile: '5', special: {Type: "DollDropoff", Sprite: "Floor", Overlay: "DollDropoffL", direction: {x: -1, y:0}}},
	'----Signals----': {type: "none"},
	'Button': {type: "tile", tile: '@'},
	'Wire':  {type: "effect", effectTile: "Wire"},
	'WireVert':  {type: "effect", effectTile: "WireVert"},
	'WireHoriz':  {type: "effect", effectTile: "WireHoriz"},
	'PressurePlate':  {type: "effect", effectTile: "PressurePlate"},
	'PressurePlateHold':  {type: "effect", effectTile: "PressurePlateHold"},
	'PressurePlateOneUse':  {type: "effect", effectTile: "PressurePlateOneUse"},
	'ManaPlate':  {type: "effect", effectTile: "ManaEmpty"},
	'TeleportPlate':  {type: "effect", effectTile: "TeleportPlate"},
	'NoTeleportPlate':  {type: "effect", effectTile: "NoTeleportPlate"},
	'TeleportPlateMana':  {type: "effect", effectTile: "TeleportPlateMana"},
	'----Lighting----': {type: "none"},
	'Torch':  {type: "effect", effectTile: "Torch"},
	'PotentialTorch': {type: "effect", effectTile: "TorchUnlit"},
	'PriorityCharger': {type: "tile", tile: '=', special: {Type: "Charger", Priority: true}},
	'Charger': {type: "tile", tile: '+', special: {Type: "Charger"}},
	'UnlockedCharger': {type: "tile", tile: '=', special: {Type: "Charger", NoRemove: false}},
	'MotionLamp':  {type: "effect", effectTile: "MotionLamp"},
	'----Misc----': {type: "none"},
	'POI': {type: "POI"},
	'OL': {type: "offlimits"},
	'NW': {type: "NW"},
	'Jail': {type: "jail"},
	'JailPoint': {type: "tile", tile: 'o', special: {Type: "JailPoint"}},
	'Keyring': {type: "Keyring"},
	'MazeSeed': {type: "MazeSeed",
		customfields: {
			newest: {type: "number"},
			oldest: {type: "number"},
			scale: {type: "number"},
			branchchance: {type: "number"},
			hbias: {type: "number"},
			vbias: {type: "number"},
			wobble: {type: "number"},
			pillarToDoodad: {type: "boolean"},
		}
	},
	'MazeBlock': {type: "MazeBlock"},
	'Label': {type: "Label",
		customfields: {
			name: {type: "string"},
			type: {type: "string"},
			faction: {type: "string"},
			guard: {type: "boolean"},
			interesting: {type: "boolean"},
		}
	},
};

function KDGetTileIndexImg(index: string) {
	return {
		u: index.includes('u'),
		d: index.includes('d'),
		l: index.includes('l'),
		r: index.includes('r'),
	};
}

let KDTE_State = "";

function KDDrawTileEditor() {

	//if (kdmapboard.filters?.length > 1) {
	//	kdmapboard.filters = [kdgammafilter];
	//}

	if (KinkyDungeonCanvas) {

		KinkyDungeonContext.fillStyle = "rgba(0,0,0.0,1.0)";
		KinkyDungeonContext.fillRect(0, 0, KinkyDungeonCanvas.width, KinkyDungeonCanvas.height);
		KinkyDungeonContext.fill();
		KinkyDungeonCamXLast = KinkyDungeonCamX;
		KinkyDungeonCamYLast = KinkyDungeonCamY;
		KinkyDungeonCamX = KinkyDungeonPlayerEntity.x - Math.floor(KinkyDungeonGridWidthDisplay/2);
		KinkyDungeonCamY = KinkyDungeonPlayerEntity.y - Math.floor(KinkyDungeonGridHeightDisplay/2);

		KDDrawMap(KinkyDungeonCamX, KinkyDungeonCamY, 0, 0, KinkyDungeonCamX, KinkyDungeonCamY, true);
		KDDrawEffectTiles(0, 0, KinkyDungeonCamX, KinkyDungeonCamY);

		KinkyDungeonTargetX = Math.round((MouseX - KinkyDungeonGridSizeDisplay/2 - canvasOffsetX)/KinkyDungeonGridSizeDisplay) + KinkyDungeonCamX;
		KinkyDungeonTargetY = Math.round((MouseY - KinkyDungeonGridSizeDisplay/2 - canvasOffsetY)/KinkyDungeonGridSizeDisplay) + KinkyDungeonCamY;

		if (KinkyDungeonTargetX >= 0 && KinkyDungeonTargetX < KDMapData.GridWidth
			&& KinkyDungeonTargetY >= 0 && KinkyDungeonTargetY < KDMapData.GridHeight) {
			KDDraw(kdgameboard, kdpixisprites, "ui_movereticule", KinkyDungeonRootDirectory + "TargetMove.png",
				(KinkyDungeonTargetX - KinkyDungeonCamX)*KinkyDungeonGridSizeDisplay, (KinkyDungeonTargetY - KinkyDungeonCamY)*KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, undefined, {
					zIndex: 100,
				});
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

		if (!StandalonePatched)
			MainCanvas.drawImage(KinkyDungeonCanvas, canvasOffsetX, canvasOffsetY);

		KDTE_UpdateUI(false);

		if (!KDTE_State) {
			DrawButtonKDEx("ToTags", (_bdata) => {
				KDTE_State = "Tags";
				return true;
			}, true, 20 , 920, 250, 64, TextGet("KDTileEditor_EditTileTags"), KDBaseWhite);
			KDDrawEditorUI();
		} else {
			DrawButtonKDEx("backToBrushes", (_bdata) => {
				KDTE_State = "";
				return true;
			}, true, 20 , 920, 250, 64, TextGet("KDTileEditor_GoBack"), KDBaseWhite);
			if (KDTE_State == "Tags")
				KDDrawEditorTagsUI();
		}


	}

	if (KinkyDungeonKeybindingCurrentKey && KinkyDungeonGameKeyDown()) {
		if (KinkyDungeonKeybindingCurrentKey)
			KDLastKeyTime[KinkyDungeonKeybindingCurrentKey] = CommonTime();
		KinkyDungeonKeybindingCurrentKey = '';
	}
}

function KDDrawEditorTagsUI() {

}

let KDEditorTileBrushIndexVisual = 0;
let KDEditorTileBrushIndex2Visual = 0;
let KDEditorTileNameIndexVisual = 0;

function KDDrawEditorUI() {

	if (Math.abs(KDEditorTileBrushIndexVisual - KDEditorTileBrushIndex) > 0.5)
		KDEditorTileBrushIndexVisual = (KDEditorTileBrushIndexVisual*4 + KDEditorTileBrushIndex) / 5;
	if (Math.abs(KDEditorTileBrushIndex2Visual - KDEditorTileBrushIndex2) > 0.5)
		KDEditorTileBrushIndex2Visual = (KDEditorTileBrushIndex2Visual*4 + KDEditorTileBrushIndex2) / 5;
	if (Math.abs(KDEditorTileNameIndexVisual - KDEditorTileNameIndex) > 0.5)
		KDEditorTileNameIndexVisual = (KDEditorTileNameIndexVisual*4 + KDEditorTileNameIndex) / 5;


	let indexX = (1 + Math.floor(Math.max(0, Math.min(KDMapData.GridWidth-1, KinkyDungeonPlayerEntity.x)) / KDTE_Scale));
	let indexY = (1 + Math.floor(Math.max(0, Math.min(KDMapData.GridHeight-1,KinkyDungeonPlayerEntity.y)) / KDTE_Scale));

	let yy = 160;
	let xx = 100;
	let grid = 10;
	DrawTextFitKD(TextGet("KDTileEditor_TileIndex"), xx + grid * 1.5 , yy - 30, 200, KDBaseWhite);
	KDEditorTileIndexHover = '';
	KDEditorTileIndex = KDEditorTileIndexStore[KDEditorTileIndexQuery];
	KDEditorTileFlex = KDEditorTileFlexStore[KDEditorTileIndexQuery] || "";
	KDEditorTileFlexSuper = KDEditorTileFlexSuperStore[KDEditorTileIndexQuery] || "";
	for (let index of Object.keys(KDTileIndices)) {
		let patt = KDGetTileIndexImg(index);

		if (!patt.u && KDEditorTileIndexStore[(indexX)+","+(indexY-1)]) {yy += grid * 5; continue;}
		if (!patt.d && KDEditorTileIndexStore[(indexX)+","+(indexY+1)]) {yy += grid * 5; continue;}
		if (!patt.l && KDEditorTileIndexStore[(indexX-1)+","+(indexY)]) {yy += grid * 5; continue;}
		if (!patt.r && KDEditorTileIndexStore[(indexX+1)+","+(indexY)]) {yy += grid * 5; continue;}
		DrawBoxKD(xx + grid, yy, grid, grid, patt.u ? KDBaseWhite : KDBaseBlack, patt.u);
		DrawBoxKD(xx + grid, yy + 2*grid, grid, grid, patt.d ? KDBaseWhite : KDBaseBlack, patt.d);
		DrawBoxKD(xx, yy + grid, grid, grid, patt.l ? KDBaseWhite : KDBaseBlack, patt.l);
		DrawBoxKD(xx + 2*grid, yy + grid, grid, grid, patt.r ? KDBaseWhite : KDBaseBlack, patt.r);

		if (MouseIn(xx, yy, grid*3, grid*3) || KDEditorTileIndex == index) {
			if (KDEditorTileIndex != index) KDEditorTileIndexHover = index;
			DrawRectKD(kdcanvas, kdpixisprites, "tileInd" + index, {
				Left: xx - 3,
				Top: yy - 3,
				Width: grid*3 + 8,
				Height: grid*3 + 8,
				Color: KDBaseWhite,
				LineWidth: 2,
				zIndex: 100,
				alpha: 0.5,
			});
		}

		yy += grid * 5;
	}

	DrawButtonKDEx("flextoggle", (_bdata) => {
		KDEditorTileFlex = KDEditorTileFlex ? "" : "y";
		if (KDEditorTileFlexStore[KDEditorTileIndexQuery] && !KDEditorTileFlex) {
			delete KDEditorTileFlexStore[KDEditorTileIndexQuery];
		} else if (!KDEditorTileFlexStore[KDEditorTileIndexQuery] && KDEditorTileFlex) {
			KDEditorTileFlexStore[KDEditorTileIndexQuery] = KDEditorTileFlex;
		}
		return true;
	}, true, 150 , 160, 140, 45, TextGet("KDTileEditor_Flex"), KDBaseWhite, KDEditorTileFlex ? (KinkyDungeonRootDirectory + "UI/CheckSmall.png") : undefined);

	DrawButtonKDEx("flexsupertoggle", (_bdata) => {
		KDEditorTileFlexSuper = KDEditorTileFlexSuper ? "" : "y";
		if (KDEditorTileFlexSuperStore[KDEditorTileIndexQuery] && !KDEditorTileFlexSuper) {
			delete KDEditorTileFlexSuperStore[KDEditorTileIndexQuery];
		} else if (!KDEditorTileFlexSuperStore[KDEditorTileIndexQuery] && KDEditorTileFlexSuper) {
			KDEditorTileFlexSuperStore[KDEditorTileIndexQuery] = KDEditorTileFlexSuper;
		}
		return true;
	}, true, 150 , 210, 140, 45, TextGet("KDTileEditor_OpenBorder"), KDBaseWhite, KDEditorTileFlexSuper ? (KinkyDungeonRootDirectory + "UI/CheckSmall.png") : undefined);

	DrawButtonKDEx("accessibilitytoggle", () => {
		KDTE_TestAccessibility = !KDTE_TestAccessibility;
		return true;
	}, true, 150, 260, 140, 45, TextGet("KDTileEditor_TestAccess"), KDBaseWhite, KDTE_TestAccessibility ? (KinkyDungeonRootDirectory + "UI/CheckSmall.png") : undefined);

	// For later
	let tileKeys = Object.keys(KDMapTilesListEditor);

	yy = 220;
	xx = 1790;
	grid = 40;
	let width = 200;
	let brushKeys = Object.keys(KDTilePalette);

	DrawButtonKDEx("tilebrushup", (_bdata) => {
		if (KDEditorTileBrushIndex == 0) KDEditorTileBrushIndex = brushKeys.length - 4;
		else KDEditorTileBrushIndex = Math.max(0, KDEditorTileBrushIndex - 14);
		return true;
	}, true, xx , yy, width, grid-5, '^', KDEditorTileBrushIndex > 0 ? KDBaseWhite : "#888888");
	KDTE_CullIndex(tileKeys, brushKeys);
	yy += grid;
	for (let i = 0; i < 670/grid; i++) {
		let index = i + Math.round(KDEditorTileBrushIndexVisual);
		if (index >= brushKeys.length) break;

		DrawButtonKDExScroll("brush" + i, (amount) => {

			KDEditorTileBrushIndex = Math.min(brushKeys.length - 4, KDEditorTileBrushIndex + 3*Math.round(amount/grid));
			KDEditorTileBrushIndex = Math.max(0, KDEditorTileBrushIndex);
		},
		(_bdata) => {
			KDEditorTileBrush = brushKeys[index];
			return true;
		}, true, xx , yy, width, grid-5, brushKeys[index], brushKeys[index] == KDEditorTileBrush ? KDBaseWhite : (brushKeys[index].startsWith('-') ? "#77ff77" : "#888888"));

		yy += grid;
	}
	DrawButtonKDEx("tilebrushdown", (_bdata) => {
		if (KDEditorTileBrushIndex >= brushKeys.length - 6) KDEditorTileBrushIndex = 0;
		else KDEditorTileBrushIndex = Math.min(brushKeys.length - 4, KDEditorTileBrushIndex + 14);
		return true;
	}, true, xx , yy, width, grid-5, 'v', KDEditorTileBrushIndex < brushKeys.length - 4 ? KDBaseWhite : "#888888");


	// Draw the second palette
	yy = 220;
	xx = 1590;
	grid = 40;

	DrawButtonKDEx("tilebrushup2", (_bdata) => {
		if (KDEditorTileBrushIndex2 == 0) KDEditorTileBrushIndex2 = brushKeys.length - 4;
		else KDEditorTileBrushIndex2 = Math.max(0, KDEditorTileBrushIndex2 - 8);
		return true;
	}, true, xx , yy, width, grid-5, '^', KDEditorTileBrushIndex2 > 0 ? KDBaseWhite : "#888888");
	KDTE_CullIndex(tileKeys, brushKeys);
	yy += grid;
	for (let i = 0; i < 420/grid; i++) {
		let index = i + Math.round(KDEditorTileBrushIndex2Visual);
		if (index >= brushKeys.length) break;

		DrawButtonKDExScroll("brush2_" + i, (amount) => {
			KDEditorTileBrushIndex2 = Math.min(brushKeys.length - 4, KDEditorTileBrushIndex2 + 2*Math.round(amount/grid));
			KDEditorTileBrushIndex2 = Math.max(0, KDEditorTileBrushIndex2);
		},
		(_bdata) => {
			KDEditorTileBrush = brushKeys[index];
			return true;
		}, true, xx , yy, width, grid-5, brushKeys[index], brushKeys[index] == KDEditorTileBrush ? KDBaseWhite : (brushKeys[index].startsWith('-') ? "#77ff77" : "#888888"));

		yy += grid;
	}
	DrawButtonKDEx("tilebrushdown2", (_bdata) => {
		if (KDEditorTileBrushIndex2 >= brushKeys.length - 6) KDEditorTileBrushIndex2 = 0;
		else KDEditorTileBrushIndex2 = Math.min(brushKeys.length - 4, KDEditorTileBrushIndex2 + 8);
		return true;
	}, true, xx , yy, width, grid-5, 'v', KDEditorTileBrushIndex2 < brushKeys.length - 4 ? KDBaseWhite : "#888888");



	yy = 160;
	xx = 300;
	grid = 45;
	width = 200;
	DrawTextFitKD(TextGet("KDTileEditor_TileList"), xx + width/2 , yy - 30, width, KDBaseWhite, undefined, 36);

	DrawButtonKDEx("tilenameup", (_bdata) => {
		if (KDEditorTileNameIndex == 0) KDEditorTileNameIndex = tileKeys.length - 4;
		else KDEditorTileNameIndex = Math.max(0, KDEditorTileNameIndex - 9);
		KDTELoadConfirm = false;
		return true;
	}, true, xx , yy, width, grid-5, '^', KDEditorTileNameIndex > 0 ? KDBaseWhite : "#888888");
	yy += grid;
	KDTE_CullIndex(tileKeys, brushKeys);
	for (let i = 0; i < 700/grid; i++) {
		let index = i + Math.round(KDEditorTileNameIndexVisual);
		if (index >= tileKeys.length) break;

		DrawButtonKDExScroll("tilename" + i, (amount) => {

			KDEditorTileNameIndex = Math.min(tileKeys.length - 4, KDEditorTileNameIndex + 5*Math.round(amount/grid));
			KDEditorTileNameIndex = Math.max(0, KDEditorTileNameIndex);
		},
		(_bdata) => {
			if (KDEditorCurrentMapTileName != tileKeys[index] || !KDTELoadConfirm) {
				KDEditorCurrentMapTileName = tileKeys[index];
				ElementValue("MapTileTitle", KDEditorCurrentMapTileName);
				KDTELoadConfirm = true;
                if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/ClickError.ogg");
			} else if (KDTELoadConfirm) {
				KDTE_LoadTile(KDEditorCurrentMapTileName);
				KDTELoadConfirm = false;
			}
			return true;
		}, true, xx , yy, width, grid-5, tileKeys[index], tileKeys[index] == KDEditorCurrentMapTileName ? KDBaseWhite : "#888888");
		if (KDTELoadConfirm && tileKeys[index] == KDEditorCurrentMapTileName) {
			DrawTextFitKD(TextGet("KDTileEditor_DoubleClickToLOAD"), xx + width * 1.65 , yy + grid/2, width, KDBaseWhite, undefined);
			DrawButtonKDEx("deletetilename" + i, (_bdata) => {
				delete KDMapTilesListEditor[KDEditorCurrentMapTileName];
				return true;
			}, true, xx - 160, yy, 150, grid-5, TextGet("KDTileEditor_Delete"), tileKeys[index] == KDEditorCurrentMapTileName ? KDBaseWhite : "#888888");
		}

		yy += grid;
	}
	DrawButtonKDEx("tilenamedown", (_bdata) => {
		if (KDEditorTileNameIndex >= tileKeys.length - 6) KDEditorTileNameIndex = 0;
		else KDEditorTileNameIndex = Math.min(tileKeys.length - 4, KDEditorTileNameIndex + 9);
		KDTELoadConfirm = false;
		return true;
	}, true, xx , yy, width, grid-5, 'v', KDEditorTileNameIndex < tileKeys.length - 4 ? KDBaseWhite : "#888888");

	DrawButtonKDEx("tilesave", (_bdata) => {
		KDTE_SaveTile(KDEditorCurrentMapTileName);
		return true;
	}, true, 900 , 150, 200, 60, TextGet("KDTileEditor_SaveTile"), KDBaseWhite);


	DrawButtonKDEx("maptileR", (_bdata) => {
		KinkyDungeonPlayerEntity.x = Math.max(0, Math.min(KDMapData.GridWidth - 1, KinkyDungeonPlayerEntity.x + 3));
		KDTELoadConfirm = false;
		return true;
	}, true, 1000 , 900, 50, 50, '>', KDBaseWhite);
	DrawButtonKDEx("maptileL", (_bdata) => {
		KinkyDungeonPlayerEntity.x = Math.max(0, Math.min(KDMapData.GridWidth - 1, KinkyDungeonPlayerEntity.x - 3));
		KDTELoadConfirm = false;
		return true;
	}, true, 900 , 900, 50, 50, '<', KDBaseWhite);
	DrawButtonKDEx("maptileD", (_bdata) => {
		KinkyDungeonPlayerEntity.y = Math.max(0, Math.min(KDMapData.GridHeight - 1, KinkyDungeonPlayerEntity.y + 3));
		KDTELoadConfirm = false;
		return true;
	}, true, 950 , 950, 50, 50, 'v', KDBaseWhite);
	DrawButtonKDEx("maptileU", (_bdata) => {
		KinkyDungeonPlayerEntity.y = Math.max(0, Math.min(KDMapData.GridHeight - 1, KinkyDungeonPlayerEntity.y - 3));
		KDTELoadConfirm = false;
		return true;
	}, true, 950 , 850, 50, 50, '^', KDBaseWhite);

	KDTE_CullIndex(tileKeys, brushKeys);

	DrawButtonKDEx("TileEditorBack", () => {
		KinkyDungeonState = "Menu";
		KinkyDungeonSeeAll = false;
		KDTE_CloseUI();
		return true;
	}, true, 10, 10, 350, 64, TextGet("KDTileEditor_BackToMenu"), KDBaseWhite, "");
	DrawButtonKDEx("TileEditorNew", () => {
		let x = parseInt(ElementValue("MapTileX"));
		let y = parseInt(ElementValue("MapTileY"));
		if (x && y && x > 0 && y > 0 && x <= KDTE_MAXDIM && y <= KDTE_MAXDIM)
			KDTE_Create(x, y, undefined, false, false);
		return true;
	}, true, 1500, 130, 110, 64, TextGet("KDTileEditor_NewOpen"), KDBaseWhite, "");
	DrawButtonKDEx("TileEditorNewFloor", () => {
		let x = parseInt(ElementValue("MapTileX"));
		let y = parseInt(ElementValue("MapTileY"));
		if (x && y && x > 0 && y > 0 && x <= KDTE_MAXDIM && y <= KDTE_MAXDIM)
			KDTE_Create(x, y, undefined, false, true);
		return true;
	}, true, 1620, 130, 110, 64, TextGet("KDTileEditor_NewEmpty"), KDBaseWhite, "");
	DrawButtonKDEx("TileEditorNewClosed", () => {
		let x = parseInt(ElementValue("MapTileX"));
		let y = parseInt(ElementValue("MapTileY"));
		if (x && y && x > 0 && y > 0 && x <= KDTE_MAXDIM && y <= KDTE_MAXDIM)
			KDTE_Create(x, y, undefined, true);
		return true;
	}, true, 1740, 130, 110, 64, TextGet("KDTileEditor_NewClosed"), KDBaseWhite, "");
	DrawButtonKDEx("TileEditorNewHollow", () => {
		let x = parseInt(ElementValue("MapTileX"));
		let y = parseInt(ElementValue("MapTileY"));
		if (x && y && x > 0 && y > 0 && x <= KDTE_MAXDIM && y <= KDTE_MAXDIM)
			KDTE_Create(x, y, undefined, true, true);
		return true;
	}, true, 1860, 130, 110, 64, TextGet("KDTileEditor_NewClosedPlusEmpty"), KDBaseWhite, "");

	DrawButtonKDEx("TileTest", () => {
		KDTE_CloseUI();
		KDTileToTest = KDTE_ExportTile();
		KDTileTestReturnTile = JSON.parse(JSON.stringify(KDTileToTest));
		KinkyDungeonStartNewGame();
		KDGameData.TestState = "TileEditor"
		return true;
	}, true, 1910, 10, 80, 40, TextGet("KDTileEditor_TestTile"), KDBaseWhite, "");

	if (!KDClipboardDisabled) {
		DrawButtonKDEx("CopyClip", () => {
			var text = JSON.stringify(KDMapTilesListEditor, null, 4);
			navigator.clipboard.writeText(text).then(function() {
				console.log('Async: Copying to clipboard was successful!');
				console.log(KDMapTilesListEditor);
			}, function(err) {
				console.error('Async: Could not copy text: ', err);
			});
			return true;
		}, true, 1450, 900, 275, 45, TextGet("KDTileEditor_CopyDatabaseToClipboard"), KDBaseWhite, "");

		DrawButtonKDEx("MergeClip", () => {
			let success = false;
			navigator.clipboard.readText()
				.then(text => {
					if (JSON.parse(text)) {
						console.log(JSON.parse(text));
						console.log("Parse successful!!!");
						for (let t of Object.values(JSON.parse(text))) {
							/*  FIXME: workaround type clash  */
							const tile: any = t;
							if (tile && tile.name) {
								if (!KDMapTilesListEditor[tile.name]) {
									KDMapTilesListEditor[tile.name] = tile;
									console.log(`${tile.name} added successfully`);
									success = true;
								} else {
									console.log(`${tile.name} already present`);
								}
							}
						}
						if (success) {
							localStorage.setItem("KDMapTilesListEditor", JSON.stringify(KDMapTilesListEditor));
							console.log("Saved new tiles to browser local storage.");
						}
					}
				})
				.catch(err => {
					console.error('Failed to read clipboard contents: ', err);
				});



			return true;
		}, true, 1450, 850, 275, 45, TextGet("KDTileEditor_MergeFromClipboard"), KDBaseWhite, "");

	} else {
		let Copy = KDTextField("copyarrayToCB", 1450, 900, 275, 45, undefined, undefined, "", 12);
		if (document.activeElement == Copy.Element) {
			if (KDLastActiveElement != Copy.Element) {
				//populate
				var text = JSON.stringify(KDMapTilesListEditor);
				Copy.Element.value = text;
			}
		} else {
			Copy.Element.value = TextGet("KDTileEditor_GetDatabase");
		}
		
		let MergeClip = KDTextField("MergeClip", 1450, 850, 275, 45, undefined, undefined, "", 12);
		if (MergeClip.Created) {
			MergeClip.Element.value = TextGet("KDTileEditor_PasteHereToMergeDatabase");
			MergeClip.Element.oninput = () => {
				let text = MergeClip.Element.value;
				try {
					if (JSON.parse(text)) {
						let success = false;
						console.log(JSON.parse(text));
						console.log("Parse successful!!!");
						for (let t of Object.values(JSON.parse(text))) {
							/*  FIXME: workaround type clash  */
							const tile: any = t;
							if (tile && tile.name) {
								if (!KDMapTilesListEditor[tile.name]) {
									KDMapTilesListEditor[tile.name] = tile;
									console.log(`${tile.name} added successfully`);
									success = true;
								} else {
									console.log(`${tile.name} already present`);
								}
							}
						}
						if (success) {
							localStorage.setItem("KDMapTilesListEditor", JSON.stringify(KDMapTilesListEditor));
							console.log("Saved new tiles to browser local storage.");
							MergeClip.Element.value = TextGet("KDTileEditor_Success");
						} else 
							MergeClip.Element.value = TextGet("KDTileEditor_NothingNewToAdd");
					}
				} catch (e) {
					console.log(e);
					MergeClip.Element.value = "Error";
				}
				
			}
		}
	}

	DrawButtonKDEx("DeleteEditorTiles", () => {
		if (KDTE_confirmreset) {
			KDTE_confirmreset = false;
			KDMapTilesListEditor = JSON.parse(JSON.stringify(KDMapTilesList));
		} else {
			KDTE_confirmreset = true;
            if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/ClickError.ogg");
		}


		return true;
	}, true, 1450, 800, 275, 40, TextGet("KDTileEditor_ResetTileDatabase"), KDBaseWhite, "");
	if (KDTE_confirmreset) {
		DrawTextFitKD(TextGet("KDTileEditor_ResetWarning"), 1400, 470, 1000, "#e7cf1a", KDBaseRed);
	}



	if (!KDClipboardDisabled)
		DrawButtonKDEx("PasteTileFromCB", () => {
			let success = false;
			navigator.clipboard.readText()
				.then(text => {
					let tile = JSON.parse(text);
					if (tile && tile.name) {
						console.log(JSON.parse(text));
						console.log("Parse successful!!!");
						KDTE_LoadTile(tile.name, tile);

						if (success) {
							localStorage.setItem("KDMapTilesListEditor", JSON.stringify(KDMapTilesListEditor));
							console.log("Saved new tiles to browser local storage.");
						}
					}
				})
				.catch(err => {
					console.error('Failed to read clipboard contents: ', err);
				});
			return true;
		}, true, 1250, 950, 175, 45, TextGet("KDTileEditor_LoadTileFromClipboard"), KDBaseWhite, "");

	if (!KDClipboardDisabled)
		DrawButtonKDEx("MakeTileCB", () => {
			var text = JSON.stringify(KDTE_ExportTile());
			navigator.clipboard.writeText(text).then(function() {
				console.log('Async: Copying to clipboard was successful!');
			}, function(err) {
				console.error('Async: Could not copy text: ', err);
			});
			return true;
		}, true, 1250, 900, 175, 45, TextGet("KDTileEditor_CopyTileToClipboard"), KDBaseWhite, "");

	DrawButtonKDEx("CommitTiles", () => {
		if (KDTE_confirmcommit) {
			KDTE_confirmcommit = false;
			KDMapTilesList = JSON.parse(JSON.stringify(KDMapTilesListEditor));
		} else {
			KDTE_confirmcommit = true;
            if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/ClickError.ogg");
		}
		return true;
	}, true, 1450, 950, 275, 45, TextGet("KDTileEditor_CommitEditorTiles"), KDBaseWhite, "");
	if (KDTE_confirmcommit) {
		DrawTextFitKD(TextGet("KDTileEditor_CommitWarning"), 1400, 470, 1000, KDBaseWhite, "#ff00aa");
	}

	KDEditorTileIndexQuery = indexX
		+ ","
		+ indexY;

	// Enforce entrance/exits
	for (let sim_x = 0; sim_x < KDMapData.GridWidth-1; sim_x += KDTE_Scale) {
		for (let sim_y = 0; sim_y < KDMapData.GridHeight-1; sim_y += KDTE_Scale) {
			let indexXX = (Math.floor(Math.max(0, Math.min(KDMapData.GridWidth-1, sim_x)) / KDTE_Scale));
			let indexYY = (Math.floor(Math.max(0, Math.min(KDMapData.GridHeight-1,sim_y)) / KDTE_Scale));
			let patt = KDGetTileIndexImg(KDEditorTileIndexStore[(indexXX + 1) + "," + (indexYY + 1)]);
			if (patt) {
				if (patt.u && indexYY == 0) KDTE_Clear(indexXX*KDTE_Scale + Math.floor(KDTE_Scale/2), indexYY*KDTE_Scale);
				if (patt.d && indexYY == Math.floor((KDMapData.GridHeight-1)/KDTE_Scale)) KDTE_Clear(indexXX*KDTE_Scale + Math.floor(KDTE_Scale/2), indexYY*KDTE_Scale + KDTE_Scale - 1);
				if (patt.l && indexXX == 0) KDTE_Clear(indexXX*KDTE_Scale, indexYY*KDTE_Scale + Math.floor(KDTE_Scale/2));
				if (patt.r && indexXX == Math.floor((KDMapData.GridWidth-1)/KDTE_Scale)) KDTE_Clear(indexXX*KDTE_Scale + KDTE_Scale - 1, indexYY*KDTE_Scale + Math.floor(KDTE_Scale/2));
			}
		}
	}

	if (mouseDown && !CommonIsMobile) {
		if (!KDTE_lastMouse) KDTE_lastMouse = CommonTime();
		if (CommonTime() > KDTE_lastMouse + KDTEHoldDelay)
			KDHandleTileEditor(true);
	} else KDTE_lastMouse = 0;

	KDTE_CustomUI();
}

let customfieldsElements = [];

function KDTE_CustomUI() {

	let brush = KDTilePalette[KDEditorTileBrush];
	let names = [];
	if (brush?.customfields) {
		names.push(...Object.keys(brush.customfields));
	}

	for (let element of customfieldsElements) {
		if (!names.includes(element)) {
			ElementRemove("KDTECustomField" + element);
			customfieldsElements.splice(customfieldsElements.indexOf(element), 1);
		}
	}
	let YY = 990 - names.length * 55;
	let XX = 650;
	for (let name of names) {
		YY += 55;
		if (!customfieldsElements.includes(name)) {
			ElementCreateTextArea("KDTECustomField" + name);
			document.getElementById("KDTECustomField" + name).setAttribute("placeholder", name);
			customfieldsElements.push(name);
		}
		ElementPosition("KDTECustomField" + name, XX, YY, 300, 45);
	}
}

let KDTE_lastMouse = 0;
let KDTEHoldDelay = 200;

let KDTEmode = 0;

let KDTE_Scale = 7;
let KDTE_MAXDIM = 20;

let KDTELoadConfirm = false;

function KDTE_Clear(x: number, y: number, force: boolean = false) {
	if (force || !KDIsSmartMovable(x, y)) {
		KinkyDungeonMapSetForce(x, y, '0');
		KinkyDungeonTilesDelete(x + "," + y);
		delete KDMapData.TilesSkin[x + "," + y];
		for (let jail of KDMapData.JailPoints) {
			if (jail.x == x && jail.y == y)
				KDMapData.JailPoints.splice(KDMapData.JailPoints.indexOf(jail), 1);
		}
		if (KDMapData.Labels)
			for (let k of Object.values(KDMapData.Labels)) {
				for (let l of k)
					if (l.x == x && l.y == y)
						k.splice(k.indexOf(l), 1);
			}
		//KDMapData.EffectTiles.delete(x + "," + y);
	}
}

let KDTE_Brush: Record<string, (brush: any, curr: string, noSwap: boolean) => void> = {
	"clear": (_brush, _curr, _noSwap) => {
		KDTE_Clear(KinkyDungeonTargetX, KinkyDungeonTargetY, true);
		for (let p of KinkyDungeonPOI) {
			if (p.x == KinkyDungeonTargetX && p.y == KinkyDungeonTargetY) {
				KinkyDungeonPOI.splice(KinkyDungeonPOI.indexOf(p), 1);
				break;
			}
		}
		for (let p of KDMapData.JailPoints) {
			if (p.x == KinkyDungeonTargetX && p.y == KinkyDungeonTargetY) {
				KDMapData.JailPoints.splice(KDMapData.JailPoints.indexOf(p), 1);
				break;
			}
		}
		
		delete KDMapData.EffectTiles[KinkyDungeonTargetX + "," + KinkyDungeonTargetY];
	},
	"tile": (brush, curr, noSwap) => {
		let OL = KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY) ? KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY).OL : undefined;
		let Jail = KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY) ? KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY).Jail : undefined;
		let tile = (curr == brush.tile && !noSwap) ? '0' : brush.tile;
		if (tile == '0') {
			if (!noSwap) {
				KDTE_Clear(KinkyDungeonTargetX, KinkyDungeonTargetY, true);
				if (OL || Jail)
					KinkyDungeonTilesSet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY, {OL: OL, Jail: Jail});
			}
		} else if (curr != tile) {
			KinkyDungeonMapSetForce(KinkyDungeonTargetX, KinkyDungeonTargetY, tile);

			if (brush.jail) {
				KDMapData.JailPoints.push({x: KinkyDungeonTargetX, y: KinkyDungeonTargetY, type: brush.jail.type, radius: brush.jail.radius});
			}
			if (brush.special) {
				KinkyDungeonTilesSet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY, Object.assign({}, brush.special));
				if (OL)
					KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY).OL = true;
				if (Jail)
					KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY).Jail = true;
				if (brush.customfields) {
					for (let field of Object.entries(brush.customfields)) {
						if (KDTE_GetField(field))
							KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY)[field[0]] = KDTE_GetField(field);
					}
				}
			} else {
				if (OL)
					KinkyDungeonTilesSet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY, {OL: true});
				else
					KinkyDungeonTilesDelete(KinkyDungeonTargetX + "," + KinkyDungeonTargetY);
			}
		}
	},
	'offlimits': (_brush, _curr, noSwap) => {
		if (KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY)) {
			if (KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY).OL) {
				if (!noSwap)
					KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY).OL = false;
			} else
				KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY).OL = true;
		} else {
			KinkyDungeonTilesSet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY, {OL: true});
		}
	},
	'NW': (_brush, _curr, noSwap) => {
		if (KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY)) {
			if (KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY).NW) {
				if (!noSwap)
					KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY).NW = false;
			} else
				KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY).NW = true;
		} else {
			KinkyDungeonTilesSet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY, {NW: true});
		}
	},
	'MazeBlock': (_brush, _curr, noSwap) => {
		if (KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY)) {
			if (KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY).MazeBlock) {
				if (!noSwap)
					KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY).MazeBlock = false;
			} else
				KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY).MazeBlock = true;
		} else {
			KinkyDungeonTilesSet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY, {MazeBlock: true});
		}
	},
	'Label': (brush, _curr, _noSwap) => {
		if (!KDMapData.Labels) KDMapData.Labels = {};

		let label: KDLabel = {
			name: "null",
			type: "null",
			assigned: -1,
			x: KinkyDungeonTargetX,
			y: KinkyDungeonTargetY,
		};

		if (brush.customfields) {
			for (let field of Object.entries(brush.customfields)) {
				if (KDTE_GetField(field) != undefined)
					label[field[0]] = KDTE_GetField(field);
			}
		}

		if (!KDMapData.Labels[label.type]) KDMapData.Labels[label.type] = [];

		if (KDMapData.Labels[label.type].filter((ll) => {return ll.x == label.x && ll.y == label.y;}).length == 0) {
			// Set
			KDMapData.Labels[label.type].push(label);
		} else {
			// Remove
			KDMapData.Labels[label.type] = KDMapData.Labels[label.type].filter((ll) => {return ll.x != label.x || ll.y != label.y;});
		}

	},
	'MazeSeed': (brush, _curr, noSwap) => {
		if (KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY)) {
			if (KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY).MazeSeed) {
				if (!noSwap)
					delete KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY).MazeSeed;
			} else
				KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY).MazeSeed = {newest: 0.25, oldest: 0.25};
		} else {
			KinkyDungeonTilesSet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY, {MazeSeed: {newest: 0.25, oldest: 0.25}});
		}

		if (brush.customfields && KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY)?.MazeSeed) {
			for (let field of Object.entries(brush.customfields)) {
				if (KDTE_GetField(field) != undefined)
					KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY).MazeSeed[field[0]] = KDTE_GetField(field);
			}
		}
	},
	'jail': (_brush, _curr, noSwap) => {
		if (KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY)) {
			if (KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY).Jail) {
				if (!noSwap)
					KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY).Jail = false;
			} else
				KinkyDungeonTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY).Jail = true;
		} else {
			KinkyDungeonTilesSet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY, {Jail: true});
		}
	},
	'Keyring': (_brush, _curr, noSwap) => {
		let keyringLength = KDGameData.KeyringLocations.length;
		let filtered = KDGameData.KeyringLocations.filter((e) => {return e.x != KinkyDungeonTargetX || e.y != KinkyDungeonTargetY;});
		if (filtered.length != keyringLength) {
			if (!noSwap)
				KDGameData.KeyringLocations = filtered;
		} else {
			KDGameData.KeyringLocations.push({x: KinkyDungeonTargetX, y: KinkyDungeonTargetY});
		}
	},
	"effect": (brush, curr, noSwap) => {
		if ((brush.wall && KinkyDungeonWallTiles.includes(curr))
			|| (brush.floor && KinkyDungeonGroundTiles.includes(curr))
			|| (!brush.floor && !brush.wall)) {
			if (KinkyDungeonEffectTilesGet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY)) {
				if (!noSwap)
					delete KDMapData.EffectTiles[KinkyDungeonTargetX + "," + KinkyDungeonTargetY];
			} else {
				// Has to have unlimited duration
				KDCreateEffectTile(KinkyDungeonTargetX, KinkyDungeonTargetY, {name: brush.effectTile, duration: 9999, infinite: true}, 0);
			}
		}
	},
	"POI": (_brush, _curr, noSwap) => {
		let deleted = false;
		for (let p of KinkyDungeonPOI) {
			if (p.x == KinkyDungeonTargetX && p.y == KinkyDungeonTargetY) {
				if (!noSwap) {
					if (!p.requireTags.includes("endpoint")) {
						let chanceCycle = [1.0, 0.75, 0.5, 0.25, 0.15, 0.1, 0.05, 0.01];
						let chanceIndex = chanceCycle.indexOf(p.chance || 1.0);
						chanceIndex += 1;
						if (chanceIndex >= chanceCycle.length) {
							p.requireTags.push("endpoint");
							p.chance = 1.0;
						} else {
							p.chance = chanceCycle[chanceIndex];
						}
					} else {
						KinkyDungeonPOI.splice(KinkyDungeonPOI.indexOf(p), 1);
					}
				}
				deleted = true;
				break;
			}
		}
		if (!deleted) {
			let tags = [];
			let favor = [];
			//let indexXX = (Math.floor(Math.max(0, Math.min(KDMapData.GridWidth-1, KinkyDungeonTargetX)) / KDTE_Scale));
			//let indexYY = (Math.floor(Math.max(0, Math.min(KDMapData.GridHeight-1,KinkyDungeonTargetY)) / KDTE_Scale));
			//let pat = KDEditorTileIndexStore[(indexXX + 1) + "," + (indexYY + 1)];
			//if (pat) {
			// if (pat.length == 1) tags.push("endpoint");
			//}
			if (ElementValue("MapTileCategory"))
				favor.push(ElementValue("MapTileCategory"));
			KinkyDungeonPOI.push({x: KinkyDungeonTargetX, y: KinkyDungeonTargetY, requireTags: tags, favor: favor, used: false});
		}
	}
};

let KDTE_Inaccessible = false;
let KDTE_TestAccessibility = true;

let KDTE_confirmreset = false;
let KDTE_confirmcommit = false;

function KDIsFocusable(element) {
	return element && 
		(element.type == "text"
			|| element.type == "textarea"
			|| KDFocusableTextFields.includes(element.id)
		);
}

function KDHandleTileEditor(noSwap?: boolean): void {

	if (KDIsFocusable(document.activeElement)) return;
	if (!noSwap && KDTE_lastMouse && CommonTime() > KDTE_lastMouse + KDTEHoldDelay) return;

	KDTE_confirmreset = false;
	KDTE_confirmcommit = false;

	if (KDTE_State) return;


	KDTESetIndexToTile(KDEditorCurrentMapTileName);

	KinkyDungeonTargetX = Math.round((MouseX - KinkyDungeonGridSizeDisplay/2 - canvasOffsetX)/KinkyDungeonGridSizeDisplay) + KinkyDungeonCamX;
	KinkyDungeonTargetY = Math.round((MouseY - KinkyDungeonGridSizeDisplay/2 - canvasOffsetY)/KinkyDungeonGridSizeDisplay) + KinkyDungeonCamY;

	if (KinkyDungeonTargetX >= 0 && KinkyDungeonTargetX < KDMapData.GridWidth
		&& KinkyDungeonTargetY >= 0 && KinkyDungeonTargetY < KDMapData.GridHeight) {
		KDTELoadConfirm = false;
		let curr = KinkyDungeonMapGet(KinkyDungeonTargetX, KinkyDungeonTargetY);

		let brush = KDTilePalette[KDEditorTileBrush];
		if (KDTE_Brush[brush.type]) {
			KDTE_Brush[brush.type](brush, curr, noSwap);
		}
		if (ElementValue("MapTileSkin")) {
			KinkyDungeonSkinSet(KinkyDungeonTargetX + "," + KinkyDungeonTargetY, {force: true, skin: ElementValue("MapTileSkin")});
		} else {
			KinkyDungeonSkinDelete(KinkyDungeonTargetX + "," + KinkyDungeonTargetY);
		}

		if (!noSwap) {
			KDVisionUpdate = 1;
			KinkyDungeonMakeBrightnessMap(KDMapData.GridWidth, KDMapData.GridHeight, KDMapData.MapBrightness, [], KDVisionUpdate);
			KinkyDungeonMakeVisionMap(KDMapData.GridWidth, KDMapData.GridHeight, [], [], KDVisionUpdate, KDMapData.MapBrightness);
			KDVisionUpdate = 0;
		}
	}
	if (KDEditorTileIndexHover) {
		KDEditorTileIndexStore[KDEditorTileIndexQuery] = KDEditorTileIndexHover;
	}

	if (!noSwap) {
		let inaccess = KDTE_TestAccessibility ? KDTEGetInaccessible() : [];
		if (inaccess.length > 0) KDTE_Inaccessible = true;
		else KDTE_Inaccessible = false;
	}

}

function KDTE_UpdateUI(Load: boolean): void {
	let tagCount = 17;
	if (Load) {
		ElementCreateTextArea("MapTileTitle");
		ElementValue("MapTileTitle", KDEditorCurrentMapTileName);
		ElementCreateTextArea("MapTileTileset");
		ElementValue("MapTileTileset", ElementValue("MapTileTileset") ? ElementValue("MapTileTileset") : KinkyDungeonMapIndex.grv);
		ElementCreateTextArea("MapTileCategory");
		ElementValue("MapTileCategory", "urban");
		ElementCreateTextArea("MapTileWeight");
		ElementValue("MapTileWeight", "10");


		ElementCreateTextArea("MapTileX");
		ElementValue("MapTileX", "1");
		ElementCreateTextArea("MapTileY");
		ElementValue("MapTileY", "1");

		ElementCreateTextArea("MapTags");
		ElementCreateTextArea("MapRequireTags");
		ElementCreateTextArea("MapForbidTags");

		for (let i = 0; i < tagCount; i++) {
			ElementCreateTextArea("MapCountTag" + i);
			ElementCreateTextArea("MapCountTagMult" + i);
			ElementCreateTextArea("MapCountTagBonus" + i);
			ElementCreateTextArea("MapCountTagMax" + i);
			ElementCreateTextArea("MapCountTagNot" + i);
			ElementValue("MapCountTagMax" + i, "-1");
			ElementValue("MapCountTagBonus" + i, "0");
			ElementValue("MapCountTagMult" + i, "1");
			ElementValue("MapCountTagNot" + i, "");
		}

	}

	if (KDTE_State == "Tags") {
		DrawTextFitKD(TextGet("KDTileEditor_TileTags"), 300, 50, 500, KDBaseWhite);
		ElementPosition("MapTags", 300, 200, 500, 200);

		DrawTextFitKD(TextGet("KDTileEditor_RequireTags"), 300, 350, 500, KDBaseWhite);
		ElementPosition("MapRequireTags", 300, 500, 500, 200);

		DrawTextFitKD(TextGet("KDTileEditor_ForbidTags"), 300, 650, 500, KDBaseWhite);
		ElementPosition("MapForbidTags", 300, 800, 500, 200);

		for (let i = 0; i < tagCount; i++) {
			DrawTextFitKD(TextGet("KDTileEditor_ExistingTag"), 1450, 150, 400, KDBaseWhite);
			DrawTextFitKD(TextGet("KDTileEditor_Mult"), 1720, 150, 400, KDBaseWhite);
			DrawTextFitKD(TextGet("KDTileEditor_Bonus"), 1820, 150, 400, KDBaseWhite);
			DrawTextFitKD(TextGet("KDTileEditor_Max"), 1920, 150, 400, KDBaseWhite);
			ElementPosition("MapCountTag" + i, 1450, 200 + 50 * i, 200, 40);
			ElementPosition("MapCountTagMult" + i, 1680, 200 + 50 * i, 150, 40);
			ElementPosition("MapCountTagBonus" + i, 1820, 200 + 50 * i, 110, 40);
			ElementPosition("MapCountTagMax" + i, 1920, 200 + 50 * i, 110, 40);

			DrawTextFitKD(TextGet("KDTileEditor_NOT"), 1250, 150, 400, KDBaseWhite);
			ElementPosition("MapCountTagNot" + i, 1250, 200 + 50 * i, 110, 40);
		}
	} else {
		ElementPosition("MapTags", 300, -1000, 500, 200);
		ElementPosition("MapRequireTags", 300, -1000, 500, 200);
		ElementPosition("MapForbidTags", 300, -1000, 500, 200);

		for (let i = 0; i < tagCount; i++) {
			ElementPosition("MapCountTag" + i, 1700, -1000, 200, 40);
			ElementPosition("MapCountTagMult" + i, 1900, -1000, 90, 40);
			ElementPosition("MapCountTagBonus" + i, 1900, -1000, 90, 40);
			ElementPosition("MapCountTagMax" + i, 1900, -1000, 90, 40);
			ElementPosition("MapCountTagNot" + i, 1900, -1000, 90, 40);
		}
	}

	DrawTextFitKD("X", 1700, 25, 100, KDBaseWhite);
	ElementPosition("MapTileX", 1800, 25, 150);
	DrawTextFitKD("Y", 1700, 75, 100, KDBaseWhite);
	ElementPosition("MapTileY", 1800, 75, 150);


	DrawTextFitKD(TextGet("KDTileEditor_NameOfTile"), 1000, 25, 200, KDBaseWhite);
	ElementPosition("MapTileTitle", 1000, 70, 400);
	let propTile = ElementValue("MapTileTitle");
	KDEditorCurrentMapTileName = propTile;

	DrawTextFitKD(TextGet("KDTileEditor_Tileset"), 1000 - 400, 25, 200, KDBaseWhite);
	ElementPosition("MapTileTileset", 1000 - 400, 70, 200);

	DrawTextFitKD(TextGet("KDTileEditor_Skin"), 1000 - 400, 120, 200, KDBaseWhite);
	KDTextField("MapTileSkin", 1000 - 400 - 100, 150, 200, 60,);

	let propTileset = ElementValue("MapTileTileset");
	if (KinkyDungeonMapParams[propTileset]) {
		KinkyDungeonMapIndex.grv = propTileset;
	}

	DrawTextFitKD(TextGet("KDTileEditor_Category"), 1000 + 350, 25, 200, KDBaseWhite);
	ElementPosition("MapTileCategory", 1000 + 350, 70, 200);

	DrawTextFitKD(TextGet("KDTileEditor_Weight"), 1000 + 550, 25, 200, KDBaseWhite);
	ElementPosition("MapTileWeight", 1000 + 550, 70, 200);

	if (KDTE_Inaccessible)
		DrawTextFitKD(TextGet("KDTileEditor_InaccessibleWarning"), 1000, 800, 1000, KDBaseRed);
}

function KDTESetIndexToTile(propTile: string): void {
	if (KDMapTilesListEditor[propTile]) {
		let tileKeys = Object.keys(KDMapTilesListEditor);
		let brushKeys = Object.keys(KDTilePalette);
		KDEditorTileNameIndex = tileKeys.indexOf(propTile) - 9;
		KDTE_CullIndex(tileKeys, brushKeys);
	}
}

function KDTE_CullIndex(tileKeys: string[], brushKeys: string[]): void {
	KDEditorTileNameIndex = Math.max(0, Math.min(tileKeys.length - 6, KDEditorTileNameIndex));
	KDEditorTileBrushIndex = Math.max(0, Math.min(brushKeys.length - 6, KDEditorTileBrushIndex));
	KDEditorTileBrushIndex2 = Math.max(0, Math.min(brushKeys.length - 6, KDEditorTileBrushIndex2));
}

function KDTE_CloseUI() {
	ElementRemove("MapTileTitle");
	ElementRemove("MapTileTileset");
	ElementRemove("MapTileCategory");
	ElementRemove("MapTileWeight");

	ElementRemove("MapTileX");
	ElementRemove("MapTileY");
	for (let element of customfieldsElements) {
		ElementRemove("KDTECustomField" + element);
		customfieldsElements.splice(customfieldsElements.indexOf(element), 1);
	}
}


/**
 * @param w
 * @param h
 * @param [chkpoint]
 * @param [closed] - The edges will be closed index
 * @param [empty] - All floor
 *  */
function KDTE_Create(w: number, h: number, chkpoint: string = 'grv', closed: boolean = false, empty: boolean = false): void {
	MiniGameKinkyDungeonCheckpoint = 'grv';
	KinkyDungeonMapIndex = {
		'grv' : chkpoint,
	};


	KinkyDungeonSeeAll = true;


	KDMapData.Labels = {};
	KDMapData.Grid = "";
	KDMapData.GridWidth = KDTE_Scale * w;
	KDMapData.GridHeight = KDTE_Scale * h;
	for (let y = 0; y < KDMapData.GridHeight; y++) {
		for (let x = 0; x < KDMapData.GridWidth; x++) {
			KDMapData.Grid = KDMapData.Grid + (empty ? "0" : "1");
		}
		KDMapData.Grid = KDMapData.Grid + "\n";
	}
	KDGenerateBaseTraffic(KDMapData.GridWidth, KDMapData.GridHeight);
	KDCommanderChokes = {};
	KDMapData.Tiles = {};
	KDMapData.EffectTiles = {};
	KDMapData.TilesSkin = {};
	KDMapData.Entities = [];
	KDCommanderRoles = new Map();
	KDMapData.TilesMemory = {};
	
	KDMapData.JailPoints = [];

	KinkyDungeonPOI = [];
	KDGameData.KeyringLocations = [];

	KDEditorTileIndexStore = {};
	for (let ww = 1; ww <= w; ww++) {
		for (let hh = 1; hh <= h; hh++) {
			// Closed maps dont have to worry about edge indices
			if (closed) {
				let index = 'udlr';
				if (ww == 1) {
					index = index.replace("l", "");
				}
				if (hh == 1) {
					index = index.replace("u", "");
				}
				if (ww == w) {
					index = index.replace("r", "");
				}
				if (hh == h) {
					index = index.replace("d", "");
				}
				KDEditorTileIndexStore[ww + "," + hh] = index;
			} else {
				KDEditorTileIndexStore[ww + "," + hh] = 'udlr';
			}

		}
	}

	KDEditorTileFlexStore = {};
	KDEditorTileFlexSuperStore = {};

	KinkyDungeonPlayerEntity = {
		x: Math.floor(KDMapData.GridWidth/2),
		y: Math.floor(KDMapData.GridHeight/2),
		player: true,
	};

	KDInitCanvas();
	KDVisionUpdate = 1;
	KinkyDungeonResetFog();
	KDClearLightmaps();
	KinkyDungeonMakeBrightnessMap(KDMapData.GridWidth, KDMapData.GridHeight, KDMapData.MapBrightness, [], KDVisionUpdate);
	KinkyDungeonMakeVisionMap(KDMapData.GridWidth, KDMapData.GridHeight, [], [], KDVisionUpdate, KDMapData.MapBrightness);
	KDVisionUpdate = 0;
	KDTE_UpdateUI(true);
}

function KDTE_LoadTile(name: any, loadedTile?: KDMapTile) {
	let nt: KDMapTile = loadedTile || KDMapTilesListEditor[name];
	KDTE_Create(nt.w, nt.h);
	KDEditorTileIndexStore = nt.index;
	KDEditorTileFlexStore = nt.flexEdge || {};
	KDEditorTileFlexSuperStore = nt.flexEdgeSuper || {};
	if (nt.category)
		ElementValue("MapTileCategory", nt.category);
	if (nt.weight != undefined)
		ElementValue("MapTileWeight", "" + nt.weight);
	KDMapData.Grid = nt.grid;
	KDGenerateBaseTraffic(KDMapData.GridWidth, KDMapData.GridHeight);
	KDCommanderChokes = {};
	KinkyDungeonPOI = [];
	for (let p of nt.POI) {
		KinkyDungeonPOI.push(Object.assign({}, p));
	}
	
	KDGameData.KeyringLocations = [];
	if (nt.Keyring) {
		for (let k of nt.Keyring) {
			KDGameData.KeyringLocations.push({x:k.x, y:k.y});
		}
	}
	if (nt.Labels)
		KDMapData.Labels = JSON.parse(JSON.stringify(nt.Labels));
	KDMapData.Tiles = KDObjFromMapArray(nt.Tiles);
	KDMapData.TilesSkin = KDObjFromMapArray(nt.Skin);
	KDMapData.JailPoints = [];
	let alreadyJail = {};
	let newJail = [];
	for (let j of nt.Jail.reverse()) {
		let jp : any = {};
		if (KDIsInBounds(j.x, j.y, 0) && !alreadyJail[j.x + "," + j.y] && (!!KinkyDungeonTilesGet(j.x + "," + j.y)?.Furniture || KinkyDungeonMapGet(j.x,j.y) == 'a')) {
			alreadyJail[j.x + "," + j.y] = true;
		} else continue;
		KDMapData.JailPoints.push(Object.assign(jp, j));
		if (KDMapData.Labels["Storage"]) {
			for (let label of KDMapData.Labels["Storage"]) {
				if (label.x == jp.x && label.y == jp.y && label.type == "Storage") jp.type = "storage";
			}
		}
		if (KDMapData.Labels["Display"]) {
			for (let label of KDMapData.Labels["Display"]) {
				if (label.x == jp.x && label.y == jp.y && label.type == "Display") jp.type = "display";
			}
		}
		if (KDMapData.Labels["Patrol"]) {
			for (let label of KDMapData.Labels["Patrol"]) {
				if (label.type == "Patrol")
					KDMapData.PatrolPoints.push({x: label.x, y: label.y});
			}
		}
		if (KDMapData.Labels["Guard"]) {
			for (let label of KDMapData.Labels["Guard"]) {
				if (label.type == "Patrol")
					KDMapData.PatrolPoints.push({x: label.x, y: label.y});
			}
		}
		newJail.unshift(j);
	}
	nt.Jail = newJail;
	let array = KDObjFromMapArray(nt.effectTiles);
	for (let tile of Object.entries(array)) {
		KinkyDungeonEffectTilesSet(tile[0], KDObjFromMapArray(tile[1]));
	}

	KDVisionUpdate = 1;
	KDClearLightmaps();
	KinkyDungeonMakeBrightnessMap(KDMapData.GridWidth, KDMapData.GridHeight, KDMapData.MapBrightness, [], KDVisionUpdate);
	KinkyDungeonMakeVisionMap(KDMapData.GridWidth, KDMapData.GridHeight, [], [], KDVisionUpdate, KDMapData.MapBrightness);
	KDVisionUpdate = 0;

	ElementValue("MapTags", nt.tags.toString());
	ElementValue("MapRequireTags", nt.requireTags.toString());
	ElementValue("MapForbidTags", nt.forbidTags.toString());

	// JSON recreation to kill all references
	KDMapTilesListEditor = JSON.parse(JSON.stringify(KDMapTilesListEditor));

	KDTESetIndexToTile(nt.name);

	let tagCount = 17;
	for (let i = 0; i < tagCount; i++) {
		//if (i < nt.indexTags.length) {
		ElementValue("MapCountTag" + i, nt.indexTags[i] ? nt.indexTags[i] : "");
		ElementValue("MapCountTagBonus" + i, "" + (nt.indexTags[i] ? nt.bonusTags[i] : 0));
		ElementValue("MapCountTagMult" + i, "" + (nt.indexTags[i] ? nt.multTags[i] : 1));
		ElementValue("MapCountTagMax" + i, "" + (nt.indexTags[i] ? nt.maxTags[i] : -1));
		ElementValue("MapCountTagNot" + i, (nt.indexTags[i] && nt.notTags ? nt.notTags[i] : ""));
		//}

	}
}

function KDTE_ExportTile(): KDMapTile {
	/**
	 */
	let saveTile: KDMapTile = {
		name: KDEditorCurrentMapTileName,
		Labels: JSON.parse(JSON.stringify(KDMapData.Labels)),
		w: KDMapData.GridWidth / KDTE_Scale,
		h: KDMapData.GridHeight / KDTE_Scale,
		primInd: KDEditorTileIndexStore["1,1"],
		index: KDEditorTileIndexStore,
		flexEdge: KDEditorTileFlexStore || {},
		flexEdgeSuper: KDEditorTileFlexSuperStore || {},
		scale: KDTE_Scale,
		category: ElementValue("MapTileCategory"),
		weight: parseInt(ElementValue("MapTileWeight")) ? parseInt(ElementValue("MapTileWeight")) : 0,
		grid: KDMapData.Grid,
		POI: KinkyDungeonPOI,
		Keyring: KDGameData.KeyringLocations,
		Jail: KDMapData.JailPoints,
		Tiles: KDMapData.Tiles,
		effectTiles: KDMapData.EffectTiles,
		Skin: KDMapData.TilesSkin,
		inaccessible: KDTEGetInaccessible(),
		tags: ElementValue("MapTags") ? ElementValue("MapTags").split(',') : [ElementValue("MapTileCategory")],
		forbidTags: ElementValue("MapForbidTags") ? ElementValue("MapForbidTags").split(',') : [],
		requireTags: ElementValue("MapRequireTags") ? ElementValue("MapRequireTags").split(',') : [],
		indexTags: [],
		maxTags: [],
		bonusTags: [],
		multTags: [],
		notTags: [],
	};

	let maxTags = 17;
	for (let i = 0; i < maxTags; i++) {
		if (ElementValue("MapCountTag" + i)) {
			saveTile.indexTags.push(ElementValue("MapCountTag" + i));
			saveTile.bonusTags.push(parseInt(ElementValue("MapCountTagBonus" + i)));
			saveTile.multTags.push(parseInt(ElementValue("MapCountTagMult" + i)));
			saveTile.maxTags.push(parseInt(ElementValue("MapCountTagMax" + i)));
			saveTile.notTags.push(ElementValue("MapCountTagNot" + i));
		}
	}
	return saveTile;
}

function KDTE_SaveTile(_tile?: string) {
	let saveTile = KDTE_ExportTile();

	// JSON recreation to kill all references
	KDMapTilesListEditor[KDEditorCurrentMapTileName] = saveTile;
	KDMapTilesListEditor = JSON.parse(JSON.stringify(KDMapTilesListEditor));

	KDTESetIndexToTile(KDEditorCurrentMapTileName);

	localStorage.setItem("KDMapTilesListEditor", JSON.stringify(KDMapTilesListEditor));
}

/*  TODO: Promote to KDTypeDefs?  */
type InaccessibleEntry = {
	indX1:  number;
	indY1:  number;
	dir1:   string;
	indX2:  number;
	indY2:  number;
	dir2:   string;
}

function KDTEGetInaccessible(): InaccessibleEntry[] {
	let list: InaccessibleEntry[] = [];
	let listEntrances: {indX: number, indY: number, dir: string}[] = [];

	// Figure out the list of entrances we need to compare
	for (let ind of Object.entries(KDEditorTileIndexStore)) {
		let indX = parseInt(ind[0].split(',')[0]);
		let indY = parseInt(ind[0].split(',')[1]);

		if (indX && indY) {
			if (indX == 1 && ind[1].includes('l'))
				listEntrances.push({indX: indX, indY: indY, dir: 'l'});
			if (indX == 1 + Math.floor((KDMapData.GridWidth-1)/KDTE_Scale) && ind[1].includes('r'))
				listEntrances.push({indX: indX, indY: indY, dir: 'r'});
			if (indY == 1 && ind[1].includes('u'))
				listEntrances.push({indX: indX, indY: indY, dir: 'u'});
			if (indY == 1 + Math.floor((KDMapData.GridHeight-1)/KDTE_Scale) && ind[1].includes('d'))
				listEntrances.push({indX: indX, indY: indY, dir: 'd'});
		}
	}

	let pairsTested = {};

	// Now we attempt to find a path for smart enemies (player can open doors)
	for (let entrance1 of listEntrances) {
		for (let entrance2 of listEntrances) {
			if (entrance1 == entrance2) continue;
			let ID = entrance1.indX + "," + entrance1.indY + "," + entrance1.dir + ","
				+ entrance2.indX + "," + entrance2.indY + "," + entrance2.dir;
			if (pairsTested[ID]) continue;
			pairsTested[ID] = true;
			let x1 = (entrance1.indX - 1)*KDTE_Scale;
			if (entrance1.dir == 'r') x1 += KDTE_Scale;
			else if (entrance1.dir == 'u' || entrance1.dir == 'd') x1 += Math.floor(KDTE_Scale/2);
			let x2 = (entrance2.indX - 1)*KDTE_Scale;
			if (entrance2.dir == 'r') x2 += KDTE_Scale;
			else if (entrance2.dir == 'u' || entrance2.dir == 'd') x2 += Math.floor(KDTE_Scale/2);
			let y1 = (entrance1.indY - 1)*KDTE_Scale;
			if (entrance1.dir == 'd') y1 += KDTE_Scale;
			else if (entrance1.dir == 'l' || entrance1.dir == 'r') y1 += Math.floor(KDTE_Scale/2);
			let y2 = (entrance2.indY - 1)*KDTE_Scale;
			if (entrance2.dir == 'd') y2 += KDTE_Scale;
			else if (entrance2.dir == 'l' || entrance2.dir == 'r') y2 += Math.floor(KDTE_Scale/2);

			// Clear caches
			KDPathCacheIgnoreLocks = new Map();
			KDPathCache = new Map();
			// Find path
			let access = KinkyDungeonFindPath(
				x1, y1,
				x2, y2,
				false, false, false, KinkyDungeonMovableTilesSmartEnemy);

			if (!access) {
				list.push({
					indX1: entrance1.indX,
					indY1: entrance1.indY,
					indX2: entrance2.indX,
					indY2: entrance2.indY,
					dir1: entrance1.dir,
					dir2: entrance2.dir,
				});
			}
		}
	}

	return list;
}

function KDObjFromMapArray(array: any): any {
	if (array.length != undefined) {
		let map = {};
		for (let entry of array) {
			map[entry[0]] = entry[1];
		}
		return map;
	} else {
		return array;
	}
}

function KDReloadAllEditorTiles() {
	for (let tile of Object.entries(KDMapTilesList)) {
		KDEditorCurrentMapTileName = tile[0];
		KDTE_LoadTile(tile[0]);
		KDTE_SaveTile();
	}
}

function KDTE_GetField(field: any): any {
	if (!field[1]) return undefined;
	if (ElementValue("KDTECustomField" + field[0]) == "") return undefined;
	if (field[1].type == 'array') return ElementValue("KDTECustomField" + field[0])?.split(',');
	if (field[1].type == 'number') return parseFloat(ElementValue("KDTECustomField" + field[0])) || 0;
	if (field[1].type == 'boolean') return (ElementValue("KDTECustomField" + field[0]) && ElementValue("KDTECustomField" + field[0]) != "false") ? true : false;
	return ElementValue("KDTECustomField" + field[0]);
}
