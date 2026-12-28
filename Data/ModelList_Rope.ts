/**
 * TIPS AND TRICKS FOR CONTRIBUTORS
 * 1) Memorize the layering of body parts. Hands are higher than arms, feet higher than legs
 * 2) Generally you will want to avoid lower pri items on the same layer sticking out on seams if your object is skintight.
 * In general, this is accomplished by having higher priority items cover more of the original
 */



AddModel({
	Name: "RopeSuspension",
	Folder: "Rope",
	Parent: "RopeHarness",
	TopLevel: true,
	Restraint: true,
	Categories: ["Restraints", "Rope", "Suspension"],
	AddPose: ["SuspendedHogtie"],
	Layers: ToLayerMap([
		{ Name: "Suspension", Layer: "FurnitureBack", Pri: 10,
			Invariant: true,
			InheritColor: "Rope",
			NoOverride: true,
		},
		{ Name: "Belt", Layer: "BeltBondage", Pri: 0,
			Invariant: true,
			DisplacementSprite: "BeltSquish",
			DisplaceLayers: ToMap(["RopeCalf"]),
			InheritColor: "Rope",
			NoOverride: true,
		},

	])
});

AddModel({
	Name: "RopeCrosstie1",
	Folder: "Rope",
	Parent: "RopeHarness",
	TopLevel: false,
	Restraint: true,
	Categories: ["Restraints", "Rope"],
	AddPose: ["Crossties"],
	Layers: ToLayerMap([
		{ Name: "ArmStrap", Layer: "StrapsUnderbustOver", Pri: 0,
			Poses: ToMap(["Crossed"]),
			MorphPoses: {Crossed:"Crossed"},
			DisplacementSprite: "ArmStrap",
			DisplaceAmount: 125,
			DisplacementMorph: {Crossed:"Crossed"},
			DisplaceLayers: ToMap(["Rope1"]),
			InheritColor: "Rope",
			NoOverride: true,
		},
		{ Name: "Arm1", Layer: "StrapsUnderbust", Pri: 0,
			Poses: ToMap(["Boxtie", "Wristtie"]),
			DisplacementSprite: "Arm1Squish",
			DisplaceAmount: 125,
			DisplaceLayers: ToMap(["Rope1"]),
			InheritColor: "Rope",
			NoOverride: true,
		},
		{ Name: "ForeArm1", Layer: "BindArmLeft", Pri: 0,
			Poses: ToMap(["Wristtie"]),
			DisplacementSprite: "ForeArm1Squish",
			DisplaceLayers: ToMap(["Rope1"]),
			InheritColor: "Rope",
			NoOverride: true,
		},
	])
});
AddModel({
	Name: "RopeBoxtie1",
	Folder: "Rope",
	Parent: "RopeHarness",
	TopLevel: false,
	Restraint: true,
	Categories: ["Restraints", "Rope"],
	AddPose: ["Boxties"],
	Layers: ToLayerMap([
		...GetModelLayers("RopeCrosstie1"),
	])
});


AddModel({
	Name: "RopeWristtie1",
	Folder: "Rope",
	Parent: "RopeHarness",
	TopLevel: false,
	Restraint: true,
	Categories: ["Restraints", "Rope"],
	AddPose: ["Wristties"],
	Layers: ToLayerMap([
		...GetModelLayers("RopeCrosstie1"),
	])
});

// Cosmetic only
AddModel({
	Name: "RopeChestStraps1",
	Folder: "Rope",
	Parent: "RopeHarness",
	TopLevel: false,
	Restraint: true,
	Categories: ["Restraints", "Rope"],
	AddPose: ["RopesLower"],
	Layers: ToLayerMap([
		/*{ Name: "Arm1", Layer: "StrapsUnderbustOver", Pri: 0,
			Poses: ToMap(["Boxtie", "Wristtie", "Crossed"]),
			DisplacementSprite: "Arm1Squish",
			DisplaceAmount: 125,
			DisplaceLayers: ToMap(["Rope1"]),
		},*/
		/*{ Name: "Arm1Over", Layer: "StrapsUnderbustOver", Pri: 0,
			Poses: ToMap(["Boxtie", "Wristtie"]),
		},*/
		/*{ Name: "Arm1", Layer: "StrapsUnderbust", Pri: 0,
			Poses: ToMap(["Boxtie", "Wristtie"]),
			DisplacementSprite: "Arm1Squish",
			DisplaceAmount: 125,
			DisplaceLayers: ToMap(["Rope1"]),
			InheritColor: "Rope",
		},*/
		{ Name: "Arm2", Layer: "ChestStraps", Pri: 0,
			Poses: ToMap(["Boxtie", "Wristtie", "Crossed"]),
			DisplacementSprite: "Arm2Squish",
			DisplaceAmount: 125,
			DisplaceLayers: ToMap(["Rope1"]),
			InheritColor: "Rope",
			NoOverride: true,
		},
		{ Name: "ForeArm2", Layer: "BindArmLeft", Pri: 0,
			Poses: ToMap(["Wristtie"]),
			DisplacementSprite: "ForeArm2Squish",
			DisplaceLayers: ToMap(["Rope1"]),
			InheritColor: "Rope",
			NoOverride: true,
		},
	])
});


AddModel({
	Name: "RopeBoxtie2",
	Folder: "Rope",
	Parent: "RopeHarness",
	TopLevel: false,
	Restraint: true,
	Categories: ["Restraints", "Rope"],
	AddPose: ["Boxties"],
	Layers: ToLayerMap([
		...GetModelLayers("RopeBoxtie1"),
		...GetModelLayers("RopeChestStraps1"),
	])
});
AddModel({
	Name: "RopeWristtie2",
	Folder: "Rope",
	Parent: "RopeHarness",
	TopLevel: false,
	Restraint: true,
	Categories: ["Restraints", "Rope"],
	AddPose: ["Wristties"],
	Layers: ToLayerMap([
		...GetModelLayers("RopeWristtie1"),
		...GetModelLayers("RopeChestStraps1"),
	])
});

AddModel({
	Name: "RopeChestStraps2",
	Folder: "Rope",
	Parent: "RopeHarness",
	TopLevel: false,
	Restraint: true,
	Categories: ["Restraints", "Rope"],
	AddPose: ["RopesUpper"],
	Layers: ToLayerMap([
		/*{ Name: "Arm2", Layer: "ChestStraps", Pri: 0,
			Poses: ToMap(["Boxtie", "Wristtie", "Crossed"]),
			DisplacementSprite: "Arm2Squish",
			DisplaceAmount: 125,
			DisplaceLayers: ToMap(["Rope1"]),
		},
		{ Name: "ForeArm2", Layer: "LowerArmBondageLeft", Pri: 0,
			Poses: ToMap(["Wristtie"]),
			DisplacementSprite: "ForeArm2Squish",
			DisplaceLayers: ToMap(["Rope1"]),
		},*/
		{ Name: "ArmHarness", Layer: "ChestStraps", Pri: -1,
			Poses: ToMapSubtract([...ARMPOSES], ["Up"]),
			DisplacementSprite: "ArmHarnessSquish",
			DisplaceLayers: ToMap(["Rope1"]),
			Invariant: true,
			InheritColor: "Rope",
			NoOverride: true,
		},
		{ Name: "ArmStrapHarness", Layer: "ChestStraps", Pri: -2,
			Poses: ToMap(["Crossed"]),
			MorphPoses: {Crossed:"Crossed"},
			InheritColor: "Rope",
			NoOverride: true,
		},
		{ Name: "ArmHarnessUp", Sprite: "ArmHarness", Layer: "ChestStraps", Pri: -1,
			Poses: ToMap([...ARMPOSES]),
			Invariant: true,
			InheritColor: "Rope",
			NoOverride: true,
		},
	])
});


AddModel({
	Name: "RopeBoxtie3",
	Folder: "Rope",
	Parent: "RopeHarness",
	TopLevel: false,
	Restraint: true,
	Categories: ["Restraints", "Rope"],
	AddPose: ["Boxties"],
	Layers: ToLayerMap([
		...GetModelLayers("RopeBoxtie2"),
		...GetModelLayers("RopeChestStraps2"),
	])
});
AddModel({
	Name: "RopeWristtie3",
	Folder: "Rope",
	Parent: "RopeHarness",
	TopLevel: false,
	Restraint: true,
	Categories: ["Restraints", "Rope"],
	AddPose: ["Wristties"],
	Layers: ToLayerMap([
		...GetModelLayers("RopeWristtie2"),
		...GetModelLayers("RopeChestStraps2"),
	])
});


AddModel({
	Name: "RopeCuffs",
	Folder: "Rope",
	Parent: "RopeHarness",
	TopLevel: false,
	Restraint: true,
	Categories: ["Restraints", "Rope"],
	AddPose: ["Handcuffed"],
	Layers: ToLayerMap([
		{ Name: "Cuffs", Layer: "ForeWrists", Pri: 0,
			Poses: ToMap(["Front", "Crossed"]),
			GlobalDefaultOverride: ToMap(["Front", "Crossed"]),
			SwapLayerPose: {Crossed: "StrapsUnderbustOver"},
			DisplacementSprite: "CuffsSquish",
			DisplaceLayers: ToMap(["RopeFore"]),
			InheritColor: "Rope",
			NoOverride: true,
		},
	])
});

AddModel({
	Name: "RopeBelt",
	Folder: "Rope",
	Parent: "RopeHarness",
	TopLevel: false,
	Restraint: true,
	Categories: ["Restraints", "Rope"],
	Layers: ToLayerMap([
		{ Name: "Belt", Layer: "BeltBondage", Pri: 0,
			Invariant: true,
			DisplacementSprite: "BeltSquish",
			DisplaceLayers: ToMap(["RopeCalf"]),
			InheritColor: "Rope",
			NoOverride: true,
		},
	])
});

AddModel({
	Name: "RopeHarness",
	Folder: "Rope",
	Parent: "Rope",
	TopLevel: true,
	Restraint: true,
	Categories: ["Restraints", "Rope"],
	AddPose: ["CrotchStrap", "Chesttied"],
	Layers: ToLayerMap([
		{ Name: "Harness", Layer: "HarnessOver", Pri: 0,
			//MorphPoses: {Kneel: "Kneel", KneelClosed: "Kneel"},
			Invariant: true,
			DisplacementInvariant: true,
			DisplacementSprite: "HarnessSquish",
			DisplaceAmount: 100,
			DisplaceLayers: ToMap(["RopeTorso"]),
			InheritColor: "Rope",
		},
		{ Name: "HarnessLower", Layer: "HarnessMid", Pri: -50,
			Invariant: true,
			DisplacementInvariant: true,
			DisplacementSprite: "HarnessSquishLower",
			DisplaceAmount: 100,
			DisplaceLayers: ToMap(["RopeTorso"]),
			InheritColor: "Rope",
		},
		{ Name: "HarnessLowerStrap", Layer: "HarnessMid", Pri: -50.1,
			//SwapLayerPose: {Kneel: "HarnessLower", KneelClosed: "HarnessLower"},
			Invariant: true,
			InheritColor: "Rope",
		},
	])
});
AddModel({
	Name: "RopeCrotch",
	Folder: "Rope",
	Parent: "RopeHarness",
	TopLevel: false,
	Restraint: true,
	Categories: ["Restraints", "Rope"],
	AddPoseConditional: {
		OptionCrotchRope: ["CrotchStrap"],
	},
	AddPoseIf: {
		//ChastityBelt: ["OptionCrotchRope"],
	},
	Layers: ToLayerMap([
		{ Name: "Crotchrope", Layer: "HarnessMid", Pri: -100,
			//MorphPoses: {Kneel: "Kneel", KneelClosed: "Kneel"},
			SwapLayerPose: {OptionCrotchRope: "CrotchRope"},
			Invariant: true,
			DisplacementInvariant: true,
			DisplacementSprite: "CrotchropeSquished",
			DisplaceLayers: ToMap(["RopeTorso"]),
			InheritColor: "Rope",

		},
		{ Name: "CrotchropeStrap", Layer: "HarnessMid", Pri: -101,
			//SwapLayerPose: {Kneel: "HarnessLower", KneelClosed: "HarnessLower"},
			SwapLayerPose: {OptionCrotchRope: "CrotchRope"},
			Invariant: true,
			InheritColor: "Rope",
		},
	])
});

AddModel({
	Name: "RopeToes",
	Folder: "Rope",
	Parent: "RopeHarness",
	TopLevel: false,
	Restraint: true,
	Categories: ["Restraints", "Rope"],
	AddPose: ["FeetLinked"],
	Layers: ToLayerMap([
		{ Name: "Toe", Layer: "OverShoes", Pri: 104,
			Poses: ToMap(["Closed"]),
			CrossHideOverride: true,
			HideOverrideLayerMulti: ["ToeTie"],
			HideWhenOverridden: true,
			InheritColor: "Rope",
			NoOverride: true,
		},
	])
});

AddModel({
	Name: "RopeFeet",
	Folder: "Rope",
	Parent: "RopeHarness",
	TopLevel: false,
	Restraint: true,
	Categories: ["Restraints", "Rope"],
	AddPose: ["FeetLinked", "RopesAnkle"],
	Layers: ToLayerMap([
		{ Name: "Ankles", Layer: "OverShoes", Pri: 11,
			Poses: ToMap(["Closed", "KneelClosed"]),
			DisplacementSprite: "AnklesSquish",
			DisplaceAmount: 50,
			DisplaceLayers: ToMap(["RopeCalf"]),
			AppendPose: {WrapFeet: "Over"},
			NoAppendDisplacement: true,
			InheritColor: "Rope",
			NoOverride: true,
		},
	])
});

AddModel(GetModelWithExtraLayers("RopeFeetHeavy", "RopeFeet", [
	...GetModelLayers("RopeToes"),
], "RopeHarness", false));


AddModel({
	Name: "RopeAnkles1",
	Folder: "Rope",
	Parent: "RopeHarness",
	TopLevel: false,
	Restraint: true,
	Categories: ["Restraints", "Rope"],
	AddPose: ["FeetLinked", "RopesAnkle"],
	Layers: ToLayerMap([
		{ Name: "Calf1", Layer: "Ankles1", Pri: 1,
			Poses: ToMap(["Closed", "KneelClosed"]),
			GlobalDefaultOverride: ToMap(["KneelClosed"]),
			DisplacementSprite: "Calf1Squish",
			DisplaceAmount: 50,
			DisplaceLayers: ToMap(["RopeCalf"]),
			AppendPose: {WrapAnkles: "Over"},
			NoAppendDisplacement: true,
			InheritColor: "Rope",
			NoOverride: true,
		},
	])
});

AddModel(GetModelWithDifferentLayers("RopeAnkles2", "RopeAnkles1", [
	{ Name: "Calf2", Layer: "Ankles2", Pri: 1,
		Poses: ToMap(["Closed", "KneelClosed", "Hogtie"]),
		GlobalDefaultOverride: ToMap(["KneelClosed", "Hogtie"]),
		DisplacementSprite: "Calf2Squish",
		DisplaceAmount: 50,
		DisplaceLayers: ToMap(["RopeCalf"]),
		AppendPose: {WrapAnkles: "Over"},
		NoAppendDisplacement: true,
		InheritColor: "Rope",
		NoOverride: true,
	},
], "RopeHarness", false));


AddModel(GetModelWithDifferentLayers("RopeAnkles3", "RopeAnkles2", [
	{ Name: "Calf3", Layer: "Ankles3", Pri: 1,
		Poses: ToMap(["Closed", "KneelClosed", "Hogtie"]),
		GlobalDefaultOverride: ToMap(["KneelClosed", "Hogtie"]),
		DisplacementSprite: "Calf3Squish",
		DisplaceAmount: 50,
		DisplaceLayers: ToMap(["RopeCalf"]),
		AppendPose: {WrapAnkles: "Over"},
		NoAppendDisplacement: true,
		InheritColor: "Rope",
		NoOverride: true,
	},
], "RopeHarness", false));



AddModel({
	Name: "RopeLegs1",
	Folder: "Rope",
	Parent: "RopeHarness",
	TopLevel: false,
	Restraint: true,
	Categories: ["Restraints", "Rope"],
	AddPose: ["FeetLinked"],
	Layers: ToLayerMap([
		{ Name: "Thigh1", Layer: "Thighs1", Pri: 0,
			Poses: ToMap(["Closed", "KneelClosed", "Hogtie"]),
			GlobalDefaultOverride: ToMap(["KneelClosed"]),
			DisplacementMorph: {Hogtie: "Hogtie"},
			DisplacementSprite: "Thigh1Squish",
			DisplaceAmount: 50,
			DisplaceLayers: ToMap(["RopeThighs"]),
			AppendPose: {WrapLegs: "Over"},
			NoAppendDisplacement: true,
			InheritColor: "Rope",
			NoOverride: true,
		},
		{ Name: "RightThigh1", Layer: "RightThighs1", Pri: 0,
			Poses: ToMap(["KneelClosed"]),
			GlobalDefaultOverride: ToMap(["KneelClosed"]),
			InheritColor: "Rope",
			NoOverride: true,
		},
	])
});

AddModel(GetModelWithDifferentLayers("RopeLegs2", "RopeLegs1", [
	{ Name: "Thigh2", Layer: "Thighs2", Pri: 0,
		Poses: ToMap(["Closed", "KneelClosed", "Hogtie"]),
		GlobalDefaultOverride: ToMap(["KneelClosed"]),
		DisplacementMorph: {Hogtie: "Hogtie"},
		DisplacementSprite: "Thigh2Squish",
		DisplaceAmount: 50,
		DisplaceLayers: ToMap(["RopeThighs"]),
		AppendPose: {WrapLegs: "Over"},
		NoAppendDisplacement: true,
		InheritColor: "Rope",
		NoOverride: true,
	},
	{ Name: "RightThigh2", Layer: "RightThighs2", Pri: 0,
		Poses: ToMap(["KneelClosed"]),
		GlobalDefaultOverride: ToMap(["KneelClosed"]),
		InheritColor: "Rope",
		NoOverride: true,
	},
], "RopeHarness", false));


AddModel(GetModelWithDifferentLayers("RopeLegs3", "RopeLegs2", [
	{ Name: "Thigh3", Layer: "Thighs3", Pri: 1,
		Poses: ToMap(["Closed", "KneelClosed", "Hogtie"]),
		GlobalDefaultOverride: ToMap(["KneelClosed"]),
		DisplacementMorph: {Hogtie: "Hogtie"},
		DisplacementSprite: "Thigh3Squish",
		DisplaceAmount: 50,
		DisplaceLayers: ToMap(["RopeThighs"]),
		AppendPose: {WrapLegs: "Over"},
		NoAppendDisplacement: true,
		InheritColor: "Rope",
		NoOverride: true,
	},
	{ Name: "RightThigh3", Layer: "RightThighs3", Pri: 0,
		Poses: ToMap(["KneelClosed"]),
		GlobalDefaultOverride: ToMap(["KneelClosed"]),
		InheritColor: "Rope",
		NoOverride: true,
	},
], "RopeHarness", false));


AddModel(GetModelFashionVersion("RopeHarness", true));
AddModel(GetModelFashionVersion("RopeCrotch", true));
AddModel(GetModelFashionVersion("RopeChestStraps2", true));