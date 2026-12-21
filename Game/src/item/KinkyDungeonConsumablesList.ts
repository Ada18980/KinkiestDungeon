"use strict";

let KDMaxRarity = 10; // By normal means

let KinkyDungeonConsumables: Record<string, consumable> = {
	"PotionMana" : {name: "PotionMana", potion: true, costMod: 0.5, rarity: 0, shop: true, type: "restore", mp_instant: 5, mpool_instant: 0, mp_gradual: 0, scaleWithMaxMP: true, gagFloor: 0.5, duration: 0, sfx: "PotionDrink"},
	"ManaOrb" : {name: "ManaOrb", noHands: true, rarity: 2, shop: true, type: "restore", mp_instant: 0, mpool_instant: 20, mp_gradual: 0, scaleWithMaxMP: false, duration: 0, sfx: "Invis"},
	"PotionWill" : {name: "PotionWill", potion: true, rarity: 1, shop: true, type: "restore", wp_instant: 2.5, wp_gradual: 0, scaleWithMaxWP: true, duration: 0, gagFloor: 0.5, sfx: "PotionDrink"},
	"PotionStamina" : {name: "PotionStamina", potion: true, rarity: 1, shop: true, type: "restore", sp_instant: 5, sp_gradual: 25, scaleWithMaxSP: true, duration: 25, gagFloor: 0.5, sfx: "PotionDrink"},
	"PotionFrigid" : {name: "PotionFrigid", potion: true, rarity: 1, costMod: 1, shop: true, type: "restore", ap_instant: -10, ap_gradual: -20, duration: 50, arousalRatio: 1.0, gagFloor: 0.5, sfx: "PotionDrink"},
	"SmokeBomb" : {name: "SmokeBomb", noHands: true, rarity: 2, costMod: -1, shop: false, noConsumeOnUse: true, type: "targetspell", sfx: "FireSpell", spell: "SmokeBomb"},
	"FlashBomb" : {name: "FlashBomb", noHands: true, rarity: 3, costMod: -1, shop: false, noConsumeOnUse: true, type: "targetspell", sfx: "FireSpell", spell: "FlashBomb"},
	"Flashbang" : {name: "Flashbang", noHands: true, rarity: 4, costMod: -1, shop: false, noConsumeOnUse: true, type: "targetspell", sfx: "FireSpell", spell: "Flashbang"},
	"PotionInvisibility" : {name: "PotionInvisibility", potion: true, itemEffect: "PotionDrink", contains: "Invisibility", pour: true, noConfirmDump: true, taste: 1,
		suspicious: -25,
		rarity: 3, costMod: -1, shop: true, type: "target", gagFloor: 0.5, spell: "Invisibility", sfx: "PotionDrink"},

	"PotionStrength" : {name: "PotionStrength", potion: true, itemEffect: "PotionDrink",
		contains: "Strength", suspicious: -25, taste: 1,
		rarity: 2, shop: true, type: "target", gagFloor: 0.5, sfx: "PotionDrink"},


		
	"PotionHumanity" : {name: "PotionHumanity", potion: true, itemEffect: "PotionDrink",
		contains: "Humanity", needMouth: true, suspicious: -50,
		rarity: 5, shop: false, type: "target", sfx: "PotionDrink"},




	"Ectoplasm" : {name: "Ectoplasm", noHands: true,
		maxInventory: 100,
		rarity: 1, shop: false, type: "spell", spell: "LesserInvisibility", sfx: "Invis"},
	"Gunpowder" : {name: "Gunpowder", rarity: 1,
		maxInventory: 100, shop: true, useQuantity: 1, noConsumeOnUse: true, type: "targetspell", spell: "Gunpowder", sfx: "FireSpell"},
	"EarthRune" : {name: "EarthRune", rarity: 2, costMod: -1, shop: false, type: "spell", spell: "Earthrune", sfx: "HeavySwing"},
	"RopeRune" : {name: "RopeRune", rarity: 2, costMod: -1, shop: false, type: "spell", spell: "EnchantRope", sfx: "HeavySwing"},
	"WaterRune" : {name: "WaterRune", rarity: 2, costMod: -1, shop: false, type: "spell", spell: "WaterRune", sfx: "HeavySwing"},
	"Bola" : {name: "Bola", rarity: 0, costMod: -1,
		maxInventory: 25, shop: false, useQuantity: 1, noConsumeOnUse: true, type: "targetspell", spell: "PlayerBola"},
	"LeashItem" : {name: "LeashItem",
		maxInventory: 5, rarity: 2, costMod: -2, shop: true, useQuantity: 0, noConsumeOnUse: true, type: "targetspell", spell: "LeashSpell"},
	"IceRune" : {name: "IceRune", rarity: 2, costMod: -1, shop: false, type: "spell", spell: "Icerune", sfx: "Freeze"},
	"Bomb" : {name: "Bomb", rarity: 1, costMod: -1,
		maxInventory: 25, shop: false, type: "spell", spell: "BombItem", sfx: "FireSpell"},
	"Dynamite" : {name: "Dynamite", rarity: 2, costMod: -1, shop: false, type: "spell", spell: "DynamiteItem", sfx: "FireSpell"},
	"C4" : {name: "C4", rarity: 3,
		maxInventory: 5,
		costMod: -1, shop: false, type: "spell", spell: "C4Item", sfx: "FireSpell"},
	"ElfCrystal" : {name: "ElfCrystal", noHands: true, rarity: 3, costMod: -1, shop: false, type: "spell", spell: "Slippery", sfx: "MagicSlash"},
	"EnchantedGrinder" : {name: "EnchantedGrinder", noHands: true, rarity: 4, shop: true, type: "spell", spell: "Cutting", sfx: "Laser"},
	"MistressKey" : {name: "MistressKey", rarity: 8, costMod: -1, shop: false, type: "goldKey"},
	"AncientPowerSource" : {name: "AncientPowerSource", noHands: true, rarity: 4, costMod: -2, shop: true, type: "charge", amount: 0.250},
	"AncientPowerSourceSpent" : {name: "AncientPowerSourceSpent", noHands: true, rarity: 3, costMod: -3, shop: false, type: "recharge"},
	"ScrollArms" : {name: "ScrollArms", sub: 0.25, noHands: true, rarity: 2, costMod: 1, shop: true, type: "buff", buff: "NoArmsComp", duration: 12, power: 1, aura: "#aaffaa", sfx: "FireSpell"},
	"ScrollVerbal" : {name: "ScrollVerbal", sub: 0.25, noHands: true, rarity: 2, costMod: 1, shop: true, type: "buff", buff: "NoVerbalComp", duration: 12, power: 1, aura: "#aaaaff", sfx: "FireSpell"},
	"ScrollLegs" : {name: "ScrollLegs", sub: 0.25, noHands: true, rarity: 2, costMod: 1, shop: true, type: "buff", buff: "NoLegsComp", duration: 12, power: 1, aura: "#ffaaaa", sfx: "FireSpell"},
	"ScrollPurity" : {name: "ScrollPurity", isSubby: true, sub: 0.20, noHands: true, rarity: 4, shop: true, type: "shrineRemove", shrine: "Vibes", sfx: "FireSpell"},

	"DollID" : {name: "DollID", rarity: 0, shop: false,
		maxInventory: 20, type: "dollID", noHands: true, sfx: "FutureLock", noConsumeOnUse: true},
	"KeyCard" : {name: "KeyCard", tags: ["key"], rarity: 1, shop: false,
		maxInventory: 20, type: "KeyCard", noHands: true, sfx: "FutureLock", noConsumeOnUse: true},
	"CuffKeys" : {name: "CuffKeys", sneakChance: 0.1, rarity: 1, sub: 0.25, shop: false, type: "CuffKeys", noConsumeOnUse: true},
	"Pick" : {name: "Pick", sneakChance: 0.15, rarity: 0, sub: 0.25, shop: false,
		maxInventory: 20,
		type: "Lockpick", noConsumeOnUse: true},
	"RedKey" : {name: "RedKey", sneakChance: 0.1, rarity: 1, sub: 0.25,
		maxInventory: 20,
		shop: false, type: "RedKey", noConsumeOnUse: true},
	"BlueKey" : {name: "BlueKey", rarity: 2, costMod: 2, shop: false, type: "BlueKey", noConsumeOnUse: true},
	"Snuffer" : {name: "Snuffer", rarity: 3, costMod: -1,
		maxInventory: 1, shop: true, type: "Snuffer", noConsumeOnUse: true},
	"SackOfSacks" : {name: "SackOfSacks", rarity: 3,
		maxInventory: 1, costMod: -2, shop: true, type: "SackOfSacks", noConsumeOnUse: true},
	"DiscPick" : {name: "DiscPick", rarity: 4, costMod: -1,
		maxInventory: 5, sub: 0.2, shop: true, type: "DiscPick", noConsumeOnUse: true, uniqueTags: ["pick"]},

	"UniversalSolvent" : {name: "UniversalSolvent", rarity: 5,
		latexsolvent: 10, shop: true, useQuantity: 1, noConsumeOnUse: true, type: "targetspell",
		spell: "UniversalSolvent", sfx: "PotionDrink"},

	"DivineTear" : {name: "DivineTear", rarity: 6, sub: 0.05, shop: true, delay: 3, power: 10, noHands: true, duration: 0, sfx: "Cookie", type: "RemoveCurseOrHex", noConsumeOnUse: true},
};

// Separate for organizational purposes
let KDCookies: Record<string, consumable> = {
	"Cookie" : {name: "Cookie", tags: ["food", "will"], rarity: 0, food: true, shop: true, itemEffect: "BakeryEat", contains: "Restore", type: "restore", wp_instant: 1.0, wp_gradual: 0, scaleWithMaxWP: true, needMouth: true, delay: 3, gagMax: 0.59, duration: 0, sfx: "Cookie"},
	"Brownies" : {name: "Brownies", tags: ["food", "will"], rarity: 1, food: true, shop: true, itemEffect: "BakeryEat", contains: "Restore", type: "restore", wp_instant: 3.0, wp_gradual: 0, scaleWithMaxWP: true, needMouth: true, delay: 4, gagMax: 0.59, duration: 0, sfx: "Cookie"},
	"Donut" : {name: "Donut", tags: ["food", "will"], rarity: 0, shop: true, food: true, itemEffect: "BakeryEat", contains: "Restore", type: "restore", wp_instant: 1.0, wp_gradual: 0, scaleWithMaxWP: true, needMouth: true, delay: 3, gagMax: 0.59, duration: 0, sfx: "Cookie"},
	"CookieJailer" : {name: "CookieJailer", tags: ["food", "will", "sub"], isSubby: true, food: true, rarity: 0, shop: true,
		itemEffect: "BakeryEat", contains: "Restore", taste: 3, type: "restore", wp_instant: 1.5, wp_gradual: 0, scaleWithMaxWP: true, needMouth: true,
		delay: 3, gagMax: 0.59, duration: 0, sfx: "Cookie",
		sideEffects: ["subAdd"],
		maxInventory: 30,
		data: {
			subAdd: 5,
			subPower: 0.3,
			subPowerVar: 0.5,
			subDuration: 100,
		}},
};
Object.assign(KinkyDungeonConsumables, KDCookies);

let KDRechargeCost = 100;
let KDRechargeCostPerUse = 20;
let KDRechargeMaxUseGrowth = 10;

/** Criteria that must be true for an enemy to sell you an item */
let KDSellCriteria: Record<string, (seller: entity) => boolean> = {
	Keyring: (seller: entity) => {
		return KDMapData.EscapeMethod == "Key";
	},
}

let KinkyDungneonBasic = {
	"Key" : {name: "Key", rarity: 0, shop: false},
	"Keyring" : {name: "Key", rarity: 0, shop: false},
	"RedKey" : {name: "RedKey", rarity: 0, shop: true},
	"BlueKey" : {name: "BlueKey", rarity: 2, costMod: 2, shop: true},
	//"4Lockpick" : {name: "4Lockpick", rarity: 1, shop: true},
	"3Bola" : {name: "3Bola", consumable: "Bola", quantity: 3, rarity: 0, shop: true},
	"3Bomb" : {name: "3Bomb", consumable: "Bomb", quantity: 3, rarity: 1, shop: true},
	"2Dynamite" : {name: "2Dynamite", consumable: "Dynamite", quantity: 2, rarity: 2, shop: true},
	"2C4" : {name: "2C4", consumable: "C4", quantity: 2, rarity: 3, shop: true},
	"3Flash" : {name: "3Flash", consumable: "FlashBomb", quantity: 3, rarity: 2, shop: true},
	"3Flashbang" : {name: "3Flashbang", consumable: "Flashbang", quantity: 3, rarity: 3, shop: true},
	"3Smoke" : {name: "3Smoke", consumable: "SmokeBomb", quantity: 3, rarity: 1, shop: true},
	"MaidUniform" : {name: "MaidUniform", outfit: "MaidUniform", rarity: 2, shop: true, ignoreInventory: "Maid", uniqueTags: ["outfit"]},
	"Bast" : {name: "Bast", outfit: "Bast", rarity: 2, shop: true, ignoreInventory: "Bast", uniqueTags: ["outfit"]},
	"Bountyhunter" : {name: "Bountyhunter", outfit: "Bountyhunter", rarity: 2, shop: true, ignoreInventory: "Bountyhunter", uniqueTags: ["outfit"]},
	"Dragon" : {name: "Dragon", outfit: "Dragon", rarity: 2, shop: true, ignoreInventory: "Dragon", uniqueTags: ["outfit"]},
	"BlueSuit" : {name: "BlueSuit", outfit: "BlueSuit", rarity: 2, shop: true, ignoreInventory: "BlueSuit", uniqueTags: ["outfit"]},
	"Elven" : {name: "Elven", outfit: "Elven", rarity: 2, shop: true, ignoreInventory: "Elven", uniqueTags: ["outfit"]},
	"ElementalDress" : {name: "ElementalDress", outfit: "ElementalDress", rarity: 2, shop: true, ignoreInventory: "ElementalDress", uniqueTags: ["outfit"]},
	//"PotionCollar" : {name: "PotionCollar", rarity: 2, shop: true},
};

let KinkyDungneonShopRestraints = {
	"SlimeWalkers" : {name: "SlimeWalkers", rarity: 2, shop: true},
	"SarielPanties" : {name: "SarielPanties", rarity: 5, shop: true},
	"ElvenPanties" : {name: "ElvenPanties", rarity: 3, shop: true},
	"DivineBelt" : {name: "DivineBelt", rarity: 5, shop: true, uniqueTags: ["divine"]},
	"DivineBelt2" : {name: "DivineBelt2", rarity: 5, shop: true, uniqueTags: ["divine"]},
	"DivineBra" : {name: "DivineBra", rarity: 5, shop: true, uniqueTags: ["divine"]},
	"DivineBra2" : {name: "DivineBra2", rarity: 5, shop: true, uniqueTags: ["divine"]},
	"DusterGag" : {name: "DusterGag", rarity: 2, shop: true},
	"GasMask" : {name: "GasMask", rarity: 2, shop: true},
	"PotionCollar" : {name: "PotionCollar", rarity: 3, shop: true},
	"Sunglasses" : {name: "Sunglasses", rarity: 2, shop: true, uniqueTags: ["shades"]},
	"Sunglasses2" : {name: "Sunglasses2", rarity: 2, shop: true, uniqueTags: ["shades"]},
};

let KDConsumableEffects: Record<string, (Consumable: consumable, entity: entity, inv: item) => void> = {
	"target": (c, entity, inv) => {
		KDTargetConsumable(inv, 1, c.itemEffect);
		return;
	},
	"Snuffer": (_Consumable, entity) => {
		let tiles = KDGetEffectTiles(entity.x, entity.y);
		for (let tile of Object.values(tiles)) {
			if (tile?.tags?.includes("snuffable")) {
				tile.duration = 0;
				KDCreateEffectTile(tile.x, tile.y, {
					name: tile.name + "Unlit",
					duration: 9999, infinite: true,
				}, 0);
				KinkyDungeonAdvanceTime(1);
				return;
			}
		}
		KinkyDungeonSendTextMessage(10, TextGet("KDNotSnuffable"), KDBaseRed, 3);
	},
	"SackOfSacks": (_Consumable, entity) => {
		let tiles = KDGetEffectTiles(entity.x, entity.y);
		for (let tile of Object.values(tiles)) {
			if (tile?.tags?.includes("unsackable")) {
				tile.duration = 0;
				KinkyDungeonAdvanceTime(1);
				KinkyDungeonSendTextMessage(10, TextGet("KDUnbag"), KDBaseRed, 3);
				return;
			}
			if (tile?.tags?.includes("sackable")) {
				KDCreateEffectTile(tile.x, tile.y, {
					name: "Sack",
					duration: 8000,
				}, 0);
				KinkyDungeonAdvanceTime(1);
				return;
			}
		}
		KinkyDungeonSendTextMessage(10, TextGet("KDNotBaggable"), KDBaseRed, 3);
	},
	"RemoveCurseOrHex": (Consumable, entity) => {
		if (!entity?.player) return;
		let restraintTarget = KinkyDungeonAllRestraintDynamic().some((r) => {return KDHasRemovableCurse(r.item, Consumable.power) || KDHasRemovableHex(r.item, Consumable.power);});
		if (restraintTarget || KDGetRemovableWeaponCurses(entity, Consumable.power).length > 0) {
			KDGameData.InventoryAction = "RemoveCurseOrHex";
			KDGameData.CurseLevel = Consumable.power;
			KDGameData.UsingConsumable = Consumable.name;
			KDShowInventory(null);
			KinkyDungeonCurrentFilter = restraintTarget ? Restraint : Weapon;
			KinkyDungeonSendTextMessage(8, TextGet("KDRemoveCurseOrHex"), KDBaseRed, 1, true);
		} else {
			KinkyDungeonSendTextMessage(8, TextGet("KDRemoveCurseOrHexFail"), KDBaseRed, 1, true);
		}
	},
	"subAdd": (Consumable, entity) => {
		if (entity.player) {
			let amount = typeof Consumable.data?.subAdd === 'number' ? Consumable.data?.subAdd : 5;
			KinkyDungeonChangeRep("Ghost", amount);
		} else {
			let power =
			KDApplyBuffToEntity(entity, {
				id: Consumable.name,
				type: "submissiveness",
				power: Math.max(0, (Consumable.data.subPower as number) + (KDRandom() * (Consumable.data.subPowerVar as number))),
				duration: Consumable.data.subDuration as number,
			});
		}

	},
	"restore": (Consumable, entity) => {
		if (entity.player) {
			let multi = 1.0;
			if (Consumable.scaleWithMaxSP) {
				multi = Math.max(KinkyDungeonStatStaminaMax / KDMaxStatStart);
			}
			let Manamulti = 1.0;
			if (Consumable.scaleWithMaxMP) {
				Manamulti = Math.max(KinkyDungeonStatManaMax / KDMaxStatStart);
			}
			let Willmulti = 1.0;
			if (Consumable.scaleWithMaxWP) {
				Willmulti = Math.max(KinkyDungeonStatWillMax / KDMaxStatStart);
			}
			let Distmulti = 1.0;
			if (Consumable.scaleWithMaxAP) {
				Distmulti = Math.max(KinkyDungeonStatDistractionMax / KDMaxStatStart);
			}
			let {gagFloor, gagMult} = KDGetGagMult(Consumable, entity, true);
			if (Consumable.mp_instant != undefined) {
				KDChangeMana(Consumable.name, "restore", "consumable", Consumable.mp_instant * Manamulti * gagMult, false, Consumable.mpool_instant * Manamulti * gagMult, false, true);
			}
			if ((!Consumable.food || !KDIsArtificial(entity)) && Consumable.wp_instant) KDChangeWill(Consumable.name, "restore", "consumable", Consumable.wp_instant * Willmulti * gagMult);
			if (Consumable.sp_instant) KDChangeStamina(Consumable.name, "restore", "consumable", Consumable.sp_instant * multi * gagMult);
			if (Consumable.ap_instant) KDChangeDistraction(Consumable.name, "restore", "consumable", Consumable.ap_instant * Distmulti * gagMult, false, Consumable.arousalRatio ? Consumable.arousalRatio : 0);

			KinkyDungeonCalculateMiscastChance();
			if (Consumable.mp_gradual) KDApplyBuffToEntity(entity, {id: "PotionMana", type: "restore_mp", power: Consumable.mp_gradual/Consumable.duration * gagMult * Manamulti, duration: Consumable.duration});
			if ((!Consumable.food || !KDIsArtificial(entity)) &&Consumable.wp_gradual) KDApplyBuffToEntity(entity, {id: "PotionWill", type: "restore_wp", power: Consumable.wp_gradual/Consumable.duration * gagMult * Willmulti, duration: Consumable.duration});
			if (Consumable.sp_gradual) KDApplyBuffToEntity(entity, {id: "PotionStamina", type: "restore_sp", power: Consumable.sp_gradual/Consumable.duration * gagMult * multi, duration: Consumable.duration});
			if (Consumable.ap_gradual) KDApplyBuffToEntity(entity, {id: "PotionFrigid", type: "restore_ap", power: Consumable.ap_gradual/Consumable.duration * gagMult * Distmulti, duration: Consumable.duration});

			if ((Consumable.food && KDIsArtificial(entity)) && (Consumable.wp_instant || Consumable.wp_gradual)) {
				KinkyDungeonSendTextMessage(3, TextGet("KDFoodEatDoll"), KDBaseRed, 1);
			}
		} else {
			let gagFloor = Consumable.gagFloor ? Consumable.gagFloor : 0;
			let gagMult = (Consumable.potion && gagFloor != 1.0) ? Math.max(0, gagFloor + (1 - gagFloor) * (1 - Math.max(0, Math.min(1.0,
				KDEnemyCanTalk(entity) ? 0 : 1
			)))) : 1.0;

			if (Consumable.mp_gradual) KDApplyBuffToEntity(entity, {id: "PotionMana", type: "restore_mp", power: Consumable.mp_gradual/Consumable.duration * gagMult, duration: Consumable.duration});
			if ((!Consumable.food || !KDIsArtificial(entity)) &&Consumable.wp_gradual) KDApplyBuffToEntity(entity, {id: "PotionWill", type: "restore_wp", power: Consumable.wp_gradual/Consumable.duration * gagMult, duration: Consumable.duration});
			if (Consumable.sp_gradual) KDApplyBuffToEntity(entity, {id: "PotionStamina", type: "restore_sp", power: Consumable.sp_gradual/Consumable.duration * gagMult, duration: Consumable.duration});
			if (Consumable.ap_gradual) KDApplyBuffToEntity(entity, {id: "PotionFrigid", type: "restore_ap", power: Consumable.ap_gradual/Consumable.duration * gagMult, duration: Consumable.duration});

		}


	},
};

let KDConsumablePrereq: Record<string, (item: item, Quantity: number) => boolean> = {

};
