/**
 * TIPS AND TRICKS FOR CONTRIBUTORS
 * 1) Memorize the layering of body parts. Hands are higher than arms, feet higher than legs
 * 2) Generally you will want to avoid lower pri items on the same layer sticking out on seams if your object is skintight.
 * In general, this is accomplished by having higher priority items cover more of the original
 */


AddModel({
	Name: "CyberCuffsWristLeft",
	Folder: "CyberCuffs",
	TopLevel: false,
	Restraint: true,
	Parent: "CuffsArms",
	Categories: ["Restraints","Cuffs"],
	AddPose: ["WristLeft"],
	Filters: {
		Display: {"gamma":1,"saturation":1,"contrast":1.6500000000000001,"brightness":0.8,"red":1,"green":1,"blue":1,"alpha":1},
	},
	Layers: ToLayerMap([
		...GetModelLayers("ShacklesWristLeft", "", "", "BaseMetal", 5.55),
		...GetModelLayers("ShacklesWristLeft", "Screen", "", "Screen", 5.65),
		...GetModelLayers("ShacklesWristLeft", "Display", "", "Display", 5.67),
		...GetModelLayers("ShacklesWristLeft", "Lock", "", "Lock", 5.7),
	])
});
AddModel({
	Name: "CyberCuffsWristRight",
	Folder: "CyberCuffs",
	TopLevel: false,
	Restraint: true,
	Parent: "CuffsArms",
	Categories: ["Restraints","Cuffs"],
	AddPose: ["WristRight"],
	Filters: {
		Display: {"gamma":1,"saturation":1,"contrast":1.6500000000000001,"brightness":0.8,"red":1,"green":1,"blue":1,"alpha":1},
	},
	Layers: ToLayerMap([
		...GetModelLayers("ShacklesWristRight", "", "", "BaseMetal", 5.55),
		...GetModelLayers("ShacklesWristRight", "Screen", "", "Screen", 5.65),
		...GetModelLayers("ShacklesWristRight", "Display", "", "Display", 5.67),
		...GetModelLayers("ShacklesWristRight", "Lock", "", "Lock", 5.7),
	])
});

AddModel({
	Name: "CyberCuffsWrists",
	Folder: "CyberCuffs",
	TopLevel: false,
	Restraint: true,
	Parent: "CuffsArms",
	Categories: ["Restraints","Cuffs"],
	AddPose: ["WristLeft", "WristRight"],
	Filters: {
		Display: {"gamma":1,"saturation":1,"contrast":1.6500000000000001,"brightness":0.8,"red":1,"green":1,"blue":1,"alpha":1},
	},
	Layers: ToLayerMap([
		...GetModelLayers("CyberCuffsWristLeft"),
		...GetModelLayers("CyberCuffsWristRight"),
	])
});



AddModel({
	Name: "CyberCuffsElbowLeft",
	Folder: "CyberCuffs",
	TopLevel: false,
	Restraint: true,
	Parent: "CuffsArms",
	Categories: ["Restraints","Cuffs"],
	AddPose: ["ElbowLeft"],
	Filters: {
		Display: {"gamma":1,"saturation":1,"contrast":1.6500000000000001,"brightness":0.8,"red":1,"green":1,"blue":1,"alpha":1},
	},
	Layers: ToLayerMap([
		...GetModelLayers("ShacklesElbowLeft", "", "", "BaseMetal", 5.55),
		...GetModelLayers("ShacklesElbowLeft", "Screen", "", "Screen", 5.65),
		...GetModelLayers("ShacklesElbowLeft", "Display", "", "Display", 5.67),
		...GetModelLayers("ShacklesElbowLeft", "Lock", "", "Lock", 5.7),
	])
});
AddModel({
	Name: "CyberCuffsElbowRight",
	Folder: "CyberCuffs",
	TopLevel: false,
	Restraint: true,
	Parent: "CuffsArms",
	Categories: ["Restraints","Cuffs"],
	AddPose: ["ElbowRight"],
	Filters: {
		Display: {"gamma":1,"saturation":1,"contrast":1.6500000000000001,"brightness":0.8,"red":1,"green":1,"blue":1,"alpha":1},
	},
	Layers: ToLayerMap([
		...GetModelLayers("ShacklesElbowRight", "", "", "BaseMetal", 5.55),
		...GetModelLayers("ShacklesElbowRight", "Screen", "", "Screen", 5.65),
		...GetModelLayers("ShacklesElbowRight", "Display", "", "Display", 5.67),
		...GetModelLayers("ShacklesElbowRight", "Lock", "", "Lock", 5.7),
	])
});

AddModel({
	Name: "CyberCuffsElbows",
	Folder: "CyberCuffs",
	TopLevel: false,
	Restraint: true,
	Parent: "CuffsArms",
	Categories: ["Restraints","Cuffs"],
	AddPose: ["ElbowLeft", "ElbowRight"],
	Filters: {
		Display: {"gamma":1,"saturation":1,"contrast":1.6500000000000001,"brightness":0.8,"red":1,"green":1,"blue":1,"alpha":1},
	},
	Layers: ToLayerMap([
		...GetModelLayers("CyberCuffsElbowLeft"),
		...GetModelLayers("CyberCuffsElbowRight"),
	])
});

AddModel({
	Name: "CyberCuffsArms",
	Folder: "CyberCuffs",
	TopLevel: true,
	Restraint: true,
	Parent: "Cuffs",
	Categories: ["Restraints","Cuffs"],
	AddPose: ["ElbowLeft", "ElbowRight", "WristLeft", "WristRight"],
	Filters: {
		Display: {"gamma":1,"saturation":1,"contrast":1.6500000000000001,"brightness":0.8,"red":1,"green":1,"blue":1,"alpha":1},
	},
	Layers: ToLayerMap([
		...GetModelLayers("CyberCuffsWrists"),
		...GetModelLayers("CyberCuffsElbows"),
	])
});

AddModel({
	Name: "CyberCuffsAnklesLeft",
	Folder: "CyberCuffs",
	TopLevel: false,
	Restraint: true,
	Parent: "CuffsAnkles",
	Categories: ["Restraints","Cuffs"],
	AddPose: ["AnkleLeft"],
	Filters: {
		Display: {"gamma":1,"saturation":1,"contrast":1.6500000000000001,"brightness":0.8,"red":1,"green":1,"blue":1,"alpha":1},
	},
	Layers: ToLayerMap([
		...GetModelLayers("ShacklesAnklesLeft", "", "", "BaseMetal", 5.55),
		...GetModelLayers("ShacklesAnklesLeft", "Screen", "", "Screen", 5.65),
		...GetModelLayers("ShacklesAnklesLeft", "Display", "", "Display", 5.67),
		...GetModelLayers("ShacklesAnklesLeft", "Lock", "", "Lock", 5.7),
	])
});

AddModel({
	Name: "CyberCuffsAnklesRight",
	Folder: "CyberCuffs",
	TopLevel: false,
	Restraint: true,
	Parent: "CuffsAnkles",
	Categories: ["Restraints","Cuffs"],
	AddPose: ["AnkleRight"],
	Filters: {
		Display: {"gamma":1,"saturation":1,"contrast":1.6500000000000001,"brightness":0.8,"red":1,"green":1,"blue":1,"alpha":1},
	},
	Layers: ToLayerMap([
		...GetModelLayers("ShacklesAnklesRight", "", "", "BaseMetal", 5.55),
		...GetModelLayers("ShacklesAnklesRight", "Screen", "", "Screen", 5.65),
		...GetModelLayers("ShacklesAnklesRight", "Display", "", "Display", 5.67),
		...GetModelLayers("ShacklesAnklesRight", "Lock", "", "Lock", 5.7),
	])
});


AddModel({
	Name: "CyberCuffsAnkles",
	Folder: "CyberCuffs",
	TopLevel: true,
	Restraint: true,
	Categories: ["Restraints","Cuffs"],
	AddPose: ["AnkleRight", "AnkleLeft"],
	Filters: {
		Display: {"gamma":1,"saturation":1,"contrast":1.6500000000000001,"brightness":0.8,"red":1,"green":1,"blue":1,"alpha":1},
	},
	Layers: ToLayerMap([
		...GetModelLayers("CyberCuffsAnklesRight"),
		...GetModelLayers("CyberCuffsAnklesLeft"),
	])
});



AddModel({
	Name: "CyberCuffsThighLeft",
	Folder: "CyberCuffs",
	TopLevel: false,
	Restraint: true,
	Parent: "CuffsThigh",
	Categories: ["Restraints","Cuffs"],
	AddPose: ["ThighLeft"],
	Filters: {
		Display: {"gamma":1,"saturation":1,"contrast":1.6500000000000001,"brightness":0.8,"red":1,"green":1,"blue":1,"alpha":1},
	},
	Layers: ToLayerMap([
		...GetModelLayers("ShacklesThighLeft", "", "", "BaseMetal", 5.55),
		...GetModelLayers("ShacklesThighLeft", "Screen", "", "Screen", 5.65),
		...GetModelLayers("ShacklesThighLeft", "Display", "", "Display", 5.67),
		...GetModelLayers("ShacklesThighLeft", "Lock", "", "Lock", 5.7),
	])
});

AddModel({
	Name: "CyberCuffsThighRight",
	Folder: "CyberCuffs",
	TopLevel: false,
	Restraint: true,
	Parent: "CuffsThigh",
	Categories: ["Restraints","Cuffs"],
	AddPose: ["ThighRight"],
	Filters: {
		Display: {"gamma":1,"saturation":1,"contrast":1.6500000000000001,"brightness":0.8,"red":1,"green":1,"blue":1,"alpha":1},
	},
	Layers: ToLayerMap([
		...GetModelLayers("ShacklesThighRight", "", "", "BaseMetal", 5.55),
		...GetModelLayers("ShacklesThighRight", "Screen", "", "Screen", 5.65),
		...GetModelLayers("ShacklesThighRight", "Display", "", "Display", 5.67),
		...GetModelLayers("ShacklesThighRight", "Lock", "", "Lock", 5.7),
	])
});


AddModel({
	Name: "CyberCuffsThigh",
	Folder: "CyberCuffs",
	TopLevel: true,
	Restraint: true,
	Categories: ["Restraints","Cuffs"],
	AddPose: ["ThighRight", "ThighLeft", "HighCuffs"],
	Filters: {
		Display: {"gamma":1,"saturation":1,"contrast":1.6500000000000001,"brightness":0.8,"red":1,"green":1,"blue":1,"alpha":1},
	},
	Layers: ToLayerMap([
		...GetModelLayers("CyberCuffsThighRight"),
		...GetModelLayers("CyberCuffsThighLeft"),
	])
});


AddModel({
	Name: "NeoCyberCollar",
	Folder: "CyberCuffs",
	TopLevel: true,
	Restraint: true,
	Categories: ["Restraints", "Accessories"],
	Filters: {
		Display: {"gamma":1,"saturation":1,"contrast":1.6500000000000001,"brightness":0.8,"red":1,"green":1,"blue":1,"alpha":1},
	},
	Layers: ToLayerMap([
		...GetModelLayers("IronCollar", "", "", "BaseMetal", 5.55),
		...GetModelLayers("IronCollar", "Screen", "", "Screen", 5.65),
		...GetModelLayers("IronCollar", "Display", "", "Display", 5.67),
		...GetModelLayers("IronCollar", "Lock", "", "Lock", 5.7),
	])
});


AddModel({
	Name: "CyberLinkCollar",
	Folder: "CyberCuffs",
	TopLevel: true,
	Restraint: true,
	Categories: ["Restraints", "Accessories"],
	Filters: {
		Display: {"gamma":1,"saturation":1,"contrast":1.6500000000000001,"brightness":0.8,"red":1,"green":1,"blue":1,"alpha":1},
	},
	Layers: ToLayerMap([
		...GetModelLayers("IronCollar", "Link", "", "BaseMetal", 5.55),
		...GetModelLayers("IronCollar", "ScreenLink", "", "Screen", 5.65),
		...GetModelLayers("IronCollar", "DisplayLink", "", "Display", 5.67),
		...GetModelLayers("IronCollar", "LockLink", "", "Lock", 5.7),
	])
});

AddModel({
	Name: "NeoCyberBelt",
	Folder: "CyberCuffs",
	TopLevel: true,
	Restraint: true,
	Categories: ["Restraints", "Accessories"],
	Filters: {
		Display: {"gamma":1,"saturation":1,"contrast":1.6500000000000001,"brightness":0.8,"red":1,"green":1,"blue":1,"alpha":1},
	},
	Layers: ToLayerMap([
		...GetModelLayers("IronBelt", "", "", "BaseMetal", 5.55),
		...GetModelLayers("IronBelt", "Screen", "", "Screen", 5.65),
		...GetModelLayers("IronBelt", "Display", "", "Display", 5.67),
		...GetModelLayers("IronBelt", "Lock", "", "Lock", 5.7),
	])
});




AddModel({
	Name: "CyberThighLink",
	Folder: "CyberLink",
	TopLevel: true,
	Restraint: true,
	Categories: ["Restraints","Cuffs", "Links"],
	AddPose: ["ThighLink"],
	Layers: ToLayerMap([
		{ Name: "ThighLink", Layer: "BindChainLinksUnderThigh", Pri: 5.1,
			Poses: ToMap(["Spread"]),
			AppendPose: {"WideSpread": "Wide", "HighCuffs": "High"}, // "LowCuffs": "",
			InheritColor: "Tether",
			HideWhenOverridden: true,
		},
		{ Name: "GlowThighLink", Layer: "BindChainLinksUnderThigh", Pri: 5,
			Poses: ToMap(["Spread"]),
			AppendPose: {"WideSpread": "Wide", "HighCuffs": "High"}, // "LowCuffs": "",
			TieToLayer: "ThighLink",
			InheritColor: "Glow",
			NoOverride: true,
		},
	])
});

AddModel({
	Name: "CyberAnkleLink",
	Folder: "CyberLink",
	TopLevel: true,
	Restraint: true,
	Categories: ["Restraints","Cuffs", "Links"],
	AddPose: ["AnkleLink"],
	Layers: ToLayerMap([
		{ Name: "AnkleLink", Layer: "BindChainLinksUnder", Pri: 5.1,
			Poses: ToMap(["Spread"]),
			InheritColor: "Tether",
			HideWhenOverridden: true,
		},
		{ Name: "GlowAnkleLink", Layer: "BindChainLinksUnder", Pri: 5,
			Poses: ToMap(["Spread"]),
			TieToLayer: "AnkleLink",
			InheritColor: "Glow",
			NoOverride: true,
		},
	])
});
AddModel(GetModelFashionVersion("CyberThighLink", true, true, {Parent2: ["CyberDoll"]}));
AddModel(GetModelFashionVersion("CyberAnkleLink", true, true, {Parent2: ["CyberDoll"]}));




AddModel(GetModelFashionVersion("NeoCyberCollar", true, true, {Parent2: ["Collars", "CyberDoll"], WardrobeTabs: ["FashionRestraints"]}));
AddModel(GetModelFashionVersion("CyberLinkCollar", true, true, {Parent2: ["Collars", "CyberDoll"], WardrobeTabs: ["FashionRestraints"]}));
AddModel(GetModelFashionVersion("NeoCyberBelt", true, true, {Parent2: ["BeltsBands", "CyberDoll"], WardrobeTabs: ["FashionRestraints"]}));
AddModel(GetModelFashionVersion("CyberCuffsWristLeft", true));
AddModel(GetModelFashionVersion("CyberCuffsWristRight", true));
AddModel(GetModelFashionVersion("CyberCuffsWrists", true, true, {Parent2: ["WristCuffsFolder"]}));
AddModel(GetModelFashionVersion("CyberCuffsElbowLeft", true));
AddModel(GetModelFashionVersion("CyberCuffsElbowRight", true));
AddModel(GetModelFashionVersion("CyberCuffsElbows", true, true, {Parent2: ["ElbowCuffsFolder"]}));
AddModel(GetModelFashionVersion("CyberCuffsArms", true, true, {Parent2: ["WristCuffsFolder", "ElbowCuffsFolder", "CyberDoll"], WardrobeTabs: ["FashionRestraints"]}));
AddModel(GetModelFashionVersion("CyberCuffsAnklesLeft", true));
AddModel(GetModelFashionVersion("CyberCuffsAnklesRight", true));
AddModel(GetModelFashionVersion("CyberCuffsAnkles", true, true, {Parent2: ["AnkleCuffsFolder", "CyberDoll"], WardrobeTabs: ["FashionRestraints"]}));
AddModel(GetModelFashionVersion("CyberCuffsThighLeft", true));
AddModel(GetModelFashionVersion("CyberCuffsThighRight", true));
AddModel(GetModelFashionVersion("CyberCuffsThigh", true, true, {Parent2: ["ThighCuffsFolder", "CyberDoll"], WardrobeTabs: ["FashionRestraints"]}));