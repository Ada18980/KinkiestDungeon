"use strict";

let KDCollectionTab = "";

let KDCurrentFacilityTarget = "";
let KDCurrentFacilityCollectionType: string[] = [];
let KDCurrentRestrainingTarget = 0;

let KDCollectionTabStatus = "";
let KDCollectionTabStatusOptions = ["", "Guest"];
let KDPromotableStatus = ["", "Guest"];
let KDSummonableStatus = ["Servant", "Guest"];
let CollectionZoominDebug = true;

let KDFacilityCollectionDataTypes = [
	"Prisoners",
	"Servants",
];
let KDFacilityCollectionDataTypeMap = {
	"Prisoners": "",
	"Servants": "Servant"
};

let KDCollectionTabButtons = [
	"AutoBind",
	"Release",
	"FacilityQuick",
];

let KDCollectionTabButtonFilter = {
	FacilityQuick: () => {
		return KinkyDungeonFlags.get("1stSummit");
	},
}

let KDCollFilter = "";

type CollectionFilterItem = {
	Current:    number;
	Options:    string[];
	FilterCode: Record<string, (value: KDCollectionEntry) => boolean>;
}

let KDCollectionFilters: Record<string, CollectionFilterItem> = {
	Opinion: {
		Current: 0,
		Options: ["", "Positive", "Negative"],
		FilterCode: {
			"": (_value) => {return true;},
			Negative: (value) => {return KDGetModifiedOpinionID(value.id) < 0;},
			Positive: (value) => {return KDGetModifiedOpinionID(value.id) > 0;},
		},
	},
	Escape: {
		Current: 0,
		Options: ["", "EscapeRisk", "Escaped", "Imprisoned"],
		FilterCode: {
			"": (_value) => {return true;},
			Safe: (value) => {return !KDNPCUnavailable(value.id, value.status);},
			EscapeRisk: (value) => {return !value.escaped && value.escapegrace;},
			Escaped: (value) => {return value.escaped;},
			Imprisoned: (value) => {return KDGetGlobalEntity(value.id) && KDIsImprisoned(KDGetGlobalEntity(value.id));},
		},
	},
	Binding: {
		Current: 0,
		Options: ["", "Bound", "Free"],
		FilterCode: {
			"": (_value) => {return true;},
			Bound: (value) => {return KDGetNPCRestraints(value.id) && Object.values(KDGetNPCRestraints(value.id)).length > 0;},
			Free: (value) => {return !KDGetNPCRestraints(value.id) || Object.values(KDGetNPCRestraints(value.id)).length == 0;},
		},
	},
	Availability: {
		Current: 0,
		Options: ["", "Available", "Unavailable"],
		FilterCode: {
			"": (_value) => {return true;},
			Available: (value) => {return !KDNPCUnavailable(value.id, value.status);},
			Unavailable: (value) => {return KDNPCUnavailable(value.id, value.status);},
		},
	},
	Rank: {
		Current: 0,
		Options: ["", "Rank0", "Rank1", "Rank2", "Rank3", "Rank4", "Rank5"],
		FilterCode: {
			"": (_value) => {return true;},
			Rank0: (value) => {return 0 == KDEnemyTypeRank(KinkyDungeonGetEnemyByName(value.type));},
			Rank1: (value) => {return 1 == KDEnemyTypeRank(KinkyDungeonGetEnemyByName(value.type));},
			Rank2: (value) => {return 2 == KDEnemyTypeRank(KinkyDungeonGetEnemyByName(value.type));},
			Rank3: (value) => {return 3 == KDEnemyTypeRank(KinkyDungeonGetEnemyByName(value.type));},
			Rank4: (value) => {return 4 == KDEnemyTypeRank(KinkyDungeonGetEnemyByName(value.type));},
			Rank5: (value) => {return 5 == KDEnemyTypeRank(KinkyDungeonGetEnemyByName(value.type));},
		},
	},
	/*Favorites: {
		Current: 0,
		Options: ["", "Favorite", "NonFavorite"],
		FilterCode: {
			"": (value) => {return true;},
			Favorite: (value) => {return !KDNPCUnavailable(value.id, value.status);},
			NonFavorite: (value) => {return KDNPCUnavailable(value.id, value.status);},
		},
	},*/
};

function KDDrawCollectionFilters(x: number, y: number) {
	let spacing = 80;
	let II = 0;
	for (let filter of Object.entries(KDCollectionFilters)) {
		DrawButtonKDEx("KDCollFilter" + filter[0], (_b) => {
			filter[1].Current += 1;
			if (filter[1].Current >= filter[1].Options.length) {
				filter[1].Current = 0;
			}
			return true;
		}, true, x - spacing * II++, y, 72, 72, "", KDBaseWhite,
		KinkyDungeonRootDirectory
			+ "UI/CollectionFilter/" + (filter[1].Options[filter[1].Current] || filter[1].Options[1]) + ".png", undefined, undefined,
		!filter[1].Current, KDButtonColor, undefined, undefined, undefined, KDButtonTooltip(TextGet("KDCollectionFilter" + filter[0])
				+ TextGet("KDCollectionFilter" + filter[1].Options[filter[1].Current]), undefined, "center"));
	}
}

function KDDrawCollectionTabOptions(x: number, y: number) {
	let spacing = 80;
	let II = 0;
	for (let tab of KDCollectionTabButtons) {
		if (!KDCollectionTabButtonFilter[tab] || KDCollectionTabButtonFilter[tab]())
		DrawButtonKDEx("KDCollTabSet" + tab, (_b) => {
			if (KDCollectionTab) KDCollectionTab = "";
			else KDCollectionTab = tab;
			return true;
		}, true, x + spacing * II++, y, 72, 72, "", KDBaseWhite,
		KinkyDungeonRootDirectory
			+ "UI/CollectionTab/" + tab + ".png", undefined, undefined,
		KDCollectionTab != tab, KDButtonColor, undefined, undefined, {
			centered: true,
		}, KDButtonTooltip(TextGet("KDCollectionTab_" + tab), undefined, "center"));
	}
}


function KinkyDungeonDrawCollection(xOffset: number = -125) {

	let x = 1225 + xOffset;
	if (!KDGameData.Collection) KDGameData.Collection = {};

	if (KDCurrentRestrainingTarget && KDGameData.Collection["" + KDCurrentRestrainingTarget]) {
		KDDrawCollectionRestrain(KDCurrentRestrainingTarget, x + xOffset, 150);
	} else {
		if (Object.entries(KDGameData.Collection).length == 0) {
			DrawTextFitKD(TextGet("KDCollectionEmpty"), x, 300, 1050, KDBaseWhite, KDTextGray0, 24);
		} else {
			if (KDCollectionTabScreen[KDCollectionTab]) {
				KDCollectionTabScreen[KDCollectionTab](x, xOffset);
			} else {
				KDDrawCollectionInventory(x + xOffset, 150);
				KDDrawCollectionFilters(1750, 920);
				KDDrawCollectionTabOptions(1000, 920);
			}
		}
	}

	//KinkyDungeonDrawMessages(true, 550, true, 600);
	KDDrawCollectionTabs(xOffset);
}
function KinkyDungeonDrawBondage(xOffset = -125) {
	let x = 1225 + xOffset;
	if (!KDGameData.Collection) KDGameData.Collection = {};
	let en = KDCurrentRestrainingTarget ? KDGetGlobalEntity(KDCurrentRestrainingTarget) : null;
	if (en && KDCanBind(en)) {
		KDDrawCollectionRestrain(KDCurrentRestrainingTarget, x + xOffset, 150);
	} else {
		KDGoToScreen("Game");
		KDResetAlternateInventoryRender();
	}

	KinkyDungeonDrawMessages(true);
	//KDDrawInventoryTabs(xOffset);
}

/**
 * @param id
 */
function KDCollectionImage(id: number): string {
	let value = KDGameData.Collection["" + id];
	if (value) {
		let sp = (value.sprite || value.type);
		let dir = "Enemies/";
		let enemyType = value.Enemy || KinkyDungeonGetEnemyByName(value.type);
		if (!value.status && !value.escaped) {
			// Prisoner
			dir = value.customSprite ? "Enemies/CustomSpriteBound/" : "EnemiesBound/";
			if (!value.customSprite) sp = enemyType.bound;
		} else {
			dir = value.customSprite ? "Enemies/CustomSprite/" : "Enemies/";
		}
		return KinkyDungeonRootDirectory + dir + sp + '.png';
	}
	return "";
}

/**
 * @param id
 * @param amount
 */
function KDAddOpinionPersistent(id: number, amount: number): void {
	let opinion = undefined;
	if (KDIsNPCPersistent(id)) {
		KDUpdatePersistentNPC(id);
		opinion = KDAddOpinion(KDGetPersistentNPC(id).entity, amount);
		KDRefreshPersistentNPC(id);
	} else if (KinkyDungeonFindID(id)) {
		opinion = KDAddOpinion(KinkyDungeonFindID(id), amount);
	} else if (KDGameData.Collection[id + ""]) {
		if (opinion != undefined) {
			KDGameData.Collection[id + ""].Opinion = opinion;
		} else {
			KDAddOpinionCollection(KDGameData.Collection[id + ""], amount);
		}
	}
}



/**
 * Gets the opinion, unmodified by various factors
 * @param id
 * @param [allowFaction] Optionally apply faction rep modifier
 * @param [allowSub] Optionally apply sub modifier
 * @param [allowPerk] Optionally apply perk modifiers
 * @param [allowOnlyPosNegFaction] positive: allows only positive faction rep, negative: allows only negative faction rep
 */
function KDGetModifiedOpinionID(id: number, allowFaction: boolean = true, allowSub: boolean = true,
	allowPerk: boolean = false, allowOnlyPosNegFaction: number = 0): number {
	if (KDIsNPCPersistent(id)) {
		let enemy = KDGetPersistentNPC(id).entity;
		let op = enemy.opinion || KDGameData.Collection[enemy.id]?.Opinion || 0;

		if (allowFaction) {
			let faction = KDGetFaction(enemy);
			let rel = KDFactionRelation("Player", faction);
			op += (rel > 0 ? 10 : 20) * (!allowOnlyPosNegFaction ? rel :
			(allowOnlyPosNegFaction > 0 ? Math.max(rel, 0)
				: Math.min(rel, 0)
			)
			);
		}
		if (allowSub && KinkyDungeonStatsChoice.get("Dominant") && enemy.personality && KDLoosePersonalities.includes(enemy.personality)) op += 12;
		if (allowPerk && KinkyDungeonStatsChoice.get("Oppression")) op -= 15;

		return op;
	} else if (KinkyDungeonFindID(id)) {
		return KDGetModifiedOpinion(KinkyDungeonFindID(id), allowFaction, allowSub, allowPerk);
	} else if (KDGameData.Collection[id + ""]) {
		let faction = KDIsServant(KDGameData.Collection[id + ""]) ? "Player" : KDGameData.Collection[id + ""].Faction;
		let op = KDGameData.Collection[id + ""].Opinion || 0;
		if (allowFaction) {
			let rel = KDFactionRelation("Player", faction);
			op += (rel > 0 ? 10 : 20) * (!allowOnlyPosNegFaction ? rel :
			(allowOnlyPosNegFaction > 0 ? Math.max(rel, 0)
				: Math.min(rel, 0)
			)
			);
		}
		if (!KDGameData.Collection[id + ""].personality) {
			KDGameData.Collection[id + ""].personality =
				KDGetPersonalityType(KinkyDungeonGetEnemyByName(KDGameData.Collection[id + ""].type));
		}
		if (allowSub && KinkyDungeonStatsChoice.get("Dominant")
			&& KDGameData.Collection[id + ""].personality
			&& KDLoosePersonalities.includes(KDGameData.Collection[id + ""].personality)) op += 12;
		if (allowPerk && KinkyDungeonStatsChoice.get("Oppression")) op -= 15;

		return op;
	}
}

/**
 *
 * @param enemy
 */
function KDCapturable(enemy: entity): boolean {
	return enemy?.Enemy.bound && !enemy.Enemy.allied && !(KDNoCaptureTypes.some((tag) => {return enemy.Enemy.tags[tag];}));
}

/**
 * @param enemy
 */
function KDCapturableType(enemy: enemy): boolean {
	return !(KDNoCaptureTypes.some((tag) => {return enemy.tags[tag];}));
}

/**
 * @param enemy
 * @param [type]
 * @param [status]
 * @param [servantclass]
 * @param [type]
 */
function KDAddCollection(enemy: entity, type?: string, status?: string, servantclass?: string): KDCollectionEntry {
	if (!KDGameData.Collection) KDGameData.Collection = {};
	if (!KDGameData.CollectionSorted) KDSortCollection();

	if (!KDCapturable(enemy)) return;

	if (!enemy.personality)
		enemy.personality = KDGetPersonality(enemy);// set a personality if missing

	if (!KDGameData.Collection["" + enemy.id]) {
		// Add her
		let entry: KDCollectionEntry = {
			id: enemy.id,
			name: KDGetPersistentNPC(enemy.id).Name,
			pronoun: KDGetPersistentNPC(enemy.id).pronoun,
			sprite: (enemy.CustomSprite) || enemy.Enemy.name,
			// @ts-ignore
			customSprite: (enemy.CustomSprite),
			color: enemy.CustomNameColor || KDBaseLightGrey,
			Faction: KDGetFaction(enemy) || KDGetFactionOriginal(enemy),
			class: servantclass || "prisoner",
			Training: -(10 + 10 * KDRandom()) * KDEnemyRank(enemy) - 25,
			status: status || "",
			oldstatus: status || "",
			type: enemy.Enemy.name,
			Enemy: enemy.modified ? enemy.Enemy : undefined,
			Willpower: 100,
			Facility: undefined,
			escaped: undefined,
			flags: undefined,
			personality: enemy.personality != undefined ? enemy.personality : KDGetPersonalityType(enemy.Enemy)
		};
		enemy.CustomName = entry.name;
		enemy.CustomNameColor = entry.color;
		enemy.CustomPronoun = entry.pronoun

		// Custom outfit
		if (!status && enemy.outfitBound) entry.outfit = enemy.outfitBound;
		else if (enemy.outfit) entry.outfit = enemy.outfit;

		// Custom style
		if (enemy.style) {
			let style = KDModelStyles[enemy.style];
			if (style) {
				if (!entry.bodystyle && style.Bodystyle) {
					entry.bodystyle = style.Bodystyle[Math.floor(Math.random() * style.Bodystyle.length)];
				}
				if (!entry.hairstyle && style.Hairstyle) {
					entry.hairstyle = style.Hairstyle[Math.floor(Math.random() * style.Hairstyle.length)];
				}
				if (!entry.facestyle && style.Facestyle) {
					entry.facestyle = style.Facestyle[Math.floor(Math.random() * style.Facestyle.length)];
				}
				if (!entry.cosplaystyle && style.Cosplay) {
					entry.cosplaystyle = style.Cosplay[Math.floor(Math.random() * style.Cosplay.length)];
				}
			}
		}

		KDUpdatePersistentNPC(enemy.id);
		KDGameData.Collection["" + enemy.id] = entry;
		KDGameData.CollectionSorted.unshift(entry);
		KDSortCollection();
	} else {
		// Update her
		let entry = KDGameData.Collection["" + enemy.id];
		entry.escaped = undefined;
		entry.escapegrace = undefined;
		if (status != undefined) {
			entry.status = status;
		}
		if (servantclass != undefined) {
			entry.class = servantclass;
		}
		if (type != undefined) {
			entry.type = type;
		}
		KDUpdatePersistentNPC(enemy.id);
	}

	return KDGameData.Collection["" + enemy.id];
}



function KDUpdatePersistentNPCFlags(delta: number) {
	KDGetEntityFlagCache();
	let curpos = KDGetCurrentLocation();
	for (let npc of KDEntityFlagCache.keys()) {
		if (KDPersistentNPCs[npc]) {
			if (!KDCompareLocation(KDGetNPCLocation(npc.id), curpos)) {
				if (KinkyDungeonTickFlagsEnemy(npc.entity, delta))
					KDUpdateEntityFlagCache = true;
			}
		} else {
			KDEntityFlagCache.delete(npc);
		}
	}
}

function KDUpdateCollectionFlags(delta: number) {
	for (let npc of Object.values(KDGameData.Collection)) {
		if (npc.flags) {
			let newF: Record<string, number> = {};
			for (let entry of Object.entries(npc.flags)) {
				if (entry[1] > delta) newF[entry[0]] = entry[1] - delta;
				else if (entry[1] == -1) newF[entry[0]] = -1;
			}

			if (Object.entries(newF).length == 0) delete npc.flags;
			else npc.flags = newF;
		}
	}
}

/**
 * @param entity
 */
function KDGetCharacter(entity: entity): Character {
	if (entity?.id == KDPlayer().id) {
		return KinkyDungeonPlayer;
	}
	return KDNPCChar.get(entity.id);
}
/**
 * @param C
 */
function KDGetCharacterID(C: Character): number {
	if (C == KinkyDungeonPlayer) {
		return KDPlayer().id;
	}
	return KDNPCChar_ID.get(C);
}
/**
 * @param C
 */
function KDGetCharacterEntity(C: Character): entity {
	if (C == KinkyDungeonPlayer) {
		return KDPlayer();
	}
	if (KDNPCChar_ID.get(C))
		return KinkyDungeonFindID( KDNPCChar_ID.get(C));
	return undefined;
}

let KDRenameNPC = false;

let KDToggleBigView = false;
let KDToggleCollectionInfo = false;

/**
 * @param value
 * @param x
 * @param y
 * @param index
 * @param [tab]
 */
function KDDrawSelectedCollectionMember(value: KDCollectionEntry, x: number, y: number, index: number, tab: string = "") {

	FillRectKD(kdcanvas, kdpixisprites, "collectionselectionbg", {
		Left: x,
		Top: y,
		Width: 440,
		Height: KDToggleBigView || KDToggleCollectionInfo ? 830 : 730,
		Color: KDBaseBlack,
		LineWidth: 1,
		zIndex: -20,
		alpha: 0.5
	});
	DrawRectKD(kdcanvas, kdpixisprites, "collectionselectionbg2", {
		Left: x,
		Top: y,
		Width: 440,
		Height: KDToggleBigView || KDToggleCollectionInfo ? 830 : 730,
		Color: "#888888",
		LineWidth: 1,
		zIndex: -19,
		alpha: 0.9
	});

	let II = 0;
	let spacing = 90;
	DrawButtonKDEx("toggleBig", () => {
		KDToggleBigView = !KDToggleBigView;
		return true;
	}, true, x - 90, y + spacing * II++, 80, 80, "", KDBaseWhite,
		KinkyDungeonRootDirectory + "UI/Inspect.png", undefined, undefined,
		!KDToggleBigView, KDToggleBigView ? KDButtonColorLightGrey : KDButtonColorIntense, undefined, undefined, {
			centered: true,
			alpha: KDToggleBigView ? Math.max(0.1, Math.min(1, 
				((KDToggleBigView) && (KDAnimSpeed))
					? (((((performance.now() * (KDAnimSpeed)) % (2000)) > ((performance.now() * (KDAnimSpeed)) % 1000)) ? (1.0 - ((performance.now() * (KDAnimSpeed)) % 1000 / 1000))
					: ((performance.now() * (KDAnimSpeed)) % 1000 / 1000)) + 0.3) : 1.0)) : undefined,
		}, KDButtonTooltip(TextGet("KDZoomNPC"), undefined, "center"));
	if (KDGameData.Collection[value.id + ""]) DrawButtonKDEx("dressNPC", () => {
		if (KDSoundEnabled())
			AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/" + "LightJingle" + ".ogg");
		//KDSpeakerNPC = null;
		KinkyDungeonState = "Wardrobe";
		KDClearPaletteFilters()
		KDCanRevertFlag = value.customOutfit != undefined;
		ForceRefreshModels(KDSpeakerNPC);

		KDOutfitOriginalStore[KDNPCOutfit] = "";
		CharacterReleaseTotal(KDSpeakerNPC);
		KDWardrobeCallback = () => {
			UpdateModels(KDSpeakerNPC);
			KDShowCharacterPalette = false; KDWardrobePreviewRestraints = "";
			KDRefreshCharacter.set(KDSpeakerNPC, true);
			KDDressWardrobeChar(KDSpeakerNPC, false);

			let value2 = value;
			//if (KDOriginalValue) {
			value2.customOutfit = LZString.compressToBase64(AppearanceItemStringify(KDSpeakerNPC.Appearance));
			value2.Palette = KDSpeakerNPC.Palette;
			value2.metadata = KDSpeakerNPC.metadata;

			KDRefreshCharacter.set(KDSpeakerNPC, true);
			KinkyDungeonCheckClothesLoss = true;
			KinkyDungeonDressPlayer(KDSpeakerNPC, false, false, KDGameData.NPCRestraints ? KDGameData.NPCRestraints[value.id + ''] : undefined);
		
			//}
		};
		if (value.customOutfit) {
			let outfit = value.customOutfit;
			KDWardrobeRevertCallback = () => {
				KDShowCharacterPalette = false; KDWardrobePreviewRestraints = "";
				if (outfit)
					CharacterAppearanceRestore(KDSpeakerNPC, DecompressB64(outfit),false, true);
				CharacterRefresh(KDSpeakerNPC);
				KDInitProtectedGroups(KDSpeakerNPC);
				KDRefreshCharacter.set(KDSpeakerNPC, true);
				KinkyDungeonDressPlayer(KDSpeakerNPC, true);
			};
			KDWardrobeResetCallback = () => {
				KDShowCharacterPalette = false; KDWardrobePreviewRestraints = "";
				delete value.customOutfit;
			};
		} else {
			KDWardrobeRevertCallback = () => {
				KDShowCharacterPalette = false; KDWardrobePreviewRestraints = "";
				delete value.customOutfit;
				KDRefreshCharacter.set(KDSpeakerNPC, true);
				KinkyDungeonDressPlayer(KDSpeakerNPC, true);
			};
			KDWardrobeResetCallback = null;
		}

		KDPlayerSetPose = false;
		KDInitCurrentPose(true,KDSpeakerNPC);
		KinkyDungeonInitializeDresses();
		KDUpdateModelList();
		KDRefreshOutfitInfo();
		let itt = localStorage.getItem("kinkydungeonappearance" + KDNPCOutfit);
		let orig = itt ?
			JSON.parse(LZString.decompressFromBase64(itt)).appearance
			|| itt : "";
		let current = LZString.compressToBase64(AppearanceItemStringify(KinkyDungeonPlayer.Appearance));
		if (orig != current) KDOutfitOriginalStore[KDNPCOutfit] = orig;
		ForceRefreshModelsAsync(KDSpeakerNPC);
		KDShowCharacterPalette = false; KDWardrobePreviewRestraints = "";
		KDDressWardrobeChar(KDSpeakerNPC, true);
		return true;
	}, true, x - 90, y + spacing * II++, 80, 80, "", KDBaseWhite,
		KinkyDungeonRootDirectory + "UI/Dress.png", undefined, undefined,
		true, KDButtonColorIntense, undefined, undefined, {
			centered: true
		}, KDButtonTooltip(TextGet("KDDressNPC"), undefined, "center"));
	DrawButtonKDEx("toggleInfo", () => {
		KDToggleCollectionInfo = !KDToggleCollectionInfo;
		return true;
	}, true, x - 90, y + spacing * II++, 80, 80, "", KDBaseWhite,
		KinkyDungeonRootDirectory + "UI/CollectionInfo.png", undefined, undefined,
		!KDToggleCollectionInfo, KDToggleCollectionInfo ? KDButtonColorLightGrey : KDButtonColorIntense, undefined, undefined, {
			centered: true,
			alpha: KDToggleCollectionInfo ? Math.max(0.1, Math.min(1, 
				((KDToggleCollectionInfo) && (KDAnimSpeed))
					? (((((performance.now() * (KDAnimSpeed)) % (2000)) > ((performance.now() * (KDAnimSpeed)) % 1000)) ? (1.0 - ((performance.now() * (KDAnimSpeed)) % 1000 / 1000))
					: ((performance.now() * (KDAnimSpeed)) % 1000 / 1000)) + 0.3) : 1.0)) : undefined
		}, KDButtonTooltip(TextGet("KDInfoNPC"), 
		undefined, "center"));

	if (KDGameData.Collection[value.id + ""]) DrawButtonKDEx("renameNPC", () => {
		if (KDSoundEnabled())
			AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/" + "Unlock" + ".ogg");
		KDRenameNPC = !KDRenameNPC;
		return true;
	}, true, x - 90, y + spacing * II++, 80, 80, "", KDBaseWhite,
		KinkyDungeonRootDirectory + "UI/Rename.png", undefined, undefined,
		!KDRenameNPC, KDRenameNPC ? KDButtonColorLightGrey : KDButtonColorIntense, undefined, undefined, {
			centered: true,
			alpha: KDRenameNPC ? Math.max(0.1, Math.min(1, 
				((KDRenameNPC) && (KDAnimSpeed))
					? (((((performance.now() * (KDAnimSpeed)) % (2000)) > ((performance.now() * (KDAnimSpeed)) % 1000)) ? (1.0 - ((performance.now() * (KDAnimSpeed)) % 1000 / 1000))
					: ((performance.now() * (KDAnimSpeed)) % 1000 / 1000)) + 0.3) : 1.0)) : undefined
		}, KDButtonTooltip(TextGet("KDRenameNPC"), undefined, "center"));


	let sp = (value.sprite || value.type);
	let dir = "Enemies/";
	let enemyType = value.Enemy || KinkyDungeonGetEnemyByName(value.type);

	KDDraw(kdcanvas, kdpixisprites, value.name + "_rank," + value.id,
		KinkyDungeonRootDirectory + "UI/Rank/Rank" + KDEnemyTypeRank(KinkyDungeonGetEnemyByName(value.type)) + ".png",
		x + 4,
		y + 4,
		72, 72, undefined, {
			zIndex: 110
		});


	if (!value.status) {
		// Prisoner
		dir = value.customSprite ? "Enemies/CustomSpriteBound/" : "EnemiesBound/";
		if (!value.customSprite) sp = enemyType.bound;
	} else {
		dir = value.customSprite ? "Enemies/CustomSprite/" : "Enemies/";
	}

	if (tab) {
		DrawTextFitKD(TextGet("KDDrawSelectedTab_" + tab).replace("NUMR", "" + index).replace("TTL", "" + Object.values(KDGameData.Collection).length), x + 220, y + 15, 500, KDBaseWhite, KDTextGray05, 18);
	} else
	if (index)
		DrawTextFitKD(TextGet("KDPrisonerNum_" + KDCollectionTabStatus).replace("NUMR", "" + index).replace("TTL", "" + Object.values(KDGameData.Collection).length), x + 220, y + 15, 500, KDBaseWhite, KDTextGray05, 18);


	if (KDRenameNPC) {
		let yy = KDLanguagesWithPronouns.includes(TranslationLanguage) ? KDDrawPronounPicker(
			x + 220 + KDHUDGlobals.PronounPicker_CollectionOptions.offX, y + 50 + 20, KDGameGlobals.Pronouns, 
			value.pronoun|| "She", (pronoun) => {
				
				KDSendInput("renamenpc", {
					id: value.id,
					newPronoun: pronoun,
				});
			}, KDHUDGlobals.PronounPicker_CollectionOptions, value.id
		) : 0;
		
		let TF = KDTextField("RenameNPC", x + 220 - 150, y + 50 - 42, 300,
			48, "text", "", "45");
		if (TF.Created) {
			TF.Element.Placeholder = value.origname || value.name;
			TF.Element.oninput = (_event: any) => {
				KDSendInput("renamenpc", {
					id: value.id,
					newName: ElementValue("RenameNPC"),
				});
			};
		}
		if (value.origname || value.origpronoun)
			DrawButtonKDEx("resetname", () => {
				KDRenameNPC = false;
				KDSendInput("renamenpc", {
					id: value.id,
					newName: value.origname,
					newPronoun: value.origpronoun || ""
				});
				return true;
			}, true, x + 220 - 130, y + 50 + 20 + yy, 260, 40, 
			TextGet("KDRenameOrigNPC")
				.replace("NME", value.origname != undefined ? value.origname : value.name), KDBaseWhite);
	}
	else {
		DrawTextFitKD(value.name, x + 220, y + 50 + ((tab || index) ? 0 : -12), 500,
		KDBaseWhite,
		(value.color && value.color != "#ffffff") ? value.color : KDTextGray05,
		36);
	}


	if (!KDToggleBigView) {

		if (KDToggleCollectionInfo) {
			let II = -2;
			DrawTextFitKD(TextGet("KDCollectionInfo_Type") + TextGet("Name" + enemyType.name), x + 20, 
			y + 500 + 20*II++, 500, KDBaseWhite, KDTextGray05, 18, "left");
			
			if (KDLanguagesThatShowPronoun.includes(TranslationLanguage))
				DrawTextFitKD(TextGet("KDCollectionInfo_Pronouns") + KDGetPronounLabel(value.pronoun),
				x + 20, y + 500 + 20*II++, 500, KDBaseWhite, KDTextGray05, 18, "left");

			if (value.Faction && !KDFactionNoCollection.includes(value.Faction) && (KinkyDungeonTooltipFactions.includes(value.Faction) || !KinkyDungeonHiddenFactions.has(value.Faction)))
				DrawTextFitKD(TextGet("KDFormerFaction") + TextGet("KinkyDungeonFaction" + value.Faction), 
			x + 20, y + 500 + 20*II++, 500, KDBaseWhite, KDTextGray05, 18, "left");
			else II++;

			let opinion = Math.max(-3, Math.min(3, Math.round(KDGetModifiedOpinionID(value.id)/KDOpinionThreshold)));
			let str = TextGet("KDNPCOpinion") + TextGet("KDTooltipOpinion"+opinion) + ` (${Math.round(KDGetModifiedOpinionID(value.id))})`;
			DrawTextFitKD(str, x + 20, y + 500 + 20*II++, 500, KDBaseWhite, KDTextGray05, 18, "left");
			DrawTextFitKD(TextGet("KDCollectionInfo_Personality")
				+ TextGet("KDPersonality" + value.personality), x + 20, y + 500 + 20*II++, 500, KDBaseWhite, KDTextGray05, 18, "left");

			if (KDIsNPCPersistent(value.id)) {
				if (KDGetPersistentNPC(value.id)?.captured) {
					str = TextGet((KDGetPersistentNPC(value.id)?.captureFaction) ? "KDLastNPCLocationCaptured" : "KDLastNPCLocationCapturedNone")
						.replace("FCTN", TextGet("KinkyDungeonFaction" + KDGetPersistentNPC(value.id)?.captureFaction));
					DrawTextFitKD(str, x + 20, y + 500 + 20*II++, 500, KDBaseWhite, KDTextGray05, 18, "left");
				}
			}

			let npcLoc = KDGetNPCLocation(value.id);
			if (npcLoc) {
				let currLoc = KDGetCurrentLocation();
				let dungeon = npcLoc.room || KDGameData.JourneyMap[npcLoc.mapX + ',' + npcLoc.mapY]?.Checkpoint || 'grv';
				str = TextGet((KDCompareLocation(currLoc, npcLoc) && KinkyDungeonFindID(value.id)) ? "KDLastNPCLocationSame" :
				(KDCompareLocation(currLoc, npcLoc) ? "KDLastNPCLocationNotSpawned" : "KDLastNPCLocation"))
					.replace("FLR", npcLoc.mapY + "")
					.replace("LOC", KDPersonalAlt[npcLoc.room]
						? KDGetLairName(npcLoc.room)
						: TextGet("DungeonName" + dungeon));
				DrawTextFitKD(str, x + 20, y + 500 + 20*II++, 500, KDBaseWhite, KDTextGray05, 18, "left");
			}

			/*DrawTextFitKD(TextGet("KDPronoun_" + (value.pronoun || "")), x + 220, y + 50 + ((tab || index) ? 0 : -12) + 24, 500,
				KDBaseWhite,
				undefined,
				12);*/
		} else {

			let II = 0;
			DrawTextFitKD(TextGet("Name" + enemyType.name), x + 220, y + 500 - 25 + 20*II++, 500, KDBaseWhite, KDTextGray05, 24);

			if (value.Faction && !KDFactionNoCollection.includes(value.Faction) && (KinkyDungeonTooltipFactions.includes(value.Faction) || !KinkyDungeonHiddenFactions.has(value.Faction)))
				DrawTextFitKD(TextGet("KDFormerFaction") + TextGet("KinkyDungeonFaction" + value.Faction), x + 20, y + 500 + 20*II++, 500, KDBaseWhite, KDTextGray05, 18, "left");
			else II++;

			let opinion = Math.max(-3, Math.min(3, Math.round(KDGetModifiedOpinionID(value.id)/KDOpinionThreshold)));
			let str = TextGet("KDNPCOpinion") + TextGet("KDTooltipOpinion"+opinion) + ` (${Math.round(KDGetModifiedOpinionID(value.id))})`;
			DrawTextFitKD(str, x + 20, y + 500 + 20*II++, 500, KDBaseWhite, KDTextGray05, 18, "left");

			if (KDIsNPCPersistent(value.id)) {
				if (KDGetPersistentNPC(value.id)?.captured) {
					str = TextGet((KDGetPersistentNPC(value.id)?.captureFaction) ? "KDLastNPCLocationCaptured" : "KDLastNPCLocationCapturedNone")
						.replace("FCTN", TextGet("KinkyDungeonFaction" + KDGetPersistentNPC(value.id)?.captureFaction));
					DrawTextFitKD(str, x + 20, y + 500 + 20*II++, 500, KDBaseWhite, KDTextGray05, 18, "left");
				}
			}

			let npcLoc = KDGetNPCLocation(value.id);
			if (npcLoc) {
				let currLoc = KDGetCurrentLocation();
				let dungeon = npcLoc.room || KDGameData.JourneyMap[npcLoc.mapX + ',' + npcLoc.mapY]?.Checkpoint || 'grv';
				str = TextGet((KDCompareLocation(currLoc, npcLoc) && KinkyDungeonFindID(value.id)) ? "KDLastNPCLocationSame" :
				(KDCompareLocation(currLoc, npcLoc) ? "KDLastNPCLocationNotSpawned" : "KDLastNPCLocation"))
					.replace("FLR", npcLoc.mapY + "")
					.replace("LOC", KDPersonalAlt[npcLoc.room]
						? KDGetLairName(npcLoc.room)
						: TextGet("DungeonName" + dungeon));
				DrawTextFitKD(str, x + 20, y + 500 + 20*II++, 500, KDBaseWhite, KDTextGray05, 18, "left");
			}

			
		
			if (KDDrawNPCBars(value, x + 0, y + 730, 440) > 0)
				if (KDGameData.Collection[value.id + ""] && value.escapegrace) {
					let icon = "escapegrace";
					KDDraw(kdcanvas, kdpixisprites, value.name + "_escp," + value.id,
						KinkyDungeonRootDirectory + "UI/" + icon + ".png",
						x - 72,
						y + 730,
						72, 72, undefined, {
							zIndex: 110
						});
				}

		}
		
		



	}





	if (!KDNPCChar.get(value.id)) {
		KDGenCharForCollection(value, enemyType);
	} else {
		KDSpeakerNPC = KDNPCChar.get(value.id);
		KDNPCChar_ID.set(KDSpeakerNPC, value.id);
		KDNPCStyle.set(KDSpeakerNPC, value);
	}

	if (KDSpeakerNPC) {
		if (collectionNPCContainer && (!collectionNPCContainer.mask || (
			//@ts-ignore
			collectionNPCContainer.mask.x != x || collectionNPCContainer.mask.y != y
		))) {
			if (collectionNPCContainer.mask) {
				let oldmask = collectionNPCContainer.mask;
				collectionNPCContainer.mask = null;
				//@ts-ignore
				oldmask.destroy();
			}

			// Create a graphics object to define our mask
			let mask = new PIXI.Graphics();
			// Add the rectangular area to show
			mask.beginFill(0xffffff);

			mask.drawRect(
				x,
				y,
				440 - 1,
				830 - 1
			);
			mask.endFill();
			mask.x = x;
			mask.y = y;
			collectionNPCContainer.mask = mask;
		}
		if (KinkyDungeonCheckClothesLoss || KDRefreshCharacter.get(KDSpeakerNPC)) {
			


			if (!NPCTags.get(KDSpeakerNPC)) {
				NPCTags.set(KDSpeakerNPC, new Map());
			}
			NPCTags.set(KDSpeakerNPC, KinkyDungeonUpdateRestraints(KDSpeakerNPC, value.id, 0));
			KDEntityRestraintMetadata.set(value.id, KDUpdateRestraintMetadata(value.id, 0));
		}
		KinkyDungeonDressPlayer(KDSpeakerNPC, false, false, 
			KDGameData.NPCRestraints ? KDGameData.NPCRestraints[value.id + ''] : undefined);

		

		if (KDToggleBigView && CollectionZoominDebug) {
			let zoomX = 0;
			let zoomY = 0;
			let zoomed = false;
			let width = 440;
			let height = KDToggleBigView || KDToggleCollectionInfo ? 830 : 730;
			let spriteX = x + 20 + (KDToggleBigView ? 0 : 100);
			let spriteY = y + 60;
			
			let spriteZoom = NPCTooltipZoomCurrent * (800)/1000;

			if (MouseIn(
				x,
				y,
				width,
				height
			)) {
				zoomX = 0.8 - 1.6*(MouseX - (x))/width;
				zoomY = 1 - 2*(MouseY - (y))/height;
				zoomed = true;
				NPCTooltipZoomIn = true;

				if (!KDNPCTooltipZoomReady()) {
					// nothing!
				} else if (NPCTooltipZoomCurrent == NPCTooltipZoomRatio) {
					NPCTooltipZoomX = zoomX;
					NPCTooltipZoomY = zoomY;
				} else {
					if (NPCTooltipZoomCurrent < NPCTooltipZoomRatio) {
						NPCTooltipZoomCurrent = Math.min(NPCTooltipZoomRatio, NPCTooltipZoomCurrent + 2.4 * KDDrawDelta*0.001);
					}


					if (NPCTooltipZoomX > zoomX) NPCTooltipZoomX = Math.max(zoomX, NPCTooltipZoomX - 2.4 * KDDrawDelta*0.001);
					else if (NPCTooltipZoomX < zoomX) NPCTooltipZoomX = Math.min(zoomX, NPCTooltipZoomX + 2.4 * KDDrawDelta*0.001);
					if (NPCTooltipZoomY > zoomY) NPCTooltipZoomY = Math.max(zoomY, NPCTooltipZoomY - 2.4 * KDDrawDelta*0.001);
					else if (NPCTooltipZoomY < zoomY) NPCTooltipZoomY = Math.min(zoomY, NPCTooltipZoomY + 2.4 * KDDrawDelta*0.001);
				}
			}


			

			let mesh = DrawCharacter(KDSpeakerNPC,
				 (NPCTooltipZoomX * 500 * (width)/500)
					+ spriteX,
				(NPCTooltipZoomY * 1000 * (height)/1000)
					+ spriteY,
				KDToggleBigView ? (800/1000) : (400/1000), false, 
				collectionNPCContainer, undefined, undefined, 120, false, undefined,
				"CollectionPortraitZoom");
			if (mesh) {
				mesh.scale.x = spriteZoom;
				mesh.scale.y = spriteZoom;
			}
		} else DrawCharacter(KDSpeakerNPC,
			x + 20 + (KDToggleBigView ? 0 : 100),
			y + 60,
			KDToggleBigView ? (800/1000) : (400/1000), true, undefined, 
			PIXI.SCALE_MODES.NEAREST, [], undefined, false, undefined,
			"CollectionPortrait");

		if (NPCTooltipZoomIn) {
			NPCTooltipZoomIn = false;
		} else if (KDNPCTooltipZoomOutReady()) {
			NPCTooltipZoomCurrent = Math.max(1, NPCTooltipZoomCurrent - 1.4 * KDDrawDelta*0.001);
			if (NPCTooltipZoomX > 0) NPCTooltipZoomX = Math.max(0, NPCTooltipZoomX - 1.4 * KDDrawDelta*0.001);
			else if (NPCTooltipZoomX < 0) NPCTooltipZoomX = Math.min(0, NPCTooltipZoomX + 1.4 * KDDrawDelta*0.001);
			if (NPCTooltipZoomY > 0) NPCTooltipZoomY = Math.max(0, NPCTooltipZoomY - 1.4 * KDDrawDelta*0.001);
			else if (NPCTooltipZoomY < 0) NPCTooltipZoomY = Math.min(0, NPCTooltipZoomY + 1.4 * KDDrawDelta*0.001);
		}


		if (!KDToggleBigView && !KDToggleCollectionInfo) {
			let III = 0;
			let buttonSpacing = 85;

			III = KDCollectionTabDraw[tab || "Default"](value, buttonSpacing, III, x, y);

			let assigned = !(!value.Facility);
			let valid = KDCurrentFacilityCollectionType.some((type) => {
				return KDFacilityCollectionDataTypeMap[type] == value.status;
			}) && KDCurrentFacilityCollectionType.some((type) => {
				return KDValidateServant(value, KDCurrentFacilityTarget, type);
			});


			let collType = valid ? KDCurrentFacilityCollectionType.find((type) => {
				return KDFacilityCollectionDataTypeMap[type] == value.status;
			}) : "";

			if (KDGameData.Collection[value.id + ""] && KDCurrentFacilityTarget) {
				let dd = KDGameData.FacilitiesData[collType + "_" + KDCurrentFacilityTarget];
				let fac = KDFacilityTypes[KDCurrentFacilityTarget];
				if (dd && fac
					&& fac["max" + collType]
					&& (assigned
						||  dd.length < fac["max" + collType]()
					)) {

					KDDraw(kdcanvas, kdpixisprites, "facilityAssignIcon",
						KinkyDungeonRootDirectory + `UI/Facility_${(assigned || !valid) ?"X" :
							collType
						}.png`,
						x + 10 + buttonSpacing*III, y + 730 - 10 - 80, 80, 80, undefined, {
							zIndex: 160,
						}
					);
					DrawButtonKDEx("facilityAssign", (_b) => {
						if (!valid) return false;
						if (!assigned) {
							let data = KDGameData.FacilitiesData[collType + "_" + KDCurrentFacilityTarget];
							if (data && (!KDFacilityCollectionCallback || KDFacilityCollectionCallback(value.id))) {
								data.push(value.id);
								value.Facility = KDCurrentFacilityTarget;
							}
						} else {
							let listRender = Object.entries(KDFacilityTypes).filter((entry) => {
								return entry[1].prereq();
							});
							for (let f of listRender) {
								for (let dt of KDFacilityCollectionDataTypes) {
									let data: number[] = KDGameData.FacilitiesData[dt + "_" + f[0]];
									if (data?.includes(value.id)) {
										delete value.Facility;
										data.splice(data.indexOf(value.id), 1);
										break;
									}
								}
							}
							// Failsafe
							delete value.Facility;
						}

						KDValidateAllFacilities();
						return true;
					}, true, x + 10 + buttonSpacing*III++, y + 730 - 10 - 80, 80, 80, "", KDBaseWhite,
					KinkyDungeonRootDirectory + `UI/Facility/${value.Facility || KDCurrentFacilityTarget}.png`,
					undefined, undefined, !valid, (!valid) ? KDBaseRed : undefined, undefined, undefined, undefined, KDButtonTooltip(TextGet(`KDCollection${assigned ? "Remove" : "Assign"}`) + TextGet("KDFacility_" + (assigned ? value.Facility : KDCurrentFacilityTarget)), undefined, "center"));
				}

			}
		}


	} else {
		
		KDDraw(kdcanvas, kdpixisprites, value.name + "_coll," + value.id, KinkyDungeonRootDirectory + dir + sp + ".png",
			x + 20,
			y + 80,
			400, 400, undefined);
	}


}


let KDLastRestrainingTarget: number = 0;
let KDLastRestrainingTargetTime: number = 0;
let KDLastRestrainingTargetTimeDelay = 2000;

/**
 * @param id
 * @param x
 * @param y
 */
function KDDrawCollectionRestrain(id: number, x: number, y: number) {
	if (!KDGameData.CollectionSorted) KDSortCollection();

	if (id != KDLastRestrainingTarget || CommonTime() > (KDLastRestrainingTargetTime + KDLastRestrainingTargetTimeDelay)) {
		KDLastRestrainingTargetTime = CommonTime();
		KDLastRestrainingTarget = id;
		UpdateRestraintBindingData = true;
	}

	KDDrawCollectionRestrainMain(id, x, y);
	if (KDGetGlobalEntity(id) || KDGameData.Collection[id + ""])
		KDDrawSelectedCollectionMember((KDGameData.Collection[id + ""] && !KDNPCUnavailable(id, KDGameData.Collection[id + ""].status)) ?
		KDGameData.Collection[id + ""] : KDGetVirtualCollectionEntry(id), x - 460, 150, 0, "Restrain");
}

/**
 * Gets the collection entry, or a virtual one if one doesnt exist
 * @param id
 */
function KDGetVirtualCollectionEntry(id: number): KDCollectionEntry {
	if (KDGameData.Collection["" + id]) return KDGameData.Collection["" + id];

	let enemy = KDGetGlobalEntity(id);
	if (!enemy) return null;
	let entry: KDCollectionEntry = {
		id: enemy.id,
		name: KDIsNPCPersistent(id) ?
			KDGetPersistentNPC(enemy.id).Name
			: enemy.CustomName || TextGet("Name" + enemy.Enemy.name),
		sprite: (enemy.CustomSprite) || enemy.Enemy.name,
		// @ts-ignore
		customSprite: (enemy.CustomSprite),
		color: enemy.CustomNameColor || KDBaseLightGrey,
		Faction: KDGetFaction(enemy) || KDGetFactionOriginal(enemy),
		class: "stranger",
		Training: -100,
		status: "stranger",
		oldstatus: "stranger",
		type: enemy.Enemy.name,
		Enemy: enemy.modified ? enemy.Enemy : undefined,
		Willpower: 100 * (enemy.hp / enemy.Enemy.maxhp),
		Facility: undefined,
		flags: undefined,
	};

	// Custom outfit
	if (enemy.outfit) entry.outfit = enemy.outfit;

	// Custom style
	if (enemy.style) {
		let style = KDModelStyles[enemy.style];
		if (style) {
			if (!entry.bodystyle && style.Bodystyle) {
				entry.bodystyle = style.Bodystyle[Math.floor(Math.random() * style.Bodystyle.length)];
			}
			if (!entry.hairstyle && style.Hairstyle) {
				entry.hairstyle = style.Hairstyle[Math.floor(Math.random() * style.Hairstyle.length)];
			}
			if (!entry.facestyle && style.Facestyle) {
				entry.facestyle = style.Facestyle[Math.floor(Math.random() * style.Facestyle.length)];
			}
			if (!entry.cosplaystyle && style.Cosplay) {
				entry.cosplaystyle = style.Cosplay[Math.floor(Math.random() * style.Cosplay.length)];
			}
		}
	}

	return entry;
}
/**
 * Gets the collection entry, or a virtual one if one doesnt exist
 * @param id
 */
function KDGetVirtualCollectionEntryEntity(enemy: entity): KDCollectionEntry {

	if (!enemy) return null;
	let id = enemy.id;
	if (KDGameData.Collection["" + id]) return KDGameData.Collection["" + id];
	let entry: KDCollectionEntry = {
		id: enemy.id,
		name: KDIsNPCPersistent(id) ?
			KDGetPersistentNPC(enemy.id).Name
			: enemy.CustomName || TextGet("Name" + enemy.Enemy.name),
		sprite: (enemy.CustomSprite) || enemy.Enemy.name,
		// @ts-ignore
		customSprite: (enemy.CustomSprite),
		color: enemy.CustomNameColor || KDBaseLightGrey,
		Faction: KDGetFaction(enemy) || KDGetFactionOriginal(enemy),
		class: "stranger",
		Training: -100,
		status: "stranger",
		oldstatus: "stranger",
		type: enemy.Enemy.name,
		Enemy: enemy.modified ? enemy.Enemy : undefined,
		Willpower: 100 * (enemy.hp / enemy.Enemy.maxhp),
		Facility: undefined,
		flags: undefined,
	};

	// Custom outfit
	if (enemy.outfit) entry.outfit = enemy.outfit;

	// Custom style
	if (enemy.style) {
		let style = KDModelStyles[enemy.style];
		if (style) {
			if (!entry.bodystyle && style.Bodystyle) {
				entry.bodystyle = style.Bodystyle[Math.floor(Math.random() * style.Bodystyle.length)];
			}
			if (!entry.hairstyle && style.Hairstyle) {
				entry.hairstyle = style.Hairstyle[Math.floor(Math.random() * style.Hairstyle.length)];
			}
			if (!entry.facestyle && style.Facestyle) {
				entry.facestyle = style.Facestyle[Math.floor(Math.random() * style.Facestyle.length)];
			}
			if (!entry.cosplaystyle && style.Cosplay) {
				entry.cosplaystyle = style.Cosplay[Math.floor(Math.random() * style.Cosplay.length)];
			}
		}
	}

	return entry;
}



/**
 * @param id
 * @param x
 * @param y
 */
function KDDrawCollectionRestrainMain(id: number, x: number, y: number) {
	let restraints = KDGetNPCRestraints(id);
	KDDrawNPCRestrain(id, restraints, x, y);
}

function KDIsImprisonedByEnemy(id: number) {
	return KDIsImprisoned(KDGetGlobalEntity(id))
	&& !KDIsInPlayerBase(id);
}

/**
 * @param id
 * @param status
 */
function KDNPCUnavailable(id: number, status: string): boolean {
	return KDGameData.Collection[id + ""]?.escaped || (KDIsNPCPersistent(id) &&
		(
			//KDGameData.NPCRestraints[id + ""]?.Device != undefined
			KDGetPersistentNPC(id).captured
			|| !(KDGetPersistentNPC(id).collect || (status && !KDIsInPartyID(id)))
		))
		|| (status && KDIsInCapturedPartyID(id))
		|| (KDGetGlobalEntity(id) &&
			(KDIsImprisonedByEnemy(id))
			|| (KinkyDungeonFindID(id)
			&& !KDIsImprisoned(KinkyDungeonFindID(id)) && KDHostile(KinkyDungeonFindID(id))));

}

let KDNPCChar: Map<number, Character> = new Map();
let KDNPCChar_ID: Map<Character, number> = new Map();
let KDNPCStyle = new Map();
let KDCollectionSelected = 0;
let KDCollectionGuestRows = 2;
let KDCollectionRows = 6;
let KDCollectionColumns = 10;
let KDCollectionSpacing = 80;

let KDDrawnCollectionInventory: KDCollectionEntry[] = [];

function KDResetCollectionUI() {
	KDRenameNPC = false;
	KDRefreshCharacter.get(KDSpeakerNPC);
}

let KDCollectionGenPerFrame = 2;
let KDCollectionGenThisFrame = 0;

let KDCollFilterCache: Map<number, {key: string, str: string}> = new Map();

function KDCollFilterString(value: KDCollectionEntry): string {
	let key = value.name + "|" + value.type + "|" + (value.Faction || "");
	let cached = KDCollFilterCache.get(value.id);
	if (cached?.key == key) return cached.str;
	let str = [
		value.name,
		value.type || "",
		TextGet("Name" + value.type),
		value.Faction ? TextGet("KinkyDungeonFaction" + value.Faction) : "",
	].join("\n").toLocaleUpperCase();
	KDCollFilterCache.set(value.id, {key: key, str: str});
	return str;
}

function KDCollectionEntryTooltip(value: KDCollectionEntry): HoverObject {
	let lines: {str: string, color?: string}[] = [
		{str: TextGet("Name" + value.type)},
	];
	if (value.Facility)
		lines.push({str: TextGet("KDFacilityAssignedTo", {
		Facility: TextGet("KDFacility_" + value.Facility)
		})});
	if (value.escaped)
		lines.push({str: TextGet("KDCollectionTooltipEscaped"), color: KDBaseOrange});
	else if (value.escapegrace)
		lines.push({str: TextGet("KDCollectionTooltipEscapeRisk"), color: KDBaseYellow});
	return Object.assign(
		KDButtonTooltip(value.name, undefined, "center"), 
		{
			TitleTextColorBack: (value.color && value.color != KDBaseWhite && value.color != "#ffffff") ?
				value.color
				: KDTextWhite,
			extralines: lines,
		});
}

function KDDrawCollectionInventory(x: number, y: number, drawCallback?: (value: KDCollectionEntry, X: number, Y: number) => void) {
	if (!KDGameData.CollectionSorted) KDSortCollection();
	KDCollectionGenThisFrame = 0;

	if (!KDGameData.NPCRestraints) KDGameData.NPCRestraints = {};

	let ww = 800;
	let xpad = 24;
	for (let i = 0; i < KDCollectionTabStatusOptions.length; i++) {
		let option = KDCollectionTabStatusOptions[i];
		// Down-left/down-right switch to the first/second tab
		let tabHotkey = i == 0 ? KinkyDungeonKey[6] : (i == 1 ? KinkyDungeonKey[7] : "");
		DrawButtonKDEx("collectionTab" + option, (_b) => {
			KDSetCollectionTabStatus(option);
			return true;
		},true,
		x + xpad/2 + KDCollectionColumns * KDCollectionSpacing/2 - 400 + i * ww/KDCollectionTabStatusOptions.length,
		y - KDCollectionSpacing + 12 + (1+ KDCollectionGuestRows)*KDCollectionSpacing,
		ww/KDCollectionTabStatusOptions.length - xpad, 50, TextGet("KDCollectionTabStatusOption_" + option), KDBaseWhite, "",
		"", false, KDCollectionTabStatus != option, KDButtonColor, undefined, undefined, {
			centered: true,
			hotkey: (tabHotkey && KDCollectionTabStatus != option) ? KDHotkeyToText(tabHotkey) : undefined,
			hotkeyPress: tabHotkey || undefined,
		});
	}


	let TF = KDTextField("CollFilter",
		x + xpad/2 + KDCollectionColumns * KDCollectionSpacing/2
		,
		y - KDCollectionSpacing + 20, 400, 45, "text", "", "45");
	if (TF.Created) {
		//KDCollFilter = "";
		ElementValue("CollFilter", KDCollFilter || "");
		TF.Element.oninput = (_event) => {
			KDCollFilter = ElementValue("CollFilter");
			KDResetCollectionScroll();
		};
	}

	if (!KDGameData.AutoRelease) {
		KDGameData.AutoRelease = {
			Escaped: false,
			NonNotable: false,
		};
	}

	DrawCheckboxKDEx("KDAutoRelease_NonNotable", (_bdata) => {
		KDSendInput("changeAutorelease", {
			type: "NonNotable"
		})
		return true;
	}, true,
	x + xpad/2 + KDCollectionColumns * KDCollectionSpacing/2 - 840,
	y - KDCollectionSpacing + 14, 64, 64,
	TextGet("KDAutoRelease_NonNotable"), KDGameData.AutoRelease.NonNotable,
	false, KDBaseWhite, undefined, {
		fontSize: 24
	});
	DrawCheckboxKDEx("KDAutoRelease_Escaped", (_bdata) => {
		KDSendInput("changeAutorelease", {
			type: "Escaped"
		})
		return true;
	}, true,
	x + xpad/2 + KDCollectionColumns * KDCollectionSpacing/2 - 400,
	y - KDCollectionSpacing + 14, 64, 64,
	TextGet("KDAutoRelease_Escaped"), KDGameData.AutoRelease.Escaped,
	false, KDBaseWhite, undefined, {
		fontSize: 24
	});



	// Collection
	let listY = y + KDCollectionSpacing * (KDCollectionGuestRows + 1);
	let scrollbarSize = 28;
	let listW = KDCollectionColumns * KDCollectionSpacing + 8 + scrollbarSize;
	let listH = KDCollectionRows * KDCollectionSpacing;

	let signature = KDCollectionListSignature();
	if (KDClipCollectionIndex || signature != KDCollectionListLastSignature || ShouldUpdateList(KDCollectionListID)) {
		KDClipCollectionIndex = false;
		KDCollectionListLastSignature = signature;
		KDPopulateCollectionList();
		PopulateList(KDCollectionListID, x, listY, listW, listH, 
			10, KDCollectionRows,
			KDSplitIntoSublists(KDCollectionListEntries, KDCollectionColumns), false);
	}
	
	let entries = KDCollectionListEntries;
	let guests = KDCollectionListGuests;
	let selectedIndex = entries.findIndex((value) => {return value.id == KDCollectionSelected;}) + 1;
	let servantselected = KDGameData.Collection[KDCollectionSelected]?.status == "Servant";

	let rendered: KDCollectionEntry[] = [];
	KDDrawScrollableList(KDCollectionListID, true, (
		container: PIXIContainer,
		isClickable: boolean,
		row: KDCollectionEntry[],
		listRow: number,
		visualIndex: number,
		isSelected: boolean,
		_listSelectedIndex: number,
		list: KDScrollableListData) => {
			let offscreen = visualIndex <= -1 || visualIndex >= list.num_per_page;
			let fullyVisible = !offscreen && isClickable && visualIndex > -0.5 && visualIndex < list.num_per_page - 0.5;
			for (let i = 0; i < row?.length || 0; i++) {
				let value = row[i];
				let index = listRow * KDCollectionColumns + i;
				let hk = selectedIndex > 0
					? KDFindHotkeyInGrid(index, selectedIndex - 1, entries, KDCollectionColumns,
						KinkyDungeonKey[0], KinkyDungeonKey[2], KinkyDungeonKey[1], KinkyDungeonKey[3])
					: ((index == 0 && !servantselected) ? KinkyDungeonKey[3] : "");
				let XX = list.x + i * KDCollectionSpacing;
				let YY = list.y + KDCollectionSpacing * visualIndex;
				if (fullyVisible) rendered.push(value);
				
				if (offscreen) {
					if (hk) DrawButtonKDEx(value.name + "_collhk," + value.id, (_data) => {
						KDCollectionSelectEntry(value.id, true);
						return true;
					}, true, PIXIWidth, PIXIHeight, 10, 10, "", KDBaseWhite, "", undefined, undefined, true,
					undefined, undefined, undefined, 
					{
						invisible: true,
						hotkeyPress: hk
					});
					continue;
				} else
				KDDrawCollectionEntry(container, value, XX, YY, "_coll,", fullyVisible,
					fullyVisible ? drawCallback : undefined, hk);
			}
			return false;
		}, false, false, scrollbarSize);

	if (entries.length == 0 && KDCollectionTabStatus == '' && KDGameData.Party && KDGameData.Party.length > 0) {
		KDCollectionTabStatus = 'Guest'; // auto go to guests
	}

	// Iterate thru servants  array
	let YY = y;
	let XX = x;
	let column = 0;

	let shownServants = guests.slice(0, KDCollectionColumns * KDCollectionGuestRows);
	let servantIndex = shownServants.findIndex((value) => {return value.id == KDCollectionSelected;});
	// hotkey to jump to servants
	if (shownServants.length > 0) {
		// add invisible buttons for this functionality
		for (let key of [KinkyDungeonKey[5], KinkyDungeonKey[4]]) {
			if (servantIndex < 0 && key == KinkyDungeonKey[5]) continue;
			DrawButtonKDEx("collservantjump_" + key, (_data) => {
				KDCollectionSelectEntry(shownServants[0].id, false);
				return true;
			}, true, PIXIWidth, PIXIHeight, 10, 10, "", KDBaseWhite, "", undefined, undefined, true,
			undefined, undefined, undefined, 
			{
				invisible: true,
				hotkeyPress: key
			});
		}
	}

	for (let i = 0; i < KDCollectionColumns * KDCollectionGuestRows; i++) {
		if (i < guests.length) {
			let hk = servantIndex >= 0
				? KDFindHotkeyInGrid(i, servantIndex, shownServants, KDCollectionColumns,
					KinkyDungeonKey[0], KinkyDungeonKey[2], KinkyDungeonKey[1], KinkyDungeonKey[3])
				: (i == 0 ? KinkyDungeonKey[5] : "");
			KDDrawCollectionEntry(kdcanvas, guests[i], XX, YY, "_guest,", true, drawCallback, hk);
		} else {
			// Render empty square
			FillRectKD(kdcanvas, kdpixisprites, "guestslot_" + i, {
				Left: XX,
				Top: YY,
				Width: 79,
				Height: 79,
				Color: KDBaseBlack,
				LineWidth: 1,
				zIndex: -20,
				alpha: 0.5
			});
		}

		column++;
		if (column >= KDCollectionColumns) {
			column = 0;
			XX = x;
			YY += KDCollectionSpacing;
		} else XX += KDCollectionSpacing;
	}

	if (KDCollectionSelected && KDGameData.Collection[KDCollectionSelected]) {
		KDDrawSelectedCollectionMember(KDGameData.Collection[KDCollectionSelected], 
			x - 460, 150, selectedIndex, KDCollectionTab);
	} else DrawTextFitKD(TextGet("KDCollectionSelect"), 
	x - 240, 500, 500, KDBaseWhite, KDTextGray0, 24);


	KDDrawnCollectionInventory = rendered;
}

let KDCollectionListID = "collectionList";
let KDCollectionListEntries: KDCollectionEntry[] = [];
let KDCollectionListGuests: KDCollectionEntry[] = [];


let KDCollectionListLastSignature = "";
let KDCollectionListLastSorted: KDCollectionEntry[] = null;

function KDCollectionListSignature(): string {
	if (KDCollectionListLastSorted != KDGameData.CollectionSorted) {
		KDCollectionListLastSorted = KDGameData.CollectionSorted;
		// force rerender
		KDCollectionListLastSignature = "";
	}
	let sig = KDCollectionTabStatus + "|" + (KDCollFilter || "") + "|" + (KDGameData.CollectionSorted?.length || 0);
	for (let f of Object.values(KDCollectionFilters)) sig += "|" + (f.Current || 0);
	return sig;
}

function KDPopulateCollectionList() {
	let filters = [];
	for (let f of Object.values(KDCollectionFilters)) {
		if (f.Current && f.Options[f.Current]) {
			filters.push(f.FilterCode[f.Options[f.Current]]);
		}
	}

	let cf = KDCollFilter ? KDCollFilter.toLocaleUpperCase() : null;
	let entries: KDCollectionEntry[] = [];
	let guests: KDCollectionEntry[] = [];
	for (let value of KDGameData.CollectionSorted) {
		if (cf && !KDCollFilterString(value).includes(cf)) continue;
		if (value.status == "Servant") {
			guests.push(value);
			continue;
		}
		if (value.status != KDCollectionTabStatus) continue;
		if (filters.length > 0 && filters.some((filter) => {return !filter(value);})) continue;
		entries.push(value);
	}
	KDCollectionListEntries = entries;
	KDCollectionListGuests = guests;
}

function KDResetCollectionScroll() {
	let list = KDScrollableListDataset[KDCollectionListID];
	if (list) {
		list.index = 0;
		list.visual_index = 0;
	}
	ForceUpdateList(KDCollectionListID);
}

function KDSetCollectionTabStatus(option: string) {
	if (KDCollectionTabStatus == option) return;
	KDCollectionTabStatus = option;

	if (KDGameData.Collection[KDCollectionSelected]?.status == "Servant") {
		KDPopulateCollectionList();
		KDResetCollectionScroll();
		if (KDCollectionListEntries.length > 0) {
			KDCollectionSelectEntry(KDCollectionListEntries[0].id, false);
		} else if (KDCollectionSelected) {
			KDCollectionSelected = 0;
			KDResetCollectionUI();
		}
	}
}

function KDCollectionSelectEntry(id: number, scroll: boolean) {
	KDCollectionSelected = id;
	KDResetCollectionUI();
	if (scroll) KDCollectionScrollToSelected();
}

function KDCollectionScrollToSelected() {
	let list = KDScrollableListDataset[KDCollectionListID];
	if (!list) return;
	let index = KDCollectionListEntries.findIndex((value) => {return value.id == KDCollectionSelected;});
	if (index < 0) return;
	let row = Math.floor(index / KDCollectionColumns);
	if (row < list.index) list.index = row;
	else if (row >= list.index + list.num_per_page) list.index = row - list.num_per_page + 1;
	list.index = KDClamp(list.index, list.min, list.max);
}

function KDDrawCollectionEntry(container: PIXIContainer, value: KDCollectionEntry, XX: number, YY: number,
	buttonSuffix: string, enabled: boolean,
	drawCallback?: (value: KDCollectionEntry, X: number, Y: number) => void, hotkey?: string) {
	if (value.status) KDGetPersistentNPC(value.id); // All guests and servants are persistent
	let sp = (value.sprite || value.type);
	let dir = "Enemies/";
	let enemyType = value.Enemy || KinkyDungeonGetEnemyByName(value.type);

	if (!value.status) {
		// Prisoner
		dir = value.customSprite ? "Enemies/CustomSpriteBound/" : "EnemiesBound/";
		if (!value.customSprite) sp = enemyType.bound;
	} else {
		dir = value.customSprite ? "Enemies/CustomSprite/" : "Enemies/";
	}

	let drawChar = false;
	if (((KDToggles.ShowServantNPCSprites && value.status == "Servant")
		|| (KDToggles.ShowOtherNPCSprites && value.status != "Servant"))
		&& (KDNPCChar.get(value.id) || KDCollectionGenThisFrame++ < KDCollectionGenPerFrame)) {
		if (!KDNPCChar.get(value.id)) KDGenCharForCollection(value, enemyType);
		let char = KDNPCChar.get(value.id);
		// We refresh
		if (value.refreshSprite
			|| !kdpixisprites.get("xspr_" + value.id)) {
			if (char)
				KDRefreshCharacter.set(char, true);
			if (!NPCTags.get(char)) {
				NPCTags.set(char, new Map());
			}
			NPCTags.set(char, KinkyDungeonUpdateRestraints(char, value.id, 0));
			KDEntityRestraintMetadata.set(value.id, KDUpdateRestraintMetadata(value.id, 0));
			value.refreshSprite = false;
		}
		if (KDRefreshCharacter.get(char) || KDUpdateEnemySprites)
			KinkyDungeonDressPlayer(char, false, false, KDGameData.NPCRestraints ? KDGameData.NPCRestraints[value.id + ''] : undefined);

		kdpixisprites.set("xspr_" + value.id, {}); // Hijack pixisprites due to desired functionality
		kdSpritesDrawn.set("xspr_" + value.id, true);

		let size = 79;
		drawChar = true;
		DrawCharacter(char,
			XX + size/2.9,
			YY + size*0.2,
			size/1300, false, container, undefined,
			CHIBIMOD, 101, false, undefined,
			value.name + (container == kdcanvas ? "_coll," : "_colllist,") + value.id, CHIBIMODEND);
	}

	DrawButtonKDExTo(container, value.name + buttonSuffix + value.id, (data) => {
		KDCollectionSelectEntry(value.id, data?.source == "hotkey");
		return true;
	}, enabled,
	XX,
	YY,
	79, 79, "", KDBaseWhite, drawChar ? "" : (KinkyDungeonRootDirectory + dir + sp + ".png"),
	"", !enabled, KDCollectionSelected != value.id, KDButtonColor, undefined, undefined, {
		centered: true,
		hotkey: hotkey ? KDHotkeyToText(hotkey) : undefined,
		hotkeyPress: hotkey || undefined,
	}, 0,
	enabled ? KDCollectionEntryTooltip(value) : undefined);

	if (drawCallback) drawCallback(value, XX, YY);

	if (KDNPCUnavailable(value.id, value.status) || value.escapegrace) {
		let icon = KDGetPersistentNPC(value.id)?.captured
			? ((KDCompareLocation(KDGetNPCLocation(value.id), KDGetCurrentLocation())
			&& !KinkyDungeonFindID(value.id)) ? "InspectQuestion" : "Inspect")
			: ((value.escaped ? "escaped"
			: (value.escapegrace ? "escapegrace" :
				(KDIsInPartyID(value.id) ? (!!KinkyDungeonFindID(value.id) ? "party" : "Inspect") : "jail")
			)));
		KDDraw(container, kdpixisprites, value.name + "_jail," + value.id,
			KinkyDungeonRootDirectory + "UI/" + icon + ".png",
			XX + 36,
			YY + 36,
			36, 36, undefined, {
				zIndex: 110
			});
	} else if (value.status && KDIsInPartyID(value.id)) {
		KDDraw(container, kdpixisprites, value.name + "_party," + value.id,
			KinkyDungeonRootDirectory + "UI/Star.png",
			XX + 48,
			YY + 48,
			28, 28, undefined, {
				zIndex: 110
			});
	}
	if (value.Facility) {
		KDDraw(container, kdpixisprites, value.name + "_fac," + value.id,
			KinkyDungeonRootDirectory + "UI/Facility/" + value.Facility + ".png",
			XX,
			YY + 36,
			36, 36, undefined, {
				zIndex: 110
			});
	}
}

/**
 * @param value
 */
function KDValidateEscapeGrace(value: KDCollectionEntry): boolean {
	if (KDWantsToEscape(value)) {
		let entity = KDGetGlobalEntity(value.id);
		let bondageAmount = Math.min(entity?.boundLevel || 0,
			KDGetExpectedBondageAmountTotal(value.id, entity));
		let enemy = KinkyDungeonGetEnemyByName(value.type);
		if (enemy && bondageAmount < enemy.maxhp * KDNPCStruggleThreshMultType(enemy)) {
			value.escapegrace = true;
		} else value.escapegrace = undefined;
	} else value.escapegrace = undefined;
	return value.escapegrace;
}

function KDSortCollection() {
	KDValidateAllFacilities();
	if (!KDGameData.Collection) {
		KDGameData.Collection = {};
	}

	for (let value of Object.values(KDGameData.Collection)) {
		KDValidateEscapeGrace(value);
		if (value.status) KDGetPersistentNPC(value.id); // All guests and servants are persistent
	}


	let newCollection = {};

	for (let value of Object.entries(KDGameData.Collection)) {
		if (!!KinkyDungeonGetEnemyByName(value[1].type)) newCollection[value[0]] = value[1];
		else KinkyDungeonSendTextMessage(10, TextGet("KDMissingEnemyType"), "#ffffff")
	}

	KDGameData.Collection = newCollection;

	KDCollFilterCache = new Map();


	KDGameData.CollectionGuests = 0;
	KDGameData.CollectionSorted = Object.values(KDGameData.Collection).sort(
		(a, b) => {
			let apri = KDEnemyTypeRank(KinkyDungeonGetEnemyByName(a.type));
			let bpri = KDEnemyTypeRank(KinkyDungeonGetEnemyByName(b.type));
			if (KDNPCUnavailable(a.id, a.status)) apri -= 100;
			if (KDNPCUnavailable(b.id, b.status)) bpri -= 100;
			if (a.escaped) apri -= 20;
			else if (a.escapegrace) apri -= 10;
			if (b.escaped) bpri -= 20;
			else if (b.escapegrace) bpri -= 10;
			if (a.status) apri += 1000;
			if (b.status) bpri += 1000;
			return bpri-apri;
		}
	);
	for (let a of KDGameData.CollectionSorted) {
		if (a.status == "Servant") KDGameData.CollectionGuests++;
	}

}

/**
 * @param enemy
 */
function KDGenEnemyName(enemy: entity): string {
	if (enemy?.Enemy?.nonHumanoid || enemy?.Enemy?.noName) return TextGet("Name" + enemy.Enemy.name);
	let faction = KDGetFaction(enemy) || KDGetFactionOriginal(enemy);
	let nameList = KDFactionProperties[faction]?.nameList ? KDFactionProperties[faction].nameList[Math.floor(Math.random() * KDFactionProperties[faction].nameList.length)] : faction;
	if (enemy.Enemy?.nameList) nameList = enemy.Enemy?.nameList;
	if (KDNameList[nameList]) return KDNameList[nameList][Math.floor(KDNameList[nameList].length * KDRandom())];
	else return KDNameList.default[Math.floor(KDNameList.default.length * KDRandom())];
}

/**
 * @deprecated
 * @param enemy
 */
function KDGetEnemyName(enemy: entity): string {
	return KDGenEnemyName(enemy);
}


let KDCollectionTabScreen = {

};

let KDCanImprisonInFurnitureCacheTime = 250;
let KDCanImprisonInFurnitureCache: Map<string, {result: boolean, time: number}> = new Map();

function KDCanImprisonInFurniture(value: KDCollectionEntry, x: number, y: number, allowCache: boolean = true): boolean {
	let key = value.id + "," + x + "," + y;
	let now = CommonTime();
	if (allowCache) {
		let cached = KDCanImprisonInFurnitureCache.get(key);
		if (cached && now - cached.time < KDCanImprisonInFurnitureCacheTime) return cached.result;
	}

	let result = false;
	let furn = KDFurniture[KinkyDungeonTilesGet(x + ',' + y)?.Furniture];
	let enemy = value.Enemy || KinkyDungeonGetEnemyByName(value.type);
	if (furn?.restraintTag && enemy?.bound && !enemy.allied && KDCapturableType(enemy)) {
		result = !!KinkyDungeonGetRestraint(
			{tags: [furn.restraintTag]}, MiniGameKinkyDungeonLevel,
			KDCurrIndex(),
			true,
			"",
			true,
			false,
			false, undefined, true)
			&& KDGetNPCEligibleRestraints_fromTags(value.id, [furn.restraintTag], {forceLock: "White"}).length > 0;
	}

	KDCanImprisonInFurnitureCache.set(key, {result: result, time: now});
	return result;
}

let KDCollectionTabDraw: Record<string, KDCollectionTabDrawDef> = {
	Imprison: (value, buttonSpacing, III, x, y) => {
		let entity = KinkyDungeonFindID(value.id) || KinkyDungeonEntityAt(KDGameData.InteractTargetX, KDGameData.InteractTargetY);
		let canImprison = !entity && !KDNPCUnavailable(value.id, value.status)
			&& KDCanImprisonInFurniture(value, KDGameData.InteractTargetX, KDGameData.InteractTargetY);
		DrawButtonKDEx("ImprisonNPC", (_b) => {

			if (entity || KDNPCUnavailable(value.id, value.status)) {
				return false;
			}

			if (!KDCanImprisonInFurniture(value, KDGameData.InteractTargetX, KDGameData.InteractTargetY, false)) {
				if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/ClickError.ogg");
				return true;
			}

			let tile = KinkyDungeonTilesGet(KDGameData.InteractTargetX + ',' + KDGameData.InteractTargetY);
			let furn = KDFurniture[tile.Furniture];
			let en = DialogueCreateEnemy(KDGameData.InteractTargetX, KDGameData.InteractTargetY,
				(value.Enemy || KinkyDungeonGetEnemyByName(value.type)).name, value.id, true);
			if (en) {
				KDImprisonEnemy(en, true, "PrisonerJailOwn", [furn.restraintTag],
					 undefined, undefined, undefined, undefined, "White"
				);
				//en.ceasefire = 9999;
				en.playWithPlayer = 0;
				if (KDNPCChar.get(en.id))
					KDRefreshCharacter.set(KDNPCChar.get(en.id), true);
				KDUpdatePersistentNPC(en.id, true);
				//KDGoToScreen("Game");
				KinkyDungeonAdvanceTime(1);
			}

			if (KDSoundEnabled())
				AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/" + "LockHeavy" + ".ogg");
			return true;
		}, true, x + 10 + buttonSpacing*III++, y + 730 - 10 - 80, 80, 80,
		"", KDBaseWhite, KinkyDungeonRootDirectory + "UI/Imprison.png",
		undefined, undefined, entity != undefined,
			!canImprison ? KDBaseRed : KDButtonColor, undefined, undefined, {
				centered: true,
			}, KDButtonTooltip((entity || KDNPCUnavailable(value.id, value.status) || canImprison) ? TextGet("KDImprison") : TextGet("KDImprisonCantFit", {EName: value.name}), undefined, "center"));
		return III;
	},
	Dropoff: (value, buttonSpacing, III, x, y) => {
		let entity = KinkyDungeonFindID(value.id) || KinkyDungeonEntityAt(KDGameData.InteractTargetX, KDGameData.InteractTargetY);
		DrawButtonKDEx("DropoffNPC", (_b) => {

			if (entity || KDNPCUnavailable(value.id, value.status)) {
				return false;
			}

			let nearestJail = KinkyDungeonNearestJailPoint(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y);
			if (nearestJail && nearestJail.x == KDGameData.InteractTargetX && nearestJail.y == KDGameData.InteractTargetY) {
				let rest = KinkyDungeonGetRestraint({tags: nearestJail.restrainttags},
					KDGetEffLevel(),KDCurrIndex(),
					true,
					"",
					true,
					false,
					false, undefined, true);
				if (rest) {
					let en = DialogueCreateEnemy(KDGameData.InteractTargetX, KDGameData.InteractTargetY,
						(value.Enemy || KinkyDungeonGetEnemyByName(value.type)).name, value.id, true);
					if (en) {
						KDBreakTether(en);
						KDMoveEntity(en,
							KDGameData.InteractTargetX + (nearestJail.direction?.x || 0),
							KDGameData.InteractTargetY + (nearestJail.direction?.y || 0), false);
						en.visual_x = KDGameData.InteractTargetX + (nearestJail.direction?.x || 0);
						en.visual_y = KDGameData.InteractTargetY + (nearestJail.direction?.y || 0);
						KDSetNPCRestraint(en.id, "Device", {
							name: rest.name,
							lock: "White",
							id: KinkyDungeonGetItemID(),
							faction: KDDefaultNPCBindPalette,
						});
						KDNPCRestraintTieUp(en.id, {
							name: rest.name,
							lock: "White",
							id: KinkyDungeonGetItemID(),
							faction: KDDefaultNPCBindPalette,
						}, 1);
						//en.ceasefire = 9999;
						en.playWithPlayer = 0;
						if (KDNPCChar.get(en.id))
							KDRefreshCharacter.set(KDNPCChar.get(en.id), true);
						KDUpdatePersistentNPC(en.id, true);
						//KDGoToScreen("Game");
						KinkyDungeonAdvanceTime(1);
					}
				}

				if (KDSoundEnabled())
					AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/" + "LockHeavy" + ".ogg");
			}

			return true;
		}, true, x + 10 + buttonSpacing*III++, y + 730 - 10 - 80, 80, 80,
		"", KDBaseWhite, KinkyDungeonRootDirectory + "UI/Imprison.png",
		undefined, undefined, entity != undefined,
			KDNPCUnavailable(value.id, value.status) ? KDBaseRed : KDButtonColor, undefined, undefined, {
				centered: true,
			}, KDButtonTooltip(TextGet("KDImprison"), undefined, "center"));
		return III;
	},
	Restrain: (value, buttonSpacing, III, x, y) => {
		if (KDGameData.Collection[value.id + ""]) DrawButtonKDEx("RestrainFree", (_b) => {
			if (!KDIsNPCPersistent(value.id) || KDGetPersistentNPC(value.id).collect)
				KDSendInput("freeNPCRestraint", {
					npc: value.id,
					player: KDPlayer().id,
				});
			else {
				KinkyDungeonSendTextMessage(10, TextGet("KDCantFree"), KDBaseWhite, 2, true, true);
			}
			if (KDSoundEnabled())
				AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/" + "Struggle" + ".ogg");
			return true;
		}, true, x + 10 + buttonSpacing*III++, y + 730 - 10 - 80, 80, 80,
		"", KDBaseWhite, KinkyDungeonRootDirectory + "UI/RestrainFree.png",
		undefined, undefined, false, (!KDIsNPCPersistent(value.id) || KDGetPersistentNPC(value.id).collect) ?
		KDButtonColor : KDBaseRed, undefined, undefined, undefined, KDButtonTooltip(TextGet("KDFreePrisoner"), undefined, "center"));
		DrawButtonKDEx("returnToCollectionRestrain", (_b) => {
			KDCurrentRestrainingTarget = 0;
			if (KDSoundEnabled())
				AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/" + "LockLight" + ".ogg");
			return true;
		}, true, x + 10 + buttonSpacing*III++, y + 730 - 10 - 80, 80, 80,
		"", KDBaseWhite, KinkyDungeonRootDirectory + "UI/RestrainBack.png",
		undefined, undefined, false, undefined, undefined, undefined, undefined, KDButtonTooltip(TextGet("KDRestrainNPCBack"), undefined, "center"));
		return III;
	},
	Default: (value, buttonSpacing, III, x, y) => {
		if (KDPromotableStatus.includes(value.status)) DrawButtonKDEx("promoteNPC", (_b) => {
			if (!(KDGameData.CollectionGuests >= KDCollectionGuestRows*KDCollectionColumns)) {
				if (KDCanPromote(value)) {
					KDPromote(value);

					KDSortCollection();
					if (KDSoundEnabled())
						AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/" + "Magic" + ".ogg");
				} else if (KDIsInPartyID(value.id)) {
					KDRemoveFromPartyID(value.id, false);
					KDSortCollection();
					if (KDSoundEnabled())
						AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/" + "Magic" + ".ogg");
				}
			}
			return true;
		}, true, x + 10 + buttonSpacing*III++, y + 730 - 10 - 80, 80, 80, "", KDBaseWhite, KinkyDungeonRootDirectory + "UI/Promote.png",
		undefined, undefined, false, (!KDCanPromote(value) || KDGameData.CollectionGuests >= KDCollectionGuestRows*KDCollectionColumns) ? KDBaseRed : "", undefined, undefined, undefined, KDButtonTooltip(TextGet(KDCanPromote(value) ? "KDPromoteNPC" :
			(KDIsInPartyID(value.id) ? "KDPromoteRemoveFromParty" : "KDPromoteNotEnough")
		), undefined, "center"));
		else if (value.status == "Servant") DrawButtonKDEx("demoteNPC", (_b) => {
			value.status = value.oldstatus || "";
			delete value.Facility;
			KDSortCollection();
			if (KDSoundEnabled())
				AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/" + "Damage" + ".ogg");
			return true;
		}, true, x + 10 + buttonSpacing*III++, y + 730 - 10 - 80, 80, 80, "", KDBaseWhite, KinkyDungeonRootDirectory + "UI/Demote.png",
		undefined, undefined, false, undefined, undefined, undefined, undefined, KDButtonTooltip(TextGet("KDDemoteNPC"), undefined, "center"));

		if ((!value.status
			|| Object.values(KDGetNPCRestraints(value.id)).length > 0
			|| KDIsOKWithRestraining(value))
			&& !KDNPCUnavailable(value.id, value.status))
			DrawButtonKDEx("CollectionRestrain", (_b) => {
				KDCurrentRestrainingTarget = value.id;
				if (KDSoundEnabled())
					AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/" + "Chain" + ".ogg");
				return true;
			}, true, x + 10 + buttonSpacing*III++, y + 730 - 10 - 80, 80, 80,
			"", KDBaseWhite, KinkyDungeonRootDirectory + "UI/Restrain.png",
			undefined, undefined, false, undefined, undefined, undefined, undefined, KDButtonTooltip(TextGet("KDRestrainNPC"), undefined, "center"));


		if (value.status == "Guest") DrawButtonKDEx("removeGuest", (_b) => {
			if (!KDConfirmOverInventoryAction) {
				KDConfirmOverInventoryAction = true;
                if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/ClickError.ogg");
			} else {
				KDSendInput("removeGuest", {
					selection: {[value.id]: true},
					player: KDPlayer().id,
				});
				KDConfirmOverInventoryAction = false;
			}
			if (KDSoundEnabled())
				AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/" + "Damage" + ".ogg");
			return true;
		}, true, x + 10 + buttonSpacing*III++, y + 730 - 10 - 80, 80, 80, "", KDBaseWhite,
		KinkyDungeonRootDirectory + "UI/Buttons/RemoveGuest" + (KDConfirmOverInventoryAction ? "Confirm" : "") + ".png",
		undefined, undefined, false, undefined, undefined, undefined, undefined, KDButtonTooltip(TextGet("KDKickOutGuest" + (KDConfirmOverInventoryAction ? "Confirm" : "")), undefined, "center"));

		if (KDSummonableStatus.includes(value.status)) DrawButtonKDEx("summonServant", (_b) => {
				if (!KDNPCUnavailable(value.id, value.status)
					&& KDIsInSummit()
					&& !KinkyDungeonFindID(value.id)) {
						let point = KinkyDungeonGetNearbyPoint(KDPlayer().x, KDPlayer().y, true);
						if (point) {
							let en = DialogueCreateEnemy(KDGameData.InteractTargetX, KDGameData.InteractTargetY,
								(value.Enemy
									|| KinkyDungeonGetEnemyByName(value.type)).name,
									value.id, true);
							if (en) {
								KDFreeNPC(en);
								//en.ceasefire = 9999;
								en.playWithPlayer = 0;
								
								delete en.hostile;
								KDDefectIfPossible(en);

								if (KDNPCChar.get(en.id))
									KDRefreshCharacter.set(KDNPCChar.get(en.id), true);
								KDUpdatePersistentNPC(en.id, true);
								KDMovePersistentNPC(en.id, KDGetCurrentLocation());
								KinkyDungeonAdvanceTime(1);
							}
						}
					}
			return true;
		}, true, x + 10 + buttonSpacing*III++, y + 730 - 10 - 80,
		80, 80, "", KDBaseWhite, KinkyDungeonRootDirectory + "UI/Buttons/Summon.png",
		undefined, undefined, false,
		(
			KDNPCUnavailable(value.id, value.status)
			|| !KDIsInSummit()
			|| KinkyDungeonFindID(value.id)
		)
		? KDBaseRed : "", undefined, undefined, undefined, KDButtonTooltip(TextGet(
			KDNPCUnavailable(value.id, value.status) ? "KDSummonServantUnavailable"
			: !KDIsInSummit() ? "KDSummonServantSummit"
			: KinkyDungeonFindID(value.id) ? "KDSummonServantAlreadyPresent"
			: "KDSummonServant"), undefined, "center"));

		return III;
	}
};

/**
 * @param value
 * @param x
 * @param y
 * @param width
 * @returns II
 */
function KDDrawNPCBars(value: KDCollectionEntry, x: number, y: number, width: number): number {
	let enemy = KDGetGlobalEntity(value.id);
	if (!enemy) return 0;

	KDEaseBars(enemy, KDDrawDelta || 0);

	let oldEnemy = enemy.Enemy;
	KDUnPackEnemy(enemy);

	let defaultSpeed = KDIsImprisoned(enemy) || !KinkyDungeonFindID(enemy.id);

	let tooltip = "";
	let tooltipPri = -10000;

	let tooltipcolor = KDBaseWhite;
	let tooltipAmt = 0;
	let II = 0;
	let height = 12;
	let spacing = height + 2;
	let yy = 0;
	let maxBars = KDNPCStruggleThreshMult(enemy);
	// Draw binding bars
	//let helpless = KDHelpless(enemy);
	let bindAmpMod = 1;//KDGetBindAmp(enemy, bindAmpMfodBase);
	if (enemy.boundLevel != undefined && enemy.boundLevel > 0) {
		let visualbond = bindAmpMod * enemy.visual_boundlevel;
		let bindingBars = maxBars;//Math.ceil( visualbond / enemy.Enemy.maxhp);
		let SM = KDGetEnemyStruggleMod(enemy, true, defaultSpeed, false);
		let futureBound: Record<string, number> = KDPredictStruggle(enemy, SM, 1);
		yy += Math.min(maxBars, bindingBars) * spacing - 10;
		for (let i = 0; i < bindingBars && i < maxBars; i++) {
			if (i > 0) II++;
			let mod = visualbond - bindAmpMod * futureBound.boundLevel;
			let frac = Math.min(1, (visualbond - i * enemy.Enemy.maxhp) / enemy.Enemy.maxhp);
			if (MouseIn(x, y + yy - spacing*II,width * frac, height)) {
					tooltipPri = -1000;
					tooltip = "KDBindType_Remove";
					tooltipcolor = KDBaseWhite;
					tooltipAmt = Math.round((visualbond - i * enemy.Enemy.maxhp));
				}
			// Part that will be struggled out of
			KinkyDungeonBarTo(kdcanvas, x, y + yy - spacing*II,
				width, height, frac * 100, KDBaseWhite, "#222222");
			// Flashing Alpha component
			KinkyDungeonBarTo(kdcanvas, x, y + yy - spacing*II,
				width, height, Math.min(1, (visualbond - i * enemy.Enemy.maxhp) / enemy.Enemy.maxhp) * 100, 
				KDBaseRed, "#222222", undefined, undefined, undefined, undefined, undefined, undefined,
			0.1 + 0.4 * (1 + Math.sin(2 / 1500 * Math.PI * (CommonTime() % 1500))));
			// Separator between part that will be struggled and not
			KinkyDungeonBarTo(kdcanvas, 1 + x, y + yy - spacing*II,
				width, height, Math.min(1, (visualbond - mod - i * enemy.Enemy.maxhp) / enemy.Enemy.maxhp) * 100, "#444444", "none");

		}
		II -= Math.max(0, Math.min(bindingBars-1, maxBars-1));
		// Temp value of bondage level, decremented based on special bound level and priority
		let bb = 0;
		let bcolor = "#ffae70";
		let bondage = [];
		if (futureBound.specialBoundLevel) {
			for (let b of Object.entries(futureBound.specialBoundLevel)) {
				bondage.push({name: b[0], amount: b[1] * bindAmpMod, level: 0, pri: KDSpecialBondage[b[0]].priority});
			}
			bondage = bondage.sort((a, b) => {
				return b.pri - a.pri;
			});
		} else {
			bondage.push({name: "Normal", amount: 0, level: futureBound.boundLevel, pri: 0});
		}

		for (let b of bondage) {
			if (!b.level) {
				b.level = bb + b.amount;
				bb = b.level;
			}
		}
		for (let i = 0; i < bindingBars && i < maxBars; i++) {
			if (i > 0) II++;
			// Determine current bondage type
			let bars = false;
			for (let bi = bondage.length - 1; bi >= 0; bi--) {
				let b = bondage[bi];
				// Filter out anything that doesnt fit currently
				if (b.level > i * enemy.Enemy.maxhp) {
					let frac = Math.min(1, (Math.max(0, b.level - i * enemy.Enemy.maxhp)) / enemy.Enemy.maxhp);
					bcolor = KDSpecialBondage[b.name] ? KDSpecialBondage[b.name].color : "#ffae70";
					// Struggle bars themselves
					if (MouseIn(x, y + yy - spacing*II,width * frac, height)) {
						if (b.pri >= tooltipPri) {
							tooltipPri = b.pri;
							tooltip = "KDBindType_" + b.name;
							tooltipcolor = bcolor;
							tooltipAmt = b.level;
						}
					}
					KinkyDungeonBarTo(kdcanvas, x, y + yy - spacing*II,
						width, height, frac * 100, bcolor, "none",
						undefined, undefined, bars ? [0.25, 0.5, 0.75] : undefined, bars ? "#85522c" : undefined, bars ? "#85522c" : undefined, 57.5 + b.pri*0.01);
					bars = true;
				}

			}

		}
		enemy.Enemy = oldEnemy;
		if (tooltip) {
			let size = RetDrawTextFitKD(TextGet(tooltip) + ` (${Math.round(10 * tooltipAmt)})`, MouseX, MouseY - 25, 
			450, tooltipcolor, KDBaseBlack, 24, undefined, KDTooltipZ + 0.1);
			
			size.x += KDTooltipPadX;
			size.y += KDTooltipPadY;
			FillRectKD(kdcanvas, kdpixisprites, "struggletooltip__collection", {
				Color: KDBaseDarkGrey,
				alpha: 0.95,
				Left: MouseX + 0 - size.x/2,
				Top: MouseY - 25 - size.y/2,
				Width: size.x,
				Height: size.y,
				zIndex: KDTooltipZ,
			})
		}
		return bindingBars;
	}
	enemy.Enemy = oldEnemy;
	return 0;
}

/**
 * Whether or not you can promote to servant
 * @param value
 */
function KDCanPromote(value: KDCollectionEntry): boolean {
	if (value.id == KDGameData.MistressID) return false;
	return KDGetModifiedOpinionID(value.id) > 0;
}

function KDRemoveFromAllFacilities(id: number) {
	let listRender = Object.entries(KDFacilityTypes).filter(e => e[1].prereq());
	for (let f of listRender) {
		for (let dt of KDFacilityCollectionDataTypes) {
			let data: number[] = KDGameData.FacilitiesData[dt + "_" + f[0]];
			if (data?.includes(id)) data.splice(data.indexOf(id), 1);
		}
	}
	if (KDGameData.Collection[id + ""]) delete KDGameData.Collection[id + ""].Facility;
}

function KDApplyRecruitType(value: KDCollectionEntry) {
	let enemy = KinkyDungeonGetEnemyByName(value.type);
	if (enemy?.recruitType && enemy.recruitType != value.type) {
		value.type = enemy.recruitType;
		delete value.Enemy;
		if (KDIsNPCPersistent(value.id)) {
			let npc = KDGetPersistentNPC(value.id);
			if (npc?.entity) {
				npc.entity.Enemy = KinkyDungeonGetEnemyByName(value.type);
				npc.entity.hp = Math.min(npc.entity.hp || npc.entity.Enemy.maxhp, npc.entity.Enemy.maxhp);
				delete npc.entity.homeCoord;
				npc.special = false;
				KDSetSpawnAndWanderAI(npc, undefined, undefined);
			}
		}
	}
}

function KDPromote(value: KDCollectionEntry) {
	value.status = "Servant";
	KDRemoveFromAllFacilities(value.id);
	KDApplyRecruitType(value);
	if (KDIsNPCPersistent(value.id)) {
		KDGetPersistentNPC(value.id).collect = true;
		KDRefreshPersistentNPC(value.id);
		if (KDGetPersistentNPC(value.id).entity) {
			delete KDGetPersistentNPC(value.id).entity.hostile;
			KDDefectIfPossible(KDGetPersistentNPC(value.id).entity);
		}
		KDUpdatePersistentNPC(value.id);
	}
}


function KDIsInSummit() {
	return KDGameData.RoomType == "Summit";
}

function KDTickAutorelease() {
	if (KDGameData.AutoRelease?.Escaped)
		for (let value of Object.values(KDGameData.Collection)) {
			if (value.escaped) {
				KDReleaseNPC(value.id, KDPlayer().id);
				KinkyDungeonSendTextMessage(10, TextGet("KDAutoReleased_Escaped")
					.replace("NME", value.name),
				KDBaseWhite, 4);
			}
		}
}

function KDDoCollect(entity: entity): boolean {
	if (KDGameData.AutoRelease?.NonNotable) {
		let notable = KDIsNPCPersistent(entity.id);
		if (!notable) {
			if (KDEnemyRank(entity) >= 4) return true;
			if (entity.Enemy?.tags?.special) return true;
		}
		return notable;
	}
	return true;
}

function KDDefectIfPossible(entity: entity, defectTo: string = "Player"): boolean {
	// TODO make this more complicated
	let op = KDGetModifiedOpinionID(entity.id);

	if (op > 0 && !entity.hostile && entity.faction != "Player" && entity.faction != defectTo) {
		entity.faction = defectTo;
		return true;
	}
	return false;
}

function KDTameIfHappy(e: entity) {
	if (KDGetModifiedOpinionID(e.id) > 0 || (
		KDGameData.Collection
			&& KDGameData.Collection[e.id]
			&& KDGameData.Collection[e.id].Opinion > 0)) {
		KDResetAggro(e, KDPlayer());
		e.rage = 0;
	}
}



function KDGenCharForCollection(value: KDCollectionEntry, enemyType: enemy) {
	if (!KDNPCChar.get(value.id)) {
		KDSpeakerNPC = CharacterLoadNPC(value.id, value.name, value.Palette, value.metadata?.customColors);
		KDNPCChar.set(value.id, KDSpeakerNPC);
		KDNPCChar_ID.set(KDSpeakerNPC, value.id);
		let oldstyle = KDNPCStyle.get(KDSpeakerNPC);
		KDNPCStyle.set(KDSpeakerNPC, value);
		if (!value.bodystyle && !value.facestyle && !value.hairstyle) {
			if (enemyType?.style || KinkyDungeonGetEnemyByName(value.type)?.style) {
				if (KDModelStyles[enemyType?.style || KinkyDungeonGetEnemyByName(value.type)?.style]) {
					let style = KDModelStyles[enemyType?.style || KinkyDungeonGetEnemyByName(value.type)?.style];
					if (!value.bodystyle && oldstyle?.bodystyle) {
						value.bodystyle = oldstyle.bodystyle;
					} else
					if (!value.bodystyle && style.Bodystyle) {
						value.bodystyle = style.Bodystyle[Math.floor(Math.random() * style.Bodystyle.length)];
					}
					if (!value.hairstyle && oldstyle?.hairstyle) {
						value.hairstyle = oldstyle.hairstyle;
					} else
					if (!value.hairstyle && style.Hairstyle) {
						value.hairstyle = style.Hairstyle[Math.floor(Math.random() * style.Hairstyle.length)];
					}
					if (!value.facestyle && oldstyle?.facestyle) {
						value.facestyle = oldstyle.facestyle;
					} else
					if (!value.facestyle && style.Facestyle) {
						value.facestyle = style.Facestyle[Math.floor(Math.random() * style.Facestyle.length)];
					}
					if (!value.cosplaystyle && oldstyle?.cosplaystyle) {
						value.cosplaystyle = oldstyle.cosplaystyle;
					} else
					if (!value.cosplaystyle && style.Cosplay) {
						value.cosplaystyle = style.Cosplay[Math.floor(Math.random() * style.Cosplay.length)];
					}

				}
			}
		}
		if (enemyType?.outfit || KinkyDungeonGetEnemyByName(value.type)?.outfit) {
			KinkyDungeonSetDress(
				value.outfit || enemyType?.outfit || KinkyDungeonGetEnemyByName(value.type)?.outfit,
				value.outfit || enemyType?.outfit || KinkyDungeonGetEnemyByName(value.type)?.outfit,
				KDSpeakerNPC, true);
		}
		KDRefreshCharacter.set(KDSpeakerNPC, true);
	} 
}

function KDResetCollectionScreen(screen = "") {
	KDCollectionTab = screen;
	KDCurrentFacilityTarget = "";
	KDFacilityCollectionCallback = null;
	KinkyDungeonCheckClothesLoss = true;
	KDUpdateEnemySprites = true;
}