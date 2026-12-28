/**
 * TIPS AND TRICKS FOR CONTRIBUTORS
 * 1) Memorize the layering of body parts. Hands are higher than arms, feet higher than legs
 * 2) Generally you will want to avoid lower pri items on the same layer sticking out on seams if your object is skintight.
 * In general, this is accomplished by having higher priority items cover more of the original
 */

AddModel({
	Name: "LaceCorset",
	Folder: "Dress",
	Parent: "Dress",
	TopLevel: true,
	Categories: ["Corsets"],
	AddPose: ["Corset"],
	Layers: ToLayerMap([
		{ Name: "LaceCorset", Layer: "Bustier", Pri: 20.1,
			Invariant: true,
			InheritColor: "Base",
		},
		{ Name: "LaceCorsetHardware", Layer: "Bustier", Pri: 20,
			Invariant: true,
			TieToLayer: "LaceCorset",
			NoOverride: true,
			InheritColor: "Hardware",
		},
		{ Name: "LaceCorsetStripes", Layer: "Bustier", Pri: 20,
			Invariant: true,
			TieToLayer: "LaceCorset",
			NoOverride: true,
			InheritColor: "Stripes",
			DisplaceAmount: 150,
			DisplaceLayers: ToMap(["CorsetTorso"]),
			DisplacementSprite: "CorsetSquish",
			DisplacementInvariant: true,
		},
		{ Name: "LaceCorsetCrystal", Layer: "Bustier", Pri: 20,
			Invariant: true,
			TieToLayer: "LaceCorset",
			NoOverride: true,
			InheritColor: "Crystal",
		},
	])
});
AddModel({
	Name: "LaceBra",
	TopLevel: false,
	Parent: "GothicBra",
	Parent2: ["LaceCorset"],
	Folder: "Dress",
	Categories: ["Bras"],
	Layers: ToLayerMap([
		{ Name: "LaceChest", Layer: "BraChest", Pri: 10.1,
			Invariant: true,
			InheritColor: "BraBase",
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoUpper"],
		},
		{ Name: "LaceChestCups", Layer: "BraChest", Pri: 10,
			Invariant: true,
			TieToLayer: "LaceChest",
			NoOverride: true,
			InheritColor: "BraCups",
			EraseAmount: 100,
			EraseSprite: "LaceChest", EraseInvariant: true,
			EraseLayers: ToMap(["CorsetBra"]),
		},
		{ Name: "LaceChestStripes", Layer: "BraChest", Pri: 10,
			Invariant: true,
			TieToLayer: "LaceChest",
			NoOverride: true,
			InheritColor: "BraStripes",
		},
	])
});
AddModel({
	Name: "LaceBustier",
	TopLevel: false,
	Parent: "BustiersCropTops",
	Parent2: ["LaceCorset"],
	Folder: "Dress",
	Categories: ["Bras", "Tops"],
	Layers: ToLayerMap([
		{ Name: "LaceChest", Layer: "BustierChest", Pri: 10.1,
			Invariant: true,
			InheritColor: "BraBase",
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoUpper"],
		},
		{ Name: "LaceChestCups", Layer: "BustierChest", Pri: 10,
			Invariant: true,
			TieToLayer: "LaceChest",
			NoOverride: true,
			InheritColor: "BraCups",
			EraseAmount: 100,
			EraseSprite: "LaceChest", EraseInvariant: true,
			EraseLayers: ToMap(["CorsetBra"]),
		},
		{ Name: "LaceChestStripes", Layer: "BustierChest", Pri: 10,
			Invariant: true,
			TieToLayer: "LaceChest",
			NoOverride: true,
			InheritColor: "BraStripes",
		},
	])
});
AddModel({
	Name: "LaceDeco",
	TopLevel: false,
	Parent: "BowsRibbons",
	Parent2: ["Dress"],
	Folder: "Dress",
	Categories: ["Accessories"],
	Layers: ToLayerMap([
		{ Name: "LaceChestDeco", Layer: "ChestDeco", Pri: -20,
			Invariant: true,
			InheritColor: "DecoBase",
		},
		{ Name: "LaceChestDecoCrystal", Layer: "ChestDeco", Pri: -20.1,
			Invariant: true,
			TieToLayer: "LaceChestDeco",
			NoOverride: true,
			InheritColor: "DecoCrystal",
		},
		{ Name: "LaceChestDecoHardware", Layer: "ChestDeco", Pri: -20.1,
			Invariant: true,
			TieToLayer: "LaceChestDeco",
			NoOverride: true,
			InheritColor: "DecoHardware",
		},
	])
});
AddModel({
	Name: "LaceBraDeco",
	Folder: "Dress",
	TopLevel: false,
	Parent: "LaceCorset",
	Categories: ["Corsets"],
	AddPose: ["Corset"],
	Layers: ToLayerMap([
		...GetModelLayers("LaceBustier"),
		...GetModelLayers("LaceDeco"),
	])
});
AddModel(GetModelRestraintVersion("LaceCorset", true));
AddModel(GetModelRestraintVersion("LaceBustier", true));
AddModel(GetModelRestraintVersion("LaceBraDeco", true));



AddModel({
	Name: "BowCorsetBow",
	TopLevel: false,
	Parent: "BowsRibbons",
	Parent2: ["BowCorset"],
	Folder: "Dress",
	Categories: ["Accessories"],
	AddPose: ["Corset"],
	Layers: ToLayerMap([
		{ Name: "BowCorsetBow", Layer: "ChestDeco", Pri: -9,
			Invariant: true,
			InheritColor: "Bow",
			NoOverride: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoUpper"],
		},
	])
});

AddModel({
	Name: "BowCorsetBust",
	Folder: "Dress",
	Parent: "BowCorset",
	TopLevel: false,
	Categories: ["Corsets", "Bras"],
	AddPose: ["Corset"],
	Layers: ToLayerMap([
		{ Name: "BowCorsetBust", Layer: "BustierChest", Pri: 40.1,
			Invariant: true,
			InheritColor: "CorsetBust",
			EraseAmount: 100,
			EraseSprite: "LaceChest", EraseInvariant: true,
			EraseLayers: ToMap(["CorsetBra"]),
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoUpper"],
		},
		{ Name: "BowCorsetBustRuffle", Layer: "BustierChest", Pri: 40.1,
			Invariant: true,
			InheritColor: "RuffleBust",
			NoOverride: true,
			TieToLayer: "BowCorsetBust"
		},
	])
});
AddModel({
	Name: "BowCorsetBustBow",
	Folder: "Dress",
	Parent: "BowCorset",
	TopLevel: false,
	Categories: ["Corsets", "Bras"],
	AddPose: ["Corset"],
	Layers: ToLayerMap([
		...GetModelLayers("BowCorsetBust"),
		...GetModelLayers("BowCorsetBow"),
	])
});


AddModel({
	Name: "BowCorset",
	Folder: "Dress",
	Parent: "Dress",
	TopLevel: true,
	Categories: ["Corsets"],
	AddPose: ["Corset"],
	Layers: ToLayerMap([
		{ Name: "BowCorset", Layer: "Bustier", Pri: 40.1,
			Invariant: true,
			InheritColor: "Corset",
			DisplaceAmount: 150,
			DisplaceLayers: ToMap(["CorsetTorso"]),
			DisplacementSprite: "CorsetSquish",
			DisplacementInvariant: true,
		},
		{ Name: "BowCorsetRuffle", Layer: "Bustier", Pri: 40.1,
			Invariant: true,
			InheritColor: "Ruffle",
			NoOverride: true,
			TieToLayer: "BowCorset"
		},
		{ Name: "BowCorsetBow", Layer: "ChestDeco", Pri: -9,
			Invariant: true,
			InheritColor: "Bow",
			NoOverride: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoUpper"],
		},
	])
});
AddModel({
	Name: "BowCorsetLong",
	Folder: "Dress",
	Parent: "BowCorset",
	TopLevel: false,
	Categories: ["Corsets"],
	AddPose: ["Corset"],
	Layers: ToLayerMap([
		{ Name: "BowCorsetLong", Layer: "Bustier", Pri: 40.1,
			Invariant: true,
			//SwapLayerPose: {Pants: "CorsetUnder", Kneel: "CorsetUnder", KneelClosed: "CorsetUnder"},
			InheritColor: "Corset",
			DisplaceAmount: 150,
			DisplaceLayers: ToMap(["CorsetTorso"]),
			DisplacementSprite: "CorsetSquish",
			DisplacementInvariant: true,
		},
		{ Name: "BowCorsetLongRuffle", Layer: "Bustier", Pri: 40.1,
			//SwapLayerPose: {Pants: "CorsetUnder", Kneel: "CorsetUnder", KneelClosed: "CorsetUnder"},
			Invariant: true,
			InheritColor: "Ruffle",
			NoOverride: true,
			TieToLayer: "BowCorsetLong"
		},
	])
});
AddModel({
	Name: "BowCorsetOverbust",
	Folder: "Dress",
	Parent: "BowCorset",
	TopLevel: false,
	Categories: ["Corsets"],
	AddPose: ["Corset"],
	Layers: ToLayerMap([
		...GetModelLayers("BowCorsetBust"),
		...GetModelLayers("BowCorset"),
	])
});
AddModel({
	Name: "BowCorsetLongOverbust",
	Folder: "Dress",
	Parent: "BowCorset",
	TopLevel: false,
	Categories: ["Corsets"],
	AddPose: ["Corset"],
	Layers: ToLayerMap([
		...GetModelLayers("BowCorsetBust"),
		...GetModelLayers("BowCorsetLong"),
	])
});
AddModel({
	Name: "BowCorsetOverbustBow",
	Folder: "Dress",
	Parent: "BowCorset",
	TopLevel: false,
	Categories: ["Corsets"],
	AddPose: ["Corset"],
	Layers: ToLayerMap([
		...GetModelLayers("BowCorsetBust"),
		...GetModelLayers("BowCorset"),
		...GetModelLayers("BowCorsetBow"),
	])
});

AddModel({
	Name: "BowCorsetLongOverbustBow",
	Folder: "Dress",
	Parent: "BowCorset",
	TopLevel: false,
	Categories: ["Corsets"],
	AddPose: ["Corset"],
	Layers: ToLayerMap([
		...GetModelLayers("BowCorsetBust"),
		...GetModelLayers("BowCorsetLong"),
		...GetModelLayers("BowCorsetBow"),
	])
});


AddModel(GetModelRestraintVersion("BowCorset", true));
AddModel(GetModelRestraintVersion("BowCorsetOverbust", true));
AddModel(GetModelRestraintVersion("BowCorsetOverbustBow", true));
AddModel(GetModelRestraintVersion("BowCorsetLongOverbust", true));
AddModel(GetModelRestraintVersion("BowCorsetLongOverbustBow", true));


AddModel({
	Name: "LatexCorset",
	Folder: "Corsets",
	Parent: "Dress",
	TopLevel: true,
	Categories: ["Corsets"],
	AddPose: ["Corset"],
	Layers: ToLayerMap([
		{ Name: "HeavyCorset", Layer: "Bustier", Pri: 30.1,
			Invariant: true,
			InheritColor: "Corset",
			DisplaceAmount: 150,
			DisplaceLayers: ToMap(["CorsetTorso"]),
			DisplacementSprite: "CorsetSquish",
			DisplacementInvariant: true,
		},
	])
});
AddModel({
	Name: "LatexBra",
	Folder: "Corsets",
	TopLevel: true,
	Parent: "LatexCorset",
	Categories: ["Bras"],
	Layers: ToLayerMap([
		{ Name: "ChestHeavyCorset", Layer: "BraChest", Pri: 17.1,
			Invariant: true,
			InheritColor: "Bra",
			EraseAmount: 100,
			EraseSprite: "LaceChest", EraseInvariant: true,
			EraseLayers: ToMap(["CorsetBra"]),
		},
	])
});
AddModel({
	Name: "LatexBraStraps",
	Folder: "Corsets",
	TopLevel: false,
	Parent: "LatexBra",
	Categories: ["Bras"],
	Layers: ToLayerMap([
		{ Name: "StrapsHeavyCorset", Layer: "BraChest", Pri: 17,
			Invariant: true,
			InheritColor: "Straps",
			NoOverride: true,
		},
	])
});
AddModel({
	Name: "LatexBraStrapsCross",
	Folder: "Corsets",
	TopLevel: false,
	Parent: "LatexBra",
	Categories: ["Bras"],
	Layers: ToLayerMap([
		{ Name: "CrossHeavyCorset", Layer: "BraChest", Pri: 17,
			Invariant: true,
			InheritColor: "Straps",
			NoOverride: true,
		},
	])
});
AddModel({
	Name: "LatexBustier",
	TopLevel: false,
	Parent: "LatexTops",
	Parent2: ["LatexCorset"],
	Folder: "Corsets",
	Categories: ["Tops", "Bras"],
	Layers: ToLayerMap([
		{ Name: "ChestHeavyCorset", Layer: "BustierChest", Pri: 17.1,
			Invariant: true,
			InheritColor: "Bra",
			EraseAmount: 100,
			EraseSprite: "LaceChest", EraseInvariant: true,
			EraseLayers: ToMap(["CorsetBra"]),
		},
	])
});

AddModel({
	Name: "LatexCorsetFull",
	Folder: "Corsets",
	Parent: "LatexCorset",
	TopLevel: false,
	Categories: ["Corsets"],
	AddPose: ["Corset"],
	Layers: ToLayerMap([
		...GetModelLayers("LatexCorset"),
		...GetModelLayers("LatexBustier"),
	])
});
AddModel({
	Name: "LatexCorsetStrap",
	Folder: "Corsets",
	Parent: "LatexCorset",
	TopLevel: false,
	Categories: ["Corsets"],
	AddPose: ["Corset"],
	Layers: ToLayerMap([
		...GetModelLayers("LatexCorset"),
		{ Name: "StrapsHeavyCorset", Layer: "ChestStraps", Pri: 17.1,
			Invariant: true,
			InheritColor: "Bra",
			EraseAmount: 100,
			EraseSprite: "LaceChest", EraseInvariant: true,
			EraseLayers: ToMap(["CorsetBra"]),
		},
	])
});
AddModel({
	Name: "LatexCorsetFullStrap",
	Folder: "Corsets",
	Parent: "LatexCorset",
	TopLevel: false,
	Categories: ["Corsets"],
	AddPose: ["Corset"],
	Layers: ToLayerMap([
		...GetModelLayers("LatexCorset"),
		...GetModelLayers("LatexBustier"),
		{ Name: "StrapsHeavyCorset", Layer: "ChestStraps", Pri: 17.1,
			Invariant: true,
			InheritColor: "Bra",
			EraseAmount: 100,
			EraseSprite: "LaceChest", EraseInvariant: true,
			EraseLayers: ToMap(["CorsetBra"]),
		},
	])
});
AddModel({
	Name: "LatexCorsetCross",
	Folder: "Corsets",
	Parent: "LatexCorset",
	TopLevel: false,
	Categories: ["Corsets"],
	AddPose: ["Corset"],
	Layers: ToLayerMap([
		...GetModelLayers("LatexCorset"),
		{ Name: "CrossHeavyCorset", Layer: "ChestStraps", Pri: 17.1,
			Invariant: true,
			InheritColor: "Bra",
			EraseAmount: 100,
			EraseSprite: "LaceChest", EraseInvariant: true,
			EraseLayers: ToMap(["CorsetBra"]),
		},
	])
});
AddModel({
	Name: "LatexCorsetFullCross",
	Folder: "Corsets",
	Parent: "LatexCorset",
	TopLevel: false,
	Categories: ["Corsets"],
	AddPose: ["Corset"],
	Layers: ToLayerMap([
		...GetModelLayers("LatexCorset"),
		...GetModelLayers("LatexBustier"),
		{ Name: "CrossHeavyCorset", Layer: "ChestStraps", Pri: 17.1,
			Invariant: true,
			InheritColor: "Bra",
			EraseAmount: 100,
			EraseSprite: "LaceChest", EraseInvariant: true,
			EraseLayers: ToMap(["CorsetBra"]),
		},
	])
});
AddModel(GetModelRestraintVersion("LatexCorset", true));
AddModel(GetModelRestraintVersion("LatexBustier", true));
AddModel(GetModelRestraintVersion("LatexCorsetFull", true));
AddModel(GetModelRestraintVersion("LatexCorsetStrap", true));
AddModel(GetModelRestraintVersion("LatexCorsetCross", true));
AddModel(GetModelRestraintVersion("LatexCorsetFullStrap", true));
AddModel(GetModelRestraintVersion("LatexCorsetFullCross", true));



AddModel({
	Name: "LacePanties",
	TopLevel: false,
	Parent: "Panties",
	Parent2: ["Dress"],
	Folder: "Dress",
	Categories: ["Underwear", "Panties"],
	Layers: ToLayerMap([
		{ Name: "LaceCrotchPanel", Layer: "Panties", Pri: 30,
			//swaplayerpose: {Kneel: "PantiesLower", KneelClosed: "PantiesLower"},
			Invariant: true,
			InheritColor: "Panties",
			HideWhenOverridden: true,
		},
		{ Name: "LaceCrotchPanelTrim", Layer: "Panties", Pri: 30.2,
			//swaplayerpose: {Kneel: "PantiesLower", KneelClosed: "PantiesLower"},
			Invariant: true,
			DisplacementInvariant: true,
			NoOverride: true,
			TieToLayer: "LaceCrotchPanel",
			InheritColor: "Trim",
		},
		{ Name: "LaceCrotchPanelLace", Layer: "Panties", Pri: 30.1,
			//swaplayerpose: {Kneel: "PantiesLower", KneelClosed: "PantiesLower"},
			Invariant: true,
			DisplacementInvariant: true,
			NoOverride: true,
			TieToLayer: "LaceCrotchPanel",
			InheritColor: "Lace",
		},
	])
});


AddModel({
	Name: "LaceCrotchPanel",
	TopLevel: false,
	Parent: "Panties",
	Folder: "Dress",
	Categories: ["Underwear", "Panties"],
	Layers: ToLayerMap([
		{ Name: "LaceCrotchPanel", Layer: "CrotchPanelMid", Pri: 30,
			//swaplayerpose: {Kneel: "CrotchPanelLower", KneelClosed: "CrotchPanelLower"},
			Invariant: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoLower"],
			InheritColor: "Panties",
			SwapLayerPose: {Kneel: "CrotchPanelMidLower", KneelClosed: "CrotchPanelMidLower"},
			HideWhenOverridden: true,
		},
		{ Name: "LaceCrotchPanelTrim", Layer: "CrotchPanelMid", Pri: 30.2,
			//swaplayerpose: {Kneel: "CrotchPanelLower", KneelClosed: "CrotchPanelLower"},
			Invariant: true,
			DisplacementInvariant: true,
			NoOverride: true,
			TieToLayer: "LaceCrotchPanel",
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoLower"],
			InheritColor: "Trim",
			SwapLayerPose: {Kneel: "CrotchPanelMidLower", KneelClosed: "CrotchPanelMidLower"},
		},
		{ Name: "LaceCrotchPanelLace", Layer: "CrotchPanelMid", Pri: 30.1,
			//swaplayerpose: {Kneel: "CrotchPanelLower", KneelClosed: "CrotchPanelLower"},
			Invariant: true,
			DisplacementInvariant: true,
			NoOverride: true,
			TieToLayer: "LaceCrotchPanel",
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoLower"],
			InheritColor: "Lace",
			SwapLayerPose: {Kneel: "CrotchPanelMidLower", KneelClosed: "CrotchPanelMidLower"},
		},
	])
});



AddModel({
	Name: "DressSkirt",
	TopLevel: false,
	Parent: "SkirtsLong",
	Parent2: ["Dress", "SkirtsPlain"],
	Folder: "Dress",
	Categories: ["Skirts"],
	AddPoseConditional: {
		EncaseTorsoLower: ["Skirt"]
	},
	Layers: ToLayerMap([
		{ Name: "Skirt", Layer: "Skirt", Pri: 9,
			Poses: ToMap([...LEGPOSES]),
			//HideWhenOverridden: true,
			//swaplayerpose: {Kneel: "SkirtLower", KneelClosed: "SkirtLower"},
			MorphPoses: {Hogtie: "Closed", Closed: "Closed", Kneel: "Kneel", KneelClosed: "Kneel"},
			AppendPose: {Hogtie: "CrotchStrap", CrotchStrap: "CrotchStrap"},
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoLower"],
			Invariant: true,
			HidePoses: {"SkimpyLower": true},
		},
		{ Name: "SkirtOver", Layer: "SkirtOverOverKneel", Pri: 3,
			Poses: ToMap([...KNEELPOSES]),
			//RequirePoses: ToMap(["CrotchStrap"]),
			TieToLayer: "Skirt", NoOverride: true,
			InheritColor: "Skirt",
			AppendPose: ToMapDupe(["CrotchStrap"]),
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoLower"],
			//Invariant: true,
		},
	])
});


AddModel({
	Name: "DressSkirtSplitNoBelt",
	TopLevel: false,
	Parent: "SkirtsLong",
	Parent2: ["Dress", "SkirtsSplit"],
	Folder: "Dress",
	Categories: ["Skirts"],
	AddPoseConditional: {
		EncaseTorsoLower: ["Skirt"]
	},
	Layers: ToLayerMap([
		{ Name: "Skirt", Layer: "SkirtBack", Pri: 9,
			Poses: ToMap([...LEGPOSES]),
			HideWhenOverridden: true,
			////swaplayerpose: {Kneel: "SkirtLower", KneelClosed: "SkirtLower"},
			MorphPoses: {Hogtie: "Closed", Closed: "Closed", Kneel: "Kneel", KneelClosed: "Kneel"},
			AppendPose: {Hogtie: "CrotchStrap", CrotchStrap: "CrotchStrap"},
			InheritColor: "SkirtBack",
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoLower"],
			Invariant: true,
		},
		{ Name: "SkirtSplit", Layer: "Skirt", Pri: 13,
			Poses: ToMap([...LEGPOSES]), NoOverride: true,
			//swaplayerpose: {Kneel: "SkirtLower", KneelClosed: "SkirtLower"},
			MorphPoses: {Hogtie: "Closed", Closed: "Closed", Kneel: "Kneel", KneelClosed: "Kneel"},
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoLower"],
			InheritColor: "Skirt",
			Invariant: true,
			EraseInvariant: true,
			EraseSprite: "EraseSkirtSplit",
			ErasePoses: ["Spread", "Closed", "Hogtie"],
			EraseLayers: {WrappingLegsOver: true},
			EraseZBonus: 20000,
		},
		{ Name: "SkirtSplitOver", Layer: "SkirtOverKneel", Pri: 17,
			Poses: ToMap([...KNEELPOSES]),
			//RequirePoses: ToMap(["CrotchStrap"]),
			TieToLayer: "Skirt", NoOverride: true,
			InheritColor: "Skirt",
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoLower"],
			//Invariant: true,
		},
	])
});

AddModel({
	Name: "DressSkirtSplit",
	TopLevel: false,
	Parent: "SkirtsLong",
	Parent2: ["Dress", "SkirtsSplit"],
	Folder: "Dress",
	Categories: ["Skirts"],
	AddPoseConditional: {
		EncaseTorsoLower: ["Skirt"]
	},
	Layers: ToLayerMap([
		...GetModelLayers("DressSkirtSplitNoBelt"),
		{ Name: "SkirtSplitBelt", Layer: "Skirt", Pri: 12.95,
			Poses: ToMap([...LEGPOSES]), NoOverride: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoLower"],
			InheritColor: "Skirt",
			TieToLayer: "SkirtSplit",
			Invariant: true,
		},
	])
});

AddModel({
	Name: "BlouseCollar",
	TopLevel: false,
	Parent: "Collars",
	Parent2: ["DressBlouse"],
	Folder: "Dress",
	Categories: ["Accessories"],
	//RemovePoses: ["EncaseTorsoUpper"],
	Layers: ToLayerMap([
		{
			Name: "BlouseCollar", Layer: "ShirtCollar", Pri: 10,
			InheritColor: "Collar",
			Poses: ToMap([...ARMPOSES]),
			MorphPoses: {Up: "Up", Boxtie: "Boxtie", Wristtie: "Boxtie", Crossed: "Boxtie", Front: "Boxtie",},
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["Chest"],
			Invariant: true,
		},
	])
});


AddModel({
	Name: "BlouseSkirt",
	TopLevel: false,
	Parent: "SkirtsShort",
	Parent2: ["DressBlouse", "SkirtsFrilly"],
	Folder: "Dress",
	Categories: ["Skirts"],
	//RemovePoses: ["EncaseTorsoLower"],
	Layers: ToLayerMap([
		{ Name: "BlouseSkirtLone", Layer: "SkirtOver", Pri: 100,
			NoOverride: true,
			//InheritColor: "Skirt",
			HideWhenOverridden: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoLower"],
			//swaplayerpose: {Kneel: "SkirtOverLower", KneelClosed: "SkirtOverLower"},
			MorphPoses: {Kneel: "Kneel", KneelClosed: "Kneel",},
			AppendPose: ToMapDupe(["CrotchStrap"]),
			AppendPoseRequire: ToMap([...STANDPOSES, "Hogtie"]),
			HidePoses: ToMap(["EncaseTorsoLower"]),
			InheritColor: "BlouseSkirt",
		},
		{ Name: "BlouseSkirtOverKneel", Layer: "SkirtOverOverKneel", Pri: 100,
			Poses: ToMap([...KNEELPOSES]),
			Invariant: true,
			InheritColor: "BlouseSkirt",
			NoOverride: true,
			//NoOverride: true,
			TieToLayer: "BlouseSkirtLone",
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoLower"],
			HidePoses: ToMap(["EncaseTorsoLower"]),
		},

	])
});

AddModel({
	Name: "DressBlouseBust",
	Folder: "Dress",
	Parent: "DressBlouse",
	TopLevel: false,
	Categories: ["Tops"],
	//RemovePoses: ["EncaseTorsoUpper"],
	Layers: ToLayerMap([
		{ Name: "BlouseTorso", Layer: "ShirtOver", Pri: 1,
			InheritColor: "Blouse",
			HideWhenOverridden: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoUpper"],
			MorphPoses: {Kneel: "Kneel", KneelClosed: "Kneel",},
			HidePoses: ToMap(["EncaseTorsoUpper"]),
		},
		{ Name: "BlouseSkirt", Layer: "SkirtOver", Pri: 100,
			NoOverride: true,
			//InheritColor: "Skirt",
			HideWhenOverridden: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoLower"],
			//swaplayerpose: {Kneel: "SkirtOverLower", KneelClosed: "SkirtOverLower"},
			MorphPoses: {Kneel: "Kneel", KneelClosed: "Kneel",},
			AppendPose: ToMapDupe(["CrotchStrap"]),
			AppendPoseRequire: ToMap([...STANDPOSES, "Hogtie"]),
			HidePoses: ToMap(["EncaseTorsoLower"]),
		},
		{ Name: "BlouseSkirtOverKneel", Layer: "SkirtOverOverKneel", Pri: 100,
			Poses: ToMap([...KNEELPOSES]),
			Invariant: true,
			InheritColor: "BlouseSkirt",
			NoOverride: true,
			//NoOverride: true,
			TieToLayer: "BlouseSkirt",
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoLower"],
			HidePoses: ToMap(["EncaseTorsoLower"]),
		},
		{ Name: "BlouseBust", Layer: "ShirtChest", Pri: 1,
			InheritColor: "Blouse",
			Poses: ToMap([...ARMPOSES]),
			MorphPoses: {Up: "Up", Boxtie: "Boxtie", Wristtie: "Boxtie", Crossed: "Boxtie", Front: "Boxtie",},
			HideWhenOverridden: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["Chest"],
			AppendPose: {Chesttied: "Chesttied"},
			Invariant: true,
			HidePoses: ToMap(["EncaseTorsoUpper"]),
			EraseAmount: 100,
			EraseSprite: "LaceChest", EraseInvariant: true,
			EraseLayers: ToMap(["CorsetBra"]),
		},
		{ Name: "BlouseNeck", Layer: "ShirtChest", Pri: 1.1,
			InheritColor: "Neck",
			TieToLayer: "BlouseBust",
			NoOverride: true,
			Poses: ToMap([...ARMPOSES]),
			MorphPoses: {Up: "Up", Boxtie: "Boxtie", Wristtie: "Boxtie", Crossed: "Boxtie", Front: "Boxtie",},
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["Chest"],
			Invariant: true,
			HidePoses: ToMap(["EncaseTorsoUpper"]),
		},
		...GetModelLayers("BlouseCollar"),
	])
});


AddModel({
	Name: "DressBlouseBustCropped",
	Folder: "Dress",
	Parent: "DressBlouse",
	TopLevel: false,
	Categories: ["Tops"],
	//RemovePoses: ["EncaseTorsoUpper"],
	Layers: ToLayerMap([
		{ Name: "CroppedBlouseTorso", Layer: "Shirt", Pri: 1,
			InheritColor: "Blouse",
			HideWhenOverridden: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoUpper"],
			MorphPoses: {Kneel: "Kneel", KneelClosed: "Kneel",},
			HidePoses: ToMap(["EncaseTorsoUpper"]),
		},
		{ Name: "BlouseBust", Layer: "ShirtChest", Pri: 1,
			InheritColor: "Blouse",
			Poses: ToMap([...ARMPOSES]),
			MorphPoses: {Up: "Up", Boxtie: "Boxtie", Wristtie: "Boxtie", Crossed: "Boxtie", Front: "Boxtie",},
			HideWhenOverridden: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["Chest"],
			AppendPose: {Chesttied: "Chesttied"},
			Invariant: true,
			HidePoses: ToMap(["EncaseTorsoUpper"]),
		},
		{ Name: "BlouseNeck", Layer: "ShirtChest", Pri: 1.1,
			InheritColor: "Neck",
			TieToLayer: "BlouseBust",
			NoOverride: true,
			Poses: ToMap([...ARMPOSES]),
			MorphPoses: {Up: "Up", Boxtie: "Boxtie", Wristtie: "Boxtie", Crossed: "Boxtie", Front: "Boxtie",},
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["Chest"],
			Invariant: true,
			HidePoses: ToMap(["EncaseTorsoUpper"]),
		},
		...GetModelLayers("BlouseCollar"),
	])
});

AddModel({
	Name: "DressBlouseSleeveLeft",
	TopLevel: false,
	Parent: "DressBlouseSleeves",
	Folder: "Dress",
	Categories: ["Sleeves"],
	Layers: ToLayerMap([
		{ Name: "BlouseArmLeft", Layer: "SleeveLeft", Pri: 40,
			Poses: ToMap([...ARMPOSES]),
			InheritColor: "SleeveLeft",
			GlobalDefaultOverride: ToMap(["Front", "Crossed"]),
			HideWhenOverridden: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["ArmLeft"],
		},
		{ Name: "BlouseForeArmLeft", Layer: "ForeSleeveLeft", Pri: 40,
			Poses: ToMap([...FOREARMPOSES]),
			InheritColor: "SleeveLeft",
			GlobalDefaultOverride: ToMap(["Front", "Crossed"]),
			SwapLayerPose: {Crossed: "CrossSleeveLeft"},
			HideWhenOverridden: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["ArmLeft"],
		},
	])
});
AddModel({
	Name: "DressBlouseSleeveRight",
	Folder: "Dress",
	Parent: "DressBlouseSleeves",
	Categories: ["Tops"],
	Layers: ToLayerMap([
		{ Name: "BlouseArmRight", Layer: "SleeveRight", Pri: 40,
			Poses: ToMap([...ARMPOSES]),
			InheritColor: "SleeveRight",
			GlobalDefaultOverride: ToMap(["Front", "Crossed"]),
			HideWhenOverridden: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["ArmRight"],
		},
		{ Name: "BlouseForeArmRight", Layer: "ForeSleeveRight", Pri: 40,
			Poses: ToMap([...FOREARMPOSES]),
			InheritColor: "SleeveRight",
			GlobalDefaultOverride: ToMap(["Front", "Crossed"]),
			SwapLayerPose: {Crossed: "CrossSleeveRight"},
			HideWhenOverridden: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["ArmRight"],
		},
		{ Name: "BlouseShoulderRight", Layer: "UpSleeveRight", Pri: 40,
			HideWhenOverridden: true,
			InheritColor: "SleeveRight",
			Poses: ToMap([...SHOULDERPOSES]),
		},
	])
});


AddModel({
	Name: "DressBlouseSleeves",
	Folder: "Dress",
	Parent: "DressBlouse",
	TopLevel: true,
	Categories: ["Sleeves"],
	Layers: ToLayerMap([
		...GetModelLayers("DressBlouseSleeveLeft"),
		...GetModelLayers("DressBlouseSleeveRight"),
	])
});

AddModel({
	Name: "DressBlouse",
	Folder: "Dress",
	Parent: "DressBlouse",
	TopLevel: true,
	Categories: ["Tops"],
	//RemovePoses: ["EncaseTorsoUpper"],
	Layers: ToLayerMap([
		...GetModelLayers("DressBlouseSleeveLeft"),
		...GetModelLayers("DressBlouseSleeveRight"),
		...GetModelLayers("DressBlouseBust"),

	])
});




AddModel({
	Name: "Glasses",
	TopLevel: false,
	Parent: "Eyewear",
	Parent2: ["Dress"],
	Folder: "Dress",
	Categories: ["Accessories", "Face"],
	Layers: ToLayerMap([
		{ Name: "Glasses", Layer: "Glasses", Pri: 20,
			Invariant: true,
			HideWhenOverridden: true,
		},
		{ Name: "GlassesLens", Layer: "Glasses", Pri: 20.1,
			InheritColor: "Lens",
			Invariant: true,
			NoOverride: true,
			TieToLayer: "Glasses",
			HideWhenOverridden: true,
		},
	])
});

AddModel({
	Name: "Sunglasses",
	TopLevel: false,
	Parent: "Eyewear",
	Folder: "Shades",
	Categories: ["Accessories", "Face"],
	Layers: ToLayerMap([
		{ Name: "Glasses", Layer: "Glasses", Pri: 15,
			Invariant: true,
			HideWhenOverridden: true,
		},
		{ Name: "GlassesLens", Layer: "Glasses", Pri: 15.1,
			InheritColor: "Lens",
			Invariant: true,
			NoOverride: true,
			TieToLayer: "Glasses",
			HideWhenOverridden: true,
		},
	])
});

AddModel({
	Name: "MonocleLeft",
	TopLevel: false,
	Parent: "Eyewear",
	Folder: "Dress",
	Categories: ["Accessories", "Face"],
	Layers: ToLayerMap([
		{ Name: "MonocleLeft", Layer: "Glasses", Pri: 25,
			Invariant: true,
			NoOverride: true,
		},
		{ Name: "GlassesLensLeft", Layer: "Glasses", Pri: 25.1,
			InheritColor: "LensLeft",
			Invariant: true,
			NoOverride: true,
			TieToLayer: "Glasses",
		},
	])
});
AddModel({
	Name: "MonocleRight",
	TopLevel: false,
	Parent: "Eyewear",
	Folder: "Dress",
	Categories: ["Accessories", "Face"],
	Layers: ToLayerMap([
		{ Name: "MonocleRight", Layer: "Glasses", Pri: 25,
			Invariant: true,
			NoOverride: true,
		},
		{ Name: "GlassesLensRight", Layer: "Glasses", Pri: 25.1,
			InheritColor: "LensRight",
			Invariant: true,
			NoOverride: true,
			TieToLayer: "Glasses",
		},
	])
});


AddModel({
	Name: "DressShoes",
	TopLevel: false,
	Parent: "ShoesMisc",
	Parent2: ["Dress"],
	Folder: "Dress",
	Categories: ["Shoes"],
	Layers: ToLayerMap([
		...GetModelLayers("MaidShoes", undefined, undefined, undefined, -1),
	])
});


AddModel({
	Name: "Dress",
	TopLevel: true,
	WardrobeHidden: true,
	Folder: "Dress",
	Categories: ["Uniforms"],
	Layers: ToLayerMap([
		...GetModelLayers("DressSkirt"),
		...GetModelLayers("DressBlouse"),
		...GetModelLayers("LacePanties"),
		...GetModelLayers("LaceCorset"),
		...GetModelLayers("LaceBra"),
	])
});


AddModel({
	Name: "MageSkirt",
	TopLevel: false,
	Parent: "SkirtsShort",
	Parent2: ["Mage", "SkirtsFrilly"],
	Folder: "Dress",
	Categories: ["Skirts"],
	AddPoseConditional: {
		EncaseTorsoLower: ["Skirt"]
	},
	Layers: ToLayerMap([
		{ Name: "MageSkirt", Layer: "Skirt", Pri: 13,
			Poses: ToMap([...LEGPOSES]),
			NoOverride: true,
			//HideWhenOverridden: true,
			//swaplayerpose: {Kneel: "SkirtLower", KneelClosed: "SkirtLower"},
			MorphPoses: {Kneel: "Kneel", KneelClosed: "Kneel"},
			AppendPose: ToMapDupe(["CrotchStrap"]),
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoLower"],
			Invariant: true,
			HidePoses: {"SkimpyLower": true},
		},
		{ Name: "Band", Layer: "Skirt", Pri: 13.1,
			TieToLayer: "MageSkirt",
			NoOverride: true,
			Poses: ToMap([...LEGPOSES]),
			//HideWhenOverridden: true,
			////swaplayerpose: {Kneel: "SkirtLower", KneelClosed: "SkirtLower"},
			MorphPoses: {Kneel: "Kneel", KneelClosed: "Kneel"},
			AppendPose: ToMapDupe(["CrotchStrap"]),
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoLower"],
			Invariant: true,
		},
		{ Name: "MageSkirtOver", Layer: "SkirtOverKneel", Pri: 9,
			Poses: ToMap([...KNEELPOSES]),
			//RequirePoses: ToMap(["CrotchStrap"]),
			TieToLayer: "MageSkirt", NoOverride: true,
			InheritColor: "Skirt",
			AppendPose: ToMapDupe(["CrotchStrap"]),
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoLower"],
			//Invariant: true,
		},
	])
});


AddModel({
	Name: "MageCorset",
	TopLevel: false,
	Parent: "CorsetsMisc",
	Parent2: ["MageTop"],
	Folder: "Dress",
	Categories: ["Corsets"],
	AddPose: ["Corset"],
	Layers: ToLayerMap([
		{ Name: "MageCorset", Layer: "Bustier", Pri: 2.1,
			Invariant: true,
			InheritColor: "Base",
			DisplaceAmount: 150,
			DisplaceLayers: ToMap(["CorsetTorso"]),
			DisplacementSprite: "CorsetSquish",
			DisplacementInvariant: true,
		},
		{ Name: "MageCorsetStripes", Layer: "Bustier", Pri: 2,
			Invariant: true,
			TieToLayer: "MageCorset",
			NoOverride: true,
			InheritColor: "Stripes",
		},
	])
});

AddModel({
	Name: "MageBra",
	TopLevel: false,
	Parent: "BrasMisc",
	Parent2: ["MageTop"],
	Folder: "Dress",
	Categories: ["Bras"],
	Layers: ToLayerMap([
		{ Name: "MageBra", Layer: "BraChest", Pri: 7.1,
			Invariant: true,
			InheritColor: "BraBase",
			EraseAmount: 100,
			EraseSprite: "LaceChest", EraseInvariant: true,
			EraseLayers: ToMap(["CorsetBra"]),
		},
		{ Name: "MageBraStripes", Layer: "BraChest", Pri: 7,
			Invariant: true,
			TieToLayer: "MageBra",
			NoOverride: true,
			InheritColor: "BraStripes",
		},
	])
});


AddModel({
	Name: "MageTop",
	Folder: "Dress",
	TopLevel: true,
	Parent: "Mage",
	Categories: ["Tops"],
	Layers: ToLayerMap([
		{ Name: "MageBra", Layer: "SuitChestOver", Pri: 20.1,
			Invariant: true,
			InheritColor: "BraBase",
		},
		{ Name: "MageBraStripes", Layer: "SuitChestOver", Pri: 20,
			Invariant: true,
			TieToLayer: "MageBra",
			NoOverride: true,
			InheritColor: "BraStripes",
		},
		{ Name: "MageCorset", Layer: "Corset", Pri: -10,
			Invariant: true,
			InheritColor: "Base",
			DisplaceAmount: 150,
			DisplaceLayers: ToMap(["CorsetTorso"]),
			DisplacementSprite: "CorsetSquish",
			DisplacementInvariant: true,
		},
		{ Name: "MageCorsetStripes", Layer: "Corset", Pri: -10.1,
			Invariant: true,
			TieToLayer: "MageCorset",
			NoOverride: true,
			InheritColor: "Stripes",
		},
	])
});


AddModel({
	Name: "MageCollar",
	TopLevel: false,
	Parent: "Collars",
	Parent2: ["MageTop"],
	Folder: "Dress",
	Categories: ["Accessories"],
	Layers: ToLayerMap([
		{ Name: "MageCollar", Layer: "NecklaceCharm", Pri: 20.1,
			Invariant: true,
			InheritColor: "BaseMetal",
		},
		{ Name: "MageCollarCrystal", Layer: "NecklaceCharm", Pri: 20,
			Invariant: true,
			TieToLayer: "MageCollar",
			NoOverride: true,
			InheritColor: "Crystal",
		},
		{ Name: "MageCollarHardware", Layer: "NecklaceCharm", Pri: 20,
			Invariant: true,
			TieToLayer: "MageCollar",
			NoOverride: true,
			InheritColor: "Hardware",
		},
	])
});
AddModel({
	Name: "MageCollar2",
	TopLevel: false,
	Parent: "Collars",
	Parent2: ["MageTop"],
	Folder: "Dress",
	Categories: ["Accessories"],
	Layers: ToLayerMap([
		...GetModelLayers("MageCollar"),
		{ Name: "MageCollarTie", Layer: "NecklaceCharm", Pri: 19.9,
			Invariant: true,
			TieToLayer: "MageCollar",
			NoOverride: true,
			InheritColor: "Tie",
		},
	])
});




AddModel({
	Name: "Mage",
	TopLevel: true,
	WardrobeHidden: true,
	Folder: "Dress",
	Categories: ["Uniforms"],
	Layers: ToLayerMap([
		...GetModelLayers("MageTop"),
		...GetModelLayers("MageSkirt"),
		...GetModelLayers("MageCollar2"),
	])
});


AddModel({
	Name: "ChineseDress",
	Folder: "China",
	Parent: "ChineseDress",
	TopLevel: true,
	Categories: ["Tops", "Uniforms"],
	//RemovePoses: ["EncaseTorsoUpper"],
	Layers: ToLayerMap([
		{ Name: "Dress", Layer: "Shirt", Pri: 1,
			InheritColor: "Dress",
			//HideWhenOverridden: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoUpper"],
			HidePoses: ToMap(["EncaseTorsoUpper"]),
			//MorphPoses: {Kneel: "Kneel", KneelClosed: "Kneel",},
		},
		{ Name: "Bra", Layer: "ShirtChest", Pri: 1,
			InheritColor: "Top",
			Poses: ToMap([...ARMPOSES]),
			HideWhenOverridden: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["Chest"],
			Invariant: true,
			HidePoses: ToMap(["EncaseTorsoUpper"]),
			EraseAmount: 100,
			EraseSprite: "LaceChest", EraseInvariant: true,
			EraseLayers: ToMap(["CorsetBra"]),
		},
		{ Name: "Highlights", Layer: "ShirtChest", Pri: 1.1,
			InheritColor: "Highlights",
			TieToLayer: "Bra",
			NoOverride: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["Chest"],
			Invariant: true,
			HidePoses: ToMap(["EncaseTorsoUpper"]),
		},
		{ Name: "DressSkirt", Layer: "Skirt", Pri: -10,
			//NoOverride: true,
			//InheritColor: "Skirt",
			//HideWhenOverridden: true,
			AppendPose: {Hogtie: "CrotchStrap", CrotchStrap: "CrotchStrap"},
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoLower"],
			//swaplayerpose: {Kneel: "SkirtLower", KneelClosed: "SkirtLower"},
			MorphPoses: {Kneel: "Kneel", KneelClosed: "Kneel", Closed: "Closed",},
			HidePoses: ToMap(["EncaseTorsoLower"]),
		},
		{ Name: "DressSkirtOverKneel", Layer: "SkirtOverKneel", Pri: -10,
			Poses: ToMap([...KNEELPOSES]),
			Invariant: true,
			InheritColor: "DressSkirt",
			NoOverride: true,
			//NoOverride: true,
			TieToLayer: "DressSkirt",
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoLower"],
			HidePoses: ToMap(["EncaseTorsoLower"]),
		},
	])
});



AddModel({
	Name: "ChineseBra",
	TopLevel: false,
	Parent: "BrasMisc",
	Parent2: ["ChineseDress"],
	Folder: "China",
	Categories: ["Bras"],
	RemovePoses: ["EncaseTorsoUpper"],
	Layers: ToLayerMap([
		{ Name: "Bra", Layer: "BraChest", Pri: 1,
			InheritColor: "Top",
			Poses: ToMap([...ARMPOSES]),
			HideWhenOverridden: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["Chest"],
			Invariant: true,
			EraseAmount: 100,
			EraseSprite: "LaceChest", EraseInvariant: true,
			EraseLayers: ToMap(["CorsetBra"]),
		},
		{ Name: "Highlights", Layer: "BraChest", Pri: 1.1,
			InheritColor: "Highlights",
			TieToLayer: "Bra",
			NoOverride: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["Chest"],
			Invariant: true,
		},

	])
});

AddModel({
	Name: "ChineseTop",
	Folder: "China",
	Parent: "ChineseDress",
	TopLevel: false,
	Categories: ["Tops"],
	RemovePoses: ["EncaseTorsoUpper"],
	Layers: ToLayerMap([
		{ Name: "Bra", Layer: "ShirtChest", Pri: 1,
			InheritColor: "Top",
			Poses: ToMap([...ARMPOSES]),
			HideWhenOverridden: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["Chest"],
			Invariant: true,
			EraseAmount: 100,
			EraseSprite: "LaceChest", EraseInvariant: true,
			EraseLayers: ToMap(["CorsetBra"]),
		},
		{ Name: "Highlights", Layer: "ShirtChest", Pri: 1.1,
			InheritColor: "Highlights",
			TieToLayer: "Bra",
			NoOverride: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["Chest"],
			Invariant: true,
		},

	])
});




AddModel({
	Name: "BindingDress",
	Folder: "Dress",
	Parent: "Dress",
	TopLevel: true,
	Restraint: true,
	Categories: ["Restraints"],
	//AddPose: ["CrotchStrap"],
	Layers: ToLayerMap([
		//...GetModelLayers("LaceCorset"),
		...GetModelLayers("DressSkirtSplit"),
		...GetModelLayers("LacePanties"),
		...GetModelLayers("MageTop"),
		...GetModelLayers("MageCollar2"),


	])
});
