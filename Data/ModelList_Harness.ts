/**
 * TIPS AND TRICKS FOR CONTRIBUTORS
 * 1) Memorize the layering of body parts. Hands are higher than arms, feet higher than legs
 * 2) Generally you will want to avoid lower pri items on the same layer sticking out on seams if your object is skintight.
 * In general, this is accomplished by having higher priority items cover more of the original
 */


AddModel({
	Name: "HarnessTop",
	Folder: "Harness",
	TopLevel: false,
	Parent: "Harness",
	Restraint: true,
	Categories: ["Restraints", "Harness", "Leather"],
	Layers: ToLayerMap([
		{ Name: "BeltsTop", Layer: "BindChest", Pri: -10,
			Poses: ToMap([...ARMPOSES]),
			GlobalDefaultOverride: ToMap(["Up"]),
			InheritColor: "Straps",
		},
		{ Name: "HardwareTop", Layer: "BindChest", Pri: -10.1,
			InheritColor: "Hardware",
			TieToLayer: "BeltsTop",
			NoOverride: true,
		},
	])
});

AddModel({
	Name: "HarnessMid",
	Folder: "Harness",
	TopLevel: false,
	Parent: "Harness",
	Restraint: true,
	Categories: ["Restraints", "Harness", "Leather"],
	Layers: ToLayerMap([
		{ Name: "BeltsMid", Layer: "HarnessMid", Pri: 10,
			Invariant: true,
			InheritColor: "Straps",
			DisplaceAmount: 150,
			DisplaceLayers: ToMap(["CorsetTorso"]),
			DisplacementSprite: "CorsetSquish",
			DisplacementInvariant: true,
		},
		{ Name: "HardwareMid", Layer: "HarnessMid", Pri: 9.9,
			Invariant: true,
			InheritColor: "Hardware",
			TieToLayer: "BeltsMid",
			NoOverride: true,
		},
	])
});


AddModel({
	Name: "HarnessStrap",
	Folder: "Harness",
	TopLevel: false,
	Parent: "Harness",
	Restraint: true,
	Categories: ["Restraints", "Harness", "Leather"],
	AddPose: ["CrotchStrap"],
	Layers: ToLayerMap([
		{ Name: "BeltsStrap", Layer: "HarnessMid", Pri: 10,
			//SwapLayerPose: {Kneel: "HarnessLower", KneelClosed: "HarnessLower"},
			Invariant: true,
			InheritColor: "Straps",
			MorphPoses: {Closed: "Closed", Hogtie: "Closed"},
		},
		{ Name: "HardwareStrap", Layer: "HarnessMid", Pri: 9.9,
			//SwapLayerPose: {Kneel: "HarnessLower", KneelClosed: "HarnessLower"},
			Invariant: true,
			InheritColor: "Hardware",
			TieToLayer: "BeltsStrap",
			NoOverride: true,
		},
	])
});





AddModel({
	Name: "Harness",
	Folder: "Harness",
	TopLevel: true,
	Parent: "Harness",
	Restraint: true,
	Categories: ["Restraints", "Harness", "Leather"],
	AddPose: ["CrotchStrap"],
	Layers: ToLayerMap([
		...GetModelLayers("HarnessTop"),

		{ Name: "BeltsOverbust", Layer: "BindChest", Pri: -10,
			Invariant: true,
			InheritColor: "Straps",
		},
		{ Name: "BeltsUnderbust", Layer: "StrapsUnderbust", Pri: 10,
			Invariant: true,
			InheritColor: "Straps",
		},
		{ Name: "HardwareUnderbustOver", Layer: "BindChest", Pri: -10.1,
			Invariant: true,
			InheritColor: "Hardware",
			TieToLayer: "BeltsUnderbust",
			NoOverride: true,
		},
		{ Name: "HardwareUnderbust", Layer: "StrapsUnderbust", Pri: 9.9,
			Invariant: true,
			InheritColor: "Hardware",
			TieToLayer: "BeltsUnderbust",
			NoOverride: true,
		},

		...GetModelLayers("HarnessMid"),
		...GetModelLayers("HarnessStrap"),
	])
});



AddModel(GetModelFashionVersion("HarnessTop", true));
AddModel(GetModelFashionVersion("HarnessMid", true));
AddModel(GetModelFashionVersion("HarnessStrap", true));
AddModel(GetModelFashionVersion("Harness", true));




AddModel({
	Name: "FestiveHarnessTop",
	Folder: "Festive",
	TopLevel: false,
	Parent: "Harness",
	Restraint: true,
	Categories: ["Restraints", "Harness", "Leather"],
	Layers: ToLayerMap([
		{ Name: "StrapTop", Layer: "BindChest", Pri: -12,
			MorphPoses: {"Boxtie": "Tied","Wristtie": "Tied","Crossed": "Tied","Front": "Tied","Up": "Up",},
			InheritColor: "Straps",
		},
		{ Name: "ButtonsTop", Layer: "BindChest", Pri: -12.1,
			MorphPoses: {"Boxtie": "Tied","Wristtie": "Tied","Crossed": "Tied","Front": "Tied","Up": "Up",},
			InheritColor: "Hardware",
			TieToLayer: "StrapTop",
			NoOverride: true,
		},
		{ Name: "FuzzTop", Layer: "BindChest", Pri: -12.1,
			MorphPoses: {"Boxtie": "Tied","Wristtie": "Tied","Crossed": "Tied","Front": "Tied","Up": "Up",},
			InheritColor: "Fluff",
			TieToLayer: "StrapTop",
			NoOverride: true,
		},
	])
});

AddModel({
	Name: "FestiveHarnessMid",
	Folder: "Festive",
	TopLevel: false,
	Parent: "Harness",
	Restraint: true,
	Categories: ["Restraints", "Harness", "Leather"],
	Layers: ToLayerMap([
		{ Name: "StrapMid", Layer: "HarnessMid", Pri: 8,
			Invariant: true,
			InheritColor: "Straps",
		},
		{ Name: "ButtonsMid", Layer: "HarnessMid", Pri: 7.9,
			Invariant: true,
			InheritColor: "Hardware",
			TieToLayer: "StrapMid",
			NoOverride: true,
		},
		{ Name: "FuzzMid", Layer: "HarnessMid", Pri: 7.9,
			Invariant: true,
			InheritColor: "Fluff",
			TieToLayer: "StrapMid",
			NoOverride: true,
		},
	])
});


AddModel({
	Name: "FestiveHarnessStrap",
	Folder: "Festive",
	TopLevel: false,
	Parent: "Harness",
	Restraint: true,
	Categories: ["Restraints", "Harness", "Leather"],
	AddPose: ["CrotchStrap"],
	Layers: ToLayerMap([
		{ Name: "StrapBot", Layer: "HarnessMid", Pri: 8,
			//SwapLayerPose: {Kneel: "HarnessLower", KneelClosed: "HarnessLower"},
			Invariant: true,
			InheritColor: "Straps",
			MorphPoses: {Closed: "Closed", Hogtie: "Closed"},
		},
		{ Name: "ButtonsBot", Layer: "HarnessMid", Pri: 7.9,
			//SwapLayerPose: {Kneel: "HarnessLower", KneelClosed: "HarnessLower"},
			Invariant: true,
			InheritColor: "Hardware",
			TieToLayer: "StrapBot",
			NoOverride: true,
		},
		{ Name: "FuzzBot", Layer: "HarnessMid", Pri: 7.9,
			//SwapLayerPose: {Kneel: "HarnessLower", KneelClosed: "HarnessLower"},
			Invariant: true,
			InheritColor: "Fluff",
			TieToLayer: "StrapBot",
			NoOverride: true,
		},
	])
});





AddModel({
	Name: "FestiveHarness",
	TopLevel: true,
	Parent: "Festive",
	Folder: "Festive",
	Restraint: true,
	Categories: ["Restraints", "Harness", "Leather"],
	AddPose: ["CrotchStrap"],
	Layers: ToLayerMap([
		...GetModelLayers("FestiveHarnessTop"),

		{ Name: "StrapOverbust", Layer: "BindChest", Pri: -12,
			Invariant: true,
			InheritColor: "Straps",
		},
		{ Name: "StrapUnderbust", Layer: "StrapsUnderbust", Pri: 8,
			Invariant: true,
			InheritColor: "Straps",
		},
		{ Name: "ButtonsUnderbustOver", Layer: "BindChest", Pri: -12.1,
			Invariant: true,
			InheritColor: "Hardware",
			TieToLayer: "StrapOverbust",
			NoOverride: true,
		},
		{ Name: "ButtonsUnderbust", Layer: "StrapsUnderbust", Pri: 7.9,
			Invariant: true,
			InheritColor: "Hardware",
			TieToLayer: "StrapUnderbust",
			NoOverride: true,
		},
		{ Name: "FuzzUnderbustOver", Layer: "BindChest", Pri: -12.1,
			Invariant: true,
			InheritColor: "Fluff",
			TieToLayer: "StrapOverbust",
			NoOverride: true,
		},
		{ Name: "FuzzUnderbust", Layer: "StrapsUnderbust", Pri: 7.9,
			Invariant: true,
			InheritColor: "Fluff",
			TieToLayer: "StrapUnderbust",
			NoOverride: true,
		},

		...GetModelLayers("FestiveHarnessMid"),
		...GetModelLayers("FestiveHarnessStrap"),
	])
});



AddModel(GetModelFashionVersion("FestiveHarnessTop", true));
AddModel(GetModelFashionVersion("FestiveHarnessMid", true));
AddModel(GetModelFashionVersion("FestiveHarnessStrap", true));
AddModel(GetModelFashionVersion("FestiveHarness", true, true, {Parent2: ["Festive"], WardrobeTabs: ["FashionRestraints"]}));


AddModel({
	Name: "FutureHarnessChest",
	Folder: "FutureHarness",
	TopLevel: false,
	Parent: "FutureHarness",
	Restraint: true,
	Categories: ["Restraints", "Harness", "Leather"],
	Filters: {
		Display: {"gamma":1,"saturation":1,"contrast":1.6500000000000001,"brightness":0.8,"red":1,"green":1,"blue":1,"alpha":1},
	},
	Layers: ToLayerMap([
		{ Name: "StrapsChest", Layer: "BindChest", Pri: 60,
			Invariant: true,
			InheritColor: "Straps",
		},
		{ Name: "DisplayChest", Layer: "BindChest", Pri: 60.2,
			Invariant: true,
			InheritColor: "Display",
			TieToLayer: "StrapsChest",
			NoOverride: true,
		},
		{ Name: "LockChest", Layer: "BindChest", Pri: 60.3,
			Invariant: true,
			InheritColor: "Lock",
			TieToLayer: "StrapsChest",
			NoOverride: true,
			LockLayer: true,
		},
		{ Name: "MetalChest", Layer: "BindChest", Pri: 60.1,
			Invariant: true,
			InheritColor: "Metal",
			TieToLayer: "StrapsChest",
			NoOverride: true,
		},
	])
});

AddModel({
	Name: "FutureHarnessMid",
	Parent: "FutureHarness",
	TopLevel: false,
	Folder: "FutureHarness",
	Restraint: true,
	Categories: ["Restraints", "Harness", "Metal"],
	Filters: {
		Display: {"gamma":1,"saturation":1,"contrast":1.6500000000000001,"brightness":0.8,"red":1,"green":1,"blue":1,"alpha":1},
	},
	Layers: ToLayerMap([
		{ Name: "StrapsMid", Layer: "HarnessMid", Pri: 60,
			Invariant: true,
			InheritColor: "Straps",
		},
		{ Name: "DisplayMid", Layer: "HarnessMid", Pri: 60.2,
			Invariant: true,
			InheritColor: "Display",
			TieToLayer: "StrapsMid",
			NoOverride: true,
		},
		{ Name: "LockMid", Layer: "HarnessMid", Pri: 60.3,
			Invariant: true,
			InheritColor: "Lock",
			TieToLayer: "StrapsMid",
			NoOverride: true,
			LockLayer: true,
		},
		{ Name: "MetalMid", Layer: "HarnessMid", Pri: 60.1,
			Invariant: true,
			InheritColor: "Metal",
			TieToLayer: "StrapsMid",
			NoOverride: true,
		},
	])
});

AddModel({
	Name: "FutureHarnessLower",
	Parent: "FutureHarness",
	TopLevel: false,
	Folder: "FutureHarness",
	Restraint: true,
	Categories: ["Restraints", "Harness", "Metal"],
	Filters: {
		Display: {"gamma":1,"saturation":1,"contrast":1.6500000000000001,"brightness":0.8,"red":1,"green":1,"blue":1,"alpha":1},
	},
	Layers: ToLayerMap([
		{ Name: "StrapsLower", Layer: "HarnessMid", Pri: 59,
		//SwapLayerPose: {Kneel: "HarnessLower", KneelClosed: "HarnessLower"},
			Invariant: true,
			InheritColor: "Straps",
		},
		{ Name: "DisplayLower", Layer: "HarnessMid", Pri: 59.2,
		//SwapLayerPose: {Kneel: "HarnessLower", KneelClosed: "HarnessLower"},
			Invariant: true,
			InheritColor: "Display",
			TieToLayer: "StrapsMid",
			NoOverride: true,
		},
		{ Name: "LockLower", Layer: "HarnessMid", Pri: 59.3,
			//SwapLayerPose: {Kneel: "HarnessLower", KneelClosed: "HarnessLower"},
			Invariant: true,
			InheritColor: "Lock",
			TieToLayer: "StrapsMid",
			NoOverride: true,
			LockLayer: true,
		},
		{ Name: "MetalLower", Layer: "HarnessMid", Pri: 59.1,
		//SwapLayerPose: {Kneel: "HarnessLower", KneelClosed: "HarnessLower"},
			Invariant: true,
			InheritColor: "Metal",
			TieToLayer: "StrapsMid",
			NoOverride: true,
		},
	])
});




AddModel({
	Name: "FutureHarness",
	Folder: "FutureHarness",
	TopLevel: true,
	Parent: "FutureHarness",
	Restraint: true,
	Categories: ["Restraints", "Harness", "Metal"],
	AddPose: ["CrotchStrap"],
	Layers: ToLayerMap([
		...GetModelLayers("FutureHarnessLower"),
		...GetModelLayers("FutureHarnessMid"),
		...GetModelLayers("FutureHarnessChest"),
	])
});



AddModel(GetModelFashionVersion("FutureHarnessLower", true));
AddModel(GetModelFashionVersion("FutureHarnessMid", true));
AddModel(GetModelFashionVersion("FutureHarnessChest", true));
AddModel(GetModelFashionVersion("FutureHarness", true, true, {Parent2: ["CyberDoll"]}));