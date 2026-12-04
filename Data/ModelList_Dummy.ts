/** used for organizational purposes*/
function AddDummyModel(Name: string, Tabs: string[], WardrobePriority?: number) {
	AddModel({
		Name: Name,
		Folder: "",
		TopLevel: true,
		FolderOnly: true,
		WardrobeHidden: true,
		WardrobeTabs: Tabs,
		WardrobePriority: WardrobePriority,
		Categories: [...Tabs],
		Layers: {},
	});
}

AddDummyModel("CyberDoll", ["Uniforms"], -1);
AddDummyModel("LatexTops", ["Tops", "Bras"]);
AddDummyModel("BlousesShirts", ["Tops"]);
AddDummyModel("BustiersCropTops", ["Tops", "Bras"]);
AddDummyModel("Dresses", ["Tops", "Skirts"]);
AddDummyModel("CoatsJackets", ["Tops"]);
AddDummyModel("BrasMisc", ["Bras"]);
AddDummyModel("ChastityBras", ["Bras"]);
AddDummyModel("LatexBottoms", ["Underwear"]);
AddDummyModel("SwimBottoms", ["Underwear"]);
AddDummyModel("ChastityBelts", ["Underwear"]);
AddDummyModel("Bunnysuits", ["Bodysuits"]);
AddDummyModel("Headbands", ["Head", "Cosplay"]);
AddDummyModel("Boots", ["Shoes"]);
AddDummyModel("HeelsLong", ["Shoes"]);
AddDummyModel("HeelsShort", ["Shoes"]);
AddDummyModel("ShoesMisc", ["Shoes"]);
AddDummyModel("GlovesShort", ["Gloves"]);
AddDummyModel("GlovesLong", ["Gloves"]);
AddDummyModel("FashionMittens", ["Gloves"]);
AddDummyModel("GauntletsArmored", ["Gloves", "Armor"]);
AddDummyModel("CorsetsMisc", ["Corsets"]);
AddDummyModel("BeltsSashes", ["Corsets", "Accessories"]);
AddDummyModel("SkirtsShort", ["Skirts"]);
AddDummyModel("SkirtsLong", ["Skirts"]);
AddDummyModel("SkirtsSplit", ["Skirts"]);
AddDummyModel("SkirtsFrilly", ["Skirts"]);
AddDummyModel("SkirtsPlain", ["Skirts"]);
AddDummyModel("SleevesMisc", ["Sleeves"]);
AddDummyModel("HatsMisc", ["Head"]);
AddDummyModel("HairAccessories", ["Head", "Hairstyles"]);
AddDummyModel("HairBows", ["Head", "Hairstyles"]);
AddDummyModel("Collars", ["Accessories"]);
AddDummyModel("WristCuffsFolder", ["Accessories"]);
AddDummyModel("ElbowCuffsFolder", ["Accessories"]);
AddDummyModel("ThighCuffsFolder", ["Accessories"]);
AddDummyModel("AnkleCuffsFolder", ["Accessories"]);
AddDummyModel("BeltsBands", ["Accessories"]);
AddDummyModel("KiguMasks", ["Accessories"]);
AddDummyModel("Festive", ["Accessories"]);
AddDummyModel("Necklaces", ["Accessories"]);
AddDummyModel("Capes", ["Accessories"]);
AddDummyModel("Aprons", ["Accessories"]);
AddDummyModel("Harnesses", ["Accessories"]);
AddDummyModel("Bands", ["Accessories"]);
AddDummyModel("Talismans", ["Accessories"]);
AddDummyModel("BowsRibbons", ["Accessories"]);
AddDummyModel("Eyewear", ["Accessories", "Face"]);
AddDummyModel("Masks", ["Accessories", "Face"]);
