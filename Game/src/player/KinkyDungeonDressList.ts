"use strict";

/**  Outfit resource, uncached  */
let KinkyDungeonOutfitsBase: outfit[] = [
	{name: "OutfitDefault", dress: "Default", shop: false, rarity: 1,},// To avoid breaking saves
	{name: "Default", dress: "Default", shop: false, rarity: 1},
	{name: "LatexPrisoner", dress: "LatexPrisoner", shop: false, rarity: 1},
	{name: "Dungeon", dress: "Dungeon", shop: false, rarity: 1},
	{name: "Prisoner", dress: "Prisoner", shop: false, rarity: 1},
	{name: "Lingerie", dress: "Lingerie", shop: true, rarity: 0},
	{name: "JailUniform", dress: "JailUniform", shop: false, rarity: 1,
		palette: "Jail",
		events: [
			{type: "FactionStealth", trigger: 'calcSneak', mult: 1.2},
			{type: "damageResist", trigger: 'tick', damage: "tickle", power: -0.1},
			{type: "damageResist", trigger: 'tick', damage: "grope", power: -0.1},
		],
	},
	{name: "Bast", dress: "Bast", shop: false, rarity: 1,
		palette: "Bast",
		events: [
			{type: "FactionStealth", trigger: 'calcSneak', mult: 0.9, kind: "Bast"},
			{type: "damageResist", trigger: 'tick', damage: "tickle", power: -0.2},
			{type: "damageResist", trigger: 'tick', damage: "grope", power: -0.2},
		],
	},
	{name: "Bountyhunter", dress: "Bountyhunter", shop: false, rarity: 1,
		palette: "Bountyhunter",
		events: [
			{trigger: "tick", type: "sneakBuff", power: 0.1},
			{type: "FactionStealth", trigger: 'calcSneak', mult: 0.9, kind: "Bountyhunter"},
			{type: "damageResist", trigger: 'tick', damage: "electric", power: 0.2},
			{type: "damageResist", trigger: 'tick', damage: "ice", power: -0.2},
		],},
	{name: "Bikini", dress: "Bikini", shop: true, rarity: 0,
		events: [
			{type: "damageResist", trigger: 'tick', damage: "ice", power: -0.2},
			{type: "damageResist", trigger: 'tick', damage: "tickle", power: -0.2},
			{type: "damageResist", trigger: 'tick', damage: "grope", power: -0.2},
			{type: "damageResist", trigger: 'tick', damage: "acid", power: 0.3},
			{type: "damageResist", trigger: 'tick', damage: "soap", power: 0.3},
		],},
	{name: "Maid", dress: "Maid", shop: false, rarity: 2,
		palette: "Maidforce",
		events: [
			{trigger: "calcEvasion", type: "AccuracyBuff", requiredTag: "mold", power: 10.0},
			{type: "FactionStealth", trigger: 'calcSneak', mult: 0.9, kind: "Maidforce"},
		],},
	{name: "Dragon", dress: "Dragon", shop: false, rarity: 2,
		palette: "Dragon",
		events: [
			{type: "FactionStealth", trigger: 'calcSneak', mult: 0.9, kind: "Dragon"},
			{type: "damageResist", trigger: 'tick', damage: "fire", power: 0.2},
			{type: "armorBuff", trigger: 'tick', power: 0.5},

		],},
	{name: "Elven", dress: "Elven", shop: false, rarity: 2,
		palette: "Elf",
		events: [
			{type: "FactionStealth", trigger: 'calcSneak', mult: 0.9, kind: "Elf"},
			{type: "damageResist", trigger: 'tick', damage: "tickle", power: -0.2},
			{type: "damageResist", trigger: 'tick', damage: "grope", power: -0.2},
			{type: "buff", kind: "Accuracy", trigger: 'tick', power: 0.1},
			{type: "buff", kind: "Evasion", trigger: 'tick', power: 0.1},
		],},
	{name: "Wolfgirl", dress: "Wolfgirl", shop: false, rarity: 2,
		palette: "Nevermere",
		events: [
			{type: "FactionStealth", trigger: 'calcSneak', mult: 0.9, kind: "Nevermere"},
			{type: "damageResist", trigger: 'tick', damage: "electric", power: 0.2},
		],},
	{name: "CyberDoll", dress: "CyberDoll", shop: false, rarity: 3,
		palette: "AncientRobot",
		events: [
			{type: "FactionStealth", trigger: 'calcSneak', mult: 0.9, kind: "AncientRobot"},
			{type: "damageResist", trigger: 'tick', damage: "electric", power: 0.2},
		],},
	{name: "BlueSuitPrison", dress: "BlueSuitPrison", shop: false, rarity: 2,
		palette: "Alchemist",
		events: [
			{type: "FactionStealth", trigger: 'calcSneak', mult: 0.9, kind: "Alchemist"},
			{type: "damageResist", trigger: 'tick', damage: "electric", power: 0.2},
		],},
	{name: "DollSuit", dress: "DollSuit", shop: false, rarity: 2,
		palette: "Dollsmith",
		events: [
			{type: "FactionStealth", trigger: 'calcSneak', mult: 0.9, kind: "Dollsmith"},
			{type: "damageResist", trigger: 'tick', damage: "electric", power: 0.2},
		],},
	{name: "BlueSuit", dress: "BlueSuit", shop: false, rarity: 2,
		palette: "Rubber",
		events: [
			{type: "FactionStealth", trigger: 'calcSneak', mult: 0.9, kind: "Alchemist"},
			{type: "damageResist", trigger: 'tick', damage: "electric", power: 0.2},
			{type: "damageResist", trigger: 'tick', damage: "glue", power: 0.5},
			{type: "damageResist", trigger: 'tick', damage: "acid", power: 0.8},
		],},
	{name: "Obsidian", dress: "Obsidian", shop: false, rarity: 2,
		palette: "Curse",
		events: [
			{type: "FactionStealth", trigger: 'calcSneak', mult: 0.9, kind: "Elemental"},
			{type: "damageResist", trigger: 'tick', damage: "soul", power: -0.3},
			{type: "damageResist", trigger: 'tick', damage: "fire", power: .1},
			{type: "damageResist", trigger: 'tick', damage: "ice", power: .1},
			{type: "damageResist", trigger: 'tick', damage: "acid", power: .1},
			{type: "damageResist", trigger: 'tick', damage: "soap", power: .1},
			{type: "damageResist", trigger: 'tick', damage: "crush", power: .1},
			{type: "damageResist", trigger: 'tick', damage: "electric", power: .1},
			{type: "damageResist", trigger: 'tick', damage: "stun", power: .1},
		],},
	{name: "ElementalDress", dress: "ElementalDress", shop: false, rarity: 2,
		palette: "Elemental",
		events: [
			{type: "FactionStealth", trigger: 'calcSneak', mult: 0.9, kind: "Elemental"},
			{type: "damageResist", trigger: 'tick', damage: "soul", power: -0.3},
			{type: "damageResist", trigger: 'tick', damage: "fire", power: .1},
			{type: "damageResist", trigger: 'tick', damage: "ice", power: .1},
			{type: "damageResist", trigger: 'tick', damage: "acid", power: .1},
			{type: "damageResist", trigger: 'tick', damage: "soap", power: .1},
			{type: "damageResist", trigger: 'tick', damage: "crush", power: .1},
			{type: "damageResist", trigger: 'tick', damage: "electric", power: .1},
			{type: "damageResist", trigger: 'tick', damage: "stun", power: .1},
		],},
];




if (StandalonePatched) {
	KinkyDungeonDefaultDefaultDress = [{"Item":"BanditBoots","Group":"BanditBoots","Color":KDBaseWhite,"Lost":false,"Filters":{"ShoeLeft":{"gamma":1.4000000000000001,"saturation":0.03333333333333333,"contrast":1.5833333333333333,"brightness":1.6833333333333333,"red":1,"green":1,"blue":1,"alpha":1},"ShoeRight":{"gamma":1.4000000000000001,"saturation":0.03333333333333333,"contrast":1.5833333333333333,"brightness":1.6833333333333333,"red":1,"green":1,"blue":1,"alpha":1}}},{"Item":"WitchBlouse","Group":"WitchBlouse","Color":KDBaseWhite,"Lost":false},{"Item":"WitchCorset","Group":"WitchCorset","Color":KDBaseWhite,"Lost":false,"Filters":{"Corset":{"gamma":1.45,"saturation":0.4666666666666667,"contrast":1,"brightness":1,"red":1,"green":1,"blue":1,"alpha":1}}},{"Item":"MaidSkirt","Group":"MaidSkirt","Color":KDBaseWhite,"Lost":false,"Filters":{"Skirt":{"gamma":1,"saturation":0.23333333333333334,"contrast":1,"brightness":1,"red":1,"green":1,"blue":1.55,"alpha":1.0166666666666666}}},{"Item":"MaidSocks","Group":"MaidSocks","Color":KDBaseWhite,"Lost":false,"Filters":{"SockRight":{"gamma":1,"saturation":0,"contrast":1,"brightness":1,"red":1,"green":1,"blue":1,"alpha":1},"SockLeft":{"gamma":1,"saturation":0,"contrast":1,"brightness":1,"red":1,"green":1,"blue":1,"alpha":1}}},{"Item":"StrappyBikini","Group":"StrappyBikini","Color":KDBaseWhite,"Lost":false},{"Item":"LatexBra","Group":"LatexBra","Color":KDBaseWhite,"Lost":false}];

}
