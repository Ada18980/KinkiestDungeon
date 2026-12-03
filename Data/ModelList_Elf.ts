/**
 * TIPS AND TRICKS FOR CONTRIBUTORS
 * 1) Memorize the layering of body parts. Hands are higher than arms, feet higher than legs
 * 2) Generally you will want to avoid lower pri items on the same layer sticking out on seams if your object is skintight.
 * In general, this is accomplished by having higher priority items cover more of the original
 */


AddModel({
	Name: "ElfPanties",
	TopLevel: false,
	Parent: "Panties",
	Parent2: ["Elf"],
	Folder: "Elf",
	Categories: ["Underwear", "Panties"],
	Layers: ToLayerMap([
		{ Name: "Panties", Layer: "Panties", Pri: -30,
			Invariant: true,
			//swaplayerpose: {Kneel: "PantiesLower", KneelClosed: "PantiesLower"},
		},
	])
});
AddModel({
	Name: "ElfTop",
	TopLevel: false,
	Parent: "BustiersCropTops",
	Parent2: ["Elf"],
	Folder: "Elf",
	Categories: ["Underwear", "Panties", "Tops"],
	Layers: ToLayerMap([
		{ Name: "Chest", Layer: "ShirtChest", Pri: 30,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoUpper"],
			Invariant: true,
			InheritColor: "Cloth",
			EraseAmount: 100,
			EraseSprite: "LaceChest", EraseInvariant: true,
			EraseLayers: ToMap(["ShirtCutoffBra"]),
		},
		{ Name: "Bra", Layer: "Shirt", Pri: 30,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoUpper"],
			Invariant: true,
			InheritColor: "Cloth",
		},
	])
});
AddModel({
	Name: "ElfBra",
	TopLevel: false,
	Parent: "BrasMisc",
	Parent2: ["Elf"],
	Folder: "Elf",
	Categories: ["Underwear", "Panties"],
	Layers: ToLayerMap([
		{ Name: "Chest", Layer: "BraChest", Pri: 30,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoUpper"],
			Invariant: true,
			InheritColor: "Cloth",
			EraseAmount: 100,
			EraseSprite: "LaceChest", EraseInvariant: true,
			EraseLayers: ToMap(["CorsetBra"]),
		},
		{ Name: "Bra", Layer: "Bra", Pri: 30,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoUpper"],
			Invariant: true,
			InheritColor: "Cloth",
		},
	])
});

AddModel({
	Name: "ElfCollar",
	TopLevel: false,
	Parent: "Collars",
	Parent2: ["Elf"],
	Folder: "Elf",
	Categories: ["Accessories"],
	Layers: ToLayerMap([
		{ Name: "Collar", Layer: "Collar", Pri: 15,
			Invariant: true,
			HideWhenOverridden: true,
		},

		{ Name: "CollarHardware", Layer: "CollarRing", Pri: -5,
			Invariant: true,
			InheritColor: "Hardware",
			TieToLayer: "Collar",
			NoOverride: true,
			HidePoses: {HideModuleMiddle: true},
			RequirePoses: {Leash: true},
		},
	])
});

AddModel({
	Name: "ElfCollarRestraint",
	Folder: "Elf",
	Parent: "Elf",
	TopLevel: true,
	Restraint: true,
	Categories: ["Accessories"],
	Layers: ToLayerMap([
		{ Name: "Collar", Layer: "Collar", Pri: -10,
			Invariant: true,
			HideWhenOverridden: true,
		},
		{ Name: "CollarHardware", Layer: "CollarRing", Pri: -5,
			Invariant: true,
			InheritColor: "Hardware",
			TieToLayer: "Collar",
			NoOverride: true,
			HidePoses: {HideModuleMiddle: true},
		},
	])
});


AddModel({
	Name: "ElfCirclet",
	TopLevel: false,
	Parent: "HairAccessories",
	Parent2: ["Elf"],
	Folder: "Elf",
	Categories: ["Accessories", "Hairstyles"],
	Layers: ToLayerMap([
		{ Name: "Circlet", Layer: "Circlet", Pri: 20,
			Invariant: true,
			HideWhenOverridden: true,
		},
		{ Name: "Gem", Layer: "Circlet", Pri: 20.1,
			Sprite: "CircletGem",
			Invariant: true,
			NoOverride: true,
			TieToLayer: "Circlet",
			HideWhenOverridden: true,
		},
	])
});

AddModel({
	Name: "ElfSkirtBack",
	TopLevel: false,
	Parent: "SkirtsShort",
	Parent2: ["SkirtsSplit"],
	Folder: "Elf",
	Categories: ["Skirts"],
	AddPoseConditional: {
		EncaseTorsoLower: ["Skirt"]
	},
	Layers: ToLayerMap([
		{ Name: "SkirtBack", Layer: "SkirtBack", Pri: -100,
			Invariant: true,
			MorphPoses: {Kneel: "Kneel", KneelClosed: "Kneel"},
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoLower"],
		},
	])
});

AddModel({
	Name: "ElfSkirt",
	TopLevel: false,
	Parent: "SkirtsShort",
	Parent2: ["Elf", "SkirtsSplit", "SkirtsPlain"],
	Folder: "Elf",
	Categories: ["Skirts"],
	AddPoseConditional: {
		EncaseTorsoLower: ["Skirt"]
	},
	Layers: ToLayerMap([
		{ Name: "Skirt", Layer: "Skirt", Pri: -10,
			//swaplayerpose: {Kneel: "SkirtLower", KneelClosed: "SkirtLower"},
			Invariant: true,
			//HideWhenOverridden: true,
			MorphPoses: {Kneel: "Kneel", KneelClosed: "Kneel"},
			AppendPose: ToMapDupe(["CrotchStrap"]),
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoLower"],
			HidePoses: {"SkimpyLower": true},
		},
		{ Name: "SkirtBand", Layer: "Skirt", Pri: -10.1,
			Invariant: true,
			TieToLayer: "Skirt", NoOverride: true,
			MorphPoses: {Kneel: "Kneel", KneelClosed: "Kneel"},
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoLower"],
		},
		{ Name: "SkirtBack", Layer: "SkirtBack", Pri: 10,
			Invariant: true,
			MorphPoses: {Kneel: "Kneel", KneelClosed: "Kneel"},
			TieToLayer: "Skirt", NoOverride: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoLower"],
		},
	])
});


AddModel({
	Name: "Sandals",
	TopLevel: false,
	Parent: "ShoesMisc",
	Parent2: ["Elf"],
	Folder: "Elf",
	Categories: ["Shoes"],
	Layers: ToLayerMap([
		...GetModelLayers("MaidShoes", undefined, undefined, undefined, -7),
	])
});

AddModel({
	Name: "ElfShoes",
	TopLevel: false,
	Parent: "ShoesMisc",
	Folder: "Elf",
	Categories: ["Shoes"],
	Layers: ToLayerMap([
		...GetModelLayers("Sandals", undefined, undefined, undefined, -7),
		{ Name: "CrystalShoeLeft", Layer: "ShoeLeft", Pri: -6,
			Poses: ToMap(["Closed", "Spread"]),
			TieToLayer: "ShoeLeft", NoOverride: true,
		},
		{ Name: "CrystalShoeRight", Layer: "ShoeRight", Pri: 6,
			Poses: ToMap(["Closed", "Spread"]),
			TieToLayer: "ShoeRight", NoOverride: true,
		},
	])
});



AddModel({
	Name: "ElfBandLeft",
	TopLevel: false,
	Parent: "Bands",
	Parent2: ["ShacklesArms", "ElbowCuffsFolder"],
	WardrobeItemPriority: 1,
	Folder: "Elf",
	Categories: ["Accessories"],
	AddPose: ["ElbowLeft"],
	Layers: ToLayerMap([
		{ Name: "BandLeft", Layer: "BindElbowLeft", Pri: -100,
			Poses: ToMap([...ARMPOSES]),
			SwapLayerPose: {Front: "BindForeElbowLeft", Crossed: "BindCrossElbowLeft", Up: "BindForeElbowLeft"},
			DisplacementSprite: "ElbowCuffLeft",
			DisplaceLayers: ToMap(["Cuffs"]),
			DisplaceAmount: 50,
		},
	])
});
AddModel({
	Name: "ElfBandRight",
	TopLevel: false,
	Parent: "Bands",
	Parent2: ["ShacklesArms", "ElbowCuffsFolder"],
	WardrobeItemPriority: 1,
	Folder: "Elf",
	Categories: ["Accessories"],
	AddPose: ["ElbowRight"],
	Layers: ToLayerMap([
		{ Name: "BandRight", Layer: "BindElbowRight", Pri: -100,
			Poses: ToMap([...ARMPOSES]),
			SwapLayerPose: {Front: "BindForeElbowRight", Crossed: "BindCrossElbowRight", Up: "BindForeElbowRight"},
			MorphPoses: {Crossed: "Front", Front: "Front"},
			DisplacementSprite: "ElbowCuffRight",
			DisplaceLayers: ToMap(["Cuffs"]),
			DisplaceAmount: 100,
		},
	])
});

AddModel({
	Name: "ElfBands",
	TopLevel: false,
	Parent: "Bands",
	Parent2: ["Elf", "ElbowCuffsFolder"],
	WardrobeItemPriority: 1,
	Folder: "Elf",
	Categories: ["Accessories"],
	AddPose: ["ElbowLeft", "ElbowRight"],
	Layers: ToLayerMap([
		...GetModelLayers("ElfBandLeft"),
		...GetModelLayers("ElfBandRight"),
	])
});



AddModel({
	Name: "Elf",
	TopLevel: true,
	WardrobeHidden: true,
	Folder: "Elf",
	Categories: ["Uniforms"],
	Layers: ToLayerMap([
		...GetModelLayers("ElfSkirt"),
		...GetModelLayers("ElfTop"),
		...GetModelLayers("ElfBands"),
		...GetModelLayers("ElfCirclet"),
		...GetModelLayers("ElfShoes"),
		...GetModelLayers("ElfPanties"),
		...GetModelLayers("ElfCollar"),
	])
});