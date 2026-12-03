/**
 * TIPS AND TRICKS FOR CONTRIBUTORS
 * 1) Memorize the layering of body parts. Hands are higher than arms, feet higher than legs
 * 2) Generally you will want to avoid lower pri items on the same layer sticking out on seams if your object is skintight.
 * In general, this is accomplished by having higher priority items cover more of the original
 */


AddModel({
	Name: "LightMaidKnight_Dress",
	TopLevel: false,
	Parent: "Dresses",
	Parent2: ["LightMaidKnight", "SkirtsShort", "SkirtsPlain"],
	Folder: "MaidKnightLight",
	Categories: ["Tops", "Dresses", "Skirts"],
	//RemovePoses: ["EncaseTorsoUpper"],
	Layers: ToLayerMap([
		{ Name: "Dress", Layer: "Shirt", Pri: 3,
			InheritColor: "Dress",
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoUpper"],
			HidePoses: ToMap(["EncaseTorsoUpper", "SkimpyUpper"]),
			MorphPoses: {Kneel: "Kneel", KneelClosed: "Kneel"},
			DisplaceAmount: 125,
			DisplaceLayers: ToMap(["CorsetTorso"]),
			DisplacementSprite: "TightUpperSquish",
			DisplacementInvariant: true,
			Invariant: true,
		},
		{ Name: "DressChest", Layer: "ShirtChest", Pri: 3,
			Poses: ToMap([...ARMPOSES]),
			HideWhenOverridden: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["Chest"],
			HidePoses: ToMap(["EncaseTorsoUpper"]),
			InheritColor: "Dress",
			MorphPoses: {Front: "Boxtie", Crossed: "Boxtie"},
			EraseAmount: 100,
			EraseSprite: "LaceChest", EraseInvariant: true,
			EraseLayers: ToMap(["CorsetBra"]),
		},
		{ Name: "DressSkirt", Layer: "SkirtOver", Pri: 4,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoLower"],
			MorphPoses: {Kneel: "Kneel", KneelClosed: "Kneel", Hogtie: "Hogtie"},
			HidePoses: ToMap(["EncaseTorsoLower"]),
			InheritColor: "Skirt",
			AppendPose: ToMapDupe(["CrotchStrap"]),
		},
		{ Name: "DressSkirtOver", Layer: "SkirtOverOverKneel", Pri: 4,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["TorsoLower"],
			Poses: {Kneel: true, KneelOver: true},
			HidePoses: ToMap(["EncaseTorsoLower"]),
			InheritColor: "Skirt",
			AppendPose: ToMapDupe(["CrotchStrap"]),
		},
		{ Name: "DressDeco", Layer: "SkirtOver", Pri: 4.1,
			//MorphPoses: {Kneel: "Kneel", KneelClosed: "Kneel"},
			NoOverride: true,
			TieToLayer: "DressSkirt",
			SwapLayerPose: {Kneel: "SkirtOverOverKneel", KneelClosed: "SkirtOverOverKneel"},
		},
		{ Name: "DressDecoBack", Layer: "SkirtOver", Pri: 4.1,
			//MorphPoses: {Kneel: "Kneel", KneelClosed: "Kneel"},
			NoOverride: true,
			TieToLayer: "DressSkirt",
		},
	])
});



AddModel({
	Name: "LightMaidKnight_Apron",
	TopLevel: false,
	Parent: "Aprons",
	Parent2: ["LightMaidKnight"],
	Folder: "MaidKnightLight",
	Categories: ["Accessories"],
	Layers: ToLayerMap([
		{ Name: "ApronChest", Layer: "ChestDeco", Pri: -30,
			InheritColor: "Top",
			Poses: ToMap([...ARMPOSES]),
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["Chest"],
			Invariant: true,
			MorphPoses: {
				Boxtie: "Boxtie",
				Wristtie: "Boxtie",
				Crossed: "Crossed",
				Front: "Front",
				Yoked: "Yoked",
				Up: "Up",
			},
		},
		{ Name: "Apron", Layer: "Apron", Pri: 15,
			Poses: ToMap([...LEGPOSES]),
			MorphPoses: {Kneel: "Kneel", KneelClosed: "Kneel", SuspendedHogtie: "", Hogtie: "Hogtie"},
			Invariant: true,
			AppendPose: ToMapDupe(["CrotchStrap"]),
		},
		{ Name: "ApronBack", Layer: "BeltBack", Pri: -15,
			Invariant: true,
			InheritColor: "Back",
		},

	])
});
AddModel({
	Name: "LightMaidKnight_Flower",
	TopLevel: false,
	Parent: "BowsRibbons",
	Parent2: ["LightMaidKnight"],
	Folder: "MaidKnightLight",
	Categories: ["Accessories"],
	Layers: ToLayerMap([
		{ Name: "Flower", Layer: "BeltCharmSide", Pri: 25,
			Invariant: true,
			NoOverride: true,
			HideWhenOverridden: true,
		},
		{ Name: "FlowerLeaves", Layer: "BeltCharmSide", Pri: 24,
			Invariant: true,
			NoOverride: true,
			TieToLayer: "Flower",
		},
	])
});



AddModel({
	Name: "MaidApron",
	TopLevel: false,
	Parent: "Aprons",
	Parent2: ["Maid"],
	Folder: "Maid",
	Categories: ["Accessories"],
	Layers: ToLayerMap([
		{ Name: "Apron", Layer: "Apron", Pri: 30,
			Poses: ToMap([...LEGPOSES]),
			HideWhenOverridden: true,
			MorphPoses: {Kneel: "Kneel", KneelClosed: "Kneel"},
			Invariant: true,
		},
	])
});

AddModel({
	Name: "LightMaidKnight_Bra",
	TopLevel: false,
	Parent: "GothicBra",
	Parent2: ["LightMaidKnight"],
	Folder: "MaidKnightLight",
	Categories: ["Bras"],
	RemovePoses: ["EncaseTorsoUpper"],
	Layers: ToLayerMap([
		{ Name: "DressChest", Layer: "BraChest", Pri: -30,
			InheritColor: "Top",
			Poses: ToMap([...ARMPOSES]),
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["Chest"],
			EraseAmount: 100,
			EraseSprite: "LaceChest", EraseInvariant: true,
			EraseLayers: ToMap(["CorsetBra"]),
			//Invariant: true,
		},

	])
});

AddModel({
	Name: "LightMaidKnight_Top",
	TopLevel: false,
	Parent: "BustiersCropTops",
	Parent2: ["LightMaidKnight"],
	Folder: "MaidKnightLight",
	Categories: ["Tops"],
	RemovePoses: ["EncaseTorsoUpper"],
	Layers: ToLayerMap([
		{ Name: "DressChest", Layer: "ShirtChest", Pri: 25,
			Poses: ToMap([...ARMPOSES]),
			HideWhenOverridden: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["Chest"],
			HidePoses: ToMap(["EncaseTorsoUpper"]),
			InheritColor: "Dress",
			MorphPoses: {Front: "Boxtie", Crossed: "Boxtie"},
			EraseAmount: 100,
			EraseSprite: "LaceChest", EraseInvariant: true,
			EraseLayers: ToMap(["CorsetBra"]),
		},
	])
});


AddModel({
	Name: "LightMaidKnight_SleeveLeft",
	Folder: "MaidKnightLight",
	Parent: "LightMaidKnight",
	TopLevel: false,
	Categories: ["Sleeves"],
	RemovePoses: ["EncaseTorsoUpper"],
	Layers: ToLayerMap([
		{ Name: "ArmLeft", Layer: "SleeveLeft", Pri: 60,
			Poses: ToMap([...ARMPOSES]),
			InheritColor: "SleeveLeft",
			GlobalDefaultOverride: ToMap(["Front", "Crossed"]),
			HideWhenOverridden: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["ArmLeft"],
		},
		{ Name: "ForeArmLeft", Layer: "ForeSleeveLeft", Pri: 60,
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
	Name: "LightMaidKnight_SleeveRight",
	Folder: "MaidKnightLight",
	Parent: "LightMaidKnight",
	TopLevel: false,
	Categories: ["Sleeves"],
	RemovePoses: ["EncaseTorsoUpper"],
	Layers: ToLayerMap([
		{ Name: "ArmRight", Layer: "SleeveRight", Pri: 60,
			Poses: ToMap([...ARMPOSES]),
			InheritColor: "SleeveRight",
			GlobalDefaultOverride: ToMap(["Front", "Crossed"]),
			HideWhenOverridden: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["ArmRight"],
			EraseSprite: "LightMaidRightArmErase",
			EraseLayers: {MaidArmPoofRight: true},
			EraseAmount: 100,
			EraseZBonus: 58600,
			EraseInvariant: true,
		},
		{ Name: "ForeArmRight", Layer: "ForeSleeveRight", Pri: 60,
			Poses: ToMap([...FOREARMPOSES]),
			InheritColor: "SleeveRight",
			GlobalDefaultOverride: ToMap(["Front", "Crossed"]),
			SwapLayerPose: {Crossed: "CrossSleeveRight"},
			HideWhenOverridden: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["ArmRight"],
		},
		{ Name: "ShoulderRight", Layer: "UpSleeveRight", Pri: 60,
			HideWhenOverridden: true,
			InheritColor: "SleeveRight",
			Poses: ToMap([...SHOULDERPOSES]),
		},
	])
});


AddModel({
	Name: "LightMaidKnight_Sleeves",
	TopLevel: false,
	Parent: "SleevesMisc",
	Parent2: ["LightMaidKnight"],
	Folder: "MaidKnightLight",
	Categories: ["Sleeves"],
	Layers: ToLayerMap([
		...GetModelLayers("LightMaidKnight_SleeveLeft"),
		...GetModelLayers("LightMaidKnight_SleeveRight"),
	])
});



AddModel({
	Name: "LightMaidKnight_SockRight",
	Folder: "MaidKnightLight",
	Parent: "LightMaidKnight",
	Categories: ["Socks"],
	TopLevel: false,
	Layers: ToLayerMap([
		{ Name: "SockLeft", Layer: "StockingLeft", Pri: 4,
			Poses: ToMap([...LEGPOSES]),
			GlobalDefaultOverride: ToMap(["Hogtie", "KneelClosed"]),
			DisplaceLayers: {StockingLeft: true,},
			DisplacementSprite: "SockLSquish_Long",
			DisplaceAmount: 10,

		},
		{ Name: "FootSockLeftHogtie", Layer: "SockLeftHogtie", Pri: 4,
			Poses: ToMap(["Hogtie"]),
			InheritColor: "SockLeft",
			Invariant: true,
		},
	])
});
AddModel({
	Name: "LightMaidKnight_SockLeft",
	Folder: "MaidKnightLight",
	Parent: "LightMaidKnight",
	Categories: ["Socks"],
	TopLevel: false,
	Layers: ToLayerMap([
		{ Name: "SockRight", Layer: "StockingRight", Pri: 4,
			Poses: ToMap([...LEGPOSES]),
			GlobalDefaultOverride: ToMap(["Hogtie", "KneelClosed"]),
			DisplaceLayers: {StockingRight: true,},
			DisplacementSprite: "SockRSquish_Long",
			DisplaceAmount: 10,

		},
		{ Name: "FootSockRightKneel", Layer: "SockRightKneel", Pri: 4,
			HidePoses: ToMap(["FeetLinked"]),
			Poses: ToMap(["Kneel"]),
			InheritColor: "SockRight",
			Invariant: true,
		},
	])
});



AddModel({
	Name: "LightMaidKnight_Socks",
	TopLevel: false,
	Parent: "Stockings",
	Parent2: ["LightMaidKnight"],
	Folder: "MaidKnightLight",
	Categories: ["Socks"],
	Layers: ToLayerMap([
		...GetModelLayers("LightMaidKnight_SockLeft"),
		...GetModelLayers("LightMaidKnight_SockRight"),
	])
});


AddModel({
	Name: "LightMaidKnight_GloveLeft",
	Folder: "MaidKnightLight",
	Parent: "LightMaidKnight",
	Categories: ["Gloves"],
	Layers: ToLayerMap([
		{ Name: "GloveLeft", Layer: "GloveLeft", Pri: -4,
			Poses: ToMapSubtract([...ARMPOSES], ["Crossed", "Boxtie"]),
			GlobalDefaultOverride: ToMap(["Front", "Crossed"]),
			SwapLayerPose: {Front: "ForeGloveLeft"},
			HideWhenOverridden: true,
		},
	])
});

AddModel({
	Name: "LightMaidKnight_GloveRight",
	Folder: "MaidKnightLight",
	Parent: "LightMaidKnight",
	Categories: ["Gloves"],
	Layers: ToLayerMap([
		{ Name: "GloveRight", Layer: "GloveRight", Pri: -4,
			Poses: ToMapSubtract([...ARMPOSES], ["Wristtie"]),
			GlobalDefaultOverride: ToMap(["Front", "Crossed"]),
			SwapLayerPose: {Crossed: "CrossGloveRight", Front: "ForeGloveRight"},
			HideWhenOverridden: true,
		},
	])
});


AddModel({
	Name: "LightMaidKnight_Gloves",
	TopLevel: false,
	Parent: "GlovesShort",
	Parent2: ["LightMaidKnight"],
	Folder: "MaidKnightLight",
	Categories: ["Gloves"],
	Layers: ToLayerMap([
		...GetModelLayers("LightMaidKnight_GloveLeft"),
		...GetModelLayers("LightMaidKnight_GloveRight"),
	])
});


AddModel({
	Name: "LightMaidKnight_GuardLeft",
	Folder: "MaidKnightLight",
	Parent: "LightMaidKnight",
	Categories: ["Accessories", "Armor"],
	Layers: ToLayerMap([
		{ Name: "GuardLeft", Layer: "BindWristLeft", Pri: 20,
			Poses: ToMapSubtract([...ARMPOSES], ["Boxtie"]),
			GlobalDefaultOverride: ToMap(["Front", "Crossed"]),
			SwapLayerPose: {Front: "BindForeWristLeft"},
			NoOverride: true,
			HidePoseConditional: [
				["DynamicArmor", "GlovesArmor", "SuppressDynamic"],
			],
			EraseSprite: "GuardLeft",
			ErasePoses: ["Free", "Yoked", "Front"],
			EraseLayers: ToMap(["BindWristLeft"]),
		},
		{ Name: "GuardCuffLeft", Layer: "BindWristLeft", Pri: -20,
			Poses: ToMapSubtract([...ARMPOSES], ["Boxtie"]),
			GlobalDefaultOverride: ToMap(["Front", "Crossed"]),
			SwapLayerPose: {Front: "BindForeWristLeft"},
			HideWhenOverridden: true,
			HidePoseConditional: [
				["DynamicArmor", "GlovesArmor", "SuppressDynamic"],
			],
		},
		{ Name: "GuardCuff2Left", Layer: "BindArmLeft", Pri: -20,
			Poses: ToMapSubtract([...ARMPOSES], ["Boxtie"]),
			GlobalDefaultOverride: ToMap(["Front", "Crossed"]),
			SwapLayerPose: {Front: "BindForeArmLeft"},
			HideWhenOverridden: true,
			HidePoseConditional: [
				["DynamicArmor", "GlovesArmor", "SuppressDynamic"],
			],
		},
	])
});

AddModel({
	Name: "LightMaidKnight_GuardRight",
	Folder: "MaidKnightLight",
	Parent: "LightMaidKnight",
	Categories: ["Accessories", "Armor"],
	Layers: ToLayerMap([
		{ Name: "GuardRight", Layer: "BindWristRight", Pri: 20,
			Poses: ToMapSubtract([...ARMPOSES], ["Wristtie"]),
			GlobalDefaultOverride: ToMap(["Front", "Crossed"]),
			SwapLayerPose: {Crossed: "BindCrossWristRight", Front: "BindForeWristRight"},
			NoOverride: true,
			HidePoseConditional: [
				["DynamicArmor", "GlovesArmor", "SuppressDynamic"],
			],
			EraseSprite: "GuardRight",
			ErasePoses: ["Free", "Yoked", "Front"],
			EraseLayers: ToMap(["BindWristRight"]),
		},
		{ Name: "GuardCuffRight", Layer: "BindWristRight", Pri: -20,
			Poses: ToMapSubtract([...ARMPOSES], ["Wristtie"]),
			GlobalDefaultOverride: ToMap(["Front", "Crossed"]),
			SwapLayerPose: {Crossed: "BindCrossWristRight", Front: "BindForeWristRight"},
			HideWhenOverridden: true,
			HidePoseConditional: [
				["DynamicArmor", "GlovesArmor", "SuppressDynamic"],
			],
		},
		{ Name: "GuardCuff2Right", Layer: "BindArmRight", Pri: -20,
			Poses: ToMapSubtract([...ARMPOSES], ["Wristtie"]),
			GlobalDefaultOverride: ToMap(["Front", "Crossed"]),
			SwapLayerPose: {Crossed: "BindCrossArmRight", Front: "BindForeArmRight"},
			HideWhenOverridden: true,
			HidePoseConditional: [
				["DynamicArmor", "GlovesArmor", "SuppressDynamic"],
			],
		},
	])
});


AddModel({
	Name: "LightMaidKnight_Guards",
	TopLevel: false,
	Parent: "Bands",
	Parent2: ["LightMaidKnight"],
	Folder: "MaidKnightLight",
	Categories: ["Accessories", "Armor"],
	Layers: ToLayerMap([
		...GetModelLayers("LightMaidKnight_GuardLeft"),
		...GetModelLayers("LightMaidKnight_GuardRight"),
	])
});




AddModel({
	Name: "LightMaidKnight_Boots",
	TopLevel: false,
	Parent: "Boots",
	Parent2: ["LightMaidKnight"],
	Folder: "MaidKnightLight",
	Categories: ["Shoes"],
	Layers: ToLayerMap([
		{ Name: "BootLeft", Layer: "ShoeLeft", Pri: 8,
			Poses: ToMap([...LEGPOSES]),
			GlobalDefaultOverride: ToMap(["KneelClosed", "Hogtie"]),
			HideWhenOverridden: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["Feet"],

			DisplacementPosesExclude: ["Hogtie"],
			ErasePosesExclude: ["Hogtie"],

			DisplacementSprite: "Heels2",
			DisplaceAmount: 80,
			DisplaceLayers: ToMap(["Heels"]),
			DisplaceZBonus: 10000,
			EraseInvariant: true,
			EraseMorph: {Spread: "Spread", Closed: "Closed"},
			EraseSprite: "HeelsErase",
			EraseAmount: 100,
			EraseLayers: ToMap(["Heels"]),
			HidePoseConditional: [
				["DynamicArmor", "BootsArmor", "SuppressDynamic"],
			],
		},
		{ Name: "BootRight", Layer: "ShoeRight", Pri: 8,
			Poses: ToMapSubtract([...LEGPOSES], ["Hogtie", "Kneel", "KneelClosed"]),
			HideWhenOverridden: true,
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["Feet"],

			EraseInvariant: true,
			EraseMorph: {Closed: "Closed"},
			EraseSprite: "HeelsRightErase2",
			EraseAmount: 100,
			EraseLayers: ToMap(["HeelRight"]),
			EraseZBonus: 30000,
			HidePoseConditional: [
				["DynamicArmor", "BootsArmor", "SuppressDynamic"],
			],
		},
		{ Name: "BootRightKneel", Layer: "ShoeRightKneel", Pri: 8,
			Poses: ToMap(["Kneel"]),
			Invariant: true,
			InheritColor: "ShoeRight",
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["Feet"],
			HideWhenOverridden: true,
			HidePoseConditional: [
				["DynamicArmor", "BootsArmor", "SuppressDynamic"],
			],
		},
		{ Name: "FootBootLeftHogtie", Layer: "ShoeLeftHogtie", Pri: 8,
			Poses: ToMap(["Hogtie"]),
			Invariant: true,
			InheritColor: "ShoeLeft",
			HidePrefixPose: ["Encase"],	HidePrefixPoseSuffix: ["Feet"],
			HideWhenOverridden: true,
			HidePoseConditional: [
				["DynamicArmor", "BootsArmor", "SuppressDynamic"],
			],
		},
	])
});




AddModel({
	Name: "LightMaidKnight_Pauldron",
	Folder: "MaidKnightLight",
	Parent: "LightMaidKnight",
	Categories: ["Armor"],
	Layers: ToLayerMap([
		{ Name: "PauldronLeft", Layer: "Shoulders", Pri: 150,
			Invariant: true,
			MorphPoses: {
				Yoked: "Yoked",
				Hogtie: "Hogtie",
				Wristtie: "Wristtie",
				Boxtie: "Boxtie",
				Front: "Front",
				Crossed: "Crossed"
			},
			HideWhenOverridden: true,
			HidePoseConditional: [
				["DynamicArmor", "ArmArmor", "SuppressDynamic"],
			],
		},
		{ Name: "PauldronStrap", Layer: "UpperArmStraps", Pri: -30,
			Invariant: true,
			MorphPoses: {
				Yoked: "Yoked",
				Hogtie: "Hogtie",
				Wristtie: "Wristtie",
				Boxtie: "Boxtie",
				Front: "Front",
				Crossed: "Crossed"
			},
			HidePoseConditional: [
				["DynamicArmor", "ArmArmor", "SuppressDynamic"],
			],
		},
	])
});

AddModel({
	Name: "LightMaidKnight",
	TopLevel: true,
	Parent: "LightMaidKnight",
	WardrobeHidden: true,
	Folder: "MaidKnightLight",
	Categories: ["Uniforms"],
	Layers: ToLayerMap([
		...GetModelLayers("LightMaidKnight_Dress"),
		...GetModelLayers("LightMaidKnight_Sleeves"),
		...GetModelLayers("LightMaidKnight_Apron"),
		...GetModelLayers("LightMaidKnight_Flower"),
		...GetModelLayers("LightMaidKnight_Pauldron"),
		...GetModelLayers("LightMaidKnight_Socks"),
		...GetModelLayers("LightMaidKnight_Boots"),
		...GetModelLayers("LightMaidKnight_Guards"),
		...GetModelLayers("LightMaidKnightHairband"),
	])
});