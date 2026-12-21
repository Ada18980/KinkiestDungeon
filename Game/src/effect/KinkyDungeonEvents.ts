"use strict";


let KinkyDungeonAttackTwiceFlag = false;
let KinkyDungeonSlimeParts = [
	{ group: "ItemHead", restraint: "Head", noUnmasked: true },
	{ group: "ItemMouth", restraint: "Mouth" },
	{ group: "ItemArms", restraint: "Arms" },
	{ group: "ItemHands", restraint: "Hands" },
	{ group: "ItemLegs", restraint: "Legs" },
	{ group: "ItemFeet", restraint: "Feet" },
	{ group: "ItemBoots", restraint: "Boots" },
];
let KDAlertCD = 5;
let KDHeelPowerGrowthExponent = 0.5;//sqrt
let KDCorsetTrainingMult = 0.001;
let KDGagTrainingMult = 0.05;
let KDSensesTrainingMult = 0.5;

let KDEventDataReset = {

};

let KDSoundDescBase: SoundDescData[] = [];
let KDShockwaveDataBase: ShockwaveData[] = [];

let KDEventDataBase = {
	SlimeLevel: 0,
	SlimeLevelStart: 0,
	CurseHintTick: false,
	ActivationsThisTurn: 0,
	sounddesc: KDSoundDescBase,
	shockwaves: KDShockwaveDataBase,
};

interface SoundDescData {
	x: number,
	y: number,
	desc: string,
	shockwave: ShockwaveData,
	lastShockwave: number,
	shockwavePeriod: number,
}

interface ShockwaveData {
	x: number,
	y: number,
	radius: number,
	sprite: string,
}

let KDSpiritbond_Ratio_SP = 0.25;
let KDSpiritbond_Ratio_MP = 2;
let KDSpiritbond_Ratio_WP = 10;
let KDSpiritbond_Speed = 1; // per turn when not below half
let KDSpiritbond_Speed_Untie = 0.12;
let KDSpiritbond_Speed_UntieFight = 0.05;

let KDEventData = Object.assign({}, KDEventDataBase);

function KDMapHasEvent(map: Record<string, any>, event: string) {
	return map[event] != undefined;
}

function KinkyDungeonSendEvent(Event: string, data: any, forceSpell?: spell, forceWeapon?: item, mapData?: KDMapDataType) {
	KinkyDungeonSendMagicEvent(Event, data, forceSpell);
	KinkyDungeonSendWeaponEvent(Event, data, forceWeapon);
	KinkyDungeonSendInventorySelectedEvent(Event, data);
	KinkyDungeonSendInventoryIconEvent(Event, data);
	KinkyDungeonSendInventoryEvent(Event, data);
	if (data.NPCRestraintEvents)
		KDSendNPCRestraintEvent(Event, data);
	KinkyDungeonSendBulletEvent(Event, data.bullet, data);
	KinkyDungeonSendBuffEvent(Event, data);
	KinkyDungeonSendOutfitEvent(Event, data);
	KinkyDungeonSendEnemyEvent(Event, data, mapData);
	KinkyDungeonHandleGenericEvent(Event, data);
	KinkyDungeonHandleListenerEvent(Event, data);
	KinkyDungeonSendAltEvent(Event, data);
	KinkyDungeonSendFacilityEvent(Event, data);
}
/** Called during initialization */
function KinkyDungeonResetEventVariables() {
	KinkyDungeonHandleGenericEvent("resetEventVar", {});
	KinkyDungeonHandleListenerEvent("resetEventVar", {});
}
/** Called every tick */
function KinkyDungeonResetEventVariablesTick(delta: number) {
	KDEventDataReset = {};
	KinkyDungeonAttackTwiceFlag = false;

	KinkyDungeonHandleGenericEvent("resetEventVarTick", { delta: delta });
}


/**
 * Function mapping
 * to expand, keep (e, item, data) => {...} as a constant API call
 */
let KDEventMapInventoryIcon: Record<string, Record<string, (e: KinkyDungeonEvent, item: item, data: any) => void>> = {
	"icon": {
		"tintIcon": (e, item, data) => {
			if (item == data.item
			) {
				if (!(KinkyDungeonStatsChoice.get("UnidentifiedWear")
					&& KDIsUnidentified(item))) {
					if (e.power > data.power) {
						data.power = e.power;
						if (e.color)
							data.color = e.color;
						if (e.bgcolor)
							data.bgcolor = e.bgcolor;
					}
				} else {
					data.power = 0.5;
					data.color = "#888888";
					data.bgcolor = KDBaseBlack;
				}

			}
		},
	},
};

/**
 * @param Event
 * @param e
 * @param item
 * @param data
 */
function KinkyDungeonHandleInventoryIconEvent(Event: string, e: KinkyDungeonEvent, item: item, data: any) {
	if (Event === e.trigger && KDEventMapInventoryIcon[Event] && KDEventMapInventoryIcon[Event][e.type]) {
		if (KDCheckCondition(e, data))
			KDEventMapInventoryIcon[Event][e.type](e, item, data);
	}
}

/**
 * Function mapping
 * to expand, keep (e, item, data) => {...} as a constant API call
 */
let KDEventMapInventorySelected: Record<string, Record<string, (e: KinkyDungeonEvent, item: item, data: any) => void>> = {
	"inventoryTooltip": {
		"varModifier": (e, item, data) => {
			if (item == data.item) {
				data.extraLines.push(TextGet("KDVariableModifier_" + e.msg)
					.replace("AMNT", `${e.power >= 0 ? "+" : ""}${Math.round(e.power)}`)
					.replace("DMG", TextGet("KinkyDungeonDamageType" + e.damage))
					.replace("TYPE", `${e.kind}`));
				data.extraLineColor.push(KDBookText); // e.color || KDBaseWhite
				let bg = e.bgcolor || KDBaseBlack;
				if (!KDToggles.SpellBook) {
					let col = DrawHexToRGB(bg);
					bg = `rgba(${col.r / 2}, ${col.g / 2}, ${col.b / 2}, 0.5)`;
				}
				data.extraLineColorBG.push(bg);
			}
		},
		"invtooltipworn": (e, item, data) => {
			if (item == data.item && item.type == Restraint) {
				data.extraLines.push(TextGet("KDInvTooltip_" + e.msg));
				data.extraLineColor.push(KDBookText); // e.color || KDBaseWhite
				let bg = e.bgcolor || KDBaseBlack;
				if (!KDToggles.SpellBook) {
					let col = DrawHexToRGB(bg);
					bg = `rgba(${col.r / 2}, ${col.g / 2}, ${col.b / 2}, 0.5)`;
				}
				data.extraLineColorBG.push(bg);
			}
		},
		"conditionModifier": (e, item, data) => {
			if (item == data.item) {
				data.extraLines.push(TextGet("KDModifierCondition_" + e.msg)
					.replace("AMNT", `${e.power >= 0 ? "+" : ""}${Math.round(e.power)}`)
					.replace("DMG", TextGet("KinkyDungeonDamageType" + e.damage))
					.replace("TYPE", `${e.kind}`));
				data.extraLineColor.push(KDBookText); // e.color || KDBaseWhite
				let bg = e.bgcolor || KDBaseBlack;
				if (!KDToggles.SpellBook) {
					let col = DrawHexToRGB(bg);
					bg = `rgba(${col.r / 2}, ${col.g / 2}, ${col.b / 2}, 0.5)`;
				}
				data.extraLineColorBG.push(bg);
			}
		},
		"effectModifier": (e, item, data) => {
			if (item == data.item) {
				data.extraLines.push(TextGet("KDModifierEffect_" + e.msg)
					.replace("AMNT", `${e.power >= 0 ? "+" : ""}${Math.round(e.power)}`)
					.replace("DRTN", `${Math.round(e.duration)}`)
					.replace("DMG", TextGet("KinkyDungeonDamageType" + e.damage))
					.replace("TYPE", `${e.kind}`));
				data.extraLineColor.push(KDBookText); // e.color || KDBaseWhite
				let bg = e.bgcolor || KDBaseBlack;
				if (!KDToggles.SpellBook) {
					let col = DrawHexToRGB(bg);
					bg = `rgba(${col.r / 2}, ${col.g / 2}, ${col.b / 2}, 0.5)`;
				}
				data.extraLineColorBG.push(bg);
			}
		},
	},
};

/**
 * @param Event
 * @param kinkyDungeonEvent
 * @param item
 * @param data
 */
function KinkyDungeonHandleInventorySelectedEvent(Event: string, kinkyDungeonEvent: KinkyDungeonEvent, item: item, data: any) {
	if (Event === kinkyDungeonEvent.trigger && KDEventMapInventorySelected[Event] && KDEventMapInventorySelected[Event][kinkyDungeonEvent.type]) {
		KDEventMapInventorySelected[Event][kinkyDungeonEvent.type](kinkyDungeonEvent, item, data);
	}
}

// Brief explanation of dynamic events: Normally, events need to be declared for every case.
// However sometimes you want multiple events to do something generic without respect to the action.
// In this case, you can mark the event as dynamic.
// Dynamic events only have to be declared under the .dynamic object of the event map

/**
 * Function mapping
 * to expand, keep (e, item, data) => {...} as a constant API call
 */
let KDEventMapInventory: Record<string, Record<string, (e: KinkyDungeonEvent, item: item, data: any, slot?: string) => void>> = {
	"dynamic": {
		"wardenPunish": (_e, item, _data) => {
			let restraintAdd = KinkyDungeonGetRestraint({ tags: ["wardenLink"] }, KDGetEffLevel(), KDCurrIndex(),
				true, "Purple", undefined, undefined, undefined, undefined, undefined, {
				allowedGroups: [KDRestraint(item)?.Group],
			});
			if (restraintAdd) {
				KDPlayerEffectRestrain(undefined, 1, ["wardenLink"], item.faction, false, true, false, false);
			}
		},
		"BuffSelf": (e, item, data) => {
			if (KDCheckPrereq(null, e.prereq, e, data)) {
				let b = {
					id: (e.kind || item.name) + e.buffType,
					type: e.buffType,
					power: e.power,
					tags: e.tags,
					currentCount: e.mult ? -1 : undefined,
					maxCount: e.mult,
					duration: e.time,
				};
				if (e.desc) {
					b['aura'] = e.color || KDBaseWhite;
					b['esc'] = e.desc;

				}
				if (e.buffSprite != undefined) {
					if (e.buffSprite) {
						b['buffSpriteSpecific'] = e.buffSprite;
					}
					b['buffSprite'] = true;
				}
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, b);
			}
		},
	},
	getArmsBound: {
		"WaistToWrist": (e, item, data: ArmsBoundData) => {
			let frp = 8 - e.power;
			if (data.group && data.forceResultPower < frp && (!data.ApplyGhost || !data.hasHelp)) {
				let heightDiff = KDGetGroupHeight(data.C || KinkyDungeonPlayer, data.group)
					- KDGetGroupHeight(data.C || KinkyDungeonPlayer, "ItemTorso");
				let depthDiff = KDGetGroupDepth(data.C || KinkyDungeonPlayer, data.group)
					KDGetGroupDepth(data.C || KinkyDungeonPlayer, "ItemTorso");

				let success = Math.max(Math.abs(heightDiff), Math.abs(depthDiff)) <= e.power;
				if (!success && !data.query) {
					KinkyDungeonSendTextMessage(4, TextGet("KDTugWaistRestraints"), KDBaseRed, 1, false, true);
				}

				if (!success) {
					data.forceResult = true;
					data.forceResultPower = frp;
				}
			}
		},
	},
	getHandsBound: {
		"WaistToWrist": (e, item, data: HandsBoundData) => {
			let frp = 8 - e.power;
			if (data.group && data.forceResultPower < frp && (!data.ApplyGhost || !data.hasHelp)) {
				let heightDiff = KDGetGroupHeight(data.C || KinkyDungeonPlayer, data.group)
					- KDGetGroupHeight(data.C || KinkyDungeonPlayer, "ItemTorso");
				let depthDiff = KDGetGroupDepth(data.C || KinkyDungeonPlayer, data.group)
					KDGetGroupDepth(data.C || KinkyDungeonPlayer, "ItemTorso");

				let success = Math.max(Math.abs(heightDiff), Math.abs(depthDiff)) <= e.power;
				if (!success && !data.query) {
					KinkyDungeonSendTextMessage(4, TextGet("KDTugWaistRestraints"), KDBaseRed, 1, false, true);
				}

				if (!success) {
					data.forceResult = true;
					data.forceResultPower = frp;
				}
			}
		},
		"Yoke": (e, item, data: HandsBoundData) => {
			let frp = 10 + KDRestraint(item)?.power;
			if (data.group && data.forceResultPower < frp && (!data.ApplyGhost || !data.hasHelp)) {

				let height = KDGetGroupHeight(data.C || KinkyDungeonPlayer, data.group);
				let depth = KDGetGroupDepth(data.C || KinkyDungeonPlayer, data.group)

				let success = height < 0 && depth >= -1;
				if (!success && !data.query) {
					KinkyDungeonSendTextMessage(4, TextGet("KDTugYoke"), KDBaseRed, 1, false, true);
				}

				if (!success) {
					data.forceResult = true;
					data.forceResultPower = frp;
				}
			}
		},
		"Fiddle": (e, item, data: HandsBoundData) => {
			let frp = 11 + KDRestraint(item)?.power;
			if (data.group && data.forceResultPower < frp && (!data.ApplyGhost || !data.hasHelp)) {

				let height = KDGetGroupHeight(data.C || KinkyDungeonPlayer, data.group);
				let depth = KDGetGroupDepth(data.C || KinkyDungeonPlayer, data.group)

				let success = height <= 0 && depth >= 0;
				if (!success && !data.query) {
					KinkyDungeonSendTextMessage(4, TextGet("KDTugYoke"), KDBaseRed, 1, false, true);
				}

				if (!success) {
					data.forceResult = true;
					data.forceResultPower = frp;
				}
			}
		},
	},
	"getWeapon": {
		"TreatAsBound": (_e, item, data) => {
			if (data.flags) {
				data.flags.treatAsHandsBound = true;
			}
		},
		"NoTwoHanded": (_e, item, data) => {
			if (data.flags && data.flags.weapon?.clumsy) {
				data.flags.treatAsHandsBound = true;
			}
		},
	},
	"miscast": {
		"EssenceMote": (e, item, data: MiscastEventData) => {
			//if (KinkyDungeonFlags.get("essMote")) return;
			if (data.spell && (!data.spell.manacost || data.spell.noMiscast)) return;
			if (e.chance && KDRandom() > e.chance) return;
			let slots: KDPoint[] = [];
			let x = KDPlayer().x;
			let y = KDPlayer().y;
			for (let X = -Math.ceil(e.dist); X <= Math.ceil(e.dist); X++)
				for (let Y = -Math.ceil(e.dist); Y <= Math.ceil(e.dist); Y++) {
					let dd = KDistEuclidean(X, Y);
					if ((X != 0 || Y != 0) && dd <= e.dist) {
						let loc = (x + X) + "," + (y + Y);
						if (KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(x + X, y + Y))) {
							if (KinkyDungeonEffectTilesGet(loc)) {
								for (let tile of Object.values(KinkyDungeonEffectTilesGet(loc))) {
									if (tile.tags && tile.tags.includes("mote")) {
										continue;
									}
								}
							}
							slots.push({ x: x + X, y: y + Y })
						}
					}
				}

			if (slots.length > 0) {
				let slot = slots[Math.floor(slots.length * KDRandom())];
				KDCreateEffectTile(slot.x, slot.y, {
					name: "DistractionMoteContact"
				}, 0);
				if (!KDEventData.shockwaves) KDEventData.shockwaves = [];
				KDEventData.shockwaves.push({
					x: slot.x,
					y: slot.y,// - .167,
					radius: 1.5,
					sprite: "Particles/PinkGlow.png",
				});
				KinkyDungeonSetFlag("essMote", 1);
				KinkyDungeonSendTextMessage(10, TextGet("KDEssenceNecklaceCreate"), "#e223b3", 2);

				//KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/MagicSlash.ogg");
			}
		},
	},
	"beforeEnemyLoop": {
		AntiMagicEnemyDebuff: (e, _item, data) => {
			if (data.Wornitems.includes(_item.id))
				KDApplyBuffToEntity(data.enemy, KDAntiMagicMiscast);
		}
	},
	"afterShrineBottle": {},
	"afterShrineDrink": {},
	"spellOrb": {},
	"afterFailGoddessQuest": {},
	"curseCount": {
		"add": (e, item, data: KDEventData_CurseCount) => {
			if (!data.activatedOnly || (KDGetCurse(item) && KDCurses[KDGetCurse(item)].activatecurse)) {
				data.count += e.power;
			}
		}
	},
	"beforeCast": {
		"ReduceMiscastVerbal": (e, _item, data) => {
			if (data.spell) {
				let spell: spell = data.spell;
				if (spell.components?.includes("Verbal")) {
					data.flags.miscastChance -= e.power;
				}
			}
		}
	},
	"postApplyNPC": {
		"NoBlockers": (_e, item, data: KDEventData_PostApplyNPC, slot) => {
			if (data.newitem && data.newitem.id != item.id) {
				/*let blockers = KDGetBlockersToAddRestraint(KDRestraint(item), data.player);
				if (blockers.length > 0) {
					let rPower = KinkyDungeonRestraintPower(item);
					if (blockers.some((blocker) => {
						return rPower < KinkyDungeonRestraintPower(blocker);
					})) {
						//KinkyDungeonRemoveRestraintSpecific(item, data.keep, false);
						let items = KDSetNPCRestraint(data.player.id, slot, undefined);
						if (items && data.keep)
							for (let item of items) {
								if (item && KDRestraint(item)?.inventory && !item.conjured) {
									let entity = KDGetGlobalEntity(data.player.id);
									if (entity) {
										if (!entity.items) entity.items = [];
										entity.items.push(KDRestraint(item)?.inventoryAs || item.name);
									}
								}
							}
						
						return;
					}
				}*/
				if (KDRestraint(item).blockRestraintsWithTag) {
					if (KDRestraint(item).blockRestraintsWithTag.some(tag => {
						return KDValidateTagForItem(tag, data.newitem);
					})) {
						//KinkyDungeonRemoveRestraintSpecific(item, data.keep, false);
						let items = KDSetNPCRestraint(data.player.id, slot, undefined);
						if (items && data.keep)
							for (let item of items) {
								if (item && KDRestraint(item)?.inventory && !item.conjured) {
									let entity = KDGetGlobalEntity(data.player.id);
									if (entity) {
										if (!entity.items) entity.items = [];
										entity.items.push(KDRestraint(item)?.inventoryAs || item.name);
									}
								}
							}
						return;
					}
				}
			}
		},
	},
	"postApply": {
		"ControlHarness": (e, item, data: KDEventData_PostApply) => {
			let itemAdded = data.item;
			if (!itemAdded) return;
			if (data.UnLink) return;
			let itemtags = KDRestraint(itemAdded)?.shrine;
			console.log(itemtags);
			// Ignore anything that isnt futuristic
			if (itemtags?.includes("Cyber")) {
				/*KinkyDungeonSendTextMessage(4,
					TextGet("KDControlHarnessTest"),
					KDBaseWhite,
					1,
				);*/

				for (let category of Object.values(KDControlHarnessCategories)) {
					if (category.activateTags.some((tag) => { return itemtags.includes(tag); })) {
						let restMap = new Map();
						for (let tag of category.activateTags) {
							for (let inv of KinkyDungeonGetRestraintsWithShrine(tag, false, true)) {
								if (!restMap.has(inv)) {
									restMap.set(inv, true);
								}
							}
						}
						category.updateFunction(e, item, data, [...restMap.keys()]);
						if (restMap.size == category.activateCount && KDEventData.ActivationsThisTurn < 100) {
							// ACTIVATE
							category.activateFunction(e, item, data, [...restMap.keys()]);
							KDEventData.ActivationsThisTurn = (KDEventData.ActivationsThisTurn || 0) + 1;
						}
					}
				}
			}
		},
		"BubbleCombine": (_e, item, _data: KDEventData_PostApply) => {
			KinkyDungeonUpdateRestraints();
			KDEntityRestraintMetadata.set(KDPlayer().id, KDUpdateRestraintMetadata(KDPlayer().id, 0));
			if ((KinkyDungeonPlayerTags.get("CombineBubble1") || KDRestraint(item)?.shrine?.includes("CombineBubble1"))
				&& (KinkyDungeonPlayerTags.get("CombineBubble2") || KDRestraint(item)?.shrine?.includes("CombineBubble2"))
				&& (KinkyDungeonPlayerTags.get("CombineBubble3") || KDRestraint(item)?.shrine?.includes("CombineBubble3"))) {
				for (let inv of KinkyDungeonAllRestraintDynamic()) {
					let restraint = KDRestraint(inv.item);
					if (restraint) {
						if (restraint.shrine?.includes("CombineBubble1")
							|| restraint.shrine?.includes("CombineBubble2")
							|| restraint.shrine?.includes("CombineBubble3")) {
							KinkyDungeonRemoveRestraintSpecific(inv.item, true, false, true);
						}
					}
				}
				KinkyDungeonAddRestraintIfWeaker(KinkyDungeonGetRestraintByName("Bubble"), 10, true, "", true);
				KinkyDungeonSendTextMessage(7, TextGet("KDBubbleCombine"), "#4477ee", 4);
			}
		},
		"AddSaddleLinks": (e, item, data: KDEventData_PostApply) => {
			if (KinkyDungeonFlags.get("SelfBondage")) return; // this means player is doing it
			KinkyDungeonPlayerTags = KinkyDungeonUpdateRestraints();
			KDEntityRestraintMetadata.set(KDPlayer().id, KDUpdateRestraintMetadata(KDPlayer().id, 0));
			
			if (item?.id == data.item?.id || item == data.item) {
				let restraintAdd = KinkyDungeonGetRestraint({ tags: e.tags }, MiniGameKinkyDungeonLevel + 10, KDCurrIndex(), true, 
					e.lock, false, undefined, undefined, undefined, undefined, {
						requireTags: ["SaddleLinkAnkles"]
					});
				if (restraintAdd) {
					KinkyDungeonAddRestraintIfWeaker(restraintAdd, 0, true, e.lock, data.keep);
					KinkyDungeonSendTextMessage(7, TextGet("KDAddSaddleLink"), "#eee044ff", 4);
				}

				restraintAdd = KinkyDungeonGetRestraint({ tags: e.tags }, MiniGameKinkyDungeonLevel + 10, KDCurrIndex(), true, 
					e.lock, false, undefined, undefined, undefined, undefined, {
						requireTags: ["SaddleLinkThighs"]
					});
				if (restraintAdd) {
					KinkyDungeonAddRestraintIfWeaker(restraintAdd, 0, true, e.lock, data.keep);
					KinkyDungeonSendTextMessage(7, TextGet("KDAddSaddleLink2"), "#eee044ff", 4);
				}
				
			}
		},

		

		"NoYoke": (_e, item, data: KDEventData_PostApply) => {
			if (item != data.item && KinkyDungeonPlayerTags.get("Yoked"))
				KinkyDungeonRemoveRestraintSpecific(item, data.keep, false);
		},
		"NoBlockers": (_e, item, data: KDEventData_PostApply) => {
			if (item != data.item) {
				/*let blockers = KDGetBlockersToAddRestraint(KDRestraint(item), data.player);
				if (blockers.length > 0) {
					let rPower = KinkyDungeonRestraintPower(item);
					if (blockers.some((blocker) => {
						return rPower < KinkyDungeonRestraintPower(blocker);
					})) {
						KinkyDungeonRemoveRestraintSpecific(item, data.keep, false);
						return;
					}
				}*/
				if (KDRestraint(item).blockRestraintsWithTag) {
					if (KDRestraint(item).blockRestraintsWithTag.some(tag => {
						return KDValidateTagForItem(tag, data.item);
					})) {
						KinkyDungeonRemoveRestraintSpecific(item, data.keep, false);
						return;
					}
				}
			}
		},
		"requireNoGags": (_e, item, data: KDEventData_PostApply) => {
			if (item != data.item && KinkyDungeonPlayerTags.get("Gags")) {
				KinkyDungeonRemoveRestraintSpecific(item, data.keep, false);
				KinkyDungeonSendTextMessage(4, TextGet("KDGagNecklaceOff"), KDBaseWhite, 4);
			}
		},
		"EngageCurse": (_e, item, data) => {
			if (item == data.item)
				KinkyDungeonSendEvent("EngageCurse", {});
		},
		"cursePrefix": (_e, item, data) => {
			if (item == data.item) {
				let variant = KinkyDungeonRestraintVariants[item.inventoryVariant || item.name];
				if (variant) {
					if (!variant.suffix)
						variant.suffix = "Cursed";
					else if (!variant.prefix)
						variant.prefix = "Cursed";
				}
			}
		},
	},
	"calcOrgThresh": {
		"CurseSensitivity": (e, _item, data) => {
			if (data.player == KinkyDungeonPlayerEntity) {
				data.threshold *= e.power;
			}
		}
	},
	"afterCalcManaPool": {
		"MultManaPoolRegen": (e, _item, data) => {
			data.manaPoolRegen *= e.power;
		},
	},
	"calcEfficientMana": {
		"ManaCost": (e, _item, data) => {
			data.efficiency += e.power;
		},
	},
	"calcMultMana": {
		"ManaCost": (e, _item, data) => {
			data.cost = Math.max(data.cost * e.power, 0);
		},
	},
	"edge": {
		"CursedDenial": (e, _item, _data) => {
			KinkyDungeonSendTextMessage(5, TextGet("KDCursedDenialDeny" + Math.floor(KDRandom() * e.count)), "#9074ab", 10);
		},
		"IncrementRemovalVar": (e, item, data) => {
			if (data.delta > 0 && KDIsEdged(KinkyDungeonPlayerEntity)) {
				// Increase damage count
				let count = KDItemDataQuery(item, e.kind) || 0;
				count = Math.max(0, count + e.power);
				KDItemDataSet(item, e.kind, count);
				// Evaluate damage count
				if (!e.count || count >= e.count) {
					let inventoryAs = item.inventoryVariant || item.name || (KDRestraint(item).inventoryAs);
					item.curse = undefined;
					if (inventoryAs && KinkyDungeonRestraintVariants[inventoryAs]) {
						KinkyDungeonRestraintVariants[inventoryAs].curse = undefined;
					}
					KinkyDungeonLock(item, "");
					KinkyDungeonSendTextMessage(5, TextGet(e.msg).replace("RESTRAINTNAME", TextGet("Restraint" + item.name)), KDBaseLightGreen, 2);
				} else {
					KinkyDungeonSendTextMessage(5, TextGet(e.msg + "Partial").replace("RESTRAINTNAME", TextGet("Restraint" + item.name)), KDBaseLightGreen, 2);
				}
			}
		},
	},
	"orgasm": {
		"IncrementRemovalVar": (e, item, data) => {
			if (data.delta > 0 && KDIsEdged(KinkyDungeonPlayerEntity)) {
				// Increase damage count
				let count = KDItemDataQuery(item, e.kind) || 0;
				count = Math.max(0, count + e.power);
				KDItemDataSet(item, e.kind, count);
				// Evaluate damage count
				if (!e.count || count >= e.count) {
					let inventoryAs = item.inventoryVariant || item.name || (KDRestraint(item).inventoryAs);
					item.curse = undefined;
					if (inventoryAs && KinkyDungeonRestraintVariants[inventoryAs]) {
						KinkyDungeonRestraintVariants[inventoryAs].curse = undefined;
					}
					KinkyDungeonLock(item, "");
					KinkyDungeonSendTextMessage(5, TextGet(e.msg).replace("RESTRAINTNAME", TextGet("Restraint" + item.name)), KDBaseLightGreen, 2);
				} else {

					KinkyDungeonSendTextMessage(5, TextGet(e.msg + "Partial").replace("RESTRAINTNAME", TextGet("Restraint" + item.name)), KDBaseLightGreen, 2);
				}
			}
		},


		"RobeOfChastity": (e, item, _data) => {
			let player = !(item.onEntity > 0) ? KDPlayer() : KinkyDungeonFindID(item.onEntity);
			if (player) {
				if (player.player && KDRandom() < 0.1)
					KinkyDungeonSendTextMessage(5, TextGet("KDRobeOfChastityFail" + Math.floor(KDRandom() * e.count)),
						KDBaseYellow, 10);
				KDSetIDFlag(player.id, "disableRobeChast", e.time);
			}
		},
		"CursedDenial": (e, _item, _data) => {
			KinkyDungeonSendTextMessage(5, TextGet("KDCursedDenialAllow" + Math.floor(KDRandom() * e.count)), "#9074ab", 10);
		},
		"CursedHeal": (e, item, data) => {
			if (item && KDGetCurse(item) == "CursedDamage" && KDIsEdged(KinkyDungeonPlayerEntity)) {
				let alreadyDone = KDItemDataQuery(item, "cursedDamage") || 0;
				if (alreadyDone > 0) {
					KinkyDungeonSendTextMessage(4, TextGet("KDCursedHeal"), "#9074ab", 2);
					alreadyDone = Math.max(0, alreadyDone - e.power * data.delta);
					KDItemDataSet(item, "cursedDamage", alreadyDone);
					KDItemDataSet(item, "cursedDamageCheckpoint", Math.floor(1 + alreadyDone / 10) * 10);
				}
			}
		},
		"CurseSubmission": (e, item, data) => {
			if (data.player == KinkyDungeonPlayerEntity) {
				if (KDEntityBuffedStat(KDPlayer(), "ResistCharm")) {
						KinkyDungeonSendTextMessage(7, TextGet("KDSubmissionCurseResist"), "#f339a9", 3);
					} else {
						KinkyDungeonChangeRep("Ghost", e.power);
						KinkyDungeonSendTextMessage(3, TextGet("KDSubmissionCurseApply")
							.replace("RESTRAINTNAME", TextGet("Restraint" + item.name))
							, "#ceaaed", 10);
					}
				
			}
		},
		"PunishEvent": (e, item, data) => {
			if (!e.chance || KDRandom() < e.chance) {
				if (e.msg && (e.always || !KDGameData.CurrentVibration)) KinkyDungeonSendTextMessage(1, TextGet(e.msg).replace("[RESTRAINTNAME]", TextGet("Restraint" + item.name)), "#aaaaaa", 1);

				KinkyDungeonSendEvent("punish", Object.assign({
					item: item,
					type: "orgasm",
					kind: e.kind || "low",
				}, data));

				if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
				return true;
			}
			return false;
		},
	},
	"afterCapture": {
		"SacrificeMage": (e, item, data) => {
			if (data.enemy && data.enemy.Enemy?.tags?.mage) {
				let value = Math.max(1, Math.max(1, KDEnemyRank(data.enemy)) * (data.enemy.Enemy.unlockCommandLevel || 1));
				// Increase damage count
				let count = KDItemDataQuery(item, e.kind) || 0;
				count = count + Math.max((value * (e.mult || 1)) || 1, 1);
				KDItemDataSet(item, e.kind, count);
				// Evaluate damage count
				if (!e.count || count >= e.count) {
					let inventoryAs = item.inventoryVariant || item.name || (KDRestraint(item).inventoryAs);
					item.curse = undefined;
					if (inventoryAs && KinkyDungeonRestraintVariants[inventoryAs]) {
						KinkyDungeonRestraintVariants[inventoryAs].curse = undefined;
					}
					KinkyDungeonLock(item, "");
					KinkyDungeonSendTextMessage(5, TextGet("KDRemoveSacrificeMage").replace("RESTRAINTNAME", TextGet("Restraint" + item.name)), KDBaseLightGreen, 2);
				} else {
					KinkyDungeonSendTextMessage(5, TextGet("KDRemoveSacrificeMagePartial").replace("RESTRAINTNAME", TextGet("Restraint" + item.name)), KDBaseLightGreen, 2);
				}
			}
		},
	},
	"capture": {
		"ManaBounty": (e, _item, data) => {
			if (data.attacker && data.attacker.player && data.enemy) {
				KDChangeMana(_item.name, "reward", "capture", 0, false, e.power);
			}
		},

	},
	"calcPlayChance": {
		"CurseAttraction": (e, _item, data) => {
			if (data.enemy) {
				data.playChance += e.power;
				if (!data.enemy.playWithPlayer && data.enemy.playWithPlayerCD > 5) {
					data.enemy.playWithPlayerCD = 5;
				}
			}
		}
	},
	"changeDistraction": {
		"multDistractionPos": (e, _item, data) => {
			if (data.Amount > 0)
				data.Amount *= e.power;
		},
	},
	"changeWill": {
		"multWillPos": (e, _item, data) => {
			if (data.Amount > 0)
				data.Amount *= e.power;
		},
		"multWillPosCurse": (e, item, data) => {
			if (data.Amount > 0) {
				if (KDEntityBuffedStat(KDPlayer(), "ResistCharm")) {
					if (data.Amount > 4)
					KinkyDungeonSendTextMessage(7, TextGet("KDCursedFutileResist")
						.replace("RESTRAINTNAME", TextGet("Restraint" + item.name))
				, "#f339a9", 3);
				} else {
					data.Amount *= e.power;
				}
			}
		},
	},
	"changeStamina": {
		"multStaminaPos": (e, _item, data) => {
			if (data.Cap > 0 && data.regen)
				data.Cap *= e.power;
		},
	},
	"getLights": {
		"ItemLight": (e, _item, data) => {
			if (!e.prereq || KDCheckPrereq(undefined, e.prereq, e, data))
				data.lights.push({
					brightness: e.power, x: KinkyDungeonPlayerEntity.x, y: KinkyDungeonPlayerEntity.y,
					color: string2hex(e.color || KDBaseWhite)
				});
		},
	},
	"drawPMIcons": {
		"Linked": (e, item, data: drawPMIconsData) => {
			if (data.PM.id == item.data?.npc) {
				if (data.BottomLeftPri < 10) {
					data.BottomLeftPri = 10;
					KDDraw(kdstatusboard, kdpixisprites, "PM" + data.PM.id + ",Linked", 
						KinkyDungeonRootDirectory + "UI/Spiritbond.png",
						data.PartyX, data.PartyY + data.PartyDy - 26, undefined, undefined, undefined, {
							zIndex: data.zIndex + 1,
							tint: 0x999999
						}
					);
				}
				
			}
		},
	},
	"onWear": {
		"setSkinColor": (_e, item, data) => {
			if (item == data.item) {
				// Ne
			}
		},
		"SpiritbondCollar": (_e, item, data) => {
			if (item == data.item) {
				let player = KDPlayer();
				let en = KDGetSpiritBondEntityLocal(KDPlayer(), item);
				if (en) {
					// make the collar glow
					if (!data.Filters) {
						data.Filters = {};
					}
					if (data.Filters.Glow) {
						data.Filters.Glow.alpha = 1;
					} else
					data.Filters.Glow = {"gamma":1,"saturation":0,"contrast":1,"brightness":1,"red":1,"green":1,"blue":1,"alpha":1};

					if (data.item.data) {
						if (!data.item.data.drewGlow) {
							KDRefreshCharacter.set(KinkyDungeonPlayer, true);
						}
					} else {
						// irrelevant, shouldnt be the case
					}
				} else {
					// make the runes dark
					if (!data.Filters) {
						data.Filters = {};
					}
					data.Filters.Runes = {"gamma":1,"saturation":0,"contrast":1,"brightness":1,"red":0.5098039215686274,"green":0.5098039215686274,"blue":0.5098039215686274,"alpha":1};
					data.Filters.Glow = {"gamma":1,"saturation":0,"contrast":1,"brightness":1,"red":1,"green":1,"blue":1,"alpha":0};

					
					if (data.item.data) {
						if (data.item.data.drewGlow) {
							KDRefreshCharacter.set(KinkyDungeonPlayer, true);
						}
					}
				}
			}
		},
	},
	"afterDress": {
		/*"PrisonerJacket": (_e, item, _data) => {
			if (!StandalonePatched)
				for (let A = 0; A < KinkyDungeonPlayer.Appearance.length; A++) {
					let asset = KinkyDungeonPlayer.Appearance[A].Asset;
					if (asset?.Name == KDRestraint(item).Asset) {
						KinkyDungeonPlayer.Appearance[A].Property = {
							"Text": "PATIENT",
							"Type": "ShortsAndStraps",
							"Block": [
								"ItemNipples",
								"ItemNipplesPiercings",
								"ItemTorso",
								"ItemBreast",
								"ItemHands",
								"ItemVulva",
								"ItemVulvaPiercings",
								"ItemButt",
								"ItemPelvis"
							],
							"Hide": [
								"Cloth",
								"ClothLower",
								"ItemNipplesPiercings",
								"ItemVulva",
								"ItemVulvaPiercings",
								"ItemButt",
								"Panties",
								"Corset"
							],
							"HideItemExclude": [
								"ClothLowerJeans1",
								"ClothLowerJeans2",
								"ClothLowerLatexPants1",
								"ClothLowerLeggings1",
								"ClothLowerLeggings2",
								"PantiesHarnessPanties1",
								"PantiesHarnessPanties2"
							]
						};
					}
				}
		},*/
	},
	"kill": {
		"MikoGhost": (e, _item, data) => {
			if (!e.chance || KDRandom() < e.chance) {
				if (data.enemy && data.enemy.lifetime == undefined && data.enemy.playerdmg && !data.enemy.Enemy.tags.ghost && !data.enemy.Enemy.tags.construct) {
					let ens = KinkyDungeonSummonEnemy(data.enemy.x, data.enemy.y, KDEnemyRank(data.enemy) < 1 ? "MikoGhost2" : "MikoGhost", 1, 1.5, true);
					
					KinkyDungeonSendTextMessage(5, TextGet("KDMikoCollarSummmon"), KDBasePurple, 2);
					return ens;
				}		
			}
		},
		"MikoGhost2": (e, _item, data) => {
			if (!e.chance || KDRandom() < e.chance) {
				let count = 5;
				if (data.enemy && data.enemy.lifetime == undefined && data.enemy.playerdmg && !data.enemy.Enemy.tags.ghost && !data.enemy.Enemy.tags.construct) {
					let nearbyGhost = KDNearbyEnemies(data.enemy.x, data.enemy.y, 10).filter(
						en => {
							return en.Enemy?.name == "MikoGhost" && KDAllied(en);
						}
					)
					let ens = KinkyDungeonSummonEnemy(data.enemy.x, data.enemy.y,
						"MikoGhost", 1, 1.5, true,
						20, false, false, "Player",
						undefined, undefined, undefined, undefined, undefined, undefined, undefined, -1, true);
					for (let en of ens) {
						en.hp *= (1 - 0.8 * Math.min(1, nearbyGhost.length/count));
					}
					KinkyDungeonSendTextMessage(5, TextGet("KDMikoCollarSummmon2"), KDBasePurple, 2);
					return ens;
				}
			}
		},
		"DollmakerMask": (_e, _item, data) => {
			// if (item.player == data.player)
			if (data.enemy?.Enemy.tags.escapeddoll) KinkyDungeonSetFlag("DollmakerGrace", 70);
		},
		"CursedPunishment": (e, item, data) => {
			if (data.enemy && data.enemy.lifetime == undefined && data.enemy.playerdmg && data.enemy.Enemy.bound && !data.enemy.Enemy.nonHumanoid) {
				if (KDEntityBuffedStat(KDPlayer(), "ResistCharm")) {
					KinkyDungeonSendTextMessage(7, TextGet("KDCursedPunishmentResist")
					.replace("RESTRAINTNAME", TextGet("Restraint" + item.name))
					,"#f339a9", 3);
				}  else {
					KDStunTurns(e.time, false);
					KinkyDungeonSendTextMessage(8, TextGet("KDCursedPunishment"), "#9074ab", e.time);
				}
				KinkyDungeonMakeNoise(e.dist, KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y);
				return true;
			}
		},
	},
	"drawBuffIcons": {
		"curseInfo": (e, item, data) => {
			if (KDToggleShowAllBuffs) {
				let curse = KDGetCurse(item);
				let pre = "[" + TextGet("Restraint" + item.name) + "] ";
				if (curse && (e.always || KDCurses[curse].activatecurse) && (!e.prereq || KDCheckPrereq(undefined, e.prereq, e, data))) {
					data.stats[curse + ',' + item.name] = {
						text: pre + TextGet("curseInfo" + e.msg),
						count: "",
						icon: e.buffSprite || ("curse/" + (KDCurses[curse]?.customIcon_hud || "Curse")),
						category: "curse",
						color: e.color, bgcolor: "#333333",
						priority: e.power || 10,
					};
				}
			}
		},
	},
	"drawSGTooltip": {
		"curseInfo": (e, item, data) => {
			if (item == data.item || KDRestraint(item)?.Group == data.group) {
				let curse = KDGetCurse(item);
				let pre = "[" + TextGet("Restraint" + item.name) + "] ";
				if (curse && (e.always || KDCurses[curse].activatecurse) && (!e.prereq || KDCheckPrereq(undefined, e.prereq, e, data))) {
					data.extraLines.push(pre + TextGet("curseInfo" + e.msg));
				} else {
					data.extraLines.push(pre + TextGet("curseInfoDormant"));
				}
				data.extraLineColor.push(e.color);
			}
		},
		"simpleMsg": (e, item, data) => {
			if (item == data.item || KDRestraint(item)?.Group == data.group) {
				data.extraLines.push(TextGet(e.msg));
				data.extraLineColor.push(e.color);
			}
		},
		"StruggleManaBonus": (e, item, data) => {
			if (item == data.item) {
				let bonus = KDGetManaBonus(e.mult, e.power, e.threshold, e.threshold, e.threshold);

				data.extraLines.push(TextGet("KDMana" + (e.mult < 0 ? "Neg" : "") + (bonus >= 0 ? "Bonus" : "Penalty")) + Math.round(100 * bonus) + "%");
				data.extraLineColor.push("#99aaff");
			}
		},

	},
	"perksBonus": {
		"spellDamage": (e, _item, _data) => {
			KDDamageAmpPerksSpell += e.power;
		},
	},
	"calcBlind": {
		"DollmakerMask": (_e, _item, data) => {
			if (!KinkyDungeonFlags.get("DollmakerGrace")) {
				// if item.player == data.player
				data.blindness = Math.max(data.blindness, 5);
				KinkyDungeonSendTextMessage(2, TextGet("KDDollmakerMaskDim"), KDBaseRed, 2, true);
			}
		},
	},

	"draw": {
		"DollmakerMask": (_e, _item, data) => {
			let altType = KDGetAltType(MiniGameKinkyDungeonLevel);
			if (altType && altType.spawns === false) return;
			for (let enemy of KDMapData.Entities) {
				if (enemy.Enemy.tags.escapeddoll
					&& KDistChebyshev(KinkyDungeonPlayerEntity.x - enemy.x, KinkyDungeonPlayerEntity.y - enemy.y) < 12) {
					KDDraw(kdcanvas, kdpixisprites, enemy.id + "_dolltarg", KinkyDungeonRootDirectory + "UI/DollmakerTarget.png",
						(enemy.visual_x - data.CamX - data.CamX_offset - 0.5) * KinkyDungeonGridSizeDisplay,
						(enemy.visual_y - data.CamY - data.CamY_offset - 0.5) * KinkyDungeonGridSizeDisplay,
						KinkyDungeonSpriteSize * 2, KinkyDungeonSpriteSize * 2, undefined, {
						zIndex: 10,
					});
				}
			}

		},
	},
	"afterPlayerDamage": {
		"shatter": (e, item, data) => {
			if ((KinkyDungeonShatterDamageTypes.includes(KDDamageEquivalencies[data.type] || data.type) || KinkyDungeonDismantleDamageTypes.includes(KDDamageEquivalencies[data.type] || data.type)) && data.dmg > 0) {
				let alreadyDone = KDItemDataQuery(item, "shatter") || 0;
				if (alreadyDone < e.count) {
					alreadyDone += (KinkyDungeonShatterDamageTypes.includes(KDDamageEquivalencies[data.type] || data.type) ? e.mult : (e.mult * 0.1)) * data.dmg;
					KDItemDataSet(item, "shatter", alreadyDone);
					KinkyDungeonSendTextMessage(4, TextGet("KDShatterProgress").replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseMint, 2);
				} else {
					KDRemoveThisItem(item, undefined, undefined, undefined, undefined, true);
					KinkyDungeonSendTextMessage(4, TextGet("KDShatter").replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseMint, 2);
				}
			}
		},
		"iceMelt": (e, item, data) => {
			if (KinkyDungeonMeltDamageTypes.includes(KDDamageEquivalencies[data.type] || data.type) && data.dmg > 0) {
				let alreadyDone = KDItemDataQuery(item, "iceMelt") || 0;
				if (alreadyDone < e.count) {
					alreadyDone += e.mult * data.dmg;
					KDItemDataSet(item, "iceMelt", alreadyDone);
					KinkyDungeonSendTextMessage(4, TextGet("KDIceMeltProgress").replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseMint, 2);
				} else {
					KDCreateEffectTile(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, {
						name: "Water",
						duration: 12,
					}, 8);
					KDRemoveThisItem(item, undefined, undefined, undefined, undefined, true);
					KinkyDungeonSendTextMessage(4, TextGet("KDIceMelt").replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseMint, 2);
				}
			} else if (KinkyDungeonFreezeDamageTypes.includes(KDDamageEquivalencies[data.type] || data.type) && data.dmg > 0) {
				let alreadyDone = KDItemDataQuery(item, "iceMelt") || 0;
				if (alreadyDone > 0) {
					alreadyDone = Math.max(0, alreadyDone - e.subMult * data.dmg);
					KDItemDataSet(item, "iceMelt", alreadyDone);
					KinkyDungeonSendTextMessage(4, TextGet("KDIceMeltCancelProgress").replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseMint, 2);
				}
			}
		},
		"moduleDamage": (e, item, data) => {
			if (['acid'].includes(KDDamageEquivalencies[data.type] || data.type) && data.dmg > 0) {
				let alreadyDone = KDItemDataQuery(item, "moduleDamage") || 0;
				if (alreadyDone < e.count) {
					alreadyDone += e.mult * data.dmg;
					KDItemDataSet(item, "moduleDamage", alreadyDone);
					KinkyDungeonSendTextMessage(4, TextGet("KDDamageModuleProgress").replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseMint, 2);
				} else {
					KDRemoveThisItem(item, undefined, undefined, undefined, undefined, true);
					KinkyDungeonSendTextMessage(4, TextGet("KDDamageModule").replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseMint, 2);
				}
			}
		},
		"tetherDamage": (e, item, data) => {
			if (['electric'].includes(KDDamageEquivalencies[data.type] || data.type) && data.dmg > (e.subMult || 0)) {
				let alreadyDone = KDItemDataQuery(item, "tetherDamage") || 0;
				if (alreadyDone < e.count) {
					alreadyDone += e.mult * (data.dmg - (e.subMult || 0));
					KDItemDataSet(item, "tetherDamage", alreadyDone);
					KinkyDungeonSendTextMessage(4, TextGet("KDDamageTetherProgress").replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseMint, 2);
				} else {
					KDCreateEffectTile(KDPlayer().x, KDPlayer().y, {
						name: "Sparks",
						duration: 2,
					}, 2);
					KDRemoveThisItem(item, undefined, undefined, undefined, undefined, true);
					KinkyDungeonSendTextMessage(4, TextGet("KDDamageTether").replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseMint, 2);
				}
			}
		},

		"bubblePop": (e, item, data) => {
			if (['pierce'].includes(KDDamageEquivalencies[data.type] || data.type) && data.dmg > 0) {
				let alreadyDone = KDItemDataQuery(item, "popDamage") || 0;
				if (alreadyDone < e.count) {
					alreadyDone += e.mult * data.dmg;
					KDItemDataSet(item, "popDamage", alreadyDone);
					KinkyDungeonMakeNoise(12, KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, false, undefined, true);
					KinkyDungeonSendTextMessage(4, TextGet("KDDamageBubbleProgress").replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseMint, 2);
				} else {
					KDRemoveThisItem(item, undefined, undefined, undefined, undefined, true);
					KinkyDungeonSendTextMessage(4, TextGet("KDDamageBubble").replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseMint, 2);
				}
			}
		},


		"cursedDamage": (e, item, data) => {
			if (data.dmg > 0 && !["cold", "soul", "charm"].includes(data.type) && !data.flags?.includes("EnvDamage") && KinkyDungeonStatWill > 0) {
				let alreadyDone: number = KDItemDataQuery(item, "cursedDamage") || 0;
				let count = KDItemDataQuery(item, "cursedDamageHP") || Math.round(e.power + KDRandom() * e.limit);
				KDItemDataSet(item, "cursedDamageHP", count);
				let amt = e.mult * data.dmg;
				if (KinkyDungeonStatWill < 1) amt *= 1 * KinkyDungeonStatWill;
				if (alreadyDone + amt < count) {
					alreadyDone += amt;
					KDItemDataSet(item, "cursedDamage", alreadyDone);
					if (alreadyDone >= KDItemDataQuery(item, "cursedDamageCheckpoint") || 0) {
						KinkyDungeonSendTextMessage(4, TextGet("KDcurseDamageDamage"), "#9074ab", 2, false, true);
					}
					KDItemDataSet(item, "cursedDamageCheckpoint", Math.floor(1 + alreadyDone / 10) * 10);
				} else {
					KDCreateEffectTile(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, {
						name: "Smoke",
						duration: 3,
					}, 3);
					if (item.curse && KDCurses[item.curse]) {
						KDCurses[item.curse].remove(item, KDGetRestraintHost(item), true);
					}

					let inventoryAs = item.inventoryVariant || item.name || (KDRestraint(item).inventoryAs);
					item.curse = undefined;
					if (inventoryAs && KinkyDungeonRestraintVariants[inventoryAs]) {
						KinkyDungeonRestraintVariants[inventoryAs].curse = undefined;
					}
					KinkyDungeonSendTextMessage(4, TextGet("KinkyDungeonCurseUnlockCursedDamage")
						.replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseMint, 2);
				}
			}
		},
		"CursedDistract": (e, _item, data) => {
			if (data.dmg > 0) {
				if (data.dmg >= 3 || !KinkyDungeonPlayerBuffs.CursedDistract)
					KinkyDungeonSendTextMessage(2, TextGet("KDCursedDistractActivate"), "#9074ab", e.time);
				KDChangeDistraction("stardust", "curse", "dmg", data.dmg * (e.mult || 0), false, 0.1);
				KDApplyBuffToEntity(data.player || KinkyDungeonPlayerEntity,
					{
						id: "CursedDistract",
						aura: "#9074ab",
						duration: e.time,
						power: e.power,
						type: "restore_ap",
					}
				);
			}
		},
	},
	"CurseTransform": {
		"transform": (e, item, data) => {
			// You can call CurseTransform with a forceItems to force one or more item to transform regardless of chance
			if (!e.chance || KDRandom() < e.chance || (data.forceItems && data.forceItems.includes(item))) {
				KDUpdateItemEventCache = true;
				// In this first section we get the various lists
				let listname = e.cursetype || KDRestraint(data.curseditem)?.name || "Common";
				if (data.noDupe) {
					// TODO make it so no curses are duped
				}
				let selection = KDGetByWeight(KinkyDungeonGetHexByListWeighted(data.hexlist || listname, KDRestraint(item).name, false, data.hexlevelmin || 0, data.hexlevelmax || 10));
				let curse = KDGetByWeight(KinkyDungeonGetCurseByListWeighted([data.curselist || listname], KDRestraint(item).name, false, 0, 1000));
				

				// Load the current inventory variant
				let newvariant: KDRestraintVariant = JSON.parse(JSON.stringify(
					KinkyDungeonRestraintVariants[item.inventoryVariant || item.name] || {}));
				/**  New restraint to transform to  */
				let newRestraint: restraint = null;
				if (data.newRestraintTags) {
					newRestraint = KinkyDungeonGetRestraint({ tags: [...data.newRestraintTags], },
						KDGetEffLevel(),
						KDCurrIndex(), true, "",
						false, false, false, undefined, undefined, {
						allowedGroups: [KDRestraint(item).Group],
					}, undefined,
						curse || "");
				}
				KDUpdateItemEventCache = true;
				// Add the new curse
				if (newRestraint) {
					newvariant.template = newRestraint.name;
				}
				newvariant.events = [...(newvariant.events || [])];
				// Trim off the transformation...
				//newvariant.events = KDSwapEvents(newvariant, oldRestraint, newRestraint);
				if (!data.trimTrigger)
					newvariant.events = newvariant.events.filter((event) => { return event.trigger != "CurseTransform"; });
				newvariant.events = [...newvariant.events, ...KDEventHexModular[selection].events({ variant: newvariant, seed: KDGetRandomSeed(item)})];
				if (data.trimTrigger)
					newvariant.events = newvariant.events.filter((event) => { return event.trigger != "CurseTransform"; });
				if (curse) {
					newvariant.curse = curse;
				}
				// Apply the item!
				let msg = data.msg || "KDCurseTransform";
				if (newRestraint) {
					KinkyDungeonSendTextMessage(10, TextGet(msg + "New")
						.replace("OLDITM", TextGet("Restraint" + KDRestraint(item).name))
						.replace("NEWITM", TextGet("Restraint" + newvariant.template)),
						KDBaseWhite, 2);
				} else {
					KinkyDungeonSendTextMessage(10, TextGet(msg)
						.replace("OLDITM", TextGet("Restraint" + KDRestraint(item).name)),
						KDBaseWhite, 2);
				}
				KDUpdateItemEventCache = true;
				KDMorphToInventoryVariant(item, newvariant, "", curse, !newRestraint);

			}
		},
	},
	"EngageCurse": {
		"CursedCollar": (e, item, data) => {
			let itemsEligible = [];
			for (let inv of KinkyDungeonAllRestraintDynamic()) {
				let it = inv.item;
				if (it.events?.some((event) => { return event.trigger == "CurseTransform"; })) {
					itemsEligible.push(it);
				}
			}
			KinkyDungeonSendEvent("CurseTransform", { curseditem: item, newRestraintTags: e.tags, forceItems: [itemsEligible[Math.floor(KDRandom() * itemsEligible.length)]], trimTrigger: e.trim, msg: e.msg, ...data });
		},
	},
	"launchBullet": {
		ProjectileDamageBoost:  (_e, item, data: LaunchBulletData) => {
			let id = "ev_" + _e.type + _e.original + item.id;
			if (data.bullet
				&& (data.b.vx || data.b.vy) // only moving projectiles
				&& data.bullet.source == -1 && (!_e.original || !KDBulletHasFlag(data.b, id))) {
				KDSetBulletInheritedFlag(data.b, id, true);
				if (data.bullet.damage) {
					data.b.bullet.damage.damage *= 1 + _e.power; // multiplies damage
				} else {
					if (data.b.bullet.dmgMult == undefined) data.b.bullet.dmgMult = 1;
					data.b.bullet.dmgMult *= 1 + _e.power; // multiplies damage
				}
			}
		},
		StaticDamageBoost:  (_e, item, data: LaunchBulletData) => {
			let id = "ev_" + _e.type + _e.original + item.id;
			if (data.bullet
				&& (!data.b.vx && !data.b.vy) // only static projectiles
				&& data.bullet.source == -1 && (!_e.original || !KDBulletHasFlag(data.b, id))) {
				KDSetBulletInheritedFlag(data.b, id, true);
				if (data.bullet.damage) {
					data.b.bullet.damage.damage *= 1 + _e.power; // multiplies damage
				} else {
					if (data.b.bullet.dmgMult == undefined) data.b.bullet.dmgMult = 1;
					data.b.bullet.dmgMult *= 1 + _e.power; // multiplies damage
				}
			}
		},
	},
	"cleanse": {
		"RemoveAndRevert": (_e, item, data) => {
			if (item == data.item) {
				let removed = KinkyDungeonRemoveRestraintSpecific(item, true, undefined,
					true, undefined, undefined, undefined, true
				);

				if (removed.length > 0) {
					KinkyDungeonSendTextMessage(10, TextGet("KDMimicCleanse")
						.replace("ITMN1", KDGetItemName(item))
						.replace("ITMN2", KDGetItemNameString(_e.kind)),
						KDBaseYellow, 2);

					let variant = KinkyDungeonRestraintVariants[item.inventoryVariant || item.name];
					if (variant) {
						variant.events = variant.events.filter((e) => {
							return e.type != _e.type || e.trigger != _e.trigger;
						})
						variant.template = _e.kind;
						KDGiveInventoryVariant(variant,
							variant.prefix,
							undefined, undefined, undefined,
							variant.suffix, item.faction,
							variant.power, 1);

					} else {
						// should probably never happen tbh
						// TODO Low Priority
					}
				}
			}





		}
	},
	"tick": {
		
		"SpiritbondCollar": (_e, item, data) => {
			let player = KDPlayer();
			let id = KDGetSpiritBondID(KDPlayer(), item);
			// upgrades your spiritbond if she is too weak
			let minimumHP = 20 + KDGetEffLevel();
			if (KDGetPersistentNPC(id)?.entity?.Enemy?.maxhp < minimumHP) {
				let e = KDGetPersistentNPC(id)?.entity;
				e.Enemy = JSON.parse(JSON.stringify(e.Enemy));
				e.Enemy.maxhp = minimumHP + 1;
				e.modified = true;
				KDUpdatePersistentNPC(id);
			}

			if (KDGetPersistentNPC(id)) {
				KinkyDungeonSetFlag("Spiritbound", 2);
			} else {
				KinkyDungeonRemoveRestraintSpecific(item, false, undefined,
					true, undefined, undefined, undefined,
					true
				);
				KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/Fwoosh.ogg", undefined, _e.vol);
				KinkyDungeonSendTextMessage(10, TextGet("KDSpiritbondEnd"), KDBaseCursedRed)
			}

			let en = KDGetSpiritBondEntityLocal(player, item);
			if (en) {
				// heal

				if (en.hp < en.Enemy?.maxhp && data.delta > 0) {
					let needed = en.Enemy.maxhp - en.hp;
					let speed = en.hp > en.Enemy.maxhp * 0.5 ? KDSpiritbond_Speed : en.Enemy.maxhp * 0.5;
					needed = Math.min(needed, speed, en.Enemy.maxhp - en.hp);
					let ratio_sp = KDSpiritbond_Ratio_SP;
					let ratio_mp = KDSpiritbond_Ratio_MP;
					let ratio_wp = KDSpiritbond_Ratio_WP;

					let origneeded = needed;
					if (KinkyDungeonHasStamina(KinkyDungeonStatStaminaMax * 0.4)) {
						needed += ratio_sp * Math.min(0, KDChangeStamina(item.id + "", "item", "spiritbond", -needed/ratio_sp));
						KDHealNPC(en, origneeded - Math.max(needed, 0), player.id, undefined);
						if (needed < origneeded) KinkyDungeonSendTextMessage(4, TextGet("KDSpiritbondDrain", {
							Amount: Math.round(10*((origneeded - Math.max(needed, 0)))/ratio_sp),
							ItemName: KDGetItemName(item),
							Stat: TextGet("KDSP"),
							Name: KDEnemyName(en)
						}), 
							KDBaseYellow, 2);
					}
					
					if (needed > 0) {
						if (KinkyDungeonHasMana(3.0)) {
							origneeded = needed;
							needed += ratio_mp * Math.min(0, KDChangeMana(item.id + "", "item", "spiritbond", -needed/ratio_mp));
							KDHealNPC(en, origneeded - Math.max(needed, 0), player.id, undefined);
							if (needed < origneeded) KinkyDungeonSendTextMessage(4, TextGet("KDSpiritbondDrain", {
								Amount: Math.round(10*((origneeded - Math.max(needed, 0)))/ratio_mp),
								ItemName: KDGetItemName(item),
								Stat: TextGet("KDMP"),
								Name: KDEnemyName(en)
							}), 
								KDBaseYellow, 2);
						}
						
						if (needed > 0) {
							origneeded = needed;
							needed += ratio_wp * Math.min(0, KDChangeWill(item.id + "", "item", "spiritbond", -needed/ratio_wp));
							KDHealNPC(en, origneeded - Math.max(needed, 0), player.id, undefined);
							if (needed < origneeded) KinkyDungeonSendTextMessage(4, TextGet("KDSpiritbondDrain", {
								Amount: Math.round(10*((origneeded - Math.max(needed, 0)))/ratio_wp),
								ItemName: KDGetItemName(item),
								Stat: TextGet("KDWP"),
								Name: KDEnemyName(en)
							}), 
								KDBaseYellow, 2);
							if (needed > 0 && (!KDHelpless(en) && !en.hostile && !KDIsImprisoned(en))) {
								// still heals as long as not helpless, and they arent hostile
								KDHealNPC(en, Math.min(KDSpiritbond_Speed, needed), -1, undefined);
							}
						}
					}
					// also helps them struggle
					if (en.boundLevel > 0) {
						KDUntieEnemy(en, en.boundLevel * (en.hostile ? KDSpiritbond_Speed_UntieFight : KDSpiritbond_Speed_Untie), false, false);
					}
					
				}


				// make the collar glow
				

				if (item.data) {
					if (!item.data.drewGlow) {
						item.data.drewGlow = true;
						KinkyDungeonSendTextMessage(6, TextGet("KDSpiritbound_Enable"), KDBaseYellow, 2);
					}
				} else {
					// irrelevant, shouldnt be the case
				}
			} else {
				if (item.data) {
					if (item.data.drewGlow) {
						item.data.drewGlow = false;
						KinkyDungeonSendTextMessage(6, TextGet("KDSpiritbound_Disable"), KDBaseGreal, 2);
					}
				}
			}
		},
		/** for stuff like binding dress, doll stand, etc that get equipped */
		"DollHypno_Passive": (e, item, data) => {
			if (data?.delta > 0) {
				let player = KDPlayer();
				let trance = KDEntityBuffedStat(player, "Hypnosis");
				if (!KinkyDungeonFlags.get("DollHypno_Passive") && KDRandom() < e.chance * trance * 0.01) {
					// add a suggestion
					let amount = Math.floor(4 * (0.5 + 0.7*KDRandom()));
					let keyafter: string = null;
					let callback: string = undefined;
					let callbackdata: any = {player: player.id};
					let duration = 0;
					let dollLevel = KDEntityBuffedStat(player, "Hypno_Doll");
					let key = "KDHypno_Doll_" + Math.floor(KDRandom() * Math.round(
							KDDollHypnoSuggestions * (0.5 + 0.5*dollLevel/100)));
					if (KDRandom() < 0.6 && KDEntityBuffedStat(player, "Hypnosis") > 25 && KDRandom() < KDEntityBuffedStat(player, "Hypnosis")*0.01) {
						
						if (dollLevel > 90 && KDRandom() < 0.25 && !KDIsInNonLeashableFurniture(player)) {
							amount = Math.floor(5 * (0.5 + KDRandom()));
							key = "KDHypno_Doll_Accept";
							callback = "DollAccept";
						} else if (dollLevel > 25 || KDRandom() < 0.1 + dollLevel*0.003) {
							if (dollLevel > 10 && KDRandom() < 0.3 + dollLevel * 0.0035) {
								key = "KDHypno_Doll_AvoidFail";
								keyafter = "KDHypno_Doll_AvoidFail2";
							} else {
								key = "KDHypno_Doll_Avoid";
								amount = -Math.floor(8 * (0.5 + KDRandom()));
								duration = 3;
							}
						} 
					}
					KDAddHypnoButton("Hypno_Doll", amount, key, null, 
						keyafter, callback ? {name: callback, data: callbackdata} : undefined, player.id, 
						duration ? duration : undefined, undefined, undefined, undefined,
						"Spiral");
					KinkyDungeonSetFlag("DollSuggestion_Basic", 3 + Math.floor(KDRandom() * 3));
				}
			}
		},
		LatexKittyCurse: (_e, _item, _data) => {
			let player = KDPlayer();
			// only tick once per turn
			if (KinkyDungeonFlags.get("latexkittycurse_tick") > 0) return;
			KinkyDungeonSetFlag("latexkittycurse_tick", 1);
			let total = 0;
			for (let item of KDAllRestraintDynamicList()) {
				if (item.curse == "LatexKittyCurse") {
					total += (KDItemDataQuery(item, "LatexKittyCurseHP") || 0);
				}
			}
			KDApplyBuffToEntity(player, {
					buffSprite: true,
					id: "LatexKittyCurseTick",
					duration: 2,
					aura: "#353a7d",
					auraSprite: "Null",
					power: 1,
			});
			total = Math.ceil(total*10);
			let buff = KDEntityGetBuff(player, "LatexKittyCurseTick");
			if (buff) {
				buff.text = "" + total;
			}
		},
		"InvisibleGhosts": (_e, _item, _data) => {
			for (let entity of KDMapData.Entities) {
				if (entity.Enemy?.tags?.ghost) {
					KinkyDungeonSetEnemyFlag(entity, "hidden", 2);
				}
			}
		},


		"mimiccurse": (_e, item, _data) => {
			if (!_data.delta) return;
			if (!(KDGetCurse(item)
				&& KDCurses[KDGetCurse(item)]?.activatecurse)) return;
			if (_e.time) {
				let addedTick = KDItemDataQuery(item, "mimiccurse") || 0;
				if (!addedTick)
					KDItemDataSet(item, "mimiccurse", KinkyDungeonCurrentTick);
				if (!addedTick || KinkyDungeonCurrentTick - addedTick < _e.time) return;
			}
			if (!KDIDHasFlag(KDPlayer().id, "mimiccursefail" + item.id) && (KDRandom() < _e.chance || 0.1)) {
				if (item) {
					let tags = _e.tags || KDGetCursedTags(item);
					let lock = item.lock || "Purple";
					let curse = item.curse;
					let oldRestraint = KDRestraint(item);
					let restraintAdd = KinkyDungeonGetRestraint({ tags: [...tags] },
						KDGetEffLevel(),
						(KinkyDungeonMapIndex[MiniGameKinkyDungeonCheckpoint]
							|| MiniGameKinkyDungeonCheckpoint), true,
							curse ? undefined : lock,
						undefined,
						undefined,
						undefined,
						undefined,
						undefined,
						{
							allowedGroups: KDRestraint(item) ? [KDRestraint(item).Group] : undefined,
						},
						undefined,
						curse,
						undefined,
						undefined,
						{
							allowLowPower: true,
						});

					if (!restraintAdd) {
						restraintAdd = KinkyDungeonGetRestraint({ tags: [...tags] },
							KDGetEffLevel() + 4,
							(KinkyDungeonMapIndex[MiniGameKinkyDungeonCheckpoint]
								|| MiniGameKinkyDungeonCheckpoint), true,
								curse ? undefined : lock,
							undefined,
							undefined,
							undefined,
							undefined,
							undefined,
							{
								allowedGroups: KDRestraint(item) ? KDGetAdjacentGroups(KDRestraint(item).Group) : undefined,
							},
							undefined,
							curse,
							undefined,
							undefined,
							{
								allowLowPower: true,
							});
					}
					if (restraintAdd) {
						KinkyDungeonRemoveRestraintSpecific(item, false, undefined,
							true, undefined, undefined, undefined,
							true
						);
						if (_e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + _e.sfx + ".ogg", undefined, _e.vol);

						KinkyDungeonSendTextMessage(10, TextGet("KDMimicCurseTransform")
								.replace("ITMN1", KDGetItemName(item))
								.replace("ITMN2", KDGetItemNameString(restraintAdd.name)),
								KDBaseYellow, 2);
						let variant = KinkyDungeonRestraintVariants[item.inventoryVariant || item.name];
						if (variant) {
							// remove the original restraints
							KDSwapEvents(variant.events, 
								oldRestraint, restraintAdd);
							variant.events = variant.events.filter((e) => {
								return e.type != _e.type || e.trigger != _e.trigger;
							});
							variant.template = restraintAdd.name;
							KDEquipInventoryVariant(variant,
								variant.prefix,
								0, true, curse ? undefined : lock,
								true, false,
								item.faction, true, curse,
								undefined, false,
								undefined, undefined,
								variant.suffix, undefined, undefined, item.data);

						} else {
							KinkyDungeonAddRestraintIfWeaker(restraintAdd,
								KDGetEffLevel(), true,
								curse ? undefined : lock, true,
								false, undefined, item.faction, true,
								curse, undefined, undefined, undefined,
								item.data);
						}
					} else {
						KDSetIDFlag(KDPlayer().id, "mimiccursefail" + item.id, 4 + Math.floor(KDRandom() * 10));
					}

				}
			}
		},


		"ShrineUnlockWiggle": (e, item, _data) => {
			if (item && KDCurses[e.kind].condition(item)) {
				KinkyDungeonSendTextMessage(1, TextGet("KDShrineUnlockWiggle").replace("RSTRNT", KDGetItemName(item)), KDBaseMint, 1, false, true);
				//KinkyDungeonSetFlag("CurseHintTick", 1 + Math.round(KDRandom() * 4));
				//KDEventData.CurseHintTick = true;
				let inventoryAs = item.inventoryVariant || item.name || (KDRestraint(item).inventoryAs);
				item.curse = undefined;
				if (inventoryAs && KinkyDungeonRestraintVariants[inventoryAs]) {
					KinkyDungeonRestraintVariants[inventoryAs].curse = undefined;
				}
				KinkyDungeonLock(item, "");
			}
		},
		"RemoveOnEdge": (e, item, data) => {
			if (data.delta > 0 && KDIsEdged(KinkyDungeonPlayerEntity)) {
				// Increase damage count
				let count = KDItemDataQuery(item, e.kind) || 0;
				count = Math.max(0, count + e.power);
				KDItemDataSet(item, e.kind, count);
				// Evaluate damage count
				if (!e.count || count >= e.count) {
					let inventoryAs = item.inventoryVariant || item.name || (KDRestraint(item).inventoryAs);
					item.curse = undefined;
					if (inventoryAs && KinkyDungeonRestraintVariants[inventoryAs]) {
						KinkyDungeonRestraintVariants[inventoryAs].curse = undefined;
					}
					KinkyDungeonLock(item, "");
					KinkyDungeonSendTextMessage(5, TextGet(e.msg).replace("RESTRAINTNAME", TextGet("Restraint" + item.name)), KDBaseLightGreen, 2);
				} else if ((!KinkyDungeonFlags.get("CurseHintTick") || KDEventData.CurseHintTick)) {
					KDEventData.CurseHintTick = true;
					KinkyDungeonSetFlag("CurseHintTick", 1 + Math.round(KDRandom() * 4));
					KinkyDungeonSendTextMessage(5, TextGet(e.msg + "Partial").replace("RESTRAINTNAME", TextGet("Restraint" + item.name)), KDBaseLightGreen, 2);
				}
			}
		},
		"CursedHeal": (e, item, data) => {
			if (item && KDGetCurse(item) == "CursedDamage" && KDIsEdged(KinkyDungeonPlayerEntity)) {
				let alreadyDone = KDItemDataQuery(item, "cursedDamage") || 0;
				if (alreadyDone > 0) {
					alreadyDone = Math.max(0, alreadyDone - e.power * data.delta);
					KDItemDataSet(item, "cursedDamage", alreadyDone);
					KDItemDataSet(item, "cursedDamageCheckpoint", Math.floor(1 + alreadyDone / 10) * 10);
				}
			}
		},
		"CursedCorruption": (e, item, data) => {
			KinkyDungeonSetFlag("CurseTypeCorruption", 2);
			if (item && KinkyDungeonBrightnessGet(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y) < KDShadowThreshold) {
				let buff = KinkyDungeonPlayerBuffs.Corrupted;
				let buff2 = KinkyDungeonPlayerBuffs.Corrupted2;
				if (!buff || !buff2) {
					buff = KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
						id: "Corrupted",
						type: "StatGainWill",
						aura: "#9074ab", auraSprite: "Null",
						power: -0.01,
						duration: 9999, infinite: true,
						text: "-1%",
						events: [
							{ trigger: "tick", type: "Corrupted", power: 0.01 },
						],
					});
					buff2 = KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
						id: "Corrupted2",
						type: "StrugglePower",
						power: -0.01,
						duration: 9999, infinite: true,
						events: [
							{ trigger: "tick", type: "Corrupted", power: 0.01 },
						],
					});
				} else {
					buff.power = Math.max(e.limit || -0.9, buff.power - 0.01 * (e.power) * data.delta);
					buff.text = Math.round(buff.power * 100) + "%";
					buff.duration = 9999;

					buff2.power = Math.max(e.limit || -0.9, buff.power - 0.01 * (e.power) * data.delta);
					buff2.text = Math.round(buff.power * 100) + "%";
					buff2.duration = 9999;
				}
			}
		},
		"TriggerCurseTransform": (e, item, data) => {
			if (!e.chance || KDRandom() < e.chance) {
				// Trigger a transform event.
				KinkyDungeonSendEvent("CurseTransform", { curseditem: item, newRestraintTags: e.tags, trimTrigger: e.trim, msg: e.msg, ...data });
				return true;
			}
		},

		"wardenMelt": (e, item, _data) => {
			let alreadyDone = KDItemDataQuery(item, "wardenMelt") || 0;
			if (alreadyDone < e.count) {
				alreadyDone += e.power;
				KDItemDataSet(item, "wardenMelt", alreadyDone);
			} else {
				KDRemoveThisItem(item, undefined, undefined, undefined, undefined, true);
				KinkyDungeonSendTextMessage(4, TextGet("KDWardenMelt").replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseMint, 2);
			}
		},
		"iceMelt": (e, item, _data) => {
			let alreadyDone = KDItemDataQuery(item, "iceMelt") || 0;
			if (alreadyDone < e.count) {
				alreadyDone += e.power;
				KDItemDataSet(item, "iceMelt", alreadyDone);
			} else {
				KDCreateEffectTile(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, {
					name: "Water",
					duration: 12,
				}, 8);
				KDRemoveThisItem(item, undefined, undefined, undefined, undefined, true);
				KinkyDungeonSendTextMessage(4, TextGet("KDIceMelt").replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseMint, 2);
			}
		},
		"tetherRegen": (e, item, _data) => {
			let alreadyDone = KDItemDataQuery(item, "tetherDamage") || 0;
			if (alreadyDone > e.count) {
				alreadyDone = Math.max(0, alreadyDone - e.power);
				KDItemDataSet(item, "tetherDamage", alreadyDone);
			}
		},
		"AntiMagicGag": (e, item, _data) => {
			let alreadyDone = KDItemDataQuery(item, "manaDrained") || 0;
			let multiplier = KDItemDataQuery(item, "manaDrainMultiplier");
			if (!multiplier) {
				// Later gags are more powerful
				multiplier = (0.2 + 0.8 * (KDGetEffLevel() / (KinkyDungeonMaxLevel - 1)));
				KDItemDataSet(item, "manaDrainMultiplier", multiplier);
			}
			if (alreadyDone < e.count * multiplier) {
				if (KinkyDungeonStatMana + KinkyDungeonStatManaPool > 0) {
					alreadyDone += Math.min(KinkyDungeonStatMana + KinkyDungeonStatManaPool, e.power);
					KDChangeMana(item.name, "restraint", "tick", -e.power);
					KDItemDataSet(item, "manaDrained", alreadyDone);
				}
			} else {
				if (e.restraint && KDRestraint(item).name != e.restraint) {
					KDChangeRestraintType(item, Restraint, e.restraint);
					if (KinkyDungeonRestraintVariants[item.name]) {
						for (let ee of KinkyDungeonRestraintVariants[item.name].events) {
							if (ee.type == e.type && ee.restraint == e.restraint) {
								delete ee.restraint;
							}
						}
					}
					delete e.restraint;
					KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/Grope.ogg")
				}
				KDChangeMana(item.name, "restraint", "tick", -e.power * multiplier * (e.mult || 0));
			}
			// else {KDChangeItemName(item, item.type, "MagicGag2");}
		},
		"DollmakerMask": (_e, _item, _data) => {
			let altType = KDGetAltType(MiniGameKinkyDungeonLevel);
			if (altType && altType.spawns === false) return;
			if (KDRandom() < 0.1) {
				let count = 0;
				for (let en of KDMapData.Entities) {
					if (en.Enemy.tags.escapeddoll) count += 1;
				}
				if (count < 10) {
					// Spawn a new doll
					let point = KinkyDungeonGetRandomEnemyPoint(true, false, undefined, 6, 10);
					if (point) {
						let en = DialogueCreateEnemy(point.x, point.y, "DollmakerTarget");
						KDRunCreationScript(en, KDGetCurrentLocation());
					}
				}
			}
		},
		"RemoveOnBuffName": (e, item, _data) => {
			if (KinkyDungeonPlayerBuffs[e.kind] && (!e.chance || KDRandom() < e.chance)) {
				let inventoryAs = item.inventoryVariant || item.name || (KDRestraint(item).inventoryAs);
				item.curse = undefined;
				if (inventoryAs && KinkyDungeonRestraintVariants[inventoryAs]) {
					KinkyDungeonRestraintVariants[inventoryAs].curse = undefined;
				}
				KinkyDungeonLock(item, "");
				KinkyDungeonSendTextMessage(5, TextGet("KDRemoveOnDmgType").replace("RESTRAINTNAME", TextGet("Restraint" + item.name)), KDBaseLightGreen, 2);
			}
		},
		"armorBuff": (e, item, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: (e.original || "") + item.name + "Armor", type: "Armor", power: e.power, constant: true, duration: 2, });
		},
		"spellWardBuff": (e, item, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: (e.original || "") + item.name + "SpellResist", type: "SpellResist", power: e.power, constant: true, duration: 2, });
		},
		"sneakBuff": (e, item, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: (e.original || "") + item.name + "Sneak", type: "SlowDetection", power: e.power, constant: true, duration: 2, });
		},
		"evasionBuff": (e, item, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: (e.original || "") + item.name + "Evasion", type: "Evasion", power: e.power, constant: true, duration: 2, });
		},
		"blockBuff": (e, item, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: (e.original || "") + item.name + "Block", type: "Block", power: e.power, constant: true, duration: 2, });
		},
		"buff": (e, item, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
				id: (e.original || "") + item.name + e.buff, type: e.buff, power: e.power, constant: true, duration: 2,
				tags: e.tags,
				currentCount: e.mult ? -1 : undefined,
				maxCount: e.mult,
			});
		},
		"RestraintBlock": (e, item, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: (e.original || "") + item.name + "Block", type: "RestraintBlock", power: e.power, constant: true, duration: 2, });
		},
		
		"PuppetStringTether": (e, item, _data) => {
			let player = KDPlayer();
			let enemy = (player.leash?.x && player.leash?.y) ? KinkyDungeonEnemyAt(player.leash.x, player.leash.y) : undefined;
			if ((KDGameData.KinkyDungeonLeashedPlayer > 0 && KinkyDungeonLeashingEnemy() && enemy != KinkyDungeonLeashingEnemy())) {
				return;
			} else {
				if (player.leash?.x && player.leash?.y && player.leash.restraintID == item.id && player.leash.reason == "PuppetStringTether" && (!enemy
					|| (e.requiredTag && !enemy.Enemy.tags[e.requiredTag]) && !enemy.Enemy.tags.dressmaker)) {
					KDBreakTether(player);
				} else {
					// The shadow hands will link to a nearby enemy if possible
					for (enemy of KDNearbyEnemies(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, e.dist)) {
						if (!e.requiredTag || enemy.Enemy.tags[e.requiredTag]) {
							KinkyDungeonAttachTetherToEntity(KDRestraint(item).tether || 1.5, enemy, player, "PuppetStringTether", "#afffe7", 3, item);
						}
					}
				}
			}
		},
		"ShadowHandTether": (e, item, _data) => {
			let player = KDPlayer();
			let enemy = (player.leash?.x && player.leash?.y) ? KinkyDungeonEnemyAt(player.leash.x, player.leash.y) : undefined;
			if (KinkyDungeonFlags.get("ShadowDommed") || (KDGameData.KinkyDungeonLeashedPlayer > 0 && KinkyDungeonLeashingEnemy() && enemy != KinkyDungeonLeashingEnemy())) {
				return;
			} else {
				if (player.leash?.x && player.leash?.y && player.leash.restraintID == item.id && player.leash.reason == "ShadowTether" && (!enemy || (e.requiredTag && !enemy.Enemy.tags[e.requiredTag]))) {
					KDBreakTether(player);
				} else {
					// The shadow hands will link to a nearby enemy if possible
					for (enemy of KDNearbyEnemies(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, e.dist)) {
						if (!e.requiredTag || enemy.Enemy.tags[e.requiredTag]) {
							KinkyDungeonAttachTetherToEntity(KDRestraint(item).tether || 1.5, enemy, player, "ShadowTether", "#a02fcc", 3, item);
						}
					}
				}
			}
		},
		"Buff": (e, item, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
				id: (e.original || "") + item.name + e.buffType,
				type: e.buffType,
				power: e.power,
				tags: e.tags,
				currentCount: e.mult ? -1 : undefined,
				maxCount: e.mult,
				duration: 2
			});
		},
		"PeriodicTeasing": (e, item, data) => {
			if (!data.delta) return;
			if (!KinkyDungeonStatsChoice.get("arousalMode")) return;
			if (!e.chance || KDRandom() < e.chance) {
				if (!KDGameData.CurrentVibration && KDIsVibeCD(e.cooldown)) {
					KinkyDungeonStartVibration(item.name, "normal", KDGetVibeLocation(item), e.power, e.time, undefined, undefined, undefined, undefined, e.edgeOnly);
					if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
					return true;
				}
			}
		},
		"PeriodicDenial": (e, item, data) => {
			if (!data.delta) return;
			if (!KinkyDungeonStatsChoice.get("arousalMode")) return;
			if (!e.chance || KDRandom() < e.chance) {
				if (!KDGameData.CurrentVibration && KDIsVibeCD(e.cooldown)) {
					KinkyDungeonStartVibration(item.name, "normal", KDGetVibeLocation(item), e.power, e.time, undefined, 12, undefined, undefined, undefined, false, 0.5, 1.0);
					if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
				} else {
					KinkyDungeonAddVibeModifier(item.name, "tease", KDRestraint(item).Group, 0, 9, e.power, false, true, false, false, true, 0.4, 1.0);
				}
				return true;
			}
		},
		"AccuracyBuff": (e, item, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
				id: (e.original || "") + item.name + e.type + e.trigger,
				type: "Accuracy",
				duration: 1,
				power: e.power
			});
		},
		"spellRange": (e, item, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
				id: (e.original || "") + item.name + e.type + e.trigger,
				type: "spellRange",
				duration: 1,
				power: e.power
			});
		},
		"SneakBuff": (e, item, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
				id: (e.original || "") + item.name + e.type + e.trigger,
				type: "Sneak",
				duration: 1,
				power: e.power
			});
		},
		"EvasionBuff": (e, item, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
				id: (e.original || "") + item.name + e.type + e.trigger,
				type: "Evasion",
				duration: 1,
				power: e.power
			});
		},
		"AllyHealingAura": (e, _item, data) => {
			if (!data.delta) return;
			let healed = false;
			for (let enemy of KDMapData.Entities) {
				if (KDAllied(enemy)
					&& !(enemy?.Enemy?.regen < 0)
					&& (enemy.hp > 0 || KDHelpless(enemy))
					&& KDistEuclidean(enemy.x - KinkyDungeonPlayerEntity.x, enemy.y - KinkyDungeonPlayerEntity.y) <= e.aoe) {
					KDHealNPC(enemy, e.power, -1);
				}
			}
			if (healed) {
				if (e.energyCost) KDChangeCharge(_item.name, "aura", "tick", - e.energyCost);//KinkyDungeonChangeCharge(- e.energyCost);
			}
		},
		"EnchantedAnkleCuffs2": (_e, item, _data) => {
			KinkyDungeonRemoveRestraint(KDRestraint(item).Group, undefined, undefined, undefined, undefined, undefined, undefined, true);
			KinkyDungeonAddRestraintIfWeaker(KinkyDungeonGetRestraintByName("EnchantedAnkleCuffs"), 0, true, undefined, false, undefined, undefined, item.faction, true);
		},
		"EnchantedAnkleCuffs": (_e, item, _data) => {
			if (KDGameData.AncientEnergyLevel <= 0.0000001) {
				KinkyDungeonRemoveRestraint(KDRestraint(item).Group, undefined, undefined, undefined, undefined, undefined, undefined, true);
				KinkyDungeonAddRestraintIfWeaker(KinkyDungeonGetRestraintByName("EnchantedAnkleCuffs2"), 0, true, undefined, false, undefined, undefined, item.faction, true);
			}
		},
		"RegenMana": (e, _item, _data) => {
			if (!e.limit || KinkyDungeonStatMana / KinkyDungeonStatManaMax < e.limit) {
				if (e.energyCost && KinkyDungeonStatMana < KinkyDungeonStatManaMax - 0.01) KDChangeCharge(_item.name, "restraint", "tick", - e.energyCost);//KinkyDungeonChangeCharge(- e.energyCost);
				KDChangeMana(_item.name, "restraint", "tick", e.power);
			}
		},
		"RegenStamina": (e, _item, _data) => {
			if (!e.limit || KinkyDungeonStatStamina / KinkyDungeonStatStaminaMax < e.limit) {
				if (e.energyCost && KinkyDungeonStatStamina < KinkyDungeonStatStaminaMax - 0.01) KDChangeCharge(_item.name, "restraint", "tick", - e.energyCost);//KinkyDungeonChangeCharge(- e.energyCost);
				KDChangeStamina(_item.name, "restraint", "tick", e.power);
			}
		},
		"ApplySlowLevelBuff": (e, item, _data) => {
			if (item.type === Restraint) {
				if (KinkyDungeonPlayerBuffs[item.name + e.type + e.trigger]) delete KinkyDungeonPlayerBuffs[item.name + e.type + e.trigger];
				KinkyDungeonCalculateSlowLevel(0);
				let player = KDPlayer();
				if (KinkyDungeonSlowLevel > 0) {
					KDSetIDFlag(player.id, "negativeSlowLevel", -1);
				}
				if (KDIDHasFlag(player.id, "negativeSlowLevel")) {
					if (e.energyCost) KDChangeCharge(item.name, "restraint", "tick", - e.energyCost);
					KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
						id: (e.original || "") + item.name + e.type + e.trigger,
						type: "SlowLevel",
						constant: true, duration: 2,
						power: e.power
					});
				}
			}
		},
		"AlertEnemies": (e, item, data) => {
			if (!data.delta) return;
			if (!e.chance || KDRandom() < e.chance) {
				KinkyDungeonAlert = Math.max(KinkyDungeonAlert, e.power);
				KinkyDungeonSendTextMessage(5, TextGet("KinkyDungeonAlertEnemies").replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseOrange, 2);
				if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
				return true;
			}
		},
		"iceDrain": (e, _item, data) => {
			if (!data.delta) return;
			if (e.power) {
				KDChangeMana("ice", "restraint", "tick", e.power);
				KDChangeStamina("ice", "restraint", "tick", e.power);
				KinkyDungeonSendTextMessage(1, TextGet("KinkyDungeonIceDrain"), KDBaseLightBlue, 2, true);
			}
		},
		"crystalDrain": (e, _item, data) => {
			if (!data.delta) return;
			if (e.power) {
				if (KDEntityBuffedStat(KDPlayer(), "ResistCharm")) {
					KinkyDungeonSendTextMessage(1, TextGet("KinkyDungeonCrystalDrainResist"), 
					"#f339a9", 2, true);
					return false;
				}  
				KDChangeMana("crystal", "restraint", "tick", e.power);
				KDChangeDistraction("crystal", "restraint", "tick", -e.power * KDBuffResist(KinkyDungeonPlayerBuffs, "soul"), false, 0.1);
				KinkyDungeonSendTextMessage(1, TextGet("KinkyDungeonCrystalDrain"), KDBaseLightBlue, 2,
				 true);
			}
		},
		"shadowDrain": (e, _item, data) => {
			if (!data.delta) return;
			if (e.power) {
				KDChangeMana("shadow", "restraint", "tick", e.power);
				//KinkyDungeonChangeDistraction(-e.power * 3 * KDBuffResist(KinkyDungeonPlayerBuffs, "soul"), false, 0.1);
				KinkyDungeonSendTextMessage(1, TextGet("KinkyDungeonShadowDrain"), KDBaseLightBlue, 2, true);
			}
		},
		"tickleDrain": (e, _item, data) => {
			if (!data.delta) return;
			if (KinkyDungeonFlags.get("tickleDrain")) {
				// minimum 9 turns of tickling
				KinkyDungeonSetFlag("tickleDrainMinimum", 10);
				return;
			}
			if (e.power) {
				// every once in a while, it relents
				if (!KinkyDungeonFlags.get("tickleDrainMinimum")) {
					if (KDRandom() < 0.1) {
						KinkyDungeonSetFlag("tickleDrain", 30 + Math.floor(KDRandom() * 40));
					}
				}
				KDChangeDistraction("tickle", "restraint", "tick", -e.power * KDBuffResist(KinkyDungeonPlayerBuffs, "tickle"), false, 0.01);
				KinkyDungeonSendTextMessage(0.5, TextGet("KinkyDungeonTickleDrain"), KDBaseLightBlue, 2, true);
			}
		},
		"barrelDebuff": (_e, _item, data) => {
			if (!data.delta) return;
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
				id: "Counterbarrel",
				type: "SlowDetection",
				duration: 1,
				power: -10,
				player: true,
				enemies: true,
				endSleep: true,
				tags: ["SlowDetection", "move", "cast"]
			});
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
				id: "Counterbarrel3",
				type: "Sneak",
				duration: 1,
				power: -10,
				player: true,
				enemies: true,
				endSleep: true,
				tags: ["Sneak", "move", "cast"]
			});
		},
		"cageDebuff": (_e, _item, data) => {
			if (!data.delta) return;
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
				id: "Countercage",
				type: "SlowDetection",
				duration: 1,
				power: -5,
				player: true,
				enemies: true,
				endSleep: true,
				tags: ["SlowDetection", "move", "cast"]
			});
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
				id: "Countercage2",
				type: "Sneak",
				duration: 1,
				power: -10,
				player: true,
				enemies: true,
				endSleep: true,
				tags: ["Sneak", "move", "cast"]
			});
		},
		"callGuard": (_e, _item, data) => {
			if (!data.delta) return;
			if (KinkyDungeonFlags.get("SuppressGuardCall")) return;
			if (!KinkyDungeonFlags.has("GuardCalled") && KDRandom() < 0.25) {
				KinkyDungeonSetFlag("GuardCalled", 35);
				console.log("Attempting to call guard");
				if (KDMapData.Entities.length < 400) {
					console.log("Called guard");
					KinkyDungeonCallGuard(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, true, true);
				}
			}
		},
		"callGuardFurniture": (e, _item, data) => {
			if (!data.delta) return;
			if (KinkyDungeonFlags.get("SuppressGuardCall")) return;
			if (!KinkyDungeonFlags.get("GuardCallBlock")) {
				KinkyDungeonSetFlag("GuardCallBlock", 80);
				if (!KinkyDungeonFlags.get("GuardCalled")) {
					KinkyDungeonSetFlag("GuardCalled", -1);
				} else {
					KinkyDungeonSendTextMessage(11, TextGet("KDCallForHelpHint"), KDBaseWhite, 35, true);
				}
			}
			if (!KinkyDungeonFlags.has("GuardCalled") && KDRandom() < (e.chance ? e.chance : 0.05)) {
				KinkyDungeonSetFlag("GuardCalled", e.time || 45);
				console.log("Attempting to call guard");
				if (KDMapData.Entities.length < 400 || KDGameData.CagedTime > KDMaxCageTime) {
					console.log("Called guard");
					let requireTags = null;
					if (KinkyDungeonFlags.has("callGuardJailerOnly")) {
						requireTags = ["jailer"];
					}
					let ee = KinkyDungeonCallGuard(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, true, true, requireTags);
					if (ee) {
						let point = KinkyDungeonGetRandomEnemyPoint(true);
						if (point) {
							ee.x = point.x;
							ee.y = point.y;
							ee.path = undefined;
						}
					}
					//if (ee && (KDGameData.PrisonerState == 'parole' || KDGameData.PrisonerState == 'jail')) {
					ee.IntentAction = 'freeFurniture';
					ee.playWithPlayer = 12;
					//if (KDGameData.CagedTime > KDMaxCageTime * 10) {
					//}
					/*} else {
						ee.gx = KinkyDungeonPlayerEntity.x;
						ee.gy = KinkyDungeonPlayerEntity.y;
						ee.gxx = KinkyDungeonPlayerEntity.x;
						ee.gyy = KinkyDungeonPlayerEntity.y;
					}*/

				}
			}
			let guard = KinkyDungeonJailGuard();
			if (guard && !KinkyDungeonFlags.has("guardTP") && KDGameData.CagedTime > KDMaxCageTime && KDistChebyshev(guard.x - KinkyDungeonPlayerEntity.x, guard.y - KinkyDungeonPlayerEntity.y) > 4) {
				DialogueBringSpecific(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, guard);
				KinkyDungeonSetFlag("guardTP", 20);

				if (!guard.IntentAction) {
					guard.IntentAction = 'freeFurniture';
					guard.playWithPlayer = 12;
				}
			}
		},
		"slimeSpread": (e, _item, data) => {
			if (!data.delta) return;
			let mult = 0.4 * Math.max(0.25, Math.min(2.0,
				KinkyDungeonMultiplicativeStat(KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "glueDamageResist"))));
			KDEventData.SlimeLevel = Math.max(KDEventData.SlimeLevel, KDEventData.SlimeLevelStart + e.power * mult);
			if (KDEventData.SlimeLevel >= 0.99999) {
				KDEventData.SlimeLevel = 0;
				KDEventData.SlimeLevelStart = -100;
				if (KDAdvanceSlime(true, e.restraint || "")) {
					KDEventData.SlimeLevel = Math.min(KDEventData.SlimeLevel, 0.5);
					KDEventData.SlimeLevelStart = Math.min(KDEventData.SlimeLevelStart, 0.5);
				}
			}
		},
		"livingRestraints": (e, item, data) => {
			if (data.delta <= 0) return;
			let timer = KDItemDataQuery(item, "livingTimer") || 0;
			let freq = KDItemDataQuery(item, "livingFreq") || e.frequencyMax;
			if (KDEntityBuffedStat(KDPlayer(), "Disenchant") > 0) {
				let val = Math.round(KDEntityBuffedStat(KDPlayer(), "Disenchant") * 20);
				if (timer > -val + 3) {
					KinkyDungeonSendTextMessage(8, TextGet("KDLivingCollarSuspendDisenchant").replace(
						"AMNT", "" + val
					), KDBaseMint, 8);
					KDItemDataSet(item, "livingTimer", -val);
				}
				return;
			}
			if (timer < freq) {
				timer = timer + 1;
				KDItemDataSet(item, "livingTimer", timer);
				return;
			}
			KDItemDataSet(item, "livingTimer", 0);

			let newtags = [];
			if (!KDRestraint(item).cloneTag) {
				newtags = e.tags;
			} else {
				newtags.push(KDRestraint(item).cloneTag);
				for (let tag in e.cloneTags) {
					newtags.push(KDRestraint(item).cloneTag + tag);
				}
			}

			let lock = KDRestraint(item).cloneLock;
			let lockable = lock ? KDLockableRestraints(true, false, undefined, lock) : undefined;
			let upgradelock = KDRestraint(item).cloneLockUpgrade;
			let upgraded = false;
			let r = KinkyDungeonGetRestraint({ tags: newtags }, 24, "grv", true, lock);
			if (r && !(lockable?.length > 0)) {
				KinkyDungeonAddRestraintIfWeaker(r, MiniGameKinkyDungeonLevel / KDLevelsPerCheckpoint, 
					true, lock, false, undefined, undefined, item.faction || e.kind, true);
				KinkyDungeonSendTextMessage(5, 
					TextGet("KinkyDungeonLivingSpread", KDGetGenericDialogueParams(KDPlayer()))
						.replace("RESTRAINTNAME", TextGet("Restraint" + item.name))
						.replace("+RestraintAdded", 
							TextGet("Restraint" + r.name)), KDBaseLightBlue, 2);
			} else if ((lock && lockable.length > 0)
				|| (upgradelock && KDLockableRestraints(true, false, undefined, upgradelock).length > 0)) {
				let lockable = KDLockableRestraints(true, false, undefined, lock);
				if (lockable.length == 0) {
					lockable = KDLockableRestraints(true, false, undefined, upgradelock);
					lock = upgradelock;
				}
				upgraded = true;
				let item = CommonRandomItemFromList(null, lockable);
				KinkyDungeonLock(item, lock);
				KinkyDungeonSendTextMessage(5, 
					TextGet("KinkyDungeonLivingLock", 
						KDGetGenericDialogueParams(KDPlayer(), undefined, {
						LockType: TextGet("Kinky" + lock + "Lock"),
						RestraintName: KDGetItemName(item)
					}))
					.replace("RESTRAINTNAME", TextGet("Restraint" + item.name)), 
					KDBaseLightBlue, 2);
				
			} else {
				KDItemDataSet(item, "livingTimer", 10);
				return;
			}

			//Spread accelerates as you get more of that type
			let frequency = e.frequencyMax;
			
			// Double speed if we're locking
			if (upgraded) frequency *= 0.5;

			for (let inv of KinkyDungeonAllRestraintDynamic()) {
				let found = false;
				for (let tag of newtags) {
					if (KDRestraint(inv.item).enemyTags[tag] != undefined) {
						found = true;
						break;
					}
				}
				if (found) {
					frequency *= e.frequencyStep;
				}
			}
			frequency = Math.floor(frequency);

			if (frequency < e.frequencyMin)
				frequency = e.frequencyMin;

			if (!r && !upgraded) {
				frequency = 100;
				KinkyDungeonSendTextMessage(5, TextGet("KinkyDungeonLivingDormant").replace("RESTRAINTNAME", TextGet("Restraint" + item.name)), KDBaseLightBlue, 2);
			}
			KDItemDataSet(item, "livingFreq", frequency);

		},
		"ApplyConduction": (e, _item, _data) => {
			let changes: Record<string, any> = {};
			if (e.duration) changes["changesduration"] = e.duration;
			if (e.power) changes.power = e.power;
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, KDConduction, changes);
		},
	},
	"tickAfter": {
		"RemoveOnDisenchant": (e, item, data) => {
			let player = !(item.onEntity > 0) ? KDPlayer() : KinkyDungeonFindID(item.onEntity);
			if (KDEntityBuffedStat(player, "Disenchant") >= 1) {
				let inventoryAs = item.inventoryVariant || item.name || (KDRestraint(item).inventoryAs);
				item.curse = undefined;
				if (inventoryAs && KinkyDungeonRestraintVariants[inventoryAs]) {
					KinkyDungeonRestraintVariants[inventoryAs].curse = undefined;
				}
				KinkyDungeonLock(item, "");
				KinkyDungeonSendTextMessage(5, TextGet("KDRemoveOnDisenchant").replace("RESTRAINTNAME", TextGet("Restraint" + item.name)), KDBaseLightGreen, 2);
			}
		},
		"RobeOfChastity": (e, item, data) => {
			if (data.delta < 0.1) return;
			let player = !(item.onEntity > 0) ? KDPlayer() : KinkyDungeonFindID(item.onEntity);
			if (player && !KDIDHasFlag(player.id, "disableRobeChast")) {
				let nearbyTargets = KDNearbyEnemies(player.x, player.y, e.dist).filter(
					(en) => {
						return (KDistChebyshev(player.x - en.x, player.y - en.y) < 1.5
							|| KDIDHasFlag(en.id, "RoCflag"))
							&& !KDHelpless(en)
							&& en.hp > 0
							&& !en.Enemy?.tags.nobrain // only affects things that can behold it
							&& !en.Enemy?.tags?.peaceful
							&& KDHostile(en, player.player ? undefined : player);
					}
				);
				for (let en of nearbyTargets) {
					KDCreateEffectTile(en.x, en.y, {
						name: "Radiance",
						duration: 2,
					}, 0);
					KDSetIDFlag(en.id, "RoCflag", 4);
					for (let i = 0; i < data.delta; i++) {
						// deal based on delta
						KinkyDungeonDamageEnemy(en, {
							type: e.damage,
							damage: e.power + e.mult * Math.max(0, KinkyDungeonStatDistractionMax - KinkyDungeonStatDistraction),
							time: e.time,
							bind: e.bind,
							distract: e.distract,
							bindType: e.bindType,
							addBind: e.addBind,
							nocrit: true,
						}, false, true, undefined, undefined, player,
							undefined, undefined, true, false);
					}
				}

				if (player.player) {
					if (KinkyDungeonStatDistractionLower > 0) {
						KDChangeDesire(item.name, "restraint", "tick", KinkyDungeonStatDistractionMax * -0.00025, true);
					}
				}
			}

		},
		"RemoveOnETTag": (e, item, _data) => {
			let tiles = KDEffectTileTags(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y);
			if (e.tags.some((t) => { return tiles[t] != undefined; })) {
				// Increase damage count
				let count = KDItemDataQuery(item, e.kind) || 0;
				count = count + e.power;
				KDItemDataSet(item, e.kind, count);
				// Evaluate damage count
				if (!e.count || count >= e.count) {
					let inventoryAs = item.inventoryVariant || item.name || (KDRestraint(item).inventoryAs);
					item.curse = undefined;
					if (inventoryAs && KinkyDungeonRestraintVariants[inventoryAs]) {
						KinkyDungeonRestraintVariants[inventoryAs].curse = undefined;
					}
					KinkyDungeonLock(item, "");
					KinkyDungeonSendTextMessage(5, TextGet("KDRemoveOnDmgType").replace("RESTRAINTNAME", TextGet("Restraint" + item.name)), KDBaseLightGreen, 2);
				} else {
					KinkyDungeonSendTextMessage(3, TextGet("KDRemoveOnDmgTypeChill").replace("RESTRAINTNAME", TextGet("Restraint" + item.name)), KDBaseLightGreen, 2, true);
				}
			}
		},
		"CursedSubmission": (e, item, _data) => {
			if (KinkyDungeonStatWill < 0.1) {
				if (KinkyDungeonLastTurnAction == "Move"
					&& KDEntityBuffedStat(KinkyDungeonPlayerEntity, "ForcedSubmission", true) > 0
					&& KDNearbyEnemies(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, e.dist, KinkyDungeonPlayerEntity).length == 0) {
					
					// Condition for if you are near an enemy
					KinkyDungeonRemoveBuffsWithTag(KinkyDungeonPlayerEntity, ["CursedSubmission"]);
					if (KDEntityBuffedStat(KDPlayer(), "ResistCharm")) {
						KinkyDungeonSendTextMessage(7, TextGet("KDCursedSubmissionResist")
						.replace("RESTRAINTNAME", TextGet("Restraint" + item.name))
						,"#f339a9", 3);
					} else {
						// Submit!!!
						KinkyDungeonSendTextMessage(7, TextGet("KDCursedSubmission"), "#9074ab", 3);
						KDPlayerEffectRestrain(undefined, e.count, e.tags, "Ghost", false, true, false, false, false);
					}
					
				} else if (KDNearbyEnemies(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y,
					KDEntityBuffedStat(KinkyDungeonPlayerEntity, "ForcedSubmission") ? e.dist : 1.5,
					KinkyDungeonPlayerEntity).filter((en) => { return en.Enemy?.bound && !en.Enemy.nonHumanoid; }).length > 0) {
					KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
						id: "ForcedSubmission",
						type: "ForcedSubmission",
						aura: KDBaseRed, auraSprite: "Null",
						power: 1,
						duration: 2,
						text: " ",
						tags: ["CursedSubmission"],
					});
				}
			}
		},
	},
	"calcDisplayDamage": {
		"BoostDamage": (e, _item, data) => {
			if (KDCheckPrereq(null, e.prereq, e, data)) {
				data.buffdmg = Math.max(0, data.buffdmg + e.power);
			}
		},
		"AmpDamage": (e, _item, data) => {
			if (KDCheckPrereq(null, e.prereq, e, data)) {
				data.buffdmg = Math.max(0, data.buffdmg + (KinkyDungeonPlayerDamage.damage || 0) * e.power);
			}
		},
	},
	"remove": {
		"slimeStop": (_e, item, data) => {
			if (data.item === item) KDEventData.SlimeLevel = 0;
		},
		"unlinkItem": (e, item, data) => {
			if (data.item === item && !data.add && !data.shrine) {
				console.log("Deprecated function");
				console.log(Event, e, item, data);
				console.trace();
			}
		},
	},
	"postUnlock": {
		"RequireLocked": (_e, item, data) => {
			if (data.item == item && !item.lock && !item.curse) {
				KinkyDungeonRemoveRestraintSpecific(item, true, false, false);
				KinkyDungeonSendTextMessage(4, TextGet("KinkyDungeonRemoveCuffsNoLock")
					.replace("RSTNME", TextGet("Restraint" + item.name)), KDBaseLightGreen, 2);
			}
		},
	},
	"postRemoval": {
		"replaceItem": (e, item, data) => {
			if (data.Character != KinkyDungeonPlayer) return;
			if (data.item === item && !data.add && !data.shrine && e.list
				&& (!e.requireFlag || KinkyDungeonFlags.get(e.requireFlag)
				)
			) {
				let added = false;
				for (let restraint of e.list) {
					if (KinkyDungeonAddRestraintIfWeaker(KinkyDungeonGetRestraintByName(restraint),
						e.power, true,
						e.keepLock ? item.lock : e.lock, data.keep, undefined, undefined, item.faction)) {
						added = true;
					}
				}
				if (added) {
					KinkyDungeonSendTextMessage(5, TextGet(e.msg)
						.replace("RSTNME", TextGet("Restraint" + item.name)), KDBaseWhite, 2);
				}
			}
		},
		"RequireHogtie": (_e, item, data) => {
			if (data.Character != KinkyDungeonPlayer) return;
			if (!data.add && data.item !== item && KDRestraint(item).Group) {
				let upper = false;
				let lower = false;
				for (let inv of KinkyDungeonAllRestraint()) {
					if (KDRestraint(inv).shrine && (KDRestraint(inv).shrine.includes("HogtieUpper"))) {
						upper = true;
						break;
					} else if (inv.dynamicLink) {
						let link = inv.dynamicLink;
						// Recursion thru to make sure we have an armbinder buried in there... somewhere
						for (let i = 0; i < 20; i++) {
							if (link && KDRestraint(link).shrine && (KDRestraint(link).shrine.includes("HogtieUpper"))) {
								upper = true;
								break;
							}
							if (link.dynamicLink) link = link.dynamicLink;
							else i = 200;
						}
					}
				}

				for (let inv of KinkyDungeonAllRestraint()) {
					if (KDRestraint(inv).shrine && (KDRestraint(inv).shrine.includes("HogtieLower"))) {
						lower = true;
						break;
					} else if (inv.dynamicLink) {
						let link = inv.dynamicLink;
						// Recursion thru to make sure we have an armbinder buried in there... somewhere
						for (let i = 0; i < 20; i++) {
							if (link && KDRestraint(link).shrine && (KDRestraint(link).shrine.includes("HogtieLower"))) {
								lower = true;
								break;
							}
							if (link.dynamicLink) link = link.dynamicLink;
							else i = 200;
						}
					}
				}
				if (!upper || !lower) {
					KinkyDungeonRemoveRestraintSpecific(item, false, false, false);
					KinkyDungeonSendTextMessage(4, TextGet("KinkyDungeonRemoveHogtie"), KDBaseLightGreen, 2);
				}
			}
		},

		"RequireNeoBelt": (_e, item, data) => {
			if (data.Character != KinkyDungeonPlayer) return;
			if (!data.add && data.item !== item && KDRestraint(item).Group) {
				let cuffsbase = false;
				for (let inv of KinkyDungeonAllRestraint()) {
					if (KDRestraint(inv).shrine && (KDRestraint(inv).shrine.includes("NeoBelt"))) {
						cuffsbase = true;
						break;
					} else if (inv.dynamicLink) {
						let link = inv.dynamicLink;
						// Recursion thru to make sure we have an armbinder buried in there... somewhere
						for (let i = 0; i < 20; i++) {
							if (link && KDRestraint(link).shrine && (KDRestraint(link).shrine.includes(
								"NeoBelt"))) {
								cuffsbase = true;
								break;
							}
							if (link.dynamicLink) link = link.dynamicLink;
							else i = 200;
						}
					}
				}
				if (!cuffsbase) {
					KinkyDungeonRemoveRestraintSpecific(item, false, false, false);
					KinkyDungeonSendTextMessage(4, TextGet("KinkyDungeonRemoveBelt"), KDBaseLightGreen, 2);
				}
			}
		},
		"RequireBaseArmCuffs": (_e, item, data) => {
			if (data.Character != KinkyDungeonPlayer) return;
			if (!data.add && data.item !== item && KDRestraint(item).Group) {
				let cuffsbase = false;
				for (let inv of KinkyDungeonAllRestraint()) {
					if (KDRestraint(inv).shrine && (KDRestraint(inv).shrine.includes("ArmCuffsBase"))) {
						cuffsbase = true;
						break;
					} else if (inv.dynamicLink) {
						let link = inv.dynamicLink;
						// Recursion thru to make sure we have an armbinder buried in there... somewhere
						for (let i = 0; i < 20; i++) {
							if (link && KDRestraint(link).shrine && (KDRestraint(link).shrine.includes("ArmCuffsBase"))) {
								cuffsbase = true;
								break;
							}
							if (link.dynamicLink) link = link.dynamicLink;
							else i = 200;
						}
					}
				}
				if (!cuffsbase) {
					KinkyDungeonRemoveRestraintSpecific(item, false, false, false);
					KinkyDungeonSendTextMessage(4, TextGet("KinkyDungeonRemoveCuffs"), KDBaseLightGreen, 2);
				}
			}
		},
		"RequireTag": (e, item, data) => {
			if (data.Character != KinkyDungeonPlayer) return;
			if (!data.add && data.item !== item && KDRestraint(item).Group) {
				let cuffsbase = false;
				for (let inv of KinkyDungeonAllRestraint()) {
					if (KDRestraint(inv).shrine && (KDRestraint(inv).shrine.includes(e.requiredTag))) {
						cuffsbase = true;
						break;
					} else if (inv.dynamicLink) {
						let link = inv.dynamicLink;
						// Recursion thru to make sure we have an armbinder buried in there... somewhere
						for (let i = 0; i < 20; i++) {
							if (link && KDRestraint(link).shrine && (KDRestraint(link).shrine.includes(e.requiredTag))) {
								cuffsbase = true;
								break;
							}
							if (link.dynamicLink) link = link.dynamicLink;
							else i = 200;
						}
					}
				}
				if (!cuffsbase) {
					KinkyDungeonRemoveRestraintSpecific(item, false, false, false);
					KinkyDungeonSendTextMessage(4, TextGet("KinkyDungeonRemoveCuffs" + e.requiredTag), KDBaseLightGreen, 2);
				}
			}
		},
		"RequireCollar": (_e, item, data) => {
			if (data.Character != KinkyDungeonPlayer) return;
			if (!data.add && data.item !== item && KDRestraint(item).Group) {
				let collar = false;
				if (data.item && KDRestraint(data.item)?.Group == "ItemNeck") {
					KinkyDungeonPlayerTags = KinkyDungeonUpdateRestraints(); // We update the restraints but no time drain on batteries, etc
					KDEntityRestraintMetadata.set(KDPlayer().id, KDUpdateRestraintMetadata(KDPlayer().id, 0));
				}
				if (KinkyDungeonPlayerTags.get("Collars")) collar = true;
				if (!collar) {
					KinkyDungeonRemoveRestraint(KDRestraint(item).Group, true, false, false, undefined, undefined, data.Remover);
				}
			}
		},
		"RequireBaseAnkleCuffs": (_e, item, data) => {
			if (data.Character != KinkyDungeonPlayer) return;
			if (!data.add && data.item !== item && KDRestraint(item).Group) {
				let cuffsbase = false;
				for (let inv of KinkyDungeonAllRestraint()) {
					if (KDRestraint(inv).shrine && (KDRestraint(inv).shrine.includes("AnkleCuffsBase"))) {
						cuffsbase = true;
						break;
					} else if (inv.dynamicLink) {
						let link = inv.dynamicLink;
						// Recursion thru to make sure we have an armbinder buried in there... somewhere
						for (let i = 0; i < 20; i++) {
							if (link && KDRestraint(link).shrine && (KDRestraint(link).shrine.includes("AnkleCuffsBase"))) {
								cuffsbase = true;
								break;
							}
							if (link.dynamicLink) link = link.dynamicLink;
							else i = 200;
						}
					}
				}
				if (!cuffsbase) {
					KinkyDungeonRemoveRestraintSpecific(item, false, false, false);
					KinkyDungeonSendTextMessage(4, TextGet("KinkyDungeonRemoveCuffs"), KDBaseLightGreen, 2);
				}
			}
		},
		"RequireSaddle": (_e, item, data) => {
			if (data.Character != KinkyDungeonPlayer) return;
			if (!data.add && data.item !== item && KDRestraint(item).Group) {
				let cuffsbase = false;
				for (let inv of KDGetEntityRestraintList(KDPlayer(), true)) {
					if (KDRestraint(inv).shrine && (KDRestraint(inv).shrine.includes("Saddles"))) {
						cuffsbase = true;
						break;
					}
				}
				if (!cuffsbase) {
					KinkyDungeonRemoveRestraintSpecific(item, false, false, false);
					KinkyDungeonSendTextMessage(4, TextGet("KinkyDungeonRemoveSaddleLink"), KDBaseLightGreen, 2);
				}
			}
		},
		"RequireBaseLegCuffs": (_e, item, data) => {
			if (data.Character != KinkyDungeonPlayer) return;
			if (!data.add && data.item !== item && KDRestraint(item).Group) {
				let cuffsbase = false;
				for (let inv of KinkyDungeonAllRestraint()) {
					if (KDRestraint(inv).shrine && (KDRestraint(inv).shrine.includes("LegCuffsBase"))) {
						cuffsbase = true;
						break;
					} else if (inv.dynamicLink) {
						let link = inv.dynamicLink;
						// Recursion thru to make sure we have an armbinder buried in there... somewhere
						for (let i = 0; i < 20; i++) {
							if (link && KDRestraint(link).shrine && (KDRestraint(link).shrine.includes("LegCuffsBase"))) {
								cuffsbase = true;
								break;
							}
							if (link.dynamicLink) link = link.dynamicLink;
							else i = 200;
						}
					}
				}
				if (!cuffsbase) {
					KinkyDungeonRemoveRestraintSpecific(item, false, false, false);
					KinkyDungeonSendTextMessage(4, TextGet("KinkyDungeonRemoveCuffs"), KDBaseLightGreen, 2);
				}
			}
		},
		"collarModule": (_e, item, data) => {
			if (data.Character != KinkyDungeonPlayer) return;
			if (!data.add && data.item !== item && KDRestraint(item).Group) {
				let collar = false;
				for (let inv of KinkyDungeonAllRestraint()) {
					if (KDRestraint(inv).shrine && (KDRestraint(inv).shrine.includes("Collars"))) {
						collar = true;
						break;
					} else if (inv.dynamicLink) {
						let link = inv.dynamicLink;
						// Recursion thru to make sure we have a collar buried in there... somewhere
						for (let i = 0; i < 30; i++) {
							if (link && KDRestraint(link).shrine && (KDRestraint(link).shrine.includes("Collars"))) {
								collar = true;
								break;
							}
							if (link.dynamicLink) link = link.dynamicLink;
							else i = 30;
						}
					}
				}
				if (!collar) {
					KinkyDungeonRemoveRestraint(KDRestraint(item).Group, true, false, false);
					KinkyDungeonSendTextMessage(4, TextGet("KinkyDungeonRemoveCollarModule"), KDBaseLightGreen, 2);
				}
			}
		},
		"armbinderHarness": (_e, item, data) => {
			if (data.Character != KinkyDungeonPlayer) return;
			if (!data.add && data.item !== item && KDRestraint(item).Group) {
				let armbinder = false;
				for (let inv of KinkyDungeonAllRestraint()) {
					if (KDRestraint(inv).shrine && (KDRestraint(inv).shrine.includes("Armbinders") || KDRestraint(inv).shrine.includes("Boxbinders"))) {
						armbinder = true;
						break;
					} else if (inv.dynamicLink) {
						let link = inv.dynamicLink;
						// Recursion thru to make sure we have an armbinder buried in there... somewhere
						for (let i = 0; i < 10; i++) {
							if (link && KDRestraint(link).shrine && (KDRestraint(link).shrine.includes("Armbinders") || KDRestraint(link).shrine.includes("Boxbinders"))) {
								armbinder = true;
								break;
							}
							if (link.dynamicLink) link = link.dynamicLink;
							else i = 10;
						}
					}
				}
				if (!armbinder) {
					KinkyDungeonRemoveRestraint(KDRestraint(item).Group, true, false, false);
					KinkyDungeonSendTextMessage(4, TextGet("KinkyDungeonRemoveArmbinderHarness"), KDBaseLightGreen, 2);
				}
			}
		}
	},
	"tryOrgasm": {
		"CursedDenial": (e, _item, data) => {
			if (KinkyDungeonStatWill > 0.1) {
				if (data.auto <= 1)
					KDChangeWill("stardust", "curse", "tryOrgasm", -e.power);
			} else {
				data.chance *= 0;
			}
		},
		"DivineBelt": (_e, _item, data) => {
			data.chance *= 0;
			KinkyDungeonEndVibration();
			KinkyDungeonSendTextMessage(6, TextGet("KDDivineBeltDeny"), "#ffff88", 4);
		},
		"DivineBelt2": (_e, _item, data) => {
			data.chance *= 0;
			KinkyDungeonSendTextMessage(6, TextGet("KDDivineBelt2Deny"), "#ffff88", 4);
		},
		"ForcedOrgasmPower": (e, item, data) => {
			if (KDGameData.CurrentVibration) {
				let locations = KDSumVibeLocations();
				if (KDGetVibeLocation(item)?.some((str) => {
					return locations.includes(str);
				}))
					data.eventBonus += e.power;
			}
		},
		"ForcedOrgasmMin": (e, item, data) => {
			if (KDGameData.CurrentVibration) {
				let locations = KDSumVibeLocations();
				if (KDGetVibeLocation(item)?.some((str) => {
					return locations.includes(str);
				}))
					if (data.amount < e.power) {
						data.amount = e.power;
						KinkyDungeonSendTextMessage(6, TextGet("KDForcedOrgasmMin"), "#ffaaaa", 5);
					}
			}

		},
	},
	"hit": {
		"linkItem": (e, item, data) => {
			if ((data.attack && data.attack.includes("Bind") && (!data.enemy || data.enemy.Enemy.bound) && !data.attack.includes("Suicide"))) {
				KDLinkItemEvent(e, item, data);
			}
		},
		PuppetStringsTransfer: (e, item, data) => {
			let player = KDPlayer();
			if (player?.leash?.restraintID == item.id) {
				if (data.enemy?.Enemy?.tags?.dressmaker) {
					player.leash.entity = data.enemy.id;
				}
			}
		},
	},
	"beforePlayerDamage": {
		"RemoveOnDmg": (e, item, data) => {
			let t = data.type;
			if (KDDamageEquivalencies[data.type]) t = KDDamageEquivalencies[data.type];
			if (data.type && t == e.damage && data.dmg) {
				if (!e.power || data.dmg >= e.power) {
					// Increase damage count
					let count = KDItemDataQuery(item, e.kind) || 0;
					count = count + Math.max((data.dmg * (e.mult || 1)) || 1, 1);
					KDItemDataSet(item, e.kind, count);
					// Evaluate damage count
					if (!e.count || count >= e.count) {
						let inventoryAs = item.inventoryVariant || item.name || (KDRestraint(item).inventoryAs);
						item.curse = undefined;
						if (inventoryAs && KinkyDungeonRestraintVariants[inventoryAs]) {
							KinkyDungeonRestraintVariants[inventoryAs].curse = undefined;
						}
						KinkyDungeonLock(item, "");
						KinkyDungeonSendTextMessage(5, TextGet("KDRemoveOnDmgType").replace("RESTRAINTNAME", TextGet("Restraint" + item.name)), KDBaseLightGreen, 2);
					} else {
						KinkyDungeonSendTextMessage(5, TextGet("KDRemoveOnDmgTypePartial").replace("RESTRAINTNAME", TextGet("Restraint" + item.name)), KDBaseLightGreen, 2);
					}
				}
			}
		},
		"bounce": (e, item, data) => {
			if (data.type && data.type != "pierce" && data.type != "glue" && !KinkyDungeonTeaseDamageTypes.includes(data.type) && data.dmg) {
				let chance = e.chance ? e.chance * data.dmg : 1.0;
				if (item && KDRandom() < chance) {
					let prereq = KDEventPrereq(e.requiredTag);
					if (prereq) {
						let point = KinkyDungeonGetNearbyPoint(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, true, undefined, true, true);
						if (point && !KinkyDungeonEnemyAt(point.x, point.y)) {
							KDMovePlayer(point.x, point.y, false, false, true, true);
							KinkyDungeonSendTextMessage(5, TextGet("KDBubbleBounce"), KDBaseWhite, 2);

						}
						if (KDSoundEnabled() && e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg");
					}
				}
			}
		},
		"linkItemOnDamageType": (e, item, data) => {
			if (data.type && data.type == e.damage && data.dmg) {
				let subMult = 1;
				let chance = e.chance ? e.chance : 1.0;
				if (item && (e.restraint || KDRestraint(item).Link) && KDRandom() < chance * subMult) {
					let prereq = KDEventPrereq(e.requiredTag);
					if (prereq) {
						let newRestraint = KinkyDungeonGetRestraintByName(e.restraint || KDRestraint(item).Link);
						//KinkyDungeonLinkItem(newRestraint, item, item.tightness, "");
						if (
							KinkyDungeonAddRestraintIfWeaker(newRestraint, item.tightness, true, "", false, undefined, undefined, item.faction, true)) {
							if (KDSoundEnabled() && e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg");
						}

					}
				}
			}
		},
		"lockItemOnDamageType": (e, item, data) => {
			if (data.type && data.type == e.damage && data.dmg && !KDGetCurse(item)) {
				let subMult = 1;
				let chance = e.chance ? e.chance : 1.0;
				if (item && KinkyDungeonGetLockMult(e.lock) > KinkyDungeonGetLockMult(item.lock) && KDRandom() < chance * subMult) {
					let prereq = KDEventPrereq(e.requiredTag);
					if (prereq) {
						KinkyDungeonLock(item, e.lock);
					}
				}
			}
		},
	},
	"apply": {
		"FilterLayer": (e, item, data) => {
			if (item?.id == data.item?.id) {
				data.Filters[e.kind] = e.filter;
			}
		},
	},
	"missPlayer": {
		"EnergyCost": (e, _item, _data) => {
			if (e.energyCost && KinkyDungeonStatMana < KinkyDungeonStatManaMax - 0.01) KDChangeCharge(_item.name, "restraint", "missPlayer", - e.energyCost);
		}
	},
	"missEnemy": {
		"EnergyCost": (e, _item, _data) => {
			if (e.energyCost && KinkyDungeonStatMana < KinkyDungeonStatManaMax - 0.01) KDChangeCharge(_item.name, "restraint", "missEnemy", - e.energyCost);
		}
	},
	"calcEvasion": {
		"HandsFree": (e, _item, data) => {
			if (data.flags.KDEvasionHands) {
				data.flags.KDEvasionHands = false;
				if (data.cost && e.energyCost && KinkyDungeonStatMana < KinkyDungeonStatManaMax - 0.01) KDChangeCharge(_item.name, "restraint", "enemyEvade", - e.energyCost);
			}
		},
		"ArmsFree": (e, _item, data) => {
			if (data.flags.KDEvasionArms) {
				data.flags.KDEvasionArms = false;
				if (data.cost && e.energyCost && KinkyDungeonStatMana < KinkyDungeonStatManaMax - 0.01) KDChangeCharge(_item.name, "restraint", "enemyEvade", - e.energyCost);
			}
		},
		"BlindFighting": (e, _item, data) => {
			if (data.flags.KDEvasionSight) {
				data.flags.KDEvasionSight = false;
				if (data.cost && e.energyCost && KinkyDungeonStatMana < KinkyDungeonStatManaMax - 0.01) KDChangeCharge(_item.name, "restraint", "enemyEvade", - e.energyCost);
			}
		}
	},
	"beforePlayerAttack": {
		"BoostDamage": (e, _item, data) => {
			if (KDCheckPrereq(data.target, e.prereq, e, data)) {
				data.buffdmg = Math.max(0, data.buffdmg + e.power);
				if (e.energyCost) KDChangeCharge(_item.name, "restraint", "attack", - e.energyCost);
			}
		},
		"AmpDamage": (e, _item, data) => {
			if (KDCheckPrereq(data.target, e.prereq, e, data)) {
				data.buffdmg = Math.max(0, data.buffdmg + (data.Damage?.damage || KinkyDungeonPlayerDamage.damage || 0) * e.power);
				if (e.energyCost) KDChangeCharge(_item.name, "restraint", "attack", - e.energyCost);
			}
		},
	},
	"beforeDamage": {
		"ModifyDamageFlat": (e, _item, data) => {
			if (data.damage > 0) {
				if (!e.chance || KDRandom() < e.chance) {
					data.damage = Math.max(data.damage + e.power, 0);
					if (e.energyCost) KDChangeCharge(_item.name, "restraint", "playerDmg", - e.energyCost);
				}
			}
		},
	},
	"beforeDamageEnemy": {
		"MultiplyDamageStealth": (e, _item, data) => {
			if (data.dmg > 0 && data.enemy && KDHostile(data.enemy) && !data.enemy.aware) {
				if (!e.chance || KDRandom() < e.chance) {
					let dmg = Math.max(0, Math.min(data.enemy.hp, data.dmg));
					if (e.energyCost && e.power > 1) KDChangeCharge(_item.name, "restraint", "enemyDmg", - e.energyCost * dmg * (e.power - 1));
					data.dmg = Math.max(data.dmg * e.power, 0);
				}
			}
		},
		"AddDamageStealth": (e, _item, data) => {
			if (data.dmg > 0 && data.enemy && KDHostile(data.enemy) && !data.enemy.aware) {
				if (!e.chance || KDRandom() < e.chance) {
					if (e.energyCost && e.power > 1) KDChangeCharge(_item.name, "restraint", "enemyDmg", - e.energyCost * Math.max(0, data.dmg * (1 + e.power)));
					data.dmg = Math.max(data.dmg * (1 + e.power), 0);
				}
			}
		},
		"MultiplyDamageStatus": (e, _item, data) => {
			if (data.dmg > 0 && data.enemy && KDHostile(data.enemy) && (KinkyDungeonHasStatus(data.enemy))) {
				if (!e.chance || KDRandom() < e.chance) {
					let dmg = Math.max(0, Math.min(data.enemy.hp, data.dmg));
					if (e.energyCost && e.power > 1) KDChangeCharge(_item.name, "restraint", "enemyDmg", - e.energyCost * dmg * (e.power - 1));
					data.dmg = Math.max(data.dmg * e.power, 0);
				}
			}
		},
		"MultiplyDamageMagic": (e, _item, data) => {
			if (data.dmg > 0 && data.incomingDamage && !KinkyDungeonMeleeDamageTypes.includes(data.incomingDamage.type)) {
				if (!e.chance || KDRandom() < e.chance) {
					let dmg = Math.max(0, Math.min(data.enemy.hp, data.dmg));
					if (e.energyCost && e.power > 1) KDChangeCharge(_item.name, "restraint", "enemyDmg", - e.energyCost * dmg * (e.power - 1));
					data.dmg = Math.max(data.dmg * e.power, 0);
				}
			}
		}
	},
	"calcSneak": {
		FactionStealth: (e, _item, data) => {
			if (data.enemy && (!e.kind || KDGetFaction(data.enemy) == e.kind)) {
				data.sneakThreshold += e.power || 0;
				data.visibility *= e.mult != undefined ? e.mult : 1;
			}
		}

	},
	"defeat": {
		"linkItem": (e, item, _data) => {
			if (item && (e.restraint || KDRestraint(item).Link) && (KDRandom() < e.chance)) {
				let newRestraint = KinkyDungeonGetRestraintByName(e.restraint || KDRestraint(item).Link);
				KinkyDungeonAddRestraintIfWeaker(newRestraint, item.tightness, true, "", false, undefined, undefined, item.faction, true);
				//KinkyDungeonLinkItem(newRestraint, item, item.tightness, "");
			}
		},
		"Kittify": (_e, item, _data) => {
			// get defeat, upgrade suit
			KinkyDungeonRemoveRestraint("ItemArms", false, false, true, false);
			KinkyDungeonAddRestraintIfWeaker(KinkyDungeonGetRestraintByName("KittyPetSuit"), 15, undefined, undefined, undefined, undefined, undefined, item.faction, true);
			// leash if collared
			let collared = KinkyDungeonPlayerTags.get("Collars");
			if (collared != undefined) {
				KinkyDungeonAddRestraintIfWeaker(KinkyDungeonGetRestraintByName("BasicLeash"), 1, false, "Red", undefined, undefined, undefined, item.faction, true);
			}
		},
	},
	"struggle": {
		"crotchrope": (_e, _item, data) => {
			if (data.restraint && KDRestraint(data.restraint)?.crotchrope
				&& (data.struggleType === "Struggle" || data.struggleType === "Remove")) {
				KDChangeDistraction("player", "crotchrope", "struggle", 0.5, false, 0.2);
				KinkyDungeonSendTextMessage(3, TextGet("KinkyDungeonCrotchRope").replace("RestraintName", TextGet("Restraint" + data.restraint.name)), "pink", 3);
			}
		},
		"VibeOnStruggle": (e, item, data) => {
			if ((!e.chance || KDRandom() < e.chance) && data.struggleType === "Struggle") {
				if (e.msg && (e.always || !KDGameData.CurrentVibration)) KinkyDungeonSendTextMessage(1, TextGet(e.msg).replace("[RESTRAINTNAME]", TextGet("Restraint" + item.name)), "#aaaaaa", 1);

				KinkyDungeonSendEvent("punish", Object.assign({
					item: item,
					type: "struggle",
					kind: e.kind || "low",
				}, data));
				if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
			}
		},
		"celestialRopePunish": (_e, item, data) => {
			if (data.restraint && item === data.restraint) {
				KDChangeDistraction("celestial", "restraint", "struggle", 3);
				KDChangeMana("celestial", "restraint", "struggle", -1);
				KinkyDungeonStatBlind = Math.max(KinkyDungeonStatBlind + 1, 2);

				if (!StandalonePatched)
					for (let A = 0; A < KinkyDungeonPlayer.Appearance.length; A++) {
						if (KinkyDungeonPlayer.Appearance[A].Asset.Group.Name === "Eyes" || KinkyDungeonPlayer.Appearance[A].Asset.Group.Name === "Eyes2") {
							let property = KinkyDungeonPlayer.Appearance[A].Property;
							if (!property || property.Expression !== "Surprised") {
								KinkyDungeonPlayer.Appearance[A].Property = { Expression: "Surprised" };
								KDRefresh = true;
							}
						}
					}
				KinkyDungeonSendTextMessage(5, TextGet("KinkyDungeonCelestialPunish" + Math.floor(KDRandom() * 3)), KDBaseRed, 2);
			}
		},
		"crystalPunish": (_e, item, data) => {
			if (data.restraint && item === data.restraint) {
				KDChangeDistraction("crystal", "restraint", "punish", 1, false, 0.1);
				KinkyDungeonSendTextMessage(5, TextGet("KinkyDungeonCrystalPunish" + Math.floor(KDRandom() * 3)), KDBaseRed, 2);
			}
		},
		"PunishPlayer": (e, item, data) => {
			if (data.restraint && item === data.restraint) {
				if (KDRandom() < e.chance || (KDGameData.WarningLevel > (e.count || 2) && KDRandom() < e.warningchance)) {
					if (KDEntityBuffedStat(KDPlayer(), "ResistCharm")) {
						KinkyDungeonSendTextMessage(7, TextGet("KinkyDungeonPunishPlayerResist")
						.replace("RESTRAINTNAME", TextGet("Restraint" + item.name))
						,"#f339a9", 3);
						KDGameData.WarningLevel += 1;
						return false;
					}  
					if (e.stun && KDGameData.WarningLevel > (e.count || 2)) {
						KinkyDungeonStatBlind = Math.max(KinkyDungeonStatBlind, e.stun);
						KDGameData.MovePoints = Math.max(-1, KDGameData.MovePoints - 1); // This is to prevent stunlock while slowed heavily
					}
					KDGameData.WarningLevel += 1;
					KinkyDungeonDealDamage({ damage: e.power, type: e.damage });
					KinkyDungeonSendTextMessage(5, TextGet((e.msg ? e.msg : "KinkyDungeonPunishPlayer") + (KDGameData.WarningLevel > (e.count || 2) ? "Harsh" : "")).replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseOrange, 2);
					if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
				}
			}
		}
	},
	"beforeStruggleCalc": {
		"UniversalSolvent": (e, item, data) => {
			if (item == data.restraint && (
				data.struggleType == "Struggle"
				||
				data.struggleType == "Cut"
			)) {
				data.escapePenalty -= e.power;
			}
		},
		"StruggleManaBonus": (e, item, data) => {
			if (item == data.restraint) {
				let bonus = KDGetManaBonus(e.mult, e.power, e.threshold, e.threshold, e.threshold);

				data.escapeChance += bonus;

				if (!data.query) {
					let msg = e.msg ? e.msg : ("KDStruggleMana" + (bonus >= 0 ? "Bonus" : "Penalty"));
					if (msg) {
						KinkyDungeonSendTextMessage(5, TextGet(msg).replace("RestraintName", TextGet("Restraint" + data.restraint.name)), bonus > 0 ? KDBaseMint : KDBaseRed, 2);
					}
				}
			}
		},
		"boostWater": (e, item, data) => {
			if (item == data.restraint && KinkyDungeonPlayerBuffs.Drenched && KinkyDungeonPlayerBuffs.Drenched.duration > 0) {
				data.escapeChance += e.power;

				if (!data.query) {
					let msg = e.msg ? e.msg : "KinkyDungeonDrenchedSlimeBuff";
					if (msg) {
						KinkyDungeonSendTextMessage(5, TextGet(msg).replace("RestraintName", TextGet("Restraint" + data.restraint.name)), KDBaseLightGreen, 2);
					}
				}
			}
		},
		"ShockForStruggle": (e, item, data) => {
			if (!data.query) {
				if (data.struggleType === "Struggle") {
					if (KDRandom() < e.chance || (KDGameData.WarningLevel > (e.count || 2) && KDRandom() < e.warningchance) || data.group == "ItemNeck") {

						data.escapePenalty += e.bind ? e.bind : 0.1;
						KDGameData.WarningLevel += 1;
						if (KinkyDungeonStatsChoice.get("Estim")) {
							if (e.stun && KDGameData.WarningLevel > (e.count || 2)) {
								KDChangeDistraction("shock", "restraint", "punish", 5, false, 0.5);
								KDGameData.MovePoints = Math.max(-1, KDGameData.MovePoints - 1); // This is to prevent stunlock while slowed heavily
							}
							KinkyDungeonDealDamage({ damage: e.power, type: "estim", src: "shock", srctype: "restraint", srctrig: "struggle" },);
							KinkyDungeonSendTextMessage(5, TextGet((e.msg ? e.msg : "KinkyDungeonPunishPlayerEstim") + (KDGameData.WarningLevel > (e.count || 2) ? "Harsh" : "")).replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseOrange, 2);
							if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/Estim.ogg");
						} else {
							if (e.stun && KDGameData.WarningLevel > (e.count || 2)) {
								KinkyDungeonStatBlind = Math.max(KinkyDungeonStatBlind, e.stun);
								KDGameData.MovePoints = Math.max(-1, KDGameData.MovePoints - 1); // This is to prevent stunlock while slowed heavily
							}
							KinkyDungeonDealDamage({ damage: e.power, type: e.damage, src: "shock", srctype: "restraint", srctrig: "struggle" });
							KinkyDungeonSendTextMessage(5, TextGet((e.msg ? e.msg : "KinkyDungeonPunishPlayer") + (KDGameData.WarningLevel > (e.count || 2) ? "Harsh" : "")).replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseOrange, 2);
							if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
						}

					}
				}
			}
		},
		"elbowCuffsBlock": (e, item, data) => {

			if (data.restraint && item != data.restraint && !(KinkyDungeonHasGhostHelp() || KinkyDungeonHasAllyHelp()) && KDRestraint(data.restraint).shrine.includes("ArmCuffsBase")) {
				data.escapePenalty += e.power ? e.power : 1.0;
				if (!data.query)
					KinkyDungeonSendTextMessage(10, TextGet("KDElbowCuffsBlock" + Math.floor(KDRandom() * 3)), KDBaseRed, 2);
			}
		},
		"vibeStruggle": (_e, item, data) => {
			if (KinkyDungeonHasCrotchRope && !KinkyDungeonPlayerTags.get("ChastityLower") && data.restraint && item == data.restraint && !(KinkyDungeonHasGhostHelp() || KinkyDungeonHasAllyHelp()) && (KinkyDungeonIsHandsBound(false, false, 0.45) || KinkyDungeonIsArmsBound())) {
				data.escapePenalty += data.escapeChance;
				if (!data.query)
					KinkyDungeonSendTextMessage(10, TextGet("KDCrotchRopeBlock" + Math.floor(KDRandom() * 3)), KDBaseRed, 2);
			}
		},
		"struggleDebuff": (e, item, data) => {
			if (e.StruggleType == data.struggleType && data.restraint && item != data.restraint && KDRestraint(data.restraint)?.shrine?.includes(e.requiredTag)) {
				data.escapePenalty += e.power;
				if (!data.query)
					if (e.msg)
						KinkyDungeonSendTextMessage(2, TextGet(e.msg), KDBaseRed, 2);
			}
		},
		"obsidianDebuff": (e, item, data) => {
			if (data.restraint && data.struggleType === "Struggle" && item != data.restraint && !(KinkyDungeonHasGhostHelp() || KinkyDungeonHasAllyHelp()) && KDRestraint(data.restraint).shrine.includes("Obsidian")) {
				data.escapePenalty += e.power ? e.power : 0.075;
				if (!data.query)
					KinkyDungeonSendTextMessage(5, TextGet("KDObsidianDebuff" + Math.floor(KDRandom() * 3)), "#8800aa", 2, true);
			}
		},
		"latexDebuff": (e, item, data) => {
			if (data.restraint && data.struggleType === "Struggle" && item != data.restraint && KDRestraint(data.restraint).shrine.includes("Latex")) {
				data.escapePenalty += e.power ? e.power : 0.075;
				if (!data.query)
					KinkyDungeonSendTextMessage(5, TextGet("KDLatexDebuff" + Math.floor(KDRandom() * 3)), "#38a2c3", 2, true);
			}
		},
		"saddleDebuff": (e, item, data) => {
			if (data.restraint && (data.struggleType === "Struggle" || data.struggleType === "Remove") && item != data.restraint
				&& KDRestraint(data.restraint).shrine.includes("Saddles")) {
				data.escapePenalty += e.power ? e.power : 0.075;
				if (!data.query)
					KinkyDungeonSendTextMessage(5, TextGet("KDSaddleDebuff"), KDBaseYellow, 2, true);
			}
		},
		
		"masterworkDebuff": (e, item, data) => {
			if (data.restraint && data.struggleType === "Struggle" && item != data.restraint
				&& KDRestraint(data.restraint).shrine.includes("Masterwork")) {
				data.escapePenalty += e.power ? e.power : 0.075;
				if (!data.query)
					KinkyDungeonSendTextMessage(5, TextGet("KDMasterworkDebuff" + Math.floor(KDRandom() * 3)), "#38a2c3", 2, true);
			}
		},

		"onebardebuff": (e, item, data) => {
			if (data.restraint && data.struggleType === "Struggle" && item == data.restraint
				&& (KDGameData.HeelPower > 0
					|| KDIsOnKnees(KDPlayer())
					|| !KinkyDungeonCanStand(KDPlayer()))) {
				let amt = e.power ? e.power : 0.075;
				if (KDGameData.HeelPower < 10) {
					amt *= KDGameData.HeelPower / 5;
				} else {
					amt *= 2;
				}
				data.escapePenalty += amt;
				if (!data.query)
					KinkyDungeonSendTextMessage(8, 
				TextGet((KDGameData.HeelPower > 0 ? "KDOneBarDebuff" : "KDOneBarDebuffKneel") + Math.floor(KDRandom() * 3)), 
				KDBaseYellow, 2, true);
			}
		},
		


		"ropeDebuff": (e, item, data) => {
			if (data.restraint && data.struggleType === "Struggle" && item != data.restraint && e.requireTags?.some((tag) => { return KDRestraint(data.restraint).shrine.includes(tag); })) {
				data.escapePenalty += e.power ? e.power : 0.075;
				if (!data.query)
					KinkyDungeonSendTextMessage(5, TextGet("KDRopeDebuff" + Math.floor(KDRandom() * 3)).replace("RSTRN", TextGet("Restraint" + item.name)), "#e0af88", 2, true);
			}
		},

		"shadowBuff": (_e, item, data) => {
			if (data.restraint && data.struggleType === "Struggle" && item == data.restraint) {

				let brightness = KinkyDungeonBrightnessGet(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y);
				if (brightness > 4) {
					data.escapeChance += 0.1 * brightness;
					if (!data.query)
						KinkyDungeonSendTextMessage(7, TextGet("KDShadowBuff"), "#99ff99", 2, true);
				}


			}
		},
		"wristCuffsBlock": (e, item, data) => {
			if (data.restraint && item != data.restraint && !(KinkyDungeonHasGhostHelp() || KinkyDungeonHasAllyHelp()) && KDRestraint(data.restraint).shrine.includes("ArmCuffsBase")) {
				data.escapePenalty += e.power ? e.power : 0.075;
				if (!data.query)
					KinkyDungeonSendTextMessage(5, TextGet("KDWristCuffsBlock" + Math.floor(KDRandom() * 3)), KDBaseRed, 2);
			}
		},
	},
	"sprint": {
		"NippleWeights": (e, item, _data) => {
			if (!e.chance || KDRandom() < e.chance * (KinkyDungeonSlowLevel > 1 ? 2 : 1)) {
				if (e.msg) KinkyDungeonSendTextMessage(1, TextGet(e.msg).replace("[RESTRAINTNAME]", TextGet("Restraint" + item.name)), KDBasePink, 1, false, true);

				KDChangeDistraction("nipple", "restraint", "sprint", e.power, true, e.mult || 0.4);

				if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
				return true;
			}
			return false;
		},
		"MotionSensitive": (e, item, data) => {
			if (!e.chance || KDRandom() < e.chance) {
				if (e.msg && (e.always || !KDGameData.CurrentVibration)) KinkyDungeonSendTextMessage(1, TextGet(e.msg).replace("[RESTRAINTNAME]", TextGet("Restraint" + item.name)), "#aaaaaa", 1);

				KinkyDungeonSendEvent("punish", Object.assign({
					item: item,
					type: "sprint",
					kind: e.kind || "low",
				}, data));
				if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
				return true;
			}
			return false;
		},
	},
	"playerAttack": {
		LatexKittyCurse: (e, item, data) => {
			if (data.enemy && !data.miss && !data.disarm) {
				if ((!e.chance || KDRandom() < e.chance) && data.enemy.hp > 0 && !KDHelpless(data.enemy)) {
					
					if ((!e.prereq || KDCheckPrereq(data.enemy, e.prereq))) {
						if ((KDItemDataQuery(item, "LatexKittyCurseHP") || 0) > 0) {
							if (KinkyDungeonFlags.get("latexkittycurse_full") > 0) return;
							KinkyDungeonSetFlag("latexkittycurse_full", 1);
							let dmgDealt = Math.max(e.power,
								KinkyDungeonDamageEnemy(data.enemy, {
									type: e.damage,
									damage: e.power,
									time: e.time,
									bind: e.bind,
									distract: e.distract,
									addBind: e.addBind,
									bindType: e.bindType,
								}, false, e.power <= 0.1, undefined, undefined, KinkyDungeonPlayerEntity, undefined, undefined, data.vulnConsumed));
							KDItemDataSet(item, "LatexKittyCurseHP", 
								Math.max(0, KDItemDataQuery(item, "LatexKittyCurseHP") - dmgDealt));
							let msg = "KDLatexKittyCurseEffect";
							let full = (KDItemDataQuery(item, "LatexKittyCurseHP") || 0) <= 0;
							if (full) {
								msg = "KDLatexKittyCurseEffectFull";
								KinkyDungeonSendTextMessage(7, TextGet(
									"KDLatexKittyCurseEffectFull2"
								), KDBaseBaby, 1);
							}
							KinkyDungeonSendTextMessage(full ? 7 : 3, TextGet(msg, {
								Item: KDGetItemName(item),
								Target: KDGetEnemyTypeName(data.enemy)
							}), KDBaseBaby, 1, !full);
						} else {
							
							if (KinkyDungeonFlags.get("latexkittycurse_par") > 0) return;
							KinkyDungeonSetFlag("latexkittycurse_par", 1);
							Math.max(e.power,
								KinkyDungeonDamageEnemy(data.enemy, {
									type: e.damage,
									damage: e.power * 0.25,
									time: e.time,
									bind: e.bind,
									distract: e.distract,
									addBind: e.addBind,
									bindType: e.bindType,
								}, false, true, undefined, undefined, KinkyDungeonPlayerEntity, undefined, undefined, data.vulnConsumed));
						}
						

					}
				}
			}
		},

		"DestroyDirt": (e, _item, data) => {
			if (data.enemy && !data.miss && !data.disarm && data.enemy.Enemy?.tags?.dirt) {
				if ((!e.chance || KDRandom() < e.chance) && data.enemy.hp > 0 && !KDHelpless(data.enemy)) {
					if (!e.prereq || KDCheckPrereq(data.enemy, e.prereq)) {
						KinkyDungeonDamageEnemy(data.enemy, {
							type: e.damage,
							damage: e.power,
							time: e.time,
							bind: e.bind,
							distract: e.distract,
							addBind: e.addBind,
							bindType: e.bindType,
						}, false, e.power <= 0.1, undefined, undefined, KinkyDungeonPlayerEntity, undefined, undefined, data.vulnConsumed);
					}
				}
			}
		},
		"DestroyMold": (e, _item, data) => {
			if (data.enemy && !data.miss && !data.disarm && data.enemy.Enemy?.tags?.mold) {
				if ((!e.chance || KDRandom() < e.chance) && data.enemy.hp > 0 && !KDHelpless(data.enemy)) {
					if (!e.prereq || KDCheckPrereq(data.enemy, e.prereq)) {
						KinkyDungeonDamageEnemy(data.enemy, {
							type: e.damage,
							damage: e.power,
							time: e.time,
							bind: e.bind,
							distract: e.distract,
							addBind: e.addBind,
							bindType: e.bindType,
						}, false, e.power <= 0.1, undefined, undefined, KinkyDungeonPlayerEntity, undefined, undefined, data.vulnConsumed);
					}
				}
			}
		},
		"ElementalEffect": (e, _item, data) => {
			if (data.enemy && !data.miss && !data.disarm) {
				if ((!e.chance || KDRandom() < e.chance) && data.enemy.hp > 0 && !KDHelpless(data.enemy)) {
					if (!e.prereq || KDCheckPrereq(data.enemy, e.prereq)) {
						KinkyDungeonDamageEnemy(data.enemy, {
							type: e.damage,
							damage: e.power,
							time: e.time,
							bind: e.bind,
							distract: e.distract,
							addBind: e.addBind,
							bindType: e.bindType,
						}, false, e.power <= 0.1, undefined, undefined, KinkyDungeonPlayerEntity, undefined, undefined, data.vulnConsumed);
					}
				}
			}
		},
		"ElementalEcho": (e, _item, data) => {
			if (data.enemy && !data.miss && !data.disarm) {
				if ((!e.chance || KDRandom() < e.chance) && data.enemy.hp > 0 && !KDHelpless(data.enemy)) {
					if (!e.prereq || KDCheckPrereq(data.enemy, e.prereq)) {
						KinkyDungeonDamageEnemy(data.enemy, {
							type: e.damage,
							damage: e.power * (data.damage.damage || KinkyDungeonPlayerDamage.damage || 0),
							time: e.time,
							bind: e.bind,
							distract: e.distract,
							addBind: e.addBind,
							bindType: e.bindType,
						}, false, e.power <= 0.1, undefined, undefined, KinkyDungeonPlayerEntity, undefined, undefined, data.vulnConsumed);
					}
				}
			}
		},
		"MotionSensitive": (e, item, data) => {
			if (!e.chance || KDRandom() < e.chance) {
				if (e.msg && (e.always || !KDGameData.CurrentVibration)) KinkyDungeonSendTextMessage(1, TextGet(e.msg).replace("[RESTRAINTNAME]", TextGet("Restraint" + item.name)), "#aaaaaa", 1);

				KinkyDungeonSendEvent("punish", Object.assign({
					item: item,
					type: "attack",
					kind: e.kind || "low",
				}, data));

				if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
				return true;
			}
			return false;
		},
		"NippleWeights": (e, item, _data) => {
			if (!e.chance || KDRandom() < e.chance) {
				if (!KinkyDungeonPlayerDamage?.noHands && KinkyDungeonCanUseWeapon(true, undefined, KinkyDungeonPlayerDamage)) {
					if (e.msg) KinkyDungeonSendTextMessage(1, TextGet(e.msg).replace("[RESTRAINTNAME]", TextGet("Restraint" + item.name)), KDBasePink, 1, false, true);

					KDChangeDistraction("nipple", "restraint", "attack", e.power, true, e.mult || 0.4);

					if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
				}
				return true;
			}
			return false;
		},
		"ShadowHeel": (e, _item, data) => {
			if (data.targetX && data.targetY && !(data.enemy && data.enemy.Enemy && KDAllied(data.enemy))) {
				KinkyDungeonCastSpell(data.targetX, data.targetY, KinkyDungeonFindSpell("HeelShadowStrike", true), undefined, undefined, undefined);
				if (e.energyCost) KDChangeCharge("ancient", "restraint", "attack", - e.energyCost);
			}
		},
		"AlertEnemies": (e, item, data) => {
			if (KDAlertCD < 1 && data.enemy && (!e.chance || KDRandom() < e.chance)) { // (data.damage && data.damage.damage && data.enemy.hp > data.enemy.Enemy.maxhp - data.damage.damage*2 - 1)
				KinkyDungeonAlert = Math.max(KinkyDungeonAlert, e.power);
				KDAlertCD = 5;
				KinkyDungeonSendTextMessage(5, TextGet("KinkyDungeonAlertEnemies").replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseOrange, 2);
				if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
			}
		},
		"PunishPlayer": (e, item, data) => {
			if (item.type === Restraint && data.targetX && data.targetY && data.enemy && !(data.enemy && data.enemy.Enemy && KDAllied(data.enemy)) && (!KinkyDungeonHiddenFactions.has(KDGetFaction(data.enemy)) || KDGetFaction(data.enemy) == "Enemy")) {
				if (KDRandom() < e.chance || (KDGameData.WarningLevel > (e.count || 2) && KDRandom() < e.warningchance)) {
					
					if (KDEntityBuffedStat(KDPlayer(), "ResistCharm")) {
						KinkyDungeonSendTextMessage(7, TextGet("KinkyDungeonPunishPlayerResist")
						.replace("RESTRAINTNAME", TextGet("Restraint" + item.name))
						,"#f339a9", 3);
						KDGameData.WarningLevel += 1;
						return false;
					}  
					if (e.stun && KDGameData.WarningLevel > (e.count || 2)) {
						KinkyDungeonStatBlind = Math.max(KinkyDungeonStatBlind, e.stun);
						KDGameData.MovePoints = Math.max(-1, KDGameData.MovePoints - 1); // This is to prevent stunlock while slowed heavily
					}
					KDGameData.WarningLevel += 1;
					KinkyDungeonDealDamage({ damage: e.power, type: e.damage });
					KinkyDungeonSendTextMessage(5, TextGet((e.msg ? e.msg : "KinkyDungeonPunishPlayer") + (KDGameData.WarningLevel > (e.count || 2) ? "Harsh" : "")).replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseOrange, 2);
					if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
				}
			}
		},
		"cursePunish": (e, item, data) => {
			if (item.type === Restraint && data.targetX && data.targetY && data.enemy && !(data.enemy && data.enemy.Enemy && KDAllied(data.enemy)) && (!KinkyDungeonHiddenFactions.has(KDGetFaction(data.enemy)) || KDGetFaction(data.enemy) == "Enemy")) {
				if (!e.chance || KDRandom() < e.chance) {
					if (KDEntityBuffedStat(KDPlayer(), "ResistCharm")) {
						KinkyDungeonSendTextMessage(7, TextGet("KinkyDungeonPunishPlayerResist")
						.replace("RESTRAINTNAME", TextGet("Restraint" + item.name))
						,"#f339a9", 3);
						return false;
					}  
					if (e.stun) {
						KinkyDungeonStatBlind = Math.max(KinkyDungeonStatBlind, e.stun);
						KDGameData.MovePoints = Math.max(-1, KDGameData.MovePoints - 1); // This is to prevent stunlock while slowed heavily
					}
					KinkyDungeonDealDamage({ damage: e.power, type: e.damage });
					if (!data.cursePunish) {
						KinkyDungeonSendTextMessage(5, TextGet((e.msg ? e.msg : "KinkyDungeonPunishPlayer")).replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseOrange, 2);
						if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
					}
					data.cursePunish = true;
					return true;
				}
			}
			return false;
		},
		"armorNoise": (e, item, data) => {
			if (item.type === Restraint && data.targetX && data.targetY && data.enemy && !data.armorNoise) {
				if (!e.chance || KDRandom() < e.chance) {
					KinkyDungeonMakeNoise(e.dist, KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, true);
					KinkyDungeonSendTextMessage(5, TextGet((e.msg ? e.msg : "KinkyDungeonPunishPlayer")).replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseOrange, 2);
					if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);

					KinkyDungeonSendFloater(KinkyDungeonPlayerEntity, `${TextGet("KDArmorNoise")}`, KDBaseWhite, KDToggles.FastFloaters ? 1 : 2);
					data.armorNoise = true;
					return true;
				}
			}
			return false;
		},
	},
	"calcMiscast": {
		"ReduceMiscastFlat": (e, _item, data) => {
			if (data.miscastChance > 0) {
				data.miscastChance -= e.power;
			}
		}
	},
	"remoteVibe": {
		"RemoteActivatedVibe": (e, item, data) => {
			if (!KinkyDungeonStatsChoice.get("arousalMode")) return;
			if (!KDGameData.CurrentVibration) {
				KinkyDungeonStartVibration(item.name, "tease", KDGetVibeLocation(item), e.power, e.time, undefined, undefined, undefined, undefined, e.edgeOnly);
				KinkyDungeonSendTextMessage(5, TextGet("KinkyDungeonStartVibeRemote").replace("EnemyName", TextGet("Name" + data.enemy)), "pink", 2);
				if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
			}
		}
	},
	"remotePunish": {
		"RemoteActivatedShock": (e, item, data) => {
			const enemy: entity = data.enemy;
			if (!enemy || KDRandom() >= (enemy.Enemy.RemoteControl?.punishRemoteChance || 0.25) || KDEnemyHasFlag(enemy, "remoteShockCooldown") || (e.noLeash && KDGameData.KinkyDungeonLeashedPlayer >= 1)) {
				return;
			}
			// 7 tick cooldown stops it feeling overly spammy
			KinkyDungeonSetEnemyFlag(enemy, "remoteShockCooldown", 7);
			if (KinkyDungeonStatsChoice.get("Estim")) {
				if (e.stun) {
					KDChangeDistraction("shock", "restraint", "punish", 5, false, 0.5);
					KDGameData.MovePoints = Math.max(-1, KDGameData.MovePoints - 1); // This is to prevent stunlock while slowed heavily
				}
				KinkyDungeonDealDamage({ damage: e.power, type: "estim", src: "shock", srctype: "restraint", srctrig: "punish", noInterrupt: !KDHostile(enemy) });
				const msg = TextGet(e.msg ? e.msg : "KinkyDungeonRemoteShockEstim")
					.replace("RestraintName", TextGet(`Restraint${item.name}`))
					.replace("EnemyName", TextGet(`Name${enemy.Enemy.name}`));
				KinkyDungeonSendTextMessage(5, msg, KDBaseOrange, 2);
				if (e.sfx) KinkyDungeonPlaySound(`${KinkyDungeonRootDirectory}/Audio/${"Estim"}.ogg`);
			} else {
				if (e.stun) {
					KinkyDungeonStatBlind = Math.max(KinkyDungeonStatBlind, e.stun);
					KDGameData.MovePoints = Math.max(-1, KDGameData.MovePoints - 1); // This is to prevent stunlock while slowed heavily
				}
				KinkyDungeonDealDamage({ damage: e.power, type: e.damage, noInterrupt: !KDHostile(enemy) });
				const msg = TextGet(e.msg ? e.msg : "KinkyDungeonRemoteShock")
					.replace("RestraintName", TextGet(`Restraint${item.name}`))
					.replace("EnemyName", TextGet(`Name${enemy.Enemy.name}`));
				KinkyDungeonSendTextMessage(5, msg, KDBaseOrange, 2);
				if (e.sfx) KinkyDungeonPlaySound(`${KinkyDungeonRootDirectory}/Audio/${e.sfx}.ogg`);
			}

		},
		"RemoteControlHarness": (e, item, data) => {
			const enemy = data.enemy;
			if (KDRandom() >= (enemy.Enemy.RemoteControl?.punishRemoteChance || 0.1) || (e.noLeash && KDGameData.KinkyDungeonLeashedPlayer >= 1)) {
				return;
			}

			if (e.sfx) KinkyDungeonPlaySound(`${KinkyDungeonRootDirectory}/Audio/${e.sfx}.ogg`);

			let category = KDControlHarnessCategories[e.kind];

			if (category) {
				if (category.activateFunction(e, item, data)) {
					if (e.enemyDialogue) {
						const dialogue = KinkyDungeonGetTextForEnemy(e.enemyDialogue, enemy, undefined, KDPlayer());
						KinkyDungeonSendDialogue(enemy, dialogue, KDGetColor(enemy), 2, 4);
					}

					if (e.msg) {
						const msg = TextGet(e.msg)
							.replace("RestraintName", TextGet(`Restraint${item.name}`))
							.replace("EnemyName", TextGet(`Name${enemy.Enemy.name}`));
						KinkyDungeonSendTextMessage(5, msg, KDBaseOrange, 2);
					}
				}
			}

			
		},
		"RemoteLinkItem": (e, item, data) => {
			const enemy = data.enemy;
			if (KDRandom() >= (enemy.Enemy.RemoteControl?.punishRemoteChance || 0.1) || (e.noLeash && KDGameData.KinkyDungeonLeashedPlayer >= 1)) {
				return;
			}

			const newRestraint = KinkyDungeonGetRestraintByName(e.restraint || KDRestraint(item).Link);
			if (e.sfx) KinkyDungeonPlaySound(`${KinkyDungeonRootDirectory}/Audio/${e.sfx}.ogg`);

			KinkyDungeonAddRestraintIfWeaker(newRestraint, item.tightness, true, "", false, undefined, undefined, item.faction, true, undefined, undefined, undefined);

			if (e.enemyDialogue) {
				const dialogue = KinkyDungeonGetTextForEnemy(e.enemyDialogue, enemy, undefined, KDPlayer());
				KinkyDungeonSendDialogue(enemy, dialogue, KDGetColor(enemy), 2, 4);
			}

			if (e.msg) {
				const msg = TextGet(e.msg)
					.replace("RestraintName", TextGet(`Restraint${item.name}`))
					.replace("EnemyName", TextGet(`Name${enemy.Enemy.name}`));
				KinkyDungeonSendTextMessage(5, msg, KDBaseOrange, 2);
			}
		}
	},
	failMove: {
		OneBarFailMove: (e, item, data) => {
			if (!e.chance || KDRandom() < e.chance) {
				if (data.player == KDPlayer) {
					if (!e.prereq || KDCheckPrereq(KinkyDungeonPlayerEntity)) {
						KDChangeDistraction(item.name, "restraint", "move", e.power);
						KinkyDungeonSendTextMessage(1, TextGet("KDOneBarFailMove"), 
							KDBaseRed, 2);
					}
					if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
				}
				return true;
			}
			return false;
		},
	},
	"playerMove": {
		"removeOnMove": (e, item, _data) => {
			if (!e.chance || KDRandom() < e.chance) {
				if (!e.prereq || KDCheckPrereq(KinkyDungeonPlayerEntity)) {
					KinkyDungeonRemoveRestraint(KDRestraint(item).Group, false, false);
				}
				if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
				return true;
			}
			return false;
		},
		"tipBallsuit": (e, _item, _data) => {
			if (!e.chance || KDRandom() < e.chance) {
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: "tipBallsuit",
					duration: 6,
					type: "SlowLevel",
					power: KinkyDungeonStatStamina > 1 ? 4 : 15,
					pose: "BallsuitTip",
				});
				KinkyDungeonSendActionMessage(10, TextGet("KDBallsuitTip"), "#e7cf1a", 1);
				if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
				return true;
			}
			return false;
		},

	},
	"punish": {
		/** If this item is the one to do it it will vibe */
		"PunishSelf": (e, item, data) => {
			if (item == data.item && (!e.kind || data.kind == e.kind) && (!e.requireTags || e.requireTags.includes(data.kind)) && (!e.filterTags || !e.filterTags.includes(data.kind))) {
				if (!e.chance || KDRandom() < e.chance) {
					if (!KDGameData.CurrentVibration) {
						KinkyDungeonStartVibration(item.name, "tease", KDGetVibeLocation(item), e.power, e.time, undefined, undefined, undefined, undefined, e.edgeOnly);
					} else {
						KinkyDungeonAddVibeModifier(item.name, "reinforce", KDRestraint(item).Group, 1, e.time);
					}
					if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
				
					return true;
				}
				
			}
			return false;
		},
		/** If this item is the one to do it it will vibe */
		"PunishShock": (e, item, data) => {
			if (item == data.item && (!e.kind || data.kind == e.kind) && (!e.requireTags || e.requireTags.includes(data.kind)) && (!e.filterTags || !e.filterTags.includes(data.kind))) {
				if (!e.chance || KDRandom() < e.chance) {
					KinkyDungeonDealDamage({ damage: e.power, type: e.damage, noInterrupt: data.noInterrupt });
					if (e.msg && (e.always || !KDGameData.CurrentVibration)) KinkyDungeonSendTextMessage(1, TextGet(e.msg).replace("[RESTRAINTNAME]", TextGet("Restraint" + item.name)), "#aaaaaa", 1);
					if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
				
					return true;
				}
			}
			return false;
		},
	},

	"playSelf": {
		"PunishEvent": (e, item, data) => {
			if (!e.chance || KDRandom() < e.chance) {
				if (e.msg && (e.always || !KDGameData.CurrentVibration)) KinkyDungeonSendTextMessage(1, TextGet(e.msg).replace("[RESTRAINTNAME]", TextGet("Restraint" + item.name)), "#aaaaaa", 1);
				KinkyDungeonSendEvent("punish", Object.assign({
					item: item,
					type: "playSelf",
					kind: e.kind || "low",
					noInterrupt: !!data.automatic && !data.orgasm,
				}, data));

				if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
				return true;
			}
			return false;
		},
		"DivineBra": (e, _item, data) => {
			if (!e.chance || KDRandom() < e.chance) {
				data.amount = 0;
				KinkyDungeonSendTextMessage(6, TextGet("KDDivineBraDeny"), "#ffff88", 4);
				return true;
			}
			return false;
		},
		"DivineBra2": (e, _item, data) => {
			if (!e.chance || KDRandom() < e.chance) {
				KDChangeDistraction("divine", "restraint", "playSelf", -4 - data.amount, true, 0);
				KDChangeStamina("divine", "restraint", "playSelf", 1 + data.amount * 2, false);
				KinkyDungeonSendTextMessage(6, TextGet("KDDivineBra2Deny"), "#ffff88", 4);
				return true;
			}
			return false;
		},
		"QuakeCollar": (e, _item, data) => {
			let amnt = -1 + data.amount * 2;
			if (amnt > 0) {
				if (!e.chance || KDRandom() < e.chance) {
					let distractionStart = KinkyDungeonStatDistraction;
					KDChangeDistraction(_item.name, "restraint", "playSelf", 1, false, 0.5);
					if (distractionStart < KinkyDungeonStatDistractionMax * KinkyDungeonStatDistractionLowerCap && KinkyDungeonStatDistraction > distractionStart) {
						KDChangeMana(_item.name, "restraint", "playSelf", amnt, false);
						KinkyDungeonSendTextMessage(6, TextGet("KDQuakeCollar"), KDBaseLightBlue, 4);
					} else {
						KinkyDungeonSendTextMessage(6, TextGet("KDQuakeCollarFail"), KDBaseLightBlue, 4);
					}
					if (!KinkyDungeonFlags.get("QuakeUnlocked")) {
						KDUnlockPerk("QuakeCollar");
						KinkyDungeonSetFlag("QuakeUnlocked", -1);
					}
					return true;
				}
				
			}
			return false;
		},
	},
	"playerCast": {
		"NippleWeights": (e, item, data) => {
			if (!e.chance || KDRandom() < e.chance) {
				if (!data.spell || data.spell.components?.includes("Arms")) {
					if (e.msg) KinkyDungeonSendTextMessage(1, TextGet(e.msg).replace("[RESTRAINTNAME]", TextGet("Restraint" + item.name)), KDBasePink, 1, false, true);

					KDChangeDistraction("nipple", "restraint", "cast", e.power, true, e.mult || 0.4);

					if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
				
					return true;
				}
			}
			return false;
		},
		"MagicallySensitive": (e, item, data) => {
			if (!e.chance || KDRandom() < e.chance) {
				if (e.msg && (e.always || !KDGameData.CurrentVibration)) KinkyDungeonSendTextMessage(1, TextGet(e.msg).replace("[RESTRAINTNAME]", TextGet("Restraint" + item.name)), "#aaaaaa", 1);

				KinkyDungeonSendEvent("punish", Object.assign({
					item: item,
					type: "cast",
					kind: e.kind || "low",
				}, data));

				if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
				return true;
			}
			return false;
		},
		"RobeOfChastity": (e, item, data) => {
			let player = !(item.onEntity > 0) ? KDPlayer() : KinkyDungeonFindID(item.onEntity);
			if (player) {
				if (player.player && KDRandom() < 0.1) {
					KinkyDungeonSendTextMessage(5, TextGet("KDRobeOfChastityArouse" + Math.floor(KDRandom() * e.count)),
						KDBaseYellow, 10);
				}
				KDChangeDesire(item.name, "restraint", "cast", e.mult * KinkyDungeonGetManaCost(data.spell), false);

			}
		},
		"AlertEnemies": (e, item, _data) => {
			if (!e.chance || KDRandom() < e.chance) {
				KinkyDungeonAlert = Math.max(KinkyDungeonAlert, e.power);
				KinkyDungeonSendTextMessage(5, TextGet("KinkyDungeonAlertEnemies").replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseOrange, 2);
				if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
				return true;
			}
			return false;
		},
		"PunishPlayer": (e, item, data) => {
			if (data.spell && item.type === Restraint && (!e.punishComponent || (data.spell.components && data.spell.components.includes(e.punishComponent)))) {
				if (KDRandom() < e.chance || (KDGameData.WarningLevel > (e.count || 2) && KDRandom() < e.warningchance)) {
					
					if (KDEntityBuffedStat(KDPlayer(), "ResistCharm")) {
						KinkyDungeonSendTextMessage(7, TextGet("KinkyDungeonPunishPlayerResist")
						.replace("RESTRAINTNAME", TextGet("Restraint" + item.name))
						,"#f339a9", 3);
						KDGameData.WarningLevel += 1;
						return false;
					}  
					if (e.stun && KDGameData.WarningLevel > (e.count || 2)) {
						KinkyDungeonStatBlind = Math.max(KinkyDungeonStatBlind, e.stun);
						KDGameData.MovePoints = Math.max(-1, KDGameData.MovePoints - 1); // This is to prevent stunlock while slowed heavily
					}
					KDGameData.WarningLevel += 1;
					KinkyDungeonDealDamage({ damage: e.power, type: e.damage });
					KinkyDungeonSendTextMessage(5, TextGet((e.msg ? e.msg : "KinkyDungeonPunishPlayer") + (KDGameData.WarningLevel > (e.count || 2) ? "Harsh" : "")).replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseOrange, 2);
					if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
				}
			}
		},
		"cursePunish": (e, item, data) => {
			if (data.spell && item.type === Restraint && (!e.punishComponent || (data.spell.components && data.spell.components.includes(e.punishComponent)))) {
				if (!e.chance || KDRandom() < e.chance) {
					if (KDEntityBuffedStat(KDPlayer(), "ResistCharm")) {
						KinkyDungeonSendTextMessage(7, TextGet("KinkyDungeonPunishPlayerResist")
						.replace("RESTRAINTNAME", TextGet("Restraint" + item.name))
						,"#f339a9", 3);
						return false;
					}  
					if (e.stun) {
						KinkyDungeonStatBlind = Math.max(KinkyDungeonStatBlind, e.stun);
						KDGameData.MovePoints = Math.max(-1, KDGameData.MovePoints - 1); // This is to prevent stunlock while slowed heavily
					}
					KinkyDungeonDealDamage({ damage: e.power, type: e.damage });
					if (!data.cursePunish) {
						KinkyDungeonSendTextMessage(5, TextGet((e.msg ? e.msg : "KinkyDungeonPunishPlayer")).replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseOrange, 2);
						if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
					}
					data.cursePunish = true;
					return true;
				}
				
			}
			return false;
		},
		"armorNoise": (e, item, data) => {
			if (data.spell && item.type === Restraint && (!e.punishComponent || (data.spell.components && data.spell.components.includes(e.punishComponent))) && !data.armorNoise) {
				if (!e.chance || KDRandom() < e.chance) {
					KinkyDungeonMakeNoise(e.dist, KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y);
					KinkyDungeonSendTextMessage(5, TextGet((e.msg ? e.msg : "KinkyDungeonPunishPlayer")).replace("RestraintName", TextGet("Restraint" + item.name)), KDBaseOrange, 2);
					if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);

					KinkyDungeonSendFloater(KinkyDungeonPlayerEntity, `${TextGet("KDArmorNoise")}`, KDBaseWhite, KDToggles.FastFloaters ? 1 : 2);
					data.armorNoise = true;
					return true;
				}
				
			}
			return false;
		},
	},
	"calcEscapeMethod": {
		"DollmakerMask": (_e, _item, data) => {
			if (KDGameData.RoomType == "" && !KinkyDungeonBossFloor(MiniGameKinkyDungeonLevel)) {
				data.escapeMethod = "Kill";
			}
		},
	},
	"calcEscapeKillTarget": {
		"DollmakerMask": (_e, _item, data) => {
			data.enemy = "DollmakerTarget";
		}
	},
};

/**
 * @param Event
 * @param e
 * @param item
 * @param data
 */
function KinkyDungeonHandleInventoryEvent(Event: string, e: KinkyDungeonEvent, item: item, data: any, slot?: string) {
	if (Event === e.trigger && KDEventMapInventory[e.dynamic ? "dynamic" : Event] && KDEventMapInventory[e.dynamic ? "dynamic" : Event][e.type]) {
		if (KDCheckCondition(e, data))
			KDEventMapInventory[e.dynamic ? "dynamic" : Event][e.type](e, item, data, slot);
	}
}


/**
 * @type {Object.<string, Object.<string, function(KinkyDungeonEvent, *, entity, *): void>>}
 */
const KDEventMapBuff: Record<string, Record<string, (e: KinkyDungeonEvent, buff: KDBuff, item: entity, data: any) => void>> = {
	"dynamic": {
		"BuffSelf": (e, buff, entity, data) => {
			if (KDCheckPrereq(null, e.prereq, e, data))
				KDApplyBuffToEntity(entity, {
					id: (e.kind || buff.id) + e.buffType,
					type: e.buffType,
					power: e.power,
					tags: e.tags,
					currentCount: e.mult ? -1 : undefined,
					maxCount: e.mult,
					duration: e.time
				});
		},
	},

	
	"beforeCast": {
		"AddMiscast": (e, _item, entity, data) => {
			if (data.spell) {
				let spell: spell = data.spell;
				if (spell.components?.includes("Verbal")) {
					data.flags.miscastChance += e.power;
				}
			}
		}
	},
	"beforePlayerAttack": {
		"BoostDamage": (e, buff, entity, data) => {
			if ((!data.bullet || e.bullet) && data.eva && !data.miss && !data.disarm
				&& data.targetX && data.targetY && data.enemy && KDHostile(data.enemy)) {
				if (KDCheckPrereq(null, e.prereq, e, data)) {
					data.buffdmg = Math.max(0, data.buffdmg + e.power);
				}
			}
		},
	},
	"calcDisplayDamage": {
		"BoostDamage": (e, buff, entity, data) => {
			if (KDCheckPrereq(null, e.prereq, e, data)) {
				data.buffdmg = Math.max(0, data.buffdmg + e.power);
			}
		},
	},


	"duringDistractEnemy": {
		"PsychicLink": (_e, buff, entity, data) => {
			if (data.enemy != entity) return;
			if (data.amount <= 0) return;
			let amount = data.amount;
			let target = KDLookupID(_e.source, true);
			if (!target) return;
			let maxDistractionSRC = KDGetEntityMaxDistraction(entity);
			let maxDistractionTRG = KDGetEntityMaxDistraction(target);
			let missingSRC = maxDistractionSRC - (KDGetDistraction(entity) || 0);
			let missingTRG = maxDistractionTRG - (KDGetDistraction(target) || 0);

			let amountToSrc = amount * _e.mult;
			let amountToTrg = amount * (1 - _e.mult);

			if (amountToSrc > missingSRC) {
				amountToTrg += amountToSrc - missingSRC;
				amountToSrc = missingSRC;
			} else if (amountToTrg > missingTRG) {
				amountToSrc += amountToTrg - missingTRG;
				amountToTrg = missingTRG;
			}
			data.amount = amountToSrc;
			if (target == KDPlayer()) {
				KDChangeDistraction("PsychicLink", "spell", "distract",
					amountToTrg, false, data.desireMult, undefined, true
				);
			} else {
				KDAddDistraction(target, amountToTrg, data.desireMult, true);
			}
		},
	},
	"duringChangeDistraction": {
		"PsychicLink": (_e, buff, entity, data) => {
			let amount = data.Amount;
			if (amount <= 0) return;
			let target = KDLookupID(_e.source, true);
			if (!target) return;
			let maxDistractionSRC = KDGetEntityMaxDistraction(entity);
			let maxDistractionTRG = KDGetEntityMaxDistraction(target);
			let missingSRC = maxDistractionSRC - (KDGetDistraction(entity) || 0);
			let missingTRG = maxDistractionTRG - (KDGetDistraction(target) || 0);

			let amountToSrc = amount * _e.mult;
			let amountToTrg = amount * (1 - _e.mult);

			if (amountToSrc > missingSRC) {
				amountToTrg += amountToSrc - missingSRC;
				amountToSrc = missingSRC;
			} else if (amountToTrg > missingTRG) {
				amountToSrc += amountToTrg - missingTRG;
				amountToTrg = missingTRG;
			}
			data.amount = amountToSrc;
			if (target == KDPlayer()) {
				KDChangeDistraction("PsychicLink", "spell", "distract",
					amountToTrg, false, data.lowerPerc, undefined, true
				);
			} else {
				KDAddDistraction(target, amountToTrg, data.lowerPerc, true);
			}
		},
	},
	"enemyOrgasm": {
		"PsychicLink": (_e, buff, entity, data) => {
			if (data.enemy != entity) return;
			if (data.cancel) return;
			data.intensity *= 0.5;
		},
	},
	"afterEnemyOrgasm": {
		"PsychicLink": (_e, buff, entity, data) => {
			if (data.enemy != entity) return;
			if (data.cancel) return;
			let amount = 5.0 * data.intensity;
			let target = KDLookupID(_e.source, true);
			if (!target) return;

			if (target == KDPlayer()) {
				if (KinkyDungeonFlags.get("PlayerOrgasm")) return;
				KinkyDungeonSendTextMessage(4, TextGet("KDOrgasmPsychicLinkEnemy", KDGetGenericDialogueParams(KDPlayer(), entity)), "ff4477", 4);
				KDChangeDistraction("PsychicLink", "spell", "distract",
					amount, false, 0.5, undefined, true
				);
				let tb = amount;
				KinkyDungeonTeaseLevelBypass += tb;
				KDGameData.OrgasmStage = Math.min((KDGameData.OrgasmStage + Math.ceil(tb)) || tb, KinkyDungeonMaxOrgasmStage);
			} else {
				KDAddDistraction(target, amount * 3.0, 0.5, true);
			}
		},
	},
	"tryOrgasm": {
		"PsychicLink": (_e, buff, entity, data) => {
			if (!entity.player) return;
			data.amount *= 0.75;
			KinkyDungeonSendTextMessage(4, TextGet("KDOrgasmPsychicLinkAttempt", KDGetGenericDialogueParams(KDPlayer(), entity)), "ff4477", 4);
		},
	},
	"orgasm": {
		"PsychicLink": (_e, buff, entity, data) => {
			if (!entity.player) return;
			let amount = data.amount;
			if (amount <= 0) return;
			let target = KDLookupID(_e.source, true);
			if (!target) return;

			if (target == KDPlayer()) {
				if (KinkyDungeonFlags.get("PlayerOrgasm")) return;
				KinkyDungeonSendTextMessage(4, TextGet("KDOrgasmPsychicLinkEnemy", KDGetGenericDialogueParams(KDPlayer(), entity)), "ff4477", 4);
				KDChangeDistraction("PsychicLink", "spell", "distract",
					amount, false, 0.5, undefined, true
				);
				let tb = amount;
				KinkyDungeonTeaseLevelBypass += tb;
				KDGameData.OrgasmStage = Math.min((KDGameData.OrgasmStage + Math.ceil(tb)) || tb, KinkyDungeonMaxOrgasmStage);
			} else {
				KDAddDistraction(target, amount * 3.0, 0.5, true);
				if (KDIsDistracted(target))
					KDEnemyRelease(target);
			}
		},
	},
	"tickFlags": {
		"latexIntegration": (_e, buff, _entity, _data) => {
			buff.duration -= 100;
			if (buff.duration < 100) {
				delete buff.infinite;
				buff.duration = 1;
			}
		},
		
		
		"DollMirrorCurse": (_e, buff, entity, data) => {
			// removed when the player advances a floor without the mirror in inventory
			if (!KDEntityBuffedStat(entity, "ResistCharm")) {
				let weapon = KinkyDungeonInventoryGet(buff.data?.weaponname);
				if (!weapon) {
					KinkyDungeonExpireBuff(entity, buff.id);
					KinkyDungeonSendTextMessage(10, TextGet("KDDollMirrorCurseLift", {
						Weapon: KDGetItemNameString(buff.data.weaponname)
					}), "#6b37cc", 4);
					if (KDSoundEnabled()) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/Fwoosh.ogg");
				}
			}
		},
	},

	"calcEscapePenalty": {
		"StruggleBonusUpTo": (_e, buff, _entity, data) => {
			if (data.struggleType == _e.StruggleType) {
				if (data.escapePenalty > -_e.power) {
					data.escapePenalty = Math.max(- _e.power,
						data.escapePenalty - _e.power
					);
				}
			}
		},
	},
	"beforeStruggleCalc": {
		"BreakFree": (_e, buff, _entity, data) => {
			if (data.struggleType == "Struggle")
				data.escapePenalty -= buff.power;
		},
		"latexIntegrationDebuff": (e, buff, _entity, data) => {
			if (data.restraint && (data.struggleType === "Struggle" || data.struggleType === "Remove") && KDRestraint(data.restraint).shrine.includes("Cyber")) {
				data.escapePenalty += (e.power || 1) * buff.power;
				if (!data.query)
					KinkyDungeonSendTextMessage(5, TextGet("KDLatexIntegration" + Math.floor(KDRandom() * 3)), "#38a2c3", 2, true);
			}
		},
	},
	"expireBuff": {
		"DollMirrorCurse": (_e, buff, entity, data: KDExpireBuffEventData) => {
			if (buff == data.buff && entity.player && !buff.data?.purified) {
				let weapon = KinkyDungeonInventoryGet(buff.data?.weaponname);
				if (weapon) {
					if (KinkyDungeonPlayerWeapon == weapon.name) {
						// force unequip
						KDSendInput("unequipWeapon", {
							weapon: weapon.name,
						})
						
					}
				}	
			}
		},
		"poisonSleep": (_e, buff, entity, data: KDExpireBuffEventData) => {
			if (buff != data.buff || KDIsImmuneToDrugs(entity)) return;
			//if (KDIsImmuneToSleep(entity)) return;
			if (entity.player) {
				KDStunTurns(Math.round(12 * KinkyDungeonMultiplicativeStat(
					KDEntityBuffedStat(KinkyDungeonPlayerEntity, "poisonDamageResist"))));
				KinkyDungeonStatBlind = Math.max(KinkyDungeonStatBlind, 
					Math.round(12 * KinkyDungeonMultiplicativeStat(KDEntityBuffedStat(KinkyDungeonPlayerEntity, "poisonDamageResist"))));
			}
		},
		"TeleportHostUnlessStunned": (_e, buff, entity, data: KDExpireBuffEventData) => {
			if (buff == data.buff && buff.data?.x && buff.data?.y && !KinkyDungeonIsDisabled(entity)) {
				if (KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(buff.data.x, buff.data.y))
					&& !KinkyDungeonEntityAt(buff.data.x, buff.data.y)
					&& !KDIsImmobile(entity)) {
						KDMoveEntity(entity, buff.data.x, buff.data.y, true, true, true)

						KinkyDungeonRemoveBuffsWithTag(entity, ["displaceend"]);
					}
			}
		},
		"ChaoticOverflow": (e, buff, _entity, data: KDExpireBuffEventData) => {
			if (buff == data.buff) {
				let restraintToAdd = KinkyDungeonGetRestraint({ tags: ["crystalRestraints", "crystalRestraintsHeavy"] }, KDGetEffLevel() + 10, KDCurrIndex(),
					true, "Gold", false, false, false);

				if (restraintToAdd) {
					KinkyDungeonAddRestraintIfWeaker(restraintToAdd, 10, true, "Gold", true, false, undefined, "Observer", true);
					if (e.count > 1)
						for (let i = 1; i < (e.count || 1); i++) {
							restraintToAdd = KinkyDungeonGetRestraint({ tags: ["crystalRestraints", "crystalRestraintsHeavy"] }, KDGetEffLevel() + 10, KDCurrIndex(),
								true, "Gold", false, false, false);
							if (restraintToAdd) KinkyDungeonAddRestraintIfWeaker(restraintToAdd, 10, true, "Gold", true, false, undefined, "Observer", true);
						}

					KinkyDungeonSendTextMessage(10, TextGet("KDChaoticOverflow_End"), KDBasePink, 4);
				}
			}
		},
	},
	"canAttack": {
		"FriendlyFireDebuff": (e, buff, entity, data) => {
			let player = KDPlayer()
			if ((data.dmg == undefined || data.dmg > 0) && player == entity
					&& (KDGetFaction(data.enemy) == "Player"
						|| KDGameData.Party?.some((pm) => {
							return pm.id == data.enemy.id;
						}))) {
				if (buff.power >= 100 && data.allowed && data.allowedPri < 9) {
					data.allowed = false;
					data.msg = "KDFriendlyFireCant";
					data.allowedPri = 9;
				}
			}
		},
	},
	"canBind": {
		"FriendlyFireDebuff": (e, buff, entity, data: KDCanApplyBondageData) => {
			let player = KDPlayer()
			if (player == entity
					&& (KDGetFaction(data.enemy) == "Player"
						|| KDGameData.Party?.some((pm) => {
							return pm.id == data.enemy.id;
						}))) {
				if (buff.power >= 100 && data.allowed && data.allowedPri < 9) {
					data.allowed = false;
					data.msg = "KDFriendlyFireCant";
					data.allowedPri = 9;
				}
			}
		},
	},
	"beforePlayerLaunchAttack": {
		"FriendlyFireDebuff": (e, buff, entity, data) => {
			let player = KDPlayer();
			let target = data.target || data.enemy;
			if (target && player == entity && (KDGetFaction(target) == "Player"
						|| KDGameData.Party?.some((pm) => {
							return pm.id == target.id;
						}))) {
				if (buff.power >= 100 && data.allowed && data.allowedPri < 9) {
					data.missMsg = "KDFriendlyFireCant";
				}
			}
		},
	},
	"beforeDamageEnemy": {
		
		"FriendlyFireDebuff": (e, buff, entity, data) => {
			if (data.dmg > 0 && data.enemy == entity
					&& (KDGetFaction(data.enemy) == "Player"
						|| KDGameData.Party?.some((pm) => {
							return pm.id == entity.id;
						}))) {
				if (!e.chance || KDRandom() < e.chance) {
					data.dmg *= buff.power * e.power;
					data.time *= buff.power * e.power;
				}
			}
		},
		"StaffStormEcho": (e, buff, entity, data) => {
			if (data.enemy && (!data.flags || !data.flags.includes("EchoDamage")) && data.dmg > 0 && (!e.damage || e.damage == data.type)) {
				if (!e.chance || KDRandom() < e.chance) {
					let trigger = false;
					for (let enemy of KDNearbyEnemies(data.enemy.x, data.enemy.y, e.aoe)) {
						if ((enemy.rage || (KDAllied(enemy) && KDAllied(data.enemy)) || (KDTargetEnemy(enemy))) && enemy != data.enemy && !KDHelpless(enemy) && enemy.hp > 0 && KDistEuclidean(enemy.x - data.enemy.x, enemy.y - data.enemy.y) <= e.aoe) {
							KinkyDungeonDamageEnemy(enemy, {
								type: e.damage,
								damage: e.power,
								time: e.time,
								flags: ["EchoDamage"]
							}, false, true, undefined, undefined, KinkyDungeonPlayerEntity);
							trigger = true;

							let ang = KDRandom() * Math.PI*2;
							let xx = enemy.x + 0.3 * Math.cos(ang);
							let yy = enemy.y + 0.3 * Math.sin(ang);
							let newB: KDBullet = {
								born: 0,
								time: 1 + Math.round(KDRandom() * 1),
								x: Math.round(xx),
								y: Math.round(yy),
								vx: 0,
								vy: 0,
								xx: xx,
								yy: yy,
								spriteID: KinkyDungeonGetEnemyID() + "ElectricEffect" + CommonTime(),
								bullet: {
									faction: "Rage",
									spell: undefined,
									damage: undefined,
									lifetime: 2,
									passthrough: true,
									name: "ElectricEffect",
									width: 1,
									height: 1,
								}
							};
							KDMapData.Bullets.push(newB);
							KinkyDungeonUpdateSingleBulletVisual(newB, false);
						}
					}
					if (trigger) {
						if (e.energyCost) KDChangeCharge(buff.data?.weaponName, "weapon", "enemyDmg", - e.energyCost);
						return true;
					}
					
				}
			}
			return false;
		},
		"Conduction": (e, _buff, entity, data) => {
			if (data.enemy == entity && (!data.flags || !data.flags.includes("EchoDamage")) && data.dmg > 0 && (!e.damage || e.damage == data.type)) {
				if (!e.chance || KDRandom() < e.chance) {
					let maxSprites = 7;
					let sprites = 0;
					let triggered = false;
					for (let enemy of KDMapData.Entities) {
						if (enemy.buffs && enemy.buffs.Conduction && enemy != data.enemy && enemy.hp > 0 && KDistEuclidean(enemy.x - data.enemy.x, enemy.y - data.enemy.y) <= e.aoe) {
							triggered = true;
							KinkyDungeonDamageEnemy(enemy, {
								type: e.damage,
								damage: data.dmg * e.power,
								flags: ["EchoDamage"]
							}, false, true, undefined, undefined, undefined, "Rage");
							KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/Conduction.ogg");
							let dist = KDistEuclidean(enemy.x - data.enemy.x, enemy.y - data.enemy.y);
							let tx = enemy.x;
							let ty = enemy.y;
							if (dist > 0 && sprites < maxSprites)
								for (let d = dist / 2.99; d < dist; d += dist / 2.99) {
									let xx = entity.x + d * (tx - entity.x);
									let yy = entity.y + d * (ty - entity.y);
									let newB: KDBullet = {
										born: 0,
										time: 1 + Math.round(KDRandom() * 1),
										x: Math.round(xx), y: Math.round(yy),
										vx: 0, vy: 0,
										xx: xx, yy: yy,
										spriteID: KinkyDungeonGetEnemyID() + "ElectricEffect" + CommonTime(),
										bullet: {
											faction: "Rage",
											spell: undefined,
											damage: undefined,
											lifetime: 2,
											passthrough: true,
											name: "ElectricEffect",
											width: 1, height: 1
										}
									};
									KDMapData.Bullets.push(newB);
									KinkyDungeonUpdateSingleBulletVisual(newB, false);
									sprites += 1;
								}
						}
					}
					if (KinkyDungeonPlayerBuffs.Conduction && KDistEuclidean(data.enemy.x - KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y - data.enemy.y) <= e.aoe) {
						KinkyDungeonSendTextMessage(6, TextGet("KDConductionDamageTaken")
							.replace("DAMAGEDEALT", "" + Math.round(data.dmg * e.power)), KDBaseRed, 2);
						KinkyDungeonDealDamage({
							type: e.damage,
							damage: data.dmg * e.power,
							flags: ["EchoDamage"],
						});
						triggered = true;
						KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/Conduction.ogg");
						let dist = KDistEuclidean(KinkyDungeonPlayerEntity.x - data.enemy.x, KinkyDungeonPlayerEntity.y - data.enemy.y);
						let tx = KinkyDungeonPlayerEntity.x;
						let ty = KinkyDungeonPlayerEntity.y;
						if (dist > 0)
							for (let d = dist / 2.99; d < dist; d += dist / 2.99) {
								let xx = entity.x + d * (tx - entity.x);
								let yy = entity.y + d * (ty - entity.y);
								let newB: KDBullet = {
									born: 0,
									time: 1 + Math.round(KDRandom() * 1),
									x: Math.round(xx), y: Math.round(yy),
									vx: 0, vy: 0,
									xx: xx, yy: yy,
									spriteID: KinkyDungeonGetEnemyID() + "ElectricEffect" + CommonTime(),
									bullet: {
										faction: "Rage",
										spell: undefined,
										damage: undefined,
										lifetime: 2,
										passthrough: true,
										name: "ElectricEffect",
										width: 1, height: 1
									}
								};
								KDMapData.Bullets.push(newB);
								KinkyDungeonUpdateSingleBulletVisual(newB, false);
							}
					}
				
					return triggered;
				}
			}
			return false;
		},
		"EchoDamage": (e, _buff, entity, data) => {
			if (data.enemy == entity && (!data.flags || (!data.flags.includes("EchoDamage"))) && data.dmg > 0 && (!e.damageTrigger || data.type == e.damageTrigger)) {
				KinkyDungeonDamageEnemy(entity, {
					type: e.damage,
					damage: data.dmg * e.power,
					flags: ["EchoDamage"]
				}, false, false, undefined, undefined, undefined, data.faction);
				return true;
			}
			return false;
		},
		"Volcanism": (_e, _buff, entity, data) => {
			if (data.enemy == entity && (!data.flags || (!data.flags.includes("VolcanicDamage") && !data.flags.includes("BurningDamage"))) && data.dmg > 0 && (data.type == "fire")) {
				KinkyDungeonCastSpell(data.enemy.x, data.enemy.y, KinkyDungeonFindSpell("VolcanicStrike", true), undefined, undefined, undefined, "Rock");
				data.enemy.hp = 0;
			}
		},
		"Flammable": (_e, _buff, entity, data) => {
			if (entity == data.enemy && (!data.flags || !data.flags.includes("BurningDamage")) && !KDEntityHasBuff(entity, "Drenched") && data.dmg > 0 && (data.type == "fire")) {
				KDApplyBuffToEntity(entity, KDBurning);
			}
		},
	},
	"beforePlayerDamage": {
		"Flammable": (_e, _buff, entity, data) => {
			if (entity == KinkyDungeonPlayerEntity && (!data.flags || !data.flags.includes("BurningDamage")) && !KDEntityHasBuff(entity, "Drenched") && data.dmg > 0 && (data.type == "fire")) {
				KDApplyBuffToEntity(entity, KDBurning);
			}
		},
		"Conduction": (e, _buff, entity, data) => {
			if ((!data.flags || !data.flags.includes("EchoDamage")) && data.dmg > 0 && (!e.damage || e.damage == data.type)) {
				if (!e.chance || KDRandom() < e.chance) {
					let trigger = false;
					for (let enemy of KDMapData.Entities) {
						if (enemy.buffs && enemy.buffs.Conduction && enemy.hp > 0 && KDistEuclidean(enemy.x - KinkyDungeonPlayerEntity.x, enemy.y - KinkyDungeonPlayerEntity.y) <= e.aoe) {
							trigger = true;
							KinkyDungeonDamageEnemy(enemy, {
								type: e.damage,
								damage: data.dmg * e.power,
								flags: ["EchoDamage"]
							}, false, true, undefined, undefined, undefined, "Rage");
							let dist = KDistEuclidean(enemy.x - entity.x, enemy.y - entity.y);
							let tx = enemy.x;
							let ty = enemy.y;
							if (dist > 0)
								for (let d = 0; d <= dist; d += dist / 3.01) {
									let xx = entity.x + d * (tx - entity.x);
									let yy = entity.y + d * (ty - entity.y);
									let newB: KDBullet = {
										born: 0,
										time: 1 + Math.round(KDRandom() * 1),
										x: Math.round(xx), y: Math.round(yy),
										vx: 0, vy: 0,
										xx: xx, yy: yy,
										spriteID: KinkyDungeonGetEnemyID() + "ElectricEffect" + CommonTime(),
										bullet: {
											faction: "Rage",
											spell: undefined,
											damage: undefined,
											lifetime: 2,
											passthrough: true,
											name: "ElectricEffect",
											width: 1, height: 1
										}
									};
									KDMapData.Bullets.push(newB);
									KinkyDungeonUpdateSingleBulletVisual(newB, false);
								}
						}
					}
					return trigger;
				}
			}
			return false;
		},
		"EchoDamage": (e, _buff, _entity, data) => {
			if ((!data.flags || !data.flags.includes("EchoDamage")) && data.dmg > 0 && (!e.damageTrigger || e.damageTrigger == data.type)) {
				KinkyDungeonSendTextMessage(6, TextGet("KDBurningFanFlamesDamageTaken").replace("DAMAGEDEALT", "" + data.dmg * e.power), KDBaseRed, 2);
				KinkyDungeonDealDamage({
					type: e.damage,
					damage: data.dmg * e.power,
					flags: ["EchoDamage"],
				});
				return true;
			}
			return false;
		},
	},
	"beforeAttack": {
		"CounterattackDamage": (e, _buff, entity, data) => {
			if (data.attacker && data.target == entity
				&& data.eventable
				&& (!(e.prereq == "hit") || (!data.missed && data.hit))
				&& (!(e.prereq == "hit-hostile") || (!data.missed && data.hit && !data.attacker.playWithPlayer
					// Player attacking = hostile?
					// Enemy attacking enemy? hostile
					&& (data.attacker.player || !data.target.player || KinkyDungeonAggressive(data.attacker))))) {
				if (data.attacker.player) {
					KinkyDungeonDealDamage({
						damage: e.power, type: e.damage, crit: e.crit,
						addBind: e.addBind, bindcrit: e.bindcrit, bind: e.bind, time: e.time, bindType: e.bindType,
					});
				} else {
					KinkyDungeonDamageEnemy(data.attacker, { damage: e.power, type: e.damage, crit: e.crit, bindcrit: e.bindcrit, bind: e.bind, bindType: e.bindType, time: e.time }, false, true, undefined, undefined, entity);
				}
				if (e.requiredTag)
					KinkyDungeonTickBuffTag(KinkyDungeonPlayerEntity, e.requiredTag, 1);
			}
		},
		"CounterattackSpell": (e, _buff, entity, data) => {
			if (data.attacker && data.target == entity
				&& data.eventable
				&& (!(e.prereq == "hit") || (!data.missed && data.hit))
				&& (!(e.prereq == "hit-hostile") || (!data.missed && data.hit && !data.attacker.playWithPlayer
					// Player attacking = hostile?
					// Enemy attacking enemy? hostile
					&& (data.attacker.player || !data.target.player || KinkyDungeonAggressive(data.attacker))))) {
				KinkyDungeonCastSpell(data.attacker.x, data.attacker.y, KinkyDungeonFindSpell(e.spell, true), undefined, undefined, undefined, entity.player ? "Player" : KDGetFaction(entity));
				if (e.requiredTag)
					KinkyDungeonTickBuffTag(KinkyDungeonPlayerEntity, e.requiredTag, 1);
			}
		},
	},
	"afterDamageEnemy": {
		"ShrineElements": (e, _buff, _entity, data) => {
			if (data.enemy && data.enemy.hp > 0.52 && KDHostile(data.enemy) && data.faction == "Player" && !KDEventDataReset['ShrineElements'] && data.spell) {
				KDEventDataReset['ShrineElements'] = true;
				KinkyDungeonTickBuffTag(KinkyDungeonPlayerEntity, "shrineElements", 1);
				KinkyDungeonCastSpell(data.enemy.x, data.enemy.y, KinkyDungeonFindSpell(e.spell, true), undefined, undefined, undefined, "Player");

			}
		},
	},
	"playerAttack": {
		"ElementalEffect": (e, buff, entity, data) => {
			if (buff.duration > 0 && data.enemy && data.enemy.hp > 0 && !KDHelpless(data.enemy)) {
				if (!e.prereq || KDCheckPrereq(entity, e.prereq)) {
					KinkyDungeonDamageEnemy(data.enemy, {
						type: e.damage,
						damage: e.power,
						time: e.time,
						bind: e.bind,
						distract: e.distract,
						addBind: e.addBind,
						bindType: e.bindType,
					}, false, e.power <= 1, undefined, undefined, undefined, undefined, undefined, data.vulnConsumed);
				}
			}
		},
		"ShadowElementalEffect": (e, buff, entity, data) => {
			if (buff.duration > 0 && data.enemy && data.enemy.hp > 0 && !KDHelpless(data.enemy) && KinkyDungeonBrightnessGet(entity.x, entity.y) <= KDShadowThreshold) {
				if (!e.prereq || KDCheckPrereq(entity, e.prereq)) {
					KinkyDungeonDamageEnemy(data.enemy, {
						type: e.damage,
						damage: e.power,
						time: e.time,
						bind: e.bind,
						distract: e.distract,
						addBind: e.addBind,
						bindType: e.bindType,
					}, false, e.power <= 1, undefined, undefined, undefined, undefined, undefined, data.vulnConsumed);
				}
			}
		},
		"ShadowStep": (e, _buff, _entity, data) => {
			if (data.enemy && KDHostile(data.enemy) && !KinkyDungeonPlayerBuffs.ShadowStep) {
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: "ShadowStep",
					type: "SlowDetection",
					duration: e.time * 2,
					power: 0.667,
					player: true,
					enemies: true,
					endSleep: true,
					currentCount: -1,
					maxCount: 1,
					tags: ["SlowDetection", "hit", "cast"],
				});
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: "ShadowStep2",
					type: "Sneak",
					duration: e.time,
					power: Math.min(20, e.time * 2),
					player: true,
					enemies: true,
					endSleep: true,
					currentCount: -1,
					maxCount: 1,
					tags: ["Sneak", "hit", "cast"],
				});
				if (e.requiredTag)
					KinkyDungeonTickBuffTag(KinkyDungeonPlayerEntity, e.requiredTag, 1);
			}
		},
		"ApplyDisarm": (e, _buff, entity, data) => {
			if (data.enemy && data.enemy == entity && data.enemy.Enemy.bound && (!e.prereq || KDCheckPrereq(data.enemy, e.prereq))) {
				let time = e.time || 0;
				if (!time && entity.buffs) time = KinkyDungeonGetBuffedStat(entity.buffs, "DisarmOnAttack");
				if (time > 0) {
					KDDisarmEnemy(data.enemy, time);
				}
			}
		},
	},
	"calcMana": {
		"Tablet": (e, _buff, _entity, data) => {
			if (data.spell != KinkyDungeonTargetingSpellItem && data.spell.tags && data.spell.tags.includes(e.requiredTag) || (data.spell.school && data.spell.school.toLowerCase() == e.requiredTag)) {
				data.cost = Math.max(data.cost * e.power, 0);
			}
		},
		"AvatarFire": (e, _buff, _entity, data) => {
			if (data.spell.tags && data.spell.tags.includes("fire")) {
				data.cost = Math.max(data.cost - e.power, 0);
			}
		},
		"AvatarAir": (e, _buff, _entity, data) => {
			if (data.spell.tags && data.spell.tags.includes("air")) {
				data.cost = Math.max(data.cost - e.power, 0);
			}
		},
		"AvatarWater": (e, _buff, _entity, data) => {
			if (data.spell.tags && data.spell.tags.includes("water")) {
				data.cost = Math.max(data.cost - e.power, 0);
			}
		},
		"AvatarEarth": (e, _buff, _entity, data) => {
			if (data.spell.tags && data.spell.tags.includes("earth")) {
				data.cost = Math.max(data.cost - e.power, 0);
			}
		},
	},
	"beforeDressRestraints": {
		"LatexIntegration": (_e, buff, entity, data) => {
			if (data.Character == KDGetCharacter(entity) && KinkyDungeonState == "Game") {
				if (buff.power >= 100) {
					let color = { "gamma": 2.7666666666666666, "saturation": 1.6833333333333333, "contrast": 0.8, "brightness": 1.5, "red": 0.6333333333333334, "green": 1.1833333333333333, "blue": 2.033333333333333, "alpha": 1 };
					let palette = KDGetPlayerPalette(KinkyDungeonPlayer);
					let efd: alwaysDressModel = {
						Model: "Catsuit",
						faction: palette || "AncientRobot",
						Filters: {
							TorsoLower: color,
							TorsoUpper: color,
						},
						factionFilters: {
							TorsoLower: { color: "Catsuit", override: true },
							TorsoUpper: { color: "Catsuit", override: true },
						},
					};
					data.extraForceDress.push(efd);
				}
			}
		},
	},
	"canNPCRemove": {
		NoRemoveBelt: (e, buff, entity, data: canNPCRemoveData) => {
			if (data.canRemovePower < e.power) {
				if (data.restraint && KDRestraint(data.restraint)?.shrine?.includes("ChastityBelts")) {
					data.canRemove = false;
					data.canRemovePower = e.power;
				}
			}

		},
	},
	"tick": {
		"ApplyHarmless": (e, _buff, entity, _data) => {
			KDApplyBuffToEntity(entity, {
				id: "Harmless",
				type: "Harmless",
				duration: e.time || 2,
				power: 1,
			});
		},

		"HypnosisStats": (e, buff, entity, data) => {
			let power = Math.max(0, Math.min(1, buff.power * 0.01));

			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
				id: "HypnosisStatsAccuracy",
				type: "Accuracy",
				duration: 1,
				power: e.accuracy*power
			});
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
				id: "HypnosisStatsMiscast",
				type: "MiscastChance",
				duration: 1,
				power: e.miscast*power
			});
		},
		
		"AccuracyBuff": (e, buff, entity, data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
				id: (e.original || "") + buff.id + e.type + e.trigger,
				type: "Accuracy",
				duration: 1,
				power: e.power
			});
		},
		"MiscastBuff": (e, buff, entity, data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
				id: (e.original || "") + buff.id + e.type + e.trigger,
				type: "MiscastChance",
				duration: 1,
				power: e.power
			});
		},
		"StatBuff": (e, buff, entity, data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
				id: (e.original || "") + buff.id + e.type + "--" + e.stat + e.trigger,
				type: e.stat,
				duration: 1,
				power: e.power
			});
		},
		
		"DollMirrorCurse": (_e, buff, entity, data) => {
			// doll curse is paused while player is resisting compulsions
			// removed when the player advances a floor without the mirror in inventory
			if (!KDEntityBuffedStat(entity, "ResistCharm")) {
				// scan in reverse for the most recently added doll mirror
				let weapon = KinkyDungeonInventoryGet(buff.data?.weaponname);
				if (weapon && KinkyDungeonCanUseWeapon(undefined, undefined, KDWeapon({name: buff.data?.weaponname}))) {
					
					
					if (KDGameData.PrisonerState == 'parole' || KDGameData.PrisonerState == 'jail' || 
						KinkyDungeonLeashingEnemy() != null
					) {
						if (KinkyDungeonPlayerWeapon == weapon.name) {
							// force equip
							if (!buff.aura) buff.auraSprite = "Null";
							if (!buff.aura) buff.buffSprite = true;
							if (!buff.aura) buff.aura = "#6b37cc";
							
							KinkyDungeonSendTextMessage(10, TextGet("KDDollMirrorCurseUnequip", {
								Weapon: KDGetItemNameString(buff.data.weaponname)
							}), "#6b37cc", 4);
							if (KDSoundEnabled()) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/Fwoosh.ogg");
							

							KDSendInput("unequipWeapon", {
								weapon: weapon.name,
							})
							
						}
					} else {
						if (KinkyDungeonPlayerWeapon != weapon.name) {
							
							// force equip
							if (!buff.aura) buff.auraSprite = "Null";
							if (!buff.aura) buff.buffSprite = true;
							if (!buff.aura) buff.aura = "#6b37cc";
							KinkyDungeonSendTextMessage(10, TextGet("KDDollMirrorCurseEquip", {
								Weapon: KDGetItemNameString(buff.data.weaponname)
							}), "#6b37cc", 4);
							if (KDSoundEnabled()) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/Evil.ogg");
							
							KDSendInput("switchWeapon", {
								weapon: weapon.name,
							})
						}
					}

				}
			}
		},
		"poisonSleep": (_e, buff, entity, data) => {
			if (KDIsImmuneToDrugs(entity)) return;
			if (entity.player) {
				KinkyDungeonSleepiness = Math.max(KinkyDungeonSleepiness,
					Math.min(8* KinkyDungeonMultiplicativeStat(
						KDEntityBuffedStat(KinkyDungeonPlayerEntity, "poisonDamageResist")),
					KinkyDungeonSleepiness + 1.7*data.delta));
			}
		},
		"EssenceMote": (_e, _buff, entity, _data) => {
			if (entity == KDPlayer()) {
				_buff.power = (_buff.duration) * _e.mult;
			}
		},

		"TrainingUnit": (_e, _buff, entity, _data) => {
			if (!entity.player) {
				if (!KDMapData.PrisonStateStack.includes("Training")) {
					KDRemoveEntity(entity, false, false, true);
				}
			}
		},

		"Corrupted": (e, buff, entity, data) => {
			if (entity.player) {
				if (KinkyDungeonBrightnessGet(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y) > KDShadowThreshold) {
					buff.power = Math.min(0, buff.power + (e.power
						* Math.min(10, KinkyDungeonBrightnessGet(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y) / KDShadowThreshold)
					) * data.delta);
					buff.text = Math.round(buff.power * 100) + "%";
					if (buff.power < 0) {
						buff.duration = 9999;
					} else {
						buff.duration = 0;
					}
				}
			}
		},
		"ShadowDommed": (_e, buff, entity, _data) => {
			if (buff.duration > 0) {
				if (entity.player) {
					if (!KDIsPlayerTethered(KinkyDungeonPlayerEntity)) {
						buff.duration = 0;
					}
					KinkyDungeonSetFlag("PlayerDommed", 2);
				}
			}
		},
		"Haunting": (e, buff, entity, _data) => {
			if (buff.power > 0 && entity.player) {
				let tags = ["comfyRestraints", "trap"];
				let restraintAdd = KinkyDungeonGetRestraint({ tags: [...tags] }, KDGetEffLevel(), KDCurrIndex(), true, "Purple",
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
				if (!KinkyDungeonFlags.has("GhostHaunted") && !(KDNearbyEnemies(entity.x, entity.y, 1.5).filter((enemy) => {
					return KinkyDungeonAggressive(enemy);
				}).length > 0) && restraintAdd) {
					if (KDRandom() < 0.1 && KDNearbyEnemies(entity.x, entity.y, e.dist).filter((enemy) => {
						return KinkyDungeonAggressive(enemy);
					}).length > 0) {
						buff.power -= 1;
						KinkyDungeonAddRestraintIfWeaker(restraintAdd, KDGetEffLevel(), true, "Purple", true);
						KinkyDungeonSendTextMessage(5, TextGet("KDHaunting").replace("RestraintAdded", TextGet("Restraint" + restraintAdd.name)), KDBaseRed, 1);
						if (e.count > 1) {
							for (let i = 1; i < e.count; i++) {
								restraintAdd = KinkyDungeonGetRestraint({ tags: [...tags] }, KDGetEffLevel(), KDCurrIndex(), true, "Purple");
								KinkyDungeonAddRestraintIfWeaker(restraintAdd, KDGetEffLevel(), true, "Purple", true);
								KinkyDungeonSendTextMessage(5, TextGet("KDHaunting").replace("RestraintAdded", TextGet("Restraint" + restraintAdd.name)), KDBaseRed, 1);
							}
						}
						KinkyDungeonSetFlag("GhostHaunted", 2 + Math.round(KDRandom() * 3));
					}
				}
			} else {
				buff.duration = 0;
			}
		},

		"Haunting_GhostDeal": (e, buff, entity, _data) => {
			if (buff.power > 0 && entity.player && (!e.chance || KDRandom() < e.chance || KinkyDungeonFlags.get("GhostDeal_Lock"))) {
				let tags = ["comfyRestraints", "trap"];
				let lockies = KDRandom() < 0.67;
				let lockable =  lockies ? KDLockableRestraints() : undefined;
				if (lockable?.length > 0) {

					if (!KinkyDungeonFlags.has("GhostDeal") || KinkyDungeonFlags.get("GhostDeal") < 10 || KinkyDungeonFlags.get("GhostDeal_Lock")) {
						let itemTolock = lockable[Math.floor(lockable.length * KDRandom())];
						if (itemTolock) {
							let lock = KDGetGhostLock(buff, entity);
							if (lock) {
								KinkyDungeonSendTextMessage(7, TextGet("KDHauntingDealLock", {
									Restraint: KDGetItemName(itemTolock),
									LockType: TextGet("Kinky" + lock + "LockType")
								}), KDBaseRed, 8);
								KinkyDungeonLock(itemTolock, lock);
							}
						}
					}
				} else if (!KinkyDungeonFlags.get("GhostDeal_Lock")) {
					let restraintAdd = KinkyDungeonGetRestraint({ tags: [...tags] }, KDGetEffLevel(), KDCurrIndex(), true, "None",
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
							allowLowPower: true,
					});

					if (!KinkyDungeonFlags.has("GhostDeal") && restraintAdd) {
							if (KDNearbyEnemies(entity.x, entity.y, e.dist).filter((enemy) => {
								return KinkyDungeonAggressive(enemy);
							}).length > 0) {
								//buff.power -= 1;
								KinkyDungeonAddRestraintIfWeaker(restraintAdd, KDGetEffLevel(), true, "None", true);
								KinkyDungeonSendTextMessage(7, TextGet("KDHauntingDeal").replace("RestraintAdded", TextGet("Restraint" + restraintAdd.name)), KDBaseRed, 8);
								if (e.count > 1) {
									for (let i = 1; i < e.count; i++) {
										restraintAdd = KinkyDungeonGetRestraint({ tags: [...tags] }, KDGetEffLevel(), KDCurrIndex(), true, "");
										KinkyDungeonAddRestraintIfWeaker(restraintAdd, KDGetEffLevel(), true, "None", true);
										KinkyDungeonSendTextMessage(5, TextGet("KDHaunting").replace("RestraintAdded", TextGet("Restraint" + restraintAdd.name)), KDBaseRed, 1);
									}
								}
								KinkyDungeonSetFlag("GhostDeal", 12 + Math.round(KDRandom() * 38));
								KinkyDungeonSetFlag("GhostDeal_Lock", 8);
							}
						}
					}
				}
				
				
		},
		
		"Haunting_GhostDealPleasure": (e, buff, entity, _data) => {
			if (buff.power > 0 && entity.player && (!e.chance || KDRandom() < e.chance)) {
				
				if (!KinkyDungeonFlags.has("GhostDealPleasure") && ((
					KinkyDungeonStatDistraction < KinkyDungeonStatDistractionMax * 0.25 || KinkyDungeonStatDistraction > KinkyDungeonStatDistractionMax * 0.7
						|| KinkyDungeonStatDistractionLower > KinkyDungeonStatDistractionLower * 0.75
				) || (KDNearbyEnemies(entity.x, entity.y, 1.5).filter((enemy) => {
					return KinkyDungeonAggressive(enemy);
				}).length > 0))) {
					//buff.power -= 1;
					let str = TextGet("KDHauntingDealPleasure");
					let amount = 1 + Math.round(15 * KDRandom())/10;

					let delay = 80 + Math.round(KDRandom() * 130);
					if (KinkyDungeonFlags.get("GhostDecideRelease")) {
						delay = Math.ceil(delay / 50);
					} else 
					if (!KDIsEdged(entity)) {
						delay = Math.ceil(delay / 30);
					} else if (KDRandom() < 0.25) {
						KinkyDungeonSetFlag("GhostDecideRelease", Math.round(20 + KDRandom() * 50));
					}
					
					KinkyDungeonTeaseLevelBypass += amount*2;

					let dmg = KinkyDungeonDealDamage({
						type: "grope",
						damage: amount*0.5,
						distract: amount,
						flags: ["DoT"],

					}, undefined, undefined, true).string;

					let sfx = "Grope";
					if (KDRandom() < 0.4) sfx = "Grope2";
					else if (KDRandom() < 0.33) sfx = "Slap";

					KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + sfx + ".ogg", undefined, 1);

					KinkyDungeonSendTextMessage(5, str.KDReplaceOrAddDmg(dmg), KDBaseRed, 1);
					
					KinkyDungeonSetFlag("GhostDealPleasure", delay);
					
				}
			}
		},
		"Cursed": (e, buff, entity, _data) => {
			if (buff.power > 0 && entity.player) {
				if (KinkyDungeonStatDistraction > 0.99 * KinkyDungeonStatDistractionMax) {
					if (KDEntityHasFlag(entity, "bf_cursed_skip")) return;
					let tags = ["obsidianRestraints", "shadowLatexRestraints", "shadowLatexPetsuit", "shadowLatexRestraintsHeavy"];
					let restraintAdd = KinkyDungeonGetRestraint({ tags: ["invisRestraints"] }, KDGetEffLevel(), KDCurrIndex(),
						true, "Purple", undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, {
						ForceDeep: true,
						allowLowPower: true,
					});
					if (!restraintAdd) restraintAdd = KinkyDungeonGetRestraint({ tags: [...tags] }, KDGetEffLevel(), KDCurrIndex(),
							true, "Purple", undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, {
							ForceDeep: true,
							allowLowPower: true,
						});
					if (restraintAdd) {
						if (KDRandom() < 0.2) {
							if (!KinkyDungeonStatsChoice.get("Haunted")) {
								buff.power -= 1;
							}
							KinkyDungeonAddRestraintIfWeaker(restraintAdd, KDGetEffLevel(), true, "Purple", true, undefined, undefined, "Curse", true);
							KinkyDungeonSendTextMessage(5, TextGet("KDObserverCursed").replace("RestraintAdded", TextGet("Restraint" + restraintAdd.name)), KDBaseRed, 1);
							if (e.count > 1) {
								for (let i = 1; i < e.count; i++) {
									restraintAdd = KinkyDungeonGetRestraint({ tags: ["invisRestraints"] }, KDGetEffLevel(), KDCurrIndex(), true, "Purple");
									if (!restraintAdd) restraintAdd = KinkyDungeonGetRestraint({ tags: [...tags] }, KDGetEffLevel(), KDCurrIndex(), true, "Purple");

									KinkyDungeonAddRestraintIfWeaker(restraintAdd, KDGetEffLevel(), true, "Purple", true, undefined, undefined, "Curse", true);
									KinkyDungeonSendTextMessage(5, TextGet("KDObserverCursed").replace("RestraintAdded", TextGet("Restraint" + restraintAdd.name)), KDBaseRed, 1);
								}
							}
							KinkyDungeonSetFlag("ObserverCursed", 2 + Math.round(KDRandom() * 3));
						}
					} else {
						KDSetIDFlag(entity.id, "bf_cursed_skip", 4 + Math.floor(KDRandom() * 10));
					}
				}
			} else {
				buff.duration = 0;
			}
		},
		"BoundByFate": (e, buff, entity, _data) => {
			if (buff.duration > 0) {
				if (entity.player) {
					if (!KDEffectTileTags(entity.x, entity.y).fate) {
						buff.duration = 0;
						KinkyDungeonPlayerEffect(KinkyDungeonPlayerEntity, "soul", { name: "StarBondage", count: e.count, kind: e.kind, power: e.power, damage: e.damage });
						KDRemoveAoEEffectTiles(entity.x, entity.y, ["fate"], 1.5);
					}
				}
			}
		},
		"Taunted": (e, buff, entity, _data) => {
			if (buff.duration > 0) {
				if (entity.player) {
					if (!KinkyDungeonFlags.get("tut_taunt")) {
						KinkyDungeonSendTextMessage(10, TextGet("KDTut_Taunt"), KDTutorialColor, 10);
						KinkyDungeonSetFlag("tut_taunt", -1);
					}
					if (!KDEffectTileTags(entity.x, entity.y).taunt) {
						buff.duration = 0;
						
						if (!KinkyDungeonFlags.get("tut_tauntfail")) {
							KinkyDungeonSendTextMessage(10, TextGet("KDTut_TauntFail"), KDTutorialColor, 10);
							KinkyDungeonSetFlag("tut_tauntfail", -1);
							KDStartDialog("TauntFail");
						}
						KinkyDungeonPlayerEffect(KinkyDungeonPlayerEntity, "soul", { name: "TauntShame", count: e.count, kind: e.kind, power: e.power, damage: e.damage });
						KDRemoveAoEEffectTiles(entity.x, entity.y, ["taunt"], 10);
					}
				}
			}
		},
		"ApplyConduction": (e, _buff, entity, _data) => {
			let changes: Record<string, any> = {};
			if (e.duration) changes.duration = e.duration;
			if (e.power) changes.power = e.power;
			KDApplyBuffToEntity(entity, KDConduction, changes);
		},
		"ApplySlowed": (e, _buff, entity, _data) => {
			let changes: Record<string, any> = {};
			if (e.duration) changes.duration = e.duration;
			if (e.power) changes.power = e.power;
			KDApplyBuffToEntity(entity, KDSlowed, changes);
		},
		"ApplyKnockback": (e, _buff, entity, _data) => {
			let changes: Record<string, any> = {};
			if (e.duration) changes.duration = e.duration;
			if (e.power) changes.power = e.power;
			KDApplyBuffToEntity(entity, KDKnockbackable, changes);
		},
		"ApplyVuln": (_e, _buff, entity, _data) => {
			if (!entity.player) {
				if (!entity.vulnerable) entity.vulnerable = 1;
			}
		},
		"ApplyAttackSlow": (e, _buff, entity, _data) => {
			let changes: Record<string, any> = {};
			if (e.duration) changes.duration = e.duration;
			if (e.power) changes.power = e.power;
			KDApplyBuffToEntity(entity, KDAttackSlow, changes);
		},
		"ApplySilence": (e, buff, entity, _data) => {
			if (!buff.duration) return;
			if (!entity.player && entity.Enemy.bound) {
				if (!e.prereq || KDCheckPrereq(entity, e.prereq))
					KDSilenceEnemy(entity, e.duration);
			}
		},
		"ApplyGlueVuln": (e, _buff, entity, _data) => {
			let changes: Record<string, any> = {};
			if (e.duration) changes.duration = e.duration;
			if (e.power) changes.power = e.power;
			KDApplyBuffToEntity(entity, KDGlueVulnLow, changes);
		},
		"RemoveDrench": (_e, _buff, entity, _data) => {
			if (!KDWettable(entity)) {
				if (entity.player) {
					delete KinkyDungeonPlayerBuffs.Drenched;
					delete KinkyDungeonPlayerBuffs.Drenched2;
					delete KinkyDungeonPlayerBuffs.Drenched3;
				} else {
					delete entity.buffs.Drenched;
					delete entity.buffs.Drenched2;
					delete entity.buffs.Drenched3;
				}
			}
		},
		"Evaporate": (e, buff, entity, data) => {
			if (data.delta) {
				let DrySpeed = -1 + KinkyDungeonMultiplicativeStat(-KDEntityBuffedStat(entity, "DrySpeed") * (e.mult || 1.0));
				if (DrySpeed != 0) {
					buff.duration = Math.max(0, buff.duration - data.delta * DrySpeed);
				}
			}

		},

		"BreakFree": (_e, _buff, entity, _data) => {
			if (KinkyDungeonStatWill <= 0.01) {
				if (entity.player) {
					delete KinkyDungeonPlayerBuffs.BreakFree;
				}
			}
		},

		"RemoveConduction": (_e, _buff, entity, _data) => {
			if (!KDConducting(entity)) {
				if (entity.player) {
					delete KinkyDungeonPlayerBuffs.Conduction;
				} else {
					delete entity.buffs.Conduction;
				}
			}
		},
		"RemoveSlimeWalk": (_e, buff, entity, _data) => {
			if (KDSlimeImmuneEntity(entity)) {
				if (entity.player) {
					delete KinkyDungeonPlayerBuffs[buff.id];
				} else {
					delete entity.buffs[buff.id];
				}
			}
		},
		"RemoveNoPlug": (e, buff, entity, data) => {
			if (!(KDEntityBuffedStat(entity, "Plug") > 0) && (!e.prereq || KDCheckPrereq(entity, e.prereq, e, data))) {
				if (entity.player) {
					delete KinkyDungeonPlayerBuffs[buff.id];
				} else {
					delete entity.buffs[buff.id];
				}
			}
		},
		"RemoveNoBelt": (e, buff, entity, data) => {
			if (!(KDGetNPCRestraints(entity.id)
				&& Object.values(KDGetNPCRestraints(entity.id))?.some((r) => {return KDRestraint(r)?.chastity}))) {
				if (entity.player) {
					delete KinkyDungeonPlayerBuffs[buff.id];
				} else {
					delete entity.buffs[buff.id];
				}
			}
		},

		"ExtendDisabledOrHelpless": (e, buff, entity, data) => {
			if (!entity.player && (KinkyDungeonIsDisabled(entity) || KDHelpless(entity)) && (!e.prereq || KDCheckPrereq(entity, e.prereq, e, data))) {
				buff.duration += data.delta;
			}
		},
		"ExtendDisabledOrHelplessOrChastity": (e, buff, entity, data) => {
			if (!entity.player && (KDEntityBuffedStat(entity, "Chastity") || KinkyDungeonIsDisabled(entity) || KDHelpless(entity)) && (!e.prereq || KDCheckPrereq(entity, e.prereq, e, data))) {
				buff.duration += data.delta;
			}
		},
		"RemoveAuraHelpless": (e, buff, entity, data) => {
			if (!entity.player && KDHelpless(entity) && (!e.prereq || KDCheckPrereq(entity, e.prereq, e, data))) {
				delete buff.aura;
			}
		},
		"RemoveFree": (e, buff, entity, data) => {
			if (!(entity.boundLevel > 0) && (!e.prereq || KDCheckPrereq(entity, e.prereq, e, data))) {
				if (entity.player) {
					delete KinkyDungeonPlayerBuffs[buff.id];
				} else {
					delete entity.buffs[buff.id];
				}
			}
		},
		"RemoveFreeStrict": (e, buff, entity, data) => {
			if (!(entity.boundLevel > 0 || KinkyDungeonHasStatus(entity)) && (!e.prereq || KDCheckPrereq(entity, e.prereq, e, data))) {
				if (entity.player) {
					delete KinkyDungeonPlayerBuffs[buff.id];
				} else {
					delete entity.buffs[buff.id];
				}
			}
		},
		"Distract": (e, _buff, entity, data) => {
			if (entity.Enemy?.bound && (!e.prereq || KDCheckPrereq(entity, e.prereq, e, data))) {
				KDAddDistraction(entity, data.delta * e.power);
			}
		},
		"RemoveBurning": (_e, _buff, entity, data) => {
			let drench = KDEntityGetBuff(entity, "Drenched");
			if (drench && drench.duration > data.delta) {
				if (entity.player) {
					delete KinkyDungeonPlayerBuffs.Burning;
				} else {
					delete entity.buffs.Burning;
				}
				drench.duration -= data.delta;
			}
		},
		"RemoveRestraint": (_e, buff, entity, data) => {
			// Removes restraint debuffs once the enemy has struggled out
			if (buff && buff.duration > data.delta && !entity.player) {
				if (!entity.Enemy.bound || entity.boundLevel <= 0.01)
					delete entity.buffs[buff.id];
			}
		},
		"ElementalEffect": (e, buff, entity, _data) => {
			if (buff.duration > 0) {
				if (entity.player) {
					KinkyDungeonDealDamage({
						type: e.damage,
						damage: e.power,
						time: e.time,
						bind: e.bind,
						distract: e.distract,
						addBind: e.addBind,
						bindType: e.bindType,
						flags: ["BurningDamage"],
						noInterrupt: true,
					});
				} else {
					KinkyDungeonDamageEnemy(entity, {
						type: e.damage,
						damage: e.power,
						time: e.time,
						bind: e.bind,
						distract: e.distract,
						addBind: e.addBind,
						bindType: e.bindType,
						flags: ["BurningDamage"]
					}, false, true, undefined, undefined, undefined);
				}
			}
		},

		"ShadowElementalEffect": (e, buff, entity, _data) => {
			if (KinkyDungeonBrightnessGet(entity.x, entity.y) <= KDShadowThreshold) {
				if (buff.duration > 0) {
					if (entity.player) {
						KinkyDungeonDealDamage({
							type: e.damage,
							damage: e.power,
							time: e.time,
							bind: e.bind,
							distract: e.distract,
							bindType: e.bindType,
							addBind: e.addBind,
							flags: ["BurningDamage"],
							noInterrupt: true,
						});
					} else {
						KinkyDungeonDamageEnemy(entity, {
							type: e.damage,
							damage: e.power,
							time: e.time,
							bind: e.bind,
							distract: e.distract,
							bindType: e.bindType,
							addBind: e.addBind,
							flags: ["BurningDamage"]
						}, e.power < 1, true, undefined, undefined, undefined);
					}
				}
			}
		},
		"UnShadowElementalEffect": (e, buff, entity, _data) => {
			if (KinkyDungeonBrightnessGet(entity.x, entity.y) > KDShadowThreshold) {
				if (buff.duration > 0) {
					if (entity.player) {
						KinkyDungeonDealDamage({
							type: e.damage,
							damage: e.power,
							time: e.time,
							bind: e.bind,
							distract: e.distract,
							bindType: e.bindType,
							addBind: e.addBind,
							flags: ["BurningDamage"],
							noInterrupt: true,
						});
					} else {
						KinkyDungeonDamageEnemy(entity, {
							type: e.damage,
							damage: e.power,
							time: e.time,
							bind: e.bind,
							distract: e.distract,
							bindType: e.bindType,
							addBind: e.addBind,
							flags: ["BurningDamage"]
						}, false, true, undefined, undefined, undefined);
					}
				}
			}
		},
	},
	"draw": {
		"EnemyAim": (e, buff, entity, data) => {
			if (entity == KDPlayer() || !buff.data) {
				// Do nothing
			} else {
				// Do aim subroutine
				let x = buff.data.x;
				let y = buff.data.y;
				let vx = buff.data.vx;
				let vy = buff.data.vy;
				if (x != undefined && y != undefined) {
					let ease = KDEasePosition(
						vx, vy, x, y, 0.01, KinkyDungeonDrawDelta, ""
					);
					buff.data.vx = ease.x;
					buff.data.vy = ease.y;

					KDDraw(kdenemystatusboard, kdpixisprites, entity.id + "_aimtarg",
						KinkyDungeonRootDirectory + e.sprite + ".png",
						(buff.data.vx - data.CamX) * KinkyDungeonGridSizeDisplay,
						(buff.data.vy - data.CamY) * KinkyDungeonGridSizeDisplay,
						KinkyDungeonSpriteSize, KinkyDungeonSpriteSize, undefined, {
						zIndex: -5,
						tint: 0xffe583,
					});
				}
			}
		},
	},

	"afterEnemyTick": {


		"nurseAura": (e, _buff, enemy, data) => {
			KDEventMapEnemy[e.trigger][e.type](e, enemy, data);
		},
		// Simple spell checkerboard pattern
		"spellX": (e, _buff, enemy, data) => {
			KDEventMapEnemy[e.trigger][e.type](e, enemy, data);
		},
		// Has 4 missiles, launches 1 at a time, reloads every e.time turns
		"Missiles": (e, buff, enemy, data) => {
			if (data.delta
				&& KinkyDungeonCanCastSpells(enemy)
				&& ((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy)))) {

				let dist = 11 - Math.min(4, buff.power);
				let nearby = (e.always || enemy.aware || enemy.vp > 0.5) ?
					KDNearbyEnemies(enemy.x, enemy.y, dist, enemy).filter((en) => {
						return !KDHelpless(en);
					}) : [];
				if ((e.always || enemy.aware || enemy.vp > 0.5)
					&& (e.always || nearby.length > 0 || KinkyDungeonAggressive(enemy))) {
					if (buff.power > 0) {
						let player = KDHostile(enemy, KDPlayer()) ? KDPlayer() : null;
						let playerdist = player ? KDistChebyshev(enemy.x - player.x, enemy.y - player.y) : dist + 1;
						if (nearby.length > 0) {
							nearby = nearby.filter((en) => {
								return KDistChebyshev(enemy.x - en.x, enemy.y - en.y) < playerdist;
							});
							if (nearby.length > 0) {
								// 3 attempts to retarget
								for (let i = 0; i < 3; i++) {
									player = nearby[Math.floor(KDRandom() * nearby.length)];
									if (KinkyDungeonCheckLOS(
										enemy,
										player,
										KDistChebyshev(enemy.x - player.x, enemy.y - player.y),
										dist, false, true, 1)) break;
								}
							}
						}

						if (!player) return;
						if (player && !enemy.aware) return;
						if (KinkyDungeonCheckLOS(
							enemy,
							player,
							KDistChebyshev(enemy.x - player.x, enemy.y - player.y),
							dist, false, true, 1)) {
							let origin = enemy;
							let spell = KinkyDungeonFindSpell(e.spell, true);
							let b = KinkyDungeonLaunchBullet(origin.x, origin.y,
								player.x, player.y,
								0.5, {
									noSprite: spell?.noSprite,
									faction: KDGetFaction(enemy),
									name: spell?.name,
									block: spell?.block,
									volatile: spell?.volatile,
									blockType: spell?.blockType,
									volatilehit: spell?.volatilehit,
									width: spell?.size,
									height: spell?.size,
									summon: spell?.summon,
									targetX: player.x,
									targetY: player.y,
									cast: Object.assign({}, spell?.spellcast),
									source: enemy.id,
									dot: spell?.dot,
									bulletColor: spell?.bulletColor,
									bulletLight: spell?.bulletLight,
									bulletSpin: spell?.bulletSpin,
									effectTile: spell?.effectTile,
									effectTileDurationMod: spell?.effectTileDurationMod,
									effectTileTrail: spell?.effectTileTrail,
									effectTileDurationModTrail: spell?.effectTileDurationModTrail,
									effectTileTrailAoE: spell?.effectTileTrailAoE,
									passthrough: spell?.noTerrainHit,
									noEnemyCollision: spell?.noEnemyCollision,
									alwaysCollideTags: spell?.alwaysCollideTags,
									nonVolatile: spell?.nonVolatile,
									noDoubleHit: spell?.noDoubleHit,
									pierceEnemies: spell?.pierceEnemies,
									piercing: spell?.piercing,
									events: spell?.events,
									lifetime: spell?.bulletLifetime || 1000,
									origin: { x: origin.x, y: origin.y },
									range: KDGetSpellRange(spell),
									hit: spell?.onhit,
								damage: {
										evadeable: spell?.evadeable,
										noblock: spell?.noblock,
									ignoreshield: spell?.ignoreshield,
									shield_crit: spell?.shield_crit, // Crit thru shield
									shield_stun: spell?.shield_stun, // stun thru shield
									shield_freeze: spell?.shield_freeze, // freeze thru shield
									shield_bind: spell?.shield_bind, // bind thru shield
									shield_snare: spell?.shield_snare, // snare thru shield
									shield_slow: spell?.shield_slow, // slow thru shield
									shield_distract: spell?.shield_distract, // Distract thru shield
									shield_vuln: spell?.shield_vuln, // Vuln thru shield

										damage: e.power || spell?.power,
										type: spell?.damage,
										distract: spell?.distract,
										distractEff: spell?.distractEff,
										desireMult: spell?.desireMult,
										bindEff: spell?.bindEff,
										bind: spell?.bind,
										bindType: spell?.bindType,
										boundBonus: spell?.boundBonus,
										time: spell?.time,
										flags: spell?.damageFlags
									},
									spell: spell
								}, false, enemy.x, enemy.y
							);
							b.visual_x = origin.x;
							b.visual_y = origin.y;
							let dist = KDistEuclidean(player.x - origin.x, player.y - origin.y);
							b.vy = 0.5 * (player.y - origin.y) / dist;
							b.vx = 0.5 * (player.x - origin.x) / dist;

							buff.power -= 1;
							KinkyDungeonSetEnemyFlag(enemy, "MissilesReload", e.time);
						}
					}
				}

				if (buff.power < (e.count || 4) && !KDEnemyHasFlag(enemy, "MissilesReload") && enemy.attackPoints < 1) {
					buff.power += 1;
					KinkyDungeonSetEnemyFlag(enemy, "MissilesReload", e.time);
				}
				buff.auraSprite = "Missiles" + Math.floor(buff.power);
			}
		},
		"Airbender": (e, buff, enemy, data) => {
			if (data.delta
				&& KinkyDungeonCanCastSpells(enemy)
				&& ((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy)))) {

				let dist = 3;
				let nearby = (e.always || enemy.aware || enemy.vp > 0.5) ?
					KDNearbyEnemies(enemy.x, enemy.y, dist, enemy).filter((en) => {
						return !KDHelpless(en);
					}) : [];
				if ((e.always || enemy.aware || enemy.vp > 0.5)
					&& (e.always || nearby.length > 0 || KinkyDungeonAggressive(enemy))) {
					if (buff.power > 0) {
						let player = KDHostile(enemy, KDPlayer()) ? KDPlayer() : null;
						let playerdist = player ? KDistChebyshev(enemy.x - player.x, enemy.y - player.y) : dist + 1;
						if (nearby.length > 0) {
							nearby = nearby.filter((en) => {
								return KDistChebyshev(enemy.x - en.x, enemy.y - en.y) < playerdist;
							});
							if (nearby.length > 0) {
								// 2 attempts to retarget
								for (let i = 0; i < 2; i++) {
									player = nearby[Math.floor(KDRandom() * nearby.length)];
									if (KinkyDungeonCheckLOS(
										enemy,
										player,
										KDistChebyshev(enemy.x - player.x, enemy.y - player.y),
										dist, false, true, 1)) break;
								}
							}
						}

						if (!player) return;
						if (player && !enemy.aware) return;
						if (KinkyDungeonCheckLOS(enemy, player,
							KDistChebyshev(enemy.x - player.x, enemy.y - player.y), dist, false, true, 1)) {
							let origin = enemy;
							let spell = KinkyDungeonFindSpell(e.spell, true);
							let b = KinkyDungeonLaunchBullet(origin.x, origin.y,
								player.x, player.y,
								0.5, {
									noSprite: spell.noSprite, faction: KDGetFaction(enemy), name: spell.name, block: spell.block, volatile: spell.volatile, blockType: spell.blockType,
								volatilehit: spell.volatilehit,
								width: spell.size, height: spell.size, summon: spell.summon,
								targetX: player.x, targetY: player.y,//cast: Object.assign({}, spell.spellcast),
								source: enemy.id, dot: spell.dot,
								bulletColor: spell.bulletColor, bulletLight: spell.bulletLight,
								bulletSpin: spell.bulletSpin,
								effectTile: spell.effectTile, effectTileDurationMod: spell.effectTileDurationMod,
								effectTileTrail: spell.effectTileTrail, effectTileDurationModTrail: spell.effectTileDurationModTrail, effectTileTrailAoE: spell.effectTileTrailAoE,
								passthrough: spell.noTerrainHit, noEnemyCollision: spell.noEnemyCollision, alwaysCollideTags: spell.alwaysCollideTags, nonVolatile: spell.nonVolatile, noDoubleHit: spell.noDoubleHit,
								pierceEnemies: spell.pierceEnemies, piercing: spell.piercing, events: spell.events,
								lifetime: (spell.bulletLifetime ? spell.bulletLifetime : 1000), origin: { x: origin.x, y: origin.y }, range: KDGetSpellRange(spell), hit: spell.onhit,
								damage: {
									evadeable: spell.evadeable, noblock: spell.noblock,
									ignoreshield: spell?.ignoreshield,
									shield_crit: spell?.shield_crit, // Crit thru shield
									shield_stun: spell?.shield_stun, // stun thru shield
									shield_freeze: spell?.shield_freeze, // freeze thru shield
									shield_bind: spell?.shield_bind, // bind thru shield
									shield_snare: spell?.shield_snare, // snare thru shield
									shield_slow: spell?.shield_slow, // slow thru shield
									shield_distract: spell?.shield_distract, // Distract thru shield
									shield_vuln: spell?.shield_vuln, // Vuln thru shield
									damage: spell.power, type: spell.damage, distract: spell.distract, distractEff: spell.distractEff, desireMult: spell.desireMult, bindEff: spell.bindEff, bind: spell.bind, bindType: spell.bindType, boundBonus: spell.boundBonus, time: spell.time, flags: spell.damageFlags
								},
								spell: spell
							}, false, enemy.x, enemy.y);
							b.visual_x = origin.x;
							b.visual_y = origin.y;
							let dist = KDistEuclidean(player.x - origin.x, player.y - origin.y);
							b.vy = spell.speed * (player.y - origin.y) / dist;
							b.vx = spell.speed * (player.x - origin.x) / dist;

							buff.power -= 1;
							KinkyDungeonSetEnemyFlag(enemy, "AirbenderReload", e.time);
						}
					}
				}

				if (buff.power < (e.count || 2) && !KDEnemyHasFlag(enemy, "AirbenderReload")) {
					buff.power += 1;
					KinkyDungeonSetEnemyFlag(enemy, "AirbenderReload", e.time);
				}
				buff.auraSprite = "Airbender" + Math.floor(buff.power);
			}
		},
	},

	"tickAfter": {
		"EnemyAim": (e, buff, entity, data) => {
			if (entity == KDPlayer() || !buff.data) {
				// Do nothing
			} else {
				KDApplyBuffToEntity(entity, KDAim2);
				KDApplyBuffToEntity(entity, KDAim3);
				if (KDEntityBuffedStat(entity, "Aim") <= 1.5 && data.delta > 0) {
					// Do aim subroutine
					let x = buff.data.x;
					let y = buff.data.y;
					if (x != undefined && y != undefined && entity.target && entity.tx && entity.ty) {
						if (x != entity.tx || y != entity.ty) {
							// move cursor
							let dist = Math.max(0, KDistChebyshev(x - entity.tx, y - entity.ty));
							let target = KDLookupID(entity.target, true);
							let vx = target ? (target.lastmove == KinkyDungeonCurrentTick ? target.x - target.lastx : 0) : 0;
							let vy = target ? (target.lastmove == KinkyDungeonCurrentTick ? target.y - target.lasty : 0) : 0;
							let tx = entity.tx + vx*dist/e.dist;
							let ty = entity.ty + vy*dist/e.dist;
							for (let i = 0; i < e.dist; i++) {
								if (buff.data.delay > 0) {
									buff.data.delay--;
								} else {
									let dir = KinkyDungeonGetDirection(tx - buff.data.x, ty - buff.data.y);
									if (dir.delta > 0) {
										buff.data.x += dir.x;
										buff.data.y += dir.y;
									}
								}

							}
							if (buff.data.x == tx && buff.data.y == ty) {
								KDApplyBuffToEntity(entity, KDAim, {
									power: 2,
									data: {
										x: buff.data.x,
										y: buff.data.y,
										vx: buff.data.vx,
										vy: buff.data.vy,
									},
								});
							}
						} else {
							// progress to aim 2
							KDApplyBuffToEntity(entity, KDAim, {
								power: 2,
								data: {
									x: buff.data.x,
									y: buff.data.y,
									vx: buff.data.vx,
									vy: buff.data.vy,
								},
							});
						}
					}
				}

			}
		},
		"ApplyConduction": (e, buff, entity, _data) => {
			if (!buff.duration) return;
			let changes: Record<string, any> = {};
			if (e.duration) changes.duration = e.duration;
			if (e.power) changes.power = e.power;
			KDApplyBuffToEntity(entity, KDConduction, changes);
		},
		"ApplySlowed": (e, buff, entity, _data) => {
			if (!buff.duration) return;
			let changes: Record<string, any> = {};
			if (e.duration) changes.duration = e.duration;
			if (e.power) changes.power = e.power;
			KDApplyBuffToEntity(entity, KDSlowed, changes);
		},
		"ApplyKnockback": (e, _buff, entity, _data) => {
			let changes: Record<string, any> = {};
			if (e.duration) changes.duration = e.duration;
			if (e.power) changes.power = e.power;
			KDApplyBuffToEntity(entity, KDKnockbackable, changes);
		},
		"ApplyVuln": (_e, _buff, entity, _data) => {
			if (!entity.player) {
				if (!entity.vulnerable) entity.vulnerable = 1;
			}
		},
		"ApplyAttackSlow": (e, buff, entity, _data) => {
			if (!buff.duration) return;
			let changes: Record<string, any> = {};
			if (e.duration) changes.duration = e.duration;
			if (e.power) changes.power = e.power;
			KDApplyBuffToEntity(entity, KDAttackSlow, changes);
		},
		"ApplySilence": (e, buff, entity, _data) => {
			if (!buff.duration) return;
			if (!entity.player && entity.Enemy.bound) {
				if (!e.prereq || KDCheckPrereq(entity, e.prereq))
					KDSilenceEnemy(entity, e.duration);
			}
		},
		"ApplyGlueVuln": (e, buff, entity, _data) => {
			if (!buff.duration) return;
			let changes: Record<string, any> = {};
			if (e.duration) changes.duration = e.duration;
			if (e.power) changes.power = e.power;
			KDApplyBuffToEntity(entity, KDGlueVulnLow, changes);
		},
	},
	"goldMult": {
		"moreExpensive": (e, buff, entity, _data) => {
			if (buff.power && !_data.sell && !_data.noScale) {
				_data.cost *= buff.power
			}
		},
		"moreValuable": (e, buff, entity, _data) => {
			if (buff.power && _data.sell && !_data.noScale) {
				_data.cost *= buff.power
			}
		}
	},
	"goldFlatBefore": {
		"biggercost": (e, buff, entity, _data) => {
			if (buff.power && !_data.sell && !_data.noScale) {
				_data.cost += buff.power
			}
		}
	},
	"goldFlatAfter": {
		"biggercost": (e, buff, entity, _data) => {
			if (buff.power && !_data.sell && !_data.noScale) {
				_data.cost += buff.power
			}
		}
	}
};

/**
 * @param event
 * @param e
 * @param buff
 * @param entity
 * @param data
 */
function KinkyDungeonHandleBuffEvent(event: string, e: KinkyDungeonEvent, buff: KDBuff, entity: entity, data: any) {
	if (event === e.trigger && KDEventMapBuff[e.dynamic ? "dynamic" : event] && KDEventMapBuff[e.dynamic ? "dynamic" : event][e.type]) {
		if (KDCheckCondition(e, data))
			KDEventMapBuff[e.dynamic ? "dynamic" : event][e.type](e, buff, entity, data);
	}
}


let KDEventMapOutfit: Record<string, Record<string, (e: KinkyDungeonEvent, outfit: outfit, data: any) => void>> = {
	"calcEvasion": {
		"AccuracyBuff": (e, _outfit, data) => {
			if (data.enemy && data.enemy.Enemy && data.enemy.Enemy.tags[e.requiredTag]) {
				data.hitmult *= e.power;
			}
		},
	},
	"calcSneak": {
		FactionStealth: (e, _outfit, data) => {
			if (data.enemy && (!e.kind || KDGetFaction(data.enemy) == e.kind)) {
				data.sneakThreshold += e.power || 0;
				data.visibility *= e.mult != undefined ? e.mult : 1;
			}
		}

	},
	"tick": {
		"sneakBuff": (e, outfit, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: outfit.name + "Sneak", type: "SlowDetection", power: e.power, constant: true, duration: 2, });
		},
		"armorBuff": (e, outfit, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: outfit.name + "Armor", type: "Armor", power: e.power, constant: true, duration: 2, });
		},
		"buff": (e, outfit, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: outfit.name + e.kind, type: e.kind, power: e.power, constant: true, duration: 2, });
		},
		"damageResist": (e, outfit, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: outfit.name + e.damage + "damageResist", type: e.damage + "DamageResist", power: e.power, constant: true, duration: 2, });
		},
	},

};

/**
 * @param Event
 * @param e
 * @param outfit
 * @param data
 */
function KinkyDungeonHandleOutfitEvent(Event: string, e: KinkyDungeonEvent, outfit: outfit, data: any) {
	if (Event === e.trigger && KDEventMapOutfit[e.dynamic ? "dynamic" : Event] && KDEventMapOutfit[e.dynamic ? "dynamic" : Event][e.type]) {
		if (KDCheckCondition(e, data))
			KDEventMapOutfit[e.dynamic ? "dynamic" : Event][e.type](e, outfit, data);
	}
}

let KDEventMapSpell: Record<string, Record<string, (e: KinkyDungeonEvent, spell: spell, data: any) => void>> = {
	"afterCalcMana": {
		"MakeEssenceMote": (e, spell, data) => {
			if (data.spell?.name == spell.name) {
				data.cost *= 1.0 / Math.max(1, (KinkyDungeonStatDistractionMax / 10));
			}
		}
	},
	"miscast": {
		"EssenceMote": (e, spell, data: MiscastEventData) => {
			if (KinkyDungeonFlags.get("essMote"))
				if (data.spell && (!data.spell.manacost || data.spell.noMiscast)) return;
			let slots: KDPoint[] = [];
			let x = KDPlayer().x;
			let y = KDPlayer().y;
			for (let X = -Math.ceil(spell.aoe); X <= Math.ceil(spell.aoe); X++)
				for (let Y = -Math.ceil(spell.aoe); Y <= Math.ceil(spell.aoe); Y++) {
					let dd = KDistEuclidean(X, Y);
					if ((X != 0 || Y != 0) && dd <= spell.aoe) {
						let loc = (x + X) + "," + (y + Y);
						if (KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(x + X, y + Y))) {
							if (KinkyDungeonEffectTilesGet(loc)) {
								for (let tile of Object.values(KinkyDungeonEffectTilesGet(loc))) {
									if (tile.tags && tile.tags.includes("mote")) {
										continue;
									}
								}
							}
							slots.push({ x: x + X, y: y + Y })
						}
					}
				}

			if (slots.length > 0) {
				let slot = slots[Math.floor(slots.length * KDRandom())];
				KDCreateEffectTile(slot.x, slot.y, {
					name: "DistractionMote"
				}, 0);
				if (!KDEventData.shockwaves) KDEventData.shockwaves = [];
				KDEventData.shockwaves.push({
					x: slot.x,
					y: slot.y,// - .167,
					radius: 1.5,
					sprite: "Particles/PinkGlow.png",
				});
				KinkyDungeonSetFlag("essMote", 1);

				//KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/MagicSlash.ogg");
			}
		},
	},
	"afterChangeCharge": {
		"Gunslinger": (e, _spell, data) => {
			if (-data.amountChanged > 0) {
				let player = KinkyDungeonPlayerEntity;
				let buff = KDEntityGetBuff(player, "BattleRhythm");
				let max = 0.4 * KinkyDungeonMultiplicativeStat(-KDEntityBuffedStat(player, "MaxBattleRhythm"));
				let mult = e.mult * KinkyDungeonMultiplicativeStat(-KDEntityBuffedStat(player, "MultBattleRhythm"));
				let powerAdded = 10 * -data.amountChanged * mult;
				if (powerAdded > 0)
					KinkyDungeonSetFlag("BRCombat", 20);
				if (!buff) {
					powerAdded = Math.min(powerAdded, max);
					KDApplyBuffToEntity(player,
						{
							id: "BattleRhythm",
							type: "BattleRhythm",
							aura: "#ff8933", auraSprite: "Null",
							buffSprite: true,
							power: powerAdded,
							duration: 9999, infinite: true,
							text: Math.round(100 * powerAdded),
						}
					);
					KinkyDungeonSendFloater(player, `+${Math.round(powerAdded * 100)} ${TextGet("KDBattleRhythm")}`, KDBaseOrange, 1.5);
				} else {
					let origPower = buff.power;
					buff.power += powerAdded;
					buff.power = Math.min(buff.power, max);
					buff.text = Math.round(100 * KDEntityBuffedStat(player, "BattleRhythm"));
					KinkyDungeonSendFloater(player, `+${Math.round((buff.power - origPower) * 100)} ${TextGet("KDBattleRhythm")}`, KDBaseOrange, 1.5);
				}

				// Set a flag to prevent duplicating this event
				//KinkyDungeonSetFlag("BattleRhythm" + data.castID, 1);
			}
		},
	},
	"beforeCalcComp": {
		"ReplaceVerbalIfFail": (e, spell, data) => {
			if (data.spell?.tags?.includes(e.requiredTag)) {
				if (data.spell.components) {
					let failedcomp = [];
					for (let comp of data.spell.components) {
						if (!KDSpellComponentTypes[comp].check(spell, data.x, data.y, KDPlayer())) {
							failedcomp.push(comp);
						}
					}
					let castdata = {
						targetX: data.targetX,
						targetY: data.targetY,
						spell: spell,
						components: data.components,
						flags: {
							miscastChance: KinkyDungeonMiscastChance,
						},
						gaggedMiscastFlag: false,
						gaggedMiscastType: "Gagged",
						query: true,
					};
					let cpp = KinkyDungeoCheckComponentsPartial(data.spell,
						data.x,
						data.y,
						false,
						false,
					);

					if (cpp.length > 0)
						KDDoGaggedMiscastFlag(castdata, cpp);
					let oldMiscast = castdata.flags.miscastChance;

					castdata = {
						targetX: data.targetX,
						targetY: data.targetY,
						spell: spell,
						components: ["Verbal"],
						flags: {
							miscastChance: KinkyDungeonMiscastChance,
						},
						gaggedMiscastFlag: false,
						gaggedMiscastType: "Gagged",
						query: true,
					};
					cpp = KinkyDungeoCheckComponentsPartial(data.spell,
						data.x,
						data.y,
						false,
						false,
					);

					if (cpp.length > 0)
						KDDoGaggedMiscastFlag(castdata, cpp);
					let newMiscast = castdata.flags.miscastChance;
					if (failedcomp.length > 0 || oldMiscast > newMiscast) {
						data.components = ["Verbal"];
					}
				}
			}
		},
	},
	"calcSpellRange": {
		"AddRange": (e, _spell, data) => {
			if (data.spell?.tags?.includes(e.requiredTag)) {
				data.range += e.power;
			}
		},
	},
	"afterPlayerAttack": {
		"BattleTrance": (e, _spell, data) => {
			if (!KinkyDungeonAttackTwiceFlag && (!e.chance || KDRandom() < e.chance)
				&& KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "BattleRhythm") >= 0.395) {
				if (data.enemy && data.enemy.hp > 0 && !(KDHelpless(data.enemy) && data.enemy.hp < 0.6)) {
					KinkyDungeonAttackTwiceFlag = true;
					KinkyDungeonLaunchAttack(data.enemy, 1);
					KinkyDungeonAttackTwiceFlag = false;
				} else if (data.enemy && (KDHelpless(data.enemy) || data.enemy.hp < 0.6)) {
					if (KDHasSpell("CombatManeuver")) {
						KDApplyBuffToEntity(KDPlayer(), {
							id: "CombatManeuverQuick",
							type: "Quickness",
							duration: 2,
							power: 1,
							endSleep: true, currentCount: -1, maxCount: 1, tags: ["quickness", "move", "attack", "cast"]
						});
						KinkyDungeonSendActionMessage(6, TextGet("KDCombatManeuver"), "#ffff33", 3);
					}
				}
			}
		},
	},
	"canOffhand": {
		"RogueOffhand": (_e, _spell, data) => {
			if (!data.canOffhand && KDHasSpell("RogueOffhand")) {
				if (!(KDWeapon(data.item)?.heavy || KDWeapon(data.item)?.massive)
					|| KDWeapon(data.item)?.tags?.includes("illum")) {
					data.canOffhand = true;
				}
			}
		},
		"WizardOffhand": (_e, _spell, data) => {
			if (!data.canOffhand && KDHasSpell("WizardOffhand")) {
				if (KDWeaponIsMagic(data.item) || KDWeapon(data.item)?.tags?.includes("illum")) {
					data.canOffhand = true;
				}
			}
		},
		"FighterOffhand": (_e, _spell, data) => {
			if (!data.canOffhand) {
				data.canOffhand = true;
			}
		},
	},
	"attackCost": {
		"CombatTraining": (e, _spell, data) => {
			if (KinkyDungeonStatWill > 0) {
				let amount = Math.min(e.power, e.mult * KinkyDungeonStatWill);
				data.mult *= 1 - amount;
			}
		},
		"BattleCost": (e, _spell, data) => {
			if (!e.prereq || KDCheckPrereq(null, e.prereq, e, data)) {
				data.mult *= Math.max(0, 1 - (e.mult * 100 * KDEntityBuffedStat(KinkyDungeonPlayerEntity, "BattleRhythm")));
			}
		},
	},
	"affinity": {
		"RogueEscape": (e, _spell, data: KDEventData_affinity) => {
			if (data.affinity == "Edge" || data.affinity == "Hook") {
				let nb = KDNearbyEnemies(data.entity.x, data.entity.y, e.dist).filter((enemy) => {
					return !enemy.Enemy.tags.ghost;
				});
				if (nb.length > 0) data.forceTrue = 2;
			}
		},
	},
	"postApply": {
		"RogueEscape": (e, _spell, data: KDEventData_PostApply) => {
			if (KinkyDungeonFlags.get("SelfBondage")) {
				let buff = KDEntityGetBuff(data.player, "RogueEscape");
				if (buff)
					buff.duration = 0;
				buff = KDEntityGetBuff(data.player, "RogueEscape2");
				if (buff)
					buff.duration = 0;
			} else if (!data.Link && !data.UnLink) {
				KDApplyBuffToEntity(data.player, {
					id: "RogueEscape",
					type: "FastStruggle",
					aura: KDBaseMint,
					buffSprite: true,
					power: e.power,
					duration: e.time,
				});
				KDApplyBuffToEntity(data.player, {
					id: "RogueEscape2",
					type: "BoostStruggle",
					power: 0.2 + KDCalcRestraintBlock() * 0.1 * 0.02,
					duration: e.time,
				});
			}
		},
	},
	"beforeCrit": {
		"RogueTraps2": (_e, _spell, data) => {
			if (data.faction == "Player" && data.spell && data.spell.tags?.includes("trap")) {
				data.forceCrit = true;
			}
		}
	},
	"postQuest": {
	},
	"blockPlayer": {
		"Riposte": (_e, _spell, data) => {
			KinkyDungeonDamageEnemy(data.enemy, {
				type: "stun",
				damage: 0,
				time: 3,
			}, false, true, undefined, undefined, undefined);
			if (!data.enemy?.vulnerable) {
				data.enemy.vulnerable = 1;
			}
		}
	},
	"beforeCast": {
		"RogueTraps": (_e, _spell, data) => {
			if (data.spell && data.spell.tags?.includes("trapReducible") && data.channel) {
				data.channel = 0;
			}
		}
	},
	"calcComp": {
		"OneWithSlime": (_e, _spell, data) => {
			if (data.spell && data.spell.tags && data.failed.length > 0 && (data.spell.tags.includes("slime") || data.spell.tags.includes("latex"))) {
				let tiles = KDGetEffectTiles(data.x, data.y);
				for (let t of Object.values(tiles)) {
					if (t.tags && (t.tags.includes("slime") || t.tags.includes("latex"))) {
						data.failed = [];
						return;
					}
				}
			}
		},
		"Psychokinesis": (_e, _spell, data) => {
			if (data.spell && data.spell.tags && data.failed.length > 0 && data.spell.tags.includes("telekinesis")) {
				if (KinkyDungeonStatDistraction < KinkyDungeonStatDistractionMax - 0.01) {
					data.failed = [];
				}
			}
		},
	},
	"calcCompPartial": {
		"OneWithSlime": (_e, _spell, data) => {
			if (data.spell && data.spell.tags && (data.failed.length > 0 || data.partial.length > 0) && (data.spell.tags.includes("slime") || data.spell.tags.includes("latex"))) {
				let tiles = KDGetEffectTiles(data.x, data.y);
				for (let t of Object.values(tiles)) {
					if (t.tags && (t.tags.includes("slime") || t.tags.includes("latex"))) {
						data.failed = [];
						data.partial = [];
						return;
					}
				}
			}
		},
		"Psychokinesis": (_e, _spell, data) => {
			if (data.spell && data.spell.tags && (data.failed.length > 0 || data.partial.length > 0) && data.spell.tags.includes("telekinesis")) {
				if (KinkyDungeonStatDistraction < KinkyDungeonStatDistractionMax - 0.01) {
					data.failed = [];
					data.partial = [];
				}
			}
		},
	},
	"canSprint": {
		"VaultBasic": (_e, _spell, data) => {
			if (!data.passThru && KinkyDungeonSlowLevel < 2) {
				let enemy = KinkyDungeonEntityAt(data.nextPosx, data.nextPosy);
				if (enemy && !enemy?.player && (KDIsFlying(enemy) || !KDIsImmobile(enemy))
					&& (KDIsFlying(enemy) || enemy.vulnerable || KinkyDungeonIsSlowed(enemy) || KinkyDungeonIsDisabled(enemy))) {
					data.passThru = true;
				}
			}
		},
		"Vault": (_e, _spell, data) => {
			if (!data.passThru && KinkyDungeonSlowLevel < 2) {
				let enemy = KinkyDungeonEntityAt(data.nextPosx, data.nextPosy);
				if (enemy && !enemy?.player && (KDIsFlying(enemy) || !KDIsImmobile(enemy))) {
					data.passThru = true;
				}
			}
		},
	},
	"perkOrb": {
		"Cursed": (_e, _spell, data) => {
			if (data.perks && data.perks.includes("Cursed")) {
				for (let shrine in KinkyDungeonShrineBaseCosts) {
					KinkyDungeonGoddessRep[shrine] = -25;
				}
			}
		},
	},
	"calcEdgeDrain": {
		"ChangeEdgeDrain": (e, _spell, data) => {
			data.edgeDrain *= e.mult || 1;
			data.edgeDrain += e.power || 0;
		},
	},
	"calcMaxStats": {
		"IronWill": (e, _spell, data) => {
			if (KinkyDungeonStatWill >= 9.999)
				data.staminaRate += e.power;
		},
		"SteadfastGuard": (e, _spell, _data) => {
			if (!e.power || KinkyDungeonStatWill >= e.power)
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: "SteadfastGuard",
					type: "RestraintBlock",
					power: (KinkyDungeonStatWill - (e.power || 0)) * e.mult,
					constant: true, duration: 2
				});
		},
		"IncreaseManaPool": (e, _spell, _data) => {
			KinkyDungeonStatManaPoolMax += e.power;
		},
	},
	"calcInvolOrgasmChance": {
		"OrgasmResist": (e, _spell, data) => {
			if (!KinkyDungeonPlayerBuffs?.d_OrgasmResist) {
				if (KDGameData.Shield > 0) {
					data.invol_chance *= 0;
				} else if (KinkyDungeonStatWill >= 0.1) {
					data.invol_chance *= Math.max(0, 1 - 10 * KinkyDungeonStatWill / KinkyDungeonStatWillMax);
				}

			}
		},
	},

	"orgasm": {
		"RestoreOrgasmMana": (e, _spell, data) => {
			//if (KinkyDungeonStatWill > 0) {
			let willPercentage = data.wpcost < 0 ? -KinkyDungeonStatWill / data.wpcost : 1.0;
			if (willPercentage > 0)
				KDChangeMana("spell", "orgasm", "tryOrgasm", 0, false, e.power * willPercentage);
			KDChangeMana("spell", "orgasm", "tryOrgasm", e.power, false, 0, false, willPercentage > 0.5);
			//}
		},
		"OrgasmDamageBuff": (e, spell, data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
				id: spell.name + "DamageBuff",
				type: "magicDamageBuff",
				power: e.power,
				duration: e.time + (data.stunTime || 0)
			});
		},
		"ChangeOrgasmStamina": (e, _spell, _data) => {
			KDGameData.OrgasmStamina *= e.mult || 1;
			KDGameData.OrgasmStamina += e.power || 0;
		},
	},
	"tryOrgasm": {
		"ChangeWPCost": (e, _spell, data) => {
			data.wpcost *= e.mult || 1;
			data.wpcost += e.power || 0;
		},
		"ChangeSPCost": (e, _spell, data) => {
			data.spcost *= e.mult || 1;
			data.spcost += e.power || 0;
		},
	},
	"deny": {
		"RestoreDenyMana": (e, _spell, data) => {
			let willPercentage = data.edgewpcost < 0 ? -KinkyDungeonStatWill / data.edgewpcost : 1.0;
			if (willPercentage > 0)
				KDChangeMana("spell", "deny", "tryOrgasm", 0, false, e.power * willPercentage);
			KDChangeMana("spell", "deny", "tryOrgasm", e.power, false, 0, false, willPercentage > 0.5);
		},
	},
	"calcEfficientMana": {
		"ManaCost": (e, _spell, data) => {
			data.efficiency += e.power;
		},
	},
	"calcMultMana": {
		"StaffUser1": (e, _spell, data) => {
			if (KinkyDungeonPlayerDamage && KDWeaponIsMagic({ name: KinkyDungeonPlayerWeapon }))
				data.cost = Math.max(data.cost * e.power, 0);
		},
		"StaffUser3": (e, _spell, data) => {
			if (data.spell && data.spell.upcastFrom)
				data.cost = data.cost * e.power;
		},
		"TheShadowWithin": (e, _spell, data) => {
			let player = KinkyDungeonPlayerEntity;
			if (data.spell?.name == "ShadowDance")
				if (!(KinkyDungeonBrightnessGet(player.x, player.y) < KDShadowThreshold || KDNearbyEnemies(player.x, player.y, 1.5).some((en) => { return en.Enemy?.tags?.shadow; })))
					data.cost = Math.max(data.cost * e.mult);
		},
	},
	"beforeCalcMana": {
		"ManaRegen": (e, _spell, data) => {
			if (!KinkyDungeonPlayerBuffs.ManaRegenSuspend || KinkyDungeonPlayerBuffs.ManaRegenSuspend.duration < 1) {
				if (data.spell && (data.spell.active || (!data.spell.passive && !data.passive)))
					data.cost = Math.max(0, data.cost - KinkyDungeonStatManaMax * e.mult);
			}
		},
	},
	"beforeMultMana": {
		"KineticMastery": (e, _spell, data) => {
			if (data.spell?.tags?.includes(e.requiredTag) && KinkyDungeonPlayerDamage?.light) {
				data.cost = Math.max(0, data.cost * e.mult);
			}
		},
	},
	"calcMana": {
		"HeavyKinetic": (e, spell, data) => {
			if (data.spell?.name == spell?.name && KinkyDungeonPlayerDamage?.heavy && !KinkyDungeonFlags.get("KineticMastery")) {
				data.cost += e.power;
			}
		},
		"StaffUser2": (e, _spell, data) => {
			if (data.spell && !data.spell.passive && data.spell.type != 'passive')
				data.cost = Math.max(data.cost - e.power, Math.min(data.cost, 1));
		},
	},
	"afterMultMana": {
		//
	},
	"calcMiscast": {
		"ManaBurst": (_e, _spell, data) => {
			if (KinkyDungeonStatDistraction / KinkyDungeonStatDistractionMax > 0.99 || KinkyDungeonPlayerBuffs.ManaBurst) data.miscastChance -= 1.0;
		},
	},
	"duringPlayerDamage": {
		"ArcaneBarrier": (_e, _spell, _data) => {
			/*if (data.dmg > 0) {
				let player = KinkyDungeonPlayerEntity;
				let buff = KDEntityGetBuff(player, "ArcaneEnergy");
				let amount = KDEntityBuffedStat(player, "ArcaneEnergy");
				let efficiency = KinkyDungeonMultiplicativeStat(-e.power + KDEntityBuffedStat(player, "EfficiencyArcaneEnergy"));

				let dmgBefore = data.dmg;
				data.dmg = Math.max(0, data.dmg - Math.max(0, amount * (e.mult || 1)));

				if (buff) {
					KinkyDungeonSendFloater(KinkyDungeonPlayerEntity, `-${Math.round((dmgBefore - data.dmg)*efficiency*10)} ${TextGet("KDArcaneEnergy")}`, KDBaseLightBlue, 3);
					buff.power = Math.max(0, buff.power - (dmgBefore - data.dmg)*efficiency);
					if (buff.power <= 0) buff.duration = 0;
					buff.text = Math.round(10 * KDEntityBuffedStat(player, "ArcaneEnergy"));
				}
			}*/
		}
	},
	"doAttackCalculation": {
		"BattleRhythm": (e, _spell, data) => {
			if (data.target?.player && data.attacker) {
				let player = KinkyDungeonPlayerEntity;
				let buff = KDEntityGetBuff(player, "BattleRhythm");
				let power = KDEntityBuffedStat(player, "BattleRhythm");
				let efficiency = 2.5 * KinkyDungeonMultiplicativeStat(KDEntityBuffedStat(player, "EfficiencyBattleRhythm"));
				let mult = power;
				let wouldHit = (data.EvasionRoll > data.BaseEvasion * KinkyDungeonMultiplicativeStat(data.accuracy - 1) - data.playerEvasion)
					&& (data.BlockRoll > data.BaseBlock * KinkyDungeonMultiplicativeStat(data.accuracy - 1) - data.playerBlock);
				data.accuracy = Math.max(0, data.accuracy - mult);
				let wouldHit2 = (data.EvasionRoll > data.BaseEvasion * KinkyDungeonMultiplicativeStat(data.accuracy - 1) - data.playerEvasion)
					&& (data.BlockRoll > data.BaseBlock * KinkyDungeonMultiplicativeStat(data.accuracy - 1) - data.playerBlock);
				if (power > 0 && wouldHit && !wouldHit2 && KDGameData.AncientEnergyLevel >= (e.energyCost || 0)) {
					if (buff) {
						let enemyPower = (data.attacker.Enemy?.power || 1) * 0.01;
						KinkyDungeonSendTextMessage(4, TextGet("KDBattleRhythmDodge"), "#aaff00", 2);
						KinkyDungeonSendFloater(KinkyDungeonPlayerEntity, `-${Math.round(efficiency * enemyPower * 100)} ${TextGet("KDBattleRhythm")}`, KDBaseOrange, 1.5);
						buff.power = Math.max(0, buff.power - efficiency * enemyPower);
						if (buff.power <= 0) buff.duration = 0;
						buff.text = Math.round(100 * KDEntityBuffedStat(player, "BattleRhythm"));
					}
				}
			}
		},
	},
	"calcEnemyAccuracy": {
		"BattleRhythm": (e, _spell, data) => {
			if (data.target?.player && data.attacker) {
				let player = KinkyDungeonPlayerEntity;
				let power = KDEntityBuffedStat(player, "BattleRhythm");
				let mult = power;
				data.accuracy = Math.max(0, data.accuracy - mult);
			}
		},
	},
	"afterPlayerCast": {
		"ManaRegenSuspend": (e, _spell, data) => {
			if ((data.spell && data.spell.manacost != 0) && (!(KDEntityHasBuff(KinkyDungeonPlayerEntity, "ManaRegenSuspend", true)) || !KDHasSpell("ManaRegenPlus2"))) {
				let duration = KDHasSpell("ManaRegenFast2") ? e.time * 0.375 : (KDHasSpell("ManaRegenFast") ? e.time * 0.625 : e.time);
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: "ManaRegenSuspend",
					type: "ManaRegenSuspend",
					power: 1,
					duration: Math.ceil(duration),
					aura: KDBaseRed, auraSprite: "AuraX",
					buffSprite: true,
				});
			}
		},
		"Psychokinesis": (e, _spell, data) => {
			if (data.spell && data.spell.tags && data.spell.tags.includes("telekinesis")) {
				if (KinkyDungeoCheckComponents(data.spell, KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, true).failed.length > 0) {
					KDChangeDistraction("psychic", "spell", "cast", (data.spell.manacost ? data.spell.manacost : 1) * e.mult);
				}
			}
		},
	},
	"afterSpellTrigger": {
		"ManaRegenSuspend": (e, _spell, data) => {
			if ((data.spell && !data.Passive && data.spell.manacost != 0) && (!KDEntityHasBuff(KinkyDungeonPlayerEntity, "ManaRegenSuspend") || !KDHasSpell("ManaRegenPlus2"))) {
				let duration = KDHasSpell("ManaRegenFast2") ? e.time * 0.375 : (KDHasSpell("ManaRegenFast") ? e.time * 0.625 : e.time);
				if (data.Toggle) duration *= 0.5;
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: "ManaRegenSuspend",
					type: "ManaRegenSuspend",
					power: 1,
					duration: Math.ceil(duration),
					aura: KDBaseRed, auraSprite: "AuraX",
					buffSprite: true,
				});
			}
		},
	},
	"spellTrigger": {
		"ArcaneStore": (_e, _spell, data) => {
			if (!data.spell) return;
			if (!data.castID) data.castID = KinkyDungeonGetSpellID();
			if (!data.manacost) data.manacost = KinkyDungeonGetManaCost(data.spell, data.Passive, data.Toggle);
			if (data.manacost > 0 && !KinkyDungeonFlags.get("ArcaneStore" + data.castID)) {
				let player = KinkyDungeonPlayerEntity;
				let mult = 0.4 * KinkyDungeonMultiplicativeStat(KDEntityBuffedStat(player, "MultArcaneEnergy"));
				let powerAdded = data.manacost * mult;

				KDAddArcaneEnergy(player, powerAdded);

				// Set a flag to prevent duplicating this event
				KinkyDungeonSetFlag("ArcaneStore" + data.castID, 1);
			}
		},
	},
	"playerCast": {
		"ArcaneStore": (_e, _spell, data) => {
			if (data.spell && data.manacost > 0 && !KinkyDungeonFlags.get("ArcaneStore" + data.castID)) {
				let player = KinkyDungeonPlayerEntity;
				let mult = 0.4 * KinkyDungeonMultiplicativeStat(KDEntityBuffedStat(player, "MultArcaneEnergy"));
				let powerAdded = data.manacost * mult;

				KDAddArcaneEnergy(player, powerAdded);

				// Set a flag to prevent duplicating this event
				KinkyDungeonSetFlag("ArcaneStore" + data.castID, 1);
			}
		},
		"ArcaneBlast": (e, _spell, data) => {
			if (data.spell && data.spell.name == "ArcaneBlast") {
				let player = KinkyDungeonPlayerEntity;
				let buff = KDEntityGetBuff(player, "ArcaneEnergy");
				let power = KDEntityBuffedStat(player, "ArcaneEnergy");
				let efficiency = KinkyDungeonMultiplicativeStat(KDEntityBuffedStat(player, "EfficiencyArcaneEnergy"));
				if (power > 0 && data.bulletfired && KDGameData.AncientEnergyLevel >= (e.energyCost || 0)) {
					let damage = Math.min(KinkyDungeonStatManaMax * e.mult, power);

					data.bulletfired.bullet.damage.damage = damage;
					if (buff) {
						KinkyDungeonSendFloater(KinkyDungeonPlayerEntity, `-${Math.round(efficiency * damage * 10)} ${TextGet("KDArcaneEnergy")}`, KDBaseLightBlue, KDToggles.FastFloaters ? 0.7 : 1.5);
						buff.power = Math.max(0, buff.power - efficiency * damage);
						if (buff.power <= 0) buff.duration = 0;
						buff.text = Math.round(10 * KDEntityBuffedStat(player, "ArcaneEnergy"));
					}
				}
			}
		},
		"ArrowFireSpell": (e, _spell, data) => {
			if (data.bulletfired && data.bulletfired.bullet?.spell?.tags?.some((t: string) => { return e.tags.includes(t); }) && KDGameData.AncientEnergyLevel > (e.energyCost || 0)) {
				KDChangeCharge("arrow", "spell", "cast", (-e.energyCost || 0));
				data.bulletfired.bullet.spell = KinkyDungeonFindSpell(e.spell, true);
				data.bulletfired.bullet.name = e.spell;
				if (data.bulletfired.bullet.damage) {
					if (e.power != undefined)
						data.bulletfired.bullet.damage.damage += e.power;
					if (e.damage != undefined)
						data.bulletfired.bullet.damage.type = e.damage;
					if (e.bind != undefined)
						data.bulletfired.bullet.damage.bind = e.bind;
					if (e.bindEff != undefined)
						data.bulletfired.bullet.damage.bindEff = e.bindEff;
					if (e.bindType != undefined)
						data.bulletfired.bullet.damage.bindType = e.bindType;
					if (e.addBind != undefined)
						data.bulletfired.bullet.damage.addBind = e.addBind;
					data.bulletfired.bullet.damage.time = e.time;
				}
				// Unique to FireSpell
				if (e.aoe != undefined) {
					data.bulletfired.bullet.hit = "aoe";
				}
				data.bulletfired.bullet.height = 3;
				data.bulletfired.bullet.width = 3;
				data.bulletfired.bullet.pierceEnemies = undefined;
				data.bulletfired.bullet.piercing = undefined;
				data.bulletfired.bullet.bulletColor = 0xffaa44;
				data.bulletfired.bullet.bulletLight = 5;
				data.bulletfired.bullet.hitColor = 0xffaa44;
				data.bulletfired.bullet.hitLight = 5;

			}
		},
		"ArrowVineSpell": (e, _spell, data) => {
			if (data.bulletfired && data.bulletfired.bullet?.spell?.tags?.some((t: string) => { return e.tags.includes(t); }) && KDGameData.AncientEnergyLevel > (e.energyCost || 0)) {
				KDChangeCharge("arrow", "spell", "cast", (-e.energyCost || 0));
				data.bulletfired.bullet.spell = KinkyDungeonFindSpell(e.spell, true);
				data.bulletfired.bullet.name = e.spell;
				if (data.bulletfired.bullet.damage) {
					if (e.power != undefined)
						data.bulletfired.bullet.damage.damage += e.power;
					if (e.damage != undefined)
						data.bulletfired.bullet.damage.type = e.damage;
					if (e.bind != undefined)
						data.bulletfired.bullet.damage.bind = e.bind;
					if (e.bindEff != undefined)
						data.bulletfired.bullet.damage.bindEff = e.bindEff;
					if (e.bindType != undefined)
						data.bulletfired.bullet.damage.bindType = e.bindType;
					if (e.addBind != undefined)
						data.bulletfired.bullet.damage.addBind = e.addBind;

					data.bulletfired.bullet.damage.time = e.time;
				}
				// Unique to VineSpell
				data.bulletfired.bullet.pierceEnemies = undefined;
				data.bulletfired.bullet.piercing = undefined;
				data.bulletfired.bullet.bulletColor = 0x55ff55;
				data.bulletfired.bullet.hitColor = 0x55ff55;
				data.bulletfired.bullet.hitLight = 5;

			}
		},
		"ManaBurst": (_e, _spell, data) => {
			if (KinkyDungeonStatDistraction > KinkyDungeonStatDistractionMax * 0.99 || KinkyDungeonPlayerBuffs.ManaBurst) {
				let tb = KinkyDungeonGetManaCost(data.spell) * 0.6;
				KinkyDungeonTeaseLevelBypass += tb;
				KDGameData.OrgasmStage = Math.min((KDGameData.OrgasmStage + Math.ceil(tb)) || tb, KinkyDungeonMaxOrgasmStage);
			}
		},
		"LightningRod": (e, _spell, data) => {
			if (data.spell && data.spell.tags && data.spell.manacost > 0 && (data.spell.tags.includes("air") || data.spell.tags.includes("electric"))) {
				let bb = Object.assign({}, KDConduction);
				bb.duration = 4;
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, bb);
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: "LightningRod", type: "electricDamageResist", aura: "#e7cf1a", power: e.power, player: true, duration: 4,
				});
			}
		},
		"LeatherBurst": (e, _spell, data) => {
			if (data.spell && data.spell.tags && (data.spell.tags.includes("leather") && data.spell.tags.includes("burst"))) {
				let power = KDEntityBuffedStat(KinkyDungeonPlayerEntity, "LeatherBurst");
				if (power < e.power) {
					KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
						id: "LeatherBurst", type: "LeatherBurst", aura: KDBaseWhite, power: power + 1, player: true, duration: 1.1
					});
					if (power > 0)
						data.delta = 0;
				} else {
					KinkyDungeonExpireBuff(KinkyDungeonPlayerEntity, "LeatherBurst");
				}
			}
		},
		"SagittaAssault": (e, _spell, data) => {
			if (data.spell && data.spell.tags && (data.spell.tags.includes("telekinesis") && data.spell.tags.includes("sagitta"))) {
				let power = KDEntityBuffedStat(KinkyDungeonPlayerEntity, "SagittaAssault");
				if (power < e.power) {
					KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
						id: "SagittaAssault",
						type: "SagittaAssault",
						aura: KDBaseWhite,
						power: power + 1,
						player: true,
						duration: 1.1,
						buffSprite: true,
					});
					if (power > 0)
						data.delta = 0;
				} else {
					KinkyDungeonExpireBuff(KinkyDungeonPlayerEntity, "SagittaAssault");
				}
			}
		},
	},
	"calcPlayerEvasionEvent": {
		"EvasiveManeuvers": (_e, _spell, data) => {
			if (KinkyDungeonStatStamina >= KDEvasiveManeuversCost()) {
				if (data.val > -2) data.val = -2;
			}

		},
	},
	"calcEvasion": {
		"AccuracyBuff": (e, _outfit, data) => {
			if (data.enemy && data.enemy.Enemy) {
				data.hitmult *= e.power;
			}
		},
		"HandsFree": (_e, spell, data) => {
			if (!data.IsSpell && KinkyDungeonHasMana(KinkyDungeonGetManaCost(spell)) && data.flags.KDEvasionHands) {
				data.flags.KDEvasionHands = false;
			}
		},
		"ArmsFree": (_e, spell, data) => {
			if (!data.IsSpell && KinkyDungeonHasMana(KinkyDungeonGetManaCost(spell)) && data.flags.KDEvasionArms) {
				data.flags.KDEvasionArms = false;
			}
		},
	},
	"calcManaPool": {
		"EdgeRegenBoost": (e, _spell, data) => {
			if (KDIsEdged(KinkyDungeonPlayerEntity)) {
				data.manaPoolRegen += e.power;
			}
		},
	},

	"afterChangeWill": {
		"FirstWindStore": (e, _spell, data) => {
			if (data.Amount < 0
				&& (
					data.type == "tease"
					|| data.type == "edge"
					|| data.type == "deny"
					|| data.type == "orgasm"
				)
			) {
				let player = KinkyDungeonPlayerEntity;
				if (data.amountChanged < 0) {
					KDAddTraineeWP(player, -data.amountChanged);
				}
			}
		},
	},
	
	"tick": {
		
		SpeciesDoll: (e, spell, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
				id: "SpeciesDoll_hgdr",
				type: "happygasDamageResist",
				duration: 1,
				power: 9
			});
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
				id: "SpeciesDoll_pgdr",
				type: "poisongasDamageResist",
				duration: 1,
				power: 9
			});
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
				id: "SpeciesDoll_pdr",
				type: "poisonDamageResist",
				duration: 1,
				power: 2
			});
			KinkyDungeonSetFlag("Artificial", 2);
			KinkyDungeonSetFlag("DollSleep", 2);
		},
		"FirstWind": (e, spell, data) => {
			//if (KinkyDungeonFlags.get("FirstWind")) {

			/*if (KinkyDungeonStatWill >= 0.1) {
				if (KinkyDungeonFlags.get("firstWindDis")) {
					KinkyDungeonSetFlag("firstWindDis", 0);
					KinkyDungeonSendTextMessage(10, TextGet("KDFirstWindEnable"), "#ff52fc", 2)
				}*/

			let amount = 0.25;
			let player = KDPlayer();
			let max = KinkyDungeonStatWillMax - KinkyDungeonStatWill;
			let buff = KDEntityGetBuff(player, "TraineeWP");
			if (buff?.power > max) {
				buff.power = max;
				if (buff.power <= 0) buff.duration = 0;
				buff.text = Math.round(10 * KDEntityBuffedStat(player, "RallyWill"));
			}


			if (KinkyDungeonStatWill < KinkyDungeonStatWillMax * amount
			) {


				if (buff?.power > 0) {
					let amt = data.delta * e.power;
					KDChangeWill("trainee", "regen", "tick", Math.min(amt, buff.power), false);

					buff.power = Math.max(0, buff.power - amt);
					if (buff.power <= 0) buff.duration = 0;
					buff.text = Math.round(10 * KDEntityBuffedStat(player, "RallyWill"));
				}
			}
			/*} else {
				if (!KinkyDungeonFlags.get("firstWindDis")) {
					KinkyDungeonSendTextMessage(10, TextGet("KDFirstWindDisable"), KDBaseRed, 10)
				}
				KinkyDungeonSetFlag("firstWindDis", 2);
			}*/

			//}
		},
		"FirstWindHigher": (e, spell, data) => {
			let amount = 0.75;
			let player = KDPlayer();

			let max = KinkyDungeonStatWillMax - KinkyDungeonStatWill;
			let buff = KDEntityGetBuff(player, "TraineeWP");
			if (buff?.power > max) {
				buff.power = max;
				if (buff.power <= 0) buff.duration = 0;
				buff.text = Math.round(10 * KDEntityBuffedStat(player, "RallyWill"));
			}


			if (KinkyDungeonStatWill >= KinkyDungeonStatWillMax * amount
				&& KinkyDungeonStatWill < KinkyDungeonStatWillMax
			) {

				if (buff?.power > 0) {
					let amt = Math.min(Math.abs(KinkyDungeonStatWillMax - KinkyDungeonStatWill), e.power);
					KDChangeWill("trainee", "regen", "tick", data.delta * Math.min(amt, buff.power), false);
					buff.power = Math.max(0, buff.power - data.delta * amt);
					if (buff.power <= 0) buff.duration = 0;
					buff.text = Math.round(10 * KDEntityBuffedStat(player, "RallyWill"));
				}
			}
		},
		"ZeroResistance": (_e, _spell, _data) => {
			KinkyDungeonSetFlag("ZeroResistance", 2);
		},
		"ArcaneBarrier": (e, _spell, data) => {
			if (data.delta > 0) {
				let player = KinkyDungeonPlayerEntity;
				let buff = KDEntityGetBuff(player, "ArcaneEnergy");
				let efficiency = KinkyDungeonMultiplicativeStat(KDEntityBuffedStat(player, "EfficiencyArcaneEnergy"));

				let shieldBuff = KDEntityGetBuff(player, "ArcaneEnergyShield");
				let shieldRate = 0.1 * e.power * efficiency;
				for (let i = 0; i < (e.count || 1); i++) {
					if (buff?.power > 0) {
						if (!shieldBuff) {
							shieldBuff = KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
								id: "ArcaneEnergyShield",
								type: "Shield",
								power: 0,
								duration: 9999, infinite: true,
								tags: ["shield"],
							});
						}

						if (buff && buff.power >= .1 * e.mult && shieldBuff.power < (0 + 0.1 * KinkyDungeonStatManaMax) * (1 + KDEntityBuffedStat(player, "ArcaneBarrierShield")) && KDGameData.ShieldDamage < 1) {
							buff.power = Math.max(0, buff.power - data.delta * .1 * e.mult);
							shieldBuff.power = Math.min(KinkyDungeonStatManaMax * (0.5 + 0.5 * KDEntityBuffedStat(player, "ArcaneBarrierShield")), shieldBuff.power + data.delta * shieldRate);
							if (buff.power <= 0) buff.duration = 0;
							buff.text = Math.round(10 * KDEntityBuffedStat(player, "ArcaneEnergy"));
						}
					}
				}
			}




		},
		"BattleTrance": (e, _weapon, _data) => {
			if (!KinkyDungeonAttackTwiceFlag && (!e.chance || KDRandom() < e.chance) && KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "BattleRhythm") >= 0.395) {
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: "BattleTrance",
					type: "indicate",
					power: 1,
					constant: true, duration: 2,
					aura: "#ff8844",
					buffSprite: true,
				});
			}
		},
		"WizardOffhand": (_e, _spell, _data) => {
			if (!KDHasSpell("FighterOffhand")) {
				if (KDGameData.Offhand && KinkyDungeonInventoryGetWeapon(KDGameData.Offhand)) {
					let weapon = KDWeapon(KinkyDungeonInventoryGetWeapon(KDGameData.Offhand));
					if ((!KDHasSpell("RogueOffhand") && weapon?.clumsy) || weapon?.heavy || weapon?.massive)
						KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
							id: "WizardOffhand",
							type: "SlowLevel",
							power: 1,
							duration: 2
						});
				}
			}
		},
		"CombatTrainingSlowResist": (_e, _spell, _data) => {
			if (KDEntityBuffedStat(KDPlayer(), "BattleRhythm") >= _e.cost) {
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: "CombatTraining",
					type: "SlowLevel",
					power: -1,
					duration: 2
				});
			}
		},
		"Offhand": (_e, _spell, _data) => {
			if (KDGameData.Offhand && (
				!KinkyDungeonInventoryGetWeapon(KDGameData.Offhand)
				|| !KinkyDungeonCanUseWeapon(false, undefined, KDWeapon(KinkyDungeonInventoryGetWeapon(KDGameData.Offhand)))
				|| !KDCanOffhand(KinkyDungeonInventoryGetWeapon(KDGameData.Offhand))
			)) {
				KDGameData.OffhandOld = KDGameData.Offhand;
				KDGameData.Offhand = "";
			}
		},
		"ArcaneEnergyBondageResist": (e, spell, _data) => {
			let player = KinkyDungeonPlayerEntity;
			let buff = KDEntityGetBuff(player, spell.name + "AEBR");
			let amount = Math.min(e.power, e.mult * KDEntityBuffedStat(player, "ArcaneEnergy"));
			if (!buff) {
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity,
					{ id: spell.name + "AEBR", type: "RestraintBlock", constant: true, duration: 2, power: amount / 10 }
				);
			} else {
				buff.power = amount;
				buff.duration = 2;
			}
		},
		"BREvasionBlock": (e, spell, _data) => {
			let player = KinkyDungeonPlayerEntity;
			if (KDEntityBuffedStat(player, "BattleRhythm") > e.mult) {
				KDApplyBuffToEntity(player,
					{ id: spell.name + "BREvasion", type: "Evasion", constant: true, duration: 2, power: e.power }
				);
				KDApplyBuffToEntity(player,
					{ id: spell.name + "BRBlock", type: "Block", constant: true, duration: 2, power: e.power }
				);
			}
		},
		"BRDecay": (e, _spell, data) => {
			let player = KinkyDungeonPlayerEntity;
			if (KDEntityBuffedStat(player, "BattleRhythm") > 0 && !KinkyDungeonFlags.get("PlayerCombat") && !KinkyDungeonFlags.get("BRCombat")) {
				let buff = KDEntityGetBuff(player, "BattleRhythm");
				if (buff) {
					buff.power = Math.max(0, buff.power - data.delta * e.power);
					buff.text = Math.round(100 * KDEntityBuffedStat(player, "BattleRhythm"));
					KinkyDungeonSendFloater(KinkyDungeonPlayerEntity, `-${Math.round((e.power) * 100)} ${TextGet("KDBattleRhythm")}`, KDBaseOrange, 0.6);
					if (buff.power == 0) buff.duration = 0;
				}
			}
		},
		"OrgasmResistBuff": (_e, _spell, _data) => {
			if (!KinkyDungeonPlayerBuffs?.d_OrgasmResist)
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity,
					{
						id: "e_OrgasmResist",
						type: "e_OrgasmResist",
						constant: true, duration: 2,
						power: 1,
						aura: KDBaseWhite, auraSprite: "Null",
						buffSprite: true,
						click: "OrgasmResist",
						player: true,
						enemies: true,
					}
				);
		},
		"ManaRegenOld": (e, _spell, _data) => {
			if (KinkyDungeonStatMana + KinkyDungeonStatManaPool < KinkyDungeonStatManaMax * e.mult && !KinkyDungeonPlayerBuffs.ManaRegenSuspend) {

				KDChangeMana("mage", "regen", "tick", e.power, false, 0, false, false);
				if (KinkyDungeonStatMana > KinkyDungeonStatManaMax * e.mult) KinkyDungeonStatMana = KinkyDungeonStatManaMax * e.mult;
			}
			if (KinkyDungeonStatMana + KinkyDungeonStatManaPool <= KinkyDungeonStatManaMax * e.mult) {
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: "InnerPowerArcaneStore",
					type: "DisableArcaneStore",
					constant: true, duration: 2,
					power: 1,
					aura: KDBaseRed, auraSprite: "Null",
					buffSprite: true,
				});
			}
		},
		"SatisfiedDamageBuff": (e, spell, _data) => {
			if (KDGameData.OrgasmStamina > 0 && (!KinkyDungeonPlayerBuffs || !KinkyDungeonPlayerBuffs[spell.name + "DamageBuff"] || KinkyDungeonPlayerBuffs[spell.name + "DamageBuff"].duration == 0))
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: spell.name + "DamageBuffMinor",
					type: "magicDamageBuff",
					power: e.power,
					duration: 2
				});
		},
		"RestoreEdgeMana": (e, _spell, data) => {
			if (KDIsEdged(KinkyDungeonPlayerEntity) && data.delta > 0) {
				KDChangeMana("trainee", "edge", "tick", e.power, true, 0, false, KinkyDungeonStatWill > 0);
				if (KinkyDungeonStatWill > 0) {
					KDChangeMana("trainee", "edge", "tick", 0, true, e.power);
				}
			}
		},
		"Parry": (e, spell, _data) => {
			if (KinkyDungeonPlayerDamage && !KinkyDungeonPlayerDamage.noHands && !isUnarmedUnlessBrawler(KinkyDungeonPlayerDamage)) {
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: spell.name + "Block", type: "Block", power: e.power, constant: true, duration: 2, });
			}
		},
		"WillParry": (e, spell, _data) => {
			if (KinkyDungeonPlayerDamage && !KinkyDungeonPlayerDamage.noHands && !isUnarmedUnlessBrawler(KinkyDungeonPlayerDamage) && !KinkyDungeonPlayerDamage.light) {
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: spell.name + "Block", type: "Block", power: e.mult * KinkyDungeonStatWillMax, constant: true, duration: 2, });
			}
		},
		"SteelParry": (e, spell, _data) => {
			if (KinkyDungeonPlayerDamage && !KinkyDungeonPlayerDamage.noHands && !isUnarmedUnlessBrawler(KinkyDungeonPlayerDamage) && KinkyDungeonMeleeDamageTypes.includes(KinkyDungeonPlayerDamage.type)) {
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: spell.name + "Block", type: "Block", power: e.mult * KinkyDungeonStatWillMax, constant: true, duration: 2, });
			}
		},
		"GuardBoost": (_e, spell, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: spell.name + "Block", type: "Block", power: .15 + 0.15 * KinkyDungeonStatWill / KinkyDungeonStatWillMax, constant: true, duration: 2, });
		},
		"DaggerParry": (e, spell, _data) => {
			if (KinkyDungeonPlayerDamage && !KinkyDungeonPlayerDamage.noHands && !isUnarmedUnlessBrawler(KinkyDungeonPlayerDamage) && KinkyDungeonPlayerDamage.light) {
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: spell.name + "Block", type: "Block", power: e.power, constant: true, duration: 2, });
			}
		},
		"ClaymoreParry": (e, spell, _data) => {
			if (KinkyDungeonPlayerDamage && !KinkyDungeonPlayerDamage.noHands && !isUnarmedUnlessBrawler(KinkyDungeonPlayerDamage) && KinkyDungeonPlayerDamage.heavy) {
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: spell.name + "Block", type: "Block", power: e.power, constant: true, duration: 2, });
			}
		},
		"ManaBurst": (_e, _spell, _data) => {
			if (KinkyDungeonStatDistraction > KinkyDungeonStatDistractionMax * 0.99) {
				if (!KinkyDungeonPlayerBuffs.ManaBurst) {
					KinkyDungeonSendTextMessage(7, TextGet("KDManaBurstActivate"), "#ff7744", 5)
				}
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: "ManaBurst",
					type: "sfx",
					power: 1,
					duration: 3,
					aura: KDBasePink, auraSprite: "Heart",
					buffSprite: true,
					sfxApply: "PowerMagic",
				});
			}
		},
		"Buff": (e, spell, data) => {
			if (KDCheckPrereq(null, e.prereq, e, data))
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: (e.kind || spell.name) + e.buffType,
					type: e.buffType,
					power: e.power,
					tags: e.tags,
					currentCount: e.mult ? -1 : undefined,
					maxCount: e.mult,
					constant: true, duration: 2
				});
		},
		"SlimeMimic": (_e, _spell, _data) => {
			let tags = KDEffectTileTags(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y);
			let condition = KinkyDungeonLastAction == "Wait" && (tags.slime || tags.latex);
			let altcondition = (KinkyDungeonPlayerTags.get("Latex") || KinkyDungeonPlayerTags.get("Slime"))
				&& KinkyDungeonIsArmsBound(false, false)
				&& KinkyDungeonGagTotal() > 0.05
				&& KinkyDungeonSlowLevel > 0;
			if (condition || altcondition) {
				let power = 4;
				let groups = {};
				for (let inv of KinkyDungeonAllRestraintDynamic()) {
					if (!groups[KDRestraint(inv.item).Group]
						&& (KDRestraint(inv.item).shrine?.includes("Latex") || KDRestraint(inv.item).shrine?.includes("Slime"))) {
						groups[KDRestraint(inv.item).Group] = true;
						power += 4;
					}
				}
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity,
					{
						id: "SlimeMimic",
						aura: "#ff00ff",
						type: "SlowDetection",
						duration: 2,
						power: Math.min(24, power),
						click: "SlimeMimic",
						disableTypes: ["d_SlimeMimic"],
						player: true,
						enemies: true,
						endSleep: true,
						currentCount: -1,
						maxCount: 1,
						tags: ["SlowDetection", "move", "cast", "attack"],
					}
				);
			}
		},
		"AccuracyBuff": (e, spell, _data) => {
			if (KinkyDungeonHasMana(KinkyDungeonGetManaCost(spell, true))) {
				//KDBlindnessCap = Math.min(KDBlindnessCap, e.power);
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: spell.name + e.type + e.trigger,
					type: "Accuracy",
					duration: 1,
					power: e.power,
				});
			}
		},
		"Analyze": (e, spell, _data) => {
			let activate = false;
			if (KinkyDungeonHasMana(KinkyDungeonGetManaCost(spell, false, false)) && !KinkyDungeonPlayerBuffs.Analyze) {
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: "Analyze", buffSprite: true, aura: KDBaseRed, type: "MagicalSight", power: e.power, duration: e.time });
				activate = true;
				//KDTriggerSpell(spell, data, false, false);
			}
			if (KinkyDungeonPlayerBuffs.Analyze && KinkyDungeonPlayerBuffs.Analyze.duration > 1) {
				// Nothing!
			} else if (!activate) {
				KinkyDungeonDisableSpell("Analyze");
				KinkyDungeonExpireBuff(KinkyDungeonPlayerEntity, "Analyze");
			}
		},
	},
	"calcStats": {
		"Blindness": (e, spell, _data) => {
			if (KinkyDungeonHasMana(KinkyDungeonGetManaCost(spell, true))) {
				//KDBlindnessCap = Math.min(KDBlindnessCap, e.power);
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: spell.name + e.type + e.trigger,
					type: "Blindness",
					duration: e.time ? e.time : 0,
					power: -1
				});
			}
		},
	},
	"beforeMove": {
		"FleetFooted": (e, spell, data) => {
			if (!data.IsSpell && !KinkyDungeonNoMoveFlag && KinkyDungeonSlowLevel > 1 && KinkyDungeonHasStamina(1.1) && KinkyDungeonHasMana(KinkyDungeonGetManaCost(spell, true))) {
				let manacost = -KinkyDungeonGetManaCost(spell, true);
				e.prevSlowLevel = KinkyDungeonSlowLevel;
				KinkyDungeonSlowLevel = Math.max(0, KinkyDungeonSlowLevel - e.power);
				if (KinkyDungeonHasMana(1.5) && KDGameData.MovePoints < 0) {
					KDGameData.MovePoints = Math.min(0, KDGameData.MovePoints + 1);
					manacost -= 1.5;
					KinkyDungeonSendActionMessage(4, TextGet("KinkyDungeonFleetFootedIgnoreSlow"), KDBaseLightGreen, 2);
				}
				else KinkyDungeonSendActionMessage(2, TextGet("KinkyDungeonFleetFooted"), KDBaseLightGreen, 2, false, true);
				KDChangeMana(spell.name, "spell", "move", manacost);
			}
		},
	},
	"afterMove": {
		"FleetFooted": (e, _spell, data) => {
			if (e.prevSlowLevel && !data.IsSpell && KinkyDungeonSlowLevel < e.prevSlowLevel) {
				KinkyDungeonSlowLevel = e.prevSlowLevel;
				e.prevSlowLevel = undefined;
			}
		},
	},
	"beforeTrap": {
		"FleetFooted": (e, spell, data) => {
			if (data.flags.AllowTraps && !data.IsSpell && KinkyDungeonHasMana(KinkyDungeonGetManaCost(spell, true))) {
				if (KDRandom() < e.chance) {
					KDChangeMana(spell.name, "spell", "trap", -KinkyDungeonGetManaCost(spell, true));
					data.flags.AllowTraps = false;
					KinkyDungeonSendTextMessage(7, TextGet("KinkyDungeonFleetFootedIgnoreTrap"), KDBaseLightGreen, 2);
				} else {
					KinkyDungeonSendTextMessage(4, TextGet("KinkyDungeonFleetFootedIgnoreTrapFail"), KDBaseLightGreen, 2);
				}
			}
		},
	},
	"afterDamageEnemy": {
		"IcePrison": (e, _spell, data) => {
			if (data.enemy && data.froze) {
				if ((!e.chance || KDRandom() < e.chance) && KDHostile(data.enemy)) {
					KinkyDungeonDamageEnemy(data.enemy, {
						type: "ice",
						damage: 0,
						time: 0,
						bind: data.froze + Math.max(0, (data.enemy.Enemy.maxhp * 0.2 - (data.enemy.boundLevel || 0))),
						bindType: "Ice",
					}, false, true, undefined, undefined, KinkyDungeonPlayerEntity);
					if (KDHelpless(data.enemy) && !(data.enemy.freeze > 300)) data.enemy.freeze = 300;
				}
			}
		},
	},
	"duringCrit": {
		"RogueTargets": (e, _spell, data) => {
			if (data.dmg > 0 && data.critical && data.enemy
				&& data.attacker?.player
				&& !data.customCrit && KDHostile(data.enemy) && !KDEnemyHasFlag(data.enemy, "RogueTarget")) {
				data.crit *= e.mult;
				data.bindcrit *= e.mult;
				KinkyDungeonSetEnemyFlag(data.enemy, "RogueTarget", -1);
				KDDamageQueue.push({ floater: TextGet("KDRogueCritical"), Entity: data.enemy, Color: KDBaseRed, Delay: data.Delay });
				data.customCrit = true;
			}
		},
		"RogueBind": (_e, _spell, data) => {
			if (data.dmg > 0 && data.critical && data.enemy && !data.customCrit && KDHostile(data.enemy)
				&& data.attacker?.player) {
				if (data.bind || KinkyDungeonBindingDamageTypes.includes(data.type)) {
					KDDamageQueue.push({ floater: TextGet("KDBindCritical"), Entity: data.enemy, Color: "#ff55aa", Delay: data.Delay });
					data.customCrit = true;
				}

			}
		},
	},

	"beforeDamageEnemy": {

		"MultiplyDamageStealth": (e, spell, data) => {
			if (data.dmg > 0 && data.enemy && KDHostile(data.enemy) && !data.enemy.aware && data.spell?.name == spell?.name) {
				if ((!e.humanOnly || data.enemy.Enemy.bound) && (!e.chance || KDRandom() < e.chance)) {
					data.dmg = Math.max(data.dmg * e.power, 0);
				}
			}
		},
		"Peasant": (e, _spell, data) => {
			if (data.dmg > 0 && data.enemy && data.enemy.Enemy.tags.plant) {
				data.dmg = Math.max(data.dmg * e.mult, 0);
			}
		},
		"MakeVulnerable": (e, spell, data) => {
			if (data.enemy && data.spell?.name == spell?.name) {
				if ((!e.humanOnly || data.enemy.Enemy.bound) && (!e.chance || KDRandom() < e.chance) && !data.enemy.Enemy.tags.nonvulnerable) {
					if (!data.enemy.vulnerable) data.enemy.vulnerable = 0;
					data.enemy.vulnerable = Math.max(0, e.time);
				}
			}
		},
		"TemperaturePlay": (e, _spell, data) => {
			if (data.dmg > 0 && data.enemy && KDHostile(data.enemy) && ["fire", "frost", "ice"].includes(data.type)) {
				if ((!e.humanOnly || data.enemy.Enemy.bound) && (!e.chance || KDRandom() < e.chance)) {
					let percent = Math.min(1, KDBoundEffects(data.enemy) / 4);
					data.dmg = Math.max(data.dmg * (1 + e.power * percent), 0);
				}
			}
		},
		"Burning": (e, _spell, data) => {
			if (data.enemy && (!data.flags || !data.flags.includes("BurningDamage")) && data.dmg > 0 && (!e.damage || e.damage == data.type) && data.faction == "Player") {
				if ((!e.chance || KDRandom() < e.chance)) {
					KDApplyBuffToEntity(data.enemy, KDBurning);
				}
			}
		},
	},
	"calcDamage": {
		"HandsFree": (_e, spell, data) => {
			if (!data.IsSpell && KinkyDungeonHasMana(KinkyDungeonGetManaCost(spell, false, true)) && data.flags.KDDamageHands) {
				data.flags.KDDamageHands = false;
			}
		},
		"ArmsFree": (_e, spell, data) => {
			if (!data.IsSpell && KinkyDungeonHasMana(KinkyDungeonGetManaCost(spell, false, true)) && data.flags.KDDamageArms) {
				data.flags.KDDamageArms = false;
			}
		},

		"UnconventionalWarfare": (_e, _spell, data) => {
			if (!data.IsSpell && !data.forceUse) {
				if (!KinkyDungeonCanUseWeapon(true, undefined, data.weapon)
					&& KDGameData.AttachedWep && data.weapon?.name == KDWeapon({ name: KDGameData.AttachedWep })?.name
					&& (data.flags.KDDamageHands || data.flags.KDDamageArms)
					&& (!KinkyDungeonIsArmsBound(false, true) || (KinkyDungeonCanStand() && KinkyDungeonSlowLevel < 2))
					&& (!KDWeapon({ name: data.weapon?.name })?.noHands)
					&& !KDWeapon({ name: data.weapon?.name })?.unarmed) {
					data.canUse = true;
					data.flags.KDDamageHands = false;
					data.flags.KDDamageArms = false;
					data.accuracyMult = 0.6;
				}
			}
		},
		"GuerillaFighting": (_e, _spell, data) => {
			if (!data.IsSpell && !data.forceUse) {
				if ((!KinkyDungeonCanUseWeapon(true, undefined, data.weapon) || KinkyDungeonIsArmsBound(false, true))
					&& (KinkyDungeonGagTotal() < 0.01) && (data.flags.KDDamageHands || data.flags.KDDamageArms)
					&& (!KDWeapon({ name: data.weapon?.name })?.noHands)
					&& !KDWeapon({ name: data.weapon?.name })?.unarmed
					&& KDWeapon({ name: data.weapon?.name })?.light) {
					data.canUse = true;
					data.flags.KDDamageHands = false;
					data.flags.KDDamageArms = false;
					data.accuracyMult = 0.75;
				}
			}
		},


	},
	"calcDamage2": {
		"FloatingWeapon": (_e, _spell, data) => {
			if (!data.IsSpell && !data.forceUse && (data.flags.KDDamageHands || data.flags.KDDamageArms)) {
				if (!KinkyDungeonCanUseWeapon(true, undefined, data.weapon)
					&& (!KDWeapon({ name: data.weapon?.name })?.noHands || KDWeapon({ name: data.weapon?.name }).telekinetic)
					&& !KDWeapon({ name: data.weapon?.name })?.unarmed) {
					data.canUse = true;
					data.flags.KDDamageHands = false;
					data.flags.KDDamageArms = false;
					data.accuracyMult = 0;
				}
			}
		},
	},
	"getWeapon": {
		"HandsFree": (_e, spell, data) => {
			if (!data.IsSpell && KinkyDungeonHasMana(KinkyDungeonGetManaCost(spell, false, true)) && data.flags && !data.flags.HandsFree) {
				data.flags.HandsFree = true;
			}
		},
		"UnconventionalWarfare": (_e, _spell, data) => {
			if (!data.IsSpell && KDGameData.AttachedWep && data.flags?.weapon?.name == KDWeapon({ name: KDGameData.AttachedWep })?.name && !data.flags.HandsFree
				&& (!KinkyDungeonIsArmsBound(false, true) || (KinkyDungeonCanStand() && KinkyDungeonSlowLevel < 2))) {
				data.flags.HandsFree = true;
			}
		},
		"GuerillaFighting": (_e, _spell, data) => {
			if (!data.IsSpell && data.flags?.weapon && KDWeapon({ name: data.flags.weapon.name })?.light && !data.flags.HandsFree
				&& (KinkyDungeonGagTotal() < 0.01)) {
				data.flags.HandsFree = true;
			}
		},
	},
	"beforePlayerAttack": {
		"Shatter": (e, spell, data) => {
			if ((!data.bullet || e.bullet) && KinkyDungeonPlayerDamage && (KinkyDungeonPlayerDamage.name == "IceBreaker") && data.enemy && data.enemy.freeze > 0 && KinkyDungeonHasMana(KinkyDungeonGetManaCost(spell, true))) {
				KDChangeMana("ice", "spell", "spellTrig", -KinkyDungeonGetManaCost(spell, true));
				KinkyDungeonCastSpell(data.enemy.x, data.enemy.y, KinkyDungeonFindSpell("ShatterStrike", true), undefined, undefined, undefined);
				KDTriggerSpell(spell, data, true, false);
			}
		},
		"BoostDamage": (e, spell, data) => {
			if ((!data.bullet || e.bullet) && data.eva && KinkyDungeonHasMana(e.cost != undefined ? e.cost : KinkyDungeonGetManaCost(spell, false, true)) && !data.miss && !data.disarm && data.targetX && data.targetY && data.enemy && KDHostile(data.enemy)) {
				if (KDCheckPrereq(null, e.prereq, e, data)) {
					KDChangeMana("strength", "spell", "attack", -(e.cost != undefined ? e.cost : KinkyDungeonGetManaCost(spell, false, true)));
					data.buffdmg = Math.max(0, data.buffdmg + e.power);
					KDTriggerSpell(spell, data, false, true);
				}
			}
		},
		/*"CritBoost": (e, spell, data) => {
			if (data.eva&& !data.miss && !data.disarm && data.targetX && data.targetY && data.enemy && KDHostile(data.enemy)) {
				if (KDCheckPrereq(null, e.prereq, e, data)) {
					let power = Math.max(0, Math.max((Math.max(KinkyDungeonPlayerDamage.chance || 0, KinkyDungeonGetEvasion()) - 1)*e.power));
					data.buffdmg = Math.max(0, data.buffdmg + (KinkyDungeonPlayerDamage.dmg || 0) * power);
				}
			}
		},*/
	},
	"calcDisplayDamage": {
		"BoostDamage": (e, spell, data) => {
			if (KinkyDungeonHasMana(e.cost != undefined ? e.cost : KinkyDungeonGetManaCost(spell, false, true))) {
				if (KDCheckPrereq(null, e.prereq, e, data)) {
					data.buffdmg = Math.max(0, data.buffdmg + e.power);
				}
			}
		},
		/*"CritBoost": (e, spell, data) => {
			if (KDCheckPrereq(null, e.prereq, e, data)) {
				let power = Math.max(0, Math.max(((KinkyDungeonPlayerDamage.chance || 0) - 1)*e.power));
				data.buffdmg = Math.max(0, data.buffdmg + (KinkyDungeonPlayerDamage.dmg || 0) * power);
			}
		},*/
	},
	"calcBindCrit": {
		"RogueBind": (e, _spell, data) => {
			if (!e.prereq || KDCheckPrereq(null, e.prereq, e, data)) {
				data.critboost += e.power;
			}
		},
	},
	"calcCrit": {

		"BattleCrit": (e, _spell, data) => {
			if (!e.prereq || KDCheckPrereq(null, e.prereq, e, data)) {
				data.critmult *= 1 + (e.mult * 100 * KDEntityBuffedStat(KinkyDungeonPlayerEntity, "BattleRhythm"));
			}
		},

		"CritBoost": (e, _spell, data) => {
			if (!e.prereq || KDCheckPrereq(null, e.prereq, e, data)) {
				let amt = e.power;
				if (data.weapon?.light) amt *= 2;
				let power = Math.max(0, Math.max(((data.accuracy || 0) - 1) * amt));
				data.critboost = Math.max(0, data.critboost + power);
			}
		},
		"MagicalOverload": (e, _spell, data) => {
			if (!e.prereq || KDCheckPrereq(null, e.prereq, e, data)) {
				data.critmult *= 1 + (e.power * KinkyDungeonStatDistraction / 10);
			}
		},
	},
	"tickAfter": {
		"EvasiveManeuvers": (_e, spell, data) => {
			let cost = KDEvasiveManeuversCost();
			if (KinkyDungeonStatStamina >= cost) {
				if (data.delta > 0)
					KDChangeStamina(spell.name, "spell", "evade", data.delta * (-cost), false, 1, false);
			} else {
				for (let i = 0; i < KinkyDungeonSpellChoices.length; i++) {
					if (KinkyDungeonSpells[KinkyDungeonSpellChoices[i]]?.name == spell.name) {
						KinkyDungeonSpellChoicesToggle[i] = false;
						KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/Damage.ogg");
						KinkyDungeonSendTextMessage(10, TextGet("KDEvasiveManeuversEnd"), KDBaseOrange, 2);
						return;
					}
				}
			}

		},
		"CombatTrainingSlowRecovery": (_e, _spell, data) => {
			if (data.delta > 0) {
				if (KDGameData.MovePoints < 0) {
					if (!KinkyDungeonFlags.get("CombatTrainingRecov")) {
						KinkyDungeonSetFlag("CombatTrainingRecov", 2);
					} else {
						KDGameData.MovePoints = Math.min(0, KDGameData.MovePoints + 1);
						KinkyDungeonSetFlag("CombatTrainingRecov", 0);
					}
				}
			}
		},
		"Frustration": (_e, _spell, _data) => {
			for (let en of KDMapData.Entities) {
				if (en.Enemy.bound && !en.Enemy.nonHumanoid && !(en.Enemy.name == "PetChastity") && en.buffs && KDEntityBuffedStat(en, "Chastity")) {
					if (KDHelpless(en) && !KDIsImprisoned(en)) {
						let Enemy = KinkyDungeonGetEnemyByName("PetChastity");
						let doll = {
							summoned: true,
							faction: "Rage",
							Enemy: Enemy,
							id: KinkyDungeonGetEnemyID(),
							x: en.x,
							y: en.y,
							hp: (Enemy.startinghp) ? Enemy.startinghp : Enemy.maxhp,
							movePoints: 0,
							attackPoints: 0
						};
						KDAddNewEntity(doll);
						en.hp = 0;
						KinkyDungeonSetEnemyFlag(en, "cap", 2);
					}
				}
			}
		},
	},
	"beforePlayerLaunchAttack": {
		"BattleRhythmStore": (_e, _spell, data) => {
			let atkCost = Math.min(data.attackCost, data.attackCostOrig);
			if (data.target && -atkCost > 0 && !KinkyDungeonFlags.get("BRStore" + data.target.id)) {
				let player = KinkyDungeonPlayerEntity;
				let buff = KDEntityGetBuff(player, "BattleRhythm");
				let max = 0.4 * KinkyDungeonMultiplicativeStat(-KDEntityBuffedStat(player, "MaxBattleRhythm"));
				let mult = 0.1 * KinkyDungeonMultiplicativeStat(-KDEntityBuffedStat(player, "MultBattleRhythm"));
				let powerAdded = 0.1 * -atkCost * mult;
				if (powerAdded > 0)
					KinkyDungeonSetFlag("BRCombat", 20);
				if (!buff) {
					powerAdded = Math.min(powerAdded, max);
					KDApplyBuffToEntity(player,
						{
							id: "BattleRhythm",
							type: "BattleRhythm",
							aura: "#ff8933", auraSprite: "Null",
							buffSprite: true,
							power: powerAdded,
							duration: 9999, infinite: true,
							text: Math.round(100 * powerAdded),
						}
					);
					KinkyDungeonSendFloater(data.target, `+${Math.round(powerAdded * 100)} ${TextGet("KDBattleRhythm")}`, KDBaseOrange, 1.5);
				} else {
					let origPower = buff.power;
					buff.power += powerAdded;
					buff.power = Math.min(buff.power, max);
					buff.text = Math.round(100 * KDEntityBuffedStat(player, "BattleRhythm"));
					KinkyDungeonSendFloater(data.target, `+${Math.round((buff.power - origPower) * 100)} ${TextGet("KDBattleRhythm")}`, KDBaseOrange, 1.5);
				}

				// Set a flag to prevent duplicating this event
				//KinkyDungeonSetFlag("BattleRhythm" + data.castID, 1);
			}
		},
	},
	"playerAttack": {
		"FlameBlade": (_e, spell, data) => {
			if (!data.bullet
				&& KinkyDungeonPlayerDamage
				&& ((KinkyDungeonPlayerDamage.name && KinkyDungeonPlayerDamage.name != "Unarmed")
					|| KinkyDungeonStatsChoice.get("Brawler"))
					&& KinkyDungeonHasMana(KinkyDungeonGetManaCost(spell, false, true))
					&& data.targetX && data.targetY && (data.enemy && KDHostile(data.enemy))) {
				KDChangeMana(spell.name, "spell", "attack", -KinkyDungeonGetManaCost(spell, false, true));
				KinkyDungeonCastSpell(data.targetX, data.targetY, KinkyDungeonFindSpell("FlameStrike", true), undefined, undefined, undefined);
				KDTriggerSpell(spell, data, false, true);
			}
		},
		"ManaRegenSuspend": (e, _spell, data) => {
			if (((!data.bullet || e.bullet) || e.bullet) && !KDHasSpell("ManaRegenPlus")) {
				let time = e.time;
				if (KDHasSpell("ManaRegenFast2")) time *= 0.375;
				else if (KDHasSpell("ManaRegenFast")) time *= 0.625;
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: "ManaRegenSuspend",
					type: "ManaRegenSuspend",
					power: 1,
					duration: Math.ceil(time),
					aura: KDBaseRed,
					buffSprite: true, auraSprite: "AuraX",
				});
			}
		},
		"ElementalEffect": (e, spell, data) => {
			if ((!data.bullet || e.bullet) && KinkyDungeonHasMana(e.cost != undefined ? e.cost : KinkyDungeonGetManaCost(spell, false, true)) && !data.miss && !data.disarm && data.targetX && data.targetY && data.enemy && KDHostile(data.enemy)) {
				KDChangeMana(spell.name, "spell", "attack", -(e.cost != undefined ? e.cost : KinkyDungeonGetManaCost(spell, false, true)));
				KDTriggerSpell(spell, data, false, true);
				KinkyDungeonDamageEnemy(data.enemy, {
					type: e.damage,
					damage: e.power,
					time: e.time,
					bind: e.bind,
					distract: e.distract,
					bindType: e.bindType,
					addBind: e.addBind,
					bindEff: e.bindEff,
				}, false, e.power < 0.5, undefined, undefined, KinkyDungeonPlayerEntity);
			}
		},
		"EffectTile": (e, spell, data) => {
			if (KinkyDungeonHasMana(e.cost != undefined ? e.cost : KinkyDungeonGetManaCost(spell, false, true)) && !data.miss && !data.disarm && data.targetX && data.targetY && data.enemy && KDHostile(data.enemy)) {
				KDChangeMana(spell.name, "spell", "attack", -(e.cost != undefined ? e.cost : KinkyDungeonGetManaCost(spell, false, true)));
				KDTriggerSpell(spell, data, false, true);
				KDCreateEffectTile(data.targetX, data.targetY, {
					name: e.kind,
					duration: e.duration,
				}, e.variance);
			}
		},
		"EffectTileAoE": (e, spell, data) => {
			if (KinkyDungeonHasMana(e.cost != undefined ? e.cost : KinkyDungeonGetManaCost(spell, false, true)) && !data.miss && !data.disarm && data.targetX && data.targetY && data.enemy && KDHostile(data.enemy)) {
				KDChangeMana(spell.name, "spell", "attack", -(e.cost != undefined ? e.cost : KinkyDungeonGetManaCost(spell, false, true)));
				KDTriggerSpell(spell, data, false, true);
				KDCreateAoEEffectTiles(data.targetX, data.targetY, {
					name: e.kind,
					duration: e.duration,
				}, e.variance, e.aoe);
			}
		},
		"FloatingWeapon": (_e, spell, data) => {
			if (KinkyDungeonHasMana(KinkyDungeonGetManaCost(spell, false, true)) && data.targetX && data.targetY && !(data.enemy && data.enemy.Enemy && KDAllied(data.enemy))) {
				let chanceWith = KinkyDungeonPlayerDamage.chance;
				let weapon = KinkyDungeonPlayerDamage;
				let chanceWithout = KinkyDungeonGetPlayerWeaponDamage(KinkyDungeonCanUseWeapon(true, undefined, weapon), true).chance;
				KinkyDungeonGetPlayerWeaponDamage(KinkyDungeonCanUseWeapon(undefined, undefined, weapon));
				if (KinkyDungeonPlayerDamage && KinkyDungeonPlayerDamage.name && chanceWithout < chanceWith) {
					KDChangeMana(spell.name, "spell", "attack", -KinkyDungeonGetManaCost(spell));
					KDTriggerSpell(spell, data, false, true);
				}
			}
		},
	},
	"beforeStruggleCalc": {


		"ModifyStruggle": (e, spell, data) => {
			if (KinkyDungeonHasMana(KinkyDungeonGetManaCost(spell, false, true)) && data.escapeChance != undefined && (!e.StruggleType || e.StruggleType == data.struggleType)) {
				if (!data.query) {
					KDChangeMana(spell.name, "spell", "struggle", -KinkyDungeonGetManaCost(spell, false, true));
					KDTriggerSpell(spell, data, false, true);
				}
				//if (e.mult && data.escapeChance > 0)
				//	data.escapeChance *= e.mult;
				if (e.power)
					data.escapePenalty -= e.power;

				if (!data.query)
					if (e.msg) {
						KinkyDungeonSendTextMessage(10 * e.power, TextGet(e.msg), KDBaseLightGreen, 2);
					}
			}
		},
		"WillStruggle": (e, _spell, data) => {
			if (data.escapeChance != undefined && (!e.StruggleType || e.StruggleType == data.struggleType)) {
				if (!e.power || KinkyDungeonStatWill > e.power) {
					let boost = (KinkyDungeonStatWill - (e.power || 0)) * e.mult;
					data.escapeChance += boost;
					if (!data.query)
						if (e.msg)
							KinkyDungeonSendTextMessage(10 * boost, TextGet(e.msg).replace("AMOUNT", "" + Math.round(100 * boost)), KDBaseLightGreen, 2);
				}
			}
		},
		"ProblemSolving": (e, _spell, data) => {
			if (data.escapeChance != undefined && (!e.StruggleType || e.StruggleType == data.struggleType)) {
				let boost = e.power + KDCalcRestraintBlock() * .1 * e.mult;
				data.toolBonus += boost;
				data.cutMultBonus += boost;
				data.buffBonus += 0.2;
				data.struggleTime *= 3.0;
				if (!data.query)
					if (e.msg)
						KinkyDungeonSendTextMessage(10 * boost, TextGet(e.msg).replace("AMOUNT", "" + Math.round(100 * boost)), KDBaseLightGreen, 2);
			}
		},

		"Locksmith": (e, _spell, data) => {
			if (data.escapeChance != undefined && (data.struggleType == "Pick")) {
				data.escapePenalty -= e.power;
			}
		},


	},
	"calcStamina": {
		"BladeDance": (_e, spell, data) => {
			data.cost += -(KDAttackCost().attackCost);
		}
	},
	"vision": {
		"TrueSight": (_e, spell, data) => {
			if (KinkyDungeonHasMana(KinkyDungeonGetManaCost(spell, false, true)) && data.flags) {
				if (data.update > 0 || !KinkyDungeonFlags.get("truesight")) {
					KDChangeMana(spell.name, "spell", "tick", -KinkyDungeonGetManaCost(spell, false, true));
					KDTriggerSpell(spell, data, false, true);
					KinkyDungeonSetFlag("truesight", 1);
				}
				data.flags.SeeThroughWalls = Math.max(data.flags.SeeThroughWalls, 2);
				data.flags.visionAdjust = 0;
			}
		},
	},
	"calcVision": {
		"Multiply": (e, _spell, data) => {
			data.visionMult *= e.mult;
		},
		"Add": (e, _spell, data) => {
			data.max += e.power;
		},
	},
	"calcHearing": {
		"Multiply": (e, _spell, data) => {
			data.hearingMult *= e.mult;
		},
	},
	"draw": {
		"Offhand": (_e, _spell, _data) => {
			if (KDGameData.Offhand || KDGameData.OffhandOld) {
				// Draw the offhand weapon
				/*KDDraw(kdcanvas, kdpixisprites, "kdoffhand", KinkyDungeonRootDirectory + `Items/${KDGameData.Offhand}.png`,
					1400,
					200,
					100, 100, undefined, {
						zIndex: 5,
					});*/
				if (DrawButtonKDEx("offhandswitch", (_b) => {
					/*let dat = {};
					if (KinkyDungeonPlayerDamage) {
						if (KDCanOffhand(KinkyDungeonPlayerDamage)) {
							dat.Offhand = KinkyDungeonPlayerDamage.name;
							dat.OffhandOld = dat.Offhand;
						} else {
							dat.OffhandReturn = KinkyDungeonPlayerDamage.name;
						}
					}
					KDSendInput("switchWeapon", {
						weapon: KDGameData.Offhand || KDGameData.OffhandOld,
						GameData: dat,
						noOld: true,
					});*/
					return true;
				}, true,
					1750,
					600,
					100, 100,
					"", KDBaseWhite, KinkyDungeonRootDirectory + `Items/${KDWeapon({ name: KDGameData.Offhand || KDGameData.OffhandOld })?.name}.png`, "", false, true,
					undefined, undefined, undefined, {
						tint: KDGameData.Offhand ? KDBaseWhite : "#444444", scaleImage: true, zIndex: 5,
					//hotkey: KDHotkeyToText(KinkyDungeonKeySwitchWeapon[1]),
				}
				)) {
					DrawTextFitKD(KDGameData.Offhand ? TextGet("KDoffhandTooltip") : TextGet("KDoffhandOldTooltip"), 1740, 650, 600, KDBaseWhite, KDTextGray0, 28, "right", 10);

				}

				/*if (KDGameData.OffhandReturn && KDGameData.OffhandReturn != (KDGameData.Offhand || KDGameData.OffhandOld)) {
					// Draw the offhand weapon
					DrawButtonKDEx("offhandswitch2", (b) => {
						KDSendInput("switchWeapon", {weapon: KDGameData.OffhandReturn, noOld: true});
						return true;
					}, true,
					1400,
					300,
					100, 100,
					"", KDBaseWhite, KinkyDungeonRootDirectory + `Items/${KDGameData.OffhandReturn}.png`, TextGet("KDoffhand2Tooltip"), false, true,
					undefined, undefined, undefined, {scaleImage: true, zIndex: 5,
						//hotkey: KDHotkeyToText(KinkyDungeonKeySwitchWeapon[2]),
					}
					);
				}*/
			} else {
				if (DrawButtonKDEx("offhandreminder", (_b) => {
					KDSendInput("offhandswitch", {
						player: KDPlayer(),
					})
					return true;
				}, true,
					1750,
					600,
					100, 100,
					"", KDBaseWhite, KinkyDungeonRootDirectory + `Spells/Offhand.png`, "", false, true,
					undefined, undefined, undefined, {
						scaleImage: true, zIndex: 5,
					//hotkey: KDHotkeyToText(KinkyDungeonKeySwitchWeapon[1]),
				}
				)) {
					DrawTextFitKD(TextGet("KDoffhandMissingTooltip"), 1740, 650, 600, KDBaseWhite, KDTextGray0, 28, "right", 10);

				}
			}
		},
		"FloatingWeapon": (_e, _spell, _data) => {
			if (KinkyDungeonPlayerWeapon && !KDToggles.HideFloatingWeapon //  && !KinkyDungeonCanUseWeapon(true, undefined, KDWeapon({name: KinkyDungeonPlayerWeapon})
				&& (!KDWeapon({ name: KinkyDungeonPlayerWeapon })?.noHands || KDWeapon({ name: KinkyDungeonPlayerWeapon }).telekinetic)
				&& !KDWeapon({ name: KinkyDungeonPlayerWeapon })?.unarmed) {
				KDDraw(kdcanvas, kdpixisprites, "kdfloatingwep", KinkyDungeonRootDirectory + `Items/${KDWeapon({ name: KinkyDungeonPlayerWeapon })?.name}.png`,
					400, 300 + 50 * Math.sin(2 * Math.PI * (CommonTime() % 3000) / 3000),//50,
					//400 + 50 * Math.sin(2 * Math.PI * (CommonTime() % 3000)/3000),
					200, 200, KDWeapon({ name: KinkyDungeonPlayerWeapon })?.angle != undefined ? KDWeapon({ name: KinkyDungeonPlayerWeapon }).angle : Math.PI / 2, {
					zIndex: -1,
				}, true);
			}
		},

	},
	"getLights": {
		"Light": (e, spell, data) => {
			let activate = false;
			if (KinkyDungeonHasMana(KinkyDungeonGetManaCost(spell, false, true)) && !KinkyDungeonPlayerBuffs.Light) {
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: "Light", type: "Light", duration: e.time, aura: KDBaseWhite });
				//KDTriggerSpell(spell, data, false, true);
				activate = true;
				KinkyDungeonUpdateLightGrid = true;
			}
			if (KinkyDungeonPlayerBuffs.Light && KinkyDungeonPlayerBuffs.Light.duration > 1) {
				data.lights.push({
					brightness: e.power, x: KinkyDungeonPlayerEntity.x, y: KinkyDungeonPlayerEntity.y,
					color: string2hex(e.color || KDBaseWhite)
				});
			} else if (!activate) {
				KinkyDungeonDisableSpell("Light");
				KinkyDungeonExpireBuff(KinkyDungeonPlayerEntity, "Light");
			}
		},
	},
	"toggleSpell": {
		"EvasiveManeuvers": (_e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				let cost = KDEvasiveManeuversCost();
				if (KinkyDungeonStatStamina >= cost) {
					KinkyDungeonSendTextMessage(10, TextGet("KDEvasiveManeuversStart"), KDBaseMint, 2);
				} else {
					KinkyDungeonSpellChoicesToggle[data.index] = false;
					KinkyDungeonSendTextMessage(10, TextGet("KDEvasiveManeuversFail"), KDBaseOrange, 2);
				}
			}
		},
		"TrueSight": (_e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonUpdateLightGrid = true;
			}
		},

		"BladeDance": (e, _b, data) => {
			// Deals damage to nearby enemies
			if (!e.prereq || KDCheckPrereq(null, e.prereq, e, data)) {
				let player = KinkyDungeonPlayerEntity;
				if (player && KinkyDungeonPlayerDamage && !KinkyDungeonPlayerDamage.unarmed) {
					let spell = KinkyDungeonFindSpell("BladeDanceBullet", true);
					if (spell) {
						KinkyDungeonCastSpell(player.x, player.y, spell, undefined, undefined, undefined);
					}

					let enemies = KDNearbyEnemies(player.x, player.y, e.dist);

					while (enemies.length > 0) {
						let en = enemies[Math.floor(KDRandom() * enemies.length)];
						if (KDHostile(en) && KinkyDungeonAggressive(en) && !KDHelpless(en) && en.hp > 0) {


							if (KDGameData.Offhand && KinkyDungeonInventoryGet(KDGameData.Offhand) && KDCanOffhand(KinkyDungeonInventoryGet(KDGameData.Offhand))) {
								let weapon = KDWeapon(KinkyDungeonInventoryGet(KDGameData.Offhand));
								if (weapon?.light) {
									let damage = e.power;
									KinkyDungeonDamageEnemy(en, {
										type: weapon?.type || "slash",
										damage: damage,
										time: e.time,
										bind: e.bind,
										bindType: weapon?.bindType,
										crit: weapon?.crit || KDDefaultCrit,
										bindcrit: weapon?.bindcrit || KDDefaultBindCrit,
									}, false, true, undefined, undefined, player);
								}
							}
						}
						enemies.splice(enemies.indexOf(en), 1);
					}
				}
			}
		},
		"DistractionShield": (e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;

				let player = KinkyDungeonPlayerEntity;
				if (KinkyDungeonStatDistraction < KinkyDungeonStatDistractionMax) {
					let cost = KinkyDungeonGetManaCost(spell, false, true);
					if (KinkyDungeonHasMana(cost)) {
						let amount = KDChangeDistraction(spell.name, "spell", "cast", Math.max(KinkyDungeonStatDistractionMax - KinkyDungeonStatDistraction, 0), false, e.mult);

						if (amount > 0) {
							let apply = true;
							if (KinkyDungeonPlayerBuffs.DistractionShield) {
								if (KinkyDungeonPlayerBuffs.DistractionShield.power < amount * e.power)
									KinkyDungeonExpireBuff(KinkyDungeonPlayerEntity, "DistractionShield");
								else {
									apply = false;
									KinkyDungeonPlayerBuffs.DistractionShield.duration = e.time;
								}
							}
							if (apply) {
								KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
									id: "DistractionShield",
									type: "Shield",
									aura: "#ff44ff", auraSprite: "DistractionShield",
									buffSprite: true,
									power: amount * e.power,
									duration: e.time,
								});
							}

							KDUpdatePlayerShield();

							if (!KDEventData.shockwaves) KDEventData.shockwaves = [];
							KDEventData.shockwaves.push({
								x: player.x,
								y: player.y,
								radius: 2,
								sprite: "Particles/ShockwaveShield.png",
							});

						}


						if (cost > 0)
							KDChangeMana(spell.name, "spell", "cast", -cost, false, 0, false, true);
						KDTriggerSpell(spell, data, false, false);
						KinkyDungeonSendActionMessage(10, TextGet("KDDistractionShield_Yes").replace("AMNT", "" + Math.round(10 * amount * e.power)), "#ff44ff", 2);
						KinkyDungeonAdvanceTime(1);

					} else {
						KinkyDungeonSendTextMessage(10, TextGet("KDDistractionShield_NoMana"), KDBasePink, 2, true);
					}
				} else {
					KinkyDungeonSendTextMessage(10, TextGet("KDDistractionShield_No"), KDBasePink, 2, true);
				}

			}
		},
		"ShockCollar": (e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;

				let player: entity = KDPlayer();
				if (player.leash?.entity) {
					let target = KinkyDungeonFindID(player.leash.entity);

					let cost = KDShockCollarCost();
					if (KinkyDungeonStatDistraction >= cost) {
						let amount = KDChangeDistraction(spell.name, "spell", "cast",
							-cost, false, 0);



						let power = Math.max(0,
							KDEntityBuffedStat(player, "ShockCollarCD"))
						KDApplyBuffToEntity(player, {
							id: "ShockCollarCD",
							type: "ShockCollarCD",
							aura: KDBaseWhite, auraSprite: "ShockCollarSpell",
							buffSprite: true,
							power: power + 1,
							duration: 40,
						});

						KinkyDungeonDamageEnemy(target, {
							type: spell.damage,
							damage: spell.power,
						}, false, false, spell, undefined, player);
						KinkyDungeonDamageEnemy(target, {
							type: "stun",
							damage: 0,
							time: KDRandom() < e.mult ? e.time : 3,
						}, false, false, spell, undefined, player);

						if (!KDEventData.shockwaves) KDEventData.shockwaves = [];
						KDEventData.shockwaves.push({
							x: target.x,
							y: target.y,
							radius: 3,
							sprite: "Particles/ShockCollarHit.png",
						});


						if (e.sfx) KinkyDungeonPlaySound(`${KinkyDungeonRootDirectory}/Audio/${e.sfx}.ogg`);
						KDTriggerSpell(spell, data, false, false);
						KinkyDungeonSendActionMessage(10, TextGet("KDShockCollarHit").replace("AMNT", "" + Math.round(10 * amount * e.power)), "#ff44ff", 2);
						KinkyDungeonAdvanceTime(1);
					} else {
						KinkyDungeonSendTextMessage(10, TextGet("KDShockCollarNoDistraction"), KDBasePink, 2, true);
					}
				} else {
					KinkyDungeonSendTextMessage(10, TextGet("KDShockCollarNotLeashed"), KDBasePink, 2, true);
				}
			}
		},

		"ExclusiveTag": (e, spell, data) => {
			if (spell && spell.name == data.spell?.name && KinkyDungeonSpellChoicesToggle[data.index] && !data.recursion?.includes(spell.name))
				for (let i = 0; i < KinkyDungeonSpellChoices.length; i++) {
					let spellOther = KinkyDungeonSpells[KinkyDungeonSpellChoices[i]];
					if (spellOther?.name != spell.name)
						for (let tag of e.tags) {
							if (KinkyDungeonSpellChoicesToggle[i] && spellOther?.tags?.includes(tag)) {
								KinkyDungeonSpellChoicesToggle[i] = false;
								data.recursion = data.recursion ? [spell.name, ...data.recursion] : [spell.name];
								KinkyDungeonSendEvent("toggleSpell", { index: i, spell: KinkyDungeonSpells[KinkyDungeonSpellChoices[i]], recursion: data.recursion }, KinkyDungeonSpells[KinkyDungeonSpellChoices[i]]);
							}
						}

				}
		},
		"ChaoticOverflow": (e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;

				let player = KinkyDungeonPlayerEntity;
				let buff = KDEntityGetBuff(player, "ChaoticOverflow");
				if (!buff) {
					let amount = e.power;//KinkyDungeonStatWillMax*e.mult;
					if (KinkyDungeonStatWill >= amount - 0.01) {
						if (KinkyDungeonGetRestraint({ tags: ["crystalRestraints", "crystalRestraintsHeavy"] }, KDGetEffLevel() + 10, KDCurrIndex(),
							true, "Gold", false, false, false) != undefined) {
							KDApplyBuffToEntity(player, {
								id: spell.name + "1",
								type: "NoLegsComp",
								duration: e.time,
								power: 1,
							});
							KDApplyBuffToEntity(player, {
								id: spell.name + "2",
								type: "NoArmsComp",
								duration: e.time,
								power: 1,
							});
							KDApplyBuffToEntity(player, {
								id: spell.name + "3",
								type: "NoVerbalComp",
								duration: e.time,
								power: 1,
							});
							KDApplyBuffToEntity(player, {
								id: spell.name,
								type: "NoVerbalComp",
								duration: e.time + 1,
								power: 1,
								aura: KDBasePink,
								buffSprite: true,
								events: [
									{ trigger: "expireBuff", type: "ChaoticOverflow", count: 1 },
								],
							});



							KDChangeMana("crystal", "spell", "cast", KinkyDungeonStatManaMax, false, 0, false, false);
							KDChangeWill("crystal", "spell", "cast", -amount);
						} else {
							KinkyDungeonSendTextMessage(10, TextGet("KDChaoticOverflow_NoBind"), KDBasePink, 2, true);
						}
					} else {
						KinkyDungeonSendTextMessage(10, TextGet("KDChaoticOverflow_No"), KDBasePink, 2, true);
					}
				} else {
					KinkyDungeonSendTextMessage(10, TextGet("KDChaoticOverflow_Already"), KDBasePink, 2, true);
				}

			}
		},
		"AkashicConflux": (e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;

				let player = KinkyDungeonPlayerEntity;
				let power = KDEntityBuffedStat(player, "ArcaneEnergy");
				let efficiency = KinkyDungeonMultiplicativeStat(KDEntityBuffedStat(player, "EfficiencyArcaneEnergy"));
				if (power > e.power) {
					let buff = KDEntityGetBuff(player, "ArcaneEnergy");

					if (buff) {
						KDApplyBuffToEntity(player, {
							id: spell.name,
							type: "NoLegsComp",
							duration: e.time,
							power: 1,
							aura: "#aaffaa",
							buffSprite: true,
						});
						KDApplyBuffToEntity(player, {
							id: spell.name + "2",
							type: "NoArmsComp",
							duration: e.time,
							power: 1,
						});
						KDApplyBuffToEntity(player, {
							id: spell.name + "3",
							type: "NoVerbalComp",
							duration: e.time,
							power: 1,
						});

						KDChangeMana(spell.name, "spell", "cast", efficiency * e.power, false, 0, false, true);
						KinkyDungeonSendFloater(KinkyDungeonPlayerEntity, `-${Math.round(efficiency * e.power * 10)} ${TextGet("KDArcaneEnergy")}`, KDBaseLightBlue, 3);
						buff.power = Math.max(0, buff.power - efficiency * e.power);
						if (buff.power <= 0) buff.duration = 0;
						buff.text = Math.round(10 * KDEntityBuffedStat(player, "ArcaneEnergy"));
					}
				} else {
					KinkyDungeonSendTextMessage(10, TextGet("KDAkashicConflux_No").replace("AMNT", "" + Math.round(10 * (e.power * efficiency))), "#9074ab", 2, true);

				}

			}
		},
		"DesperateStruggle": (e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;

				let player = KinkyDungeonPlayerEntity;
				if (KinkyDungeonHasWill(e.cost) && KinkyDungeonStatWill > 0.251 * KinkyDungeonStatWillMax) {
					let eligibleRestraints = [];

					for (let inv of KinkyDungeonAllRestraintDynamic()) {
						let item = inv.item;
						if (!KDGetCurse(item) && item.struggleProgress > 0 && (item.struggleProgress < 0.9 || item.tightness > 0)) {
							let struggleData: KDStruggleData = {} as KDStruggleData;
							KinkyDungeonStruggle(KDRestraint(item).Group, "Struggle", KDGetItemLinkIndex(item), true, struggleData);

							if (struggleData.escapeChance > 0) {
								eligibleRestraints.push({
									item: item,
									escapeChance: struggleData.escapeChance,
									limitChance: struggleData.limitChance,
								});
							}
						}
					}

					if (eligibleRestraints.length > 0) {
						for (let item of eligibleRestraints) {
							let inv = item.item;

							if (inv.struggleProgress < 0.9) {
								let potential = 0.08 * Math.max(0.9 - (inv.struggleProgress));
								inv.struggleProgress = Math.min(0.9, Math.max(0, inv.struggleProgress + potential * (0.5 / eligibleRestraints.length + KDRandom())));
							}

							if (inv.struggleProgress + (inv.cutProgress || 0) > 1) {
								KinkyDungeonRemoveRestraintSpecific(inv, true, false, false);
							} else
								if (inv.tightness > 0
									&& KDRandom() < Math.max(
										0.4,
										item.escapeChance * (2 - 1 / eligibleRestraints.length)) - Math.max(0, item.limitChance * (1 - 0.5 / eligibleRestraints.length))) {
									inv.tightness -= 1;
								}
						}


						let amnt = KDChangeWill(spell.name, "spell", "cast", -e.cost, false, 0);
						KinkyDungeonSendFloater(KinkyDungeonPlayerEntity, `${Math.round(amnt * 10)} WP`, KDBaseRed, 3);
						KinkyDungeonSendTextMessage(10, TextGet("KDDesperateStruggle_Yes"), KDBaseOrange, 2, true);
						KinkyDungeonMakeNoise(e.dist, player.x, player.y);
					} else {
						KinkyDungeonSendTextMessage(10, TextGet("KDDesperateStruggle_NoRestraints"), KDBaseRed, 2, true);
					}
				} else {
					KinkyDungeonSendTextMessage(10, TextGet("KDDesperateStruggle_NoWill").replace("AMNT", "" + Math.round(10 * (e.cost))), KDBaseRed, 2, true);
				}
			}
		},
		"Quickness": (e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;

				let player = KinkyDungeonPlayerEntity;
				let cost = KinkyDungeonGetManaCost(spell, false, true);
				if (KinkyDungeoCheckComponents(spell, player.x, player.y).failed.length == 0) {
					if (KinkyDungeonPlayerBuffs[spell.name]) {
						KinkyDungeonSendTextMessage(10, TextGet("KDAlreadyActive"), KDBaseRed, 2, true);
						return;
					}
					if (KinkyDungeonHasMana(cost)) {
						if (KDDoToggleMiscast(spell, player)) return;

						KDApplyBuffToEntity(player, {
							id: spell.name,
							type: "Quickness",
							duration: e.time - 1,
							power: 1,
							endSleep: true,
							currentCount: -1,
							maxCount: e.time - 1,
							aura: KDBaseYellow,
							hide: true,
							tags: ["quickness", "move", "attack", "cast"],
						});

						KinkyDungeonSetFlag("Quickness", 1);

						if (cost > 0)
							KDChangeMana(spell.name, "spell", "cast", -cost, false, 0, false, true);
						KDTriggerSpell(spell, data, false, false);
						KinkyDungeonSendFloater(KinkyDungeonPlayerEntity, `${TextGet("KDQuickness_Floater")}`, "#ffff77", 3);
						KinkyDungeonSendTextMessage(10, TextGet("KDQuickness_Yes"), "#ffff77", 2, true);
					} else {
						KinkyDungeonSendTextMessage(10, TextGet("KDQuickness_NoMana"), KDBaseRed, 2, true);

					}
				} else {
					KinkyDungeonSendTextMessage(10, TextGet("KDQuickness_NoComp"), KDBaseRed, 2, true);
				}


			}
		},
		"Quickness2": (e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;

				let player = KinkyDungeonPlayerEntity;
				let cost = KinkyDungeonGetManaCost(spell, false, true);
				if (KinkyDungeoCheckComponents(spell, player.x, player.y).failed.length == 0) {
					if (KinkyDungeonHasMana(cost)) {
						KinkyDungeonUpdateLightGrid = true;
						KDApplyBuffToEntity(player, {
							id: spell.name,
							type: "TimeSlow",
							duration: e.time,
							aura: KDBaseWhite,
							power: e.power,
						});
						KDApplyBuffToEntity(player, {
							id: spell.name + "2",
							type: "StatGainStamina",
							duration: e.time,
							power: -e.mult,
						});

						KinkyDungeonSummonEnemy(player.x, player.y, "TimeGhost", Math.ceil(Math.pow(Math.max(3, cost + 4), 0.7)), 20, false, undefined, false, true, undefined, true, 12, true);

						let timeslow = KDEntityBuffedStat(KinkyDungeonPlayerEntity, "TimeSlow");
						if (timeslow <= e.power)
							KinkyDungeonSetFlag("TimeSlow", timeslow);

						if (cost > 0)
							KDChangeMana(spell.name, "spell", "cast", -cost, false, 0, false, true);
						KDTriggerSpell(spell, data, false, false);
						KinkyDungeonSendFloater(KinkyDungeonPlayerEntity, `${TextGet("KD" + spell.name + "_Floater")}`, "#ffff77", 3);
						KinkyDungeonSendTextMessage(10, TextGet("KD" + spell.name + "_Yes"), "#ffff77", 2, true);
						KinkyDungeonAdvanceTime(1);
					} else {
						KinkyDungeonSendTextMessage(10, TextGet("KDQuickness_NoMana"), KDBaseRed, 2, true);

					}
				} else {
					KinkyDungeonSendTextMessage(10, TextGet("KDQuickness_NoComp"), KDBaseRed, 2, true);
				}

			}
		},
		"Sonar": (e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;

				let player = KinkyDungeonPlayerEntity;
				let cost = KinkyDungeonGetManaCost(spell, false, true);
				if (KinkyDungeoCheckComponents(spell, player.x, player.y).failed.length == 0) {
					if (KinkyDungeonHasMana(cost)) {
						KinkyDungeonUpdateLightGrid = true;
						if (!KDGameData.RevealedTiles) KDGameData.RevealedTiles = {};
						if (!KDGameData.RevealedFog) KDGameData.RevealedFog = {};

						let toAdd = { [player.x + ',' + player.y]: { added: false, x: player.x, y: player.y } };
						for (let i = 1; i < e.dist; i++) {
							for (let value of Object.values(toAdd)) {
								if (!value.added) {
									// We charge value added tax
									KDRevealTile(value.x, value.y, e.dist - i + e.time);
									//if (i < e.dist/2)
									//KDGameData.RevealedFog[value.x + ',' + value.y] = Math.max(1, KDGameData.RevealedFog[value.x + ',' + value.y] || 0);
									for (let x = value.x - 1; x <= value.x + 1; x++)
										for (let y = value.y - 1; y <= value.y + 1; y++) {
											if (!toAdd[x + ',' + y] && KDIsInBounds(x, y, 1) && KDInteractableTiles.includes(KinkyDungeonMapGet(x, y))) {
												toAdd[x + ',' + y] = { added: false, x: x, y: y };
											}
										}
								}
							}
						}

						KinkyDungeonMakeNoise(e.dist + 1, player.x, player.y);

						if (cost > 0)
							KDChangeMana(spell.name, "spell", "cast", -cost, false, 0, false, true);
						KDTriggerSpell(spell, data, false, true);
						KinkyDungeonSendTextMessage(10, TextGet("KD" + spell.name + "_Yes"), "#ffff77", 2, true);
						KinkyDungeonAdvanceTime(1);
					} else {
						KinkyDungeonSendTextMessage(10, TextGet("KDSonar_NoMana"), KDBaseRed, 2, true);

					}
				} else {
					KinkyDungeonSendTextMessage(10, TextGet("KDSonar_NoComp"), KDBaseRed, 2, true);
				}

			}
		},
		"ToolsOfTheTrade": (_e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;

				KDStartDialog("ToolsOfTheTrade");
			}
		},
		"AllyOnMe": (_e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;

				let list = KDMapData.Entities.filter((en) => {
					return KDAllied(en);
				});
				for (let en of list)
					if (en && en.buffs?.AllySelect) {
						KinkyDungeonSetEnemyFlag(en, "NoFollow", 0);
					}
			}
		},
		"AllyDisperse": (_e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;

				let list = KDMapData.Entities.filter((en) => {
					return KDAllied(en);
				});
				for (let en of list)
					if (en && en.buffs?.AllySelect) {
						KinkyDungeonSetEnemyFlag(en, "NoFollow", -1);
						KinkyDungeonSetEnemyFlag(en, "FollowMe", 0);
					}
			}
		},
		"AllyDefensive": (_e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;

				let list = KDMapData.Entities.filter((en) => {
					return KDAllied(en);
				});
				let i = 0;
				for (let en of list)
					if (en && en.buffs?.AllySelect) {
						if (!KDEntityHasFlag(en, "Defensive") && (KDRandom() < 0.5 || i == 0)) {
							KinkyDungeonSendDialogue(en,
								TextGet("KinkyDungeonRemindJailChase" + (KDGetEnemyPlayLine(en) ? KDGetEnemyPlayLine(en) : "") + "CommandDefend", KDGetGenericDialogueParams(KDPlayer(), en))
									.replace("EnemyName", TextGet("Name" + en.Enemy.name)), KDGetColor(en),
								7, 7, false, true);
							i++;
						}
						KinkyDungeonSetEnemyFlag(en, "Defensive", -1);
						KinkyDungeonSetEnemyFlag(en, "Passive", 0);
						KinkyDungeonSetEnemyFlag(en, "Avoidant", 0);
					}
			}
		},
		"AllyAvoidant": (_e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;

				let list = KDMapData.Entities.filter((en) => {
					return KDAllied(en);
				});
				let i = 0;
				for (let en of list)
					if (en && en.buffs?.AllySelect) {
						if (!KDEntityHasFlag(en, "Avoidant") && (KDRandom() < 0.5 || i == 0)) {
							KinkyDungeonSendDialogue(en,
								TextGet("KinkyDungeonRemindJailChase" + (KDGetEnemyPlayLine(en) ? KDGetEnemyPlayLine(en) : "") + "CommandDefend", KDGetGenericDialogueParams(KDPlayer(), en))
									.replace("EnemyName", TextGet("Name" + en.Enemy.name)), KDGetColor(en),
								7, 7, false, true);
							i++;
						}
						KinkyDungeonSetEnemyFlag(en, "Defensive", 0);
						KinkyDungeonSetEnemyFlag(en, "Passive", 0);
						KinkyDungeonSetEnemyFlag(en, "Avoidant", -1);
					}
			}
		},
		"AllyPassive": (_e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;

				let list = KDMapData.Entities.filter((en) => {
					return KDAllied(en);
				});
				let i = 0;
				for (let en of list)
					if (en && en.buffs?.AllySelect) {
						if (!KDEntityHasFlag(en, "Passive") && (KDRandom() < 0.5 || i == 0)) {
							KinkyDungeonSendDialogue(en,
								TextGet("KinkyDungeonRemindJailChase" + (KDGetEnemyPlayLine(en) ? KDGetEnemyPlayLine(en) : "") + "CommandDefend", KDGetGenericDialogueParams(KDPlayer(), en))
									.replace("EnemyName", TextGet("Name" + en.Enemy.name)), KDGetColor(en),
								7, 7, false, true);
							i++;
						}
						KinkyDungeonSetEnemyFlag(en, "Defensive", 0);
						KinkyDungeonSetEnemyFlag(en, "Passive", -1);
						KinkyDungeonSetEnemyFlag(en, "Avoidant", 0);
					}
			}
		},
		"AllyAggressive": (_e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;

				let list = KDMapData.Entities.filter((en) => {
					return KDAllied(en);
				});
				for (let en of list)
					if (en && en.buffs?.AllySelect) {
						KinkyDungeonSetEnemyFlag(en, "Defensive", 0);
						KinkyDungeonSetEnemyFlag(en, "Passive", 0);
						KinkyDungeonSetEnemyFlag(en, "Avoidant", 0);
					}
			}
		},
		"AllyHold": (_e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;

				let list = KDMapData.Entities.filter((en) => {
					return KDAllied(en);
				});
				for (let en of list)
					if (en && en.buffs?.AllySelect) {
						KinkyDungeonSetEnemyFlag(en, "StayHere", -1);
						en.orderX = en.x;
						en.orderY = en.y;
					}
			}
		},
		"AllyCancelHold": (_e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;

				let list = KDMapData.Entities.filter((en) => {
					return KDAllied(en);
				});
				for (let en of list)
					if (en && en.buffs?.AllySelect) {
						KinkyDungeonSetEnemyFlag(en, "StayHere", 0);
					}
			}
		},
		"AllyDeselectAll": (_e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;

				let list = KDMapData.Entities.filter((en) => {
					return KDAllied(en);
				});
				for (let en of list)
					if (en) {
						if (en.buffs?.AllySelect) KinkyDungeonExpireBuff(en, "AllySelect")
					}
			}
		},
		"Offhand": (_e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;

				KDGameData.InventoryAction = "Offhand";
				KDGameData.Offhand = "";
				KDGameData.OffhandOld = "";
				KDShowInventory(null);
				KinkyDungeonCurrentFilter = Weapon;
			}
		},
		"UnconventionalWarfare": (_e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;

				KDGameData.InventoryAction = "Attach";
				KDShowInventory(null);
				KinkyDungeonCurrentFilter = Weapon;
				KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/Tape.ogg");
			}
		},
		"ManaRecharge": (e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;
				if (KinkyDungeonStatMana < KinkyDungeonStatManaMax) {
					KinkyDungeonDealDamage({ damage: e.power, type: e.damage });
					KDChangeWill(spell.name, "spell", "cast", -KinkyDungeonStatWill * e.mult);
					if (KinkyDungeonStatWill > 0) {
						KDChangeMana(spell.name, "spell", "cast", KinkyDungeonStatManaMax, true, 0, false, false);
						KinkyDungeonSendTextMessage(5, TextGet("KDManaRecharge_Success"), "#9074ab", 10);
						KDTriggerSpell(spell, data, false, false);
					} else {
						let restraintToAdd = KinkyDungeonGetRestraint({ tags: ["crystalRestraints"] }, MiniGameKinkyDungeonLevel + 10, KDCurrIndex(),
							true, "Gold", false, false, false);

						if (restraintToAdd) {
							KinkyDungeonAddRestraintIfWeaker(restraintToAdd, 10, true, "Gold", true, false, undefined, "Observer", true);
							if (e.count > 1)
								for (let i = 1; i < (e.count || 1); i++) {
									restraintToAdd = KinkyDungeonGetRestraint({ tags: ["crystalRestraints"] }, MiniGameKinkyDungeonLevel + 10, KDCurrIndex(),
										true, "Gold", false, false, false);
									if (restraintToAdd) KinkyDungeonAddRestraintIfWeaker(restraintToAdd, 10, true, "Gold", true, false, undefined, "Observer", true);
								}

							KDChangeMana(spell.name, "spell", "cast", KinkyDungeonStatManaMax, true, 0, false, false);
							KinkyDungeonSendTextMessage(10, TextGet("KDManaRecharge_Mixed"), "#9074ab", 10);
							KDTriggerSpell(spell, data, false, false);
						} else {
							KinkyDungeonSendTextMessage(5, TextGet("KDManaRecharge_Fail"), "#9074ab", 10);
						}

					}
				} else {
					KinkyDungeonSendTextMessage(5, TextGet("KDArcaneRecharge_No"), "#9074ab", 10);
				}
			}
		},
		"LimitSurge": (e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;
				if (KinkyDungeonStatStamina < KinkyDungeonStatStaminaMax) {
					let willPercentage = KinkyDungeonStatWill / e.power;
					KDChangeWill(spell.name, "spell", "cast", -e.power);
					if (willPercentage >= 1) {
						KDChangeStamina(spell.name, "spell", "cast", Math.min(willPercentage, 1.0) * e.mult * KinkyDungeonStatStaminaMax);
						KinkyDungeonSendTextMessage(5, TextGet("KDLimitSurge_Success"), KDBaseOrange, 10);
					} else {
						KDChangeStamina(spell.name, "spell", "cast", Math.min(willPercentage, 1.0) * e.mult * KinkyDungeonStatStaminaMax);
						KDStunTurns(e.time);
						KinkyDungeonSendTextMessage(5, TextGet("KDLimitSurge_Fail"), KDBaseRed, 10);
					}
					KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
						id: "LimitSurge",
						type: "StatGainStamina",
						aura: KDBaseNeon,
						//buffSprite: true,
						power: 0.3,
						duration: 20,
					});
					KDTriggerSpell(spell, data, false, false);
				} else {
					KinkyDungeonSendTextMessage(5, TextGet("KDLimitSurge_No"), KDBaseOrange, 10);
				}
			}
		},
		"RaiseDefenses": (e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;
				if (KinkyDungeonStatStamina >= KinkyDungeonGetStaminaCost(spell, false, false)) {
					if (KinkyDungeonPlayerBuffs.RaiseDefenses) {
						KinkyDungeonExpireBuff(KinkyDungeonPlayerEntity, "RaiseDefenses");
					}

					KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
						id: "RaiseDefenses",
						type: "Shield",
						aura: "#ffaa44",
						buffSprite: true,
						power: KinkyDungeonPlayerBlockLinear() * 10 * e.mult,
						duration: e.time,
						tags: ["attack"],
						currentCount: 0,
						maxCount: 1,

					});

					KDUpdatePlayerShield();


					KDChangeStamina(spell.name, "spell", "cast", -KinkyDungeonGetStaminaCost(spell, false, false));
					KinkyDungeonSendTextMessage(5, TextGet("KDRaiseDefensesSuccess"), KDBaseOrange, 10);
					KDTriggerSpell(spell, data, false, false);
					KinkyDungeonAdvanceTime(1);
				} else {
					KinkyDungeonSendTextMessage(5, TextGet("KDRaiseDefensesFail"), KDBaseOrange, 10);
				}
			}
		},

		"Enrage": (e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;

				let player = KinkyDungeonPlayerEntity;
				if (KinkyDungeonStatStamina > KinkyDungeonGetStaminaCost(spell)) {
					if (!KinkyDungeonFlags.get("Enraged")) {
						if (KinkyDungeonGagTotal() < 0.9) {
							let buff = KDEntityGetBuff(player, "BattleRhythm");
							let max = 0.4 * KinkyDungeonMultiplicativeStat(-KDEntityBuffedStat(player, "MaxBattleRhythm"));
							KinkyDungeonMakeNoise(e.dist, KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y);
							KinkyDungeonSetFlag("Enraged", e.time);
							KDChangeStamina(spell.name, "spell", "cast", -KinkyDungeonGetStaminaCost(spell), false, 0, true);
							let powerAdded = 0.01 * e.power;
							if (powerAdded > 0)
								KinkyDungeonSetFlag("BRCombat", 20);
							if (!buff) {
								powerAdded = Math.min(powerAdded, max);
								KDApplyBuffToEntity(player, {
									id: "BattleRhythm",
									type: "BattleRhythm",
									aura: "#ff8933", auraSprite: "Null",
									buffSprite: true,
									power: powerAdded,
									duration: 9999, infinite: true,
									text: Math.round(100 * powerAdded),
								});
								KinkyDungeonSendFloater(KinkyDungeonPlayerEntity, `+${Math.round(powerAdded * 100)} ${TextGet("KDBattleRhythm")}`, KDBaseOrange, 1.5);
							} else {
								let origPower = buff.power;
								buff.power += powerAdded;
								buff.power = Math.min(buff.power, max);
								buff.text = Math.round(100 * KDEntityBuffedStat(player, "BattleRhythm"));
								KinkyDungeonSendFloater(KinkyDungeonPlayerEntity, `+${Math.round((buff.power - origPower) * 100)} ${TextGet("KDBattleRhythm")}`, KDBaseOrange, 1.5);
							}
							KinkyDungeonSendTextMessage(5, TextGet("KDEnrageSuccess"), "#e7cf1a", 10);
						} else {
							KinkyDungeonSendTextMessage(5, TextGet("KDEnrageFailGagged"), KDBaseOrange, 10);
						}


					} else {
						KinkyDungeonSendTextMessage(5, TextGet("KDEnrageFailCooldown"), KDBaseOrange, 10);
					}


				} else {
					KinkyDungeonSendTextMessage(5, TextGet("KDEnrageFail"), KDBaseOrange, 10);
				}


			}
		},
		"BreakFree": (e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonSpellChoicesToggle[data.index] = false;

				let player = KinkyDungeonPlayerEntity;
				if (KDEntityBuffedStat(player, "BattleRhythm") > e.cost) {
					let buff = KDEntityGetBuff(player, "BattleRhythm");
					if (buff) {
						buff.power = Math.max(0, buff.power - e.cost);
						buff.text = Math.round(100 * KDEntityBuffedStat(player, "BattleRhythm"));
						KinkyDungeonSendFloater(KinkyDungeonPlayerEntity, `-${Math.round((e.cost) * 100)} ${TextGet("KDBattleRhythm")}`, KDBaseOrange, 0.6);
						if (buff.power == 0) buff.duration = 0;
					}

					if (KinkyDungeonStatWill > 0) {
						if (KinkyDungeonPlayerBuffs.BreakFree) {
							KinkyDungeonExpireBuff(KinkyDungeonPlayerEntity, "BreakFree");
						}

						KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
							id: "BreakFree",
							type: "BreakFree",
							aura: "#ffaa44",
							//buffSprite: true,
							power: e.power + KDCalcRestraintBlock() * .1 * e.mult,
							duration: e.time,
							events: [
								{ trigger: "tick", type: "BreakFree" },
								{ trigger: "beforeStruggleCalc", type: "BreakFree" },
							],
						});

						KDUpdatePlayerShield();


						KDChangeStamina(spell.name, "spell", "cast", -KinkyDungeonGetStaminaCost(spell, false, false));
						KinkyDungeonSendTextMessage(5, TextGet("KDBreakFreeSuccess"), KDBaseOrange, 10);
						KDTriggerSpell(spell, data, false, false);
						KinkyDungeonAdvanceTime(1);
					} else {
						KinkyDungeonSendTextMessage(5, TextGet("KDBreakFreeFailWP"), KDBaseOrange, 10);
					}
				} else {
					KinkyDungeonSendTextMessage(5, TextGet("KDBreakFreeFail"), KDBaseOrange, 10);
				}


			}
		},

		"Light": (_e, spell, data) => {
			if (data.spell?.name == spell?.name) {

				KinkyDungeonUpdateLightGrid = true;

				if (KinkyDungeonPlayerBuffs.Light && KinkyDungeonPlayerBuffs.Light.duration > 1) {
					KinkyDungeonExpireBuff(KinkyDungeonPlayerEntity, "Light");
				} else {

					if (KinkyDungeonSpellChoicesToggle[data.index]) {
						let cost = KinkyDungeonGetManaCost(spell, false, true);
						if (KinkyDungeonHasMana(cost)) {
							if (cost > 0)
								KDChangeMana(spell.name, "spell", "cast", -cost, false, 0, false, true);
							KDTriggerSpell(spell, data, false, true);
							KinkyDungeonAdvanceTime(0, true, true);
						}
					}
				}
			}
		},
		"Analyze": (_e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				if (KinkyDungeonPlayerBuffs.Analyze && KinkyDungeonPlayerBuffs.Analyze.duration > 1) {
					KinkyDungeonExpireBuff(KinkyDungeonPlayerEntity, "Analyze");
				} else {

					if (KinkyDungeonSpellChoicesToggle[data.index]) {
						let cost = KinkyDungeonGetManaCost(spell, false, true);
						if (KinkyDungeonHasMana(cost)) {
							if (cost > 0)
								KDChangeMana(spell.name, "spell", "cast", -cost, false, 0, false, true);
							KDTriggerSpell(spell, data, false, true);
							KinkyDungeonAdvanceTime(0, true, true);
						}
					}
				}
			}
		},
		"PassTime": (e, spell, data) => {
			if (data.spell?.name == spell?.name) {
				KinkyDungeonAdvanceTime(e.time, true, true);

			}
		},
	},
	"enemyStatusEnd": {
		"Shatter": (_e, spell, data) => {
			if (data.enemy && data.status == "freeze" && KinkyDungeonHasMana(KinkyDungeonGetManaCost(spell, false, true)) && data.enemy.playerdmg && KDHostile(data.enemy) && KDistChebyshev(data.enemy.x - KinkyDungeonPlayerEntity.x, data.enemy.y - KinkyDungeonPlayerEntity.y) < 10) {
				KDChangeMana("ice", "spell", "spellTrig", -KinkyDungeonGetManaCost(spell, false, true));
				KinkyDungeonCastSpell(data.enemy.x, data.enemy.y, KinkyDungeonFindSpell("ShatterStrike", true), undefined, undefined, undefined);
				//KDTriggerSpell(spell, data, false, false);
			}
		}
	},
	"kill": {
		"Sowing": (_e, _spell, data) => {
			if (data.enemy && !KDIsHumanoid(data.enemy) && data.enemy.playerdmg > 0) {
				KDCreateEffectTile(data.enemy.x, data.enemy.y, {
					name: "Vines",
					duration: 20,
				}, 10);
			}
		},
		"Shatter": (_e, spell, data) => {
			if (data.enemy && data.enemy.freeze > 0 && KinkyDungeonHasMana(KinkyDungeonGetManaCost(spell, true)) && data.enemy.playerdmg && KDHostile(data.enemy) && KDistChebyshev(data.enemy.x - KinkyDungeonPlayerEntity.x, data.enemy.y - KinkyDungeonPlayerEntity.y) < 10) {
				KDChangeMana("ice", "spell", "spellTrig", -KinkyDungeonGetManaCost(spell, true));
				KinkyDungeonCastSpell(data.enemy.x, data.enemy.y, KinkyDungeonFindSpell("ShatterStrike", true), undefined, undefined, undefined);
				//KDTriggerSpell(spell, data, false, false);
			}
		},
		"ManaHarvesting": (_e, _spell, data) => {
			if (data.enemy && data.enemy.playerdmg && KDHostile(data.enemy) && KDistChebyshev(data.enemy.x - KinkyDungeonPlayerEntity.x, data.enemy.y - KinkyDungeonPlayerEntity.y) < 10) {
				let regen = 0;
				if (data.enemy.Enemy.unlockCommandLevel > 0) regen = 10;
				else if (KDIsHumanoid(data.enemy)) regen = 1;
				if (regen > 0) {
					let player = KinkyDungeonPlayerEntity;
					let mult = 0.1 * KinkyDungeonMultiplicativeStat(KDEntityBuffedStat(player, "MultArcaneEnergy"));
					KDAddArcaneEnergy(player, regen * mult);
				}
			}
		},
	},
};

/**
 * @param Event
 * @param e
 * @param spell
 * @param data
 */
function KinkyDungeonHandleMagicEvent(Event: string, e: KinkyDungeonEvent, spell: spell, data: any) {
	if (Event === e.trigger && KDEventMapSpell[e.dynamic ? "dynamic" : Event] && KDEventMapSpell[e.dynamic ? "dynamic" : Event][e.type]) {
		if (KDCheckCondition(e, data))
			KDEventMapSpell[e.dynamic ? "dynamic" : Event][e.type](e, spell, data);
	}
}


let KDEventMapWeapon: Record<string, Record<string, (e: KinkyDungeonEvent, weapon: weapon, data: any) => void>> = {
	"calcEvasion": {
		"IsMagic": (_e, _weapon, data) => {
			data.flags.isMagic = true;
		},
	},
	
	"calcEfficientMana": {
		"ManaCost": (e, _weapon, data) => {
			data.efficiency += e.power;
		},
	},
	
	"afterCalcManaPool": {
		"MultManaPoolRegen": (e, _weapon, data) => {
			data.manaPoolRegen *= e.power;
		},
	},
	"draw": {
		"Float": (_e, _weapon, _data) => {
			if (!KDToggles.HideFloatingWeapon && KinkyDungeonCanUseWeapon(true, undefined, KDWeapon({ name: KinkyDungeonPlayerWeapon }))) {
				KDDraw(kdcanvas, kdpixisprites, "kdfloatingwep", KinkyDungeonRootDirectory + `Items/${KDWeapon({ name: KinkyDungeonPlayerWeapon })?.name}.png`,
					400, 300 + 50 * Math.sin(2 * Math.PI * (CommonTime() % 3000) / 3000),//50,
					//400 + 50 * Math.sin(2 * Math.PI * (CommonTime() % 3000)/3000),
					200, 200, KDWeapon({ name: KinkyDungeonPlayerWeapon })?.angle != undefined ? KDWeapon({ name: KinkyDungeonPlayerWeapon }).angle : Math.PI / 2, {
					zIndex: -1,
				}, true);
			}
		},
	},
	"dynamic": {
		"BuffSelf": (e, weapon, data) => {
			if (KDCheckPrereq(null, e.prereq, e, data))
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: (e.kind || weapon.name) + e.buffType,
					type: e.buffType,
					power: e.power,
					tags: e.tags,
					currentCount: e.mult ? -1 : undefined,
					maxCount: e.mult,
					duration: e.time
				});
		},
	},
	"beforePlayerDamage": {
		"StormBreakerCharge": (e, _weapon, data) => {
			let dmg = Math.max(data.dmg, data.dmgOrig);
			if (dmg > 0 && (!e.damageTrigger || e.damageTrigger == data.type)) {
				let turns = dmg * e.power;
				if (KinkyDungeonPlayerBuffs.StormCharge) {
					turns += KinkyDungeonPlayerBuffs.StormCharge.duration;
				}
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: "StormCharge",
					type: "StormCharge",
					aura: e.color,
					power: 1,
					duration: Math.ceil(Math.min(30, turns)),
				});
			}
		},
	},
	"spellCast": {
		"BondageBustBoost": (e, weapon, data) => {
			if (!e.chance || KDRandom() < e.chance) {
				if (data.spell && data.spell.name == "BondageBustBeam" && data.bulletfired) {
					if (data.bulletfired.bullet && data.bulletfired.bullet.damage) {
						let dmgMult = e.power;
						let charge = KinkyDungeonPlayerBuffs[weapon.name + "Charge"] ? KinkyDungeonPlayerBuffs[weapon.name + "Charge"].duration : 0;
						if (charge >= 9) dmgMult *= 2;
						data.bulletfired.bullet.damage.damage = data.bulletfired.bullet.damage.damage + dmgMult * charge;
						data.bulletfired.bullet.damage.bind = (data.bulletfired.bullet.damage.bind || 0) + dmgMult * charge;
						if (KinkyDungeonPlayerBuffs[weapon.name + "Charge"])
							KinkyDungeonPlayerBuffs[weapon.name + "Charge"].duration = 0;

						if (e.energyCost) KDChangeCharge(weapon.name, "weapon", "cast", - e.energyCost * charge);
						if (e.sfx && charge > 9) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg");
					}
				}

				return true;
			}
			return false;
		},
	},
	"playerCastSpecial": {
		"Unload": (e, weapon, data) => {
			let player = data.player || KinkyDungeonPlayerEntity;
			if (!e.prereq || !KDPrereqs[e.prereq] || KDPrereqs[e.prereq](player, e, data)) {
				let buff = KDEntityGetBuff(player, weapon.name + "Load");
				if (buff) {
					buff.power *= e.mult;
					buff.power += e.power;
				}
			}
		},
	},
	"afterPlayerAttack": {
		"ShadowBleed": (e, _weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm && data.damage && data.damage.damage) {
				if (data.enemy && data.enemy.hp > 0 && !(KDHelpless(data.enemy) && data.enemy.hp < 0.6)) {
					KDApplyBuffToEntity(data.enemy, {
						aura: "#aa00ff",
						power: e.power,
						type: "ShadowBleed",
						id: "ShadowBleed",
						duration: e.time,
						events: [
							{ trigger: 'tick', type: 'UnShadowElementalEffect', damage: e.damage, power: 0.5 * e.power },
							{ trigger: 'tick', type: 'ShadowElementalEffect', damage: e.damage, power: e.power, time: 2 },
						]
					});
				}
			}
		},
		"ShadowBleedCleave": (e, _weapon, data) => {
			if (data.enemy && !data.disarm) {
				let nearby = KDNearbyEnemies(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, 1.5);
				for (let enemy of nearby) {
					if (KDHostile(enemy) && !KDHelpless(data.enemy)) {
						if (KinkyDungeonEvasion(enemy)) {
							KDApplyBuffToEntity(enemy, {
								aura: "#aa00ff",
								power: e.power,
								type: "ShadowBleed",
								id: "ShadowBleed",
								duration: e.time,
								events: [
									{ trigger: 'tick', type: 'UnShadowElementalEffect', damage: e.damage, power: 0.5 * e.power },
									{ trigger: 'tick', type: 'ShadowElementalEffect', damage: e.damage, power: e.power, time: 2 },
								]
							});
						}
					}
				}
			}
		},
		"DoubleStrike": (e, _weapon, data) => {
			if (!KinkyDungeonAttackTwiceFlag && (!e.chance || KDRandom() < e.chance)) {
				if (data.enemy && data.enemy.hp > 0 && !(KDHelpless(data.enemy) && data.enemy.hp < 0.6)) {
					KinkyDungeonAttackTwiceFlag = true;
					KinkyDungeonLaunchAttack(data.enemy, 1);
					KinkyDungeonAttackTwiceFlag = false;
					if (e.energyCost) KDChangeCharge(_weapon.name, "weapon", "attack", - e.energyCost);
				}
			}
		},
		"ConvertBindingToDamage": (e, _weapon, data) => {
			if ((!e.chance || KDRandom() < e.chance)) {
				if (data.enemy && data.enemy.hp > 0 && !(KDHelpless(data.enemy) && data.enemy.hp < 0.6) && data.enemy.boundLevel > 0) {
					let bonus = Math.min(data.enemy.boundLevel, e.bind);
					KinkyDungeonDamageEnemy(data.enemy, {
						type: e.damage,
						damage: bonus * e.power,
						time: e.time
					}, false, false, undefined, undefined, KinkyDungeonPlayerEntity, undefined, undefined, data.vulnConsumed);

					KDReduceBinding(data.enemy, bonus);
					if (data.enemy.hp <= 0 && KDHelpless(data.enemy)) data.enemy.hp = 0.01;
					if (e.energyCost) KDChangeCharge(_weapon.name, "weapon", "attack", - e.energyCost);
				}
			}
		},
	},
	"getLights": {
		"WeaponLight": (e, _weapon, data) => {
			data.lights.push({
				brightness: e.power, x: KinkyDungeonPlayerEntity.x, y: KinkyDungeonPlayerEntity.y,
				color: string2hex(e.color || KDBaseWhite)
			});
		},
		"WeaponLightDirectional": (e, _weapon, data) => {
			let x = KinkyDungeonPlayerEntity.x;
			let y = KinkyDungeonPlayerEntity.y;
			let size = e.power - e.dist / 2;
			for (let i = 0; i < e.dist; i++) {

				let x2 = x + KinkyDungeonPlayerEntity.facing_x_last || KinkyDungeonPlayerEntity.facing_x;
				let y2 = y + KinkyDungeonPlayerEntity.facing_y_last || KinkyDungeonPlayerEntity.facing_y;
				if (KinkyDungeonTransparentObjects.includes(KinkyDungeonMapGet(x2, y2))) {
					x = x2;
					y = y2;
					size += 0.5;
				} else {
					break;
				}
			}
			data.lights.push({
				brightness: size, x: x, y: y, nobloom: true,
				color: string2hex(e.color || KDBaseWhite)
			});
		},

	},
	"inertia": {
		"inertia": (e, weapon, data) => {
			if (data.player?.player) {
				data.inertia += e.power;
			}
		},
	},
	"tick": {
		"AccuracyBuff": (e, weapon, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
				id: (e.original || "") + weapon.name + e.type + e.trigger,
				type: "Accuracy",
				duration: 1,
				power: e.power
			});
		},
		"DollHypnosis": (e, weapon, data) => {
			if (data?.delta > 0) {
				let player = KDPlayer();
				KDAddTrance(player, e.power);
				if (!KinkyDungeonFlags.get("DollSuggestion_Basic") && KDRandom() < e.chance) {
					// add a suggestion
					let amount = Math.floor(4 * (0.5 + 0.7*KDRandom()));
					let keyafter: string = null;
					let callback: string = undefined;
					let callbackdata: any = {player: player.id};
					let duration = 0;
					let dollLevel = KDEntityBuffedStat(player, "Hypno_Doll");
					let key = "KDHypno_Doll_" + Math.floor(KDRandom() * Math.round(
							KDDollHypnoSuggestions * (0.5 + 0.5*dollLevel/100)));
					if (KDRandom() < 0.6 && KDEntityBuffedStat(player, "Hypnosis") > 25 && KDRandom() < KDEntityBuffedStat(player, "Hypnosis")*0.01) {
						
						if (dollLevel > 90 && KDRandom() < 0.25 && !KDIsInNonLeashableFurniture(player)) {
							amount = Math.floor(5 * (0.5 + KDRandom()));
							key = "KDHypno_Doll_Accept";
							callback = "DollAccept";
						} else if (dollLevel > 25 && KDRandom() < 0.2 + 0.005 * dollLevel) {
							if (KDRandom() < 0.5) {
								key = "KDHypno_Doll_Still";
								callback = "DollStill";
							} else {
								key = "KDHypno_Doll_Silent";
								callback = "DollSilent";
							}
						} else if (dollLevel > 25 || KDRandom() < 0.1 + dollLevel*0.003) {
							if (dollLevel > 10 && KDRandom() < 0.3 + dollLevel * 0.0035) {
								key = "KDHypno_Doll_AvoidFail";
								keyafter = "KDHypno_Doll_AvoidFail2";
							} else {
								key = "KDHypno_Doll_Avoid";
								amount = -Math.floor(8 * (0.5 + KDRandom()));
								duration = 3;
							}
						} 
					}
					KDAddHypnoButton("Hypno_Doll", amount, key, null, 
						keyafter, callback ? {name: callback, data: callbackdata} : undefined, 
						player.id, duration ? duration : undefined, undefined, undefined, undefined,
						"Spiral");
					KinkyDungeonSetFlag("DollSuggestion_Basic", 2 + Math.floor(KDRandom() * 3));
				}
			}
		},
		
		"StaffStormAura": (e, weapon, data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
				id: "StaffStormAura",
				type: "Event",
				power: e.power,
				duration: 2,
				data: { weaponName: weapon.name },
				events: [
					{type: "StaffStormEcho", trigger: "beforeDamageEnemy", aoe: 2.99, power: 1.5, damage: "electric"},
				],
			});
		},
		"blockBuff": (e, weapon, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: (e.kind || weapon.name) + "Block", type: "Block", power: e.power, constant: true, duration: 2, });
		},
		"slowLevel": (e, weapon, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: (e.kind || weapon.name) + "SlowLevel", type: "SlowLevel", power: e.power, constant: true, duration: 2, });
		},
		"inertia": (e, weapon, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: (e.kind || weapon.name) + "SlowLevel", type: "Inertia", power: e.power, constant: true, duration: 2, });
		},
		"spellWardBuff": (e, weapon, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: (e.kind || weapon.name) + "SpellResist", type: "SpellResist", power: e.power, constant: true, duration: 2, });
		},
		"sneakBuff": (e, weapon, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: (e.kind || weapon.name) + "Sneak", type: "SlowDetection", power: e.power, constant: true, duration: 2, });
		},
		"evasionBuff": (e, weapon, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: (e.kind || weapon.name) + "Evasion", type: "Evasion", power: e.power, constant: true, duration: 2, });
		},
		"critBoost": (e, weapon, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: (e.kind || weapon.name) + "CritBoost", type: "CritBoost", power: e.power, constant: true, duration: 2, });
		},
		"critMult": (e, weapon, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: (e.kind || weapon.name) + "CritMult", type: "CritMult", power: e.power, constant: true, duration: 2, });
		},
		"armorBuff": (e, weapon, _data) => {
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, { id: (e.kind || weapon.name) + "Armor", type: "Armor", power: e.power, constant: true, duration: 2, });
		},
		"Charge": (e, weapon, _data) => {
			if (KDGameData.AncientEnergyLevel > 0 && KDGameData.SlowMoveTurns < 1) {
				let currentCharge = KinkyDungeonPlayerBuffs[weapon.name + "Charge"] ? KinkyDungeonPlayerBuffs[weapon.name + "Charge"].duration : 0;
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: weapon.name + "Charge",
					type: e.buffType,
					aura: e.color,
					power: 1,
					duration: Math.min(e.power, currentCharge + 2),
				});
				if (KinkyDungeonPlayerBuffs[weapon.name + "Charge"].duration > e.power - 1) {
					KinkyDungeonPlayerBuffs[weapon.name + "Charge"].auraSprite = undefined;
				} else {
					KinkyDungeonPlayerBuffs[weapon.name + "Charge"].auraSprite = weapon.name;
				}
			}
		},
		"Patience": (e, weapon, _data) => {
			if (KDGameData.SlowMoveTurns < 1) {
				let currentCharge = KinkyDungeonPlayerBuffs[weapon.name + "Charge"] ? KinkyDungeonPlayerBuffs[weapon.name + "Charge"].duration : 0;
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: weapon.name + "Charge",
					type: e.buffType,
					aura: e.color,
					power: 1,
					duration: Math.min(e.power, currentCharge + 2),
				});
				if (KinkyDungeonPlayerBuffs[weapon.name + "Charge"].duration > e.power - 1) {
					KinkyDungeonPlayerBuffs[weapon.name + "Charge"].aura = e.color;
				} else {
					KinkyDungeonPlayerBuffs[weapon.name + "Charge"].aura = "#888888";
				}
			}
		},
		"Reload": (e, weapon, data) => {
			let player = data.player || KinkyDungeonPlayerEntity;
			if (KDGameData.SlowMoveTurns < 1 && (!e.prereq || !KDPrereqs[e.prereq] || KDPrereqs[e.prereq](player, e, data))) {
				let originalDuration = KinkyDungeonPlayerBuffs[weapon.name + "Load"]?.duration;
				let currentLoad = KDEntityBuffedStat(player, weapon.name + "Load") || 0;
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: weapon.name + "Load",
					type: weapon.name + "Load",
					aura: e.color,
					auraSprite: "Reload",
					//buffSprite: true,
					power: Math.min(e.power, currentLoad + data.delta),
					duration: 7,
				});
				if (currentLoad >= e.power) {
					if (originalDuration < 9000)
						KinkyDungeonInterruptSleep(); // End wait if we were reloading
					KinkyDungeonPlayerBuffs[weapon.name + "Load"].aura = undefined;
					KinkyDungeonPlayerBuffs[weapon.name + "Load"].duration = 9999;
				} else {
					KinkyDungeonPlayerBuffs[weapon.name + "Load"].aura = e.color;
					KinkyDungeonPlayerBuffs[weapon.name + "Load"].duration = 7;
					KinkyDungeonPlayerBuffs[weapon.name + "Load"].text = ">" + Math.round(e.power - currentLoad) + "<";
				}
			}
		},
		"Buff": (e, weapon, data) => {
			if (KDCheckPrereq(null, e.prereq, e, data))
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: e.buffid ? e.buffid : ((e.kind || weapon.name) + (e.buffType || e.buff)),
					type: e.buffType || e.buff,
					power: e.power,
					tags: e.tags,
					currentCount: e.mult ? -1 : undefined,
					maxCount: e.mult,
					duration: 2
				});
		},
		"buff": (e, weapon, data) => {
			if (KDCheckPrereq(null, e.prereq, e, data))
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: (e.kind || weapon.name) + (e.buffType || e.buff),
					type: e.buffType || e.buff,
					power: e.power,
					tags: e.tags,
					currentCount: e.mult ? -1 : undefined,
					maxCount: e.mult,
					duration: 2
				});
		},
		"BuffMulti": (e, weapon, data) => {
			if (KDCheckPrereq(null, e.prereq, e, data))
				for (let buff of e.buffTypes)
					KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
						id: (e.kind || weapon.name) + buff,
						type: buff,
						power: e.power,
						tags: e.tags,
						currentCount: e.mult ? -1 : undefined,
						maxCount: e.mult,
						duration: 2
					});
		},
		"buffmulti": (e, weapon, data) => {
			if (KDCheckPrereq(null, e.prereq, e, data))
				for (let buff of e.buffTypes)
					KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
						id: (e.kind || weapon.name) + buff,
						type: buff,
						power: e.power,
						tags: e.tags,
						currentCount: e.mult ? -1 : undefined,
						maxCount: e.mult,
						duration: 2
					});
		},

		"AoEDamageFrozen": (e, _weapon, _data) => {
			let trigger = false;
			for (let enemy of KDMapData.Entities) {
				if (KDHostile(enemy) && enemy.freeze > 0 && (!e.chance || KDRandom() < e.chance) && enemy.hp > 0 && KDistEuclidean(enemy.x - KinkyDungeonPlayerEntity.x, enemy.y - KinkyDungeonPlayerEntity.y) <= e.aoe) {
					KinkyDungeonDamageEnemy(enemy, {
						type: e.damage,
						crit: e.crit,
						damage: e.power,
						time: e.time,
						bind: e.bind,
						bindEff: e.bindEff,
						distract: e.distract,
						desireMult: e.desireMult,
						distractEff: e.distractEff,
						addBind: e.addBind,
						bindType: e.bindType,
					}, false, true, undefined, undefined, KinkyDungeonPlayerEntity);
					trigger = true;
				}
			}
			if (trigger) {
				if (e.energyCost) KDChangeCharge(_weapon.name, "weapon", "tick", - e.energyCost);
			}
		},
		"AoEDamageBurning": (e, _weapon, _data) => {
			let trigger = false;
			for (let enemy of KDMapData.Entities) {
				if (KDHostile(enemy)
					&& KDEntityHasBuff(enemy, "Burning")
					&& (!e.chance || KDRandom() < e.chance)
					&& enemy.hp > 0
					&& KDistEuclidean(enemy.x - KinkyDungeonPlayerEntity.x, enemy.y - KinkyDungeonPlayerEntity.y) <= e.aoe) {
					KinkyDungeonDamageEnemy(enemy, {
						type: e.damage,
						crit: e.crit,
						damage: e.power,
						time: e.time,
						bind: e.bind,
						bindEff: e.bindEff,
						distract: e.distract,
						desireMult: e.desireMult,
						distractEff: e.distractEff,
						bindType: e.bindType,
						addBind: e.addBind,
						flags: ["BurningDamage"],
					}, false, true, undefined, undefined, KinkyDungeonPlayerEntity);
					trigger = true;
				}
			}
			if (trigger) {
				if (e.energyCost) KDChangeCharge(_weapon.name, "weapon", "tick", - e.energyCost);
			}
		},
		"AoEDamage": (e, _weapon, _data) => {
			let trigger = false;
			for (let enemy of KDMapData.Entities) {
				if (KDHostile(enemy) && (!e.chance || KDRandom() < e.chance) && enemy.hp > 0 && KDistEuclidean(enemy.x - KinkyDungeonPlayerEntity.x, enemy.y - KinkyDungeonPlayerEntity.y) <= e.aoe) {
					KinkyDungeonDamageEnemy(enemy, {
						type: e.damage,
						crit: e.crit,
						damage: e.power,
						time: e.time,
						bind: e.bind,
						bindEff: e.bindEff,
						distract: e.distract,
						desireMult: e.desireMult,
						distractEff: e.distractEff,
						addBind: e.addBind,
						bindType: e.bindType,
					}, false, true, undefined, undefined, KinkyDungeonPlayerEntity);
					trigger = true;
				}
			}
			if (trigger) {
				if (e.energyCost) KDChangeCharge(_weapon.name, "weapon", "tick", - e.energyCost);
			}
		},
	},
	"calcCrit": {
		"buffMagicCrit": (e, _weapon, data) => {
			if (!KinkyDungeonMeleeDamageTypes.includes(data.Damage?.type)) {
				data.critboost += e.power;
			}
		},
		"buffWeaponCrit": (e, _weapon, data) => {
			if (data.Damage?.name == KinkyDungeonPlayerDamage?.name) {
				data.critboost += e.power;
			}
		},
	},
	"beforePlayerAttack": {
		"ApplyBuff": (e, _weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm) {
				if (data.enemy && (!e.chance || KDRandom() < e.chance)) {
					if (!data.enemy.buffs) data.enemy.buffs = {};
					KDApplyBuffToEntity(data.enemy, e.buff);
				}
			}
		},
		"KatanaBoost": (e, weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm && data.Damage && data.Damage.damage) {
				if (data.enemy && data.enemy.hp > 0 && !KDHelpless(data.enemy)) {
					if (!e.chance || KDRandom() < e.chance) {
						let dmgMult = e.power;
						let charge = KinkyDungeonPlayerBuffs[weapon.name + "Charge"] ? KinkyDungeonPlayerBuffs[weapon.name + "Charge"].duration : 0;
						if (charge >= 9) dmgMult *= 2;
						data.Damage.damage = data.Damage.damage + dmgMult * charge;
						if (KinkyDungeonPlayerBuffs[weapon.name + "Charge"]) KinkyDungeonPlayerBuffs[weapon.name + "Charge"].duration = 0;

						if (e.energyCost) KDChangeCharge(weapon.name, "weapon", "attack", - e.energyCost * charge);
						if (e.sfx && charge > 9) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg");
						return true;
					}
				}
				
			}
			return false;
		},
		"DamageMultInShadow": (e, _weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm && data.Damage && data.Damage.damage) {
				if (data.enemy && data.enemy.hp > 0 && !KDHelpless(data.enemy)) {
					if ((!e.chance || KDRandom() < e.chance) && (KinkyDungeonBrightnessGet(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y) <= 1.5 || KinkyDungeonBrightnessGet(data.enemy.x, data.enemy.y) <= 1.5)) {
						let dmgMult = e.power;
						data.Damage.damage = data.Damage.damage * dmgMult;

						if (e.energyCost) KDChangeCharge(_weapon.name, "weapon", "attack", - e.energyCost);
						if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
					}
				}
			}
		},
		"ChangeDamageUnaware": (e, _weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm && !KDHelpless(data.enemy) && data.Damage && data.Damage.damage > 0 && !data.enemy.Enemy.tags.nobrain) {
				if ((!e.requiredTag || data.enemy.Enemy.tags[e.requiredTag]) && (!e.chance || KDRandom() < e.chance) && data.enemy.hp > 0) {
					if (!data.enemy.aware) {
						data.Damage.damage = e.power;
						data.Damage.type = e.damage;
						data.Damage.time = e.time;
						data.Damage.bind = e.bind;
					}
				}
			}
		},
		"ChangeDamageVulnerable": (e, _weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm && !KDHelpless(data.enemy) && data.Damage && data.Damage.damage > 0 && !data.enemy.Enemy.tags.nonvulnerable) {
				if (data.enemy && (!e.requiredTag || data.enemy.Enemy.tags[e.requiredTag]) && (!e.chance || KDRandom() < e.chance) && data.enemy.hp > 0) {
					if (data.enemy.vulnerable > 0) {
						data.Damage.damage = e.power;
						data.Damage.type = e.damage;
						data.Damage.time = e.time;
						data.Damage.bind = e.bind;
					}
				}
			}
		},
	},
	"playerMove": {
		"DealDamageToTaped": (e, _weapon, data) => {
			let enemies = KDNearbyEnemies(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, e.dist || 1.5);
			for (let enemy of enemies) {
				if ((!e.chance || KDRandom() < e.chance) && enemy.hp > 0 && !KDHelpless(enemy) && KDHostile(enemy) && KDEntityHasBuffTags(enemy, "taped")) {
					KinkyDungeonDamageEnemy(enemy, {
						type: e.damage,
						// Double damage if sprinting!!
						damage: e.power * Math.min(Math.max(1, data.dist || 1), 2),
						time: e.time,
						bind: e.bind,
						bindEff: e.bindEff,
						bindType: e.bindType,
						addBind: e.addBind,
					}, false, e.power < 0.5, undefined, undefined, KinkyDungeonPlayerEntity);
					if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
				}
			}
		},
	},
	"playerAttack": {
		"ApplyTaped": (e, _weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm) {
				if (data.enemy && (!e.chance || KDRandom() < e.chance) && data.enemy.hp > 0 && !KDHelpless(data.enemy)) {
					let changes: Record<string, any> = {};
					if (e.duration) changes.duration = e.duration;
					if (e.power) changes.power = e.power;
					KDApplyBuffToEntity(data.enemy, KDTaped, changes);
				}
			}
		},
		"ApplyToy": (e, _weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm) {
				if (data.enemy && KDCanBind(data.enemy) && (!e.chance || KDRandom() < e.chance) && data.enemy.hp > 0) {
					let changes: Record<string, any> = {};
					if (e.duration) changes.duration = e.duration;
					if (e.power) changes.power = e.power;
					KDApplyBuffToEntity(data.enemy, KDToy, changes);
				}
			}
		},
		"ActivateVibration": (e, _weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm) {
				if (data.enemy && data.enemy.Enemy.bound && KDEnemyCanBeVibed(data.enemy) && (!e.chance || KDRandom() < e.chance)) {
					KDApplyGenBuffs(data.enemy, "Vibrate1", 90);
				}
			}
		},


		"ElementalEffectOnDisarm": (e, _weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm && data.enemy.disarm > 0) {
				if (data.enemy && (!e.chance || KDRandom() < e.chance)
					&& data.enemy.hp > 0 && !KDHelpless(data.enemy)) {
					KinkyDungeonDamageEnemy(data.enemy, {
						type: e.damage,
						crit: e.crit,
						damage: e.power,
						time: e.time,
						bind: e.bind,
						bindEff: e.bindEff,
						distract: e.distract,
						desireMult: e.desireMult,
						distractEff: e.distractEff,
						bindType: e.bindType,
						addBind: e.addBind,
					}, false, e.power < 0.5, undefined, undefined, KinkyDungeonPlayerEntity, undefined, undefined, data.vulnConsumed);
					if (e.sfx) {
						KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg");
					}
				}
			}
		},

		"ElementalEffectOnBarricade": (e, _weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm && data.enemy.Enemy?.tags?.barricade) {
				if (data.enemy && (!e.chance || KDRandom() < e.chance) && data.enemy.hp > 0 && !KDHelpless(data.enemy)) {
					KinkyDungeonDamageEnemy(data.enemy, {
						type: e.damage,
						crit: e.crit,
						damage: e.power,
						time: e.time,
						bind: e.bind,
						bindEff: e.bindEff,
						distract: e.distract,
						desireMult: e.desireMult,
						distractEff: e.distractEff,
						bindType: e.bindType,
						addBind: e.addBind,
					}, false, e.power < 0.5, undefined, undefined, KinkyDungeonPlayerEntity, undefined, undefined, data.vulnConsumed);
					if (e.sfx) {
						KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg");
					}
				}
			}
		},
		"ElementalEffectCrit": (e, _weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm && data.predata?.vulnerable) {
				if (data.enemy && (!e.chance || KDRandom() < e.chance) && data.enemy.hp > 0 && !KDHelpless(data.enemy)) {
					KinkyDungeonDamageEnemy(data.enemy, {
						type: e.damage,
						crit: e.crit,
						damage: e.power,
						time: e.time,
						bind: e.bind,
						bindEff: e.bindEff,
						distract: e.distract,
						desireMult: e.desireMult,
						distractEff: e.distractEff,
						bindType: e.bindType,
						addBind: e.addBind,
					}, false, e.power < 0.5, undefined, undefined, KinkyDungeonPlayerEntity, undefined, undefined, data.vulnConsumed);
					if (e.sfx) {
						KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg");
					}
				}
			}
		},
		"ElementalEffect": (e, _weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm) {
				if (data.enemy && (!e.chance || KDRandom() < e.chance) && data.enemy.hp > 0 && !KDHelpless(data.enemy)) {
					KinkyDungeonDamageEnemy(data.enemy, {
						type: e.damage,
						crit: e.crit,
						damage: e.power,
						time: e.time,
						bind: e.bind,
						bindEff: e.bindEff,
						distract: e.distract,
						desireMult: e.desireMult,
						distractEff: e.distractEff,
						bindType: e.bindType,
						addBind: e.addBind,
					}, false, e.power < 0.5, undefined, undefined, KinkyDungeonPlayerEntity, undefined, undefined, data.vulnConsumed);
					if (e.sfx) {
						KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg");
					}
				}
			}
		},
		"ElementalEffectStamCost": (e, _weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm) {
				if (data.enemy && (!e.chance || KDRandom() < e.chance) && data.enemy.hp > 0 && !KDHelpless(data.enemy) && KinkyDungeonHasStamina(e.cost)) {
					KinkyDungeonDamageEnemy(data.enemy, {
						type: e.damage,
						crit: e.crit,
						damage: e.power,
						time: e.time,
						bind: e.bind,
						bindEff: e.bindEff,
						distract: e.distract,
						desireMult: e.desireMult,
						distractEff: e.distractEff,
						bindType: e.bindType,
						addBind: e.addBind,
					}, false, e.power < 0.5, undefined, undefined, KinkyDungeonPlayerEntity, undefined, undefined, data.vulnConsumed);
					KDChangeStamina(_weapon.name, "weapon", "attack", -e.cost);
					if (e.sfx) {
						KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg");
					}
				}
			}
		},
		"MagicRope": (e, _weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm) {
				if (data.enemy && (!e.chance || KDRandom() < e.chance) && data.enemy.hp >= 0.52) {
					if (!KinkyDungeonHasMana(e.cost)) {
						let restrained = KDPlayerEffectRestrain(undefined, 2, ["ropeMagicWeak"], "Player", true, false, false, false, false);
						if (restrained.length > 0) {
							KinkyDungeonSendTextMessage(8, TextGet("KDMagicRopeBackfire"), "#92e8c0", 2);
						}
					}
					KDChangeMana(_weapon.name, "weapon", "attack", -e.cost);
					KinkyDungeonDamageEnemy(data.enemy, {
						type: e.damage,
						crit: e.crit,
						damage: e.power,
						time: e.time,
						bind: e.bind,
						bindEff: e.bindEff,
						distract: e.distract,
						desireMult: e.desireMult,
						distractEff: e.distractEff,
						bindType: e.bindType,
						addBind: e.addBind,
					}, false, e.power < 0.5, undefined, undefined, KinkyDungeonPlayerEntity, undefined, undefined, data.vulnConsumed);
				}
			}
		},
		"StormBreakerDamage": (e, _weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm) {
				let enemies = KDNearbyEnemies(data.enemy.x, data.enemy.y, e.aoe);
				for (let en of enemies) {
					if (en && KDHostile(en) && (!e.chance || KDRandom() < e.chance) && en.hp > 0 && !KDHelpless(en) && KinkyDungeonPlayerBuffs.StormCharge) {
						let mult = 0.2 * Math.min(5, KinkyDungeonPlayerBuffs.StormCharge.duration);
						let damage = e.power * mult;
						KinkyDungeonDamageEnemy(en, {
							type: e.damage,
							crit: e.crit,
							damage: damage,
							time: e.time,
							bind: e.bind,
							bindEff: e.bindEff,
							distract: e.distract,
							desireMult: e.desireMult,
							distractEff: e.distractEff,
							bindType: e.bindType,
							addBind: e.addBind,
						}, false, false, undefined, undefined, KinkyDungeonPlayerEntity, undefined, undefined, en == data.enemy && data.vulnConsumed);
						KDCreateEffectTile(en.x, en.y, {
							name: "Sparks",
							duration: 2,
						}, 2);
					}
				}
				if (e.sfx) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/" + e.sfx + ".ogg", undefined, e.vol);
			}
		},
		"ApplyBuff": (e, _weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm) {
				if (data.enemy && (!e.chance || KDRandom() < e.chance)) {
					if (!data.enemy.buffs) data.enemy.buffs = {};
					KDApplyBuffToEntity(data.enemy, e.buff);
				}
			}
		},
		"Cleave": (e, _weapon, data) => {
			if (data.enemy && !data.disarm) {
				let nearby = KDNearbyEnemies(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, 1.5);
				for (let enemy of nearby) {
					if (enemy != data.enemy && KDHostile(enemy) && !KDHelpless(data.enemy)) {
						if (KinkyDungeonEvasion(enemy)) {
							KinkyDungeonDamageEnemy(enemy, {
								type: e.damage,
								crit: e.crit,
								damage: e.power,
								time: e.time,
								bind: e.bind,
								bindEff: e.bindEff,
								distract: e.distract,
								desireMult: e.desireMult,
								distractEff: e.distractEff,
								bindType: e.bindType,
								addBind: e.addBind,
							}, false, true, undefined, undefined, KinkyDungeonPlayerEntity);
						}
					}
				}
			}
		},
		"MagicFlail": (e, _weapon, data) => {
			if (data.enemy && !data.disarm) {
				let nearby = KDNearbyEnemies(data.enemy.x, data.enemy.y, 1.5);
				for (let enemy of nearby) {
					if (KDHostile(enemy) && !KDHelpless(enemy)) {
						KinkyDungeonDamageEnemy(enemy, {
							type: e.damage,
							crit: e.crit,
							damage: e.power,
							time: e.time,
							bind: e.bind,
							bindEff: e.bindEff,
							distract: e.distract,
							desireMult: e.desireMult,
							distractEff: e.distractEff,
							bindType: e.bindType,
							addBind: e.addBind,
						}, false, enemy != data.enemy, undefined, undefined, KinkyDungeonPlayerEntity);
					}
				}
			}
		},
		"CastSpell": (e, _weapon, data) => {
			if (data.enemy && !data.disarm && !KDHelpless(data.enemy)) {
				let spell = KinkyDungeonFindSpell(e.spell, true);
				KinkyDungeonCastSpell(data.enemy.x, data.enemy.y, spell, undefined, 
					{ x: data.enemy.x, y: data.enemy.y }, undefined);
				if (e.energyCost) KDChangeCharge(_weapon.name, "weapon", "attack", - e.energyCost);
			}
		},
		"Pierce": (e, _weapon, data) => {
			if (data.enemy && !data.disarm) {
				let dist = e.dist ? e.dist : 1;
				// Does not apply to ranged attacks
				if (KDistEuclidean(data.enemy.x - KinkyDungeonPlayerEntity.x, data.enemy.y - KinkyDungeonPlayerEntity.y) > 1.5) return;
				for (let i = 1; i <= dist; i++) {
					let xx = data.enemy.x + i * (data.enemy.x - KinkyDungeonPlayerEntity.x);
					let yy = data.enemy.y + i * (data.enemy.y - KinkyDungeonPlayerEntity.y);
					for (let enemy of KDMapData.Entities) {
						if (enemy != data.enemy && KDHostile(enemy) && !KDHelpless(data.enemy)) {
							if (KinkyDungeonEvasion(enemy) && enemy.x == xx && enemy.y == yy) {
								KinkyDungeonDamageEnemy(enemy, {
									type: e.damage,
									damage: e.power
								}, false, true, undefined, undefined, KinkyDungeonPlayerEntity);
							}
						}
					}
				}
			}
		},
		"DamageToTag": (e, _weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm && !KDHelpless(data.enemy)) {
				if (data.enemy && data.enemy.Enemy.tags[e.requiredTag] && (!e.chance || KDRandom() < e.chance) && data.enemy.hp > 0) {
					KinkyDungeonDamageEnemy(data.enemy, {
						type: e.damage,
						damage: e.power,
						time: e.time,
						bind: e.bind,
						distract: e.distract,
						bindType: e.bindType,
						addBind: e.addBind,
					}, false, false, undefined, undefined, KinkyDungeonPlayerEntity, undefined, undefined, data.vulnConsumed);
				}
			}
		},
		"DamageToSummons": (e, _weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm && !KDHelpless(data.enemy)) {
				if (data.enemy && data.enemy.lifetime > 0 && data.enemy.lifetime < 9999 && (!e.chance || KDRandom() < e.chance) && data.enemy.hp > 0) {
					KinkyDungeonDamageEnemy(data.enemy, {
						type: e.damage,
						damage: e.power,
						time: e.time,
						bind: e.bind,
						distract: e.distract,
						bindType: e.bindType,
						addBind: e.addBind,
					}, false, true, undefined, undefined, KinkyDungeonPlayerEntity, undefined, undefined, data.vulnConsumed);
				}
			}
		},
		"ElementalOnVulnerable": (e, _weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm && !KDHelpless(data.enemy) && !data.enemy.Enemy.tags.nonvulnerable) {
				if (data.enemy && (!e.requiredTag || data.enemy.Enemy.tags[e.requiredTag]) && (!e.chance || KDRandom() < e.chance) && data.enemy.hp > 0) {
					if (data.enemy.vulnerable > 0) {
						KinkyDungeonDamageEnemy(data.enemy, {
							type: e.damage,
							damage: e.power,
							time: e.time,
							bind: e.bind,
							distract: e.distract,
							bindType: e.bindType,
							addBind: e.addBind,
						}, false, false, undefined, undefined, KinkyDungeonPlayerEntity, undefined, undefined, data.vulnConsumed);
					}
				}
			}
		},
		"ElementalOnUnaware": (e, _weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm && !KDHelpless(data.enemy) && !data.enemy.Enemy.tags.nobrain) {
				if (data.enemy && (!e.requiredTag || data.enemy.Enemy.tags[e.requiredTag]) && (!e.chance || KDRandom() < e.chance) && data.enemy.hp > 0) {
					if (!data.enemy.aware) {
						KinkyDungeonDamageEnemy(data.enemy, {
							type: e.damage,
							damage: e.power,
							time: e.time,
							bind: e.bind,
							distract: e.distract,
							bindType: e.bindType,
							addBind: e.addBind,
						}, false, false, undefined, undefined, KinkyDungeonPlayerEntity, undefined, undefined, data.vulnConsumed);
					}
				}
			}
		},
		"ElementalDreamcatcher": (e, _weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm && !KDHelpless(data.enemy)) {
				if (data.enemy && (!e.requiredTag || data.enemy.Enemy.tags[e.requiredTag]) && (!e.chance || KDRandom() < e.chance) && data.enemy.hp > 0) {
					if (!data.enemy.aware && !data.enemy.Enemy.tags.nobrain) {
						KinkyDungeonDamageEnemy(data.enemy, {
							type: e.damage,
							damage: e.power,
							time: e.time,
							bind: e.bind,
							distract: e.distract,
							bindType: e.bindType,
							addBind: e.addBind,
						}, false, false, undefined, undefined, KinkyDungeonPlayerEntity, undefined, undefined, data.vulnConsumed);
					} else if (data.enemy.vulnerable > 0 && !data.enemy.Enemy.tags.nonvulnerable) {
						KinkyDungeonDamageEnemy(data.enemy, {
							type: e.damage,
							damage: e.power * 0.5,
							time: e.time,
							bind: e.bind,
							distract: e.distract,
							bindType: e.bindType,
							addBind: e.addBind,
						}, false, false, undefined, undefined, KinkyDungeonPlayerEntity, undefined, undefined, data.vulnConsumed);
					}
				}
			}
		},
		"ElementalUnaware": (e, _weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm && !KDHelpless(data.enemy) && !data.enemy.Enemy.tags.nobrain) {
				if (data.enemy && (!e.requiredTag || data.enemy.Enemy.tags[e.requiredTag]) && (!e.chance || KDRandom() < e.chance) && data.enemy.hp > 0) {
					if (!data.enemy.aware) {
						KinkyDungeonDamageEnemy(data.enemy, {
							type: e.damage,
							damage: e.power,
							time: e.time,
							bind: e.bind,
							distract: e.distract,
							bindType: e.bindType,
							addBind: e.addBind,
						}, false, false, undefined, undefined, KinkyDungeonPlayerEntity, undefined, undefined, data.vulnConsumed);
					}
				}
			}
		},
		"ElementalVulnerable": (e, _weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm && !KDHelpless(data.enemy) && !data.enemy.Enemy.tags.nonvulnerable) {
				if (data.enemy && (!e.requiredTag || data.enemy.Enemy.tags[e.requiredTag]) && (!e.chance || KDRandom() < e.chance) && data.enemy.hp > 0) {
					if (data.enemy.vulnerable > 0) {
						KinkyDungeonDamageEnemy(data.enemy, {
							type: e.damage,
							damage: e.power,
							time: e.time,
							bind: e.bind,
							distract: e.distract,
							bindType: e.bindType,
							addBind: e.addBind,
						}, false, false, undefined, undefined, KinkyDungeonPlayerEntity, undefined, undefined, data.vulnConsumed);
					}
				}
			}
		},
		"Dreamcatcher": (e, _weapon, data) => {
			if (data.enemy && !data.miss && !data.disarm) {
				if (data.enemy && (!e.requiredTag || data.enemy.Enemy.tags[e.requiredTag]) && (!e.chance || KDRandom() < e.chance) && data.enemy.hp > 0) {
					if (!data.enemy.aware && !data.enemy.Enemy.tags.Temporary) {
						let point = KinkyDungeonGetNearbyPoint(data.enemy.x, data.enemy.y, true, undefined, true);
						if (point) {
							let Enemy = KinkyDungeonGetEnemyByName("ShadowWarrior");
							KDAddNewEntity({
								summoned: true,
								rage: Enemy.summonRage ? 9999 : undefined,
								Enemy: Enemy,
								id: KinkyDungeonGetEnemyID(),
								x: point.x,
								y: point.y,
								hp: (Enemy.startinghp) ? Enemy.startinghp : Enemy.maxhp,
								movePoints: 0,
								attackPoints: 0,
								lifetime: e.time,
								maxlifetime: e.time,
							});
							if (e.energyCost) KDChangeCharge(_weapon.name, "weapon", "attack", - e.energyCost);
						}
					}
				}
			}
		},
		"Knockback": (e, _weapon, data) => {
			if (e.dist && data.enemy && data.targetX && data.targetY && !data.miss && !data.disarm && !KDHelpless(data.enemy)) {
				if (data.enemy.Enemy
					&& !data.enemy.Enemy.tags.noknockback
					&& !KDIsImmobile(data.enemy)) {

					let dist = e.dist;
					if (data.enemy.Enemy.tags.unflinching || data.enemy.Enemy.tags.stunresist) {
						dist -= 1;
					}
					if (data.enemy.Enemy.tags.unstoppable) {
						dist -= 1;
					}

					for (let i = 0; i < dist; i++) {
						let newX = Math.round(data.enemy.x + (data.enemy.x - KinkyDungeonPlayerEntity.x)
							/ KDistEuclidean(data.enemy.y - KinkyDungeonPlayerEntity.y, data.enemy.x - KinkyDungeonPlayerEntity.x)
						);
						let newY = Math.round(data.enemy.y + (data.enemy.y - KinkyDungeonPlayerEntity.y)
							/ KDistEuclidean(data.enemy.y - KinkyDungeonPlayerEntity.y, data.enemy.x - KinkyDungeonPlayerEntity.x)
							);
						if (KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(newX, newY))
							&& KinkyDungeonNoEnemy(newX, newY, true)) {
							KDMoveEntity(data.enemy, newX, newY, false);
							KinkyDungeonSetEnemyFlag(data.enemy, "takeFF", 1);
							KinkyDungeonRemoveBuffsWithTag(data.enemy, ["displaceend"]);
						}
					}
				}
			}
		},
	},
	"beforeDamageEnemy": {
		"MultiplyTime": (e, _weapon, data) => {
			if (data.time > 0 && (!e.damage || e.damage == data.type)) {
				if (!e.chance || KDRandom() < e.chance) {
					data.time = Math.ceil(data.time * e.power);
					if (e.energyCost) KDChangeCharge(_weapon.name, "weapon", "enemyDmg", - e.energyCost);
				
					return true;
				}
			}
			return false;
		},
		"MultiplyDamageFrozen": (e, _weapon, data) => {
			if (data.enemy && data.enemy.freeze > 0 && data.dmg > 0 && (!e.damage || e.damage == data.type)) {
				if (!e.chance || KDRandom() < e.chance) {
					data.dmg = Math.ceil(data.dmg * e.power);
					if (e.energyCost) KDChangeCharge(_weapon.name, "weapon", "enemyDmg", - e.energyCost);
				
					return true;
				}
			}
			return false;
		},
		"EchoDamage": (e, _weapon, data) => {
			if (data.enemy && (!data.flags || !data.flags.includes("EchoDamage")) && data.dmg > 0 && (!e.damage || e.damage == data.type)) {
				if (!e.chance || KDRandom() < e.chance) {
					let trigger = false;
					for (let enemy of KDNearbyEnemies(data.enemy.x, data.enemy.y, e.aoe)) {
						if ((enemy.rage || (KDAllied(enemy) && KDAllied(data.enemy)) || (KDHostile(enemy) && KDHostile(data.enemy))) && enemy != data.enemy && !KDHelpless(enemy) && enemy.hp > 0 && KDistEuclidean(enemy.x - data.enemy.x, enemy.y - data.enemy.y) <= e.aoe) {
							KinkyDungeonDamageEnemy(enemy, {
								type: e.damage,
								damage: e.power,
								time: e.time,
								flags: ["EchoDamage"]
							}, false, true, undefined, undefined, KinkyDungeonPlayerEntity);
							trigger = true;
						}
					}
					if (trigger) {
						if (e.energyCost) KDChangeCharge(_weapon.name, "weapon", "enemyDmg", - e.energyCost);
						return true;
					}
				}
			}
			return false;
		},
	},
	"capture": {
		"Dollmaker": (e, _weapon, data) => {
			if (data.attacker && data.attacker.player && data.enemy && !KDAllied(data.enemy)) {
				if (!e.chance || KDRandom() < e.chance) {
					let Enemy = KinkyDungeonGetEnemyByName("AllyDoll");
					let doll: entity = {
						summoned: true,
						rage: Enemy.summonRage ? 9999 : undefined,
						Enemy: Enemy,
						id: KinkyDungeonGetEnemyID(),
						x: data.enemy.x,
						y: data.enemy.y,
						hp: (Enemy.startinghp) ? Enemy.startinghp : Enemy.maxhp,
						movePoints: 0,
						attackPoints: 0
					};
					let dollCount = KDMapData.Entities.filter((entity) => {
						return entity.Enemy.name == "AllyDoll" && KDAllied(entity);
					}).length;
					if (dollCount > e.power) {
						doll.faction = "Enemy";
						doll.boundLevel = doll.hp * 11;
						KinkyDungeonSendTextMessage(8, TextGet("KDDollmakerTooManyDolls"), KDBaseLightGreen, 2);
					}
					let entity = KDAddNewEntity(doll);
					if (entity) {
						if (e.energyCost) KDChangeCharge(_weapon.name, "weapon", "enemyDmg", - e.energyCost);
						return entity;
					}
					
				}
			}
		},
	},
	"afterDamageEnemy": {

	},
};

/**
 * @param Event
 * @param e
 * @param weapon
 * @param data
 */
function KinkyDungeonHandleWeaponEvent(Event: string, e: KinkyDungeonEvent, weapon: weapon, data: any) {
	if (Event === e.trigger && KDEventMapWeapon[e.dynamic ? "dynamic" : Event] && KDEventMapWeapon[e.dynamic ? "dynamic" : Event][e.type]) {
		if (KDCheckCondition(e, data))
			KDEventMapWeapon[e.dynamic ? "dynamic" : Event][e.type](e, weapon, data);
	}
}


let KDEventMapBullet: Record<string, Record<string, (e: KinkyDungeonEvent, b: KDBullet, data: any) => void>> = {
	"countRune": {
		"rune": (_e, b, data: KDRuneCountData) => {
			if (!b.bullet.source || !KinkyDungeonFindID(b.bullet.source)) {
				data.runes += 1;
				data.runeList.push(b);
			}
		}
	},
	"beforeBulletHit": {
		"DropKnife": (_e, b, _data) => {
			let point = { x: b.x, y: b.y };
			if (!KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(point.x, point.y))) {
				if (b.vx || b.vy) {
					let speed = KDistEuclidean(b.vx, b.vy);
					if (KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(Math.round(b.x - b.vx / speed), Math.round(b.y - b.vy / speed)))) {
						point = { x: Math.round(b.x - b.vx / speed), y: Math.round(b.y - b.vy / speed) };
					}
					else if (KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(Math.floor(b.x - b.vx / speed), Math.floor(b.y - b.vy / speed)))) {
						point = { x: Math.floor(b.x - b.vx / speed), y: Math.floor(b.y - b.vy / speed) };
					}
					else {
						point = { x: Math.ceil(b.x - b.vx / speed), y: Math.ceil(b.y - b.vy / speed) };
					}
				}
			}
			KinkyDungeonDropItem({ name: "Knife" }, point, KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(point.x, point.y)), true, true);
		},
	},
	"bulletDestroy": {
		"MagicMissileChannel": (e, b, data) => {
			// If we manage to do the whole thing
			if (data.outOfTime && b.bullet?.source) {
				let enemy = KinkyDungeonFindID(b.bullet.source);
				if (enemy && KinkyDungeonCanCastSpells(enemy)) {
					// Spawn many magic missiles!

					let nearby = (e.always || enemy.aware || enemy.vp > 0.5) ?
						KDNearbyEnemies(enemy.x, enemy.y, 8, enemy) : [];

					let player = KDHostile(enemy, KDPlayer()) ? KDPlayer() : null;
					let playerdist = player ? KDistChebyshev(enemy.x - player.x, enemy.y - player.y) : 10;
					if (nearby.length > 0) {
						nearby = nearby.filter((en) => {
							return KDistChebyshev(enemy.x - en.x, enemy.y - en.y) < playerdist;
						});
						if (nearby.length > 0) {
							player = nearby[Math.floor(KDRandom() * nearby.length)];
						}
					}

					if (!player) return;
					let origin = enemy;
					let spell = KinkyDungeonFindSpell(e.spell, true);
					for (let i = 0; i < (e.count || 1); i++) {
						let bb = KinkyDungeonLaunchBullet(origin.x, origin.y,
							player.x, player.y,
							0.5, {
								noSprite: spell.noSprite, faction: KDGetFaction(enemy), name: spell.name, block: spell.block, volatile: spell.volatile, blockType: spell.blockType,
							volatilehit: spell.volatilehit,
							width: spell.size, height: spell.size, summon: spell.summon,
							targetX: player.x, targetY: player.y, cast: spell.spellcast ? Object.assign({}, spell.spellcast) : undefined,
							source: enemy.id, dot: spell.dot,
							bulletColor: spell.bulletColor, bulletLight: spell.bulletLight,
							bulletSpin: spell.bulletSpin,
							effectTile: spell.effectTile, effectTileDurationMod: spell.effectTileDurationMod,
							effectTileTrail: spell.effectTileTrail, effectTileDurationModTrail: spell.effectTileDurationModTrail, effectTileTrailAoE: spell.effectTileTrailAoE,
							passthrough: spell.noTerrainHit, noEnemyCollision: spell.noEnemyCollision, alwaysCollideTags: spell.alwaysCollideTags, nonVolatile: spell.nonVolatile, noDoubleHit: spell.noDoubleHit,
							pierceEnemies: spell.pierceEnemies, piercing: spell.piercing, events: spell.events,
							lifetime: (spell.bulletLifetime ? spell.bulletLifetime : 1000), origin: { x: origin.x, y: origin.y }, range: KDGetSpellRange(spell), hit: spell.onhit,
							damage: {
								evadeable: spell.evadeable, noblock: spell.noblock,
								ignoreshield: spell?.ignoreshield,
								shield_crit: spell?.shield_crit, // Crit thru shield
								shield_stun: spell?.shield_stun, // stun thru shield
								shield_freeze: spell?.shield_freeze, // freeze thru shield
								shield_bind: spell?.shield_bind, // bind thru shield
								shield_snare: spell?.shield_snare, // snare thru shield
								shield_slow: spell?.shield_slow, // slow thru shield
								shield_distract: spell?.shield_distract, // Distract thru shield
								shield_vuln: spell?.shield_vuln, // Vuln thru shield

								damage: spell.power, type: spell.damage, distract: spell.distract, distractEff: spell.distractEff, desireMult: spell.desireMult, bindEff: spell.bindEff,
								bind: spell.bind, bindType: spell.bindType, boundBonus: spell.boundBonus, time: spell.time, flags: spell.damageFlags
							}, spell: spell
						}, false, enemy.x, enemy.y);
						bb.visual_x = origin.x;
						bb.visual_y = origin.y;
						bb.xx += (-1 + KDRandom() * 2);
						bb.yy += (-1 + KDRandom() * 2);
						bb.x = Math.round(bb.xx);
						bb.y = Math.round(bb.yy);

						let dx = bb.xx - enemy.x;
						let dy = bb.yy - enemy.y;
						bb.vx = dx * 0.8;
						bb.vy = dy * 0.8;

					}


					KinkyDungeonSetEnemyFlag(enemy, "MagicMissileChannelFinished", e.time);
				}
			}
		},
		"IceBreathChannel": (e, b, data) => {
			// If we manage to do the whole thing
			if (data.outOfTime && b.bullet?.source) {
				let enemy = KinkyDungeonFindID(b.bullet.source);
				if (enemy && KinkyDungeonCanCastSpells(enemy)) {
					// Spawn many magic missiles!
					KinkyDungeonSetEnemyFlag(enemy, "dragonChannel", e.time);
					KinkyDungeonSetEnemyFlag(enemy, "dragonChannelCD", e.time + 5);
				}
			}
		},
		"KineticLance": (_e, b, _data) => {
			if (!KinkyDungeonPlayerWeapon) return;
			let point = { x: b.x, y: b.y };
			if (!KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(point.x, point.y))) {
				if (b.vx || b.vy) {
					let speed = KDistEuclidean(b.vx, b.vy);
					if (KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(Math.round(b.x - b.vx / speed), Math.round(b.y - b.vy / speed)))) {
						point = { x: Math.round(b.x - b.vx / speed), y: Math.round(b.y - b.vy / speed) };
					}
					else if (KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(Math.floor(b.x - b.vx / speed), Math.floor(b.y - b.vy / speed)))) {
						point = { x: Math.floor(b.x - b.vx / speed), y: Math.floor(b.y - b.vy / speed) };
					}
					else {
						point = { x: Math.ceil(b.x - b.vx / speed), y: Math.ceil(b.y - b.vy / speed) };
					}
				}
			}
			KinkyDungeonDropItem({ name: KinkyDungeonPlayerWeapon }, point, KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(point.x, point.y)), true, true);


			//We dont drop the item if we are earth magic and it was a rock
			//Yay hidden synergies
			if (KinkyDungeonPlayerWeapon != "Rock" || !KDHasSpell("ApprenticeEarth")) {
				let oldweapon = KinkyDungeonPlayerWeapon;
				if (!KDGameData.PreviousWeapon || typeof KDGameData.PreviousWeapon === 'string') KDGameData.PreviousWeapon = [];
				while (KDGameData.PreviousWeapon.length < KDMaxPreviousWeapon) {
					KDGameData.PreviousWeapon.push("Unarmed");
				}
				if (!KDGameData.PreviousWeaponLock || !KDGameData.PreviousWeaponLock[KDWeaponSwitchPref])
					KDGameData.PreviousWeapon[KDWeaponSwitchPref] = oldweapon;
				KinkyDungeonInventoryRemove(KinkyDungeonInventoryGet(KinkyDungeonPlayerWeapon));
				KDSetWeapon("Unarmed");
				KinkyDungeonGetPlayerWeaponDamage();
			}

		},
	},
	"bulletHitEnemy": {
		"KineticLance": (e, b, data) => {
			if (b && data.enemy && !KDHelpless(data.enemy) && data.enemy.hp > 0 && KinkyDungeonPlayerDamage && !KDEnemyHasFlag(data.enemy, "KineticLanceHit")) {
				KinkyDungeonSetEnemyFlag(data.enemy, "KineticLanceHit", 1);
				let mod = (KinkyDungeonFlags.get("KineticMastery") ? 1.5 : 0) + KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "KinesisBase");
				let scaling = e.mult * (KinkyDungeonMultiplicativeStat(-KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "KinesisScale")));

				let attData: damageInfo = {
					name: KinkyDungeonPlayerDamage.name,
					nodisarm: true,

					nocrit: KinkyDungeonPlayerDamage.nocrit,
					noblock: KinkyDungeonPlayerDamage.noblock,
					nokill: KinkyDungeonPlayerDamage.nokill,
					evadeable: false,


					addBind: KinkyDungeonPlayerDamage.addBind,
					bindcrit: KinkyDungeonPlayerDamage.bindcrit,
					crit: KinkyDungeonPlayerDamage.crit,
					sfx: KinkyDungeonPlayerDamage.sfx,
					time: KinkyDungeonPlayerDamage.time,

					damage: e.power + mod + KinkyDungeonPlayerDamage.damage * scaling,
					type: KinkyDungeonPlayerDamage.type,
					distract: KinkyDungeonPlayerDamage.distract,
					distractEff: KinkyDungeonPlayerDamage.distractEff,
					desireMult: KinkyDungeonPlayerDamage.desireMult,
					bind: KinkyDungeonPlayerDamage.bind,
					bindType: KinkyDungeonPlayerDamage.bindType,
					bindEff: KinkyDungeonPlayerDamage.bindEff,
					ignoreshield: KinkyDungeonPlayerDamage.ignoreshield,
					shield_crit: KinkyDungeonPlayerDamage.shield_crit, // Crit thru shield
					shield_stun: KinkyDungeonPlayerDamage.shield_stun, // stun thru shield
					shield_freeze: KinkyDungeonPlayerDamage.shield_freeze, // freeze thru shield
					shield_bind: KinkyDungeonPlayerDamage.shield_bind, // bind thru shield
					shield_snare: KinkyDungeonPlayerDamage.shield_snare, // snare thru shield
					shield_slow: KinkyDungeonPlayerDamage.shield_slow, // slow thru shield
					shield_distract: KinkyDungeonPlayerDamage.shield_distract, // Distract thru shield
					shield_vuln: KinkyDungeonPlayerDamage.shield_vuln, // Vuln thru shield
					boundBonus: KinkyDungeonPlayerDamage.boundBonus,
					novulnerable: KinkyDungeonPlayerDamage.novulnerable,
					tease: KinkyDungeonPlayerDamage.tease,
					armormult: KinkyDungeonPlayerDamage.armormult
				}

				if (KinkyDungeonPlayerDamage.stam50mult && KinkyDungeonStatMana / KinkyDungeonStatManaMax >= 0.50) {
					attData.damage *= KinkyDungeonPlayerDamage.stam50mult;
				}
				let dd = {
					target: data.enemy,
					attackCost: 0.0, // Important
					attackCostOrig: 0.0,
					skipTurn: false,
					spellAttack: true,
					attackData: attData
				};
				KinkyDungeonSendEvent("beforePlayerLaunchAttack", dd);

				KinkyDungeonAttackEnemy(data.enemy, dd.attackData, Math.max(2.0, 2 * KinkyDungeonGetEvasion(undefined, false, true, true)),
					undefined, KinkyDungeonPlayerDamage);
			}
		},

		"Sagitta": (e, b, data) => {
			if (b && data.enemy && !KDHelpless(data.enemy) && data.enemy.hp > 0 && KinkyDungeonPlayerDamage) {
				let scaling = e.mult * (KinkyDungeonMultiplicativeStat(-KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "KinesisScale")));
				let mod = (KinkyDungeonFlags.get("KineticMastery") ? 1.5 : 0) + KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "KinesisBase");

				let attData: damageInfo = {
					name: KinkyDungeonPlayerDamage.name,
					nodisarm: true,

					nocrit: KinkyDungeonPlayerDamage.nocrit,
					noblock: KinkyDungeonPlayerDamage.noblock,
					nokill: KinkyDungeonPlayerDamage.nokill,
					evadeable: false,

					addBind: KinkyDungeonPlayerDamage.addBind,
					bindcrit: KinkyDungeonPlayerDamage.bindcrit,
					crit: KinkyDungeonPlayerDamage.crit,
					sfx: KinkyDungeonPlayerDamage.sfx,
					time: KinkyDungeonPlayerDamage.time,

					damage: e.power + mod + KinkyDungeonPlayerDamage.damage * scaling,
					type: KinkyDungeonPlayerDamage.type,
					distract: KinkyDungeonPlayerDamage.distract,
					distractEff: KinkyDungeonPlayerDamage.distractEff,
					desireMult: KinkyDungeonPlayerDamage.desireMult,
					bind: KinkyDungeonPlayerDamage.bind,
					bindType: KinkyDungeonPlayerDamage.bindType,
					bindEff: KinkyDungeonPlayerDamage.bindEff,
					ignoreshield: KinkyDungeonPlayerDamage.ignoreshield,
					shield_crit: KinkyDungeonPlayerDamage.shield_crit, // Crit thru shield
					shield_stun: KinkyDungeonPlayerDamage.shield_stun, // stun thru shield
					shield_freeze: KinkyDungeonPlayerDamage.shield_freeze, // freeze thru shield
					shield_bind: KinkyDungeonPlayerDamage.shield_bind, // bind thru shield
					shield_snare: KinkyDungeonPlayerDamage.shield_snare, // snare thru shield
					shield_slow: KinkyDungeonPlayerDamage.shield_slow, // slow thru shield
					shield_distract: KinkyDungeonPlayerDamage.shield_distract, // Distract thru shield
					shield_vuln: KinkyDungeonPlayerDamage.shield_vuln, // Vuln thru shield
					boundBonus: KinkyDungeonPlayerDamage.boundBonus,
					novulnerable: KinkyDungeonPlayerDamage.novulnerable,
					tease: KinkyDungeonPlayerDamage.tease,
					armormult: KinkyDungeonPlayerDamage.armormult
				};

				if (KinkyDungeonPlayerDamage.stam50mult && KinkyDungeonStatMana / KinkyDungeonStatManaMax >= 0.50) {
					attData.damage *= KinkyDungeonPlayerDamage.stam50mult;
				}
				let dd = {
					target: data.enemy,
					attackCost: 0.0, // Important
					attackCostOrig: 0.0,
					skipTurn: false,
					spellAttack: true,
					attackData: attData
				};
				KinkyDungeonSendEvent("beforePlayerLaunchAttack", dd);

				KinkyDungeonAttackEnemy(data.enemy, dd.attackData, Math.max(0.8, 0.8 * KinkyDungeonGetEvasion(undefined, false, true, true)), b,
					KinkyDungeonPlayerDamage);
			}
		},
		"Arrow": (e, b, data) => {
			if (b && data.enemy && !KDHelpless(data.enemy) && data.enemy.hp > 0 && b.bullet?.damage) {
				let scaling = (e.mult || 1) * (KinkyDungeonMultiplicativeStat(-KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "ArrowDamage")));
				let dd = {
					target: data.enemy,
					attackCost: 0.0, // Important
					attackCostOrig: 0.0,
					skipTurn: false,
					spellAttack: true,
					attackData: Object.assign({}, b.bullet.damage),
				};
				dd.attackData.damage *= scaling;
				dd.attackData.nodisarm = true;
				KinkyDungeonSendEvent("beforePlayerLaunchAttack", dd);

				KinkyDungeonAttackEnemy(data.enemy, dd.attackData, Math.max(1, KinkyDungeonGetEvasion(undefined, false, true, false)), b);
			}
		},
		"Blaster": (e, b, data) => {
			if (b && data.enemy && !KDHelpless(data.enemy) && data.enemy.hp > 0 && b.bullet?.damage) {
				let scaling = (e.mult || 1) * (KinkyDungeonMultiplicativeStat(-KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "BlasterDamage")));
				let dd = {
					target: data.enemy,
					attackCost: 0.0, // Important
					attackCostOrig: 0.0,
					skipTurn: false,
					spellAttack: true,
					attackData: Object.assign({}, b.bullet.damage),
				};
				dd.attackData.damage *= scaling;
				dd.attackData.nodisarm = true;
				KinkyDungeonSendEvent("beforePlayerLaunchAttack", dd);

				KinkyDungeonAttackEnemy(data.enemy, dd.attackData, Math.max(1, KinkyDungeonGetEvasion(undefined, false, true, false)), b);
			}
		},
		"RubberBullet": (e, b, data) => {
			if (b && data.enemy && !KDHelpless(data.enemy) && data.enemy.hp > 0 && b.bullet?.damage) {
				let scaling = (e.mult || 1) * (KinkyDungeonMultiplicativeStat(-KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "GunDamage")));
				let dd = {
					target: data.enemy,
					attackCost: 0.0, // Important
					attackCostOrig: 0.0,
					skipTurn: false,
					spellAttack: true,
					attackData: Object.assign({}, b.bullet.damage),
				};
				dd.attackData.damage *= scaling;
				dd.attackData.nodisarm = true;
				KinkyDungeonSendEvent("beforePlayerLaunchAttack", dd);

				KinkyDungeonAttackEnemy(data.enemy, dd.attackData, Math.max(1, KinkyDungeonGetEvasion(undefined, false, true, false)), b);
			}
		},
		"ShadowSlash": (_e, b, data) => {
			if (b && !b.shadowBuff && data.enemy && KinkyDungeonBrightnessGet(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y) < KDShadowThreshold) {
				b.shadowBuff = true;
				if (b.bullet?.damage?.damage) b.bullet.damage.damage *= 1.5;
			}
		},
		"BreakArmor": (e, b, data) => {
			if (b && data.enemy) {
				KDApplyBuffToEntity(data.enemy, {
					id: "ExplosiveBreak",
					type: "ArmorBreak",
					duration: e.duration || 80,
					power: -e.power,
					player: true,
					enemies: true,
					tags: ["debuff", "armor"],
				});
			}
		},

		"Knockback": (e, b, data) => {
			if (b && data.enemy && !data.enemy.Enemy.tags.noknockback && !KDIsImmobile(data.enemy)) {
				let pushPower = KDPushModifier(e.power, data.enemy, false);

				if (pushPower > 0) {
					let dist = e.dist;
					if (pushPower > dist) dist *= 2;
					for (let i = 0; i < dist; i++) {
						let newX = data.enemy.x + Math.round(1 * Math.sign(b.vx));
						let newY = data.enemy.y + Math.round(1 * Math.sign(b.vy));
						if (KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(newX, newY))
							&& KinkyDungeonNoEnemy(newX, newY, true)) {
							KDMoveEntity(data.enemy, newX, newY, false);
							KinkyDungeonSetEnemyFlag(data.enemy, "takeFF", 1);
							KinkyDungeonRemoveBuffsWithTag(data.enemy, ["displaceend"]);
						}
					}

				}
			}
		},
		"GreaterRage": (_e, b, data) => {
			if (b && data.enemy && !(data.enemy.Enemy.tags.soulimmune)) {
				let time = 300;
				if (data.enemy.Enemy.tags.soulresist) time *= 0.5;
				else if (data.enemy.Enemy.tags.soulweakness) time *= 2;
				else if (data.enemy.Enemy.tags.soulsevereweakness) time *= 4;
				if (data.enemy.Enemy.tags.boss) time *= 0.033;
				else if (data.enemy.Enemy.tags.miniboss) time *= 0.1;
				if (time > 100) time = 9999;

				if (!data.enemy.rage) data.enemy.rage = time;
				else data.enemy.rage = Math.max(data.enemy.rage, time);

				KDAddThought(data.enemy.id, "Play", 11, time);
			}
		},


		"PsychicLink": (e, b, data) => {
			if (b && data.enemy && !(data.enemy.blind > 0)
				&& !data.enemy.Enemy?.nonHumanoid
				&& data.enemy.Enemy?.bound
			) {
				let source = KDLookupID(b.source || b.bullet.source);
				if (source) {
					KDApplyBuffToEntity(data.enemy, {
						id: "PsychicLink",
						power: 0.5,
						duration: e.time || 10,
						type: "PsychicLink",
						aura: KDBaseRed, auraSprite: "PsychicLink",
						noAuraColor: true,
						events: [
							{ type: "PsychicLink", trigger: "duringDistractEnemy", mult: 0.5, source: b.source || b.bullet.source },
							{ type: "PsychicLink", trigger: "enemyOrgasm", mult: 0.5, source: b.source || b.bullet.source },
							{ type: "PsychicLink", trigger: "afterEnemyOrgasm", mult: 0.5, source: b.source || b.bullet.source },
						],
					});
					KDApplyBuffToEntity(source, {
						id: "PsychicLink",
						power: 0.5,
						duration: e.time || 10,
						type: "PsychicLink",
						aura: KDBaseRed, auraSprite: "PsychicLink",
						noAuraColor: true,
						events: [
							{ type: "PsychicLink", trigger: "duringChangeDistraction", mult: 0.5, source: data.enemy.id },
							{ type: "PsychicLink", trigger: "tryOrgasm", mult: 0.5, source: data.enemy.id },
							{ type: "PsychicLink", trigger: "orgasm", mult: 0.5, source: data.enemy.id },
						],
					});
				}

			}
		},
		"ElementalOnSlowOrBind": (e, b, data) => {
			if (b && data.enemy && (KinkyDungeonIsSlowed(data.enemy) || data.enemy.bind > 0)) {
				KinkyDungeonDamageEnemy(data.enemy, {
					type: e.damage,
					damage: e.power,
					time: e.time,
					bind: e.bind,
					distract: e.distract,
					bindType: e.bindType,
					addBind: e.addBind,
				}, true, (b.bullet.NoMsg || e.power == 0), b.bullet.spell, b, undefined, b.delay, true);
			}
		},
		"ApplyGenBuff": (e, b, data) => {
			if (b && data.enemy) {
				if (!e.prereq || KDCheckPrereq(data.enemy, e.prereq))
					KDApplyGenBuffs(data.enemy, e.buff, e.time);
			}
		},
		"PlugEnemy": (e, b, data) => {
			if (b && data.enemy) {
				if (!e.prereq || KDCheckPrereq(data.enemy, e.prereq)) {
					if (data.enemy.Enemy?.bound && (data.enemy.boundLevel > 0 || KDEntityGetBuff(data.enemy, "Chastity"))) {
						KDPlugEnemy(data.enemy);
					}
				}
			}
		},
		"LatexWall": (e, b, data) => {
			if (b && data.enemy) {
				if (!e.prereq || KDCheckPrereq(data.enemy, e.prereq)) {
					if (!KDEnemyHasFlag(data.enemy, "latexWall")) {
						KinkyDungeonDamageEnemy(data.enemy, {
							type: e.damage,
							damage: e.power,
							time: e.time,
							bind: e.bind,
							distract: e.distract,
							bindType: e.bindType,
							addBind: e.addBind,
						}, true, false, b.bullet.spell, b, undefined, b.delay, true);
						KDBlindEnemy(data.enemy, e.time);
						KinkyDungeonSetEnemyFlag(data.enemy, "latexWall", 21);
					}
				}
			}
		},
		"EncaseBound": (e, b, data) => {
			if (b && data.enemy && data.enemy.Enemy) {
				if (!e.prereq || KDCheckPrereq(data.enemy, e.prereq)) {
					if (data.enemy.Enemy.bound && (data.enemy.boundLevel >= data.enemy.maxhp || KDHelpless(data.enemy))) {
						KDApplyBuffToEntity(data.enemy, KDEncased);
					}
				}
			}
		},
		"SilenceHumanoid": (e, b, data) => {
			if (b && data.enemy && data.enemy.Enemy.bound) {
				if (!e.prereq || KDCheckPrereq(data.enemy, e.prereq))
					KDSilenceEnemy(data.enemy, e.time);
			}
		},
		"BlindHumanoid": (e, b, data) => {
			if (b && data.enemy && data.enemy.Enemy.bound) {
				if (!e.prereq || KDCheckPrereq(data.enemy, e.prereq))
					KDBlindEnemy(data.enemy, e.time);
			}
		},
		"BlindAll": (e, b, data) => {
			if (b && data.enemy) {
				if (!e.prereq || KDCheckPrereq(data.enemy, e.prereq))
					KDBlindEnemy(data.enemy, e.time);
			}
		},
		"DisarmHumanoid": (e, b, data) => {
			if (b && data.enemy && data.enemy.Enemy.bound) {
				if (!e.prereq || KDCheckPrereq(data.enemy, e.prereq))
					KDDisarmEnemy(data.enemy, e.time);
			}
		},
		"RemoveBlock": (e, b, data) => {
			if (b && data.enemy && data.enemy.blocks > 0) {
				if (!e.prereq || KDCheckPrereq(data.enemy, e.prereq)) {
					KDApplyBuffToEntity(data.enemy, {
						id: "RemoveBlock",
						power: -e.power,
						duration: e.time || 10,
						type: "MaxBlock",
						events: [
							{ type: "ExtendDisabledOrHelpless", trigger: "tick" },
						],
					});
				}
			}
		},
		"DisarmDebuff": (e, b, data) => {
			if (b && data.enemy && data.enemy.Enemy.bound) {
				if (!e.prereq || KDCheckPrereq(data.enemy, e.prereq)) {
					KDApplyBuffToEntity(data.enemy, KDRestraintDisarmLight);
				}
			}
		},
		"ElementalIfNotSilenced": (e, b, data) => {
			if (b && data.enemy) {
				if (!(data.enemy.silence > 0)) {
					KinkyDungeonDamageEnemy(data.enemy, {
						type: e.damage,
						damage: e.power,
						time: e.time,
						bind: e.bind,
						distract: e.distract,
						bindType: e.bindType,
						addBind: e.addBind,
					}, true, (b.bullet.NoMsg || e.power == 0), b.bullet.spell, b, undefined, b.delay, true);
				}
			}
		},
		"ElementalIfNotBlinded": (e, b, data) => {
			if (b && data.enemy) {
				if (!(data.enemy.blind > 0)) {
					KinkyDungeonDamageEnemy(data.enemy, {
						type: e.damage,
						damage: e.power,
						time: e.time,
						bind: e.bind,
						distract: e.distract,
						bindType: e.bindType,
						addBind: e.addBind,
					}, true, (b.bullet.NoMsg || e.power == 0), b.bullet.spell, b, undefined, b.delay, true);
				}
			}
		},
		"ElementalIfNotDisarmed": (e, b, data) => {
			if (b && data.enemy) {
				if (!(data.enemy.disarm > 0)) {
					KinkyDungeonDamageEnemy(data.enemy, {
						type: e.damage,
						damage: e.power,
						time: e.time,
						bind: e.bind,
						distract: e.distract,
						bindType: e.bindType,
						addBind: e.addBind,
					}, true, (b.bullet.NoMsg || e.power == 0), b.bullet.spell, b, undefined, b.delay, true);
				}
			}
		},
		"ElementalIfNotSnared": (e, b, data) => {
			if (b && data.enemy) {
				if (!(data.enemy.bind > 0)) {
					KinkyDungeonDamageEnemy(data.enemy, {
						type: e.damage,
						damage: e.power,
						time: e.time,
						bind: e.bind,
						distract: e.distract,
						bindType: e.bindType,
						addBind: e.addBind,
					}, true, (b.bullet.NoMsg || e.power == 0), b.bullet.spell, b, undefined, b.delay, true);
				}
			}
		},
		"ElementalIfHalfBound": (e, b, data) => {
			if (b && data.enemy) {
				if (KDBoundEffects(data.enemy) > 1) {
					KinkyDungeonDamageEnemy(data.enemy, {
						type: e.damage,
						damage: e.power,
						time: e.time,
						bind: e.bind,
						distract: e.distract,
						bindType: e.bindType,
						addBind: e.addBind,
					}, true, (b.bullet.NoMsg || e.power == 0), b.bullet.spell, b, undefined, b.delay, true);
				}
			}
		},

		"EnchantRope": (_e, b, data) => {
			if (b && data.enemy) {
				if (data.enemy.Enemy?.style && KDGetNPCRestraints(data.enemy.id)) {
					KDQuickGenNPC(data.enemy, true);
					let npcSprite = KDNPCChar.get(data.enemy.id);
					let enemyTags: Map<string, boolean> = null;
					if (npcSprite) {
						NPCTags.set(npcSprite, KinkyDungeonUpdateRestraints(npcSprite, data.enemy.id, 0));
						enemyTags = NPCTags.get(npcSprite);
						KDEntityRestraintMetadata.set(KDPlayer().id, KDUpdateRestraintMetadata(KDPlayer().id, 0));
					}

					let transmuteLevel = 0;
					if (enemyTags?.get("RopeSnake")) {
						transmuteLevel = 1;
					}
					if (_e.power > 1 && enemyTags?.get("WeakMagicRopes")) {
						transmuteLevel = 2;
					}
					if (_e.power > 2) {
						transmuteLevel = 3;
					}
					if (_e.power > 3) {
						transmuteLevel = 4;
					}

					if (transmuteLevel > 0 && KDGetNPCRestraints(data.enemy.id)) {
						if (transmuteLevel > 1) {
							for (let inv of Object.values(KDGetNPCRestraints(data.enemy.id))) {
								if (KDRestraint(inv)?.shrine?.includes("WeakMagicRopes")
									&& !inv.inventoryVariant) {
									if (transmuteLevel > 3 || KDRestraint(inv)?.Group != "ItemNeck") {
										let newRes = KDRestraint(inv).name.replace("WeakMagicRope", "StrongMagicRope");
										//if (KDCanAddRestraint(KinkyDungeonGetRestraintByName(newRes), true, "", false, inv.item))
										KDChangeNPCRestraint(inv, newRes);
									}
								}
							}
						}

						if (transmuteLevel > 0) {
							for (let inv of Object.values(KDGetNPCRestraints(data.enemy.id))) {
								if (KDRestraint(inv)?.shrine?.includes("RopeSnake")
									&& !inv.inventoryVariant) {
									if (transmuteLevel > 2 || KDRestraint(inv)?.Group != "ItemNeck") {
										let newRes = KDRestraint(inv).name.replace("RopeSnake", "WeakMagicRope");
										//if (KDCanAddRestraint(KinkyDungeonGetRestraintByName(newRes), true, "", false, inv.item))
										KDChangeNPCRestraint(inv, newRes);
									}
								}
							}
						}
					}

				}





				if (data.enemy.specialBoundLevel?.Rope) {
					KDTieUpEnemy(data.enemy, data.enemy.specialBoundLevel.Rope, "MagicRope", "arcane", true);
					data.enemy.boundLevel -= data.enemy.specialBoundLevel.Rope;
					delete data.enemy.specialBoundLevel.Rope;
				}
			}
		},

		"Elemental": (e, b, data) => {
			if (b && data.enemy) {
				KinkyDungeonDamageEnemy(data.enemy, {
					type: e.damage,
					damage: e.power,
					time: e.time,
					bind: e.bind,
					distract: e.distract,
					bindType: e.bindType,
					addBind: e.addBind,
				}, true, (b.bullet.NoMsg || e.power == 0), b.bullet.spell, b, undefined, b.delay, true);
			}
		},
		"BoundBonus": (e, b, data) => {
			if (b && data.enemy) {
				let mult = KDBoundEffects(data.enemy);
				if (mult > 0) {
					KinkyDungeonDamageEnemy(data.enemy, {
						type: e.damage,
						damage: e.power ? e.power * mult : undefined,
						time: e.time,
						bind: e.bind ? e.bind * mult : undefined,
						bindType: e.bindType,
						addBind: e.addBind,
					}, true, (b.bullet.NoMsg || e.power == 0), b.bullet.spell, b, undefined, b.delay, true);
				}
			}
		},
		"ElementalOnSlowOrBindOrDrench": (e, b, data) => {
			if (b && data.enemy && (KinkyDungeonIsSlowed(data.enemy) || data.enemy.bind > 0 || (data.enemy.buffs && data.enemy.buffs.Drenched))) {
				KinkyDungeonDamageEnemy(data.enemy, {
					type: e.damage,
					damage: e.power,
					time: e.time,
					bind: e.bind,
					distract: e.distract,
					addBind: e.addBind,
					bindType: e.bindType,
				}, true, (b.bullet.NoMsg || e.power == 0), b.bullet.spell, b, undefined, b.delay, true);
			}
		},
		"ElementalOnDrench": (e, b, data) => {
			if (b && data.enemy && (data.enemy.buffs && data.enemy.buffs.Drenched)) {
				KinkyDungeonDamageEnemy(data.enemy, {
					type: e.damage,
					damage: e.power,
					time: e.time,
					bind: e.bind,
					distract: e.distract,
					addBind: e.addBind,
					bindType: e.bindType,
				}, true, (b.bullet.NoMsg || e.power == 0), b.bullet.spell, b, undefined, b.delay, true);
			}
		},
	},

	"bulletTick": {
		"EndChance": (e, b, _data: BulletTickData) => {
			if (b.time < e.count)
				if (KDRandom() < e.chance) {
					b.time = 0;
					return true;
				}
		},
		"CreateSmoke": (e, b, _data: BulletTickData) => {
			KDCreateAoEEffectTiles(b.x, b.y, {
				name: e.kind || "Smoke",
				duration: e.time || 10,
			}, 3, e.aoe || 1.5, undefined, e.chance || 0.5);
		},
		"MagicMissileChannel": (_e, b, _data: BulletTickData) => {
			if (b.bullet?.source) {
				let enemy = KinkyDungeonFindID(b.bullet.source);
				if (enemy) {
					if (KinkyDungeonCanCastSpells(enemy)) {
						KinkyDungeonSetEnemyFlag(enemy, "nocast", 2);
						KDApplyBuffToEntity(enemy, { id: "ChannelSlow", type: "MoveSpeed", duration: 1, power: -1, tags: ["speed"] });
						b.x = enemy.x;
						b.y = enemy.y;
						b.xx = enemy.x;
						b.yy = enemy.y;
						return; // Dont cancel the bullet
					}
				}
			}
			let ind = KDMapData.Bullets.indexOf(b);
			if (ind > -1)
				KDMapData.Bullets.splice(ind, 1);
			KinkyDungeonBulletsID[b.spriteID] = null;
			KinkyDungeonUpdateSingleBulletVisual(b, true, 0);
			KinkyDungeonSendEvent("bulletDestroy", { bullet: b, target: undefined, outOfRange: false, outOfTime: false });
		},
		"FlashPortal": (e, _b, _data: BulletTickData) => {
			let player = KinkyDungeonPlayerEntity;
			if (player) {
				let enemies = KDNearbyEnemies(player.x, player.y, e.dist);
				if (enemies.length > 0) {
					for (let en of enemies) {
						if (en.hp > 0 && !KDIsImmobile(en, true)) {
							KDApplyBuffToEntity(en, {
								id: "FlashPortal",
								aura: "#92e8c0",
								type: "Marker",
								duration: 1,
								power: 1,
							});
						}
					}
				}
			}
		},
		"TransportationPortal": (e, _b, _data: BulletTickData) => {
			let player = KinkyDungeonPlayerEntity;
			if (player) {
				let enemies = KDNearbyEnemies(player.x, player.y, e.dist);
				if (enemies.length > 0) {
					for (let en of enemies) {
						if (en.hp > 0 && KDAllied(en) && !KDIsImmobile(en, true)) {
							KDApplyBuffToEntity(en, {
								id: "TransportationPortal",
								aura: "#92e8c0",
								type: "Marker",
								duration: 1,
								power: 1,
							});
						}
					}
				}
			}
		},
		"BanishPortal": (e, _b, _data: BulletTickData) => {
			let player = KinkyDungeonPlayerEntity;
			if (player) {
				let enemies = KDNearbyEnemies(player.x, player.y, e.dist);
				if (enemies.length > 0) {
					for (let en of enemies) {
						if (en.hp > 0 && (!KDAllied(en) || KinkyDungeonAggressive(en)) && !KDIsImmobile(en, true)) {
							KDApplyBuffToEntity(en, {
								id: "BanishPortal",
								aura: "#92e8c0",
								type: "Marker",
								duration: 1,
								power: 1,
							});
						}
					}
				}
			}
		},
		"ZoneOfPurity": (e, b, _data: BulletTickData) => {
			let enemies = KDNearbyEnemies(b.x, b.y, e.aoe);
			if (enemies.length > 0) {
				for (let en of enemies) {
					if (en && en.Enemy.bound && en.boundLevel > e.power) {
						KDBindEnemyWithTags(en.id,
							["magicBeltForced"], 50,
							MiniGameKinkyDungeonLevel + 10,
							true, undefined, false, false,
							undefined, undefined, 0);
					}
				}
			}
			if (KDistEuclidean(KinkyDungeonPlayerEntity.x - b.x, KinkyDungeonPlayerEntity.y - b.y) <= e.aoe) {
				let restraintAdd = KinkyDungeonGetRestraint({ tags: ["magicBeltForced"] }, MiniGameKinkyDungeonLevel + 10, KDCurrIndex());
				if (restraintAdd) {
					KinkyDungeonSendActionMessage(3, TextGet("KDZoneOfPuritySelf"), "#88AAFF", 2);
					KinkyDungeonAddRestraintIfWeaker(restraintAdd, 0, false, undefined, false, false, undefined, "Divine");
				}
			}
		},
		"ZoneOfExcitement": (e, b, _data: BulletTickData) => {
			let enemies = KDNearbyEnemies(b.x, b.y, e.aoe);
			if (enemies.length > 0) {
				for (let en of enemies) {
					if (en && en.Enemy.bound) {
						KDApplyBuffToEntity(en, KDToy);
						KDBindEnemyWithTags(en.id,
							["genericToys"], 0,
							MiniGameKinkyDungeonLevel + 10,
							true, undefined, false, false,
							undefined, undefined, 0);
					}
				}
			}
			if (KDistChebyshev(KinkyDungeonPlayerEntity.x - b.x, KinkyDungeonPlayerEntity.y - b.y) <= e.aoe) {
				let restraintAdd = KinkyDungeonGetRestraint({ tags: ["genericToys"] }, MiniGameKinkyDungeonLevel + 10, KDCurrIndex());
				if (restraintAdd) {
					KinkyDungeonSendActionMessage(3, TextGet("KDZoneOfExcitementSelf"), "#88AAFF", 2);
					KinkyDungeonAddRestraintIfWeaker(restraintAdd, 0, false, undefined, false, false, undefined, undefined);
				}
			}
		},
		"CastSpellNearbyEnemy": (e, b, data: BulletTickData) => {
			if (data.delta > 0) {
				let source = b.bullet.source ? KinkyDungeonFindID(b.bullet.source) : null;
				let born = b.born ? 0 : 1;
				let enemies = KDNearbyEnemies(b.x + b.vx * data.delta * born, b.y + b.vy * data.delta * born, e.aoe)
					.filter((enemy) => {
						return (!source || b.bullet.source == -1)
							? (KDHostile(enemy) || (b.x == enemy.x && b.y == enemy.y && !KDAllied(enemy)))
							: (KDFactionHostile(KDGetFaction(source), KDGetFaction(enemy)));
					});
				if (e.player
					&& KDistEuclidean(
						b.x + b.vx * data.delta * born - KDPlayer().x,
						b.y + b.vy * data.delta * born - KDPlayer().y) < e.aoe
					&& (!source
						|| (
							source
							&& KDFactionHostile(KDGetFaction(source), "Player")
						)
					)
				) {
					enemies.push(KinkyDungeonPlayerEntity);
				}
				if (enemies.length > 0) {
					let enemy = enemies[Math.floor(KDRandom() * enemies.length)];
					KinkyDungeonCastSpell(enemy.x, enemy.y,
						KinkyDungeonFindSpell(e.spell, true), undefined, undefined, undefined, b.bullet.faction);
				}
			}
		},
	},
	"afterBulletHit": {
		"ShadowShroudTele": (e, b, _data) => {
			let enemy = b.bullet?.source > 0 ? KinkyDungeonFindID(b.bullet.source) : null;
			if (!enemy) return;
			if (enemy.attackPoints > 0) return;
			let target = null;
			if (b.bullet.faction) {
				let minDistSQ = 1000*1000;
				let entity = null;
				let playerDistSQ = 1000*1000;
				if (KDFactionHostile(b.bullet.faction, "Player")) {
					playerDistSQ = KDistEuclideanSquared(KinkyDungeonPlayerEntity.x - b.bullet.targetX, KinkyDungeonPlayerEntity.y - b.bullet.targetY);
					if (playerDistSQ <= e.aoe*e.aoe) {
						entity = KinkyDungeonPlayerEntity;
						minDistSQ = playerDistSQ;
					}
				}

				let enemies = KDNearbyEnemies(b.bullet.targetX, b.bullet.targetY, e.aoe);
				for (let en of enemies) {
					if (!KDHelpless(en) && KDFactionHostile(b.bullet.faction, en)) {
						playerDistSQ = KDistEuclideanSquared(en.x - b.bullet.targetX, en.y - b.bullet.targetY);
						if (playerDistSQ < minDistSQ) {
							entity = en;
							minDistSQ = playerDistSQ;
						}
					}
				}
				if (entity) {
					target = entity;
				}
			}

			if (!target) return;

			let bullets = KDMapData.Bullets.filter((bb) => { return bb.bullet?.spell?.name == "ShadowShroud"; });
			let nearest = null;
			let nearestDistSQ = 100*100;
			for (let bb of bullets) {
				if (KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(bb.x, bb.y))) {
					let distSQ = KDistEuclideanSquared(b.x - bb.x, b.y - bb.y);
					let distplayerSQ = KDistEuclideanSquared(target.x - bb.x, target.y - bb.y);
					if (distSQ <= e.aoe*e.aoe && distplayerSQ < nearestDistSQ
						&& distplayerSQ < KDistEuclideanSquared(target.x - enemy.x, target.y - enemy.y))
					{
						nearestDistSQ = distplayerSQ;
						nearest = bb;
					}
				}
			}

			if (nearest) {
				let tdata = {
					x: nearest.x,
					y: nearest.y,
					cancel: false,
					entity: enemy,
					willing: true,
				};
				KinkyDungeonSendEvent("beforeTeleport", tdata);
				if (!tdata.cancel) {
					KDBreakAllLeashedTo(enemy);
					KDBreakTether(enemy);
					KDMoveEntity(enemy, nearest.x, nearest.y, true);
					KinkyDungeonRemoveBuffsWithTag(enemy, ["displaceend"]);
				}
				KinkyDungeonSendTextMessage(5, TextGet("KDDragonTeleport"), "#814fb8", 1);
				KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/Teleport.ogg", enemy);
			}

		},

		"DarkTele": (e, b, _data) => {
			let enemy = b.bullet?.source > 0 ? KinkyDungeonFindID(b.bullet.source) : null;
			if (!enemy) return;
			if (enemy.attackPoints > 0) return;
			let target = null;
			if (b.bullet.faction) {
				let minDistSQ = 1000*1000;
				let entity = null;
				let playerDistSQ = 1000*1000;
				if (KDFactionHostile(b.bullet.faction, "Player")) {
					playerDistSQ = KDistEuclideanSquared(KinkyDungeonPlayerEntity.x - b.bullet.targetX, KinkyDungeonPlayerEntity.y - b.bullet.targetY);
					if (playerDistSQ <= e.aoe*e.aoe) {
						entity = KinkyDungeonPlayerEntity;
						minDistSQ = playerDistSQ;
					}
				}

				let enemies = KDNearbyEnemies(b.bullet.targetX, b.bullet.targetY, e.aoe);
				for (let en of enemies) {
					if (!KDHelpless(en) && KDFactionHostile(b.bullet.faction, en)) {
						playerDistSQ = KDistEuclideanSquared(en.x - b.bullet.targetX, en.y - b.bullet.targetY);
						if (playerDistSQ < minDistSQ) {
							entity = en;
							minDistSQ = playerDistSQ;
						}
					}
				}
				if (entity) {
					target = entity;
				}
			}

			if (!target) return;

			let point = {
				x: b.x + (target.player ? -target.facing_x : (target.x - target.fx)),
				y: b.y + (target.player ? -target.facing_y : (target.y - target.fy)),
			};
			if (KDistChebyshev(enemy.x - point.x, enemy.y - point.y) > 1.5
				&& KinkyDungeonBrightnessGet(point.x, point.y) <= KDShadowThreshold * 2
				&& KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(point.x, point.y))
				&& !KinkyDungeonEntityAt(point.x, point.y)) {
				let tdata = {
					x: point.x,
					y: point.y,
					cancel: false,
					entity: enemy,
					willing: true,
				};
				KinkyDungeonSendEvent("beforeTeleport", tdata);
				if (!tdata.cancel) {
					KDBreakAllLeashedTo(enemy);
					KDBreakTether(enemy);
					KDMoveEntity(enemy, point.x, point.y, true);
					KinkyDungeonRemoveBuffsWithTag(enemy, ["displaceend"]);
					//KinkyDungeonSendTextMessage(5, TextGet("KDDragonTeleport"), "#814fb8", 1);
					KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/Teleport.ogg", enemy);
					if (KDRandom() < 0.4)
						KinkyDungeonSendDialogue(
							enemy,
							TextGet("KDTeleportsBehindYou" + Math.floor(KDRandom() * 3)),
							KDGetColor(enemy),
							4,
							10,
						);
					let spell = KinkyDungeonFindSpell("Summon", true);
					if (spell) {
						KinkyDungeonCastSpell(point.x, point.y, spell, undefined, undefined, undefined);
					}
				}
			}

		},

		"CrystalBolt": (_e, b, _data) => {
			let point = { x: b.x, y: b.y };
			if (!KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(point.x, point.y))) {
				if (b.vx || b.vy) {
					let speed = KDistEuclidean(b.vx, b.vy);
					if (KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(Math.round(b.x - b.vx / speed), Math.round(b.y - b.vy / speed)))) {
						point = { x: Math.round(b.x - b.vx / speed), y: Math.round(b.y - b.vy / speed) };
					}
					else if (KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(Math.floor(b.x - b.vx / speed), Math.floor(b.y - b.vy / speed)))) {
						point = { x: Math.floor(b.x - b.vx / speed), y: Math.floor(b.y - b.vy / speed) };
					}
					else {
						point = { x: Math.ceil(b.x - b.vx / speed), y: Math.ceil(b.y - b.vy / speed) };
					}
				}
			}
			if (point) {
				let en = KinkyDungeonSummonEnemy(point.x, point.y, "ChaoticCrystal", 1, 0.5);
				if (en.length > 0) {
					en[0].lifetime = 12;
					en[0].maxlifetime = 12;
					en[0].faction = b.bullet?.faction;
				}
			}

		},
		"CrystalShockBolt": (e, b, _data) => {
			// Create the shockwave
			let rad = e.dist;
			let conductionPoints = {};

			let bb = { x: b.x, y: b.y };
			if (!KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(bb.x, bb.y))) {
				if (b.vx || b.vy) {
					let speed = KDistEuclidean(b.vx, b.vy);
					if (KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(Math.round(b.x - b.vx / speed), Math.round(b.y - b.vy / speed)))) {
						bb = { x: Math.round(b.x - b.vx / speed), y: Math.round(b.y - b.vy / speed) };
					}
					else if (KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(Math.floor(b.x - b.vx / speed), Math.floor(b.y - b.vy / speed)))) {
						bb = { x: Math.floor(b.x - b.vx / speed), y: Math.floor(b.y - b.vy / speed) };
					}
					else {
						bb = { x: Math.ceil(b.x - b.vx / speed), y: Math.ceil(b.y - b.vy / speed) };
					}
				}
			}


			conductionPoints[bb.x + ',' + bb.y] = true;


			for (let i = 0; i < rad; i++) {
				for (let x = -Math.ceil(i); x < Math.ceil(i); x++) {
					for (let y = -Math.ceil(i); y < Math.ceil(i); y++) {
						let dist = KDistEuclidean(x, y);
						if (dist >= i - 0.99 && dist <= i + 0.99) { // A ring
							let point = { x: bb.x + x, y: bb.y + y };
							if (
								!conductionPoints[(point.x) + ',' + (point.y)]
								&& KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(point.x, point.y))
								&& (conductionPoints[(point.x + 1) + ',' + (point.y)]
									|| conductionPoints[(point.x - 1) + ',' + (point.y)]
									|| conductionPoints[(point.x) + ',' + (point.y + 1)]
									|| conductionPoints[(point.x) + ',' + (point.y - 1)]
									|| conductionPoints[(point.x + 1) + ',' + (point.y + 1)]
									|| conductionPoints[(point.x - 1) + ',' + (point.y + 1)]
									|| conductionPoints[(point.x + 1) + ',' + (point.y - 1)]
									|| conductionPoints[(point.x - 1) + ',' + (point.y - 1)])
							) {
								// Create it and set the delay!
								conductionPoints[point.x + ',' + point.y] = true;
								let ddata = KinkyDungeonCastSpell(point.x, point.y, KinkyDungeonFindSpell("CrystalShock", true), undefined, undefined, b, b.faction || b.bullet?.faction)?.data;
								if (ddata.bulletfired) {
									ddata.bulletfired.bullet.lifetime = i;
									ddata.bulletfired.time = i;
								}
							}
						}
					}
				}
			}
		},
		"Phase": (_e, _b, _data) => {
			let player = KinkyDungeonPlayerEntity;
			if (player) {
				KDApplyBuffToEntity(player, {
					id: "PhaseEvasion",
					type: "Evasion",
					power: 0.5,
					duration: 3,
					aura: KDBaseWhite,
				});
			}
		},
		"Crack": (_e, b, data) => {
			KDCrackTile(b.x, b.y, data.allowCrack, data);
		},
		"BladeDance": (e, _b, data) => {
			// Deals damage to nearby enemies
			if (!e.prereq || KDCheckPrereq(null, e.prereq, e, data)) {
				let player = KinkyDungeonPlayerEntity;
				if (player && KinkyDungeonPlayerDamage && !KinkyDungeonPlayerDamage.unarmed) {
					let spell = KinkyDungeonFindSpell("BladeDanceBullet", true);
					if (spell) {
						KinkyDungeonCastSpell(player.x, player.y, spell, undefined, undefined, undefined);
					}

					let enemies = KDNearbyEnemies(player.x, player.y, e.dist);

					while (enemies.length > 0) {
						let en = enemies[Math.floor(KDRandom() * enemies.length)];
						if (KDTargetEnemy(en) && !KDHelpless(en) && en.hp > 0) {
							let scaling = e.mult;
							if (KinkyDungeonPlayerDamage.light) scaling *= 2;

							let attData: damageInfo = {
								name: KinkyDungeonPlayerDamage.name,
								nodisarm: true,

								nocrit: KinkyDungeonPlayerDamage.nocrit,
								noblock: KinkyDungeonPlayerDamage.noblock,
								nokill: KinkyDungeonPlayerDamage.nokill,
								evadeable: false,


								addBind: KinkyDungeonPlayerDamage.addBind,
								bindcrit: KinkyDungeonPlayerDamage.bindcrit,
								crit: KinkyDungeonPlayerDamage.crit,
								sfx: KinkyDungeonPlayerDamage.sfx,
								time: KinkyDungeonPlayerDamage.time,

								damage: KinkyDungeonPlayerDamage.damage * scaling,
								type: KinkyDungeonPlayerDamage.type,
								distract: KinkyDungeonPlayerDamage.distract,
								distractEff: KinkyDungeonPlayerDamage.distractEff,
								desireMult: KinkyDungeonPlayerDamage.desireMult,
								bind: KinkyDungeonPlayerDamage.bind,
								bindType: KinkyDungeonPlayerDamage.bindType,
								bindEff: KinkyDungeonPlayerDamage.bindEff,
								ignoreshield: KinkyDungeonPlayerDamage.ignoreshield,
								shield_crit: KinkyDungeonPlayerDamage.shield_crit, // Crit thru shield
								shield_stun: KinkyDungeonPlayerDamage.shield_stun, // stun thru shield
								shield_freeze: KinkyDungeonPlayerDamage.shield_freeze, // freeze thru shield
								shield_bind: KinkyDungeonPlayerDamage.shield_bind, // bind thru shield
								shield_snare: KinkyDungeonPlayerDamage.shield_snare, // snare thru shield
								shield_slow: KinkyDungeonPlayerDamage.shield_slow, // slow thru shield
								shield_distract: KinkyDungeonPlayerDamage.shield_distract, // Distract thru shield
								shield_vuln: KinkyDungeonPlayerDamage.shield_vuln, // Vuln thru shield
								boundBonus: KinkyDungeonPlayerDamage.boundBonus,
								novulnerable: KinkyDungeonPlayerDamage.novulnerable,
								tease: KinkyDungeonPlayerDamage.tease,
								armormult: KinkyDungeonPlayerDamage.armormult
							}

							if (KinkyDungeonPlayerDamage.stam50mult && KinkyDungeonStatMana / KinkyDungeonStatManaMax >= 0.50) {
								attData.damage *= KinkyDungeonPlayerDamage.stam50mult;
							}
							let dd = {
								target: en,
								attackCost: 0.0, // Important
								attackCostOrig: 0.0,
								skipTurn: false,
								spellAttack: true,
								attackData: attData
							};
							KinkyDungeonSendEvent("beforePlayerLaunchAttack", dd);

							KinkyDungeonAttackEnemy(en, dd.attackData,
								Math.max(0.8,
									KinkyDungeonGetEvasion(undefined, false, true, KDWeaponIsMagic(KinkyDungeonPlayerDamage))),
								undefined, KinkyDungeonPlayerDamage);



							if (KDGameData.Offhand
								&& KinkyDungeonInventoryGet(KDGameData.Offhand)
								&& KDCanOffhand(KinkyDungeonInventoryGet(KDGameData.Offhand))) {
								let weapon = KDWeapon(KinkyDungeonInventoryGet(KDGameData.Offhand));
								if (weapon?.light) {
									let scaling = e.mult;

									let attData: damageInfo = {
										name: weapon.name,
										nodisarm: true,

										nocrit: weapon.nocrit,
										noblock: weapon.noblock,
										nokill: weapon.nokill,
										evadeable: false,


										addBind: weapon.addBind,
										bindcrit: weapon.bindcrit,
										crit: weapon.crit,
										sfx: weapon.sfx,
										time: weapon.time,

										damage: weapon.damage * scaling,
										type: weapon.type,
										distract: weapon.distract,
										distractEff: weapon.distractEff,
										desireMult: weapon.desireMult,
										bind: weapon.bind,
										bindType: weapon.bindType,
										bindEff: weapon.bindEff,
										ignoreshield: weapon.ignoreshield,
										shield_crit: weapon.shield_crit, // Crit thru shield
										shield_stun: weapon.shield_stun, // stun thru shield
										shield_freeze: weapon.shield_freeze, // freeze thru shield
										shield_bind: weapon.shield_bind, // bind thru shield
										shield_snare: weapon.shield_snare, // snare thru shield
										shield_slow: weapon.shield_slow, // slow thru shield
										shield_distract: weapon.shield_distract, // Distract thru shield
										shield_vuln: weapon.shield_vuln, // Vuln thru shield
										boundBonus: weapon.boundBonus,
										novulnerable: weapon.novulnerable,
										tease: weapon.tease,
										armormult: KinkyDungeonPlayerDamage.armormult
									}

									if (weapon.stam50mult && KinkyDungeonStatMana / KinkyDungeonStatManaMax >= 0.50) {
										attData.damage *= weapon.stam50mult;
									}
									let dd = {
										target: en,
										attackCost: 0.0, // Important
										attackCostOrig: 0.0,
										skipTurn: false,
										spellAttack: true,
										attackData: attData
									};
									KinkyDungeonSendEvent("beforePlayerLaunchAttack", dd, undefined, KinkyDungeonInventoryGetWeapon(KDGameData.Offhand));

									KinkyDungeonAttackEnemy(en, dd.attackData,
										Math.max(0.8,
											KinkyDungeonGetEvasion(undefined, false, true, KDWeaponIsMagic(weapon))),
										undefined, weapon, KinkyDungeonInventoryGetWeapon(KDGameData.Offhand));
								}

							}
						}
						enemies.splice(enemies.indexOf(en), 1);
					}
				}
			}
		},
		"FlashPortal": (_e, _b, _data) => {
			let player = KinkyDungeonPlayerEntity;
			if (player) {
				let enemies = KDMapData.Entities.filter((en) => {
					return en.buffs?.FlashPortal?.duration > 0;
				});

				while (enemies.length > 0) {
					let en = enemies[Math.floor(KDRandom() * enemies.length)];
					let point = KinkyDungeonGetNearbyPoint(player.x, player.y, true, undefined, false, true);
					if (point) {
						let tdata = {
							x: point.x,
							y: point.y,
							cancel: false,
							entity: en,
							willing: false,
						};
						KinkyDungeonSendEvent("beforeTeleport", tdata);

						if (!tdata.cancel) {
							KDBreakAllLeashedTo(en);
							KDBreakTether(en);
							KDMoveEntity(en, point.x, point.y, false, false, true);
							KinkyDungeonRemoveBuffsWithTag(en, ["displaceend"]);
						}
					}
					enemies.splice(enemies.indexOf(en), 1);
				}
			}
		},
		"TransportationPortal": (_e, _b, _data) => {
			let player = KinkyDungeonPlayerEntity;
			if (player) {
				let enemies = KDMapData.Entities.filter((en) => {
					return en.buffs?.TransportationPortal?.duration > 0;
				});

				while (enemies.length > 0) {
					let en = enemies[Math.floor(KDRandom() * enemies.length)];
					let point = KinkyDungeonGetNearbyPoint(player.x, player.y, true, undefined, false, true);
					if (point) {
						let tdata = {
							x: point.x,
							y: point.y,
							cancel: false,
							entity: en,
							willing: false,
						};
						KinkyDungeonSendEvent("beforeTeleport", tdata);
						if (!tdata.cancel) {
							KDBreakAllLeashedTo(en);
							KDBreakTether(en);
							KDMoveEntity(en, point.x, point.y, false, false, true);
							en.teleporting = Math.max(en.teleporting || 0, 4);
							en.teleportingmax = Math.max(en.teleportingmax || 0, 4);
							KinkyDungeonRemoveBuffsWithTag(en, ["displaceend"]);
						}
					}
					enemies.splice(enemies.indexOf(en), 1);
				}
			}
		},
		"BanishPortal": (_e, b, _data) => {
			let player = b;
			if (player) {
				let enemies = KDMapData.Entities.filter((en) => {
					return en.buffs?.BanishPortal?.duration > 0;
				});

				while (enemies.length > 0) {
					let en = enemies[Math.floor(KDRandom() * enemies.length)];
					let point = KinkyDungeonGetNearbyPoint(player.x, player.y, true, undefined, false, true);
					if (point) {
						let tdata = {
							x: point.x,
							y: point.y,
							cancel: false,
							entity: en,
							willing: false,
						};
						KinkyDungeonSendEvent("beforeTeleport", tdata);
						if (!tdata.cancel) {
							KDBreakAllLeashedTo(en);
							KDBreakTether(en);
							KDMoveEntity(en, point.x, point.y, false, false, true);
							en.teleporting = Math.max(en.teleporting || 0, 1);
							en.teleportingmax = Math.max(en.teleportingmax || 0, 1);
							KinkyDungeonRemoveBuffsWithTag(en, ["displaceend"]);
						}
					}
					enemies.splice(enemies.indexOf(en), 1);
				}
			}
		},
	},
	"bulletAfterTick": {
		"RubberMissileHoming": (e, b, data) => {
			if (data.delta > 0 && b.bullet.targetX != undefined && b.bullet.targetY != undefined) {
				// Scan for targets near the target location
				if (b.bullet.faction && !(e.kind == "dumb")) {
					let minDistSQ = 1000*1000;
					let entity = null;
					let playerDistSQ = 1000*1000;
					if (KDFactionHostile(b.bullet.faction, "Player")) {
						playerDistSQ = KDistEuclideanSquared(KDPlayer().x - b.bullet.targetX, KDPlayer().y - b.bullet.targetY);
						if (playerDistSQ <= e.dist * e.dist) {
							entity = KDPlayer();
							minDistSQ = playerDistSQ;
						}
					}

					let enemies = KDNearbyEnemies(b.bullet.targetX, b.bullet.targetY, e.dist);
					for (let en of enemies) {
						if (!KDHelpless(en) && KDFactionHostile(b.bullet.faction, en)) {
							playerDistSQ = KDistEuclideanSquared(en.x - b.bullet.targetX, en.y - b.bullet.targetY);
							if (playerDistSQ < minDistSQ) {
								entity = en;
								minDistSQ = playerDistSQ;
							}
						}
					}
					if (entity) {
						// Move the missile's target location toward it
						if (b.bullet.targetX > entity.x) {
							b.bullet.targetX = Math.max(entity.x, b.bullet.targetX - data.delta * e.power);
						} else if (b.bullet.targetX < entity.x) {
							b.bullet.targetX = Math.min(entity.x, b.bullet.targetX + data.delta * e.power);
						}
						if (b.bullet.targetY > entity.y) {
							b.bullet.targetY = Math.max(entity.y, b.bullet.targetY - data.delta * e.power);
						} else if (b.bullet.targetY < entity.y) {
							b.bullet.targetY = Math.min(entity.y, b.bullet.targetY + data.delta * e.power);
						}
					}
				}
				let speed = KDistEuclidean(b.vx, b.vy);

				// Missile tracking
				let direction = Math.atan2(b.bullet.targetY - b.y, b.bullet.targetX - b.x);
				let vx = Math.cos(direction) * Math.max(e.power, speed);
				let vy = Math.sin(direction) * Math.max(e.power, speed);
				let vxx = b.vx;
				let vyy = b.vy;
				if (b.vx > vx) vxx = Math.max(vx, b.vx - data.delta * e.power);
				else if (b.vx < vx) vxx = Math.min(vx, b.vx + data.delta * e.power);
				if (b.vy > vy) vyy = Math.max(vy, b.vy - data.delta * e.power);
				else if (b.vy < vy) vyy = Math.min(vy, b.vy + data.delta * e.power);

				if (!e.limit || KDistEuclidean(vxx, vyy) >= e.limit) {
					b.vx = vxx;
					b.vy = vyy;
				}

				// Accelerate the missile
				if (e.count) {
					speed = KDistEuclidean(b.vx, b.vy);
					speed += e.count;
				}
				direction = Math.atan2(b.vy, b.vx);
				b.vx = Math.cos(direction) * speed;
				b.vy = Math.sin(direction) * speed;
			}
		},
	}
};

/**
 * @param Event
 * @param e
 * @param b
 * @param data
 */
function KinkyDungeonHandleBulletEvent(Event: string, e: KinkyDungeonEvent, b: any, data: any) {
	if (Event === e.trigger && b.bullet && KDEventMapBullet[e.dynamic ? "dynamic" : Event] && KDEventMapBullet[e.dynamic ? "dynamic" : Event][e.type]) {
		if (KDCheckCondition(e, data))
			KDEventMapBullet[e.dynamic ? "dynamic" : Event][e.type](e, b, data);
	}
}




let KDEventMapEnemy: Record<string, Record<string, (e: KinkyDungeonEvent, enemy: entity, data: any) => void>> = {
	"orgasm": {
		"HolyOrbPunish": (e, enemy, _data) => {
			// We heal nearby allies and self
			if (KDistEuclidean(enemy.x - KinkyDungeonPlayerEntity.x, enemy.y - KinkyDungeonPlayerEntity.y) < e.dist) {
				let restraint = KinkyDungeonGetRestraint({ tags: ["divinebelt"] }, MiniGameKinkyDungeonLevel, KDCurrIndex(), true, "");
				if (!restraint) restraint = KinkyDungeonGetRestraint({ tags: ["divinebra"] }, MiniGameKinkyDungeonLevel, KDCurrIndex(), true, "");
				if (restraint) {
					KinkyDungeonAddRestraintIfWeaker(
						restraint,
						20,
						true,
						undefined,
						true,
						false,
						undefined,
						"Angel",
						true,
						undefined,
					);
					KinkyDungeonSendTextMessage(10, TextGet("KDHolyOrbPunish"), "#ffff88", 10);
				}
			}
		},
	},
	"enemyMove": {
		"damageOnMove": (e, enemy, data) => {
			if (enemy == data.enemy)
				KinkyDungeonDamageEnemy(enemy, { damage: enemy.Enemy.maxhp * e.mult + e.power, type: "crush" }, false, true, undefined, undefined, undefined);
		},
		"removeIfRobot": (_e, enemy, data) => {
			if (data.enemy?.Enemy.tags?.robot && KDistChebyshev(data.enemy.x - enemy.x, data.enemy.y - enemy.y) < 1.5) {
				enemy.hp = 0;
			}
		},
	},
	"passout": {
		"delete": (e, enemy, _data) => {
			if (!e.chance || KDRandom() < e.chance)
				enemy.hp = 0;
		}
	},
	"defeat": {
		"delete": (e, enemy, _data) => {
			if (!e.chance || KDRandom() < e.chance)
				enemy.hp = 0;
		}
	},
	"enemyCast": {
		"RandomRespawn": (e, enemy, data) => {
			if (data.enemy == enemy && KDMapData.Entities.length < 300 && (!e.chance || KDRandom() < e.chance)) {
				let point = KinkyDungeonGetRandomEnemyPoint(true, false, undefined, 10, 10);
				if (point) {
					let ee = DialogueCreateEnemy(point.x, point.y, enemy.Enemy.name);
					ee.faction = enemy.faction;
				}
			}
		},
		"DelayedJump": (e, enemy, data) => {
			if (data.enemy == enemy) {
				let point = {x: data.tx, y: data.ty};
				if (point.x && point.y) {
					KDApplyBuffToEntity(enemy, {
						type: "Event",
						id: "DelayedJump",
						duration: 0,
						data: {
							x: point.x,
							y: point.y,
						},
						tags: ["displaceend"],
						events: [
							{trigger: "expireBuff", type: "TeleportHostUnlessStunned"}
						],
					})
				}
			}
		},

	},
	"calcManaPool": {
		"PetManaRegen": (e, enemy, data) => {
			if (KDAllied(enemy) && KDistChebyshev(enemy.x - data.player.x, enemy.y - data.player.y) < e.dist) {
				data.manaPoolRegen += e.power;
			}
		},
	},
	"tick": {
		annoy_puppet: (e, enemy, data) => {
			if (enemy.hostile && enemy.playerdmg > 5) {
				KinkyDungeonSetFlag("annoy_puppet", -1, 2);
			}
		},
		
		"FuukaManagement": (e, enemy, _data) => {
			if (enemy.hostile && !KDGameData.Collection[enemy.id + ""] && !KDEnemyHasFlag(enemy, "fuukaPillars")) {
				KinkyDungeonSetEnemyFlag(enemy, "fuukaPillars", -1);
				for (let i = 0; i < e.count; i++) {
					let point = KinkyDungeonGetRandomEnemyPointCriteria((x: number, y: number) => {
						return KinkyDungeonGroundTiles.includes(KinkyDungeonMapGet(x, y));
					}, true, false, undefined, undefined, 6, false);
					if (point) {
						DialogueCreateEnemy(point.x, point.y, "FuukaPillar");
					}
				}
			}
		},
		"WardenManagement": (e, enemy, _data) => {
			if (enemy.hostile && !KDGameData.Collection[enemy.id + ""]) {
				KDMakeHostile(enemy, KDMaxAlertTimerAggro);


				for (let en of KDMapData.Entities) {
					if (en.Enemy?.tags?.wardenprisoner && !KDEnemyHasFlag(en, "imprisoned")) {
						// Direct enemies toward the player
						if (!en.aware && enemy.aware) {
							en.gx = KinkyDungeonPlayerEntity.x;
							en.gy = KinkyDungeonPlayerEntity.y;
							KDUpdateMoveToEntity(en);
							KDMakeHostile(en, KDMaxAlertTimerAggro);
						}
					}

				}
			}
			if (KDHostile(enemy) && KinkyDungeonAggressive(enemy) && !KDGameData.Collection[enemy.id + ""] && !KDEnemyHasFlag(enemy, "wardenReleasedPrisoners")) {
				KinkyDungeonSetEnemyFlag(enemy, "wardenReleasedPrisoners", -1);
				let count = 0;
				for (let en of KDMapData.Entities) {
					if (en.Enemy?.tags?.wardenprisoner && !KDEnemyHasFlag(en, "imprisoned")) {
						count += 1;
					}
				}
				let boost = 0;
				if (enemy.Enemy.name == "TheWarden1") boost += 1;
				if (enemy.Enemy.name == "TheWarden2") boost += 1;
				if (KinkyDungeonStatsChoice.get("hardMode")) boost += 1;
				if (count < e.count + boost || (KinkyDungeonNewGame > 0 && count < 3)) {
					let filter = "";
					if (e.count == 1 && !(KinkyDungeonNewGame > 0)) {
						let rand = [];
						if (KinkyDungeonStatManaMax >= 20) {
							rand.push("WardenMage");
						}
						if (KinkyDungeonStatStaminaMax >= 20) {
							rand.push("WardenArcher");
						}
						if (KinkyDungeonStatWillMax >= 20) {
							rand.push("WardenFighter");
						}

						if (rand.length == 0) rand = ["WardenMage", "WardenFighter", "WardenArcher"];
						filter = CommonRandomItemFromList("", rand);
					}
					for (let en of KDMapData.Entities) {
						if (en.Enemy?.tags?.wardenprisoner) {
							if (count < e.count) {
								if ((!filter || en.Enemy?.name == filter) && KDEnemyHasFlag(en, "imprisoned")) {
									KDFreeNPC(en);
									en.aware = true;
									en.vp = 4;
									en.gx = KinkyDungeonPlayerEntity.x;
									en.gy = KinkyDungeonPlayerEntity.y;
									KDUpdateMoveToEntity(en);
									count += 1;
								}
							}
						}

					}
				}
			}
		},
		"TimeGhostDecay": (e, enemy, data) => {
			if (!KinkyDungeonFlags.get("TimeSlow")) {
				enemy.hp -= data.delta * e.power;
			}
		},
		"AdventurerAssignFaction": (e, enemy, _data) => {
			if (!enemy.faction) {
				let nearbyEnemies = KDNearbyEnemies(enemy.x, enemy.y, e.dist);
				for (let en of nearbyEnemies) {
					if (e.tags.includes(KDGetFaction(en))) {
						enemy.faction = KDGetFaction(en);
						break;
					}
				}
				if (!enemy.faction) enemy.faction = "Adventurer";
			}
		},
		"BossAssignFaction": (e, enemy, _data) => {
			if (!enemy.faction && !KDGameData.Collection[enemy.id + ""] && !KinkyDungeonIsDisabled(enemy) && KDBoundEffects(enemy) < 4) {
				if (enemy.hostile || KDMapData.Entities.some((en) => { return en.Enemy.tags?.stageBoss && en.hostile; })) enemy.faction = e.kind;
			} else if (enemy.ceasefire && enemy.faction != "Player") {
				enemy.faction = "Boss";
				enemy.ceasefire = 0;
			}
		},
		"DeleteCurse": (e, enemy, data) => {
			if (!KDCheckPrereq(undefined, "AlreadyCursed", e, data)) {
				enemy.hp = 0;
				let suff = "NoCurse";
				if (KinkyDungeonPlayerTags.get("Cursed")
					|| (e.tags && !KinkyDungeonGetRestraint({ tags: [...e.tags], },
						MiniGameKinkyDungeonLevel,
						KDCurrIndex(), true, ""))
				) suff = "Invalid";
				KinkyDungeonSendTextMessage(5, TextGet("KDEpicenterAbort" + suff + "_" + enemy.Enemy.name), "#9074ab", 10);
				KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/Fwoosh.ogg", enemy);
			}
		},

		"LeashWolfgirls": (e, enemy, _data) => {
			if (KDRandom() > (e.chance || 1)) return;
			if (!enemy.idle && KDistChebyshev(enemy.x - enemy.gx, enemy.y - enemy.gy) > 1.5) return;
			if (KDEntityHasFlag(enemy, "tooManyLeash")) return;
			let enemies = KDNearbyEnemies(enemy.x, enemy.y, e.dist);
			let dd = 0;
			let count = KDGetLeashedToCount(enemy);
			if (count < (e.count || 3)) {
				for (let en of enemies) {
					if (KDGetFaction(en) == KDGetFaction(enemy) && en.Enemy?.tags?.submissive && en.Enemy?.tags?.minor) {
						dd = KDistChebyshev(enemy.x - en.x, enemy.y - en.y);
						if (dd < e.dist) {
							if (dd < 1.5) {
								// Attach leash
								KinkyDungeonAttachTetherToEntity(e.dist, enemy, en, "WolfgirlLeash", KDBaseLime, 2);
							}
							else {
								// Move toward
								enemy.gx = en.x;
								enemy.gy = en.y;
								KDUpdateMoveToEntity(enemy);
							}
						}
					}
				}
			} else {
				KinkyDungeonSetEnemyFlag(enemy, "tooManyLeash");
			}
		},
		"DisplayAura": (e, enemy, _data) => {
			let enemies = KDNearbyEnemies(enemy.x, enemy.y, e.dist, enemy);
			for (let en of enemies) {
				KDApplyBuffToEntity(en, KDDollDebuff);
				KDApplyBuffToEntity(en, KDDollDebuff2);
			}
		},
		"suicideWhenBound": (_e, enemy, _data) => {
			if (KDHelpless(enemy)) {
				enemy.hp = 0;
			}
		},
		"secretToy": (_e, enemy, _data) => {
			if (enemy.hp > 0) {
				KDApplyBuffToEntity(enemy, KDToySecret);
			}
		},
	},

	"kill": {
		MaidKnights:  (_e, enemy, data) => {
			if (enemy != data.enemy) {
				let npc = KDGetPersistentNPC(enemy.id);
				if (data.enemy.id == npc?.data?.MaidKnightLightID
					|| data.enemy.id == npc?.data?.MaidKnightHeavyID
				) {
					// Retreat!
					if (KinkyDungeonVisionGet(enemy.x, enemy.y) > 0.1) {
						KinkyDungeonSendTextMessage(10, TextGet("KDMaidKnightRetreat")
							.replace("EnemyName", TextGet("Name" + data.enemy.Enemy?.name)),
							KDBaseWhite, 7);
						KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/Miss.ogg", undefined);

					}
					KDFreeNPC(enemy);
					let enType = KinkyDungeonGetEnemyByName(enemy.Enemy?.name);
					enemy.hp = enType.maxhp;
					enemy.specialBoundLevel = {};
					enemy.boundLevel = 0;
					if (enemy.leash) KDBreakTether(enemy);
					KDDespawnEnemy(enemy, undefined, KDMapData);
				}
			}
		},
	},
	"enemyKnockdown": {
		MaidKnights:  (_e, enemy, data) => {
			if (enemy != data.enemy) {
				let npc = KDGetPersistentNPC(enemy.id);
				if (data.enemy.id == npc?.data?.MaidKnightLightID
					|| data.enemy.id == npc?.data?.MaidKnightHeavyID
				) {
					// Retreat!
					if (KinkyDungeonVisionGet(enemy.x, enemy.y) > 0.1) {
						KinkyDungeonSendTextMessage(10, TextGet(
							KDBoundEffects(enemy) > 3 ? "KDMaidKnightRetreatBound"
							: "KDMaidKnightRetreat")
							.replace("EnemyName", TextGet("Name" + data.enemy.Enemy?.name)),
							KDBaseWhite, 7);
						KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/Miss.ogg", undefined);

					}
					KDFreeNPC(enemy);
					let enType = KinkyDungeonGetEnemyByName(enemy.Enemy?.name);
					enemy.hp = enType.maxhp;
					enemy.specialBoundLevel = {};
					enemy.boundLevel = 0;
					if (enemy.leash) KDBreakTether(enemy);
					KDDespawnEnemy(enemy, undefined, KDMapData);
				}
			}
		},
	},
	"tickAfter": {
		"MaidKnightFollow":  (_e, enemy, data) => {
			if (data.delta < 0.1) return
			if (!KDEnemyHasFlag(enemy, "followMK") && !KDEnemyHasFlag(enemy, "overrideMove")
				&& !KDIsInPartyID(enemy.id)) {
				KinkyDungeonSetEnemyFlag(enemy, "followMK", 10);
				let npc = KDGetPersistentNPC(enemy.id);
				if (npc.data?.MaidKnightHeavyID) {
					let target = KinkyDungeonFindID(npc.data.MaidKnightHeavyID);
					if (target) {
						if (!enemy.partyLeader) {
							// Add to party if not already
							KDChangeParty(enemy.id, target.id);
						}
						let point = KinkyDungeonGetNearbyPoint(target.x, target.y, true);
						if (point) {
							enemy.gx = point.x;
							enemy.gy = point.y;
						} else {
							enemy.gx = target.x;
							enemy.gy = target.y;
							KDUpdateMoveToEntity(enemy);
						}
					}
				}

			}
		},
		"WeaponEquip":  (_e, enemy, _data) => {
			if (enemy.aware && KinkyDungeonAggressive(enemy, KDPlayer())) {
				KDApplyBuffToEntity(enemy, KDEquip);
			}
		},

	},
	addEntity: {
		PuppeteerSpawn: (e, enemy, data) => {
			if (data.enemy == enemy && data.creation
				&& !KinkyDungeonStatsChoice.get("PermaDoll")
				&& (KDRandom() < (e.chance || 0)
					|| KDTrackReward("PotionHumanity", e.chance || 0.25, true))) {
				if (!enemy.items) enemy.items = [];
				enemy.items.unshift("PotionHumanity");
			}
		},
		"EpicenterAssignHP": (_e, enemy, data) => {
			if (enemy == data.enemy) {
				if (!KDEnemyHasFlag(enemy, "assignedHP")) {
					let factor = 0.1 + 0.1 * Math.round(19 * (KDGameData.EpicenterLevel || 1) ** 0.75) / (KinkyDungeonMaxLevel - 1);

					if (!KDGameData.EpicenterLevel) KDGameData.EpicenterLevel = 0;
					KDGameData.EpicenterLevel += 1;

					enemy.Enemy = JSON.parse(JSON.stringify(enemy.Enemy));
					enemy.Enemy.spellCooldownMult = enemy.Enemy.spellCooldownMult * (1 / (1 + factor));
					enemy.Enemy.maxhp = enemy.Enemy.maxhp * factor;
					enemy.hp = enemy.Enemy.maxhp;
					enemy.modified = true;

					KinkyDungeonSetEnemyFlag(enemy, "assignedHP", -1);
				}
			}
		},
		"MasterworkAssignHP": (_e, enemy, data) => {
			if (enemy == data.enemy) {
				if (!KDEnemyHasFlag(enemy, "assignedHP")) {
					let factor = 0.2 + Math.min(0.8, Math.max(0, 1.4*(KDGetEffLevel() - 1) / KinkyDungeonMaxLevel));

					enemy.Enemy = JSON.parse(JSON.stringify(enemy.Enemy));
					enemy.Enemy.maxhp = Math.ceil(enemy.Enemy.maxhp * factor);
					enemy.hp = enemy.Enemy.maxhp;
					enemy.modified = true;

					KinkyDungeonSetEnemyFlag(enemy, "assignedHP", -1);
				}
			}
		},
	},
	"getLights": {
		"enemyTorch": (e, enemy, data) => {
			data.lights.push({
				brightness: e.power, x: enemy.x, y: enemy.y,
				visualxoffset: 0.25 * (enemy.fx - enemy.x) || 0,
				visualyoffset: 0.25 * (enemy.fy - enemy.y) || 0,
				color: string2hex(e.color || KDBaseWhite)
			});
		},
	},
	"getCustomDefeat": {
		MaidKnights: (_e, enemy, data) => {
			if (enemy == data.enemy) {
				// Frees the other one if they defeat you
				let npc = KDGetPersistentNPC(enemy.id);
				if (data.enemy.id == npc?.data?.MaidKnightLightID
					|| data.enemy.id == npc?.data?.MaidKnightHeavyID
				) {
					let id = 0;
					if (KDGameData.Collection[npc.data.MaidKnightLightID]) {
						id = npc.data.MaidKnightLightID;
					} else if (KDGameData.Collection[npc.data.MaidKnightHeavyID]) {
						id = npc.data.MaidKnightHeavyID;
					}

					if (id) {
						delete KDGameData.Collection[id];
						KDGetPersistentNPC(id).collect = false;
						KDGetPersistentNPC(id).captured = false;
						KDMovePersistentNPC(id, KDGetCurrentLocation());
						KDFreeNPCID(id);
					}
				}
			}
		}
	},
	"beforeDamage": {

		"dragonLairDefeat": (_e, enemy, data) => {
			if (data.enemy == enemy && data.target == KinkyDungeonPlayerEntity && data.restraintsAdded && data.restraintsAdded.length == 0) {
				if (data.enemy == enemy && data.target == KinkyDungeonPlayerEntity && data.restraintsAdded && data.restraintsAdded.length == 0) {
					KDTripleBuffKill("DragonLairDefeat", KinkyDungeonPlayerEntity, 30, (_tt) => {
						KinkyDungeonSetFlag("dragonIgnore", 45);
						if (KDGetAltType(MiniGameKinkyDungeonLevel)?.name != "DragonLair") {
							AIData.defeat = true;
							KDCustomDefeat = "DragonLair";
							KDCustomDefeatEnemy = enemy;
						} else {
							KinkyDungeonPassOut();
							KDAddDefeatRestraints(enemy, true);
						}
					}, "Blindness",
						(_target) => {
							// Just in case
							KDCreateDragonLair(enemy, "DragonLair",
								KDGetWorldMapLocation(
									KDCoordToPoint(enemy.homeCoord || KDGetCurrentLocation())
								));
						});
				}
			}
		},
		"shadowEngulf": (_e, enemy, data) => {
			if (data.enemy == enemy && data.target == KinkyDungeonPlayerEntity && data.restraintsAdded && data.restraintsAdded.length == 0 && !KinkyDungeonFlags.get("shadowEngulf")) {
				if (data.enemy == enemy && data.target == KinkyDungeonPlayerEntity && data.restraintsAdded && data.restraintsAdded.length == 0 && !KinkyDungeonFlags.get("shadowEngulf")) {
					KDTripleBuffKill("ShadowEngulf", KinkyDungeonPlayerEntity, 9, (_tt) => {
						if (KDGameData.RoomType != "DemonTransition") {
							AIData.defeat = true;
							KDCustomDefeat = "DemonTransition";
							KDCustomDefeatEnemy = enemy;
						} else {
							KinkyDungeonPassOut();
							KDAddDefeatRestraints(enemy, true);
						}
					}, "Blindness",
						(_target) => {
							// Create a portal
							let point = KinkyDungeonGetNearbyPoint(enemy.x, enemy.y, true);
							if (point) {
								/** Create the portal */
								KDCreateEffectTile(point.x, point.y, {
									name: "Portals/DarkPortal",
								}, 0);
							}
						});
				}
			}
		},
		"shadowDomme": (_e, enemy, data) => {
			let player = KDPlayer();
			if (data.enemy == enemy && data.target == player && data.restraintsAdded && data.restraintsAdded.length == 0 && !KinkyDungeonFlags.get("shadowEngulf")) {

				KDTripleBuffKill("ShadowEngulf", player, 15, (_tt) => {
					// Passes out the player, but does NOT teleport
					KinkyDungeonPassOut(true);

					KDAddDefeatRestraints(enemy, true);
					KDBreakTether(player);

					// Instead it applies a debuff, and leash
					KDApplyBuffToEntity(player, {
							id: "ShadowDommed",
							type: "Flag",
							duration: 9999, infinite: true,
							power: 1,
							maxCount: 1,
							currentCount: 1,
							tags: ["attack", "cast"],
							events: [
								{ type: "ShadowDommed", trigger: "tick" },
							],
					});

					if (!KinkyDungeonPlayerTags.get("Collars")) {
						KinkyDungeonAddRestraintIfWeaker(KinkyDungeonGetRestraintByName("ObsidianCollar"), 0, true, "Purple");
					}
					if (!KinkyDungeonGetRestraintItem("ItemNeckRestraints") && KinkyDungeonPlayerTags.get("Collars")) {
						KinkyDungeonAddRestraintIfWeaker(KinkyDungeonGetRestraintByName("BasicLeash"), 0, true, "Purple");
					}

					KinkyDungeonAttachTetherToEntity(3.5, enemy, player);
				}, "Blindness");
			}
		},
	},
	"death": {
		"RandomRespawn": (e, enemy, data) => {
			if (data.enemy == enemy && KDMapData.Entities.length < 300 && (!e.chance || KDRandom() < e.chance)) {
				let point = KinkyDungeonGetRandomEnemyPoint(true, false, undefined, 10, 10);
				if (point) {
					let ee = DialogueCreateEnemy(point.x, point.y, enemy.Enemy.name);
					ee.faction = enemy.faction;
				}
			}
		},
		"frogDies": (e, enemy, data) => {
			if (enemy.Enemy.name == "Conjurer" && data.enemy.Enemy.name == "Frog" && !KinkyDungeonFlags.get("frogDied")
				&& KDistChebyshev(enemy.x - data.enemy.x, enemy.y - data.enemy.y) < 10
				&& (!e.chance || KDRandom() < e.chance) && (!e.prereq || KDPrereqs[e.prereq](enemy, e, data))) {
				KinkyDungeonSetFlag("frogDied", 1);
				KinkyDungeonSendDialogue(enemy, TextGet("KDConjurerFrogDied_" + (enemy.playLine || "Witch")), KDGetColor(enemy), 6, 10);
			}
		},
		"createEffectTile": (e, enemy, data) => {
			if (enemy == data.enemy && (!e.chance || KDRandom() < e.chance) && (!e.prereq || KDPrereqs[e.prereq](enemy, e, data))) {
				let count = e.power ? e.power : 1;
				let rad = e.aoe ? e.aoe : 1.5;
				let minrad = e.dist;
				for (let i = 0; i < count; i++) {
					let slots = [];
					for (let X = -Math.ceil(rad); X <= Math.ceil(rad); X++)
						for (let Y = -Math.ceil(rad); Y <= Math.ceil(rad); Y++) {
							if (Math.sqrt(X * X + Y * Y) <= rad && (!minrad || Math.sqrt(X * X + Y * Y) >= minrad)) {
								if ((enemy.x + X > 0 && enemy.y + Y > 0 && enemy.x + X < KDMapData.GridWidth && enemy.y + Y < KDMapData.GridHeight)
									&& KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(enemy.x + X, enemy.y + Y)))
									slots.push({ x: X, y: Y });
							}
						}

					if (slots.length > 0) {
						let slot = slots[Math.floor(KDRandom() * slots.length)];
						if (slot) {
							KDCreateEffectTile(enemy.x + slot.x, enemy.y + slot.y, {
								name: e.kind,
								duration: e.time,
							}, e.variance);
						}
					}

				}
			}
		},
	},
	"spellCast": {
		"ropeKrakenSummonTentacle": (_e, enemy, data) => {
			if (enemy == data.enemy && data.spell?.name == "SummonRopeTentacle") {
				enemy.hp = Math.max(enemy.hp - enemy.Enemy.maxhp * KDMagicDefs.RopeKraken_TentacleCost, Math.min(enemy.hp, enemy.Enemy.maxhp * KDMagicDefs.RopeKraken_TentacleThreshold));
			}
		},
		"slimeKrakenSummonMinion": (_e, enemy, data) => {
			if (enemy == data.enemy && data.spell?.name == "SummonSlimeMinion") {
				enemy.hp = Math.max(enemy.hp - enemy.Enemy.maxhp * KDMagicDefs.SlimeKraken_TentacleCost, Math.min(enemy.hp, enemy.Enemy.maxhp * KDMagicDefs.SlimeKraken_TentacleThreshold));
			}
		},
		"sarcoKrakenSummonTentacle": (_e, enemy, data) => {
			if (enemy == data.enemy && data.spell?.name == "SummonSarcoTentacle") {
				enemy.hp = Math.max(enemy.hp - enemy.Enemy.maxhp * KDMagicDefs.SarcoKraken_TentacleCost, Math.min(enemy.hp, enemy.Enemy.maxhp * KDMagicDefs.SarcoKraken_TentacleThreshold));
			}
		},
	},
	"afterDamageEnemy": {
		"spellReflect": (e, enemy, data) => {
			if (data.bullet && enemy == data.enemy && KinkyDungeonCanCastSpells(enemy)) {
				let attacker = null;
				if (data.bullet?.bullet?.source) {
					attacker = KinkyDungeonFindID(data.bullet.bullet.source);
				}
				if (attacker && (!e.time || !KDEnemyHasFlag(enemy, "spellReflect" + e.spell))) {
					KinkyDungeonCastSpell(attacker.x, attacker.y, KinkyDungeonFindSpell(e.spell, true), enemy, undefined, undefined);
					if (e.time) {
						KinkyDungeonSetEnemyFlag(enemy, "spellReflect" + e.spell, e.time);
					}
				}
			}
		},
		"FreeWardenPrisoners": (_e, enemy, data) => {
			if (enemy == data.enemy && KDEnemyHasFlag(enemy, "imprisoned") && data.faction == "Player") {
				for (let en of KDMapData.Entities) {
					if (en.Enemy.tags?.warden && KDGetFaction(en) != "Player") {
						en.hostile = 300;
						en.aware = true;
						KDFreeNPC(en);
					}

				}
			}
		},
		"bleedEffectTile": (e, enemy, data) => {
			if (data.dmg > 0 && enemy == data.enemy) {
				if (!e.chance || KDRandom() < e.chance) {
					let count = e.power ? e.power : 1;
					let rad = e.aoe ? e.aoe : 1.5;
					let minrad = e.dist;
					for (let i = 0; i < count; i++) {
						let slots = [];
						for (let X = -Math.ceil(rad); X <= Math.ceil(rad); X++)
							for (let Y = -Math.ceil(rad); Y <= Math.ceil(rad); Y++) {
								if (Math.sqrt(X * X + Y * Y) <= rad && (!minrad || Math.sqrt(X * X + Y * Y) >= minrad)) {
									if ((enemy.x + X > 0 && enemy.y + Y > 0 && enemy.x + X < KDMapData.GridWidth && enemy.y + Y < KDMapData.GridHeight)
										&& KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(enemy.x + X, enemy.y + Y)))
										slots.push({ x: X, y: Y });
								}
							}

						if (slots.length > 0) {
							let slot = slots[Math.floor(KDRandom() * slots.length)];
							if (slot) {
								KDCreateEffectTile(enemy.x + slot.x, enemy.y + slot.y, {
									name: e.kind,
									duration: e.duration
								}, e.time);
							}
						}

					}
					
					return true;
				}
			}
		},
		"ExplosiveBarrel": (e, enemy, data) => {
			if (data.dmg > 0 && ['fire', 'holy', 'electric', 'arcane'].includes(data.type) && enemy == data.enemy) {
				if (enemy.hp <= 0.51 || data.dmg >= e.power || !e.chance || KDRandom() < e.chance) { // Sufficient damage blows it up without a roll
					if (!KDEnemyHasFlag(enemy, "exploded")) {
						enemy.hp = 0;
						KinkyDungeonSendTextMessage(6, TextGet("KDExplosiveBarrelExplode"), "#ffaa44", 4);
						enemy.summoned = true; // To prevent gunpowder
						KinkyDungeonSetEnemyFlag(enemy, "exploded", -1);

						KinkyDungeonCastSpell(enemy.x, enemy.y, KinkyDungeonFindSpell(e.spell, true), enemy, undefined, undefined);
						KDRemoveEntity(enemy);
						
						return true;
					}
				}
			}
		},
	},
	"duringDamageEnemy": {
		"damageThreshold": (e, enemy, data) => {
			if (enemy == data.enemy && data.dmgDealt < e.power) {
				data.dmgDealt = 0;
			}
		},
	},
	"afterPlayerAttack": {
		"spellReflect": (e, enemy, data) => {
			if (data.enemy == enemy && data.attacker && KinkyDungeonCanCastSpells(enemy)) {
				if (!e.time || !KDEnemyHasFlag(enemy, "spellReflect" + e.spell)) {
					KinkyDungeonCastSpell(data.attacker.x, data.attacker.y, KinkyDungeonFindSpell(e.spell, true), enemy, undefined, undefined);
					if (e.time) {
						KinkyDungeonSetEnemyFlag(enemy, "spellReflect" + e.spell, e.time);
					}
				}
			}
		},
		"tauntMsg": (e, enemy, data) => {
			if (data.enemy == enemy) {
				KinkyDungeonSendDialogue(enemy, TextGet(e.msg + Math.floor(Math.random() * e.power), KDGetGenericDialogueParams(KDPlayer(), enemy)), KDGetColor(enemy), e.time || 6, 1, true, true);
			}
		},

	},
	"NPCHitNPC": {
		"spellReflect": (e, enemy, data) => {
			if (data.target == enemy && data.attacker && KinkyDungeonCanCastSpells(enemy)) {
				if (!e.time || !KDEnemyHasFlag(enemy, "spellReflect" + e.spell)) {
					KinkyDungeonCastSpell(data.attacker.x, data.attacker.y, KinkyDungeonFindSpell(e.spell, true), enemy, undefined, undefined);
					if (e.time) {
						KinkyDungeonSetEnemyFlag(enemy, "spellReflect" + e.spell, e.time);
					}
				}
			}
		}
	},
	"afterEnemyTick": {
		//{trigger: "afterEnemyTick", type: "requireNearbyEnemyTag", power: 1.25, dist: 3.5, tags: ["air"]},
		"requireNearbyEnemyTag": (e, enemy, data) => {
			if (data.delta && !KDHelpless(enemy)
				&& ((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy)))) {
				let nearby = KDNearbyEnemies(enemy.x, enemy.y, e.dist).filter((en) => {
					return en.Enemy.tags
						&& !en.Enemy.tags.nobrain
						&& !en.Enemy.tags.nosustain
						&& e.tags.some((tag) => { return en.Enemy.tags[tag] != undefined; });
				});
				if (nearby.length == 0) {
					enemy.hp -= e.power * data.delta;
				}
			}
		},
		"breakDownForHumanoid": (e, enemy, data) => {
			if (data.delta && !KDHelpless(enemy)
				&& ((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy)))) {
				let nearby = KDNearbyEnemies(enemy.x, enemy.y, e.dist).filter((en) => {
					return !KDHelpless(en)
						&& KDIsHumanoid(en);
				});
				if (nearby.length > 0) {
					enemy.hp -= e.power * data.delta;
				}
			}
		},
		"breakDownForDragonQueen": (e, enemy, data) => {
			if (data.delta && !KDHelpless(enemy)
				&& ((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy)))) {
				let nearby = KDNearbyEnemies(enemy.x, enemy.y, e.dist).filter((en) => {
					return !KDHelpless(en)
						&& en.Enemy.tags?.dragonqueen;
				});
				if (nearby.length > 0) {
					enemy.hp -= e.power * data.delta;
				}
			}
		},


		"ShopkeeperRescueAI": (e, enemy, data) => {
			// We heal nearby allies and self
			let player = KDPlayer();
			if (data.delta && !KDHelpless(enemy) && !KinkyDungeonIsDisabled(enemy) && KDEnemyHasFlag(enemy, "RescuingPlayer")
				&& ((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy)))) {
				KinkyDungeonSetEnemyFlag(enemy, "wander", 0);
				KinkyDungeonSetEnemyFlag(enemy, "failpath", 0);
				KinkyDungeonSetEnemyFlag(enemy, "genpath", 0);
				KinkyDungeonSetEnemyFlag(enemy, "longPath", 3);
				if (!e.chance || KDRandom() < e.chance) {
					if (!KDIsPlayerTethered(KinkyDungeonPlayerEntity)) {
						// Apply eager buff to make the shopkeeper fast
						KDApplyBuffToEntity(enemy, KDSpeedy);
						// Go to leash the player
						enemy.gx = KinkyDungeonPlayerEntity.x;
						enemy.gy = KinkyDungeonPlayerEntity.y;
						KDUpdateMoveToEntity(enemy);
						if (KDistChebyshev(enemy.x - KinkyDungeonPlayerEntity.x, enemy.y - KinkyDungeonPlayerEntity.y) < 1.5) {
							// Attach leash
							let newAdd = KinkyDungeonGetRestraint({ tags: ["leashing"] }, 0, 'grv');
							if (newAdd) {
								KinkyDungeonAddRestraintIfWeaker(newAdd, 0, true, undefined, false, false, undefined, "Prisoner");
							}
							if (KinkyDungeonAttachTetherToEntity(2.5, enemy, player)) {
								KinkyDungeonSendTextMessage(9, TextGet("KDShopkeeperLeash"), KDBaseWhite, 4);
							}
						}
					} else if (KDIsPlayerTetheredToEntity(player, enemy)) {
						KinkyDungeonSetEnemyFlag(enemy, "NoFollow", 3);
						// Drag the player to the start position
						enemy.gx = KDMapData.StartPosition.x;
						enemy.gy = KDMapData.StartPosition.y;
						if (KDistChebyshev(enemy.x - KDMapData.StartPosition.x, enemy.y - KDMapData.StartPosition.y) < 1.5
							&& KDistChebyshev(enemy.x - KinkyDungeonPlayerEntity.x, enemy.y - KinkyDungeonPlayerEntity.y) < 2.5) {
							AIData.defeat = true;
							KDCustomDefeat = "ShopkeeperRescue";
							KDCustomDefeatEnemy = enemy;
						}
					}
					return true;
				}
			}
		},
		"dollmakerMissiles": (e, enemy, data) => {
			if (data.delta && ((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy)))) {
				if (!e.chance || KDRandom() < e.chance) {
					let player = KinkyDungeonPlayerEntity;
					if (!KDHelpless(enemy) && !KDEnemyHasFlag(enemy, "dollmakerMissiles") && enemy.aware && KDHostile(enemy) && KDistEuclidean(enemy.x - player.x, enemy.y - player.y) > 2.5) {
						let origins = [
							{ x: player.x + e.dist, y: player.y },
							{ x: player.x - e.dist, y: player.y },
							{ x: player.x, y: player.y + e.dist },
							{ x: player.x, y: player.y - e.dist },
							{ x: player.x + e.dist, y: player.y + e.dist },
							{ x: player.x + e.dist, y: player.y - e.dist },
							{ x: player.x - e.dist, y: player.y + e.dist },
							{ x: player.x - e.dist, y: player.y - e.dist },
							{ x: player.x + e.dist, y: player.y + e.dist / 2 },
							{ x: player.x + e.dist, y: player.y - e.dist / 2 },
							{ x: player.x - e.dist, y: player.y + e.dist / 2 },
							{ x: player.x - e.dist, y: player.y - e.dist / 2 },
							{ x: player.x + e.dist / 2, y: player.y + e.dist },
							{ x: player.x + e.dist / 2, y: player.y - e.dist },
							{ x: player.x - e.dist / 2, y: player.y + e.dist },
							{ x: player.x - e.dist / 2, y: player.y - e.dist },
						];


						origins = origins.filter((origin) => {
							return KinkyDungeonNoEnemy(origin.x, origin.y)
								&& KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(origin.x, origin.y))
								&& KinkyDungeonCheckPath(origin.x, origin.y, player.x, player.y, true, false, 1);
						});
						let finalorigin = [];
						for (let i = 0; i < e.count; i++) {
							let index = Math.floor(KDRandom() * origins.length);
							if (origins[index]) {
								finalorigin.push(origins[index]);
								origins.splice(index, 1);
							}
						}
						for (let origin of finalorigin) {
							let spell = KinkyDungeonFindSpell(e.kind, true);
							let b = KinkyDungeonLaunchBullet(origin.x, origin.y,
								player.x, player.y,
								0.5, {
									noSprite: spell.noSprite, faction: "Ambush", name: spell.name, block: spell.block, volatile: spell.volatile, blockType: spell.blockType,
								volatilehit: spell.volatilehit,
								width: spell.size, height: spell.size, summon: spell.summon,
								targetX: player.x, targetY: player.y, cast: Object.assign({}, spell.spellcast),
								source: enemy.id, dot: spell.dot,
								bulletColor: spell.bulletColor, bulletLight: spell.bulletLight,
								bulletSpin: spell.bulletSpin,
								effectTile: spell.effectTile, effectTileDurationMod: spell.effectTileDurationMod,
								effectTileTrail: spell.effectTileTrail, effectTileDurationModTrail: spell.effectTileDurationModTrail, effectTileTrailAoE: spell.effectTileTrailAoE,
								passthrough: spell.noTerrainHit, noEnemyCollision: spell.noEnemyCollision, alwaysCollideTags: spell.alwaysCollideTags, nonVolatile: spell.nonVolatile, noDoubleHit: spell.noDoubleHit,
								pierceEnemies: spell.pierceEnemies, piercing: spell.piercing, events: spell.events,
								lifetime: (spell.bulletLifetime ? spell.bulletLifetime : 1000), origin: { x: origin.x, y: origin.y }, range: KDGetSpellRange(spell), hit: spell.onhit,
								damage: {
									evadeable: spell.evadeable, noblock: spell.noblock,
									ignoreshield: spell?.ignoreshield,
									shield_crit: spell?.shield_crit, // Crit thru shield
									shield_stun: spell?.shield_stun, // stun thru shield
									shield_freeze: spell?.shield_freeze, // freeze thru shield
									shield_bind: spell?.shield_bind, // bind thru shield
									shield_snare: spell?.shield_snare, // snare thru shield
									shield_slow: spell?.shield_slow, // slow thru shield
									shield_distract: spell?.shield_distract, // Distract thru shield
									shield_vuln: spell?.shield_vuln, // Vuln thru shield
									damage: spell.power, type: spell.damage, distract: spell.distract, distractEff: spell.distractEff, desireMult: spell.desireMult, bindEff: spell.bindEff, bind: spell.bind, bindType: spell.bindType, boundBonus: spell.boundBonus, time: spell.time, flags: spell.damageFlags
								},
								spell: spell
							}, false, enemy.x, enemy.y);
							b.visual_x = origin.x;
							b.visual_y = origin.y;
							let dist = KDistEuclidean(player.x - origin.x, player.y - origin.y);
							b.vy = 0.5 * (player.y - origin.y) / dist;
							b.vx = 0.5 * (player.x - origin.x) / dist;
						}

						if (finalorigin.length > 0) {
							KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/Missile.ogg", enemy);
							KinkyDungeonSetEnemyFlag(enemy, "dollmakerMissiles", e.time);
						}


					}
					return true;
				}
			}
		},
		"nurseAura": (e, enemy, data) => {
			// We heal nearby allies and self
			if (data.delta && KinkyDungeonCanCastSpells(enemy) && ((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy)))) {
				if (!e.chance || KDRandom() < e.chance) {
					let nearby = KDNearbyNeutrals(enemy.x, enemy.y, e.dist, enemy);
					for (let en of nearby) {
						if (en.hp > 0.52) en.hp = Math.min(en.hp + e.power, en.Enemy.maxhp);
					}
					return nearby?.length > 0;
				}
			}
		},
		"DragonRegen": (e, enemy, data) => {
			// We heal nearby allies and self
			if (data.delta && !KDHelpless(enemy) && ((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy)))) {
				if (KinkyDungeonPlayerTags.get("Furniture")) {
					enemy.hp = Math.min(enemy.hp + e.power, enemy.Enemy.maxhp);
				}
			}
		},

		"NatureSpiritAura": (e, enemy, data) => {
			// We heal nearby allies and self
			if (data.delta && KinkyDungeonCanCastSpells(enemy) && ((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy)))) {
				let near = [];
				if (!e.chance || KDRandom() < e.chance) {
					let nearby = KDNearbyEnemies(enemy.x, enemy.y, e.dist);
					for (let en of nearby) {
						if (KDFactionRelation(KDGetFaction(en), KDGetFaction(enemy)) > 0.05)
							if (((data.allied && KDAllied(enemy))
								|| (!data.allied && !KDAllied(enemy)))
							&& !(en?.Enemy?.regen < 0)
							&& en.hp > 0.52)
								KDHealNPC(en, e.power, -1);
					}
					near.push(...nearby);
				}
				let player = KinkyDungeonPlayerEntity;
				if (player.player && data.allied && KDistEuclidean(enemy.x - player.x, enemy.y - player.y) < e.dist) {
					KDChangeStamina("nature", "aura", "tick", e.power * e.mult, true, 0);
					near.push(player);
				}
				return near;
			}
		},


		"HolyOrbAura": (e, enemy, data) => {
			// We heal nearby allies and self
			if (data.delta && KinkyDungeonCanCastSpells(enemy)
				&& enemy.hp > 0
				&& ((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy)))) {
				if (!e.chance || KDRandom() < e.chance) {
					let nearby = KDNearbyEnemies(enemy.x, enemy.y, e.dist);
					for (let en of nearby) {
						if (en == enemy || en.Enemy.name != "HolyOrb") {
							if (((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy))) && en.hp > 0.52) en.hp = Math.min(en.hp + e.power, en.Enemy.maxhp);
						} else {
							en.hp = Math.max(en.hp - e.power, 0);
						}
					}
					return nearby;
				}
			}
		},

		"shadowDebuff": (_e, enemy, data) => {
			// We heal nearby allies and self
			if (((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy)))) {
				let light = KinkyDungeonBrightnessGet(enemy.x, enemy.y);
				if (light >= 4.5) {
					KDApplyBuffToEntity(enemy, {
						id: "ShadowDebuff1",
						aura: KDBaseRed,
						type: "MoveSpeed",
						duration: 1,
						power: -0.7,
						tags: ["speed"],
					});
					KDApplyBuffToEntity(enemy, {
						id: "ShadowDebuff2",
						aura: KDBaseRed,
						type: "AttackSpeed",
						duration: 1,
						power: -0.5,
						tags: ["speed"],
					});
				} else if (light > 3) {
					KDApplyBuffToEntity(enemy, {
						id: "ShadowDebuff1",
						aura: KDBaseRed,
						type: "MoveSpeed",
						duration: 1,
						power: -0.4,
						tags: ["speed"],
					});
				}
			}
		},
		"shadowDommeRefresh": (_e, enemy, _data) => {
			if (KinkyDungeonFlags.get("ShadowDommed")) {
				KinkyDungeonSetEnemyFlag(enemy, "wander", 0);
			}
		},
		"DroneNodeAura": (e, enemy, data) => {
			// We apply a buff to nearby allies, but not self
			if (data.delta && KinkyDungeonCanCastSpells(enemy) && ((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy)))) {
				if (!e.chance || KDRandom() < e.chance) {
					let nearby = KDNearbyNeutrals(enemy.x, enemy.y, e.dist, enemy);
					for (let en of nearby) {
						if (en.hp > 0.52 && KDMatchTags(["drone"], en)) {
							if ((en.Enemy.shield || 0) < e.power) {
								KDApplyBuffToEntity(en, {
									id: "DroneNodeShield",
									aura: KDBaseCyan, auraSprite: "EnergyShield",
									type: "MaxShield",
									duration: 3,
									power: e.power - (en.Enemy.shield || 0),
									player: false,
									enemies: true,
									tags: ["defense", "shield"],
								});
							}
							KDApplyBuffToEntity(en, {
								id: "DroneNodeShieldRegen",
								type: "ShieldRegenBG",
								duration: 3,
								power: e.power * e.mult,
								player: false,
								enemies: true,
								tags: ["defense", "shield"],
							});
							KDApplyBuffToEntity(en, {
								id: "DroneNodeSpeedBuff",
								type: "MoveSpeed",
								duration: 3,
								power: 0.5,
								player: false,
								enemies: true,
								tags: ["speed"],
							});
						}
					}
					return nearby;
				}
			}
		},
		"wolfShieldDroneAura": (e, enemy, data) => {
			// We apply a buff to nearby allies, but not self
			if (data.delta && KinkyDungeonCanCastSpells(enemy) && ((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy)))) {
				if (!e.chance || KDRandom() < e.chance) {
					let nearby = KDNearbyNeutrals(enemy.x, enemy.y, e.dist, enemy);
					for (let en of nearby) {
						if (en.hp > 0.52 && KDMatchTags(["nevermere", "wolfgirl", "alchemist", "dressmaker", "bountyhunter"], en)) {
							if ((en.Enemy.shield || 0) < e.power) {
								KDApplyBuffToEntity(en, {
									id: "WolfDroneShield",
									aura: KDBaseCyan, auraSprite: "EnergyShield",
									type: "MaxShield",
									duration: 3,
									power: e.power - (en.Enemy.shield || 0),
									player: false,
									enemies: true,
									tags: ["defense", "shield"],
								});
							}
							KDApplyBuffToEntity(en, {
								id: "WolfDroneShieldRegen",
								type: "ShieldRegenBG",
								duration: 3,
								power: e.power * e.mult,
								player: false,
								enemies: true,
								tags: ["defense", "shield"],
							});
						}
					}
					return nearby;
				}
			}
		},
		"maidforceHeadAura": (e, enemy, data) => {
			// We apply a buff to nearby allies, but not self
			if (data.delta && KinkyDungeonCanCastSpells(enemy) && ((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy)))
				&& KDistChebyshev(enemy.x - KinkyDungeonPlayerEntity.x, enemy.y - KinkyDungeonPlayerEntity.y) < 2.5) {
				if (!e.chance || KDRandom() < e.chance) {
					if (enemy.aware && KinkyDungeonAggressive(enemy) && (KDPlayerIsStunned() && !(KinkyDungeonStatFreeze > 0))) {
						KinkyDungeonPlayerEffect(KinkyDungeonPlayerEntity, "charm", { name: "MaidChastity", power: 2, damage: "charm" });
						return true;
					}
				}
			}
		},
		"bubbleBarrier": (e, enemy, data) => {
			if (data.delta && (enemy.aware || enemy.vp > 0.5 || e.always) && (e.always || KDNearbyEnemies(enemy.x, enemy.y, 1.5, enemy).length > 0 || KinkyDungeonAggressive(enemy)) && KinkyDungeonCanCastSpells(enemy) && ((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy)))) {
				if (!e.chance || KDRandom() < e.chance) {
					let count = e.power ? e.power : 1;
					let rad = e.aoe ? e.aoe : 1.5;
					let minrad = 0.5;
					for (let i = 0; i < count; i++) {
						let slots = [];
						for (let X = -Math.ceil(rad); X <= Math.ceil(rad); X++)
							for (let Y = -Math.ceil(rad); Y <= Math.ceil(rad); Y++) {
								if (Math.sqrt(X * X + Y * Y) <= rad && (!minrad || Math.sqrt(X * X + Y * Y) >= minrad)) {
									if ((enemy.x + X > 0 && enemy.y + Y > 0 && enemy.x + X < KDMapData.GridWidth && enemy.y + Y < KDMapData.GridHeight)
										&& KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(enemy.x + X, enemy.y + Y)))
										slots.push({ x: X, y: Y });
								}
							}

						if (slots.length > 0) {
							let slot = slots[Math.floor(KDRandom() * slots.length)];
							if (slot) {
								KinkyDungeonCastSpell(enemy.x + slot.x, enemy.y + slot.y, KinkyDungeonFindSpell("Bubbleexp", true), enemy, undefined, undefined);
							}
						}
						return slots;

					}
				}
			}
		},
		"electrifyLocal": (e, enemy, data) => {
			if (data.delta && (enemy.aware || enemy.vp > 0.5)
				&& (KDNearbyEnemies(enemy.x, enemy.y, 1.5, enemy).length > 0
					|| KinkyDungeonAggressive(enemy)) && KinkyDungeonCanCastSpells(enemy)
					&& ((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy)))) {
				if (!e.chance || KDRandom() < e.chance) {
					let count = e.power ? e.power : 1;
					let rad = e.aoe ? e.aoe : 1.5;
					let minrad = 0.5;
					for (let i = 0; i < count; i++) {
						let slots = [];
						for (let X = -Math.ceil(rad); X <= Math.ceil(rad); X++)
							for (let Y = -Math.ceil(rad); Y <= Math.ceil(rad); Y++) {
								if (Math.sqrt(X * X + Y * Y) <= rad && (!minrad || Math.sqrt(X * X + Y * Y) >= minrad)) {
									if ((enemy.x + X > 0 && enemy.y + Y > 0 && enemy.x + X < KDMapData.GridWidth && enemy.y + Y < KDMapData.GridHeight)
										&& KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(enemy.x + X, enemy.y + Y)))
										slots.push({ x: X, y: Y });
								}
							}

						if (slots.length > 0) {
							let slot = slots[Math.floor(KDRandom() * slots.length)];
							if (slot) {
								KinkyDungeonCastSpell(enemy.x + slot.x, enemy.y + slot.y, KinkyDungeonFindSpell("WitchElectrify", true), enemy, undefined, undefined);
							}
						}

						return slots;
					}
				}
			}
		},
		"ShadowBubbles": (e, enemy, data) => {
			if (e.time && KDEnemyHasFlag(enemy, e.type)) return;
			if (data.delta
				&& (enemy.aware || enemy.vp > 0.5)
				&& (KDNearbyEnemies(enemy.x, enemy.y, e.dist, enemy).length > 0 || KinkyDungeonAggressive(enemy))
				//&& KinkyDungeonCanCastSpells(enemy)
				&& ((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy)))) {
				if (!e.chance || KDRandom() < e.chance) {
					let count = e.power ? e.power : 1;
					let rad = e.aoe ? e.aoe : 1.5;
					let minrad = 0.5;
					let enemies = [...KDNearbyEnemies(enemy.x, enemy.y, e.dist, enemy)];
					if (KinkyDungeonAggressive(enemy) && KDistEuclidean(enemy.x - KinkyDungeonPlayerEntity.x, enemy.y - KinkyDungeonPlayerEntity.y) <= e.aoe) {
						enemies.unshift(KinkyDungeonPlayerEntity);
					}
					let currentCount = 0;
					for (let en of enemies) {
						for (let i = 0; i < count; i++) {
							let slots = [];
							for (let X = -Math.ceil(rad); X <= Math.ceil(rad); X++)
								for (let Y = -Math.ceil(rad); Y <= Math.ceil(rad); Y++) {
									if (Math.sqrt(X * X + Y * Y) <= rad && (!minrad || Math.sqrt(X * X + Y * Y) >= minrad)) {
										if ((en.x + X > 0 && en.y + Y > 0 && en.x + X < KDMapData.GridWidth && en.y + Y < KDMapData.GridHeight)
											&& KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(en.x + X, en.y + Y))
											&& KinkyDungeonBrightnessGet(en.x + X, en.y + Y) < KDShadowThreshold * 2
											&& KinkyDungeonCheckPath(en.x + X, en.y + Y, en.x, en.y, true, false, 1)
										)
											slots.push({ x: X, y: Y });
									}
								}

							if (slots.length > 0) {
								let slot = slots[Math.floor(KDRandom() * slots.length)];
								if (slot) {
									if (e.time)
										KinkyDungeonSetEnemyFlag(enemy, e.type, e.time);
									KinkyDungeonCastSpell(en.x, en.y, KinkyDungeonFindSpell(e.spell, true), undefined, undefined, undefined,
										KDGetFaction(enemy), {
										xx: en.x + slot.x,
										yy: en.y + slot.y,
									}
									);
									currentCount += 1;
									if (currentCount >= count) return;
								}
							}

						}
					}
					
				}
			}
		},
		// Simple spell checkerboard pattern
		"spellX": (e, enemy, data) => {
			// reduced the amount of spam from bear traps by making the always block conditional on some other things
			if (data.delta
				&& ((e.always && KDHostile(enemy) && KDRandom() < 0.25) || ((enemy.aware || enemy.vp > 0.5) && KDEnemyHasFlag(enemy, "aggression")))
				&& ((e.always && KDHostile(enemy) && KDRandom() < 0.25) || KDNearbyEnemies(enemy.x, enemy.y, 1.5, enemy).length > 0 || KinkyDungeonAggressive(enemy))
				&& KinkyDungeonCanCastSpells(enemy)
				&& ((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy)))) {
				if (!KDEnemyHasFlag(enemy, e.spell + "spellXCD") && (!e.chance || KDRandom() < e.chance)) {
					let slots = [];
					if (KDEnemyHasFlag(enemy, e.spell + "spellXAlt")) {
						slots = [{ x: -1, y: -1 }, { x: 1, y: -1 }, { x: 1, y: 1 }, { x: -1, y: 1 }];
						KinkyDungeonSetEnemyFlag(enemy, e.spell + "spellXAlt", 0);
					} else {
						slots = [{ x: -1, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
						KinkyDungeonSetEnemyFlag(enemy, e.spell + "spellXAlt", -1);
					}
					slots = slots.filter((slot) => {
						return (enemy.x + slot.x > 0 && enemy.y + slot.y > 0 && enemy.x + slot.x < KDMapData.GridWidth && enemy.y + slot.y < KDMapData.GridHeight)
							&& KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(enemy.x + slot.x, enemy.y + slot.y));
					});
					KinkyDungeonSetEnemyFlag(enemy, e.spell + "spellXCD", e.time);
					if (slots.length > 0) {
						let cnt = 0;
						for (let S of slots) {
							let slot = e.count ? slots[Math.floor(KDRandom() * slots.length)] : S;
							KinkyDungeonCastSpell(enemy.x + slot.x, enemy.y + slot.y, KinkyDungeonFindSpell(e.spell, true), enemy, undefined, undefined);
							cnt += 1;
							if (cnt >= e.count) break;
						}
					}
				}
			}
		},
		"createEffectTile": (e, enemy, data) => {
			if (data.delta && ((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy)))) {
				if (!e.chance || KDRandom() < e.chance) {
					let count = e.power ? e.power : 1;
					let rad = e.aoe ? e.aoe : 1.5;
					let minrad = e.dist;
					let slotss = [];
					for (let i = 0; i < count; i++) {
						let slots = [];
						for (let X = -Math.ceil(rad); X <= Math.ceil(rad); X++)
							for (let Y = -Math.ceil(rad); Y <= Math.ceil(rad); Y++) {
								if (Math.sqrt(X * X + Y * Y) <= rad && (!minrad || Math.sqrt(X * X + Y * Y) >= minrad)) {
									if ((enemy.x + X > 0 && enemy.y + Y > 0 && enemy.x + X < KDMapData.GridWidth && enemy.y + Y < KDMapData.GridHeight)
										&& KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(enemy.x + X, enemy.y + Y)))
										slots.push({ x: X, y: Y });
								}
							}

						if (slots.length > 0) {
							let slot = slots[Math.floor(KDRandom() * slots.length)];
							if (slot) {
								KDCreateEffectTile(enemy.x + slot.x, enemy.y + slot.y, {
									name: e.kind,
									duration: e.time,
								}, e.variance);
							}
						}

						slotss.push(...slots);
					}
					
					return slotss;
				}
			}
		},
		"createWater": (e, enemy, data) => {
			if (data.delta && !(enemy.freeze > 0) && ((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy)))) {
				if (!e.chance || KDRandom() < e.chance) {
					let count = e.power ? e.power : 1;
					let rad = e.aoe ? e.aoe : 1.5;
					let minrad = e.dist;
					let slotss = [];
					for (let i = 0; i < count; i++) {
						let slots = [];
						for (let X = -Math.ceil(rad); X <= Math.ceil(rad); X++)
							for (let Y = -Math.ceil(rad); Y <= Math.ceil(rad); Y++) {
								if (Math.sqrt(X * X + Y * Y) <= rad && (!minrad || Math.sqrt(X * X + Y * Y) >= minrad)) {
									if ((enemy.x + X > 0 && enemy.y + Y > 0 && enemy.x + X < KDMapData.GridWidth && enemy.y + Y < KDMapData.GridHeight)
										&& KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(enemy.x + X, enemy.y + Y)))
										slots.push({ x: X, y: Y });
								}
							}

						if (slots.length > 0) {
							let slot = slots[Math.floor(KDRandom() * slots.length)];
							if (slot) {
								KDCreateEffectTile(enemy.x + slot.x, enemy.y + slot.y, {
									name: "Water",
									duration: 12,
								}, 8);
							}
						}

					
						slotss.push(...slots);
					}
					
					return slotss;
				}
			}
		},
		"createIce": (e, enemy, data) => {
			if (data.delta && !(enemy.freeze > 0) && ((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy)))) {
				if (!e.chance || KDRandom() < e.chance) {
					let count = e.power ? e.power : 1;
					let rad = e.aoe ? e.aoe : 1.5;
					let minrad = e.dist;
					let slotss = [];
					for (let i = 0; i < count; i++) {
						let slots = [];
						for (let X = -Math.ceil(rad); X <= Math.ceil(rad); X++)
							for (let Y = -Math.ceil(rad); Y <= Math.ceil(rad); Y++) {
								if (Math.sqrt(X * X + Y * Y) <= rad && (!minrad || Math.sqrt(X * X + Y * Y) >= minrad)) {
									if ((enemy.x + X > 0 && enemy.y + Y > 0 && enemy.x + X < KDMapData.GridWidth && enemy.y + Y < KDMapData.GridHeight)
										&& KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(enemy.x + X, enemy.y + Y)))
										slots.push({ x: X, y: Y });
								}
							}

						if (slots.length > 0) {
							let slot = slots[Math.floor(KDRandom() * slots.length)];
							if (slot) {
								KDCreateEffectTile(enemy.x + slot.x, enemy.y + slot.y, {
									name: "Ice",
									duration: 6,
								}, 4);
							}
						}

					
						slotss.push(...slots);
					}
					
					return slotss;
				}
			}
		},
		"ApplyConductionAoE": (e, enemy, data) => {
			if (data.delta > 0 && ((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy)))) {
				let changes: Record<string, any> = { duration: 1 };
				let enemies = KDNearbyEnemies(enemy.x, enemy.y, e.aoe);
				for (let entity of enemies) {
					if (!entity.buffs) entity.buffs = {};
					KDApplyBuffToEntity(entity, KDConduction, changes);
				}
				if (KDistEuclidean(enemy.x - KinkyDungeonPlayerEntity.x, enemy.y - KinkyDungeonPlayerEntity.y) < e.aoe) {
					KDApplyBuffToEntity(KinkyDungeonPlayerEntity, KDConduction, changes);
					return [KinkyDungeonPlayerEntity, ...enemies];
				} else return enemies;
			}
		},
		"CastSpellNearbyEnemy": (e, enemy, data) => {
			if (data.delta > 0 && ((data.allied && KDAllied(enemy)) || (!data.allied && !KDAllied(enemy)))) {
				let enemies = KDNearbyEnemies(enemy.x, enemy.y, e.aoe).filter((enemy2) => {
					return (KDHostile(enemy2) || (enemy.x == enemy2.x && enemy.y == enemy2.y && KDFactionRelation(KDGetFaction(enemy2), KDGetFaction(enemy)) < 0.5));
				});
				if (e.player
					&& KDistEuclidean(enemy.x - KinkyDungeonPlayerEntity.x, enemy.y - KinkyDungeonPlayerEntity.y) < e.aoe
					&& KDFactionHostile(KDGetFaction(enemy), "Player")) {
					enemies.push(KinkyDungeonPlayerEntity);
				}
				if (enemies.length > 0) {
					let enemy2 = enemies[Math.floor(KDRandom() * enemies.length)];
					KinkyDungeonCastSpell(enemy2.x, enemy2.y, KinkyDungeonFindSpell(e.spell, true), undefined, undefined, undefined, KDGetFaction(enemy));
				}
				return enemies;
			}
		},
	},
};

/**
 * @param Event
 * @param e
 * @param enemy
 * @param data
 */
function KinkyDungeonHandleEnemyEvent(Event: string, e: KinkyDungeonEvent, enemy: entity, data: any) {
	if (Event === e.trigger && KDEventMapEnemy[e.dynamic ? "dynamic" : Event] && KDEventMapEnemy[e.dynamic ? "dynamic" : Event][e.type]) {
		if (KDCheckCondition(e, data))
			KDEventMapEnemy[e.dynamic ? "dynamic" : Event][e.type](e, enemy, data);
	}
}



/** Return true to end the listener */
let KDEventMapListener: Record<string, Record<string, Record<string, (listener: string, data: any, listenerdata: any) => boolean | void>>> = {
	SpeciesChecker: {
		tick: {
			checkSpecies: (listener: string, data: any) => {
				if (KinkyDungeonCurrentTick > 3 && !KDGameData.CurrentDialog) {
					if (KinkyDungeonStatsChoice.get("SpeciesDoll") && !KinkyDungeonPlayer.Appearance.some((item) => {
						return item.Model?.Categories.includes("DollBody")
					})) {
						KDStartDialog("DollNotification");
					}
					

					return true; // end listener
				}
			}
		},
	},
}

let KDEventMapGeneric: Record<string, Record<string, (e: string, data: any) => void>> = {
	"inventoryTooltip": {
		"stamdmg": (e, data) => {
			if (data.item && data.item.type == Weapon && KDWeapon(data.item)?.stam50mult) {

				data.extraLines.push(TextGet("KDStamDmgBonus")
					.replace("AMNT", KDWeapon(data.item).stam50mult + ""));
				data.extraLineColor.push(KDBookText); // e.color || KDBaseWhite
				let bg = KDBaseBlack;
				if (!KDToggles.SpellBook) {
					let col = DrawHexToRGB(bg);
					bg = `rgba(${col.r / 2}, ${col.g / 2}, ${col.b / 2}, 0.5)`;
				}
				data.extraLineColorBG.push(bg);
			}
		},
	},
	
	"changeStamina": {
		"corset": (e, data) => {
			if (KDGameData.CorsetPowerEffective > 0) {
				let capMult = 1 - (KDGameData.CorsetPowerEffective * KDCorsetSPReductionMult(data.player));
				if (data.Cap > 0 && data.regen)
					data.Cap *= capMult;
			}
		},
	},
	"perkOrb": {
		"Cursed": (_e, data) => {
			if (data?.perks?.includes("Cursed")) {
				for (let rep of Object.keys(KinkyDungeonShrineBaseCosts)) {
					KinkyDungeonChangeRep(rep, 0);
				}
			}
		},
	},
	"stun": {
		/** Unstoppable, unflinching, relentless */
		"unstp": (_e, data) => {
			KDStunResist(data);
		},
	},
	"freeze": {
		/** Unstoppable, unflinching, relentless */
		"unstp": (_e, data) => {
			KDStunResist(data);
		},
	},
	"bind": {
		/** Unstoppable, unflinching, relentless */
		"unstp": (_e, data) => {
			KDStunResist(data);
		},
	},

	"teleport": {
		"TeleportPlate": (_e, data) => {
			if (data?.bullet?.bullet?.spell?.nonmagical) return;
			// Creates a wire spark if teleported on
			let etiles = KDGetEffectTiles(data.x, data.y);
			if (etiles) {
				let tilesFiltered = Object.values(etiles)?.filter((tile) => {
					return tile.tags?.includes("teleportwire");
				});
				if (tilesFiltered.length > 0) {
					KDCreateEffectTile(data.x, data.y, {
						name: "WireSparks",
						duration: 2,
					}, 0);
					KinkyDungeonSendTextMessage(10, TextGet("KDTeleportPlateReact"), KDBaseLightBlue, 1);
				}
			}

		},
		"TeleportPlateMana": (_e, data) => {
			if (data?.bullet?.bullet?.spell?.nonmagical) return;
			// Creates a wire spark if teleported on
			let etiles = KDGetEffectTiles(data.x, data.y);
			if (etiles) {
				let count = 5;
				let tilesFiltered = Object.values(etiles)?.filter((tile) => {
					return tile.tags?.includes("teleportcrystal");
				});
				if (tilesFiltered.length > 0) {
					if (data.entity.player) {
						KDChangeMana(data.x + ',' + data.y, "map", "teleport", -20, false, undefined, true, true);
						let restraintToAdd = KinkyDungeonGetRestraint({
							tags: ["ropeMagicStrong"]
						}, KDGetEffLevel() + 10, KDCurrIndex(),
							true, "Gold", false, false, false);

						if (restraintToAdd) {
							KinkyDungeonAddRestraintIfWeaker(restraintToAdd, 10, true, "Gold", true, false, undefined, "Observer", true);
							if (count > 1)
								for (let i = 1; i < (count || 1); i++) {
									restraintToAdd = KinkyDungeonGetRestraint({
										tags: ["ropeMagicStrong"]
									}, KDGetEffLevel() + 10, KDCurrIndex(),
										true, "Gold", false, false, false);
									if (restraintToAdd) KinkyDungeonAddRestraintIfWeaker(restraintToAdd, 10, true, "Gold", true, false, undefined, "Observer", true);
								}
						}
					} else {
						KDTieUpEnemy(
							data.entity,
							10, "Magic", undefined, true,
						);
						KDSilenceEnemy(data.entity, 12);
					}
					KinkyDungeonSendTextMessage(10, TextGet("KDTeleportPlateManaReact"), KDBaseLightBlue, 1);
				}
			}

		},


	},
	"beforeGetSpawnBoxes": {
		"hellFloor": (_e, data) => {
			if (KDIsHellFloor() && data.priority <= 8) {
				data.priority = 8;
				data.spawnBoxes = [
					{requiredTags: ["boss"], tags: [], currentCount: 0, maxCount: 0.12},
					{requiredTags: ["miniboss"], tags: [], currentCount: 0, maxCount: 0.2},
					{requiredTags: ["elite"], tags: [], currentCount: 0, maxCount: 0.2},
					{requiredTags: ["minor"], tags: [], currentCount: 0, maxCount: 0.18},
				];
			}			
		},
	},
	"getSpawnBoxes": {
		"hellFloor": (_e, boxdata) => {
			if (KDIsHellFloor() && boxdata.priority <= 8) {
				if (boxdata.MapMod) {
					boxdata.priority = 8;
					let mapMod = KDMapMods[boxdata.MapMod];
					if (mapMod && mapMod.spawnBoxes) {
						for (let m of mapMod.spawnBoxes) {
							boxdata.spawnBoxes.push(Object.assign({}, m));
						}
					}
				} else if (boxdata.randomFactions) {
					boxdata.priority = 8;
					for (let rf of boxdata.randomFactions) {
						if (rf != undefined) {
							boxdata.spawnBoxes.push({ignoreAllyCount: true,
								requiredTags: [KinkyDungeonFactionTag[rf]], filterTags: ["boss", "miniboss"],
								tags: [KinkyDungeonFactionTag[rf]], currentCount: 0, maxCount: 0.1, bias: rf == boxdata.factionEnemy ? 2 : 1});
							boxdata.spawnBoxes.push({ignoreAllyCount: true,
								requiredTags: ["miniboss", KinkyDungeonFactionTag[rf]],
								tags: [KinkyDungeonFactionTag[rf]], currentCount: 0, maxCount: 0.1, bias: rf == boxdata.factionEnemy ? 2 : 1});
							boxdata.spawnBoxes.push({ignoreAllyCount: true,
								requiredTags: ["boss", KinkyDungeonFactionTag[rf]],
								tags: [KinkyDungeonFactionTag[rf]], currentCount: 0, maxCount: 0.04, bias: rf == boxdata.factionEnemy ? 2 : 1});
						}
					}
				}
				boxdata.MapMod = null;
				boxdata.randomFactions = null;
			}			
		},
	},

	
	"beforeTeleport": {
		"NoTeleportPlate": (_e, data) => {
			if (data?.bullet?.bullet?.spell?.nonmagical) return;
			if (!data.cancel && data.entity) {
				// Creates a wire spark if teleported on
				let etiles = KDGetEffectTiles(data.entity.x, data.entity.y);
				if (etiles) {
					let tilesFiltered = Object.values(etiles)?.filter((tile) => {
						return tile.tags?.includes("blockteleport");
					});
					if (tilesFiltered.length > 0) {
						data.cancel = true;
						KinkyDungeonSendEvent("blockTeleport", data);
						KinkyDungeonSendTextMessage(10, TextGet("KDNoTeleportPlateReact"), KDBaseLightBlue, 1);
					}
				}
			}
		},
	},
	"blockTeleport": {
		"NoTeleportPlate": (_e, data) => {
			if (data?.bullet?.bullet?.spell?.nonmagical) return;
			if (data.entity) {
				// Creates a wire spark if teleported on
				let etiles = KDGetEffectTiles(data.entity.x, data.entity.y);
				if (etiles) {
					let tilesFiltered = Object.values(etiles)?.filter((tile) => {
						return tile.tags?.includes("blockteleportwire");
					});
					if (tilesFiltered.length > 0) {
						KDCreateEffectTile(data.entity.x, data.entity.y, {
							name: "WireSparks",
							duration: 2,
						}, 0);
					}
				}
			}
		},
	},

	"attackCost": {
		"ReplacePerks": (_e: string, data: { attackData: damageInfo, attackCost: number, target: entity }) => {
			if (isUnarmed(KinkyDungeonPlayerDamage)) {
				if (KinkyDungeonStatsChoice.get("UnarmedSuck")) {
					data.attackCost *= 2;
				}
			}
		},


	},

	"beforePlayerLaunchAttack": {
		"ReplacePerks": (_e: string, data: { attackData: damageInfo, attackCost: number, target: entity }) => {
			if ((!KinkyDungeonPlayerDamage.name || KinkyDungeonPlayerDamage.name == "Unarmed")
				&& KinkyDungeonPlayerDamage.unarmed
				&& KDIsHumanoid(data.target)) {
				if (!KinkyDungeonIsArmsBound()) {
					if (KinkyDungeonStatsChoice.get("UnarmedGrope")) { data.attackData.type = "grope"; data.attackData.sfx = "Damage"; }
					else if (KinkyDungeonStatsChoice.get("UnarmedPain")) { data.attackData.type = "pain"; data.attackData.sfx = "Slap" }
					else if (KinkyDungeonStatsChoice.get("UnarmedTickle")) { data.attackData.type = "tickle"; data.attackData.sfx = "Tickle"; }
					data.attackData.tease = true;
				} else KinkyDungeonSendActionMessage(7, TextGet("KDKick"), "#ffaa88", 1, true);



			}
			if (isUnarmed(KinkyDungeonPlayerDamage)) {
				if (KinkyDungeonStatsChoice.get("UnarmedSuck")) {
					data.attackData.damage *= 0.5;
				}
			}
		},
	},
	"calcEnemyTags": {
		"perkTags": (_e, data) => {
			// This event adds tags to enemy tag determination based on perk prefs
			if (KinkyDungeonStatsChoice.get("TapePref")) data.tags.push("tapePref");
			else if (KinkyDungeonStatsChoice.get("TapeOptout")) data.tags.push("tapeOptout");
			if (KinkyDungeonStatsChoice.get("SlimePref")) data.tags.push("slimePref");
			else if (KinkyDungeonStatsChoice.get("SlimeOptout")) data.tags.push("slimeOptout");
			if (KinkyDungeonStatsChoice.get("BubblePref")) data.tags.push("bubblePref");
			else if (KinkyDungeonStatsChoice.get("BubbleOptout")) data.tags.push("bubbleOptout");
			if (KinkyDungeonStatsChoice.get("NovicePet")) data.tags.push("petPref");
			else if (KinkyDungeonStatsChoice.get("NoPet")) data.tags.push("petOptout");
			if (KinkyDungeonStatsChoice.get("Less_Tickle")) data.tags.push("Less_Tickle");
			if (KinkyDungeonStatsChoice.get("Estim")) data.tags.push("Estim");
			
			
		}
	},
	"postMapgen": {
		"resetDollRoom": (_e, _data) => {
			//if (!KDGameData.RoomType || !(alts[KDGameData.RoomType].data?.dollroom)) {
			//KDGameData.DollRoomCount = 0;
			//}
		}
	},
	"orgasm": {
		"tickNeeds": (_e, data) => {
			KDNeedsOrgasm(data);
		}
	},
	"playSelf": {
		"tickNeeds": (_e, data) => {
			KDNeedsPlaySelf(data);
		}
	},
	"edge": {
		"tickNeeds": (_e, data) => {
			KDNeedsEdge(data);
		}
	},
	"deny": {
		"tickNeeds": (_e, data) => {
			KDNeedsDeny(data);
		}
	},
	"defeat": {
		"dollRoomRemove": (_e, _data) => {
			// Removes the excess dollsmiths that are spawned when you escape the dollroom
			if (KDGameData.RoomType && KinkyDungeonAltFloor(KDGameData.RoomType).data?.dollroom) {
				for (let en of KDMapData.Entities) {
					if (en.Enemy.tags.dollsmith) {
						en.noDrop = true;
						en.hp = 0;
						KDClearItems(en);
					}
				}
			}
		}
	},
	"beforeStairCancelFilter": {
		"PerkRoom": (_e, data) => {
			if (data.force) return;
			if (!data.cancelfilter && data.altRoom?.requireJourneyTarget) data.cancelfilter = "JourneyChoice";
		},
	},
	"beforeHandleStairs": {
		"resetDollRoom": (_e, data) => {
			if (KDGameData.RoomType && KinkyDungeonAltFloor(KDGameData.RoomType).data?.dollroom) {
				KDGameData.DollRoomCount += 1;
				if (KDGameData.DollRoomCount >= 3) {
					// Allow player to pass unless returning to previous
					if (KinkyDungeonFlags.get("NoDollRoomBypass")) {
						data.overrideProgression = true;
						data.overrideRoomType = true;
						let journeySlot = KDGameData.JourneyMap[KDGameData.JourneyX + ',' + KDGameData.JourneyY];
						if (journeySlot) {
							data.roomType = journeySlot.RoomType;
							data.mapMod = journeySlot.MapMod;
						} else {
							data.roomType = "";
							data.mapMod = "";
						}
					}
				} else {
					data.overrideRoomType = true;
					data.overrideProgression = true;
					data.mapMod = "";
					data.roomType = "DollRoom";
				}

			}
		},
		"NoRepeatTunnels": (_e, data) => {
			// The player can never backtrack to a tunnel
			if (data.toTile == 'S' && data.tile?.RoomType == "PerkRoom") {
				data.overrideRoomType = true;
				let journeySlot = KDGameData.JourneyMap[KDGameData.JourneyX + ',' + KDGameData.JourneyY];
				if (journeySlot) {
					data.roomType = journeySlot.RoomType;
					data.mapMod = journeySlot.MapMod;
				} else {
					data.roomType = "";
					data.mapMod = "";
				}
			}
		},
		"endfloorfix": (_e, data) => {
			// Bugfix for a case that can happen 5.1 -> 5.2
			if (data.toTile == 'S' && data.tile?.RoomType == "Tunnel") {
				data.tile.RoomType = "";
			}
		},
		"Shop": (_e, data) => {
			// The player can never backtrack to a tunnel
			if (data.toTile == 'S' && data.tile?.RoomType == "JourneyFloor") {
				//data.overrideRoomType = true;
				data.tile.RoomType = "ShopStart";
			}
		},
	},
	"drawSGTooltip": {
		"goddessBonus": (_e, data) => {
			if (data.item && KDRestraint(data.item)?.shrine) {
				let bonus = KDGetItemGoddessBonus(data.item);

				if (bonus) {
					data.extraLines.push(TextGet("KDGoddessStat_" + (bonus > 0 ? "Bonus" : "Penalty")) + Math.round(100 * bonus) + "%");
					data.extraLineColor.push(KDGetPosNegColor(bonus));
				}
			}
		},
	},
	"playerMove": {
		"Conveyor": (_e, data) => {
			for (let player of [KinkyDungeonPlayerEntity]) {
				if (KinkyDungeonMapGet(player.x, player.y) == 'V' || (!data.willing && KinkyDungeonMapGet(player.x, player.y) == 'v'))
					KDConveyor(1, player.x, player.y, true);
			}

		},
		"noisyTerrain": (_e, data) => {
			if (data.sprint && !data.cancelmove) {
				let moves = [
					{ x: data.moveX, y: data.moveY, str: data.moveX + "," + data.moveY },
				];
				for (let m of moves)
					if (KinkyDungeonEffectTilesGet(m.str)) {
						for (let tile of Object.values(KinkyDungeonEffectTilesGet(m.str))) {
							if (tile.tags && tile.tags.includes("noisy")) {
								KinkyDungeonMakeNoise(5, m.x, m.y);
								KinkyDungeonSendTextMessage(3, TextGet("KDNoisyTerrain"), KDBaseOrange, 3, false, true);
							}
						}
					}
			}
		},
	},
	"beforeMove": {
		"changeFace": (e, intent) => {
			if (KDToggles.FlipPlayerAuto) {
				let movedelta = intent.x - KinkyDungeonPlayerEntity.x;
				if (movedelta > 0) {
					KDToggles.FlipPlayer = true;
				}
				else if (movedelta < 0) {
					KDToggles.FlipPlayer = false;
				}
			}
		}
	},
	"resetEventVar": {
		/**
		 * Helper event to clear out variables that are meant to always be reset every floor
		 * You can add your own event like this one
		 */
		"resetVars": (_e, _data) => {
			KDEventData.SlimeLevel = 0;
		},
	},
	"resetEventVarTick": {
		/**
		 * Helper event to clear out variables that are meant to always be reset every tick
		 * You can add your own event like this one
		 */
		"resetVars": (_e, data) => {
			KDEventData.ActivationsThisTurn = 0;
			KDEventData.CurseHintTick = false;
			if (KDEventData.SlimeLevel < 0)
				KDEventData.SlimeLevel = 0;
			KDEventData.SlimeLevelStart = KDEventData.SlimeLevel;
			if (KDAlertCD > 0) KDAlertCD -= data.delta;

			if (KinkyDungeonLastTurnAction != "Attack" && KDGameData.WarningLevel > 0) {
				if (KDRandom() < 0.25) KDGameData.WarningLevel -= data.delta;
				if (KDGameData.WarningLevel > 10) KDGameData.WarningLevel = 10;
			}
		},
	},
	"draw": {
		"HighProfile": (_e, data) => {
			if (!KinkyDungeonStatsChoice.get("HighProfile")) return;
			let altType = KDGetAltType(MiniGameKinkyDungeonLevel);
			if (altType && altType.spawns === false) return;
			for (let enemy of KDMapData.Entities) {
				if (KDEntityHasBuff(enemy, "HighValue")
					&& KinkyDungeonVisionGet(enemy.x, enemy.y) > 0
					//&& KDCanSeeEnemy(enemy)
				) {
					KDDraw(kdcanvas, kdpixisprites, enemy.id + "_hvtarg", KinkyDungeonRootDirectory + "UI/HighValueTarget.png",
						(enemy.visual_x - data.CamX - data.CamX_offset) * KinkyDungeonGridSizeDisplay,
						(enemy.visual_y - data.CamY - data.CamY_offset) * KinkyDungeonGridSizeDisplay,
						KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, undefined, {
						zIndex: 10,
					});
				}
			}

		},
		"QuestMarker": (_e, data) => {
			for (let enemy of KDMapData.Entities) {
				if (KDEnemyHasFlag(enemy, "questtarget") && KinkyDungeonVisionGet(enemy.x, enemy.y) > 0) {
					KDDraw(kdenemystatusboard, kdpixisprites, enemy.id + "_questtarg", KinkyDungeonRootDirectory + "UI/DollmakerTarget.png",
						(enemy.visual_x - data.CamX) * KinkyDungeonGridSizeDisplay,
						(enemy.visual_y - data.CamY) * KinkyDungeonGridSizeDisplay,
						KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, undefined, {
						zIndex: -5,
						tint: 0xE30022,
					});
				}
			}
		},
		"EscapeKillMarker": (_e, data) => {
			let escapeMethod = KDGetEscapeMethod(MiniGameKinkyDungeonLevel);
			if (escapeMethod != "Kill" && escapeMethod != "Miniboss") return;
			for (let enemy of KDMapData.Entities) {
				if (KDEnemyHasFlag(enemy, "killtarget") && KinkyDungeonVisionGet(enemy.x, enemy.y) > 0) {
					KDDraw(kdenemystatusboard, kdpixisprites, enemy.id + "_killtarg", KinkyDungeonRootDirectory + "UI/QuestTarget.png",
						(enemy.visual_x - data.CamX) * KinkyDungeonGridSizeDisplay,
						(enemy.visual_y - data.CamY) * KinkyDungeonGridSizeDisplay,
						KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, undefined, {
						zIndex: -5,
						tint: 0xE30022,
					});
				}
			}
		},
	},
	"drawminimap": {

		"QuestMarker": (_e, data) => {
			for (let enemy of KDMapData.Entities) {
				if (KDEnemyHasFlag(enemy, "questtarget")
					&& (enemy.x - data.x + .5) * data.scale > 0 && (enemy.y - data.y + .5) * data.scale > 0
					&& (enemy.x - data.x + .5) * data.scale < KDMinimapWidth() + 21 && (enemy.y - data.y + .5) * data.scale < KDMinimapHeight() + 21) {
					/*KDDraw(kdminimap, kdminimapsprites, enemy.id + "_questtargmm", KinkyDungeonRootDirectory + "UI/DollmakerTarget.png",
						(enemy.x - data.x - 1) * data.scale,
						(enemy.y - data.y - 1) * data.scale,
						data.scale * 2, data.scale * 2, undefined, {
							zIndex: 10,
						});*/
					kdminimap.lineStyle(3, 0);
					kdminimap.beginFill(0xE30022, 1.);
					kdminimap.drawCircle(
						(enemy.x - data.x + .5) * data.scale,
						(enemy.y - data.y + .5) * data.scale,
						data.scale / 2);
					kdminimap.endFill();
				}
			}

		},
		"EscapeKillMarker": (_e, data) => {
			let escapeMethod = KDGetEscapeMethod(MiniGameKinkyDungeonLevel);
			if (escapeMethod != "Kill" && escapeMethod != "Miniboss") return;
			for (let enemy of KDMapData.Entities) {
				if (KDEnemyHasFlag(enemy, "killtarget")
					&& (enemy.x - data.x + .5) * data.scale > 0 && (enemy.y - data.y + .5) * data.scale > 0
					&& (enemy.x - data.x + .5) * data.scale < KDMinimapWidth() + 21 && (enemy.y - data.y + .5) * data.scale < KDMinimapHeight() + 21) {
					kdminimap.lineStyle(3, 0);
					kdminimap.beginFill(0xE30022, 1.);
					kdminimap.drawCircle(
						(enemy.x - data.x + .5) * data.scale,
						(enemy.y - data.y + .5) * data.scale,
						data.scale / 2);
					kdminimap.endFill();
				}
			}
		},
	},

	/** Stuff that occurs after the quest stuff is generated */
	"postQuest": {
		/**
		 * Helper event to clear out flags that are meant to always be reset every floor
		 * You can add your own event like this one
		 */
		"resetFlags": (_e, _data) => {
			KinkyDungeonSetFlag("slept", 0);
		},
		/** Updates gold locks */
		"lockStart": (_e, _data) => {
			for (let tuple of KinkyDungeonAllRestraintDynamic()) {
				let inv = tuple.item;
				if (inv.lock && KDLocks[inv.lock] && KDLocks[inv.lock].levelStart) {
					KDLocks[inv.lock].levelStart(inv);
				}
			}
		},


		/** High Profile perk */
		"HighProfile": (_e, _data) => {
			if (!KinkyDungeonStatsChoice.get("HighProfile")) return;
			let altType = KDGetAltType(MiniGameKinkyDungeonLevel);
			if (altType && altType.spawns === false) return;
			// Select some enemies and make them high value
			let eligible = [];
			for (let enemy of KDMapData.Entities) {
				// Avoid stuff like minor rope snakes, summons, allies, immobile stuff, bosses, and prisoners
				if (enemy.Enemy.tags.leashing && !enemy.summoned && !enemy.lifetime && !enemy.Enemy.tags.stageBoss && !KDIsImmobile(enemy) && !KDEnemyHasFlag(enemy, "imprisoned") && !KDAllied(enemy) && (!enemy.Enemy.tags.minor || enemy.Enemy.bound)) {
					let chance = 0.1;
					if (!enemy.Enemy.tags.minor) {
						chance = 0.2;
					}
					if (enemy.Enemy.tags.elite) {
						chance = 0.4;
					}
					if (enemy.Enemy.tags.miniboss) {
						chance = 0.7;
					}
					if (enemy.Enemy.tags.boss) {
						chance = 1.0;
					}
					if (KDRandom() < chance) eligible.push(enemy);
				}
			}
			let maxHV = Math.max(KDMapData.Entities.length * 0.1, eligible.length * 0.5);
			for (let i = 0; i < maxHV && eligible.length > 0; i++) {
				let index = Math.floor(KDRandom() * eligible.length);
				let enemy = eligible[index];
				eligible.splice(index, 1);

				// Select this enemy
				KDMakeHighValue(enemy);
			}
		},
		/** For new game plus, we make the game harder by replacing basic enemies with harder ones */
		"NGPlusReplace": (_ev, _data) => {
			if (!KinkyDungeonNewGame) return;
			let chance = 1 - (0.8 ** KinkyDungeonNewGame);
			let bosschance = 1 - (0.9 ** KinkyDungeonNewGame);
			let regbuffchance = 1 - (0.95 ** KinkyDungeonNewGame);


			let entities: entity[] = Object.assign([], KDMapData.Entities);
			for (let e of entities) {
				if (!KDIsHumanoid(e)) continue;
				if (KDEnemyHasFlag(e, "NGPrep")) continue;
				KinkyDungeonSetEnemyFlag(e, "NGPrep", -1);
				if (KDRandom() < chance && !KDEntityHasBuff(e, "HighValue")) {
					let Enemy = null;
					if (KDHardModeReplace[e.Enemy.name]) Enemy = KinkyDungeonGetEnemyByName(KDHardModeReplace[e.Enemy.name]);
					if (Enemy) {
						KDRemoveEntity(e, undefined, undefined, undefined, undefined, undefined, true);
						e.Enemy = JSON.parse(JSON.stringify(Enemy));
						e.modified = true;
						KDAddEntity(e, undefined, undefined, true);

						if (!e.CustomName)
							KDProcessCustomPatron(Enemy, e, 0.2, true);
						KinkyDungeonSetEnemyFlag(e, "NoFollow", -1);
						KinkyDungeonSetEnemyFlag(e, "FollowMe", 0);
						let shop = KinkyDungeonGetShopForEnemy(e, false);
						if (shop) {
							KinkyDungeonSetEnemyFlag(e, "Shop", -1);
							KinkyDungeonSetEnemyFlag(e, shop, -1);
							KDSetShopMoney(e);
						}
						let loadout = KinkyDungeonGetLoadoutForEnemy(e, false);
						KDSetLoadout(e, loadout);
					}
					if (KDRandom() < bosschance || e.Enemy.tags.stageBoss) {
						let buff = KDGetByWeight(KDGetSpecialBuffList(e, ["NGP_Boss"]));
						if (buff) {
							KDSpecialBuffs[buff].apply(e, ["NGP_Boss"]);
						}

						e.Enemy = JSON.parse(JSON.stringify(e.Enemy));
						e.Enemy.power *= 1.5;
						e.Enemy.maxhp = e.Enemy.maxhp * 2;
						e.modified = true;
					} else if (KDRandom() < regbuffchance) {
						let buff = KDGetByWeight(KDGetSpecialBuffList(e, ["NGP_Reg"]));
						if (buff) {
							KDSpecialBuffs[buff].apply(e, ["NGP_Reg"]);
						}
					}
					e.hp = e.Enemy.maxhp;
				}


			}
		},
		"HardModeReplace": (_ev, _data) => {
			if (!KinkyDungeonStatsChoice.get("hardMode")) return;
			let multiplier = 0.05 + 0.95 * Math.min(1.5, KDGetEffLevel() / (KinkyDungeonMaxLevel - 1));

			let chance = 0.2 * multiplier;
			let bosschance = 0.3;
			let bosshpchance = 0.4 + 0.6 * multiplier;

			let boss = ["Hardmode_Boss"];
			let reg = ["Hardmode_Reg"];
			let hpmod = 1.0;

			if (KinkyDungeonStatsChoice.get("extremeMode")) {
				chance = 0.1 + 0.9 * multiplier;
				bosschance = 0.4;
				bosshpchance = 1.0;
				hpmod = 2.0;
				boss.push("ExtremeBoss", "Extreme");
				reg.push("ExtremeReg", "Extreme");
			}

			let entities: entity[] = Object.assign([], KDMapData.Entities);
			for (let e of entities) {
				if (!KDIsHumanoid(e)) continue;
				if (KDEnemyHasFlag(e, "HMrep")) continue;
				KinkyDungeonSetEnemyFlag(e, "HMrep", -1);

				if (KDRandom() < chance && !KDEntityHasBuff(e, "HighValue")) {
					let Enemy = null;
					if (KDHardModeReplace[e.Enemy.name] && KDRandom() < 0.5) Enemy = KinkyDungeonGetEnemyByName(KDHardModeReplace[e.Enemy.name]);
					if (Enemy) {
						KDRemoveEntity(e, undefined, undefined, undefined, undefined, undefined, true);
						e.Enemy = JSON.parse(JSON.stringify(Enemy));
						e.modified = true;
						KDAddEntity(e, undefined, undefined, true);

						if (!e.CustomName)
							KDProcessCustomPatron(Enemy, e, 0.2, true);
						KinkyDungeonSetEnemyFlag(e, "NoFollow", -1);
						KinkyDungeonSetEnemyFlag(e, "FollowMe", 0);
						let shop = KinkyDungeonGetShopForEnemy(e, false);
						if (shop) {
							KinkyDungeonSetEnemyFlag(e, "Shop", -1);
							KinkyDungeonSetEnemyFlag(e, shop, -1);
							KDSetShopMoney(e);
						}
						let loadout = KinkyDungeonGetLoadoutForEnemy(e, false);
						KDSetLoadout(e, loadout);
					}
					let bossBuff = false;
					if (KDRandom() < bosschance || e.Enemy.tags.stageBoss) {
						let buff = KDGetByWeight(KDGetSpecialBuffList(e, boss));
						if (buff) {
							KDSpecialBuffs[buff].apply(e, boss);
						}
						bossBuff = true;

						if (KDRandom() < bosshpchance) {
							e.Enemy = JSON.parse(JSON.stringify(e.Enemy));
							e.Enemy.power *= 1.5;
							e.Enemy.maxhp = Math.max(e.Enemy.maxhp * 2, e.Enemy.maxhp + hpmod * 1.0 * (1 + KDEnemyRank(e)));
							e.modified = true;
						}
					}
					if (!bossBuff || KinkyDungeonStatsChoice.get("extremeMode") || e.Enemy.tags.stageBoss) {
						let buff = KDGetByWeight(KDGetSpecialBuffList(e, reg));
						if (buff) {
							KDSpecialBuffs[buff].apply(e, reg);
						}
					}
					e.hp = e.Enemy.maxhp;
				} else {
					// Boring enemies have more hp
					e.Enemy = JSON.parse(JSON.stringify(e.Enemy));
					e.Enemy.maxhp = e.Enemy.maxhp + hpmod * 1.0 * (1 + KDEnemyRank(e));
					e.modified = true;

					e.hp = e.Enemy.maxhp;
				}


			}
		},

		"Watchpersistent": () => {
			KDPersistentWatch();
		}
	},
	"hit": {
		"StunBondage": (_e, data) => {
			if (data.player == KinkyDungeonPlayerEntity && data.restraintsAdded?.length > 0 && KinkyDungeonStatsChoice.has("StunBondage")) {
				KDStunTurns(data.restraintsAdded.length, false);
			}
		},
	},
	"boundBySpell": {
		"StunBondage": (_e, data) => {
			if (data.player == KinkyDungeonPlayerEntity && data.restraintsAdded?.length > 0 && KinkyDungeonStatsChoice.has("StunBondage")) {
				KDStunTurns(data.restraintsAdded.length, false);
			}
		},
	},
	"sleep": {
		/**
		 * Updates NPC escape
		 */
		"updateNPCEscape": (_e, _data) => {
			KDCollectionNPCEscapeTicks(12 + Math.floor(KDRandom() * 24));
		},
	},
	"afterChangeMap": {
		"TempFlagFloorTicksNeg": (_e, data) => {
			KinkyDungeonSetFlag("LeashToPrison", 0);
			if (KDGameData.TempFlagFloorTicks)
				for (let f of Object.entries(KDGameData.TempFlagFloorTicks)) {
					if (!KinkyDungeonFlags.get(f[0])) delete KDGameData.TempFlagFloorTicks[f[0]];
					else if (KDGameData.TempFlagFloorTicks[f[0]] < 0) {
						if (f[1] < -data.delta) KDGameData.TempFlagFloorTicks[f[0]] = KDGameData.TempFlagFloorTicks[f[0]] + data.delta;
						else {
							KinkyDungeonSetFlag(f[0], 0);
							delete KDGameData.TempFlagFloorTicks[f[0]];
						}
					}
				}
		},
	},
	"tickFlags": {
		"TempFlagFloorTicks": (_e, data) => {
			if (KDGameData.TempFlagFloorTicks)
				for (let f of Object.entries(KDGameData.TempFlagFloorTicks)) {
					if (!KinkyDungeonFlags.get(f[0])) delete KDGameData.TempFlagFloorTicks[f[0]];
					else if (KDGameData.TempFlagFloorTicks[f[0]] > 0) {
						if (f[1] > data.delta) KDGameData.TempFlagFloorTicks[f[0]] = KDGameData.TempFlagFloorTicks[f[0]] - data.delta;
						else {
							KinkyDungeonSetFlag(f[0], 0);
							delete KDGameData.TempFlagFloorTicks[f[0]];
						}
					}
				}
		},
		/**
		 * Updates failities
		 */
		"updateFac": (_e, _data) => {
			KDUpdateFacilities(1);
		},
		/**
		 * Updates NPC escape
		 */
		"updateNPCEscape": (_e, _data) => {
			KDCollectionNPCEscapeTicks(24 + Math.floor(KDRandom() * 36));
		},
		/**
		 * Resets the flags for playing with an NPC
		 */
		"updateNPCOpinionFlags": (_e, _data) => {
			let setIDs = {};

			for (let value of Object.values(KDGameData.Collection)) {
				if (KDCollHasFlag(value.id, "playOpin")) {
					KDSetIDFlag(value.id, "playOpin", 0);
					KDSetIDFlag(value.id, "PleasedRep", 0);
					setIDs[value.id] = true;
				}
			}
			for (let pers of Object.values(KDPersistentNPCs)) {
				if (!setIDs[pers.id]) {
					KDSetIDFlag(pers.id, "playOpin", 0);
					KDSetIDFlag(pers.id, "PleasedRep", 0);

					setIDs[pers.id] = true;
				}
			}
		},
		/** Reduce tightness by 1 per floor */
		"reduceTightness": (_e, data) => {
			if (MiniGameKinkyDungeonLevel > 0 && data?.altType?.tickFlags)
				for (let tuple of KinkyDungeonAllRestraintDynamic()) {
					let inv = tuple.item;
					if (inv.tightness > 0) {
						KinkyDungeonSendTextMessage(1, TextGet("KDTightnessFade")
							.replace("RSTRT", KDGetItemName(inv))
							, KDBaseWhite, 1);
						inv.tightness = Math.max(0, inv.tightness - 1);
					}
				}
		},
	},
	/*"calcDisplayDamage": {
		"BoostDamage": (e, data) => {
			if (KinkyDungeonStatMana >= KinkyDungeonStatMana * 0.999 && KinkyDungeonStatsChoice.has("GroundedInReality")) {
				data.buffdmg = Math.max(0, data.buffdmg + KinkyDungeonPlayerDamage.dmg * 0.3);
			}
		},
	},*/
	"playerAttack": {
		"trainHeels": (_e, data) => {
			if (KDHostile(data.enemy) && KDIsHumanoid(data.enemy)) {
				KDTickTraining("Heels", KDGameData.HeelPowerEffective > 0 && !(KDGameData.KneelTurns > 0), 
				KDGameData.HeelPower <= 0 && !KinkyDungeonGetRestraintItem("ItemBoots"), 1.5);
			}
		},
		"GroundedInReality": (_e, data) => {
			if (KinkyDungeonPlayerDamage && KinkyDungeonStatMana >= KinkyDungeonStatManaMax * 0.999 && KinkyDungeonStatsChoice.has("GroundedInReality")) {
				if (!data.miss && !data.disarm && data.targetX && data.targetY && data.enemy && KDHostile(data.enemy)) {
					KinkyDungeonDamageEnemy(data.enemy, {
						type: "electric",
						damage: (data.damage?.damage || KinkyDungeonPlayerDamage.damage || 0) * 0.3,
					}, false, false, undefined, undefined, KinkyDungeonPlayerEntity, undefined, undefined, data.vulnConsumed);
				}
			}
		},
	},
	"calcMultMana": {
		"ImmovableObject": (_e, data) => {
			if (KinkyDungeonStatWill >= KinkyDungeonStatWillMax * 0.90 && KinkyDungeonStatsChoice.has("ImmovableObject")) {
				if (data.spell && data.spell.tags && data.spell.tags.includes("buff") && data.spell.tags.includes("earth"))
					data.cost = data.cost * 0.5;
			}
		},
	},
	"canSprint": {
		"NovicePet": (_e, data) => {
			if (KinkyDungeonStatsChoice.has("NovicePet")) {
				if (KinkyDungeonPlayerTags.get("Petsuits")) {
					data.mustStand = false;
				} else if (KinkyDungeonFlags.get("NovicePet3")) {
					data.canSprint = false;
				}
			}
		}
	},
	"tick": {
		"biggerGags": (_e, _data) => {
			if (_data.delta > 0 && KinkyDungeonStatsChoice.get("BiggerGags") && KDRandom() < 0.2) {
				let item = KinkyDungeonGetRestraintItem("ItemMouth");
				if (item) {
					let gags = KDDynamicLinkList(item, true).filter((inv) => {
						return !!KDRestraint(inv)?.biggerVersion;
					});
					if (gags.length > 0) {
						let gag = gags[Math.floor(gags.length * KDRandom())];
						if (gag) {
							KinkyDungeonSendTextMessage(10, TextGet("KDPerkGagSizeIncrease")
								.replace("ITMN1", KDGetItemName(gag))
								.replace("ITMN2", KDGetItemNameString(KDRestraint(gag).biggerVersion)),
								KDBaseYellow, 2);
							KDChangeRestraintType(gag, Restraint, KDRestraint(gag).biggerVersion);
						}
					}
				}
			}
		},
		"trainHeels": (_e, _data) => {
			if (KinkyDungeonLastAction == "Move" && !(KDGameData.KneelTurns > 0)) {
				let danger = KinkyDungeonInDanger();
				let amt = 0.01;
				let mult = (
					(KinkyDungeonLeashingEnemy() && KDIsPlayerTetheredToLocation(KinkyDungeonPlayerEntity, KinkyDungeonLeashingEnemy().x, KinkyDungeonLeashingEnemy().y, KinkyDungeonLeashingEnemy()))
					||
					(KinkyDungeonJailGuard() && KDIsPlayerTetheredToLocation(KinkyDungeonPlayerEntity, KinkyDungeonJailGuard().x, KinkyDungeonJailGuard().y, KinkyDungeonJailGuard()))
				) ? 1.5 : 1;
				mult *= 0.9 + 0.1 * (Math.max(1, KDGameData.HeelPower)**KDHeelPowerGrowthExponent);
				KDTickTraining("Heels", KDGameData.HeelPowerEffective > 0,
					KDGameData.HeelPower <= 0 && !danger, amt, mult);
			}
		},
		"runes": (_e, data) => {
			if (data.delta > 0) {
				let dd: KDRuneCountData = {
					explodeChance: 0.15,
					maxRunes: 10,
					runes: 0,
					runeList: [],
				};
				KinkyDungeonSendEvent("countRune", dd);

				if (dd.runeList.length > 0 && dd.runes > dd.maxRunes && KDRandom() < dd.explodeChance) {
					let rune = dd.runeList[Math.floor(dd.runeList.length * KDRandom())];
					rune.time = 0;
				}
			}
		},
		"HighProfile": (_e, _data) => {
			if (!KinkyDungeonStatsChoice.get("HighProfile")) return;
			let altType = KDGetAltType(MiniGameKinkyDungeonLevel);
			if (altType && altType.spawns === false) return;

			let player = KinkyDungeonPlayerEntity;
			let nearby = KDNearbyEnemies(player.x, player.y, 12);
			for (let enemy of nearby) {
				if (KDEntityHasBuff(enemy, "HighValue")) {
					KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
						id: "HighValueFound",
						type: "HighValueFound",
						duration: 2,
						power: 0,
						buffSprite: true,
						aura: "#e7cf1a",
					});
					return;
				}
			}
		},
		"DollRoomUpdate": (_e, _data) => {
			if (KDGameData.RoomType && KinkyDungeonAltFloor(KDGameData.RoomType).data?.dollroom) {
				// Spawn shopkeeper

				if (KinkyDungeonTilesGet(KinkyDungeonPlayerEntity.x + "," + KinkyDungeonPlayerEntity.y)?.OL
					&& KDCanSpawnShopkeeper(true)
					&& KDRandom() < 0.1) KDStartDialog("ShopkeeperRescue", "ShopkeeperRescue", true, "", undefined);

				let spawn = true;
				let eligible = false;
				for (let player of [KinkyDungeonPlayerEntity]) {
					if (spawn && KDistEuclidean(player.x - KDMapData.StartPosition.x, player.y - KDMapData.StartPosition.y) < 10) {
						spawn = false;
					}
					if (spawn && !eligible && !KinkyDungeonTilesGet(player.x + "," + player.y)?.OL) {
						eligible = true;
					}
				}
				if (eligible && spawn && !KinkyDungeonFlags.get("spawnDollsmith")) {
					let count = 0;
					for (let en of KDMapData.Entities) {
						if (en.Enemy.tags.dollsmith) count += 1;
					}
					if (count < 5) {
						KinkyDungeonSetFlag("spawnDollsmith", 15);
						let en = DialogueCreateEnemy(KDMapData.StartPosition.x, KDMapData.StartPosition.y, "Dollsmith");
						en.summoned = true;
						en.noDrop = true;
					}
				}
			}
		},
		"DollStorageUpdate": (_e, _data) => {
			if (KDGameData.RoomType && KinkyDungeonAltFloor(KDGameData.RoomType).data?.dollstorage) {
				// Spawn shopkeeper

				if (KinkyDungeonTilesGet(KinkyDungeonPlayerEntity.x + "," + KinkyDungeonPlayerEntity.y)?.OL
					&& KDCanSpawnShopkeeper(true)
					&& KDRandom() < 0.1) KDStartDialog("ShopkeeperRescue", "ShopkeeperRescue", true, "", undefined);

			}
		},
		"SecondWind": (_e, _data) => {
			if (KinkyDungeonStatsChoice.has("SecondWind")) {

				let amount = 0.1;
				if (KinkyDungeonFlags.get("SecondWind1")) amount += 0.15;

				if (KinkyDungeonStatWill < KinkyDungeonStatWillMax * amount
					&& !KinkyDungeonIsArmsBound(false, false)
					&& !KinkyDungeonIsHandsBound(false, false, 0.01)
					&& KinkyDungeonSlowLevel < 1
					&& KinkyDungeonGagTotal(false) < 0.01
					&& KinkyDungeonGetBlindLevel() < 1) {
					KDChangeWill("SecondWind", "perk", "tick", 0.2, false);
				}
				if (!KinkyDungeonFlags.get("SecondWindSpell")) {
					KinkyDungeonSetFlag("SecondWindSpell", -1);
					KinkyDungeonSpells.push(KinkyDungeonFindSpell("SecondWind0"));
					KDRefreshSpellCache = true;
				}
				if (!KinkyDungeonFlags.get("SecondWind1")) {
					if (KDHasSpell("SecondWind1")) {
						KinkyDungeonSetFlag("SecondWind1", -1);
					}
				}
			}
		},

		/*"FirstWind": (_e, _data) => {
			if (KinkyDungeonFlags.get("FirstWind")) {

				let amount = 0.75;

				if (KinkyDungeonStatWill >= KinkyDungeonStatWillMax * amount)
				{
					KinkyDungeonChangeWill(0.2, false);
				}
			}
		},*/
		"NovicePet": (_e, _data) => {
			if (KinkyDungeonStatsChoice.has("NovicePet")) {

				let amount = 0;
				if (!(KDGameData.KneelTurns > 1)) {
					if (KinkyDungeonFlags.get("NovicePet1")) amount += 1;
					if (KinkyDungeonFlags.get("NovicePet2")) amount += 1;
					if (KinkyDungeonFlags.get("NovicePet3")) amount += 1;
				}

				if (KinkyDungeonPlayerTags.get("Petsuits")) {
					if (amount > 0)
						KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
							id: "NovicePet",
							type: "SlowLevel",
							power: -amount,
							duration: 2,
							aura: KDBaseWhite, auraSprite: "Null",
							buffSprite: true,
						});
					else
						KinkyDungeonExpireBuff(KinkyDungeonPlayerEntity, "NovicePet");
				} else if (KinkyDungeonFlags.get("NovicePet3")) {
					KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
						id: "NovicePetBad2",
						type: "SlowLevel",
						power: 2,
						duration: 2,
					});
					KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
						id: "NovicePetVeryBad",
						type: "SprintEfficiency",
						power: -1.0,
						duration: 2,
						aura: KDBaseWhite, auraSprite: "Null",
						buffSprite: true,
					});
				} else if (KinkyDungeonFlags.get("NovicePet2")) {
					KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
						id: "NovicePetBad2",
						type: "SlowLevel",
						power: 1,
						duration: 2,
					});
					KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
						id: "NovicePetBad",
						type: "SprintEfficiency",
						power: -1.0,
						duration: 2,
						aura: KDBaseWhite, auraSprite: "Null",
						buffSprite: true,
					});
				} else if (KinkyDungeonFlags.get("NovicePet1")) {
					KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
						id: "NovicePetBad",
						type: "SprintEfficiency",
						power: -0.3,
						duration: 2,
						aura: KDBaseWhite, auraSprite: "Null",
						buffSprite: true,
					});
				}

				if (!KinkyDungeonFlags.get("NovicePetSpell")) {
					KinkyDungeonSetFlag("NovicePetSpell", -1);
					KinkyDungeonSpells.push(KinkyDungeonFindSpell("NovicePet0"));
					KDRefreshSpellCache = true;
				}
				if (!KinkyDungeonFlags.get("NovicePet1")) {
					if (KDHasSpell("NovicePet1")) {
						KinkyDungeonSetFlag("NovicePet1", -1);
					}
				}
				if (!KinkyDungeonFlags.get("NovicePet2")) {
					if (KDHasSpell("NovicePet2")) {
						KinkyDungeonSetFlag("NovicePet2", -1);
					}
				}
				if (!KinkyDungeonFlags.get("NovicePet3")) {
					if (KDHasSpell("NovicePet3")) {
						KinkyDungeonSetFlag("NovicePet3", -1);
					}
				}
				if (!KinkyDungeonFlags.get("NovicePetX")) {
					if (KDHasSpell("NovicePetX")) {
						KinkyDungeonSetFlag("NovicePetX", -1);
						KinkyDungeonStatsChoice.delete("NovicePet");
					}
				}
			}
		},

		
		"SpeciesDoll": (_e, _data) => {
			if (KinkyDungeonStatsChoice.get("SpeciesDoll")) {
				if (!KinkyDungeonFlags.get("SpeciesDollSpell")) {
					KinkyDungeonSetFlag("SpeciesDollSpell", -1);
					KinkyDungeonSpells.push(KinkyDungeonFindSpell("SpeciesDoll"));
					KDRefreshSpellCache = true;
				}
			} else if (KinkyDungeonFlags.get("SpeciesDollSpell")) {
				let index = KinkyDungeonSpells.findIndex((spell) => {
					return spell.name == "SpeciesDoll";
				});
				if (index >= 0) {
					KinkyDungeonSpells.splice(index, 1);
					KDRefreshSpellCache = true;
				}

				KinkyDungeonSetFlag("SpeciesDollSpell", 0);
			}
		},
		"BurningDesire": (_e, _data) => {
			if (KinkyDungeonStatDistraction >= KinkyDungeonStatDistractionMax * 0.7 && KinkyDungeonStatsChoice.has("BurningDesire")) {
				let px = KinkyDungeonPlayerEntity.x - 1 + Math.round(2 * KDRandom());
				let py = KinkyDungeonPlayerEntity.y - 1 + Math.round(2 * KDRandom());
				if (KinkyDungeonGroundTiles.includes(KinkyDungeonMapGet(px, py)))
					KDCreateEffectTile(px, py, {
						name: "Ember",
						duration: 4
					}, 1);
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: "BurningDesire",
					type: "fireDamageBuff",
					power: 0.25,
					duration: 2,
				});

			}
		},
		"Needs": (_e, data) => {
			if (KinkyDungeonStatsChoice.get("Needs")) {
				if (data.delta > 0 && !(KDGameData.OrgasmStamina > 0)) {
					if (KinkyDungeonStatDistractionLower < KinkyDungeonStatDistractionLowerCap * KinkyDungeonStatDistractionMax) {
						KinkyDungeonStatDistractionLower = Math.min(KinkyDungeonStatDistractionLower + data.delta * 0.01, KinkyDungeonStatDistractionLowerCap * KinkyDungeonStatDistractionMax);
					}
				}
			}
		},
		"LikeTheWind": (_e, _data) => {
			if (KinkyDungeonStatStamina >= KinkyDungeonStatStaminaMax * 0.75 && KinkyDungeonStatsChoice.has("LikeTheWind")) {
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: "LikeTheWind",
					type: "Evasion",
					power: 0.3,
					duration: 2,
				});
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: "LikeTheWind2",
					type: "SlowLevel",
					power: -1,
					duration: 2,
				});

			}
		},
		"ImmovableObject": (_e, _data) => {
			if (KinkyDungeonStatWill >= KinkyDungeonStatWillMax * 0.90 && KinkyDungeonStatsChoice.has("ImmovableObject")) {
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: "ImmovableObject",
					type: "RestraintBlock",
					power: 15,
					duration: 2,
				});

			}
		},
		"LeastResistance": (_e, _data) => {
			if (KinkyDungeonStatWill < KinkyDungeonStatWillMax * 0.01 && KinkyDungeonStatsChoice.has("LeastResistance")) {
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: "LeastResistance",
					type: "EvasionProtected",
					power: 0.35,
					constant: true, duration: 2,
				});
			}
		},

		"FrigidPersonality": (_e, _data) => {
			if (KinkyDungeonStatDistraction <= KinkyDungeonStatDistractionMax * 0.1 && KinkyDungeonStatsChoice.has("FrigidPersonality")) {
				let px = KinkyDungeonPlayerEntity.x - 1 + Math.round(2 * KDRandom());
				let py = KinkyDungeonPlayerEntity.y - 1 + Math.round(2 * KDRandom());
				if (KinkyDungeonGroundTiles.includes(KinkyDungeonMapGet(px, py)))
					KDCreateEffectTile(px, py, {
						name: "Ice",
						duration: 4,
					}, 1);
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: "FrigidPersonality",
					type: "iceDamageBuff",
					power: 0.1,
					constant: true, duration: 2,
				});
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
					id: "FrigidPersonality2",
					type: "frostDamageBuff",
					power: 0.1,
					constant: true, duration: 2,
				});
				KDApplyBuffToEntity(KinkyDungeonPlayerEntity, KDNoChillNoAura);

			}
		},

		"PlayerTitles": (e, data) => {
			if (KDPlayerTitlesEnabled) {
				PlayerTitleTick(false);
			}
		}
	},
	"playerCast": {
		"ArousingMagic": (_e, data) => {
			if (KinkyDungeonStatsChoice.get("ArousingMagic")) {
				KDChangeDistraction("ArousingMagic", "perk", "cast", KinkyDungeonGetManaCost(data.spell), false, 0.1);
			}
		},
		"Clearheaded": (_e, data) => {
			if (KinkyDungeonStatsChoice.get("Clearheaded")) {
				KDChangeDistraction("Clearheaded", "perk", "cast", -KinkyDungeonGetManaCost(data.spell), false, 0.1);
			}
		},
	},
	"beforeDamage": {
		"LeastResistance": (_e, data) => {
			if (KinkyDungeonStatWill < KinkyDungeonStatWillMax * 0.01 && KinkyDungeonStatsChoice.has("LeastResistance")) {
				if (data.attacker && data.target.player && data.bound && data.eventable && (data.attacker.player || !data.target.player || KinkyDungeonAggressive(data.attacker))) {
					if (data.attacker.player) {
						KinkyDungeonDealDamage({ damage: KinkyDungeonStatWillMax * 0.1, type: "soap" });
					} else {
						KinkyDungeonDamageEnemy(data.attacker, { damage: KinkyDungeonStatWillMax * 0.20, type: "soap" }, false, false, undefined, undefined, KinkyDungeonPlayerEntity);
					}
				}
			}
		},
	},
	"perksStruggleCalc": {
		"CursedLocks": (_e, data) => {
			if (KinkyDungeonStatsChoice.get("CursedLocks") && data.struggleType == "Cut" && data.restraint.lock) {
				data.escapeChance = -100;
				if (data.Msg) {
					KinkyDungeonSendTextMessage(10, TextGet("KDCursedLocks"), "#aa4488", 1.1);
				}
			}
		},
	},
	enumerateBeforeChest: {
		"CurseTrap": (_e, data) => {
			if (!data.selectedChestTrap) {
				if ((data.chestType == "shadow" || data.chestType == "lessergoldChest" || (data.chestType == "lessershadow" && KDRandom() < 0.2))
					&& KDCanCurse(["ChestCollar"])) {
					data.selectedChestPossibilities["CurseTrap"] = 30;
				}
			}

		},


		"MasterworkTrap": (_e, data) => {
			if (!data.selectedChestTrap) {
				let chancemult = (!!KinkyDungeonPlayerTags.get("Masterwork")) ? 8 : 1;
				let level = Math.max(0, KDGetEffLevel() - 2);
				chancemult *= Math.min(1, level*0.1); // reaches max commonness at floor 12

				if (((data.chestType == "silver" && KDRandom() < 0.4*chancemult)
					|| (data.chestType == "chest" && KDRandom() < 0.05*chancemult
					&& !KinkyDungeonFlags.get("openedMasterwork")))) {
					if (KDCountMasterworks(KDPlayer(), true, false) < 5 || KDCountMasterworks(KDPlayer()) < 5) {
						data.selectedChestPossibilities["MasterworkTrap"] = 40;
					} else 
						data.selectedChestPossibilities["MasterworkTrap"] = 5;
				}
			}

		},
		"latexKittyTrap": (_e, data) => {
			if (!data.selectedChestTrap) {
				let chancemult = (!!KinkyDungeonPlayerTags.get("BlueLatex")) ? 2 : 1;
				if (KinkyDungeonStatsChoice.get("NoPet")) chancemult *= 0.25;
				else if (KinkyDungeonStatsChoice.get("NovicePet")) chancemult *= 2;
				let level = Math.max(0, KDGetEffLevel() - 2);
				chancemult *= Math.min(1, level*0.1); // reaches max commonness at floor 12

				if (((data.chestType == "rubber" && KDRandom() < 0.4*chancemult)
					|| (data.chestType == "chest" && KDRandom() < 0.05*chancemult
					&& !KinkyDungeonFlags.get("openedLatexKitty")))) {
					if (
						KDGetRestraintsEligible({tags: ['latexKittyResult']}, KDGetEffLevel(), 'grv',
					true, "Blue",
					false, undefined, false, undefined,
					undefined, undefined, undefined, undefined).length > 0
					) {
						data.selectedChestPossibilities["latexKittyTrap"] = 20;
					}
				}
			}

		},
	},
	"beforeChest": {
		"shadowChest": (_e, data) => {
			if (data.selectedChestTrap == "CurseTrap") {
				data.selectedChestTrap = "CurseTrap";
				// Shadow chests spawn cursed epicenter
				let en = KDSummonCurseTrap(data.x, data.y);
				if (en) {
					let itemLoot = KDGetCursedEpicenterLoot(en);
					if (itemLoot) {
						if (!en.items)
							en.items = [];
						en.items.unshift(itemLoot);
					}
				}
			}

		},
		"masterworkGear": (_e, data) => {
			if (data.selectedChestTrap == "MasterworkTrap") {
				data.selectedChestTrap = "MasterworkTrap";
				// Shadow chests spawn cursed epicenter
				let en = KDSummonMasterworkTrap(data.x, data.y);
				if (en) {
					KinkyDungeonSetFlag("openedMasterwork", 1000);
				}
			}

		},
		"latexKitty": (_e, data) => {
			if (data.selectedChestTrap == "latexKittyTrap") {
				data.selectedChestTrap = "latexKittyTrap";
				// Shadow chests spawn cursed epicenter
				let en = KDSummonLatexKittyTrap(data.x, data.y);
				if (en) {
					KinkyDungeonSetFlag("openedLatexKitty", 400);
				}
			}

		},
	},
	"kill": {
		"HighProfile": (_e, data) => {
			if (data.enemy && KDEntityHasBuff(data.enemy, "HighValue")) {
				KinkyDungeonAddGold(Math.round(Math.pow(data.enemy.Enemy.maxhp, 0.5) * 10));
			}
		}
	},
	"specialChests": {
		"hardmode": (_e, data) => {
			if (KinkyDungeonStatsChoice.get("hardMode")) {
				data.specialChests.shadow = (data.specialChests.shadow || 0) + 2;
				data.specialChests.blue = (data.specialChests.blue || 0) + 1;
			}
		},
		"demontransition": (_e, data) => {
			if (data.altType?.name == "DemonTransition") data.specialChests.lessershadow = 10;
		},
		"bluechest": (_e, data) => {
			if (!data.altType) data.specialChests.blue = (data.specialChests.blue || 0) + 1;
		},
	},
	"genSpecialChest": {
		"blue": (_e, data) => {
			if (data.type == "blue") {
				data.lock = "Blue";
				data.guaranteedTrap = true;
			}
		},
		"shadow": (_e, data) => {
			if (data.type == "shadow" || data.type == "lessershadow") {
				data.lock = undefined;
				data.guaranteedTrap = true;
			}
		},
	},
	"addEntity": {
		"EnemyResist": (_e, data) => {
			if (KinkyDungeonStatsChoice.get("EnemyResist") && KDGetFaction(data.enemy) != "Player") {
				if (!KDEnemyHasFlag(data.enemy, "EnemyResist")) {
					KinkyDungeonSetEnemyFlag(data.enemy, "EnemyResist", -1);
					data.type = JSON.parse(JSON.stringify(data.enemy.Enemy));
					data.type.maxhp *= KDEnemyResistHPMult;
					data.enemy.hp *= KDEnemyResistHPMult;
					data.enemy.Enemy = data.type;
					data.enemy.modified = true;
				}
			}
		},
		"ResilientFoes": (_e, data) => {
			if (KinkyDungeonStatsChoice.get("ResilientFoes") && KDGetFaction(data.enemy) != "Player") {
				if (!KDEnemyHasFlag(data.enemy, "ResilientFoes")) {
					KinkyDungeonSetEnemyFlag(data.enemy, "ResilientFoes", -1);
					data.type = JSON.parse(JSON.stringify(data.enemy.Enemy));
					data.type.maxhp *= KDResilientHPMult;
					data.enemy.hp *= KDResilientHPMult;
					data.enemy.Enemy = data.type;
					data.enemy.modified = true;
				}
			}
		},
		"Stealthy": (_e, data) => {
			if (KinkyDungeonStatsChoice.get("Stealthy") && KDGetFaction(data.enemy) != "Player") {
				if (!KDEnemyHasFlag(data.enemy, "Stealthy")) {
					KinkyDungeonSetEnemyFlag(data.enemy, "Stealthy", -1);
					data.type = JSON.parse(JSON.stringify(data.enemy.Enemy));
					data.type.maxhp *= KDStealthyHPMult;
					data.enemy.hp *= KDStealthyHPMult;
					data.enemy.Enemy = data.type;
					data.enemy.modified = true;
				}
			}
		},
	},
	"calcVision": {
		"ArchersEye": (_e, data) => {
			if (KinkyDungeonStatsChoice.get("ArchersEye")) {
				data.max += Math.max(0, 2 - Math.max(0, KinkyDungeonBlindLevel || 0));
			}
		},
		"Nearsighted": (_e, data) => {
			if (KinkyDungeonStatsChoice.get("Nearsighted")) {
				data.max *= 0.5;
			}
		},
	},
	"vision": {
		"NightOwl": (_e, data) => {
			if (KinkyDungeonStatsChoice.get("NightOwl")) {
				data.flags.nightVision *= 2;
			}
		},
		"NightBlindness": (_e, data) => {
			if (KinkyDungeonStatsChoice.get("NightBlindness")) {
				data.flags.nightVision *= 0.7;
			}
		},
		"Nearsighted": (_e, data) => {
			if (KinkyDungeonStatsChoice.get("Nearsighted")) {
				data.flags.nightVision *= 0.85;
			}
		},
	},
	"calcHearing": {
		"KeenHearing": (_e, data) => {
			if (KinkyDungeonStatsChoice.get("KeenHearing")) {
				data.hearingMult *= 2;
			}
		},
	},
	"afterNoise": {
		// Shockwave rendering code
		"shockwave": (_e, data) => {
			if (data.particle) {
				if (!KDEventData.shockwaves) KDEventData.shockwaves = [];
				KDEventData.shockwaves.push(data);
			}
		}
	},
	"afterDrawFrame": {
		// Shockwave rendering code
		"shockwave": (_e, data) => {
			if (KDEventData.shockwaves) {
				if (KDToggles.ParticlesFX)
					for (let s of KDEventData.shockwaves) {
						KDAddShockwave((s.x - data.CamX + 0.5) * KinkyDungeonGridSizeDisplay, (s.y - data.CamY + 0.5) * KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay * (s.radius + 1) * 2, s.sprite);
					}
				KDEventData.shockwaves = [];
			}
		},
		// Sounddesc rendering code
		"sounddesc": (_e, data) => {
			if (KDEventData.sounddesc) {
				for (let sd of KDEventData.sounddesc) {
					if (KinkyDungeonVisionGet(sd.x, sd.y) > 0.1 && !KinkyDungeonEntityAt(sd.x, sd.y)) continue;
					let xxx = canvasOffsetX + (sd.x - KinkyDungeonCamX)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/2;
					let yyy = canvasOffsetY + (sd.y - KinkyDungeonCamY)*KinkyDungeonGridSizeDisplay + KinkyDungeonGridSizeDisplay/2;
					if (!KDPointInPlayableArea(xxx, yyy) || KDPointInModalArea(xxx, yyy)) continue;
					if (sd.shockwave && CommonTime() > sd.shockwavePeriod +sd.lastShockwave && KDToggles.ParticlesFX) {
						sd.lastShockwave = CommonTime();
						let s = sd.shockwave;
						KDAddShockwave((s.x - data.CamX + 0.5) * KinkyDungeonGridSizeDisplay, (s.y - data.CamY + 0.5) * KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay * (s.radius + 1) * 2, s.sprite);
					}
					DrawTextFitKDTo(kdenemystatusboard, sd.desc,
						xxx, yyy,
						500, "#aaaaaa", KDBaseBlack, 12);
				}
			}
		}
	},
	"beforeNewGame": {
		// Ran before starting a new game
	},
	"afterNewGame": {
		// Ran immediately after a new game starts
	},
	"beforeLoadGame": {
		// Ran before loading a game
	},
	"afterLoadGame": {
		// Ran after loading a game
	},
	"afterModsLoadedAndLoadGame": {
		// Ran after loading a game and after mods loaded
	},
	"afterModSettingsLoad": {
		// Ran after loading KDModSettings from Local Storage
	},
	"afterModConfig": {
		// Ran after returning to menu from the mod configuration window.
	},
	"afterDress": {
		"clickHeadPat": (_e, data) => {
			if (data.Character != KinkyDungeonPlayer) return;
			const id = "kinky-dungeon-headpat-modal";
			if (KDToggles.Headpats && (KinkyDungeonState == 'Game') && (KinkyDungeonDrawState == 'Game')) {
				KinkyDungeonHeadpatModal()
			}
			else if (document.querySelector(`#${id}`)) {
				let el = document.getElementById(id);
				el.parentNode.removeChild(el);
			}

		}
	},
	"DialogueEnd": {
		// Ran after ending certain dialogues.
		"PlayerTitle_sub": (_e, data) => {
			if ((data.type == "Bondage") && (data.res == "sub")) {
				if (KDGameData["titledata"] == undefined) { KDGameData["titledata"] = {}}
				KDGameData.titledata.sub = true
			}
		},
		"PlayerTitle_dom": (_e, data) => {
			if ((data.type == "Bondage") && (data.res == "dom")) {
				if (KDGameData["titledata"] == undefined) { KDGameData["titledata"] = {}}
				KDGameData.titledata.dom = true
			}
		}
	},
	"afterChangeWill": {
		"DamageWPStore": (_e, data) => {
			const player = KinkyDungeonPlayerEntity;

			// Any WP recovery should reduce the “healable pool” to prevent exploits.
			if (data.amountChanged > 0) {
				const buff = KDEntityGetBuff(player, "DamageWP");
				if (buff?.power) {
					buff.power = Math.max(0, buff.power - data.amountChanged);
					buff.text = Math.round(10 * buff.power);
					if (buff.power <= 0) buff.duration = 0;
				}
				KDClampDamageWP(player);
				return;
			}

			// Loss of WP specifically from damage
			if (data.amountChanged < 0 && ( data.src == "dmg" || data.src == "dmgtease")) {
				const eff = KDGetDamageHealEfficiency(player);
				if (eff > 0) KDAddDamageWP(player, (-data.amountChanged) * eff);
				KDClampDamageWP(player);
			}
		},
	},

};

/**
 * @param Event
 * @param data
 */
function KinkyDungeonHandleGenericEvent(Event: string, data: any) {
	if (!KDMapHasEvent(KDEventMapGeneric, Event)) return;
	if (KDEventMapGeneric[Event] && KDEventMapGeneric[Event]) {
		for (let e of Object.keys(KDEventMapGeneric[Event]))
			KDEventMapGeneric[Event][e](e, data);
	}
}
/**
 * @param Event
 * @param data
 */
function KinkyDungeonHandleListenerEvent(Event: string, data: any) {
	if (KDGameData.ListenerIndex) {
		let toRemove: Record<string, boolean> = {};
		for (let listen of Object.values(KDGameData.ListenerIndex)) {
			let listener = listen[1].type;

			if (!KDMapHasEvent(KDEventMapListener, listener)) return;
			if (!KDMapHasEvent(KDEventMapListener[listener], Event)) return;
			if (KDEventMapListener[listener] && KDEventMapListener[listener][Event]) {
				for (let e of Object.keys(KDEventMapListener[listener][Event]))
					if (KDEventMapListener[listener][Event][e](listener, data, KDGameData.ListenerIndex[listener])) {
						toRemove[listen[0]] = true;
					}
			}
		}
		for (let listener of Object.keys(toRemove)) {
			KDRemoveListener(listener);
		}
	}
	
	if (KDGameData.ListenerList) {
		let toRemove: Map<KDListener, boolean> = null;
		for (let listen of KDGameData.ListenerList) {
			let listener = listen.type;

			if (!KDMapHasEvent(KDEventMapListener, listener)) return;
			if (!KDMapHasEvent(KDEventMapListener[listener], Event)) return;
			if (KDEventMapListener[listener] && KDEventMapListener[listener][Event]) {
				for (let e of Object.keys(KDEventMapListener[listener][Event]))
					if (KDEventMapListener[listener][Event][e](listener, data, listen.data)) {
						if (!toRemove) toRemove = new Map();
						toRemove.set(listen, true);
					}
			}
		}
		if (toRemove) {
			KDGameData.ListenerList = KDGameData.ListenerList.filter((listener) => {
				return !toRemove.get(listener);
			});
		}
	}
}




/*  TODO: Utilize item and tags parameter in future :) */
function KDEventPrereq(_e: string, item?: item, tags?: any) {
	if (tags) {
		if (!tags.length) {
			tags = [tags];
		}
		for (let t of tags) {
			if (t == "locked") {
				return item.lock;
			}
		}
	}
	return true;
}

/**
 * @param enemy
 */
function KDIsHumanoid(enemy: entity): boolean {
	return (enemy?.player) || (enemy?.Enemy.bound && !enemy.Enemy.nonHumanoid);
}

/**
 * For spells that arent cast, like toggles and flame blade
 * @param spell
 * @param data
 * @param Passive
 * @param Toggle
 */
function KDTriggerSpell(spell: spell, data: any, Passive: boolean, Toggle: boolean) {
	if (!data.spell) data.spell = spell;
	if (Passive) data.Passive = true;
	if (Toggle) data.Toggle = true;
	KinkyDungeonSendEvent("spellTrigger", data);
	KinkyDungeonSendEvent("afterSpellTrigger", data);

	if (spell && spell.school) KinkyDungeonTickBuffTag(KinkyDungeonPlayerEntity, "trigger_" + spell.school.toLowerCase(), 1);
	KinkyDungeonTickBuffTag(KinkyDungeonPlayerEntity, "trigger", 1);
	if (spell.tags) {
		for (let t of spell.tags) {
			KinkyDungeonTickBuffTag(KinkyDungeonPlayerEntity, "trigger_" + t, 1);
		}
	}
}



function KDAddTraineeWP(player: entity, powerAdded: number) {
	let max = KinkyDungeonStatWillMax - KinkyDungeonStatWill;
	let buff = KDEntityGetBuff(player, "TraineeWP");
	if (!buff) {
		powerAdded = Math.min(powerAdded, max);
		KDApplyBuffToEntity(player,
			{
				id: "TraineeWP",
				type: "RallyWill",
				aura: KDBaseRed, auraSprite: "Null",
				buffSprite: true,
				power: powerAdded,
				duration: 9999, infinite: true,
				text: Math.round(10 * powerAdded),
			}
		);
		//KinkyDungeonSendFloater(KinkyDungeonPlayerEntity, `+${Math.round(powerAdded*10)} ${TextGet("KDArcaneEnergy")}`, KDBaseLightBlue, 3);
	} else {
		//let origPower = buff.power;
		buff.power += powerAdded;
		buff.power = Math.min(buff.power, max);
		buff.text = Math.round(10 * KDEntityBuffedStat(player, "RallyWill"));
		//KinkyDungeonSendFloater(KinkyDungeonPlayerEntity, `+${Math.round((buff.power - origPower)*10)} ${TextGet("KDArcaneEnergy")}`, KDBaseLightBlue, 3);
	}

}

// BASIC effectiveness: 0.5 = only 50% of WP lost from type==“dmg” is healed
const KDDamageHealEfficiencyBase = 0.8;

// Total effectiveness = base + buff stats “DamageHealEfficiency” (clamp 0..1)
function KDGetDamageHealEfficiency(player: entity): number {
	let eff = KDDamageHealEfficiencyBase + KDEntityBuffedStat(player, "DamageHealEfficiency");
	if (isNaN(eff)) eff = KDDamageHealEfficiencyBase;
	return Math.max(0, Math.min(1, eff));
}

// Clamp pool to current “missing WP” and auto-remove buff at 0
function KDClampDamageWP(player: entity) {
	const buff = KDEntityGetBuff(player, "DamageWP");
	if (!buff) return;

	const missing = Math.max(0, KinkyDungeonStatWillMax - KinkyDungeonStatWill);
	buff.power = Math.max(0, Math.min(buff.power, missing));
	buff.text = Math.round(10 * buff.power);

	if (buff.power <= 0 || missing <= 0) buff.duration = 0;
}

// Add treatable WP to the pool (already taking effectiveness into account)
function KDAddDamageWP(player: entity, powerAdded: number) {
	if (powerAdded <= 0) return;

	const missing = Math.max(0, KinkyDungeonStatWillMax - KinkyDungeonStatWill);
	if (missing <= 0) return;

	let buff = KDEntityGetBuff(player, "DamageWP");
	if (!buff) {
		const initial = Math.min(powerAdded, missing);
		KDApplyBuffToEntity(player, {
			id: "DamageWP",
			type: "DamageWP",
			//aura: KDBaseWhite, //auraSprite: "Null",
			//buffSprite: true,
			power: initial,
			duration: 9999, infinite: true,
			//text: Math.round(10 * initial),
		});
	} else {
		buff.power = Math.min(missing, buff.power + powerAdded);
		buff.text = Math.round(10 * buff.power);
		if (buff.power <= 0) buff.duration = 0;
	}
}


let KDHypnoResetTime = 4; // turns to lose 1 point of trance
let KDMaxHypnosis = 100;

// Add treatable WP to the pool (already taking effectiveness into account)
function KDAddTrance(player: entity, powerAdded: number) {
	if (powerAdded <= 0) return;

	let buff = KDEntityGetBuff(player, "Hypnosis");
	if (!buff) {
		const initial = Math.min(powerAdded, KDMaxHypnosis);
		KDApplyBuffToEntity(player, {
			id: "Hypnosis",
			type: "Hypnosis",
			aura: KDBaseWhite, auraSprite: "Null",
			buffSprite: true,
			power: initial,
			duration: KDHypnoResetTime,//infinite: true,
			flashing: true,
			flag: "Hypnosis",
			resetDurationPower: 1,
			resetDurationTime: KDHypnoResetTime,
			textPower: true,
			textSuff: "%",
			events: [
				{type: "HypnosisStats", trigger: "tick", miscast: 0.3, accuracy: -0.5}
			]
			//text: Math.round(10 * initial),
		});
	} else {
		buff.power = Math.min(KDMaxHypnosis, buff.power + powerAdded);
		if (buff.power <= 0) buff.duration = 0;
		else buff.duration = Math.max(KDHypnoResetTime, buff.duration);
		if (!buff.events || buff.events.length == 0) {
			buff.events = [
				{type: "HypnosisStats", trigger: "tick", miscast: 0.3, accuracy: -0.5}
			];
		}
	}
}

function KDAddArcaneEnergy(player: entity, powerAdded: number) {
	let max = KinkyDungeonStatManaMax + KDEntityBuffedStat(player, "MaxArcaneEnergy");
	let buff = KDEntityGetBuff(player, "ArcaneEnergy");
	if (!buff) {
		powerAdded = Math.min(powerAdded, max);
		KDApplyBuffToEntity(player,
			{
				id: "ArcaneEnergy",
				type: "ArcaneEnergy",
				aura: KDBaseLightBlue, auraSprite: "Null",
				buffSprite: true,
				//buffSprite: true,
				power: powerAdded,
				duration: 9999, infinite: true,
				text: Math.round(10 * powerAdded),
			}
		);
		KinkyDungeonSendFloater(KinkyDungeonPlayerEntity, `+${Math.round(powerAdded * 10)} ${TextGet("KDArcaneEnergy")}`, KDBaseLightBlue, 3);
	} else {
		let origPower = buff.power;
		buff.power += powerAdded;
		buff.power = Math.min(buff.power, max);
		buff.text = Math.round(10 * KDEntityBuffedStat(player, "ArcaneEnergy"));
		KinkyDungeonSendFloater(KinkyDungeonPlayerEntity, `+${Math.round((buff.power - origPower) * 10)} ${TextGet("KDArcaneEnergy")}`, KDBaseLightBlue, 3);
	}

}

let KDHardModeReplace = {
	"WitchShock": "WitchMagnet",
	"WitchChain": "WitchMetal",
	"Drone": "CaptureBot",
	"CaptureBot": "Cyborg",
	"EnforcerBot": "BotMissile",
	"Alchemist": "Alkahestor",
	"WolfgirlPet": "WolfGuard",
	"WolfApprentice": "WolfOperative",
	"WolfTapeDrones": "WolfShieldDrone",
	"Bandit": "BanditHunter",
	"BanditHunter": "BanditGrappler",
	"BanditGrappler": "BanditChief",
	"SmallSlime": "SlimeAdv",
	"FastSlime": "LatexCube",
	"LatexCubeSmall": "LatexCubeMetal",
	"LatexCube": "LiquidMetalCube",
	"Dragon": "DragonShield",
	"DragonShield": "DragonLeader",
	"ElementalFire": "ElementalWater",
	"Pixie": "ElfRanger",
	"Statue": "StatueDart",
	"SoulCrystal": "SoulCrystalActive",
	"ShadowHand": "ShadowGhast",
	"ShadowGhast": "CorruptedAdventurer",
	"Gag": "AnimArmbinder",
	"Scarves": "MonsterRope",
	"RopeSnake": "ElementalRope",
	"LearnedRope": "ElementalLeather",
	"Apprentice": "WitchRope",
	"Apprentice2": "Conjurer",
	"HighWizard": "Fungal",
	"Dressmaker": "Librarian",
	"Mummy": "ClericHigh",
	"Cleric": "Mummy",
	"BlindZombie": "NawashiZombie",
	"FastZombie": "SamuraiZombie",
	"Ninja": "Nawashi",
	"Maidforce": "MaidforceStalker",
	"MaidforcePara": "MaidforceHead",
	"LesserSkeleton": "GreaterSkeleton",
	"Skeleton": "HeavySkeleton",
	"OldDrone": "OldTapeDrone",
};




function KinkyDungeonSendAltEvent(Event: string, data: any) {
	if (!KDMapHasEvent(KDEventMapAlt, Event)) return;
	let alt = KDGetAltType(MiniGameKinkyDungeonLevel);
	if (alt?.events) {
		for (let e of alt.events) {
			KinkyDungeonHandleAltEvent(Event, e, alt, data);
		}
	}
}


/**
 * @param Event
 * @param e
 * @param alt
 * @param data
 */
function KinkyDungeonHandleAltEvent(Event: string, e: KinkyDungeonEvent, alt: any, data: any) {
	if (Event === e.trigger && KDEventMapAlt[e.dynamic ? "dynamic" : Event] && KDEventMapAlt[e.dynamic ? "dynamic" : Event][e.type]) {
		if (KDCheckCondition(e, data))
			KDEventMapAlt[e.dynamic ? "dynamic" : Event][e.type](e, alt, data);
	}
}

let KDEventMapAlt: Record<string, Record<string, (e: KinkyDungeonEvent, alt: any, data: any) => void>> = {
	"tick": {
		"PerkRoom": (_e, _alt, _data) => {
			if (KinkyDungeonStatsChoice.get("perksmandatory")) {
				if (KinkyDungeonFlags.get("choseperk")) {
					KinkyDungeonMapSet(KDMapData.EndPosition.x, KDMapData.EndPosition.y, 's');
				}
			}
		}
	},
};





function KinkyDungeonSendFacilityEvent(Event: string, data: any) {
	if (!KDMapHasEvent(KDEventMapFacility, Event)) return;
	let listUpdate = Object.entries(KDFacilityTypes).filter((entry) => {
		return entry[1].prereq();
	});
	for (let Facility of listUpdate) {
		if (Facility[1].events) {
			for (let e of Facility[1].events) {
				KinkyDungeonHandleFacilityEvent(Event, e, Facility[0], data);
			}
		}
	}
}


/**
 * @param Event
 * @param e
 * @param fac
 * @param data
 */
function KinkyDungeonHandleFacilityEvent(Event: string, e: KinkyDungeonEvent, fac: string, data: any) {
	if (Event === e.trigger && KDEventMapFacility[e.dynamic ? "dynamic" : Event] && KDEventMapFacility[e.dynamic ? "dynamic" : Event][e.type]) {
		if (KDCheckCondition(e, data))
			KDEventMapFacility[e.dynamic ? "dynamic" : Event][e.type](e, fac, data);
	}
}

let KDEventMapFacility: Record<string, Record<string, (e: KinkyDungeonEvent, fac: string, data: any) => void>> = {
};



function KDStunResist(data: any) {
	let amount = 0;
	let time = 0;
	if (data.enemy?.Enemy?.tags.unstoppable) {
		amount = 2;
		time = 10;
	} else if (data.enemy?.Enemy?.tags.unflinching) {
		amount = 1.5;
		time = 8;
	} else if (data.enemy?.Enemy?.tags.relentless) {
		amount = 1;
		time = 3;
	}
	if (amount) {
		KDApplyBuffToEntity(data.enemy, {
			id: "ccArmor",
			power: amount,
			type: "StunResist",
			duration: time,
			aura: "#ffc2a1",
			tags: ["defense", "cc"],
		});
	}
}

function KDAddEvent(map: any, trigger: any, type: any, code: any) {
	if (!map) {
		console.log("Error adding " + trigger + ", " + type);
	}
	if (!map[trigger]) {
		map[trigger] = {};
	}
	map[trigger][type] = code;
}


function KDTargetEnemy(en: entity, onlyHostileAggro: boolean = true) {
	return ((KinkyDungeonAggressive(en) && (!onlyHostileAggro || KDHostile(en))) ||
		(en.playWithPlayer && en.IntentAction && !(KDIntentEvents[en.IntentAction]?.aggressive === false)));
}
