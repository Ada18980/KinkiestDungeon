"use strict";


// TODO remove unnecessary breaks from all dialogue
let KDDebugDialogueWrap = false;

let KDDialogueData = {
	CurrentDialogueIndex: 0,
};

let KDBuyPrisonerThreshold = 10;

/**
 * Milliseconds during which clicks are ignored to avoid inadverdent clicking
 */
let KDDialogueDelay = 400;
let KDDialogueButtonWidth = 600;
let KDDialogueButtonHeight = 50;
let KDDialogueButtonX = 700;
let KDDialogueButtonY = 450;
let KDDialogueButtonSpacing = 60;


/**
 * @param Min
 * @param Avg
 * @param Max
 * @param [Enemy]
 */
function KDPersonalitySpread(Min: number, Avg: number, Max: number, Enemy?: entity): number {
	return KDStrictPersonalities.includes(Enemy?.personality || KDGameData.CurrentDialogMsgPersonality) ? Max :
		(!KDLoosePersonalities.includes(Enemy?.personality || KDGameData.CurrentDialogMsgPersonality) ? Avg :
		Min);
}

function KinkyDungeonCanPutNewDialogue(): boolean {
	return !KDGameData.CurrentDialog && !KinkyDungeonFlags.get("NoDialogue");
}

function KDBasicCheck(PositiveReps: string[], NegativeReps: string[], Modifier: number = 0): number {
	let value = Modifier;
	if (KinkyDungeonFlags.has("OfferRefused")) value -= 15;
	if (KinkyDungeonFlags.has("OfferRefusedLight")) value -= 15;
	// Being low willpower makes it harder
	if (KinkyDungeonStatWill < 10) value -= Math.max(0, 5 * (10 - KinkyDungeonStatWill));
	for (let rep of PositiveReps) {
		if (KinkyDungeonGoddessRep[rep] != undefined) value += 50 + KinkyDungeonGoddessRep[rep];
	}
	for (let rep of NegativeReps) {
		if (KinkyDungeonGoddessRep[rep] != undefined) value -= 50 + KinkyDungeonGoddessRep[rep];
	}
	return value;
}

function KDDialogueApplyPersonality(allowed: string[]) {
	if (allowed.includes(KDGameData.CurrentDialogMsgPersonality)) KDGameData.CurrentDialogMsg = KDGameData.CurrentDialogMsg + KDGameData.CurrentDialogMsgPersonality;
}

function KDGetDialogue(): KinkyDialogue {
	let dialogue = KDDialogue[KDGameData.CurrentDialog];
	if (KDGameData.CurrentDialogStage && dialogue?.options) {
		let stages = KDGameData.CurrentDialogStage.split("_");
		for (let i = 0; i < stages.length; i++) {
			if (dialogue.options[stages[i]])
				dialogue = dialogue.options[stages[i]];
			else {
				// Break the dialogue
				console.log("Error in dialogue " + KDGameData.CurrentDialog + ", stage = " + KDGameData.CurrentDialogStage);
				KDResetDialogue();
				break;
			}
		}
	}
	return dialogue;
}

let KDMaxDialogue = 7;
let KDOptionOffset = 0;

let KDdialoguecheckPrereqMap: Map<KinkyDialogue, [number, boolean]> = new Map();
let KDdialoguecheckGreyoutMap: Map<KinkyDialogue, [number, boolean]> = new Map();
let KDdialoguecheckPrereqInterval = 100;

function KDCheckDialoguePrereq(entry: KinkyDialogue, gagged: boolean, player: entity): boolean {
	let result = !entry.prerequisiteFunction;

	if (!result)
		if (!KDdialoguecheckPrereqMap.get(entry) || (KDdialoguecheckPrereqMap.get(entry)?.[0] || 0) + KDdialoguecheckPrereqInterval < CommonTime()) {
			result = (!entry.prerequisiteFunction || entry.prerequisiteFunction(gagged, player));
			KDdialoguecheckPrereqMap.set(entry, [CommonTime(), result]);
		} else if (KDdialoguecheckPrereqMap.get(entry)) return KDdialoguecheckPrereqMap.get(entry)[1];

	return result;
}
function KDCheckDialogueGreyout(entry: KinkyDialogue, gagged: boolean, player: entity): boolean {
	let result = !entry.greyoutFunction;

	if (!result)
		if (!KDdialoguecheckGreyoutMap.get(entry) || (KDdialoguecheckGreyoutMap.get(entry)?.[0] || 0) + KDdialoguecheckPrereqInterval < CommonTime()) {
			result = (!entry.greyoutFunction || entry.greyoutFunction(gagged, player));
			KDdialoguecheckGreyoutMap.set(entry, [CommonTime(), result]);
		} else if (KDdialoguecheckGreyoutMap.get(entry)) return KDdialoguecheckGreyoutMap.get(entry)[1];

	return result;
}



function KDDrawDialogue(delta: number): void {
	KDDraw(kdcanvas, kdpixisprites, "dialogbg", KinkyDungeonRootDirectory + "DialogBackground.png", 500, 0, 1000, 1000, undefined, {
		zIndex: 111,
	});

	if (KDGameData.CurrentDialog && !(KDGameData.SlowMoveTurns > 0)) {
		KDGoToScreen("Game");
		KDResetAlternateInventoryRender();

		//KDRefreshCharacter.set(KinkyDungeonPlayer, true);
		KinkyDungeonDressPlayer();
		// Get the current dialogue and traverse down the tree
		let dialogue = KDGetDialogue();
		let gagged = KDDialogueGagged();
		// Now that we have the dialogue, we check if we have a message
		if (dialogue.response && !KDGameData.CurrentDialogMsg) KDGameData.CurrentDialogMsg = dialogue.response;
		if (KDGameData.CurrentDialogMsg == "Default") KDGameData.CurrentDialogMsg = KDGameData.CurrentDialog + KDGameData.CurrentDialogStage;
		if (gagged && dialogue.responseGag) KDGameData.CurrentDialogMsg = KDGameData.CurrentDialogMsg + "Gag";

		gagged = KDDialogueGagged();
		

		if (!dialogue.drawFunction || !dialogue.drawFunction(gagged, KinkyDungeonPlayerEntity, delta)) {
			let dialogueParams = KDGetGenericDialogueParams(KinkyDungeonPlayerEntity, KinkyDungeonFindID(
				KDGameData.CurrentDialogEntity?.id || 0
			) || KDGameData.CurrentDialogEntity);
			// Type the message
			let text = TextGet("r" + KDGameData.CurrentDialogMsg, dialogueParams).split(/\||\\n|\n/);
			let lines: string[] = [];
			for (let i = 0; i < text.length; i++) {
				let tt = text[i];
				if (KDGameData.CurrentDialogMsgData) {
					for (let d of Object.entries(KDGameData.CurrentDialogMsgData)) {
						tt = tt.replace(d[0], d[1]);
					}
				}
				/*  Try to eliminate any redundant "the".  */
				let npc_name = TextGet ("Name" + KDGameData.CurrentDialogMsgSpeaker);
				let isnamed = false;
				if (!dialogue.alwaysEnemyTypeName && ((KDIsNPCPersistent(KDGameData.CurrentDialogMsgID)
					&& KDGetPersistentNPC(KDGameData.CurrentDialogMsgID)?.Name)
					|| KDGameData.CurrentDialogEntity?.CustomName)) {
						npc_name = KDGetName(KDGameData.CurrentDialogMsgID);
						isnamed = true;
					}
				const re_the_npc = /^[Tt]he\s+/;	// Anchored to beginning of string.
				if (isnamed || re_the_npc.test (npc_name)) {
					/*
					 * NPC name starts with "The ".  Chop out redundant "A " or "The "
					 * from dialog, if present.
					 */
					tt = tt.replace (/\b(?:[Aa]|[Tt]he)\s+SPEAKER/, "SPEAKER");
				}
				lines.push(tt.replace ("SPEAKER", npc_name));
			}
			if (KDDebugDialogueWrap) {
				DrawTextFitKD (lines.join("\n"),
					1000, 320 + DialogueSpacingA * (lines.length - 1) / 2 - DialogueSpacingB * lines.length,
					900, KDBaseWhite,
					"black", 26, undefined, 115, undefined, undefined, undefined, undefined, true);
			} else {
				for (let i = 0; i < lines.length; i++) {
					DrawTextFitKD (lines[i],
						1000, 320 + DialogueSpacingA * i - DialogueSpacingB * lines.length,
						900, KDBaseWhite,
						"black", 26, undefined, 115);
				}
			}

			// Draw the options
			if (dialogue.options) {
				let entries = Object.entries(dialogue.options);

				let II = -KDOptionOffset;
				for (let i = 0; i < entries.length && II < KDMaxDialogue; i++) {
					if (KDCheckDialoguePrereq(entries[i][1], gagged, KDPlayer())
						&& (!entries[i][1].gagRequired || gagged)
						&& (!entries[i][1].gagDisabled || !gagged)) {
						if (II >= 0) {
							let playertext = entries[i][1].playertext;
							if (playertext == undefined || playertext == "Default") playertext = KDGameData.CurrentDialog + KDGameData.CurrentDialogStage + "_" + entries[i][0];
							if (entries[i][1].gag && KDDialogueGagged()) playertext = playertext + "Gag";

							let tt = TextGet("d" + playertext, dialogueParams);
							if (KDGameData.CurrentDialogMsgData) {
								for (let d of Object.entries(KDGameData.CurrentDialogMsgData)) {
									tt = tt.replace(d[0], d[1]);
								}
							}
							let notGrey = KDCheckDialogueGreyout(entries[i][1], gagged, KDPlayer())
							
							
							
							DrawButtonKDEx(KDOptionOffset + "dialogue" + II, (_bdata) => {
								if (notGrey) {
									KDOptionOffset = 0;
									KDDialogueData.CurrentDialogueIndex = 0;
									KDSendInput("dialogue",
										{dialogue: KDGameData.CurrentDialog,
											dialogueStage: KDGameData.CurrentDialogStage + ((KDGameData.CurrentDialogStage) ? "_" : "") + entries[i][0],
											click: true,
											enemy: KDGetSpeaker()?.id});
								}
								return true;
							}, KinkyDungeonDialogueTimer < CommonTime(), 
							KDDialogueButtonX, 
							KDDialogueButtonY + II * KDDialogueButtonSpacing, 
							KDDialogueButtonWidth, KDDialogueButtonHeight,
							(notGrey || KDDialogueData.CurrentDialogueIndex != II) ? tt : TextGet(
								entries[i][1].greyoutCustomTooltip
								? entries[i][1].greyoutCustomTooltip(gagged, KDPlayer())
								: entries[i][1].greyoutTooltip, dialogueParams), (notGrey && KinkyDungeonDialogueTimer < CommonTime()) ? KDBaseWhite : "#888888",
								!!entries[i][1].image ? KinkyDungeonRootDirectory + entries[i][1].image : undefined,
							undefined, undefined, undefined,
							KDDialogueData.CurrentDialogueIndex == II ? KDTextGray3 : undefined,
							undefined, !!entries[i][1].image, {
								zIndex: 122,
								scaleImage: entries[i][1].image ? true : undefined,
								alpha: 0.8
							});
							if (MouseIn(700, 450 + II * 60, KDDialogueButtonWidth, KDDialogueButtonHeight)) KDDialogueData.CurrentDialogueIndex = II;
						}

						II += 1;
					}
				}
				if (II >= KDMaxDialogue || KDOptionOffset > 0) {
					if (KDOptionOffset > 0)
						DrawButtonKDEx("dialogueUP", (_bdata) => {
							if (KDOptionOffset > 0) {
								KDOptionOffset -= 1;
								//if (KDDialogueData.CurrentDialogueIndex > 0)
								//KDDialogueData.CurrentDialogueIndex -= 1;
							}
							return true;
						}, KDOptionOffset > 0, 1350, 450, 90, 40, "", KDOptionOffset > 0 ? KDBaseWhite : "#888888", KinkyDungeonRootDirectory + "Up.png",
						undefined, undefined, undefined, undefined, undefined, undefined, {
							zIndex: 122,
						});
					if (II >= KDMaxDialogue)
						DrawButtonKDEx("dialogueDOWN", (_bdata) => {
							if (II >= KDMaxDialogue) {
								KDOptionOffset += 1;
								//KDDialogueData.CurrentDialogueIndex += 1;
							}
							return true;
						}, II >= KDMaxDialogue, 1350, 450 + (KDMaxDialogue - 1) * 60 + 10, 90, 40, "", II >= KDMaxDialogue ? KDBaseWhite : "#888888", KinkyDungeonRootDirectory + "Down.png",
						undefined, undefined, undefined, undefined, undefined, undefined, {
							zIndex: 122,
						});
				}
				if (KDDialogueData.CurrentDialogueIndex > II - 1) {
					KDDialogueData.CurrentDialogueIndex = II - 1;
				}
				if (KDDialogueData.CurrentDialogueIndex < 0) {
					KDDialogueData.CurrentDialogueIndex = 0;
				}
			}
		}

	} else if (!KDGameData.CurrentDialog) {
		// Clear data
		KDGameData.CurrentDialogMsgData = {};
		KDGameData.CurrentDialogMsgValue = {};
	}
}

let DialogueSpacingA = 40;
let DialogueSpacingB = DialogueSpacingA/2 + 5;

/**
 * @param Amount
 */
function KDIncreaseOfferFatigue(Amount: number): void {
	if (!KDGameData.OfferFatigue) {
		KDGameData.OfferFatigue = 0;
	}
	KDGameData.OfferFatigue = Math.max(0, KDGameData.OfferFatigue + Amount);

	if (Amount > 0) KinkyDungeonSetFlag("OfferRefused", KDOfferCooldown * 2);
	if (Amount > 0) KinkyDungeonSetFlag("OfferRefusedLight", KDOfferCooldown * 5);
}

/**
 * @param enemy
 */
function KDEnemyHelpfulness(enemy: entity): number {
	let mult = KDIsInPartyID(enemy.id) ? 1.5 : 1.0;
	if (!enemy.personality) return 1.0;
	if (KDStrictPersonalities.includes(enemy.personality)) return mult*0.33;
	if (KDLoosePersonalities.includes(enemy.personality)) return mult*1.75;
	return mult*1.0;
}

function KDGetSpeaker(global?: boolean): entity {
	if (KDGameData.CurrentDialogEntity) return KDGameData.CurrentDialogEntity; // return special fake speaker entity
	let enemy = global ? KDGetGlobalEntity(KDGameData.CurrentDialogMsgID)
		: KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
	if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
		return enemy;
	}
	return null;
}

/**
 * Same as KDGetSpeaker
 */
function KDDialogueEnemy(): entity {
	let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
	if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
		return enemy;
	}
	return null;
}



function KDGetSpeakerFaction(): string {
	let speaker = KDGetSpeaker();
	return speaker ? KDGetFactionOriginal(speaker) : undefined;
}

/**
 * @param Amount
 */
function KDPleaseSpeaker(Amount: number) {
	let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
	if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
		KDAddOpinionPersistent(enemy.id, Amount * 100);
		let faction = KDGetFactionOriginal(enemy);
		if (!KinkyDungeonHiddenFactions.has(faction)) {
			if (!KDEntityHasFlag(enemy, "PleasedRep")) {
				KinkyDungeonChangeFactionRep(faction, 0.01);
				KDSetIDFlag(enemy.id, "PleasedRep", -1);
			}
		}
	}
}

/**
 * @param enemy
 * @param Amount
 */
function KDAddOpinion(enemy: entity, Amount: number): number {
	if (!enemy) return;
	let a = Math.min(1000, Math.abs(Amount));
	while (a > 0 && (Amount < 0 || (enemy.opinion || 0) < Amount * 10)) {
		enemy.opinion =
			(enemy.opinion || KDGameData.Collection[enemy.id]?.Opinion || 0)
				+ Math.min(10, a)
					* Math.min(10, a)
					/ (Amount > 0 ?
						(Math.min(10, a) + Math.max(0, enemy.opinion || 0))
						: -(Math.min(10, a) + Math.max(0, -enemy.opinion || 0)));
		a -= 10;
	}
	if (KDGameData.Collection[enemy.id]) KDGameData.Collection[enemy.id].Opinion = enemy.opinion;
	if (enemy.opinion > 0) {
		// After being made happier they will reconsider their hostilities
		if (enemy.hostile > 0) {
			KDResetIntent(enemy);
			KinkyDungeonSendDialogue(enemy,
				TextGet("KDReconsider" + (KDEnemyCanTalk(enemy) ? KDJailPersonality(enemy) : "Gagged"), KDGetGenericDialogueParams(KDPlayer(), enemy))
				.replace("EnemyName", TextGet("Name" + enemy.Enemy.name)),
				KDGetColor(enemy), 14, 11);
		}
		enemy.hostile = undefined;
		enemy.rage = undefined;

	}
	return enemy.opinion || 0;
}
/**
 * @param enemy
 * @param Amount
 */
function KDAddOpinionCollection(enemy: KDCollectionEntry, Amount: number): number {
	if (!enemy) return;
	let a = Math.min(1000, Math.abs(Amount));
	while (a > 0 && (Amount < 0 || (enemy.Opinion || 0) < Amount * 10)) {
		enemy.Opinion =
			(enemy.Opinion || 0)
				+ Math.min(10, a)
					* Math.min(10, a)
					/ (Amount > 0 ? (Math.min(10, a) + (enemy.Opinion || 0)) : -1);
		a -= 10;
	}
	return enemy.Opinion || 0;
}

function KDAllySpeaker(Turns: number, Follow: boolean) {
	let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
	if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
		if (!KDEntityHasFlag(enemy, "helped")) {
			KinkyDungeonSetEnemyFlag(enemy, "helped", -1);
			KDAddOpinionPersistent(enemy.id, 100);
		}
		if (!(enemy.hostile > 0)) {
			enemy.allied = Turns;
			if (Follow) {
				KinkyDungeonSetEnemyFlag(enemy, "NoFollow", 0);
			}
		}
	}
}

/**
 * @param [Turns]
 * @param [NoAlertFlag]
 */
function KDAggroSpeaker(Turns: number = 300, NoAlertFlag: boolean = false) {
	let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
	if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
		KDMakeHostile(enemy, Turns, NoAlertFlag);
		if (NoAlertFlag) {
			KinkyDungeonSetEnemyFlag(enemy, "nosignalothers", Turns);
		}
	}
}

// Success chance for a basic dialogue
function KDBasicDialogueSuccessChance(checkResult: number): number {
	return Math.max(0, Math.min(1.0, checkResult/100));
}

// Success chance for a basic dialogue
function KDAgilityDialogueSuccessChance(checkResult: number): number {
	let evasion = KinkyDungeonPlayerEvasion();
	return Math.max(0, Math.min(1.0, (checkResult/100 - (KDGameData.OfferFatigue ? KDGameData.OfferFatigue /100 : 0) + 0.2 * Math.max(0, 3 - KinkyDungeonSlowLevel)) * evasion));
}

// Success chance for an offensive dialogue
function KDOffensiveDialogueSuccessChance(checkResult: number): number {
	let accuracy = KinkyDungeonGetEvasion();
	return Math.max(0, Math.min(1.0, (checkResult/100 - (KDGameData.OfferFatigue ? KDGameData.OfferFatigue / 100 : 0)
		- 0.15 + 0.3 * Math.max(0, 3 - KinkyDungeonSlowLevel)) * accuracy));
}

let KinkyDungeonDialogueTimer = 0;

/**
 * @param Dialogue
 * @param [Speaker]
 * @param [Click]
 * @param [Personality]
 * @param [enemy]
 */
function KDStartDialog(Dialogue: string, Speaker?: string, Click?: boolean, Personality?: string, enemy?: entity) {
	KinkyDungeonInterruptSleep();
	KDDisableAutoWait();
	KinkyDungeonDialogueTimer = CommonTime() + KDDialogueDelay + KDGameData.SlowMoveTurns * 200;
	KDOptionOffset = 0;
	KinkyDungeonFastMovePath = [];
	KDGoToScreen("Game");
	KDResetAlternateInventoryRender();
	KDDialogueData.CurrentDialogueIndex = 0;

	KDDoDialogue({dialogue: Dialogue, dialogueStage: "", click: Click, speaker: Speaker, personality: Personality, enemy: enemy ? enemy.id : undefined});
	KDRefreshCharacter.set(KinkyDungeonPlayer, true);
	KinkyDungeonDressPlayer();
}


function KDDoDialogue(data: any) {
	KDdialoguecheckPrereqMap = new Map();
	KDDelayedActionPrune(["Action", "Dialogue"]);
	if (!KDGameData.CurrentDialogMsgData) KDGameData.CurrentDialogMsgData = {};
	if (!KDGameData.CurrentDialogMsgValue) KDGameData.CurrentDialogMsgValue = {};

	KDGameData.CurrentDialog = data.dialogue;
	KDGameData.CurrentDialogStage = data.dialogueStage;
	if (data.speaker) {
		let oldSpeaker = KDGameData.CurrentDialogMsgSpeaker;
		KDGameData.CurrentDialogMsgSpeaker = data.speaker;
		if (KDGameData.CurrentDialogMsgSpeaker != oldSpeaker)
			KDGameData.CurrentDialogMsgPersonality = ""; // Reset when speaker changes
	}
	if (data.enemy) {
		KDGameData.CurrentDialogMsgID = data.enemy;
		if (KDGameData.CurrentDialogEntity?.id != KDGameData.CurrentDialogMsgID)
			KDGameData.CurrentDialogEntity = null;
		KDGameData.CurrentDialogEntity = KDGetGlobalEntity(data.enemy);
	} else {
		KDGameData.CurrentDialogMsgID = 0;
		KDGameData.CurrentDialogEntity = null;
	}
	if (data.personality)
		KDGameData.CurrentDialogMsgPersonality = data.personality;

	let dialogue = KDGetDialogue();
	if (!dialogue) {// Means we exited {
		KDResetDialogue();
		return;
	}
	let ggagged = KDDialogueGagged();
	if (dialogue.data) KDGameData.CurrentDialogMsgData = dialogue.data;
	if (dialogue.response) KDGameData.CurrentDialogMsg = dialogue.response;
	if (dialogue.response == "Default") KDGameData.CurrentDialogMsg = KDGameData.CurrentDialog + KDGameData.CurrentDialogStage;
	if (dialogue.personalities) {
		KDDialogueApplyPersonality(dialogue.personalities);
	}
	if (ggagged && dialogue.responseGag) KDGameData.CurrentDialogMsg = KDGameData.CurrentDialogMsg + "Gag";
	let abort = false;
	if (data.click) {
		let gagged = KDDialogueGagged();
		if (dialogue.gagFunction && gagged) {
			abort = dialogue.gagFunction(KinkyDungeonPlayerEntity);
		} else if (dialogue.clickFunction) {
			abort = dialogue.clickFunction(gagged, KinkyDungeonPlayerEntity);
		}
	}
	if (!abort) {
		let gagged = KDDialogueGagged();
		if (dialogue.exitDialogue) {
			KDResetDialogue();
		} else {
			let currentStage = KDGameData.CurrentDialogStage;
			let modded = false;
			if (dialogue.leadsTo != undefined) {
				KDGameData.CurrentDialog = dialogue.leadsTo;
				KDGameData.CurrentDialogStage = "";
				modded = true;
			}
			if (dialogue.leadsToStage != undefined) {
				KDGameData.CurrentDialogStage = dialogue.leadsToStage;
				modded = true;
			}
			if (modded && !dialogue.dontTouchText) {
				dialogue = KDGetDialogue();
				if (dialogue.response) KDGameData.CurrentDialogMsg = dialogue.response;
				if (dialogue.response == "Default") KDGameData.CurrentDialogMsg = KDGameData.CurrentDialog + KDGameData.CurrentDialogStage;
				if (gagged && dialogue.responseGag) KDGameData.CurrentDialogMsg = KDGameData.CurrentDialogMsg + "Gag";
			}
			let Dialogue2 = KDGetDialogue();
			if (Dialogue2?.enterFunction) {
				Dialogue2.enterFunction(gagged, KinkyDungeonPlayerEntity, currentStage);
			}
		}
	}
}

/**
 * @param Dialogue
 * @param [Speaker]
 * @param [Click]
 * @param [Personality]
 * @param [enemy]
 */
function KDStartDialogInput(Dialogue: string, Speaker?: string, Click?: boolean, Personality?: string, enemy?: entity) {
	KinkyDungeonInterruptSleep();
	KDDisableAutoWait();
	KinkyDungeonDialogueTimer = CommonTime() + 700 + KDGameData.SlowMoveTurns * 200;
	KDOptionOffset = 0;
	KinkyDungeonFastMovePath = [];
	KDGoToScreen("Game");
	KDResetAlternateInventoryRender();
	KDDialogueData.CurrentDialogueIndex = 0;
	KDSendInput("dialogue", {dialogue: Dialogue, dialogueStage: "", click: Click, speaker: Speaker, personality: Personality, enemy: enemy ? enemy.id : undefined});

	KDRefreshCharacter.set(KinkyDungeonPlayer, true);
	KinkyDungeonDressPlayer();
}

function KDDialogueGagged() {
	let dialogue = KDGetDialogue();
	let threshold = dialogue?.gagThreshold ? dialogue.gagThreshold : (KinkyDungeonStatsChoice.get("SmoothTalker") ? 0.99 : 0.01);
	if (KinkyDungeonGagTotal() >= threshold) return true;
	return false;
}

function KDHandleDialogue() {
	if (KDGameData.CurrentDialog && KinkyDungeonDialogueTimer < CommonTime()) {
		KinkyDungeonInterruptSleep();
		// Get the current dialogue and traverse down the tree
		let dialogue = KDGetDialogue();

		if (dialogue.inventory)
			KinkyDungeonhandleQuickInv(true);
	}

	return false;
}


/**
 * @param x
 * @param y
 * @param Name
 * @param [persistentid]
 * @param [noLoadout]
 */
function DialogueCreateEnemy(x: number, y: number, Name: string, persistentid?: number, noLoadout?: boolean): entity {
	if (KinkyDungeonEnemyAt(x, y)) KDKickEnemy(KinkyDungeonEnemyAt(x, y), undefined, true);
	let Enemy = DialogueGetEnemy(Name, persistentid);
	Enemy.x = x;
	Enemy.y = y;
	Enemy.visual_x = x;
	Enemy.visual_y = y;

	KDEnemyRollPronouns(Enemy);

	return KDAddNewEntity(Enemy, persistentid != undefined, undefined, noLoadout);
}
/**
 * @param x
 * @param y
 * @param Name
 * @param [persistentid]
 * @param [noLoadout]
 */
function KDDialogueMakeEnemy(x: number, y: number, Name: string, persistentid?: number, noLoadout?: boolean): entity {
	if (KinkyDungeonEnemyAt(x, y)) KDKickEnemy(KinkyDungeonEnemyAt(x, y), undefined, true);
	let Enemy = DialogueGetEnemy(Name, persistentid);
	Enemy.x = x;
	Enemy.y = y;
	Enemy.visual_x = x;
	Enemy.visual_y = y;

	KDEnemyRollPronouns(Enemy);

	return Enemy;
}

/**
 * Generates an entity but does not place it
 * @param x
 * @param y
 * @param Name
 * @param [persistentid]
 * @param [noLoadout]
 */
function DialogueGetEnemy(Name: string, persistentid?: number): entity {
	let Enemy = KinkyDungeonGetEnemyByName(Name);
	let e = {summoned: true, Enemy: Enemy, id: persistentid || KinkyDungeonGetEnemyID(),
		x:1, y:1,
		visual_x: 1, visual_y: 1,
		hp: (Enemy && Enemy.startinghp) ? Enemy.startinghp : Enemy.maxhp, movePoints: 0, attackPoints: 0};

	return e;
}

function KDRunCreationScript(entity: entity, coord: WorldCoord) {
	if (entity?.Enemy?.creationScript && !entity.created) {
		let script = KDCreationScripts[entity.Enemy.creationScript];
		if (script && script(entity, coord)) entity.created = true;
	}
}
function KDRunOnSpawnScript(entity: entity, coord: WorldCoord) {
	if (entity?.Enemy?.onSpawnScript && !entity.ranOnSpawn) {
		let script = KDCreationScripts[entity.Enemy.onSpawnScript];
		if (script && script(entity, coord)) entity.ranOnSpawn = true;
	}
}


function KDAllyDialogue(name: string, requireTags: string[], requireSingleTag: string[], excludeTags: string[], weight: number): KinkyDialogue {
	/**
		 */
	let dialog: KinkyDialogue = {
		response: "Default",
		clickFunction: () => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				KDGameData.CurrentDialogMsgValue.BINDAMNT = KDGetPlayerUntieBindAmt(enemy);
				KDGameData.CurrentDialogMsgData.BINDAMNT = `${Math.round(KDGameData.CurrentDialogMsgValue.BINDAMNT*10)}`;
			}
			let delta = KinkyDungeonFlags.get("recentlyUntied") ? 3 : 1;
			KDGameData.CurrentDialogMsgData.UNTIETURNS = TextGet(delta != 1 ? "KDXTurns" : "KDXTurn").replace("AMNT",
				"" + delta
			);
			return false;
		},
		options: {},
	};


	dialog.options.Leash = {playertext: name + "Leash", response: "Default",
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				if (enemy.leash) return false;
				if (KinkyDungeonInventoryGetConsumable("LeashItem")
					|| KDGetNPCRestraints(enemy.id) && Object.values(KDGetNPCRestraints(enemy.id))
						.some((rest) => {return KDRestraint(rest)?.leash;})) {
					if (!KDLeashReason.PlayerLeash(enemy)) return false;
					return true;
				}
				return false;
			}
			return false;
		},
		clickFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				if (KDGetLeashedToCount(enemy) >= 3) {
					KinkyDungeonSendActionMessage(7, TextGet("KDTooManyLeashes"), "#e64539", 1);
				} else if (!(enemy.leash?.reason == "PlayerLeash")) {
					KinkyDungeonSendActionMessage(7, TextGet("KDLeashSpell", KDGetGenericDialogueParams(KDPlayer(), enemy)).replace("ENMY", KDGetEnemyTypeName(enemy)), "#63ab3f", 1);
					KinkyDungeonAttachTetherToEntity(1.5, KDPlayer(), enemy, "PlayerLeash", "#e64539", 7);
				}
			}
			return false;
		},
		leadsToStage: "",
	};

	dialog.options.ReleaseLeash = {playertext: name + "ReleaseLeash", response: "Default",
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				if (enemy.leash?.reason == "PlayerLeash") return true;
				return false;
			}
			return false;
		},
		clickFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				KDBreakTether(enemy);
			}
			return false;
		},
		leadsToStage: "",
	};
	dialog.options.Shop = {playertext: name + "Shop", response: "Default",
		greyoutFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				if (KDGameData.PrisonerState != "jail" && KDGameData.PrisonerState != "parole") return true;
				let opinion = KDGetModifiedOpinionID(enemy.id);
				
				let enemyFactionRep = 40 * KDFactionRelation(KDGetFaction(enemy), KDGetMainFaction());
				return opinion >= enemyFactionRep + KDBuyPrisonerThreshold;
			}
			return false;
		},
		greyoutCustomTooltip(gagged, player) {
			return "KDCantBuyPrison";
		},
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				return KDEnemyHasFlag(enemy, "Shop");
			}
			return false;
		},
		clickFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				for (let shop of Object.values(KDShops)) {
					if (KDEnemyHasFlag(enemy, shop.name)) {
						KDStartDialog(shop.name, enemy.Enemy.name, true, enemy.personality, enemy);
						return true;
					}
				}
			}
		},
		exitDialogue: true,
	};
	dialog.options.ShopBuy = {playertext: name + "ShopBuy", response: "Default",
		greyoutFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				if (KDGameData.PrisonerState != "jail" && KDGameData.PrisonerState != "parole") return true;
				let opinion = KDGetModifiedOpinionID(enemy.id);
				
				let enemyFactionRep = 50 * KDFactionRelation(KDGetFaction(enemy), KDGetMainFaction());
				return opinion >= enemyFactionRep + KDBuyPrisonerThreshold;
			}
			return false;
		},
		greyoutCustomTooltip(gagged, player) {
			return "KDCantBuyPrison";
		},
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				return KDHasShopBuy(enemy);
			}
			return false;
		},
		clickFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				KDStartDialog("ShopBuy", enemy.Enemy.name, true, enemy.personality, enemy);
				return true;
			}
			return false;
		},
		exitDialogue: true,
	};
	dialog.options.Leave = {playertext: "Leave", exitDialogue: true,
		clickFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				KinkyDungeonSetEnemyFlag(enemy, "NoShop", 9999);
			}
			return false;
		},
	};
	dialog.options.Attack = {playertext: name + "Attack", response: "Default",
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (!enemy || (enemy.aware && !enemy.playWithPlayer)) return true;
			return false;
		},
		greyoutFunction: (gagged, player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			return KDCanAttackEnemy(enemy, player, undefined, undefined, undefined)
		},
		greyoutCustomTooltip: (g, p) => {
			return "KDCantAttack";
		},
		options: {
			"Confirm": {playertext: name + "Attack_Confirm", response: "Default",
				clickFunction: (_gagged, _player) => {
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						KDAggroViaDialogue(enemy, false, true);
					}
					return false;
				},
				exitDialogue: true,
			},
			"Leave": {playertext: name + "Attack_Leave", response: "Default",
				leadsToStage: "",
			},
		}
	};
	dialog.options.AttackPlay = {playertext: name + "AttackPlay", response: "Default",
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.playWithPlayer) return true;
			return false;
		},
		options: {
			"Confirm": {playertext: name + "Attack_Confirm", response: "Default",
				clickFunction: (_gagged, _player) => {
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						KDAggroViaDialogue(enemy, false, false);
					}
					return false;
				},
				exitDialogue: true,
			},
			"Leave": {playertext: name + "AttackPlay_Leave", response: "Default",
				leadsToStage: "",
			},
		}
	};
	dialog.options.AttackUnaware = {playertext: name + "AttackUnaware", response: "Default",
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && (enemy.aware || enemy.playWithPlayer)) return false;
			return true;
		},
		options: {
			"Confirm": {playertext: name + "AttackUnaware_Confirm", response: "Default",
				clickFunction: (_gagged, _player) => {
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);

					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						KDAggroViaDialogue(enemy, true, false);
					}

					return false;
				},
				exitDialogue: true,
			},
			"Leave": {playertext: name + "AttackUnaware_Leave", response: "Default",
				leadsToStage: "",
			},
		}
	};

	dialog.options.Untie = {playertext: name + "Untie", response: "Default",
		/*greyoutFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				return enemy.hp > 0.52;
			}
			return false;
		},
		greyoutTooltip: "KDMustHaveHP",*/
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				return KDGameData.CurrentDialogMsgValue.BINDAMNT > 0;
			}
			return false;
		},
		clickFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				let amtOld = enemy.boundLevel;
				KDUntieEnemy(enemy, KDGameData.CurrentDialogMsgValue.BINDAMNT, false, true);

				let amtNew = enemy.boundLevel;

				KDGameData.CurrentDialogMsgValue.BINDANTPREV = Math.max(0, amtOld - amtNew);
				KDGameData.CurrentDialogMsgData.BINDANTPREV = `${Math.round(KDGameData.CurrentDialogMsgValue.BINDANTPREV*10)}`;

				KDGameData.CurrentDialogMsgValue.BINDAMNT = KDGetPlayerUntieBindAmt(enemy);
				KDGameData.CurrentDialogMsgData.BINDAMNT = `${Math.round(KDGameData.CurrentDialogMsgValue.BINDAMNT*10)}`;

				let delta = KinkyDungeonFlags.get("recentlyUntied") ? 3 : 1;
				KDGameData.CurrentDialogMsgData.UNTIETURNS = TextGet(delta != 1 ? "KDXTurns" : "KDXTurn").replace("AMNT",
					"" + delta
				);

				KinkyDungeonSetFlag("recentlyUntied", 40);

				KDGameData.SlowMoveTurns = Math.max(KDGameData.SlowMoveTurns || 0, delta);
				if (KinkyDungeonInDanger()) {
					KDResetDialogue();
				}
			}
			return false;
		},
		leadsToStage: "", dontTouchText: true,
	};

	dialog.options.Food = {playertext: name + "Food", response: "Default",
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				return enemy.hp < enemy.Enemy.maxhp
					|| KinkyDungeonAllConsumable().some((inv) => KDHasItemEffect(inv));
			}
			return false;
		},
		clickFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				KDGameData.InventoryAction = "Food";
				KDGameData.InventoryActionTokens = {
					FoodTarget: KDGetName(enemy.id) || KDGetEnemyTypeName(enemy),
				};
				KDGameData.FoodTarget = enemy.id;
				KDShowInventory(null);
				KinkyDungeonCurrentFilter = Consumable;
				KinkyDungeonSendTextMessage(8, TextGet("KDFoodTarget"), KDBaseWhite, 1, true);

			}
			return false;
		},
		leadsToStage: "", dontTouchText: true,
	};

	dialog.options.JoinParty = {playertext: name + "JoinParty", response: "Default",
		prerequisiteFunction: (_gagged, _player) => {
			if (KDGameData.Party?.length >= KDGameData.MaxParty) return false;
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				return KDAllied(enemy)
					&& !KDIsInParty(enemy)
					&& !KDEnemyHasFlag(enemy, "shop")
					&& !enemy.Enemy.tags?.peaceful
					&& !enemy.maxlifetime
					&& KDCapturable(enemy)
					&& !enemy.Enemy.allied;
				// No shopkeepers, noncombatants, or summons...
			}
			return false;
		},
		clickFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				KinkyDungeonSetEnemyFlag(enemy, "NoFollow", 0);
				KDAddToParty(enemy);
			}
			return false;
		},
		leadsToStage: "", dontTouchText: true,
	};

	dialog.options.Flirt = {playertext: name + "Flirt", response: "Default",
		clickFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy)
				KDGameData.CurrentDialogMsg = name + "Flirt" + (!KDEnemyCanTalk(enemy) ? "Gagged" : (enemy.personality || ""));
			return false;
		},
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy)
				return KDPlayPossible(enemy);
			return false;
		},
		options: {
			"Leave": {playertext: "Leave", response: "Default",
				leadsToStage: "",
			},
			LinkRequestArms: {
				playertext: "Default", response: "Default", gag: true,
				prerequisiteFunction: (_gagged, _player) => {
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						let r = KinkyDungeonGetRestraint({tags: ["armLink"]}, MiniGameKinkyDungeonLevel * 2 + KDGetOfferLevelMod(),
							(KinkyDungeonMapIndex[MiniGameKinkyDungeonCheckpoint] || MiniGameKinkyDungeonCheckpoint), true, undefined,
							false, false, false, undefined, false, undefined, undefined, undefined,
							undefined, undefined, {
							noOverpower: true
						});

						if (r && KDCanAddRestraint(r, true, undefined, false, undefined, true, true)) {
							return true;
						}
					}
					return false;
				},
				clickFunction: (_gagged, player) => {
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						KDAddGagXP("Flirt", player);

						let r = KinkyDungeonGetRestraint({tags: ["armLink"]}, MiniGameKinkyDungeonLevel * 2 + KDGetOfferLevelMod(),
							(KinkyDungeonMapIndex[MiniGameKinkyDungeonCheckpoint] || MiniGameKinkyDungeonCheckpoint));
						if (r && KDCanAddRestraint(r, true, undefined, false, undefined, true, true)) {
							KinkyDungeonAddRestraintIfWeaker(r, ((enemy ? Math.min(10, enemy.Enemy.power) + KDEnemyRank(enemy) : 0) || 0), true, undefined, true, false, undefined, KDGetSpeakerFaction(), KinkyDungeonStatsChoice.has("MagicHands") ? true : undefined);

						}

						KinkyDungeonChangeRep("Ghost", 3);

						// Make the enemy see you
						enemy.vp = Math.max(enemy.vp || 0, 3);
						KDStunTurns(1, true);
					}
					KDGameData.CurrentDialogMsg = name + "Flirt" + (!KDEnemyCanTalk(enemy) ? "Gagged" : (enemy.personality || ""));
					return false;
				},
				leadsToStage: "", dontTouchText: true, exitDialogue: true,
			},
			LinkRequestLegs: {
				playertext: "Default", response: "Default", gag: true,
				prerequisiteFunction: (_gagged, player) => {
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						let r = KinkyDungeonGetRestraint({tags: ["legLink", "feetLink"]}, MiniGameKinkyDungeonLevel * 2 + KDGetOfferLevelMod(),
							(KinkyDungeonMapIndex[MiniGameKinkyDungeonCheckpoint] || MiniGameKinkyDungeonCheckpoint), true, undefined,
							false, false, false, undefined, false, undefined, undefined, undefined,
							undefined, undefined, {
							noOverpower: true
						});

						if (r && KDCanAddRestraint(r, true, undefined, false, undefined, true, true)) {
							return true;
						} else {
							return false;
						}
					}
					return false;
				},
				clickFunction: (_gagged, player) => {
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						KDAddGagXP("Flirt", player);
						let r = KinkyDungeonGetRestraint({tags: ["legLink", "feetLink"]}, MiniGameKinkyDungeonLevel * 2 + KDGetOfferLevelMod(),
							(KinkyDungeonMapIndex[MiniGameKinkyDungeonCheckpoint] || MiniGameKinkyDungeonCheckpoint));
						if (r && KDCanAddRestraint(r, true, undefined, false, undefined, true, true)) {
							KinkyDungeonAddRestraintIfWeaker(r, ((enemy ? Math.min(10, enemy.Enemy.power) + KDEnemyRank(enemy) : 0) || 0), true, undefined, true, false, undefined, KDGetSpeakerFaction(), KinkyDungeonStatsChoice.has("MagicHands") ? true : undefined);

						}
						KinkyDungeonChangeRep("Ghost", 3);

						// Make the enemy see you
						enemy.vp = Math.max(enemy.vp || 0, 3);
						KDStunTurns(1, true);

					}
					KDGameData.CurrentDialogMsg = name + "Flirt" + (!KDEnemyCanTalk(enemy) ? "Gagged" : (enemy.personality || ""));
					return false;
				},
				leadsToStage: "", dontTouchText: true, exitDialogue: true,
			},
			PlayRequest: {
				playertext: "Default", response: "Default", gag: true,
				prerequisiteFunction: (_gagged, _player) => {
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						return (KinkyDungeonCanPlay(enemy, true)) && !enemy.playWithPlayer;
					}
					return false;
				},
				clickFunction: (_gagged, player) => {
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						KDAddGagXP("Flirt", player);
						KinkyDungeonSetEnemyFlag(enemy, "forcePlay", 20);
						KinkyDungeonSetEnemyFlag(enemy, "noHarshPlay", 20);
						KinkyDungeonSetEnemyFlag(enemy, "allyPlay", 80);
						KinkyDungeonSetEnemyFlag(enemy, "flirting", 80);
						KinkyDungeonSetEnemyFlag(enemy, "satisfied", 0);
						KinkyDungeonSetEnemyFlag(enemy, "restraintsatisfied", 0);

						enemy.aware = true;
						enemy.gx = enemy.x;
						enemy.gy = enemy.y;
						enemy.path = undefined;
						enemy.playWithPlayerCD = 0;
						// Make the enemy see you
						enemy.vp = Math.max(enemy.vp || 0, 3);
						KDStunTurns(1, true);
					}
					KDGameData.CurrentDialogMsg = name + "Flirt" + (!KDEnemyCanTalk(enemy) ? "Gagged" : (enemy.personality || ""));
					return false;
				},
				leadsToStage: "", dontTouchText: true, exitDialogue: true,
			},
			Release: {
				playertext: "Default", response: "Default", gag: true,
				prerequisiteFunction: (_gagged, _player) => {
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						return (KDIsDistracted(enemy)) && !enemy.playWithPlayer;
					}
					return false;
				},
				options: {
					"Wand": {
						playertext: "Default", response: "Default",
						prerequisiteFunction: (_gagged, _player) => {
							return KinkyDungeonInventoryGet("VibeWand") != undefined && !KinkyDungeonIsHandsBound(true, true, 0.99);
						},
						clickFunction: (_gagged, player) => {
							let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
							if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
								KDAddGagXP("Flirt", player);
								KDEnemyRelease(enemy);
								if (KDGetSpeaker()) KDAddOpinionPersistent(KDGetSpeaker().id, 3);
							}
							KDGameData.CurrentDialogMsg = name + "Release_Success" + (!KDEnemyCanTalk(enemy) ? "Gagged" : (enemy.personality || ""));
							return false;
						},
						leadsToStage: "", dontTouchText: true, exitDialogue: true,
					},
					"Cuddle": {
						playertext: "Default", response: "Default",
						prerequisiteFunction: (_gagged, _player) => {
							return true;
						},
						clickFunction: (_gagged, player) => {
							let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
							if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
								KDAddGagXP("Flirt", player);
								KDEnemyRelease(enemy);
								KDStunTurns(2, true);
								if (KDGetSpeaker()) KDAddOpinionPersistent(KDGetSpeaker().id, 3);
							}
							KDGameData.CurrentDialogMsg = name + "Release_Success" + (!KDEnemyCanTalk(enemy) ? "Gagged" : (enemy.personality || ""));
							return false;
						},
						leadsToStage: "", dontTouchText: true, exitDialogue: true,
					},
					"Vibe": {
						playertext: "Default", response: "Default",
						prerequisiteFunction: (_gagged, _player) => {
							let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
							return KDEntityBuffedStat(enemy, "Plug") && KinkyDungeonInventoryGet("VibeRemote") != undefined && !KinkyDungeonIsHandsBound(true, true, 0.99);
						},
						clickFunction: (_gagged, player) => {
							let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
							if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
								KDAddGagXP("Flirt", player);
								KDEnemyRelease(enemy);
								KDStunTurns(2, true);
								if (KDGetSpeaker()) KDAddOpinionPersistent(KDGetSpeaker().id, 3);
							}
							KDGameData.CurrentDialogMsg = name + "Release_Success" + (!KDEnemyCanTalk(enemy) ? "Gagged" : (enemy.personality || ""));
							return false;
						},
						leadsToStage: "", dontTouchText: true, exitDialogue: true,
					},
				}
			},
			BondageOffer: {
				playertext: "Default", response: "Default", gag: true,
				prerequisiteFunction: (_gagged, _player) => {
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker && KDEnemyCanTalk(enemy)) {
						KinkyDungeonSetEnemyFlag(enemy, "allyOffer", 1);
						let dialogue = KDGetDialogueTrigger(enemy, {
							aggressive: false,
							playAllowed: true,
							playerDist: 1,
							canTalk: true,
							allowPlayExceptionSub: true,
							ignoreNoAlly: true,
							ignoreCombat: true,
						}, ["BondageOffer"]);
						KinkyDungeonSetEnemyFlag(enemy, "allyOffer", 0);
						return dialogue != "";
					}
					return false;
				},
				options: {
					"Yes": {playertext: "Default", response: "Default",
						clickFunction: (_gagged, player) => {
							let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
							if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
								KDAddGagXP("Flirt", player);
								KinkyDungeonSetEnemyFlag(enemy, "allyOffer", 1);
								let dialogue = KDGetDialogueTrigger(enemy, {
									aggressive: false,
									playAllowed: true,
									playerDist: 1,
									canTalk: true,
									allowPlayExceptionSub: true,
									ignoreNoAlly: true,
									ignoreCombat: true,
								}, ["BondageOffer"]);
								if (dialogue) {
									KDStartDialog(dialogue,enemy.Enemy.name, true, enemy.personality, enemy);
									return true;
								}
							}
							return false;
						},
						exitDialogue: true,
					},
					"No": {playertext: "Default", response: "Default",
						leadsToStage: "Flirt",
					},
				},
			},
			LeashWalk: {
				playertext: "Default", response: "Default", gag: true,
				prerequisiteFunction: (_gagged, _player) => {
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						if (enemy == KinkyDungeonJailGuard() || enemy == KinkyDungeonLeashingEnemy()) return false;
						return (KinkyDungeonCanPlay(enemy, true) && KinkyDungeonPlayerTags.get("Collars") && KinkyDungeonGetRestraintItem("ItemNeckRestraints") && !enemy.playWithPlayer) == true;
					}
					return false;
				},
				clickFunction: (_gagged, player) => {
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						KDAddGagXP("Flirt", player);
						KinkyDungeonSetEnemyFlag(enemy, "allowLeashWalk", -1);

						enemy.aware = true;
						enemy.gx = enemy.x;
						enemy.gy = enemy.y;
						enemy.path = undefined;
						// Make the enemy see you

						let duration = 60 + Math.round(KDRandom()*40);
						KinkyDungeonSetEnemyFlag(enemy, "notouchie", duration);
						KinkyDungeonSetFlag("TempLeash", duration);
						KinkyDungeonSetFlag("TempLeashCD", duration + 1);
						KinkyDungeonSetFlag("noResetIntent", 12);
						enemy.playWithPlayer = 12;
						enemy.playWithPlayerCD = 40;
						enemy.IntentAction = 'TempLeash';
						KinkyDungeonSendDialogue(enemy,
							TextGet("KinkyDungeonJailer" + (KDEnemyCanTalk(enemy) ? KDJailPersonality(enemy) : "Gagged") + "LeashTime", KDGetGenericDialogueParams(KDPlayer(), enemy)).replace("EnemyName", TextGet("Name" + enemy.Enemy.name)),
							KDGetColor(enemy), 14, 10);
						KDAddThought(enemy.id, "Play", 7, enemy.playWithPlayer);

						enemy.vp = Math.max(enemy.vp || 0, 3);
						KDStunTurns(1, true);
					}
					KDGameData.CurrentDialogMsg = name + "Flirt" + (!KDEnemyCanTalk(enemy) ? "Gagged" : (enemy.personality || ""));
					return false;
				},
				leadsToStage: "", dontTouchText: true, exitDialogue: true,
			},
		}
	};
	dialog.options.LetMePass = {playertext: name + "LetMePass", response: "Default",
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				return !KinkyDungeonFlags.has("passthrough");
			}
			return false;
		},
		clickFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				if (KinkyDungeonFlags.has("LetMePass")) {
					KinkyDungeonSetEnemyFlag(enemy, "passthrough", 8);
					KDResetDialogue();
					KinkyDungeonSetFlag("LetMePass", 30);
				}
			}
			return false;
		},
		options: {
			"Confirm": {playertext: name + "LetMePass_Confirm", response: "Default",
				clickFunction: (_gagged, _player) => {
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						KinkyDungeonSetEnemyFlag(enemy, "passthrough", 8);
						if (KinkyDungeonFlags.has("LetMePass")) {
							KDResetDialogue();
						}
						KinkyDungeonSetFlag("LetMePass", 30);
					}
					return false;
				},
				exitDialogue: true,
			},
			"ConfirmAll": {playertext: name + "LetMePass_ConfirmAll", response: "Default",
				clickFunction: (_gagged, _player) => {
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						KinkyDungeonSetFlag("Passthrough", 8);
						KinkyDungeonSetFlag("PassthroughAll", 8);
					}
					return false;
				},
				exitDialogue: true,
			},
			"ConfirmPush": {playertext: name + "LetMePass_ConfirmPush", response: "Default",
				clickFunction: (_gagged, _player) => {
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						KinkyDungeonSetEnemyFlag(enemy, "passthroughP", 8);
						if (KinkyDungeonFlags.has("LetMePass")) {
							KDResetDialogue();
						}
						KinkyDungeonSetFlag("LetMePass", 30);
					}
					return false;
				},
				exitDialogue: true,
			},
			"ConfirmPushAll": {playertext: name + "LetMePass_ConfirmPushAll", response: "Default",
				clickFunction: (_gagged, _player) => {
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						KinkyDungeonSetFlag("PassthroughP", 8);
						KinkyDungeonSetFlag("PassthroughPAll", 8);
					}
					return false;
				},
				exitDialogue: true,
			},
			"Leave": {playertext: name + "LetMePass_Leave", response: "Default",
				leadsToStage: "",
			},
		}
	};
	
	dialog.options.Aggressive = {playertext: name + "Aggressive", response: "Default",
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				return !KDHostile(enemy)
				&& !KDEnemyHasFlag(enemy, "Defensive")
				&& !KDEnemyHasFlag(enemy, "Avoidant")
				&& KDEnemyHasFlag(enemy, "Passive")
			}
			return false;
		},
		clickFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				KinkyDungeonSetEnemyFlag(enemy, "Defensive", 0);
				KinkyDungeonSetEnemyFlag(enemy, "Passive", 0);
				KinkyDungeonSetEnemyFlag(enemy, "Avoidant", 0);
			}
			return false;
		},
		leadsToStage: "", dontTouchText: true,
	};
	dialog.options.Defensive = {playertext: name + "Defensive", response: "Default",
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				return !KDHostile(enemy)
				&& !KDEnemyHasFlag(enemy, "Defensive")
				&& !KDEnemyHasFlag(enemy, "Avoidant")
				&& !KDEnemyHasFlag(enemy, "Passive")
				&& !KDEnemyHasFlag(enemy, "Shop");
			}
			return false;
		},
		clickFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				KinkyDungeonSetEnemyFlag(enemy, "Defensive", -1);
				KinkyDungeonSetEnemyFlag(enemy, "Passive", 0);
				KinkyDungeonSetEnemyFlag(enemy, "Avoidant", 0);
			}
			return false;
		},
		leadsToStage: "", dontTouchText: true,
	};
	dialog.options.Avoidant = {playertext: name + "Avoidant", response: "Default",
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				return !KDHostile(enemy)
				&& KDEnemyHasFlag(enemy, "Defensive")
				&& !KDEnemyHasFlag(enemy, "Avoidant")
				&& !KDEnemyHasFlag(enemy, "Passive")
				&& !KDEnemyHasFlag(enemy, "Shop");
			}
			return false;
		},
		clickFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				KinkyDungeonSetEnemyFlag(enemy, "Passive", 0);
				KinkyDungeonSetEnemyFlag(enemy, "Defensive", 0);
				KinkyDungeonSetEnemyFlag(enemy, "Avoidant", -1);
			}
			return false;
		},
		leadsToStage: "", dontTouchText: true,
	};
	dialog.options.Passive = {playertext: name + "Passive", response: "Default",
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				return !KDHostile(enemy)
				&& !KDEnemyHasFlag(enemy, "Defensive")
				&& KDEnemyHasFlag(enemy, "Avoidant")
				&& !KDEnemyHasFlag(enemy, "Passive")
				&& !KDEnemyHasFlag(enemy, "Shop");
			}
			return false;
		},
		clickFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				KinkyDungeonSetEnemyFlag(enemy, "Passive", -1);
				KinkyDungeonSetEnemyFlag(enemy, "Defensive", 0);
				KinkyDungeonSetEnemyFlag(enemy, "Avoidant", 0);
			}
			return false;
		},
		leadsToStage: "", dontTouchText: true,
	};
	dialog.options.DontStayHere = {playertext: name + "DontStayHere", response: "Default",
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				return !KDHostile(enemy) && KDEnemyHasFlag(enemy, "StayHere");
			}
			return false;
		},
		clickFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				KinkyDungeonSetEnemyFlag(enemy, "StayHere", 0);
			}
			return false;
		},
		leadsToStage: "", dontTouchText: true,
	};
	dialog.options.StayHere = {playertext: name + "StayHere", response: "Default",
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				return !KDHostile(enemy) && !KDEnemyHasFlag(enemy, "StayHere") && !KDEnemyHasFlag(enemy, "Shop");
			}
			return false;
		},
		clickFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				if (!KDEnemyHasFlag(enemy, "NoStay") && (KDRandom() < (50 - KinkyDungeonGoddessRep.Ghost + KDGetModifiedOpinion(enemy) + (KinkyDungeonStatsChoice.get("Dominant") ? 50 : 0))/100 * KDEnemyHelpfulness(enemy) * (KDAllied(enemy) ? 4.0 : 0.25) || enemy.Enemy.allied)) {
					KinkyDungeonSetEnemyFlag(enemy, "StayHere", -1);
					enemy.gx = enemy.x;
					enemy.gy = enemy.y;
					enemy.orderX = enemy.x;
					enemy.orderY = enemy.y;
				} else {
					KDGameData.CurrentDialogMsg = name + "StayHere_Fail";
					KinkyDungeonSetEnemyFlag(enemy, "NoStay", 100);
				}
			}
			return false;
		},
		leadsToStage: "", dontTouchText: true,
	};
	
	dialog.options.FollowMe = {playertext: name + "FollowMe", response: "Default",
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				return KDAllied(enemy)
				&& (KDEnemyHasFlag(enemy, "NoFollow") || !KDEnemyDoesFollow(enemy))
				&& !KDEnemyHasFlag(enemy, "Shop");
			}
			return false;
		},
		clickFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				if (!KDEnemyHasFlag(enemy, "NoStay")
					&& (KDRandom() < (70 - KinkyDungeonGoddessRep.Ghost + KDGetModifiedOpinion(enemy) + (KinkyDungeonStatsChoice.get("Dominant") ? 50 : 0))/100 * 0.35 * KDEnemyHelpfulness(enemy) || enemy.Enemy.allied)
				) {
					KinkyDungeonSetEnemyFlag(enemy, "NoFollow", 0);
					KinkyDungeonSetEnemyFlag(enemy, "FollowMe", -1);
				} else {
					KDGameData.CurrentDialogMsg = name + "StayHere_Fail";
					KinkyDungeonSetEnemyFlag(enemy, "NoStay", 100);
				}
			}
			return false;
		},
		leadsToStage: "", dontTouchText: true,
	};
	
	dialog.options.StopFollowingMe = {playertext: name + "StopFollowingMe", response: "Default",
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				return KDAllied(enemy) && !KDEnemyHasFlag(enemy, "NoFollow");
			}
			return false;
		},
		clickFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				KinkyDungeonSetEnemyFlag(enemy, "NoFollow", 9999);
			}
			return false;
		},
		leadsToStage: "", dontTouchText: true,
	};
	dialog.options.HelpMe = {playertext: name + "HelpMe", response: "Default",
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				return !KDHostile(enemy) && enemy.Enemy.bound && !enemy.Enemy.tags.nohelp && !KDHelpless(enemy)
				&& !KDEnemyHasFlag(enemy, "NoHelp") && !KDEnemyHasFlag(enemy, "HelpMe") && KinkyDungeonAllRestraint().length > 0;
			}
			return false;
		},
		options: {
			"Confirm": {playertext: name + "HelpMe_Confirm", response: "Default",
				clickFunction: (_gagged, _player) => {
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						if (!KDEnemyHasFlag(enemy, "NoHelp")
							&& KDRandom() < (KDPersonalitySpread(125, 85, 25) - KinkyDungeonGoddessRep.Ghost + KDGetModifiedOpinion(enemy, true, true, true) + (KinkyDungeonStatsChoice.get("Dominant") ? 25 : 0))/100 * (KDPersonalitySpread(0.0, -0.25, -0.5) + (KDAllied(enemy) ? 2.0 : 1.0))
						) {
							KinkyDungeonChangeRep("Ghost", 3);
							KinkyDungeonSetEnemyFlag(enemy, "HelpMe", 30);
							KinkyDungeonSetEnemyFlag(enemy, "wander", 30);
						} else {
							KDGameData.CurrentDialogMsg = name + "HelpMe_Fail";
							KinkyDungeonSetEnemyFlag(enemy, "NoHelp", 100);

							KinkyDungeonSetEnemyFlag(enemy, "playLikely", 10);
							KinkyDungeonChangeRep("Ghost", 1);
						}
					}
					return false;
				},
				leadsToStage: "",
				dontTouchText: true,
			},
			"Leave": {playertext: name + "HelpMe_Leave", response: "Default",
				leadsToStage: "",
			},
		}
		
	};
	
	dialog.options.HelpMeCommandWord = {playertext: name + "HelpMeCommandWord", response: "Default",
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker && enemy.Enemy.unlockCommandLevel > 0) {
				return !KDHostile(enemy) && enemy.Enemy.bound && !enemy.Enemy.tags.nohelp && !KDHelpless(enemy)
				&& !KDEnemyHasFlag(enemy, "NoHelpCommandWord") && !KDEnemyHasFlag(enemy, "commandword")
				&& KinkyDungeonPlayerGetRestraintsWithLocks(KDMagicLocks).length > 0;
			}
			return false;
		},
		options: {
			"Confirm": {playertext: name + "HelpMeCommandWord_Confirm", response: "Default",
				clickFunction: (_gagged, _player) => {
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						if (!KDEnemyHasFlag(enemy, "NoHelpCommandWord")
							&& KDRandom() < (KDPersonalitySpread(125, 85, 25) - KinkyDungeonGoddessRep.Ghost + KDGetModifiedOpinion(enemy, true, true, true) + (KinkyDungeonStatsChoice.get("Dominant") ? 25 : 0))/100 * (KDPersonalitySpread(0.0, -0.25, -0.5) + (KDAllied(enemy) ? 2.0 : 1.0))
						) {
							KinkyDungeonChangeRep("Ghost", 3);
							if (KinkyDungeonPlayerGetRestraintsWithLocks(KDMagicLocks).length > 0) {
								for (let r of KinkyDungeonPlayerGetRestraintsWithLocks(KDMagicLocks, true)) {
									KinkyDungeonLock(r, "");
								}
							}
							const unlockSpell = KinkyDungeonFindSpell("EffectEnemyCM" + (enemy?.Enemy?.unlockCommandLevel || 1), true) || KinkyDungeonFindSpell("EffectEnemyCM1", true);
							KinkyDungeonCastSpell(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, unlockSpell, undefined, undefined, undefined);

							if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/Magic.ogg");
							KinkyDungeonSetEnemyFlag(enemy, "commandword", enemy.Enemy.unlockCommandCD || 90);
						} else {
							KDGameData.CurrentDialogMsg = name + "HelpMeCommandWord_Fail";
							KinkyDungeonSetEnemyFlag(enemy, "NoHelpCommandWord", 100);
							KinkyDungeonChangeRep("Ghost", 1);
						}
					}
					return false;
				},
				leadsToStage: "",
				dontTouchText: true,
			},
			"Leave": {playertext: name + "HelpMeCommandWord_Leave", response: "Default",
				leadsToStage: "",
			},
		}
	};
	dialog.options.HelpMeKey = {playertext: name + "HelpMeKey", response: "Default",
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				return !KDHostile(enemy) && enemy.Enemy.bound && !enemy.Enemy.tags.nohelp && !KDHelpless(enemy)
				&& !KDEnemyHasFlag(enemy, "NoHelpKey") && enemy.items && enemy.items.includes("RedKey") && KinkyDungeonPlayerGetRestraintsWithLocks(KDKeyedLocks).length > 0;
			}
			return false;
		},
		options: {
			"Confirm": {playertext: name + "HelpMeKey_Confirm", response: "Default",
				clickFunction: (_gagged, _player) => {
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						if (!KDEnemyHasFlag(enemy, "NoHelpKey")
							&& KDRandom() < (KDPersonalitySpread(125, 85, 25) - KinkyDungeonGoddessRep.Ghost + KDGetModifiedOpinion(enemy, true, true, true) + (KinkyDungeonStatsChoice.get("Dominant") ? 25 : 0))/100 * (KDPersonalitySpread(0.0, -0.25, -0.5) + (KDAllied(enemy) ? 2.0 : 1.0))
						) {
							KinkyDungeonChangeRep("Ghost", 3);
							KDAddConsumable("RedKey", 1);
							if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/Coins.ogg");
							enemy.items.splice(enemy.items.indexOf("RedKey"), 1);
						} else {
							KDGameData.CurrentDialogMsg = name + "HelpMeKey_Fail";
							KinkyDungeonSetEnemyFlag(enemy, "NoHelpKey", 100);
							KinkyDungeonChangeRep("Ghost", 1);
						}
					}
					return false;
				},
				leadsToStage: "",
				dontTouchText: true,
			},
			"Leave": {playertext: name + "HelpMeKey_Leave", response: "Default",
				leadsToStage: "",
			},
		}
	};
	dialog.options.DontHelpMe = {playertext: name + "DontHelpMe", response: "Default",
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				return enemy.Enemy.bound && !enemy.Enemy.tags.nohelp && !KDEnemyHasFlag(enemy, "NoHelp") && KDEnemyHasFlag(enemy, "HelpMe") && KinkyDungeonAllRestraint().length > 0;
			}
			return false;
		},
		options: {
			"Confirm": {playertext: name + "DontHelpMe_Confirm", response: "Default",
				clickFunction: (_gagged, _player) => {
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						KinkyDungeonSetEnemyFlag(enemy, "HelpMe", 0);
						KinkyDungeonSetEnemyFlag(enemy, "wander", 0);
					}
					return false;
				},
				exitDialogue: true,
			},
			"Leave": {playertext: name + "DontHelpMe_Leave", response: "Default",
				leadsToStage: "",
			},
		}
	};

	dialog.options.RemoveParty = {playertext: name + "RemoveParty", response: "Default",
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				return KDIsInParty(enemy);
			}
			return false;
		},
		clickFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				KinkyDungeonSetEnemyFlag(enemy, "NoFollow", -1);
				KinkyDungeonSetEnemyFlag(enemy, "FollowMe", 0);
				KDRemoveFromParty(enemy, false);
			}
			return false;
		},
		greyoutFunction: (g, player) => {
			return KDCanRemovePartyMember(player, KDGameData.CurrentDialogMsgID);
		},
		greyoutTooltip: "KDGenericCantRemoveParty",
		leadsToStage: "", dontTouchText: true,
	};
	KDAllyDialog[name] = {name: name, tags: requireTags, singletag: requireSingleTag, excludeTags: excludeTags, weight: weight};
	return dialog;
}


let KDPrisonRescues: Record<string, {speaker: string, faction: string}> = {};


/**
 * @param name
 * @param faction
 * @param enemytypes
 */
function KDPrisonerRescue(name: string, faction: string, enemytypes: string[]): KinkyDialogue {
	let dialogue: KinkyDialogue = {
		response: "Default",
		clickFunction: (_gagged, _player) => {
			KinkyDungeonInterruptSleep();
			let door = KDGetJailDoor(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y);
			if (door) {
				if (door.tile?.Lock) {
					door.tile.OGLock = door.tile.Lock;
					door.tile.Lock = undefined;
					door.tile.LockSeen = undefined;
					KDUpdateDoorNavMap();
				}
				KinkyDungeonMapSet(door.x, door.y, 'd');
				let e = DialogueCreateEnemy(door.x, door.y, enemytypes[0]);
				e.allied = 9999;
				e.faction = "Player";

				KDRunCreationScript(e, KDGetCurrentLocation());
				KDGameData.CurrentDialogMsgSpeaker = e.Enemy.name;

				let reinforcementCount = Math.floor((KDRandom() > 0.5 ? 3 : 2)
					+ KDRandom() * (KDGameData.PriorJailbreaks ? (Math.min(5, KDGameData.PriorJailbreaks) + 1) : 1));
				KDGameData.PriorJailbreaks += 1;
				for (let i = 0; i < reinforcementCount; i++) {
					let pp = KinkyDungeonGetNearbyPoint(door.x, door.y, true, undefined, undefined);
					if (pp) {
						let ee = DialogueCreateEnemy(pp.x, pp.y, enemytypes[1] || enemytypes[0]);
						ee.allied = 9999;
						ee.faction = "Player";
					}
				}
			}
			KDGameData.GuardSpawnTimer = 50 + Math.floor(KDRandom() * 10);
			return false;
		},
		options: {
			"Leave": {
				playertext: "Leave", response: "Default",
				exitDialogue: true,
			},
		}
	};
	KDPrisonRescues[name] = {
		speaker: enemytypes[0],
		faction: faction,
	};
	return dialogue;
}

// ["wolfGear", "wolfRestraints"]
function KDRecruitDialogue (
	name:                  string,
	faction:               string,
	outfitName:            string,
	goddess:               string,
	restraints:            string[],
	restraintscount:       number,
	restraintsAngry:       string[],
	restraintscountAngry:  number,
	requireTags:           string[],
	requireSingleTag:      string[],
	excludeTags:           string[],
	chance:                number
): KinkyDialogue
{
	/**
	 */
	let recruit: KinkyDialogue = {
		response: "Default",
		clickFunction: (_gagged, _player) => {
			KinkyDungeonSetFlag(name, -1, 1);
			return false;
		},
		options: {
			"Yes": {gag: true, playertext: "Default", response: "Default",
				options: {
					"Yes": {gag: true, playertext: "Default", response: "Default",
						clickFunction: (_gagged, _player) => {
							KDPleaseSpeaker(0.5);
							let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
							KinkyDungeonChangeRep("Ghost", 2);
							for (let i = 0; i < restraintscount; i++) {
								let r = KinkyDungeonGetRestraint({tags: restraints}, MiniGameKinkyDungeonLevel * 2 + KDGetOfferLevelMod(), KDCurrIndex());
								if (r) KinkyDungeonAddRestraintIfWeaker(r, ((enemy ? Math.min(10, enemy.Enemy.power) + KDEnemyRank(enemy) : 0) || 0), true, undefined, true, false, undefined, KDGetSpeakerFaction(), KinkyDungeonStatsChoice.has("MagicHands") ? true : undefined);
							}
							let outfit = {name: outfitName, type: Outfit, id: KinkyDungeonGetItemID()};
							if (!KinkyDungeonInventoryGet(outfitName)) KinkyDungeonInventoryAdd(outfit);
							//if (KinkyDungeonInventoryGet("OutfitDefault")) KinkyDungeonInventoryRemove(KinkyDungeonInventoryGet("OutfitDefault"));
							KinkyDungeonSetDress(outfitName, outfitName);
							KDGameData.RecruitedFaction = faction;
							KDAddQuest("Recruit" + faction);
							KDChangeFactionRelation("Player", faction, 0.4, true);
							KDChangeFactionRelation("Player", faction, -0.2);
							KDGameData.SlowMoveTurns = 3;
							KDUpdateWaitTime(200);
							KinkyDungeonSetFlag(name, -1, 1);
							return false;
						},
						options: {"Leave": {playertext: "Leave", exitDialogue: true}},
					},
					"No": {gag: true, playertext: "Default", response: "Default",
						clickFunction: (_gagged, _player) => {
							let diff = KinkyDungeonStatsChoice.has("Dominant") ? 0 : 35;
							if (KDBasicCheck([goddess], ["Ghost"]) <= diff) {
								KDGameData.CurrentDialogStage = "Force";
								KDGameData.CurrentDialogMsg = name + "ForceYes";
								KDGameData.CurrentDialogMsgValue.Percent = KDAgilityDialogueSuccessChance(KDBasicCheck([goddess], ["Ghost"]));
								KDGameData.CurrentDialogMsgData.PERCENT = `${Math.round(100 * KDGameData.CurrentDialogMsgValue.Percent)}%`;
							}
							KinkyDungeonChangeRep("Ghost", -1);
							KinkyDungeonSetFlag(name, -1, 1);
							return false;
						},
						options: {"Leave": {playertext: "Leave", exitDialogue: true}},
					},
				},
			},
			"No": {gag: true, playertext: "Default", response: "Default",
				clickFunction: (_gagged, _player) => {
					let diff = KinkyDungeonStatsChoice.has("Dominant") ? 0 : 45;
					if (KDBasicCheck(["Metal"], ["Ghost"]) <= diff) {
						KDGameData.CurrentDialogStage = "Force";
						KDGameData.CurrentDialogMsg = "";
						KDGameData.CurrentDialogMsgValue.Percent = KDAgilityDialogueSuccessChance(KDBasicCheck([goddess], ["Ghost"]));
						KDGameData.CurrentDialogMsgData.PERCENT = `${Math.round(100 * KDGameData.CurrentDialogMsgValue.Percent)}%`;
					}
					KinkyDungeonChangeRep("Ghost", -1);
					KinkyDungeonSetFlag(name, -1, 1);
					return false;
				},
				options: {"Leave": {playertext: "Leave", exitDialogue: true}},
			},
			"Force": {gag: true, playertext: "Default", response: "Default",
				prerequisiteFunction: (_gagged, _player) => {return false;},
				options: {
					"Yes": {gag: true, playertext: "Default", response: "Default",
						clickFunction: (_gagged, _player) => {
							KDPleaseSpeaker(0.08);
							KinkyDungeonChangeRep("Ghost", 2);
							let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
							for (let i = 0; i < restraintscount; i++) {
								let r = KinkyDungeonGetRestraint({tags: restraints}, MiniGameKinkyDungeonLevel * 2 + KDGetOfferLevelMod(), KDCurrIndex());
								if (r) KinkyDungeonAddRestraintIfWeaker(r, ((enemy ? Math.min(10, enemy.Enemy.power) + KDEnemyRank(enemy) : 0) || 0), true, undefined, true, false, undefined, KDGetSpeakerFaction(), KinkyDungeonStatsChoice.has("MagicHands") ? true : undefined);
							}
							let outfit = {name: outfitName, type: Outfit, id: KinkyDungeonGetItemID()};
							if (!KinkyDungeonInventoryGet(outfitName)) KinkyDungeonInventoryAdd(outfit);
							//if (KinkyDungeonInventoryGet("Default")) KinkyDungeonInventoryRemove(KinkyDungeonInventoryGet("Default"));
							KinkyDungeonSetDress(outfitName, outfitName);
							KDGameData.RecruitedFaction = faction;
							KDAddQuest("Recruit" + faction);
							KDChangeFactionRelation("Player", faction, 0.4, true);
							KDChangeFactionRelation("Player", faction, -0.2);
							KDGameData.SlowMoveTurns = 3;
							KDUpdateWaitTime(200);
							KinkyDungeonSetFlag(name, -1, 1);
							return false;
						},
						options: {"Leave": {playertext: "Leave", exitDialogue: true}},},
					"No": {gag: true, playertext: "Default", response: "Default",
						clickFunction: (_gagged, _player) => {
							let percent = KDGameData.CurrentDialogMsgValue.Percent;
							KinkyDungeonChangeRep("Ghost", -1);
							if (KDRandom() > percent) {
								// Fail
								KDIncreaseOfferFatigue(-20);
								KDGameData.CurrentDialogMsg = name + "Force_Failure";
								let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
								for (let i = 0; i < restraintscountAngry; i++) {
									let r = KinkyDungeonGetRestraint({tags: restraintsAngry}, MiniGameKinkyDungeonLevel * 2 + KDGetOfferLevelMod(), KDCurrIndex());
									if (r) KinkyDungeonAddRestraintIfWeaker(r, ((enemy ? Math.min(10, enemy.Enemy.power) + KDEnemyRank(enemy) : 0) || 0), true, undefined, true, false, undefined, KDGetSpeakerFaction(), KinkyDungeonStatsChoice.has("MagicHands") ? true : undefined);
								}
								let outfit = {name: outfitName, type: Outfit, id: KinkyDungeonGetItemID()};
								if (!KinkyDungeonInventoryGet(outfitName)) KinkyDungeonInventoryAdd(outfit);
								//if (KinkyDungeonInventoryGet("Default")) KinkyDungeonInventoryRemove(KinkyDungeonInventoryGet("Default"));
								KinkyDungeonSetDress(outfitName, outfitName);
								KDGameData.SlowMoveTurns = 3;
								KDUpdateWaitTime(200);
							} else {
								KDIncreaseOfferFatigue(10);
								let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
								if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
									KDMakeHostile(enemy);
									//KinkyDungeonChangeRep(goddess, -2);
								}
							}
							KinkyDungeonSetFlag(name, -1, 1);
							return false;
						},
						options: {"Leave": {playertext: "Leave", exitDialogue: true}},},
				},
			},
		}
	};

	KDRecruitDialog[name] = {name: name, outfit: outfitName, tags: requireTags, singletag: requireSingleTag, excludeTags: excludeTags, chance: chance};
	KDDialogueTriggers[name] = KDRecruitTrigger(name, KDRecruitDialog[name]);
	return recruit;
}

let KDMaxSellItems = 6;
// A shop where the NPC buys items
function KDShopDialogue(name: string, items: string[], requireTags: string[], requireSingleTag: string[], chance: number, itemsdrop: string[]): KinkyDialogue {
	let shop: KinkyDialogue = {
		inventory: true,
		response: "Default",
		clickFunction: (_gagged, _player) => {
			/*let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				KinkyDungeonSetEnemyFlag(enemy, "Shop", 0);
			}*/
			let bonus = 1;
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				bonus = 1 / KDGetShopCost(enemy, true);
			}
			for (let i = 0; i < items.length; i++) {
				let item = items[i];
				KDGameData.CurrentDialogMsgData["Item"+i] = KDGetItemNameString(item);
				KDGameData.CurrentDialogMsgValue["ItemCost"+i] = Math.round(Math.min(bonus, 3.0) * KinkyDungeonItemCost(KDItem({name: item}), true, true));
				KDGameData.CurrentDialogMsgData["ItemCost"+i] = "" + KDGameData.CurrentDialogMsgValue["ItemCost"+i];
				KDGameData.CurrentDialogMsgData["AMNT"+i] = "" + (
					KinkyDungeonInventoryGetSafe(item) ?
					(KinkyDungeonInventoryGetSafe(item).quantity || 1) : 0);
			}
			return false;
		},
		options: {},
	};
	shop.options.Leave = {playertext: "Leave", exitDialogue: true,
		clickFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				KinkyDungeonSetEnemyFlag(enemy, "NoShop", 9999);
				KinkyDungeonSetEnemyFlag(enemy, "NoTalk", 8);
			}
			return false;
		},
	};
	shop.options.Buy = {playertext: "ItemShopBuy", response: "Default",
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				if (enemy.items?.length > 0) return true;
			}
			return false;
		},
		clickFunction: (_gagged, _player) => {
			let e = KDGetSpeaker();
			if (!e) return false;
			KDStartDialog("ShopBuy", e.Enemy.name, true, e.personality, e);
			return true;
		},
	};
	shop.options.Attack = {gag: true, playertext: "ItemShopAttack", response: "Default",
		options: {
			"Confirm": {playertext: "ItemShopAttack_Confirm", response: "Default",
				clickFunction: (_gagged, _player) => {
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						KDMakeHostile(enemy);
						KinkyDungeonChangeRep("Ghost", -5);
						if (!KinkyDungeonHiddenFactions.has(KDGetFactionOriginal(enemy)))
							KinkyDungeonChangeFactionRep(KDGetFactionOriginal(enemy), -0.06);
					}
					return false;
				},
				exitDialogue: true,
			},
			"Leave": {playertext: "ItemShopAttack_Leave", response: "Default",
				leadsToStage: "",
			},
		}
	};

	for (let i = 0; i < items.length; i++) {
		let item = items[i];
		shop.options["Item" + i] = {playertext: "ItemShop" + i, response: name + item,
			prerequisiteFunction: (_gagged, _player) => {
				let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
				return KinkyDungeonInventoryGetSafe(item) != undefined
					&& KinkyDungeonInventoryGetSafe(item).quantity !== 0 && enemy && !KDHelpless(enemy);
			},
			greyoutFunction: (_gagged, _player) => {
				let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
				if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
					return KDGameData.CurrentDialogMsgValue["ItemCost"+i] < enemy.gold;
				}
				return false;
			},
			greyoutTooltip: "KDNotEnoughMoneyVendor",
			clickFunction: (_gagged, player) => {
				let itemInv = KinkyDungeonInventoryGetSafe(item);
				if (!itemInv) return false;
				if (itemInv.type == Consumable)
					KinkyDungeonChangeConsumable(KDConsumable(itemInv), -1);
				else KinkyDungeonInventoryRemoveSafe(itemInv);
				let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
				if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
					let faction = KDGetFactionOriginal(enemy);
					if (!KinkyDungeonHiddenFactions.has(faction)) {
						KinkyDungeonChangeFactionRep(faction, Math.max(0.0001, KDGameData.CurrentDialogMsgValue["ItemCost"+i] * 0.00005));
					}
					if (!enemy.items) enemy.items = [];
					enemy.items.push(itemInv.name);
				}

				for (let i = 0; i < items.length; i++) {
					let item = items[i];
					KDGameData.CurrentDialogMsgData["AMNT"+i] = "" + (
						KinkyDungeonInventoryGetSafe(item) ?
						(KinkyDungeonInventoryGetSafe(item).quantity || 1) : 0);
				}
				KDAddGagXP("Shop", player);
				KinkyDungeonAddGold(KDGameData.CurrentDialogMsgValue["ItemCost"+i]);
				KDPleaseSpeaker(0.05 * (KDGameData.CurrentDialogMsgValue["ItemCost"+i]/100));
				enemy.gold = enemy.gold ? Math.max(0, enemy.gold - KDGameData.CurrentDialogMsgValue["ItemCost"+i]) : 0;
				return false;
			},
			leadsToStage: "", dontTouchText: true,
		};
	}
	KDShops[name] = {name: name, tags: requireTags, singletag: requireSingleTag, chance: chance, items: items, itemsdrop: itemsdrop};
	return shop;
}

// The dialogue for npc selling you their inventory
function KDShopBuyDialogue(name: string): KinkyDialogue {
	let shop: KinkyDialogue = {
		inventory: true,
		response: "Default",
		clickFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			let items: string[] = [];
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				if (enemy.items?.length > 0) items = enemy.items;
			}
			// Non-shopkeepers gouge you
			let shopCost = KDGetShopCost(enemy, false);
			for (let i = 0; i < items.length; i++) {
				let item = items[i];
				let itemMult = shopCost;
				KDGameData.CurrentDialogMsgData["ITM_"+i+"_"] = KDGetItemNameString(item);
				KDGameData.CurrentDialogMsgValue["IC_"+i+"_"] = Math.round(itemMult *
					KinkyDungeonItemCost(KDItem({name: item})));
					KDGameData.CurrentDialogMsgData["IC_"+i+"_"] = "" + KDGameData.CurrentDialogMsgValue["IC_"+i+"_"];
				KDGameData.CurrentDialogMsgData["AMNT_"+i+"_"] = "" + (
					KinkyDungeonInventoryGetSafe(item) ?
					(KinkyDungeonInventoryGetSafe(item).quantity || 1) : 0);
				//}
			}
			return false;
		},
		options: {},
	};
	shop.options.Leave = {playertext: "Leave", exitDialogue: true,
		clickFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				KinkyDungeonSetEnemyFlag(enemy, "NoShop", 9999);
				KinkyDungeonSetEnemyFlag(enemy, "NoTalk", 8);
			}
			return false;
		},
	};
	shop.options.Sell = {playertext: "ShopBuySell", response: "Default",
		prerequisiteFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				return KDHasShopSell(enemy)
			}
			return false;
		},
		clickFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				for (let shp of Object.values(KDShops)) {
					if (KDEnemyHasFlag(enemy, shp.name)) {
						KDStartDialog(shp.name, enemy.Enemy.name, true, enemy.personality, enemy);
						return true;
					}
				}
			}
		},
	};
	shop.options.Attack = {gag: true, playertext: "ItemShopAttack", response: "Default",
		options: {
			"Confirm": {playertext: "ItemShopAttack_Confirm", response: "Default",
				clickFunction: (_gagged, _player) => {
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						KDMakeHostile(enemy);
						KinkyDungeonChangeRep("Ghost", -5);
						if (!KinkyDungeonHiddenFactions.has(KDGetFactionOriginal(enemy)))
							KinkyDungeonChangeFactionRep(KDGetFactionOriginal(enemy), -0.06);
					}
					return false;
				},
				exitDialogue: true,
			},
			"Leave": {playertext: "ItemShopAttack_Leave", response: "Default",
				leadsToStage: "",
			},
		}
	};
	let maxNum = 100;
	// Delayed so we can load the dialogue first
	let _KDModsAfterLoad = KDModsAfterLoad;
	KDModsAfterLoad = () => {
		for (let i = 0; i < maxNum; i++) {
			addTextKey("dShopBuyItem" + i, TextGet("dShopBuy")
				.replace("#", "_"+i+"_")
				.replace("#", "_"+i+"_")
				.replace("#", "_"+i+"_")
			);
		}
		_KDModsAfterLoad();
	};
	for (let i = 0; i < maxNum; i++) {
		shop.options["Item" + i] = {playertext: "ShopBuyItem" + i, response: name + "Item",
			prerequisiteFunction: (_gagged, _player) => {
				let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
				let items: string[] = [];
				if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
					if (enemy.items?.length > 0) items = enemy.items;
				}
				if (items.length > i) {
					let item = items[i];
					if (KDSellCriteria[item]) {
						if (!KDSellCriteria[item](enemy)) return false;
					}

					// Don't sell what we want to buy
					let shops = Object.values(KDShops).filter((shp) => {return KDEnemyHasFlag(enemy, shp.name);});

					for (let shp of shops) {
						if (shp.items?.includes(item)) return false;
					}

					let itemInv = KinkyDungeonInventoryGet(item);
					return (item && (!itemInv || itemInv.type == Consumable || itemInv.type == LooseRestraint));
				}
				return false;
			},
			clickFunction: (_gagged, player) => {
				let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
				let items: string[] = [];
				if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
					if (enemy.items?.length > 0) items = enemy.items;
				}
				let item = items[i];
				let tooSubby = ((KinkyDungeonGoddessRep.Ghost + 50) / 100) > KDItemSubThreshold(item);
				if (!tooSubby && KinkyDungeonGold >= KDGameData.CurrentDialogMsgValue["IC_"+i + "_"]) {
					KinkyDungeonItemEvent({name: item, amount: 1}, true);

					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						let faction = KDGetFactionOriginal(enemy);
						if (!KinkyDungeonHiddenFactions.has(faction)) {
							KinkyDungeonChangeFactionRep(faction, Math.max(0.00005, KDGameData.CurrentDialogMsgValue["IC_"+i + "_"] * 0.00005));
						}
						enemy.items.splice(i, 1);
					}
					
					KDAddGagXP("Shop", player);
					KinkyDungeonAddGold(-KDGameData.CurrentDialogMsgValue["IC_"+i + "_"]);
					KDPleaseSpeaker(0.025 * (KDGameData.CurrentDialogMsgValue["ItemCost"+i]/100));

					// Refresh list
					let shopCost = KDGetShopCost(enemy, false);
					for (let ii = 0; ii < enemy.items.length; ii++) {
						item = enemy.items[ii];
						let itemMult = shopCost;
						KDGameData.CurrentDialogMsgData["ITM_"+ii+"_"] = KDGetItemNameString(item);
						KDGameData.CurrentDialogMsgValue["IC_"+ii+"_"] = Math.round(itemMult *
							KinkyDungeonItemCost(KDItem({name: item})));
						KDGameData.CurrentDialogMsgData["IC_"+ii+"_"] = "" + KDGameData.CurrentDialogMsgValue["IC_"+ii+"_"];

						KDGameData.CurrentDialogMsgData["AMNT_"+ii+"_"] = "" + (
							KinkyDungeonInventoryGetSafe(item) ?
							(KinkyDungeonInventoryGetSafe(item).quantity || 1) : 0);
						//}
					}
				} else {
					if (tooSubby) {
						KDGameData.CurrentDialogMsg = "ShopBuy_Fail";
					} else {
						KDGameData.CurrentDialogMsg = "ShopBuy_NoMoney";
					}
					if (enemy && KDShopPersonalities.includes(KDGetPersonality(enemy))) KDGameData.CurrentDialogMsg = KDGameData.CurrentDialogMsg + KDGetPersonality(enemy);
				}
				return false;
			},
			leadsToStage: "", dontTouchText: true,
		};
	}
	//KDShops[name] = {name: name, tags: requireTags, singletag: requireSingleTag, chance: chance};
	return shop;
}

let KDOfferCooldown = 20;

type refuseFunc = (firstRefused: boolean) => boolean;

/**
 * @param setupFunction - firstRefused is if the player said no first. Happens after the user clicks
 * @param yesFunction - firstRefused is if the player said no then yes. Happens whenever the user submits
 * @param noFunction - firstRefused is if the player said no then no. Happens whenever the user successfully avoids
 * @param domFunction - firstRefused is if the player said no then no. Happens when the user clicks the Dominant response
 */
function KDYesNoTemplate(setupFunction: refuseFunc, yesFunction: refuseFunc, noFunction: refuseFunc, domFunction: refuseFunc): KinkyDialogue {
	/**
	 */
	let dialogue: KinkyDialogue = {
		tags: ["BondageOffer"],
		response: "Default",
		clickFunction: (_gagged, _player) => {
			KinkyDungeonSetFlag("BondageOffer", KDOfferCooldown);
			return false;
		},
		options: {
			"Yes": {gag: true, playertext: "Default", response: "Default",
				clickFunction: (_gagged, _player) => {
					return setupFunction(false);
				},
				options: {
					"Yes": {gag: true, playertext: "Default", response: "Default",
						clickFunction: (_gagged, _player) => {
							return yesFunction(false);
						},
						options: {"Leave": {playertext: "Leave", exitDialogue: true}},
					},
					"No": {gag: true, playertext: "Default", response: "Default",
						clickFunction: (_gagged, _player) => {
							return noFunction(false);
						},
						options: {"Leave": {playertext: "Leave", exitDialogue: true}},
					},
					"Dominant": {gag: true, playertext: "OfferDominant", response: "OfferDominantSuccess",
						clickFunction: (_gagged, _player) => {
							return domFunction(false);
						},
						prerequisiteFunction: (_gagged, _player) => {
							return !KinkyDungeonStatsChoice.get("Undeniable") && KDGetSpeaker()?.Enemy?.bound != undefined;
						},
						options: {"Leave": {playertext: "Leave", exitDialogue: true}},
					},
				},
			},
			"No": {gag: true, playertext: "Default", response: "Default",
				clickFunction: (_gagged, _player) => {
					return setupFunction(true);
				},
				options: {"Leave": {playertext: "Leave", exitDialogue: true}},
			},
			"Force": {gag: true, playertext: "Default", response: "Default",
				prerequisiteFunction: (_gagged, _player) => {return false;},
				options: {
					"Yes": {gag: true, playertext: "Default", response: "Default",
						clickFunction: (_gagged, _player) => {
							return yesFunction(true);
						},
						options: {"Leave": {playertext: "Leave", exitDialogue: true}},},
					"No": {gag: true, playertext: "Default", response: "Default",
						clickFunction: (_gagged, _player) => {
							return noFunction(true);
						},
						options: {"Leave": {playertext: "Leave", exitDialogue: true}},
					},
					"Dominant": {gag: true, playertext: "OfferDominant", response: "OfferDominantSuccess",
						clickFunction: (_gagged, _player) => {
							return domFunction(true);
						},
						prerequisiteFunction: (_gagged, _player) => {
							return KDGetSpeaker()?.Enemy?.bound != undefined;
						},
						options: {"Leave": {playertext: "Leave", exitDialogue: true}},
					},
				},
			},
		}
	};


	return dialogue;
}


/**
 * @param name
 * @param goddess
 * @param restraintTags
 * @param allowedPrisonStates
 * @param allowedPersonalities
 * @param requireTagsSingle
 * @param requireTagsSingle2
 * @param requireTags
 * @param excludeTags
 * @param requireFlags
 * @param excludeFlags
 * @param Lock
 * @param WeightMult
 */
function KDDialogueTriggerOffer (
	name:                  string,
	goddess:               string[],
	restraintTags:         string[],
	allowedPrisonStates:   string[],
	allowedPersonalities:  string[],
	requireTagsSingle:     string[],
	requireTagsSingle2:    string[],
	requireTags:           string[],
	excludeTags:           string[],
	requireFlags:          string[],
	excludeFlags:          string[],
	Lock:                  string =  "Red",
	WeightMult:            number =  1.0
): KinkyDialogueTrigger
{
	let trigger: KinkyDialogueTrigger = {
		dialogue: name,
		allowedPrisonStates: allowedPrisonStates,
		allowedPersonalities: allowedPersonalities,
		requireTagsSingle: requireTagsSingle,
		requireTagsSingle2: requireTagsSingle2,
		requireTags: requireTags,
		excludeTags: excludeTags,
		playRequired: true,
		nonHostile: true,
		noCombat: true,
		noAlly: true,
		talk: true,
		blockDuringPlaytime: false,
		onlyDuringPlay: true,
		allowPlayExceptionSub: true,
		prerequisite: (enemy, dist, AIData) => {
			return (KDDefaultPrereqs(enemy,
				AIData,
				dist,1.5,0.1,restraintTags,
				KDEnemyHasFlag(enemy, "allyOffer") || KDEnemyHasFlag(enemy, "forceOffer"), Lock));
		},
		weight: (_enemy, _dist) => {
			if (requireFlags && !requireFlags.some((element) => KinkyDungeonFlags.get(element))) {
				return 0;
			}
			if (excludeFlags && excludeFlags.some((element) => KinkyDungeonFlags.get(element))) {
				return 0;
			}
			return WeightMult * (1 + 0.4 * Math.max(...goddess.map((element) => {return (Math.abs(KinkyDungeonGoddessRep[element])/100);})));
		},
	};
	return trigger;
}

/**
 *
 * @param {string} name
 * @param {string[]} goddess
 * @param {string[]} antigoddess
 * @param {string[]} restraint
 * @param {number[]} diffSpread - 0 is yesfunction diff, 2 is nofunction diff, 1 is yesfunction dom (should be lower), 3 is nofunction dom (should be lower)
 * @param {number[]} OffdiffSpread - 0 is submissive diff, 1 is normal diff, 2 is dom diff, 3 is dom diff if you have dom personality (should be between 1 and 2)
 * @param {number} [count]
 * @param {number} [countAngry]
 * @param {string} [Lock]
 * @param {boolean} [Ally]
 * @param {{name: string, duration: number, floors?: number}[]} [Flags] - Sets flags on setup
 * @returns {KinkyDialogue}
 */
function KDYesNoBasic (
	name:           string,
	goddess:        string[],
	antigoddess:    string[],
	restraint:      string[],
	diffSpread:     number[],
	OffdiffSpread:  number[],
	count:          number = 1,
	countAngry:     number = 1,
	Lock:           string = "Red",
	Ally:           boolean = false,
	Flags:          { name: string, duration: number, floors?: number }[] = [],
	CurseList:      string = "", // Overrides Lock
	HexList:      	string = "",
	EnchantList:    string = "",
	hexlevelmin: number = 0,
	hexlevelmax: number = 10,
	enchantlevelmin: number = 0,
	enchantlevelmax: number = 10,



): KinkyDialogue
{


	return KDYesNoTemplate(
		(refused) => { // Setup function. This is run when you click Yes or No in the start of the dialogue
			for (let f of Flags) {
				KinkyDungeonSetFlag(f.name, f.duration, f.floors);
			}
			// This is the restraint that the dialogue offers to add. It's selected from a set of tags. You can change the tags to change the restraint
			let r = KinkyDungeonGetRestraint(
				{tags: restraint},
				KDGetEffLevel() * 1.5 + KDGetOfferLevelMod(),
				KDCurrIndex(),
				undefined,
				Lock,
				undefined,
				undefined,
				undefined,
				undefined,
				undefined,
				undefined,
				undefined,
				undefined,
				undefined,
				undefined,
				{
					allowLowPower: true
				});
			if (r) {
				KDGameData.CurrentDialogMsgData = {
					"Data_r": r.name,
					"RESTRAINT": KDGetRestraintName(r),
				};

				// Percent chance your dominant action ("Why don't you wear it instead?") succeeds
				// Based on a difficulty that is the sum of four lines
				// Dominant perk should help with this
				KDGameData.CurrentDialogMsgValue.PercentOff =
					KDOffensiveDialogueSuccessChance(KDBasicCheck(goddess, [])
					- (KDDialogueGagged() ? 60 : 40)
					- (KinkyDungeonStatsChoice.get("Undeniable") ? 100 : 0)
					- (KinkyDungeonStatsChoice.has("Dominant") ? 0 : 40)
					- KDPersonalitySpread(OffdiffSpread[0], OffdiffSpread[1], KinkyDungeonStatsChoice.has("Dominant") ? OffdiffSpread[3] : OffdiffSpread[2]));
				// Set the string to replace in the UI
				KDGameData.CurrentDialogMsgData.OFFPERC = `${Math.round(100 * KDGameData.CurrentDialogMsgValue.PercentOff)}%`;
			}

			// If the player hits No first, this happens
			if (refused) {
				// Set up the difficulty of the check
				// This check basically determines if we switch to the Force stage where the speaker tries to force you
				let diff = KinkyDungeonStatsChoice.has("Dominant") ? diffSpread[1] : diffSpread[0];
				if (KinkyDungeonStatsChoice.get("Undeniable")) diff += 140;
				// Failure condition
				if (KDBasicCheck(goddess, antigoddess) <= diff) {
					KDGameData.CurrentDialogStage = "Force";
					KDGameData.CurrentDialogMsg = name + "ForceYes"; // This is different from OfferLatexForce_Yes, it's a more reluctant dialogue...
					// Set up percentage chance to resist
					KDGameData.CurrentDialogMsgValue.Percent = KDAgilityDialogueSuccessChance(KDBasicCheck(goddess, antigoddess, KinkyDungeonStatsChoice.get("Undeniable") ? -70 : 0));
					KDGameData.CurrentDialogMsgData.PERCENT = `${Math.round(100 * KDGameData.CurrentDialogMsgValue.Percent)}%`;
				} else {
					// You succeed but get fatigue
					KDIncreaseOfferFatigue(10);
				}
				KinkyDungeonChangeRep(antigoddess[0], -1); // Reduce submission because of refusal
				if (KDGetSpeaker()) KDAddOpinionPersistent(KDGetSpeaker().id, -5);
			}

			return false;
		},(refused) => { // Yes function. This happens if the user submits willingly
			if (!KinkyDungeonFlags.get("BoundOfferRep" + goddess[0])) {
				KinkyDungeonChangeRep(goddess[0], 1.5);
				KinkyDungeonSetFlag("BoundOfferRep" + goddess[0], -1, 1);
			}

			if (Ally)
				KDAllySpeaker(9999, true);
			else
				KDPleaseSpeaker(refused ? 0.012 : 0.024); // Less reputation if you refused
			KinkyDungeonChangeRep(antigoddess[0], refused ? 1 : 2); // Less submission if you refused
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			let curse: string = undefined;
			if (CurseList) {
				curse = KDGetByWeight(
					KinkyDungeonGetCurseByListWeighted(
						[CurseList],
						KinkyDungeonGetRestraintByName(KDGameData.CurrentDialogMsgData.Data_r).name,
						false,
						0,
						1000));

			}
			if (HexList || EnchantList) {
				DialogueAddCursedEnchantedHexed(KinkyDungeonGetRestraintByName(KDGameData.CurrentDialogMsgData.Data_r),
				enemy,
				curse, HexList, EnchantList,
				hexlevelmin, hexlevelmax,
			enchantlevelmin, enchantlevelmax);
			} else
				KinkyDungeonAddRestraintIfWeaker(
					KinkyDungeonGetRestraintByName(KDGameData.CurrentDialogMsgData.Data_r),
					((enemy ? Math.min(10, enemy.Enemy.power) + KDEnemyRank(enemy) : 0) || 0), true, curse ? undefined : Lock, true, false, undefined, KDGetSpeakerFaction(), KinkyDungeonStatsChoice.has("MagicHands") ? true : undefined,
				curse);
			KDAddOffer(1);
			let num = count;
			// Apply additional restraints
			if (num > 1) {
				let r = KinkyDungeonGetRestraint({tags: restraint},
					MiniGameKinkyDungeonLevel * 2 + KDGetOfferLevelMod(),
					KDCurrIndex(), undefined,
					curse ? undefined : Lock,
					undefined,
					undefined,
					undefined,
					undefined,
					undefined,
					undefined,
					undefined,
					curse,
					undefined,
					undefined,
					{
						allowLowPower: true
					});
				if (r) {
					if (HexList || EnchantList) {
						DialogueAddCursedEnchantedHexed(KinkyDungeonGetRestraintByName(KDGameData.CurrentDialogMsgData.Data_r),
						enemy,
						curse, HexList, EnchantList,
						hexlevelmin, hexlevelmax,
					enchantlevelmin, enchantlevelmax);
					} else
						KinkyDungeonAddRestraintIfWeaker(r, ((enemy ? Math.min(10, enemy.Enemy.power) + KDEnemyRank(enemy) : 0) || 0), true,
					curse ? undefined : Lock, true, false, undefined, KDGetSpeakerFaction(), KinkyDungeonStatsChoice.has("MagicHands") ? true : undefined, curse);

				}
			}
			if (!refused) {
				KinkyDungeonSendEvent("DialogueEnd", { type: "Bondage", res: "sub" })
			}
			return false;
		},(refused) => { // No function. This happens when the user refuses.
			// The first half is basically the same as the setup function, but only if the user did not refuse the first yes/no
			if (!refused) {
				// This check basically determines if we switch to the Force stage where the speaker tries to force you
				let diff = KinkyDungeonStatsChoice.has("Dominant") ? diffSpread[3] : diffSpread[2]; // Slightly harder because we refused
				if (KinkyDungeonStatsChoice.get("Undeniable")) diff += 140;
				// Failure condition
				if (KDBasicCheck(goddess, antigoddess) <= diff) {
					KDGameData.CurrentDialogStage = "Force";
					KDGameData.CurrentDialogMsg = "";
					// Set up percentage chance to resist
					KDGameData.CurrentDialogMsgValue.Percent = KDAgilityDialogueSuccessChance(KDBasicCheck(goddess, antigoddess, KinkyDungeonStatsChoice.get("Undeniable") ? -70 : 0));
					KDGameData.CurrentDialogMsgData.PERCENT = `${Math.round(100 * KDGameData.CurrentDialogMsgValue.Percent)}%`;
				} else {
					KDIncreaseOfferFatigue(10);
				}
				KinkyDungeonChangeRep(antigoddess[0], -1);
				if (KDGetSpeaker()) KDAddOpinionPersistent(KDGetSpeaker().id, -5);
			} else { // If the user refuses we use the already generated success chance and calculate the result
				let percent = KDGameData.CurrentDialogMsgValue.Percent;
				if (KDGetSpeaker()) KDAddOpinionPersistent(KDGetSpeaker().id, -5);
				if (KDRandom() > percent) { // We failed! You get tied tight
					KDIncreaseOfferFatigue(-20);
					KDGameData.CurrentDialogMsg = name + "Force_Failure";
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					let curse: string = undefined;
					if (CurseList) {
						curse = KDGetByWeight(
							KinkyDungeonGetCurseByListWeighted(
								[CurseList],
								KinkyDungeonGetRestraintByName(KDGameData.CurrentDialogMsgData.Data_r).name,
								false,
								0,
								1000));

					}
					if (HexList || EnchantList) {
						DialogueAddCursedEnchantedHexed(KinkyDungeonGetRestraintByName(KDGameData.CurrentDialogMsgData.Data_r),
						enemy,
						curse, HexList, EnchantList,
						hexlevelmin, hexlevelmax,
					enchantlevelmin, enchantlevelmax);
					} else
					KinkyDungeonAddRestraintIfWeaker(KinkyDungeonGetRestraintByName(KDGameData.CurrentDialogMsgData.Data_r), ((enemy ? Math.min(10, enemy.Enemy.power) + KDEnemyRank(enemy) : 0) || 0), true,
					curse ? undefined : Lock, true, false, undefined, KDGetSpeakerFaction(), KinkyDungeonStatsChoice.has("MagicHands") ? true : undefined, curse);
					KDAddOffer(1);
					let num = refused ? countAngry : count;
					// Apply additional restraints
					if (num > 1) {
						let r = KinkyDungeonGetRestraint({tags: restraint}, MiniGameKinkyDungeonLevel * 2 + KDGetOfferLevelMod(), KDCurrIndex(), undefined,
						curse ? undefined : Lock,
							undefined,
							undefined,
							undefined,
							undefined,
							undefined,
							undefined,
							undefined,
							curse,
							undefined,
							undefined,
							{
								allowLowPower: true
							});
						if (r) {
							if (HexList || EnchantList) {
								DialogueAddCursedEnchantedHexed(KinkyDungeonGetRestraintByName(KDGameData.CurrentDialogMsgData.Data_r),
								enemy,
								curse, HexList, EnchantList,
								hexlevelmin, hexlevelmax,
							enchantlevelmin, enchantlevelmax);
							} else
							KinkyDungeonAddRestraintIfWeaker(r, ((enemy ? Math.min(10, enemy.Enemy.power) + KDEnemyRank(enemy) : 0) || 0), true,
							curse ? undefined : Lock, true, false, undefined,
							KDGetSpeakerFaction(), KinkyDungeonStatsChoice.has("MagicHands") ? true : undefined,
							curse);
						}
					}
				} else {
					KDIncreaseOfferFatigue(10);
				}
			}
			return false;
		},(_refused) => { // Dom function. This is what happens when you try the dominant option
			// We use the already generated percent chance
			let percent = KDGameData.CurrentDialogMsgValue.PercentOff;
			if (KDRandom() > percent) {
				// If we fail, we aggro the enemy
				KDIncreaseOfferFatigue(-20);
				KDGameData.CurrentDialogMsg = "OfferDominantFailure";
				KDAggroSpeaker(100, true);
				if (KDGetSpeaker()) KDAddOpinionPersistent(KDGetSpeaker().id, -12);
			} else {
				// If we succeed, we get the speaker enemy and bind them
				KDIncreaseOfferFatigue(10);
				if (KDGetSpeaker()) KDAddOpinionPersistent(KDGetSpeaker().id, 25);
				let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
				if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
					enemy.playWithPlayer = 0;
					enemy.playWithPlayerCD = 999;
					let amount = 10;
					if (!enemy.boundLevel) enemy.boundLevel = amount;
					else enemy.boundLevel += amount;
				}
				KinkyDungeonChangeRep(antigoddess[0], -4); // Reduce submission because dom
				KinkyDungeonSendEvent("DialogueEnd", { type: "Bondage", res: "dom" })
			}
			return false;
		});
}

/**
 * A shop where the seller sells items
 */
function KDSaleShop(name: string, items: string[], requireTags: string[], requireSingleTag: string[], chance: number, markup: number, itemsdrop?: string[], multiplier: number = 1): KinkyDialogue {
	if (!markup) markup = 1.0;
	let shop: KinkyDialogue = {
		response: "Default",
		clickFunction: (_gagged, _player) => {
			/*let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				KinkyDungeonSetEnemyFlag(enemy, "Shop", 0);
			}*/
			/*if (KDDialogueEnemy()) {
				let enemy = KDDialogueEnemy();
				if (!enemy.items)
					enemy.items = items;
			}*/
			for (let i = 0; i < items.length; i++) {
				let item = items[i];
				KDGameData.CurrentDialogMsgData["Item"+i] = KDGetItemNameString(item);
				KDGameData.CurrentDialogMsgValue["ItemCost"+i] = Math.round(KinkyDungeonItemCost(KDItem({name: item})) * markup);
				KDGameData.CurrentDialogMsgData["ItemCost"+i] = "" + KDGameData.CurrentDialogMsgValue["ItemCost"+i];
				KDGameData.CurrentDialogMsgData["AMNT"+i] = "" + (
					KinkyDungeonInventoryGetSafe(item) ?
					(KinkyDungeonInventoryGetSafe(item).quantity || 1) : 0);
			}
			return false;
		},
		options: {},
	};
	shop.options.Leave = {playertext: "Leave", exitDialogue: true,
		clickFunction: (_gagged, _player) => {
			let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
			if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
				KinkyDungeonSetEnemyFlag(enemy, "NoShop", 9999);
				KinkyDungeonSetEnemyFlag(enemy, "NoTalk", 8);
			}
			return false;
		},
	};
	shop.options.Attack = {gag: true, playertext: "ItemShopAttack", response: "Default",
		options: {
			"Confirm": {playertext: "ItemShopAttack_Confirm", response: "Default",
				clickFunction: (_gagged, _player) => {
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						KDMakeHostile(enemy);
						KinkyDungeonChangeRep("Ghost", -5);
						if (!KinkyDungeonHiddenFactions.has(KDGetFactionOriginal(enemy)))
							KinkyDungeonChangeFactionRep(KDGetFactionOriginal(enemy), -0.06);
					}
					return false;
				},
				exitDialogue: true,
			},
			"Leave": {playertext: "ItemShopAttack_Leave", response: "Default",
				leadsToStage: "",
			},
		}
	};

	for (let i = 0; i < items.length; i++) {
		let item = items[i];
		shop.options["Item" + i] = {playertext: "ItemShopBuy" + i, response: name + item,
			prerequisiteFunction: (_gagged, _player) => {
				return true;//KinkyDungeonInventoryGet(item) != undefined;
			},
			clickFunction: (_gagged, player) => {
				let buy = false;
				if (KinkyDungeonGold >= KDGameData.CurrentDialogMsgValue["ItemCost"+i]) {
					buy = true;
					if (!KDGiveItem(item, multiplier)) {
						KDGameData.CurrentDialogMsg = name + "_AlreadyHave";
						buy = false;
					}


					/*if (KDRest(item)) {
						// Sell the player a restraint
						let rest = KinkyDungeonGetRestraintByName(item);
						let Rname = rest.inventoryAs || rest.name;
						if (!KinkyDungeonInventoryGetLoose(Rname)) {
							KinkyDungeonInventoryAdd({name: Rname, type: LooseRestraint, events:rest.events, quantity: 1, id: KinkyDungeonGetItemID()});
						} else {
							if (!KinkyDungeonInventoryGetLoose(Rname).quantity) KinkyDungeonInventoryGetLoose(Rname).quantity = 0;
							KinkyDungeonInventoryGetLoose(Rname).quantity += 1;
						}
					} else if (KinkyDungeonFindBasic(item)) {
						KDAddBasic(KinkyDungeonFindBasic(item));
					} else if (KDConsumable({name: item})) {
						KinkyDungeonChangeConsumable(KDConsumable({name: item}), 1);
					} else if (KDWeapon({name: item})) {
						if (!KinkyDungeonInventoryGetWeapon(item)) {
							KinkyDungeonInventoryAddWeapon(item);
						} else {

						}
					}*/
				} else {
					KDGameData.CurrentDialogMsg = name + "_NoMoney";
				}

				if (buy) {
					KDAddGagXP("Shop", player);
					KinkyDungeonAddGold(-KDGameData.CurrentDialogMsgValue["ItemCost"+i]);
					let enemy = KinkyDungeonFindID(KDGameData.CurrentDialogMsgID);
					if (enemy && enemy.Enemy.name == KDGameData.CurrentDialogMsgSpeaker) {
						KDPleaseSpeaker(0.05 * (KDGameData.CurrentDialogMsgValue["ItemCost"+i]/100));
						let faction = KDGetFactionOriginal(enemy);
						if (!KinkyDungeonHiddenFactions.has(faction)) {
							KinkyDungeonChangeFactionRep(faction, Math.max(0.0001, KDGameData.CurrentDialogMsgValue["ItemCost"+i] * 0.00025));
						}
					}
					for (let i = 0; i < items.length; i++) {
						let item = items[i];
						KDGameData.CurrentDialogMsgData["AMNT"+i] = "" + (
							KinkyDungeonInventoryGetSafe(item) ?
							(KinkyDungeonInventoryGetSafe(item).quantity || 1) : 0);
					}
				}
				return false;
			},
			leadsToStage: "", dontTouchText: true,
		};
	}
	KDShops[name] = {name: name, tags: requireTags, singletag: requireSingleTag, chance: chance, items: items, itemsdrop: itemsdrop || items};
	return shop;
}

/*

					"Leave": {playertext: "Leave", exitDialogue: true}
				clickFunction: (_gagged, _player) => {KinkyDungeonStartChase(undefined, "Refusal");},

clickFunction: (_gagged, _player) => {
	KinkyDungeonChangeRep("Ghost", 3);
},*/

/**
 * Yoinks a nearby enemy and brings them next to x
 *
 * @param x
 * @param y
 * @param radius
 * @param [unaware]
 */
function DialogueBringNearbyEnemy(x: number, y: number, radius: number, unaware?: boolean, criteria?: (enemy) => boolean, noDefaultCriteria?: boolean): entity {
	let nearby = KDNearbyEnemies(x, y, radius);
	for (let e of nearby) {
		if ((!criteria || criteria(e))
			&& (noDefaultCriteria || (
				!KDHelpless(e)
				&& KinkyDungeonAggressive(e)))
			&& !KDIsImmobile(e) && !e.Enemy.tags.temporary
			&& (!KDAIType[KDGetAI(e)]?.ambush || e.ambushtrigger)
			&& (!unaware || !e.aware)) {
			let point = KinkyDungeonNoEnemy(x, y, true) ? {x:x, y:y} : KinkyDungeonGetNearbyPoint(x, y, true);
			if (point) {
				KinkyDungeonSendTextMessage(10, TextGet("KinkyDungeonDiscovered"), KDBaseRed, 1);
				KDMoveEntity(e, point.x, point.y, true);
				return e;
			}
		}
	}
	return null;
}

/**
 * Yoinks a nearby enemy and brings them next to x
 *
 * @param x
 * @param y
 * @param enemy
 */
function DialogueBringSpecific(x: number, y: number, enemy: entity): entity {
	if (enemy) {
		let point = KinkyDungeonNoEnemy(x, y, true) ? {x:x, y:y} : KinkyDungeonGetNearbyPoint(x, y, true);
		if (point) {
			KDMoveEntity(enemy, point.x, point.y, true);
			enemy.path = undefined;
			enemy.gx = x;
			enemy.gy = y;
			KDUpdateMoveToEntity(enemy);
			return enemy;
		}
	}
	return null;
}

/**
 * Returns if you are submissive enough to be played with by this enemy
 * @param enemy
 */
function KDIsSubmissiveEnough(_enemy?: entity): boolean {
	let diff = KDPersonalitySpread(20, -20, -51, _enemy);
	if (KinkyDungeonGoddessRep.Ghost >= diff) return true;
	return false;
}


/**
 * @param enemy
 * @param [allowFaction] Optionally apply faction rep modifier
 * @param [allowSub] Optionally apply sub modifier
 * @param [allowPerk] Optionally apply perk modifiers
 * @param [allowOnlyPosNegFaction]
 */
function KDGetModifiedOpinion(enemy: entity, allowFaction: boolean = true, allowSub: boolean = true, allowPerk: boolean = false, allowOnlyPosNegFaction: number = 0): number {
	if (!enemy) return 0;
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
}

/**
 * @param Amount
 */
function KDAddOffer(Amount: number) {
	if (!KDGameData.OfferCount) KDGameData.OfferCount = 0;
	KDGameData.OfferCount += Amount;
}

function KDGetOfferLevelMod(): number {
	return Math.round(0.25 * (KDGameData.OfferCount || 0));
}

/**
 * @param player
 */
function KDRunChefChance(player: entity, force: boolean = false) {
	if (!KinkyDungeonFlags.get("SpawnedChef")) {
		let x = player.x;
		let y = player.y;
		if ((force || KDRandom() < KDDialogueParams.ChefChance) && KinkyDungeonGagTotal() == 0) {
			let point = KinkyDungeonGetNearbyPoint(x, y, true);
			if (point) {
				KinkyDungeonSetFlag("SpawnedChef", -1, 1);
				let e = DialogueCreateEnemy(point.x, point.y, "Chef");
				if (e) {

					KinkyDungeonSendTextMessage(10, TextGet("KDSpawnChef"), KDBaseRed, 1);
					e.aware = true;
					e.faction = "Ambush";
					KDRunCreationScript(e, KDGetCurrentLocation());
				}
			}
		}
	}
}

/**
 * @param item
 * @param [nomult]
 */
function KDItemSubThreshold(item: string, nomult?: boolean): number {
	let mult = 1.0;
	if (!nomult) {
		if (KinkyDungeonStatsChoice.get("Oppression")) mult = 0.25;
		else if (KinkyDungeonStatsChoice.get("Dominant")) mult = 5;
	}
	if (item == "RedKey") return mult*0.4;
	if (item == "Pick") return mult*0.75;
	if (item == "BlueKey") return mult*0.1;
	if (KinkyDungeonFindConsumable(item)?.sub) return Math.max(0, 1 - mult*KinkyDungeonFindConsumable(item).rarity * KinkyDungeonFindConsumable(item).sub);
	if (KinkyDungeonFindWeapon(item)?.cutBonus) return Math.max(0, 1 - mult*KinkyDungeonFindWeapon(item)?.cutBonus*3);
}

function KDGetShopCost(enemy: entity, sell: boolean): number {
	let shopCost = KDEnemyHasFlag(enemy, "Shop") ? (sell ? 0.5 : 0.5) : 1.5 + (0.1 * MiniGameKinkyDungeonLevel);
	shopCost *= KinkyDungeonMultiplicativeStat(0.02*(KDGetModifiedOpinion(enemy) + (KDEnemyHasFlag(enemy, "Shop") ? 30 : 0)));
	shopCost += 1;
	return shopCost;
}

function KDAggroMapFaction() {
	if (KDMapData.JailFaction && KDMapData.JailFaction[0])
		KinkyDungeonAggroFaction(KDMapData.JailFaction[0]);
}


function DialogueAddCursedEnchantedHexed(
	restraint: restraint,
	enemy?: entity,
	Curse?: string,
	HexList?: string,
	EnchantList?: string,
	hexlevelmin: number = 0,
	hexlevelmax: number = 10,
	enchantlevelmin: number = 0,
	enchantlevelmax: number = 10,
	returnOnly: boolean = false,
	inventory: boolean = false,
	Lock?: string,
): item {

	let seed = (Math.random() * 4274967296).toString();
	let unlockcurse = null;
	let hexVariant = "";
	let enchantVariant = "";
	let enchant_extra = [];
	let hex_extra = [];
	let enchants = 1;
	let curses = 1;
	if (HexList) {
		while (curses > 0) {
			let curs = KDGetByWeight(KinkyDungeonGetHexByListWeighted(HexList, restraint.name,
				false, hexlevelmin, hexlevelmax, [hexVariant, ...hex_extra]));
			if (!hexVariant) {
				hexVariant = curs;
			} else {
				hex_extra.push(curs);
			}
			curses -= 1;
		}
	}
	if (EnchantList) {
		while (enchants > 0) {
			let ench = KDGetByWeight(
				KinkyDungeonGetEnchantmentsByListWeighted(EnchantList, ModifierEnum.restraint,
					restraint.name, false, enchantlevelmin, enchantlevelmax,
					[enchantVariant, ...enchant_extra])
			);
			if (!enchantVariant) {
				enchantVariant = ench;
			} else {
				enchant_extra.push(ench);
			}
			enchants -= 1;
		}
	}
	if (Curse) {
		unlockcurse = Curse;
	}
	if (hexVariant || enchantVariant) {
		let events: KinkyDungeonEvent[] = JSON.parse(JSON.stringify(KDRestraint({name: restraint.name}).events || []));
		let variant: KDRestraintVariant = {
			template: restraint.name,
			events: events,
		};
		if (!!(unlockcurse ? undefined : Lock)) variant.lock = Lock;
		if (hexVariant) {
			events.push(...KDEventHexModular[hexVariant].events({variant: variant, seed: seed}));
		}
		for (let c of hex_extra) {
			events.push(...KDEventHexModular[c].events({variant: variant, seed: seed}));
		}
		if (enchantVariant) {
			events.push(...KDEventEnchantmentModular[enchantVariant].types[KDModifierEnum.restraint].events(
				restraint.name, undefined, hexVariant, enchantVariant, enchant_extra, {variant: variant, seed: seed}));
		}
		for (let e of enchant_extra) {
			events.push(...KDEventEnchantmentModular[e].types[KDModifierEnum.restraint].events(
				restraint.name, undefined, hexVariant, enchantVariant, enchant_extra, {variant: variant, seed: seed}));
		}

		if (returnOnly) {
			return KDReturnInventoryVariant(variant, KDEventEnchantmentModular[enchantVariant]?.prefix, unlockcurse, undefined, undefined, KDEventEnchantmentModular[enchantVariant]?.suffix,
				(enemy ? KDGetFaction(enemy) : undefined) || (unlockcurse ? "Curse" : undefined),
				undefined, 1, {seed: seed});
		} else {
			if (inventory) {
				KDGiveInventoryVariant(variant, KDEventEnchantmentModular[enchantVariant]?.prefix, unlockcurse, undefined, undefined, KDEventEnchantmentModular[enchantVariant]?.suffix,
					(enemy ? KDGetFaction(enemy) : undefined) || (unlockcurse ? "Curse" : undefined),
					undefined, 1, undefined, {seed: seed});

			} else {
				KDEquipInventoryVariant(variant, KDEventEnchantmentModular[enchantVariant]?.prefix, 0, true, unlockcurse ? undefined : Lock, true, false,
					(enemy ? KDGetFaction(enemy) : undefined) || (unlockcurse ? "Curse" : undefined), 
					true, unlockcurse, enemy, false, 
					undefined, undefined, KDEventEnchantmentModular[enchantVariant]?.suffix, 
					undefined, undefined,
					{seed: seed});

			}
		}

	}
	return null;
}

/** Returns 10% of current binding or 10, whichever is more, but not including protected bondage */
function KDGetPlayerUntieBindAmt(enemy: entity): number {
	let baseAmnt = Math.max(10, (enemy.boundLevel || 0) * 0.1);
	if (!enemy.boundLevel || baseAmnt > enemy.boundLevel) baseAmnt = enemy.boundLevel;
	let minimumBondage = KDGetExpectedBondageAmountTotal(enemy.id, enemy, false, true);
	if (enemy.specialBoundLevel)
		for (let sbt of Object.entries(enemy.specialBoundLevel)) {
			if (KDSpecialBondage[sbt[0]]?.helpImmune) {
				minimumBondage += sbt[1];
			}
	}
	baseAmnt -= minimumBondage;
	return Math.max(baseAmnt, 0);
}

function KDUntieEnemy(enemy: entity, amount: number, includeConjured: boolean = false, includeUnlocked: boolean = false) {
	let expected = KDGetExpectedBondageAmount(enemy.id, enemy, includeConjured, includeUnlocked);
	let entries = Object.entries(enemy.specialBoundLevel || {}).sort((entry, entry2) => {
		return (KDSpecialBondage[entry[0]]?.priority || 0) - (KDSpecialBondage[entry2[0]]?.priority || 0)
	});
	for (let i = 0; i < entries.length && amount > 0; i++) {
		let entry = entries[i];
		let amtOld = entry[1];
		entry[1] -= amount;
		if (expected[entry[0]] && entry[1] < expected[entry[0]]) {
			entry[1] = expected[entry[0]];
		}
		if (entry[1] < 0) entry[1] = 0;
		let amtNew = entry[1];
		let amntRemoved = amtOld - amtNew;
		if (!enemy.specialBoundLevel) enemy.specialBoundLevel = {};
		if (entry[1] > 0) enemy.specialBoundLevel[entry[0]] = entry[1];
		else delete enemy.specialBoundLevel[entry[0]];
		amount -= amntRemoved;
		if (!enemy.boundLevel) enemy.boundLevel = 0;
		enemy.boundLevel -= amntRemoved;
	}
	if (amount > 0 && enemy.boundLevel > 0) {
		enemy.boundLevel -= amount;
	}
	if (enemy.boundLevel < 0) {
		enemy.boundLevel = 0;
	}
}


function KDAggroViaDialogue(enemy: entity, unaware: boolean, aggroothers: boolean) {
	KinkyDungeonSetFlag("PlayerCombat", 8);
	if (unaware) {
		// sneak attack
		if (!enemy.Enemy.allied) {
			KDMakeHostile(enemy);
			enemy.stun = Math.max(enemy.stun || 0, 1);
			enemy.vulnerable = Math.max(enemy.vulnerable || 0, 1);
		} else {
			enemy.hp = 0;
		}
	} else {
		if (aggroothers) {
			// attack
			if (!enemy.Enemy.allied) {
				let faction = KDGetFactionOriginal(enemy);
				if (faction == "Player") {
					enemy.faction = "Enemy"; // They become an enemy
					enemy.factionorig = "Player";
				} else if (!KinkyDungeonHiddenFactions.has(faction) && !enemy.Enemy.tags?.scenery) {
					KinkyDungeonChangeRep("Ghost", -5);
					KinkyDungeonChangeFactionRep(faction, -0.06);
				}
				KDMakeHostile(enemy);
			} else {
				enemy.hp = 0;
			}
		} else {
			// retaliate
			if (!enemy.Enemy.allied) {
				KDMakeHostile(enemy, undefined, true);
				let faction = KDGetFactionOriginal(enemy);
				if (faction == "Player") {
					// eee
				} else
				if (!KinkyDungeonHiddenFactions.has(faction)) {
					KinkyDungeonChangeRep("Ghost", -5);
				}
			} else {
				enemy.hp = 0;
			}
		}

	}

}

function KDIsGenderAmbiguous(player: entity) {
	return false;
}
function KDIsMaster(player: entity) {
	return false;
}

/**
 * Replaces mistress with miss, master, etc
 * @param player 
 * @param lowercase 
 * @returns 
 */
function KDGetHonorificGeneric(player: entity, lowercase?: boolean) {if (KinkyDungeonPlayerTags.get("Drone") || player?.Enemy?.tags?.robot || player?.Enemy?.tags?.cyborg) return TextGet("KDHonorificUnit"+ (lowercase ? "_LC" : ""));
	
	return TextGet((KDIsGenderAmbiguous(player) ? "KDHonorificMixx" : (KDIsMaster(player) ? "KDHonorificMiss" : "KDHonorificMiss")) + (lowercase ? "_LC" : ""));
}

/**
 * Replaces mistress with miss, master, etc
 * @param player 
 * @param lowercase 
 * @returns 
 */
function KDGetHonorific(player: entity, lowercase?: boolean) {if (KinkyDungeonPlayerTags.get("Drone") || player?.Enemy?.tags?.robot || player?.Enemy?.tags?.cyborg) return TextGet("KDHonorificUnit"+ (lowercase ? "_LC" : ""));
	if (player?.player && (KinkyDungeonStatsChoice.get("Dominant"))) return TextGet((KDIsGenderAmbiguous(player) ? "KDHonorificMixx" : (KDIsMaster(player) ? "KDHonorificMiss" : "KDHonorificMiss")) + (lowercase ? "_LC" : ""));
	return TextGet((KDIsGenderAmbiguous(player) ? "KDHonorificMixx" : (KDIsMaster(player) ? "KDHonorificMiss" : "KDHonorificMiss")) + (lowercase ? "_LC" : ""));
}
/**
 * Replaces mistress with miss, master, etc
 * @param player 
 * @param lowercase 
 * @returns 
 */
function KDGetHonorificIntimate(player: entity, lowercase?: boolean) {if (KinkyDungeonPlayerTags.get("Drone") || player?.Enemy?.tags?.robot || player?.Enemy?.tags?.cyborg) return TextGet("KDHonorificUnitNode"+ (lowercase ? "_LC" : ""));
	if (player?.player && (KinkyDungeonStatsChoice.get("Dominant"))) return TextGet(TextGet((KDIsMaster(player) ? "KDHonorificMaster" : (KDIsGenderAmbiguous(player) ? "KDHonorificMixtress" : "KDHonorificMistress")))+ (lowercase ? "_LC" : ""));
	return TextGet((KDIsMaster(player) ? "KDHonorificMaster" : (KDIsGenderAmbiguous(player) ? "KDHonorificMixtress" : "KDHonorificMistress")) + (lowercase ? "_LC" : ""));
}
/**
 * replaces things like "good girl" and such with "good enby" or similar
 * @param player 
 * @param lowercase 
 * @returns 
 */
function KDGetSubTitle(player: entity, lowercase?: boolean) {
	if (player?.player && KDIsArtificial(player)) return TextGet((
		KinkyDungeonFlags.get("DollSleep") ? "KDSubTitleDoll" : "KDSubTitleUnit") + (lowercase ? "_LC" : ""));
	if (player?.player && KinkyDungeonStatsChoice.get("NovicePet")) return TextGet("KDSubTitlePet" + (lowercase ? "_LC" : ""));
	return TextGet("KDSubTitleGirl"+ (lowercase ? "_LC" : ""));
}

/**
 * For when you're not being a good X and the enemy just wants to call you something
 * @param player 
 * @param lowercase 
 * @returns 
 */
function KDGetDiminutive(player: entity, lowercase?: boolean) {
	if (player?.player && KDIsArtificial(player)) return TextGet((
		KinkyDungeonFlags.get("DollSleep") ? "KDSubTitleDoll" : "KDSubTitleUnit")+ (lowercase ? "_LC" : ""));
	if (player?.player && KinkyDungeonStatsChoice.get("NovicePet")) return TextGet("KDSubTitlePet"+ (lowercase ? "_LC" : ""));
	return TextGet("KDSubTitleGirl"+ (lowercase ? "_LC" : ""));
}
//function KDGetSubTitle(player: entity) {return TextGet("");}


function KDGetPronoun(player: entity, type: string = "", lowercase: boolean = false, override?: string) {
	let data: KDPronounData = {
		player: player,
		type: type,
		pronoun: "",
		priority: 0,
		lowercase: lowercase,
	}
	if (player?.player) {
		data.pronoun = KDGetPronounText(KDGetPronounKey(player, override), data.type, data.lowercase);
		KinkyDungeonSendEvent("playerpronoun", data);
		return data.pronoun;;
	}
	if (!player) return TextGet("KDPro_She" + data.type + (data.lowercase ? "LC" : ""));
	data.pronoun = KDGetPronounText(KDGetPronounKey(player, override), data.type, data.lowercase);
	KinkyDungeonSendEvent("npcpronoun", data);
	return data.pronoun;
}

function KDPronounIsPlural(player: entity, override?: string): boolean {
	let pro = KDGetPronoun(player, "", true, override);
	let key = KDGetPronounKey(player, override);
	let custom = KDGetCustomPronounData(key);
	if (custom && pro == KDGetCustomPronounForm(key, "", true)) {
		return !!custom.plural;
	}
	return pro == TextGet("KDPro_TheyLC") || pro == TextGet("KDPro_YouLC");
}
function KDGetPronounThey(player: entity, override?: string) {
	return KDGetPronoun(player, "", undefined, override);
}
function KDGetPronounThem(player: entity, override?: string) {
	return KDGetPronoun(player, "Obj", undefined, override);
}
function KDGetPronounTheir(player: entity, override?: string) {
	return KDGetPronoun(player, "Pos", undefined, override);
}
function KDGetPronounTheyve(player: entity, override?: string) {
	return KDGetPronoun(player, "Have", undefined, override);
}
function KDGetPronounTheyre(player: entity, override?: string) {
	return KDGetPronoun(player, "Is", undefined, override);
}

function KDGetPronounthey(player: entity, override?: string) {
	return KDGetPronoun(player, "", true, override);
}
function KDGetPronounthem(player: entity, override?: string) {
	return KDGetPronoun(player, "Obj", true, override);
}
function KDGetPronountheir(player: entity, override?: string) {
	return KDGetPronoun(player, "Pos", true, override);
}
function KDGetPronounThemself(player: entity, override?: string) {
	return KDGetPronoun(player, "Self", undefined, override);
}
function KDGetPronounthemself(player: entity, override?: string) {
	return KDGetPronoun(player, "Self", true, override);
}
function KDGetPronounTheirs(player: entity, override?: string) {
	return KDGetPronoun(player, "Poss", undefined, override);
}
function KDGetPronountheirs(player: entity, override?: string) {
	return KDGetPronoun(player, "Poss", true, override);
}

function KDGetPronountheyve(player: entity, override?: string) {
	return KDGetPronoun(player, "Have", true, override);
}
function KDGetPronountheyre(player: entity, override?: string) {
	return KDGetPronoun(player, "Is", true, override);
}


// In english it's awkward to say "they returns" or "they pulls" so the s gets removed depending on pronoun
function KDGetTheyThem_s(player: entity, override?: string) {
	if (KDPronounIsPlural(player, override)) {
		return "";
	} else return TextGet("KDTheyThem_s")
}
// In english it's awkward to say "they inches" so the es gets removed depending on pronoun
function KDGetTheyThem_es(player: entity, override?: string) {
	if (KDPronounIsPlural(player, override)) {
		return "";
	} else return TextGet("KDTheyThem_es")
}
// In english it's awkward to say "they has" so it gets changed to "they have"
function KDGetTheyThem_has(player: entity, override?: string) {
	if (KDPronounIsPlural(player, override)) {
		return TextGet("KDTheyThem_have");
	} else return TextGet("KDTheyThem_has")
}
// In english it's awkward to say "they is" so it gets changed to "they are"
function KDGetTheyThem_is(player: entity, override?: string) {
	if (KDPronounIsPlural(player, override)) {
		return TextGet("KDTheyThem_are");
	} else return TextGet("KDTheyThem_is")
}
/** 
 * "true" if pronoun is plural (They use),
 * "false" otherwise, singular or a name (she uses/Ada uses) */
function KDGetPluralParam(player: entity, override?: string): string {
	return KDPronounIsPlural(player, override) ? "true" : "false";
}
/**
 * The player's name when ${You} is used and the toggle is set to use third person
 * ${You} becomes e.g. "Ada", "Ada's", "Ada is"
 * @param type - "", "Obj", "Pos", "Poss", "Is", "Have", same as the pronoun types
 */
function KDGetPlayerNameForm(player: entity, type: string = ""): string {
	let data: KDPronounData = {
		player: player,
		type: type,
		pronoun: "",
		priority: 0,
		lowercase: false,
		name: KDEnemyName(player),
	};
	data.pronoun = TextGet("KDProName" + type, {Name: data.name});
	KinkyDungeonSendEvent("playername", data);
	return data.pronoun;
}
/**
 * Ypl is for verb agreement, used like this in a text string [Ypl:use/uses]
 */
function KDGetThirdPersonDialogueParams(player: entity): Record<string, string> {
	let thirdPerson = player == KDPlayer() && KDToggles.PlayerThirdPerson;
	let override = (player == KDPlayer() && !KDToggles.PlayerThirdPerson) ? "You" : undefined;
	let params: Record<string, string> = {
		Yourself: KDGetPronounThemself(player, override),
		yourself: KDGetPronounthemself(player, override),
		Yours: KDGetPronounTheirs(player, override),
		yours: KDGetPronountheirs(player, override),
		YTheirs: KDGetPronounTheirs(player, override),
		Ytheirs: KDGetPronountheirs(player, override),
		YThey: KDGetPronounThey(player, override),
		YThem: KDGetPronounThem(player, override),
		YTheir: KDGetPronounTheir(player, override),
		YTheyre: KDGetPronounTheyre(player, override),
		YTheyve: KDGetPronounTheyve(player, override),
		Ythey: KDGetPronounthey(player, override),
		Ythem: KDGetPronounthem(player, override),
		Ytheir: KDGetPronountheir(player, override),
		Ytheyre: KDGetPronountheyre(player, override),
		Ytheyve: KDGetPronountheyve(player, override),
		YTpl: KDGetPluralParam(player, override),
		You: KDGetPronounThey(player, override),
		YouObj: KDGetPronounThem(player, override),
		Your: KDGetPronounTheir(player, override),
		Youre: KDGetPronounTheyre(player, override),
		Youve: KDGetPronounTheyve(player, override),
		you: KDGetPronounthey(player, override),
		youObj: KDGetPronounthem(player, override),
		your: KDGetPronountheir(player, override),
		youre: KDGetPronountheyre(player, override),
		youve: KDGetPronountheyve(player, override),
		Ypl: KDGetPluralParam(player, override),
	};
	if (thirdPerson) {
		params.You = params.you = KDGetPlayerNameForm(player, "");
		params.YouObj = params.youObj = KDGetPlayerNameForm(player, "Obj");
		params.Your = params.your = KDGetPlayerNameForm(player, "Pos");
		params.Yours = params.yours = KDGetPlayerNameForm(player, "Poss");
		params.Youre = params.youre = KDGetPlayerNameForm(player, "Is");
		params.Youve = params.youve = KDGetPlayerNameForm(player, "Have");
		params.Ypl = "false";
	}
	return params;
}

function KDGetGenericDialogueParams(player: entity, enemy?: entity, extraparams?: Record<string, string>, UseYouWhenReferenced: boolean = KDUSEYOUWHENREFERENCED): Record<string, string> {
	let params: Record<string, string> = {
		PName: KDEnemyName(player),
		EName: KDEnemyName(enemy),

		...KDGetThirdPersonDialogueParams(player),

		PHonorinti: KDGetHonorificIntimate(player),
		PHonor: KDGetHonorific(player),
		PSub: KDGetSubTitle(player),
		PDim: KDGetDiminutive(player),
		PGen: KDGetHonorificGeneric(player),
		Phonorinti: KDGetHonorificIntimate(player, true),
		Phonor: KDGetHonorific(player, true),
		Psub: KDGetSubTitle(player, true),
		Pdim: KDGetDiminutive(player, true),
		PTheir: KDGetPronounTheir(player),
		PThem: KDGetPronounThem(player),
		PThey: KDGetPronounThey(player),
		PTheyre: KDGetPronounTheyre(player),
		PTheyve: KDGetPronounTheyve(player),
		Ptheir: KDGetPronountheir(player),
		Pthem: KDGetPronounthem(player),
		Pthey: KDGetPronounthey(player),
		PTheirs: KDGetPronounTheirs(player),
		Ptheirs: KDGetPronountheirs(player),
		Ptheyre: KDGetPronountheyre(player),
		Ptheyve: KDGetPronountheyve(player),
		Pis: KDGetTheyThem_is(player),
		Phas: KDGetTheyThem_has(player),
		Pes: KDGetTheyThem_es(player),
		Ps: KDGetTheyThem_s(player),
		Ppl: KDGetPluralParam(player),

		
		
	};

	let enemystuff = enemy ? {
		EHonorinti: KDGetHonorificIntimate(enemy),
		EHonor: (KDGameData.MistressID == enemy?.id) ? KDGetHonorificIntimate(enemy) : KDGetHonorific(enemy),
		EHonorconditional: KDIsSubbier(player, enemy)
			? ((KDGameData.MistressID == enemy?.id) ? KDGetHonorificIntimate(enemy) : KDGetHonorific(enemy))
			: "",
		ESub: KDGetSubTitle(enemy),
		EDim: KDGetDiminutive(enemy),
		EGen: KDGetHonorificGeneric(enemy),
		Ehonorinti: KDGetHonorificIntimate(enemy, true),
		Ehonor: KDGetHonorific(enemy, true),
		Esub: KDGetSubTitle(enemy, true),
		Edim: KDGetDiminutive(enemy, true),
		ETheir: KDGetPronounTheir(enemy),
		EThem: KDGetPronounThem(enemy),
		EThey: KDGetPronounThey(enemy),
		ETheyre: KDGetPronounTheyre(enemy),
		ETheyve: KDGetPronounTheyve(enemy),
		Etheir: KDGetPronountheir(enemy),
		Ethem: KDGetPronounthem(enemy),
		Ethey: KDGetPronounthey(enemy),
		Etheyre: KDGetPronountheyre(enemy),
		Etheyve: KDGetPronountheyve(enemy),
		ETheirs: KDGetPronounTheirs(enemy),
		Etheirs: KDGetPronountheirs(enemy),
		Es: KDGetTheyThem_s(enemy),
		Ees: KDGetTheyThem_es(enemy),
		Ehas: KDGetTheyThem_has(enemy),
		Eis: KDGetTheyThem_is(enemy),
		Epl: KDGetPluralParam(enemy),
	} : null;
	if (enemystuff) {
		// if enemy is the player we use You instead
		if (enemy?.id == KDPlayer()?.id && UseYouWhenReferenced && !KDToggles.PlayerThirdPerson) {
			enemystuff.EThey = params.You;
			enemystuff.Ethey = params.you;
			enemystuff.ETheyre = params.Youre;
			enemystuff.Etheyre = params.youre;
			enemystuff.ETheyve = params.Youve;
			enemystuff.Etheyve = params.youve;
			enemystuff.ETheir = params.Your;
			enemystuff.Etheir = params.your;
			enemystuff.ETheirs = params.Yours;
			enemystuff.Etheirs = params.yours;
			enemystuff.EThem = params.YouObj;
			enemystuff.Ethem = params.youObj;
			enemystuff.Eis = KDGetTheyThem_is(enemy, "You");
			enemystuff.Ehas = KDGetTheyThem_has(enemy, "You");
			enemystuff.Ees = KDGetTheyThem_es(enemy, "You");
			enemystuff.Es = KDGetTheyThem_s(enemy, "You");
			enemystuff.Epl = params.Ypl;
		}

		Object.assign(params, enemystuff);
	}

	if (extraparams)
		Object.assign(params, extraparams);
	return params;
}

function KDCanRemovePartyMember(player: entity, id: number) {
	let data = {
		player: player,
		id: id,
		allowed: true,
		reason: "",
	}

	KinkyDungeonSendEvent("canKickParty", data);
	if (data.allowed) {
		if (KinkyDungeonFlags.get("Spiritbound") && id && id == KDGetSpiritBondID_General(player)) {
			data.allowed = false;
			data.reason = "Spiritbond";
		}
	}

	return data.allowed;

}

/** Is the player subbier */
function KDIsSubbier(player: entity, enemy: entity) {
	if (player?.id == enemy?.id) return false; // Philisophical question of our time: Can you be subbier than yourself
	if (!enemy || KinkyDungeonGoddessRep.Ghost < -25 || KDCanDom(enemy)) {
		return false;
	}
	return KinkyDungeonGoddessRep.Ghost > -25 && !KDCanDom(enemy, false, -0.3); // If player cant dominate them with that bonus, then...
}


function KDHasShopBuy(enemy: entity) {
	return enemy.items?.length > 0 && !enemy.Enemy.nonHumanoid && !!enemy.Enemy.bound;
}
function KDHasShopSell(enemy: entity) {
	return KDEnemyHasFlag(enemy, "Shop");
}

/** When enemies refer to player in third person for ex */
let KDUSEYOUWHENREFERENCED = false;