"use strict";

let KDBaseJailTickSub = 0.5;
let KDNumberOfJailRandoms = 4;
let KDJailRandomTimer = 1000;

let KDJailEvents: Record<string, {weight: (guard: entity, xx: number, yy: number, ix: number, iy: number) => number, trigger: (guard: entity, xx: number, yy: number, ix: number, iy: number) => void}> = {
	"spawnGuard": {
		// Determines the weight
		weight: (_guard, _xx, _yy) => {
			return 70;
		},
		// Occurs when the jail event triggers
		trigger: (_g, xx, yy, ix, iy) => {
			// Allow the player to sleep 150 turns after the guard shows up
			if (KinkyDungeonFlags.get("slept") == -1) {
				KinkyDungeonSetFlag("slept", 0);
				KinkyDungeonSetFlag("slept", 50);
			}
			let mainFaction = KDGetMainFaction();
			// Jail tag
			let jt = KDMapData.JailFaction?.length > 0 ? KinkyDungeonFactionTag[KDMapData.JailFaction[Math.floor(KDRandom() * KDMapData.JailFaction.length)]] : "jailer";
			let Enemy = KinkyDungeonGetEnemy(["jailGuard", jt], KDGetEffLevel(),KDCurrIndex(), '0', [jt, "jailer"], undefined, undefined, ["gagged"]);
			if (!Enemy) {
				Enemy = KinkyDungeonGetEnemy(["jailGuard", jt], KDGetEffLevel(),KDCurrIndex(), '0', [jt, "jailer"], undefined, undefined, ["gagged"]);
				if (!Enemy) {
					jt = "genericJailer";
					Enemy = KinkyDungeonGetEnemy(["jailGuard", jt], KDGetEffLevel(),KDCurrIndex(), '0', [jt, "jailer"]);
				}
			}
			let guard: entity = {
				summoned: true,
				temporary: true,
				Enemy: Enemy,
				id: KinkyDungeonGetEnemyID(),
				x:xx,
				y:yy,
				gx: ix,
				gy: iy,
				CurrentAction: "jailWander",
				keys: true,
				AI: KDGetAITypeOverride(Enemy, "guard") || "guard",
				hp: (Enemy && Enemy.startinghp) ? Enemy.startinghp : Enemy.maxhp,
				movePoints: 0,
				attackPoints: 0
			};
			if (mainFaction) guard['faction'] = mainFaction;
			if (KDIsHumanoid(guard) && KDEnemyCanTalk(guard)
				&& KDShouldStripSearchPlayer(KDPlayer(), true)
				&& !KDGameData.CurrentDialog) {
				KinkyDungeonSetFlag("jailStripSearched", KDJailStripSearchTime);
				KDStartDialog("StripSearch",
					guard.Enemy.name,
					true,
					KDGetPersonality(guard),
					guard)
			} else if (!KinkyDungeonFlags.get("JailIntro")) {
				KinkyDungeonSetFlag("JailIntro", -1);
				KDStartDialog("PrisonIntro", guard.Enemy.name, true, "", guard);
			} else if (KinkyDungeonFlags.get("JailRepeat")) {
				KinkyDungeonSetFlag("JailRepeat",  0);
				KDStartDialog("PrisonRepeat", guard.Enemy.name, true, "", guard);
			}

			if (KinkyDungeonPlayerInCell(true))
				KinkyDungeonChangeRep("Ghost", KDBaseJailTickSub + KDGameData.KinkyDungeonPrisonExtraGhostRep);
			KDGameData.KinkyDungeonPrisonExtraGhostRep = 0;

			if (KinkyDungeonTilesGet((xx-1) + "," + yy)?.Lock && KinkyDungeonTilesGet((xx-1) + "," + yy).Type == "Door") {

				KinkyDungeonTilesGet((xx-1) + "," + yy).OGLock = KinkyDungeonTilesGet((xx-1) + "," + yy).Lock;
				KinkyDungeonTilesGet((xx-1) + "," + yy).Lock = undefined;
			}
			KDGameData.JailGuard = guard.id;
			if (KinkyDungeonEnemyAt(guard.x, guard.y)) KDKickEnemy(KinkyDungeonEnemyAt(guard.x, guard.y));
			guard = KDAddNewEntity(guard);
			if (KinkyDungeonVisionGet(guard.x, guard.y))
				KinkyDungeonSendTextMessage(10, TextGet("KinkyDungeonGuardAppear").replace("EnemyName", TextGet("Name" + guard.Enemy.name)), KDBaseWhite, 6);
			KDGameData.GuardTimer = KDGameData.GuardTimerMax;
			KDGameData.GuardSpawnTimer = KDGameData.GuardSpawnTimerMin + Math.floor(KDRandom() * (KDGameData.GuardSpawnTimerMax + 1 - KDGameData.GuardSpawnTimerMin));
		},
	},
	"useCurrentGuard": {
		// Determines the weight
		weight: (_guard, _xx, _yy) => {
			return !!_guard ? 70 : 0;
		},
		// Occurs when the jail event triggers
		trigger: (guard, xx, yy) => {
			if (KinkyDungeonPlayerInCell()) {
				// Allow the player to sleep 150 turns after the guard shows up
				if (KinkyDungeonFlags.get("slept") == -1) {
					KinkyDungeonSetFlag("slept", 0);
					KinkyDungeonSetFlag("slept", 50);
				}

				if (!KinkyDungeonFlags.get("JailIntro")) {
					KinkyDungeonSetFlag("JailIntro", -1);
					KDStartDialog("PrisonIntro", guard.Enemy.name, true, "");
				} else if (KinkyDungeonFlags.get("JailRepeat")) {
					KinkyDungeonSetFlag("JailRepeat",  0);
					KDStartDialog("PrisonRepeat", guard.Enemy.name, true, "");
				}

				if (KinkyDungeonTilesGet((xx-1) + "," + yy)?.Lock && KinkyDungeonTilesGet((xx-1) + "," + yy).Type == "Door") {
					KinkyDungeonTilesGet((xx-1) + "," + yy).OGLock = KinkyDungeonTilesGet((xx-1) + "," + yy).Lock;
					KinkyDungeonTilesGet((xx-1) + "," + yy).Lock = undefined;
				}

				KinkyDungeonSendTextMessage(10, TextGet("KinkyDungeonGuardApproach").replace("EnemyName", TextGet("Name" + guard.Enemy.name)), KDBaseWhite, 6);

				if (KinkyDungeonPlayerInCell(true))
					KinkyDungeonChangeRep("Ghost", KDBaseJailTickSub + KDGameData.KinkyDungeonPrisonExtraGhostRep);
				KDGameData.KinkyDungeonPrisonExtraGhostRep = 0;


			}

			KDGameData.JailGuard = guard.id;


			guard.CurrentAction = "jailWander";

			//if (KinkyDungeonVisionGet(guard.x, guard.y))
			KDGameData.GuardTimer = KDGameData.GuardTimerMax;
			KDGameData.GuardSpawnTimer = KDGameData.GuardSpawnTimerMin + Math.floor(KDRandom() * (KDGameData.GuardSpawnTimerMax + 1 - KDGameData.GuardSpawnTimerMin));
		},
	},
	"spawnRescue": {
		// Determines the weight
		weight: (_guard, _xx, _yy) => {
			return KDCanSpawnShopkeeper() ? 100 : 0;
		},
		// Occurs when the jail event triggers
		trigger: (_g, _xx, _yy) => {
			KDStartDialog("ShopkeeperRescue", "ShopkeeperRescue", true, "", undefined);
		},
	},
};


for (let rescue of Object.entries(KDPrisonRescues)) {
	KDJailEvents[rescue[0]] = {
		// Determines the weight
		weight: (guard: entity, _xx: number, _yy: number) => {
			if (guard?.CurrentAction) return 0;
			if (KinkyDungeonStatsChoice.get("norescueMode")) return 0;
			if (KDGameData.JailTurns <= 70 || KDFactionRelation("Player", rescue[1].faction) < 0.09) return 0;
			return 100 * Math.min(0.05, Math.max(0.1, 0.35 * KDFactionRelation("Player", rescue[1].faction)) - 0.005 * (KDGameData.PriorJailbreaks ? (KDGameData.PriorJailbreaks - (KDGameData.PriorJailbreaksDecay || 0)) : 0));
		},
		// Occurs when the jail event triggers
		trigger: (_guard: entity, _xx: number, _yy: number) => {
			KDStartDialog(rescue[0], rescue[1].speaker, true, "", undefined);
		},
	};
}

/**
 * @param [override] - Override jailing requirement
 */
function KDCanSpawnShopkeeper(override?: boolean): boolean {
	return (KinkyDungeonStatsChoice.get("easyMode") && (override || (KinkyDungeonFlags.get("JailIntro") && !KinkyDungeonFlags.get("JailRepeat"))) && !KinkyDungeonFlags.get("refusedShopkeeperRescue") && !KDIsPlayerTethered(KinkyDungeonPlayerEntity));
}


type guardAction_num  = (guard: entity, xx: number, yy: number, ix: number, iy: number) => number;
type guardAction_bool = (guard: entity, xx: number, yy: number, ix: number, iy: number) => boolean;
type guardAction_void = (guard: entity, xx: number, yy: number, delta: number, ix: number, iy: number) => void;

type guardActionEntry = {
	weight:       guardAction_num;
	assignable?:  guardAction_bool;
	assign:       guardAction_void;
	handle:       guardAction_void;
}

let KDGuardActions: Record<string, guardActionEntry> = {
	"jailWander": {
		weight: (_guard, _xx, _yy) => {
			return KinkyDungeonPlayerInCell() ? 100 : 1;
		},
		assignable: (guard, _xx, _yy) => { // Can assign a new behavior on top of this one
			return KDistChebyshev(guard.gx - guard.x, guard.gy - guard.y) < 1.5;
		},
		assign: (_guard, _xx, _yy) => {

		},
		handle: (guard, xx, yy, ix, iy) => {
			// Random meandering about the cell, sometimes stopping near the player
			if (KDRandom() < 0.2 && guard.idle) {
				guard.gx = ix;
				guard.gy = iy;
				if (KDRandom() < 0.5) {
					guard.gx = ix;
					guard.gy = iy + Math.round(KDRandom() * 2 - 1);
				} else 
					guard.gy = KinkyDungeonPlayerEntity.y;
			}
			KDGameData.GuardApplyTime = 0;
			KinkyDungeonSetEnemyFlag(guard, "overrideMoveNoCom", 4);
			KinkyDungeonSetEnemyFlag(guard, "wander", 10);
		},
	},
	"release": {
		weight: (_guard, _xx, _yy) => {
			let missingJailUniform = KinkyDungeonMissingJailUniform();
			return (KinkyDungeonCheckRelease() >= 0 && KDLockableRestraints(true, true).length == 0 && missingJailUniform.length < 1) ? 1000 : 0;
		},
		assign: (guard, _xx, _yy) => {
			KinkyDungeonInterruptSleep();
			if (KDGetEffSecurityLevel() >= KDSecurityLevelHiSec
				&& !(KinkyDungeonAltFloor(KDGameData.RoomType)?.isPrison)
				&& (!(KDMapData.JailFaction?.length > 0)
				|| KDFactionRelation("Player", KDMapData.JailFaction[0]) < 0.4)) {
				let dd = KDGetHiSecDialogue(guard);
				if (dd)
					KDStartDialog(dd, guard.Enemy.name, true, "", guard);
			} else {
				//KinkyDungeonSendDialogue(guard, TextGet("KinkyDungeonRemindJailRelease" + KinkyDungeonCheckRelease()).replace("EnemyName", TextGet("Name" + guard.Enemy.name)), "#e7cf1a", 4, 8);

				KDStartDialog("JailRelease", guard.Enemy.name, true, KDGetPersonality(guard), guard);
				KDGameData.PrisonerState = 'parole';
				guard.CurrentAction = "jailWander";
				KinkyDungeonSetEnemyFlag(guard, "noReLock", 10);
				// Unlock all jail doors
				for (let T of Object.values(KDMapData.Tiles)) {
					if (T.Type == "Door") {
						if (T.Lock && T.Jail) {
							T.OGLock = T.Lock;
							T.Lock = undefined;
							T.Type = undefined;
						}
					}
				}
			}
		},
		handle: (guard, _xx, _yy) => {
			guard.gx = KinkyDungeonPlayerEntity.x;
			guard.gy = KinkyDungeonPlayerEntity.y;
			KDUpdateMoveToEntity(guard);
		},
	},
	"jailTease": {
		weight: (_guard, _xx, _yy) => {

			return !KinkyDungeonPlayerInCell() ? 0 : (10 + (KinkyDungeonGoddessRep.Ghost + 50));
		},
		assign: (guard, _xx, _yy) => {
			// Always a random chance to tease
			guard.CurrentAction = "jailTease";
		},
		handle: (guard, xx, yy, _delta, ix, iy) => {
			let playerHasVibrator = !KDGameData.CurrentVibration &&
				Array.from(KinkyDungeonAllRestraint()).some(i => KDRestraint(i).allowRemote);
			guard.gx = ix;
			guard.gy = iy;
			if (playerHasVibrator) {
				let extraCharge = Math.round(2 + (KinkyDungeonGoddessRep.Ghost + 50) * KDRandom() * 0.15);
				KinkyDungeonSendEvent("remoteVibe", {enemy: guard.Enemy.name, power: extraCharge, overcharge: true, noSound: false});
			} else {
				let touchesPlayer = KinkyDungeonCheckLOS(KinkyDungeonJailGuard(), KinkyDungeonPlayerEntity, KDistChebyshev(guard.x - KinkyDungeonPlayerEntity.x, guard.y - KinkyDungeonPlayerEntity.y), 1.5, false, false);
				if (touchesPlayer) {
					KDEnemyTurnToFace(guard, KDPlayer().x, KDPlayer().y);
					KDGameData.GuardTimer = Math.max(KDGameData.GuardTimer - 5, 0);
					let dmg = KinkyDungeonDealDamage({damage: guard.Enemy.power * 1, type: guard.Enemy.dmgType}, undefined, undefined, true);
					if (dmg && dmg.string)
						KinkyDungeonSendTextMessage(5, TextGet("Attack" + guard.Enemy.name).replace("DamageTaken", dmg.string), "yellow", 3);
				} else {
					guard.gx = KinkyDungeonPlayerEntity.x;
					guard.gy = KinkyDungeonPlayerEntity.y;
					KDUpdateMoveToEntity(guard);
				}

			}
			if (KDRandom() < 0.02 || (KinkyDungeonStatStamina < 10 && KDRandom() < 0.1))
				guard.CurrentAction = "jailWander";
		}
	},
	"bindings": {
		weight: (_guard, _xx, _yy) => {
			if (!KinkyDungeonPlayerInCell()) return 0;
			let missingJailUniform = KinkyDungeonMissingJailUniform();
			let tooMuchRestraint = KinkyDungeonTooMuchRestraint();
			let lockableRestraint = KDLockableRestraints(true, true);

			return (
					lockableRestraint.length > 0
					|| missingJailUniform.length > 0
					|| (tooMuchRestraint.length > 0 && KDGameData.JailRemoveRestraintsTimer > KinkyDungeonJailRemoveRestraintsTimerMin)) ? (100 + (missingJailUniform.length > 0 ? 100 : 0)) : 0;
		},
		assign: (guard, _xx, _yy) => {
			let missingJailUniform = KinkyDungeonMissingJailUniform();
			let tooMuchRestraint = KinkyDungeonTooMuchRestraint();
			let lockableRestraint = KDLockableRestraints(true, true);

			if (missingJailUniform.length > 0 || KDRandom() < 0.2) {
				if (tooMuchRestraint.length > 0 && (KDRandom() < 0.5 || missingJailUniform.length < 1) && KDGameData.JailRemoveRestraintsTimer > KinkyDungeonJailRemoveRestraintsTimerMin) {
					let group = "";
					if (tooMuchRestraint.includes("ItemMouth3")) group = "ItemMouth3";
					else if (tooMuchRestraint.includes("ItemMouth2")) group = "ItemMouth2";
					else if (tooMuchRestraint.includes("ItemMouth")) group = "ItemMouth";
					else group = tooMuchRestraint[Math.floor(tooMuchRestraint.length * KDRandom())];
					if (group) {
						guard.CurrentAction = "jailRemoveRestraints";
						guard.CurrentRestraintSwapGroup = group;
						KDGameData.GuardTimer = Math.max(0, KDGameData.GuardTimer - 20);
					}

					KinkyDungeonSendDialogue(guard, TextGet("KinkyDungeonJailerRemove",
									KDGetGenericDialogueParams(KDPlayer(), guard)).replace("EnemyName", TextGet("Name" + guard.Enemy.name)), "#e7cf1a", 4, 3);
				} else if (missingJailUniform.length > 0) {
					let group = "";
					if (missingJailUniform.includes("ItemMouth3")) group = "ItemMouth3";
					else if (missingJailUniform.includes("ItemMouth2")) group = "ItemMouth2";
					else if (missingJailUniform.includes("ItemMouth")) group = "ItemMouth";
					else group = missingJailUniform[Math.floor(missingJailUniform.length * KDRandom())];
					if (group) {
						guard.CurrentAction = "jailAddRestraints";
						guard.CurrentRestraintSwapGroup = group;
						KDGameData.GuardTimer = Math.max(0, KDGameData.GuardTimer - 20);
					}

					KinkyDungeonSendDialogue(guard, TextGet("KinkyDungeonJailerAdd",
									KDGetGenericDialogueParams(KDPlayer(), guard)).replace("EnemyName", TextGet("Name" + guard.Enemy.name)), "#e7cf1a", 4, 3);
				}
			} else if (lockableRestraint.length > 0) {
				let item = lockableRestraint[Math.floor(lockableRestraint.length * KDRandom())];
				if (item) {
					guard.CurrentAction = "jailLockRestraints";
					guard.CurrentRestraintSwapGroup = KDRestraint(item).Group;
					guard.CurrentRestraintSwapIndex = KDGetItemLinkIndex(item, true);
					KDGameData.GuardTimer = Math.max(0, KDGameData.GuardTimer - 10);
				}

				KinkyDungeonSendDialogue(guard, TextGet("KinkyDungeonJailerLock",
									KDGetGenericDialogueParams(KDPlayer(), guard)).replace("EnemyName", TextGet("Name" + guard.Enemy.name)), "#e7cf1a", 4, 3);
			}
		},
		handle: (_guard, _xx, _yy, _delta) => {
			// Dummy, this one assigns to a different style
		},
	},
	"jailRemoveRestraints": {
		weight: (_guard, _xx, _yy) => {
			return 0; // Assigned by JailBindings
		},
		assign: (_guard, _xx, _yy) => {
			// Assigned by JailBindings
		},
		handle: (guard, _xx, _yy, delta) => {
			let applyTime = 2;
			let playerDist = Math.sqrt((guard.x - KinkyDungeonPlayerEntity.x)*(guard.x - KinkyDungeonPlayerEntity.x) + (guard.y - KinkyDungeonPlayerEntity.y)*(guard.y - KinkyDungeonPlayerEntity.y));
			let touchesPlayer = KinkyDungeonCheckLOS(guard, KinkyDungeonPlayerEntity, playerDist, 1.5, false, false);
			if (touchesPlayer) {
				KDGameData.GuardTimer = Math.max(KDGameData.GuardTimer, 2);
				let oldRestraintItem = KinkyDungeonGetRestraintItem(guard.CurrentRestraintSwapGroup);
				if (KDGameData.GuardApplyTime > applyTime) {
					if (oldRestraintItem && KDRestraint(oldRestraintItem) && !KDRestraint(oldRestraintItem).noJailRemove) {
						KinkyDungeonRemoveRestraint(KDRestraint(oldRestraintItem).Group, false, false, false);
						let msg = TextGet("KinkyDungeonRemoveRestraints")
							.replace("EnemyName", TextGet("Name" + guard.Enemy.name));
						//let msg = TextGet("Attack" + guard.Enemy.name + "RemoveRestraints");
						KinkyDungeonSetFlag("suspendJailTick", 2);
						if (oldRestraintItem) msg = msg.replace("OldRestraintName", TextGet("Restraint"+oldRestraintItem.name));
						KinkyDungeonSendTextMessage(5, msg, "yellow", 1);
					}
					guard.CurrentAction = "jailWander";
					guard.gx = KinkyDungeonPlayerEntity.x;
					guard.gy = KinkyDungeonPlayerEntity.y;
					KDUpdateMoveToEntity(guard);
					KDGameData.GuardApplyTime = 0;
				} else if (oldRestraintItem) {
					KinkyDungeonSetFlag("suspendJailTick", 2);
					KinkyDungeonSendActionMessage(4, TextGet("KinkyDungeonJailerStartRemoving")
						.replace("EnemyName", TextGet("Name" + guard.Enemy.name))
						.replace("RestraintName", TextGet("Restraint" + oldRestraintItem.name)), "yellow", 2, true);
					KDGameData.GuardApplyTime += delta;
				} else {
					guard.CurrentAction = "jailWander";
					guard.gx = KinkyDungeonPlayerEntity.x;
					guard.gy = KinkyDungeonPlayerEntity.y;
					KDUpdateMoveToEntity(guard);
					KDGameData.GuardApplyTime = 0;
				}
				guard.gx = KinkyDungeonPlayerEntity.x;
				guard.gy = KinkyDungeonPlayerEntity.y;
				KDUpdateMoveToEntity(guard);
			} else {
				KDGameData.GuardTimer = Math.max(KDGameData.GuardTimer, 2);
				KDGameData.GuardApplyTime = 0;
				guard.gx = KinkyDungeonPlayerEntity.x;
				guard.gy = KinkyDungeonPlayerEntity.y;
				KDUpdateMoveToEntity(guard);
			}
		},
	},
	"jailAddRestraints": {
		weight: (_guard, _xx, _yy) => {
			return 0; // Assigned by JailBindings
		},
		assign: (_guard, _xx, _yy) => {
			// Assigned by JailBindings
		},
		handle: (guard, _xx, _yy, delta) => {
			let applyTime = 2;
			let playerDist = Math.sqrt((guard.x - KinkyDungeonPlayerEntity.x)*(guard.x - KinkyDungeonPlayerEntity.x) + (guard.y - KinkyDungeonPlayerEntity.y)*(guard.y - KinkyDungeonPlayerEntity.y));
			let touchesPlayer = KinkyDungeonCheckLOS(guard, KinkyDungeonPlayerEntity, playerDist, 1.5, false, false);
			if (touchesPlayer) {
				KDGameData.GuardTimer = Math.max(KDGameData.GuardTimer, 7);
				let jrest = KinkyDungeonGetJailRestraintForGroup(guard.CurrentRestraintSwapGroup);
				let newRestraint = jrest.restraint;
				if (KDGameData.GuardApplyTime > applyTime) {
					if (newRestraint) {
						KinkyDungeonSetFlag("suspendJailTick", 2);
						let oldRestraintItem = KinkyDungeonGetRestraintItem(guard.CurrentRestraintSwapGroup);
						let added = KinkyDungeonAddRestraintIfWeaker(newRestraint, Math.floor(KDGetEffLevel() * 0.5),
							true, undefined, undefined, undefined, undefined, KDGetFaction(KinkyDungeonJailGuard()),
							KinkyDungeonStatsChoice.has("MagicHands") ? true : undefined, undefined, KinkyDungeonJailGuard(), false, undefined, undefined, undefined, (jrest.variant && KDApplyVariants[jrest.variant]) ? KDApplyVariants[jrest.variant] : undefined);
						if (added) {
							let restraintModification = oldRestraintItem ? (
								oldRestraintItem != KinkyDungeonGetRestraintItem(guard.CurrentRestraintSwapGroup) ?
									"ChangeRestraints"
									: "AddRestraints2"
							) : "AddRestraints";
							let msg = TextGet("KinkyDungeon" + restraintModification).replace("EnemyName", TextGet("Name" + guard.Enemy.name));
							if (oldRestraintItem) msg = msg.replace("OldRestraintName", TextGet("Restraint"+oldRestraintItem.name));
							msg = msg.replace("NewRestraintName", TextGet("Restraint"+newRestraint.name));
							KinkyDungeonSendTextMessage(5, msg, "yellow", 1);
						} else
							KinkyDungeonSendTextMessage(5, TextGet("KinkyDungeonJailerCheck"), "yellow", 3, true);
					}
					guard.CurrentAction = "jailWander";
					guard.gx = KinkyDungeonPlayerEntity.x;
					guard.gy = KinkyDungeonPlayerEntity.y;
					KDUpdateMoveToEntity(guard);
					KDGameData.GuardApplyTime = 0;
				} else if (newRestraint) {
					KinkyDungeonSetFlag("suspendJailTick", 2);
					KinkyDungeonSendActionMessage(4, TextGet("KinkyDungeonJailerStartAdding")
						.replace("RestraintName", TextGet("Restraint" + newRestraint.name))
						.replace("EnemyName", TextGet("Name" + guard.Enemy.name)),
					"yellow", 2, true);

					KDGameData.GuardApplyTime += delta;
				}
				guard.gx = KinkyDungeonPlayerEntity.x;
				guard.gy = KinkyDungeonPlayerEntity.y;
				KDUpdateMoveToEntity(guard);
			} else {
				KDGameData.GuardTimer = Math.max(KDGameData.GuardTimer, 7);
				KDGameData.GuardApplyTime = 0;
				guard.gx = KinkyDungeonPlayerEntity.x;
				guard.gy = KinkyDungeonPlayerEntity.y;
				KDUpdateMoveToEntity(guard);
			}
		},
	},
	"jailLockRestraints": {
		weight: (_guard, _xx, _yy) => {
			return 0; // Assigned by JailBindings
		},
		assign: (_guard, _xx, _yy) => {
			// Assigned by JailBindings
		},
		handle: (guard, _xx, _yy, delta) => {
			let applyTime = 2;
			let playerDist = Math.sqrt((guard.x - KinkyDungeonPlayerEntity.x)*(guard.x - KinkyDungeonPlayerEntity.x) + (guard.y - KinkyDungeonPlayerEntity.y)*(guard.y - KinkyDungeonPlayerEntity.y));
			let touchesPlayer = KinkyDungeonCheckLOS(guard, KinkyDungeonPlayerEntity, playerDist, 1.5, false, false);
			if (touchesPlayer) {

				KDGameData.GuardTimer = Math.max(KDGameData.GuardTimer, 2);
				let oldRestraintItem = KinkyDungeonGetRestraintItem(guard.CurrentRestraintSwapGroup, guard.CurrentRestraintSwapIndex);
				if (KDGameData.GuardApplyTime > applyTime) {
					if (oldRestraintItem && !oldRestraintItem.lock && KinkyDungeonIsLockable(KDRestraint(oldRestraintItem))) {
						let lock = KinkyDungeonGenerateLock(true, KDGetEffLevel(),false, undefined, {enemy: KinkyDungeonJailGuard()});
						KinkyDungeonLock(oldRestraintItem, lock);
						KinkyDungeonSetFlag("suspendJailTick", 2);
						let msg = TextGet("KinkyDungeonJailerFinishLocking")
							.replace("EnemyName", TextGet("Name" + guard.Enemy.name))
							.replace("RestraintName", TextGet("Restraint"+oldRestraintItem.name))
							.replace("LockType", TextGet("Kinky" + lock + "Lock"));
						KinkyDungeonSendTextMessage(5, msg, "yellow", 1);
					}
					guard.CurrentAction = "jailWander";
					guard.gx = KinkyDungeonPlayerEntity.x;
					guard.gy = KinkyDungeonPlayerEntity.y;
					KDUpdateMoveToEntity(guard);
					KDGameData.GuardApplyTime = 0;
				} else if (oldRestraintItem) {
					KinkyDungeonSetFlag("suspendJailTick", 2);
					KinkyDungeonSendActionMessage(4, TextGet("KinkyDungeonJailerStartLocking")
						.replace("EnemyName", TextGet("Name" + guard.Enemy.name))
						.replace("RestraintName", TextGet("Restraint" + oldRestraintItem.name)), "yellow", 2, true);
					KDGameData.GuardApplyTime += delta;
				} else {
					guard.CurrentAction = "jailWander";
					guard.gx = guard.x;
					guard.gy = guard.y;
					KDGameData.GuardApplyTime = 0;
				}
				guard.gx = KinkyDungeonPlayerEntity.x;
				guard.gy = KinkyDungeonPlayerEntity.y;
				KDUpdateMoveToEntity(guard);
			} else {
				KDGameData.GuardTimer = Math.max(KDGameData.GuardTimer, 2);
				KDGameData.GuardApplyTime = 0;
				guard.gx = KinkyDungeonPlayerEntity.x;
				guard.gy = KinkyDungeonPlayerEntity.y;
				KDUpdateMoveToEntity(guard);
			}
		},
	},
	"jailLeashTour": {
		weight: (_guard, _xx, _yy) => {
			if (!KinkyDungeonPlayerInCell()) return 0;
			KDGameData.KinkyDungeonJailTourTimer = 0;
			return (KDGameData.SleepTurns < 1 && KDGameData.KinkyDungeonJailTourTimer < 1 && KinkyDungeonGoddessRep.Ghost >= -45) ? (5 + Math.max(0, (50 + KinkyDungeonGoddessRep.Ghost)/5)) : 0;
		},
		assign: (guard, _xx, _yy) => {
			guard.RemainingJailLeashTourWaypoints = 2 + Math.ceil(KDRandom() * 4);
			guard.CurrentAction = "jailLeashTour";
			guard.KinkyDungeonJailTourInfractions = 0;
			KinkyDungeonInterruptSleep();
			let msg = TextGet("KinkyDungeonRemindJailTourStart",
									KDGetGenericDialogueParams(KDPlayer(), guard)).replace("EnemyName", TextGet("Name" + guard.Enemy.name));

			KinkyDungeonSendDialogue(guard, msg, "#e7cf1a", 4, 9);
		},
		handle: (_guard, xx, yy, delta) => {
			if (KDGameData.KinkyDungeonJailTourTimer > 0) {
				KDGameData.KinkyDungeonJailTourTimer = Math.max(0, KDGameData.KinkyDungeonJailTourTimer - delta);
			}
			KinkyDungeonSetFlag("nojailbreak", 2);
			KinkyDungeonSetFlag("noclosedoors", 2);
			KinkyDungeonSetFlag("notickguardtimer", 7);
			KinkyDungeonHandleLeashTour(xx, yy, "tour");
		},
	},
	"jailLeashTransfer": {
		weight: (_guard, _xx, _yy) => {
			if (!KinkyDungeonPlayerInCell()) return 0;
			KDGameData.KinkyDungeonJailTourTimer = 0;
			return (KDGameData.JailTurns > 30 && KinkyDungeonRandomJailPoint(["jail"], [KinkyDungeonNearestJailPoint(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y)])) ? 5 : 0;
		},
		assign: (guard, _xx, _yy) => {
			guard.RemainingJailLeashTourWaypoints = 1;
			guard.CurrentAction = "jailLeashTransfer";
			guard.KinkyDungeonJailTourInfractions = 0;
			let nearestJail = KinkyDungeonRandomJailPoint(["jail"], [KinkyDungeonNearestJailPoint(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y)]);
			if (nearestJail) {
				guard.NextJailLeashTourWaypointX = nearestJail.x;
				guard.NextJailLeashTourWaypointY = nearestJail.y;
				guard.gx = guard.NextJailLeashTourWaypointX;
				guard.gy = guard.NextJailLeashTourWaypointY;
			}
			KinkyDungeonInterruptSleep();
			let msg = TextGet("KinkyDungeonRemindJailTourStartCell",
									KDGetGenericDialogueParams(KDPlayer(), guard)).replace("EnemyName", TextGet("Name" + guard.Enemy.name));

			KinkyDungeonSendDialogue(guard, msg, "#e7cf1a", 4, 9);
		},
		handle: (_guard, xx, yy, delta) => {
			if (KDGameData.KinkyDungeonJailTourTimer > 0) {
				KDGameData.KinkyDungeonJailTourTimer = Math.max(0, KDGameData.KinkyDungeonJailTourTimer - delta);
			}
			KinkyDungeonSetFlag("nojailbreak", 2);
			KinkyDungeonSetFlag("noclosedoors", 2);
			KinkyDungeonSetFlag("notickguardtimer", 7);
			KinkyDungeonHandleLeashTour(xx, yy, "transfer");
		},
	},
};


let KinkyDungeonJailRemoveRestraintsTimerMin = 90;
let KinkyDungeonJailedOnce = false;
let KDJailReleaseTurns = [
	{minSub: 0, releaseTurns: 250},
	{minSub: 5, releaseTurns: 140},
	{minSub: 40, releaseTurns: 80},
	{minSub: 90, releaseTurns: 40},
];

let KDSecurityLevelHiSec = 0;

let KDJailOutfits: Record<string, {overridelowerpriority: boolean, priority: number, jail: boolean, parole: boolean, restraints: KDJailRestraint[]}> = {
	"jailer": {
		overridelowerpriority: false,
		priority: -1,
		jail: true,
		parole: false,
		restraints: [
			{Name: "WristShackles", Level: 0},
			{Name: "TrapGag", Level: 15},
			{Name: "Stuffing", Level: 25},
			{Name: "FeetShackles", Level: 25},
			{Name: "PrisonBelt", Level: 30, Condition: "ChastityBelt"},
			{Name: "TrapPlug", Level: 30, Condition: "Plug"},
			{Name: "LegShackles", Level: 35},
			{Name: "HighsecLegbinder", Level: 35},
			{Name: "TrapBlindfold", Level: 35, Condition: "NoBlindfolds"},
			{Name: "TrapEarplugs", Level: 99, Condition: "NoEarplugs"},
			{Name: "HighsecBallGag", Level: 40},
			{Name: "HighsecShackles", Level: 40},
			{Name: "TrapArmbinder", Level: 40, Condition: "LessArmbinders", Priority: "MoreArmbinders"},
			{Name: "TrapBoxbinder", Level: 40, Condition: "LessBoxbinders", Priority: "MoreBoxbinders"},
			{Name: "TrapPlug2", Level: 45, Condition: "Plug"},
			{Name: "TrapYoke", Level: 50, Condition: "LessYokes", Priority: "MoreYokes"},
			{Name: "HighsecBallGag", Level: 50, Variant: "AntiMagic", Condition: "Mage"},
			{Name: "TrapFiddle", Level: 60, Condition: "LessYokes", Priority: "MoreYokes"},
			{Name: "TrapPlug3", Level: 60, Condition: "Plug"},
			{Name: "TrapBoots", Level: 60},
			{Name: "HighsecMuzzle", Level: 70},
			{Name: "HighsecArmbinder", Level: 70, Condition: "LessArmbinders", Priority: "MoreArmbinders"},
			{Name: "HighsecBoxbinder", Level: 70, Condition: "LessBoxbinders", Priority: "MoreBoxbinders"},
			{Name: "HighsecStraitjacket", Level: 70, Condition: "LessJackets", Priority: "MoreJackets"},
			{Name: "TrapPlug4", Level: 75, Condition: "Plug"},
			{Name: "HighsecLegbinder", Level: 95},
			{Name: "HighsecBlindfold", Level: 100, Condition: "NoBlindfolds"},
			{Name: "TrapPlug5", Level: 100, Condition: "Plug"},

			{Name: "NeoWristLink", Level: 0},
			{Name: "NeoAnkleLink", Level: 35},
			{Name: "NeoThighLink", Level: 10},
			{Name: "NeoElbowLink", Level: 60},
			{Name: "NeoLinkThighs", Level: 30},
			{Name: "NeoLinkArms", Level: 50},
			{Name: "WristLink", Level: 0},
			{Name: "AnkleLink", Level: 35},
			{Name: "ThighLink", Level: 10},
			{Name: "ElbowLink", Level: 60},
		],
	},
	"ropeRestraints": {
		overridelowerpriority: false,
		priority: 1,
		jail: true,
		parole: true,
		restraints: [
			{Name: "RopeSnakeCuffs", Level: 0},
			{Name: "RopeSnakeCuffsAdv", Level: 5},
			{Name: "RopeSnakeCrotch", Level: 10},
			{Name: "RopeSnakeArmsWrist", Level: 20},
			{Name: "RopeSnakeArmsBoxtie", Level: 20},
			{Name: "RopeSnakeFeet", Level: 20},
			{Name: "RopeSnakeLegs", Level: 30},
			{Name: "RopeSnakeCuffsAdv2", Level: 35},
			{Name: "RopeSnakeFeet2", Level: 40},
			{Name: "RopeSnakeLegs2", Level: 50},
			{Name: "RopeSnakeFeet3", Level: 60},
			{Name: "RopeSnakeLegs3", Level: 70},
			{Name: "RopeSnakeHogtieLink", Level: 80},
		],
	},
	"ropeMagicWeak": {
		overridelowerpriority: false,
		priority: 1,
		jail: true,
		parole: true,
		restraints: [
			{Name: "WeakMagicRopeCuffs", Level: 0},
			{Name: "WeakMagicRopeCuffsAdv", Level: 5},
			{Name: "WeakMagicRopeCrotch", Level: 10},
			{Name: "WeakMagicRopeArmsWrist", Level: 20},
			{Name: "WeakMagicRopeArmsBoxtie", Level: 20},
			{Name: "WeakMagicRopeFeet", Level: 20},
			{Name: "WeakMagicRopeLegs", Level: 30},
			{Name: "WeakMagicRopeCuffsAdv2", Level: 35},
			{Name: "WeakMagicRopeFeet2", Level: 40},
			{Name: "WeakMagicRopeLegs2", Level: 50},
			{Name: "WeakMagicRopeFeet3", Level: 60},
			{Name: "WeakMagicRopeLegs3", Level: 70},
			{Name: "WeakMagicRopeHogtieLink", Level: 90},
		],
	},
	"ropeMagicStrong": {
		overridelowerpriority: false,
		priority: 1,
		jail: true,
		parole: true,
		restraints: [
			{Name: "StrongMagicRopeCuffs", Level: 0},
			{Name: "StrongMagicRopeCuffsAdv", Level: 5},
			{Name: "StrongMagicRopeCrotch", Level: 10},
			{Name: "StrongMagicRopeFeet", Level: 20},
			{Name: "StrongMagicRopeArmsWrist", Level: 20},
			{Name: "StrongMagicRopeArmsBoxtie", Level: 20},
			{Name: "StrongMagicRopeLegs", Level: 30},
			{Name: "StrongMagicRopeCuffsAdv2", Level: 35},
			{Name: "StrongMagicRopeFeet2", Level: 40},
			{Name: "StrongMagicRopeLegs2", Level: 50},
			{Name: "StrongMagicRopeFeet3", Level: 60},
			{Name: "StrongMagicRopeLegs3", Level: 70},
			{Name: "StrongMagicRopeHogtieLink", Level: 100},
		],
	},
	"mithrilRope": {
		overridelowerpriority: false,
		priority: 1,
		jail: true,
		parole: true,
		restraints: [
			{Name: "MithrilRopeCuffs", Level: 0},
			{Name: "MithrilRopeCuffsAdv", Level: 5},
			{Name: "MithrilRopeCrotch", Level: 10},
			{Name: "MithrilRopeArmsWrist", Level: 20},
			{Name: "MithrilRopeArmsBoxtie", Level: 20},
			{Name: "MithrilRopeFeet", Level: 20},
			{Name: "MithrilRopeLegs", Level: 30},
			{Name: "MithrilRopeCuffsAdv2", Level: 35},
			{Name: "MithrilRopeFeet2", Level: 40},
			{Name: "MithrilRopeLegs2", Level: 50},
			{Name: "MithrilRopeFeet3", Level: 60},
			{Name: "MithrilRopeLegs3", Level: 70},
			{Name: "MithrilRopeHogtieLink", Level: 100},
		],
	},
	"celestialRopes": {
		overridelowerpriority: false,
		priority: 1,
		jail: true,
		parole: true,
		restraints: [
			{Name: "CelestialRopeCuffs", Level: 0},
			{Name: "CelestialRopeCuffsAdv", Level: 5},
			{Name: "CelestialRopeCrotch", Level: 10},
			{Name: "CelestialRopeFeet", Level: 20},
			{Name: "CelestialRopeArmsWrist", Level: 20},
			{Name: "CelestialRopeArmsBoxtie", Level: 20},
			{Name: "CelestialRopeLegs", Level: 30},
			{Name: "CelestialRopeCuffsAdv2", Level: 35},
			{Name: "CelestialRopeFeet2", Level: 40},
			{Name: "CelestialRopeLegs2", Level: 50},
			{Name: "CelestialRopeFeet3", Level: 60},
			{Name: "CelestialRopeLegs3", Level: 70},
			{Name: "CelestialRopeHogtieLink", Level: 100},
		],
	},


	"maid": {
		overridelowerpriority: false,
		priority: 1,
		jail: true,
		parole: false,
		restraints: [
			{Name: "TrapMittens", Level: 0},
			{Name: "MaidCBelt", Level: 0, Condition: "ChastityBelt"},
			{Name: "TrapGag", Level: 15},
			{Name: "Stuffing", Level: 20},
			{Name: "MaidGag", Level: 30},
			{Name: "TrapArmbinder", Level: 30, Condition: "LessArmbinders", Priority: "MoreArmbinders"},
			{Name: "TrapBoxbinder", Level: 30, Condition: "LessBoxbinders", Priority: "MoreBoxbinders"},
			{Name: "TrapYoke", Level: 35, Condition: "LessYokes", Priority: "MoreYokes"},
			{Name: "TrapFiddle", Level: 35, Condition: "LessYokes", Priority: "MoreYokes"},
			{Name: "MaidMuzzle", Level: 40},
			{Name: "MaidAnkleCuffs", Level: 40},
			{Name: "MaidJacket", Level: 60, Condition: "LessJackets", Priority: "MoreJackets"},
			{Name: "HeavyYoke", Level: 75, Condition: "LessYokes", Priority: "MoreYokes"},
			{Name: "MaidDress", Level: 100},
			{Name: "MaidTransportJacket", Level: 120, Condition: "LessJackets", Priority: "MoreJackets"},
			{Name: "MaidBelt", Level: 120},
		],
	},

	"latexRestraints": {
		overridelowerpriority: false,
		priority: 1,
		jail: true,
		parole: false,
		restraints: [
			{Name: "LatexBallGag", Level: 0},
			{Name: "LatexBallGag", Level: 10, Variant: "AntiMagic", Condition: "Mage"},
			{Name: "PVCHarness", Level: 30},
			{Name: "LatexArmbinder", Level: 30, Condition: "LessArmbinders", Priority: "MoreArmbinders"},
			{Name: "LatexBoxbinder", Level: 30, Condition: "LessBoxbinders", Priority: "MoreBoxbinders"},
			{Name: "LatexBoots", Level: 40},
			{Name: "LatexCatsuit", Level: 40},
			{Name: "LatexStraitjacket", Level: 60, Condition: "LessJackets", Priority: "MoreJackets"},
			{Name: "LatexOTNGagHeavy", Level: 60},
			{Name: "LatexCorset", Level: 65},
			{Name: "LatexLegbinder", Level: 80},
			{Name: "ExpCollar", Level: 120},
			{Name: "LatexTransportJacket", Level: 120, Condition: "LessJackets", Priority: "MoreJackets"},
		],
	},
	"wolfRestraints": {
		overridelowerpriority: true,
		priority: 2,
		jail: true,
		parole: false,
		restraints: [
			{Name: "WolfCuffs", Level: 0},
			{Name: "WolfCollar", Level: 0},
			{Name: "WolfAnkleCuffs", Level: 10},
			{Name: "WolfHarness", Level: 20},
			{Name: "WolfMittens", Level: 20},
			{Name: "WolfArmbinder", Level: 30, Condition: "LessBoxbinders", Priority: "MoreBoxbinders"},
			{Name: "WolfBallGag", Level: 30},
			{Name: "WolfBallGag", Level: 45, Variant: "AntiMagic", Condition: "Mage"},
			{Name: "WolfPanties", Level: 60},
			{Name: "ControlHarness", Level: 80},
			{Name: "WolfStrongArmbinder", Level: 90, Condition: "LessArmbinders", Priority: "MoreArmbinders"},
			{Name: "WolfPetsuit", Level: 120, Condition: "NoPetsuit", Priority: "MorePetsuits"},
		],
	},
	"expRestraints": {
		overridelowerpriority: true,
		priority: 2,
		jail: true,
		parole: false,
		restraints: [
			{Name: "ExpArmbinder", Level: 0, Condition: "LessBoxbinders", Priority: "MoreBoxbinders"},
			{Name: "LatexCatsuit", Level: 0},
			{Name: "LatexBallGag", Level: 5},
			{Name: "LatexBallGag", Level: 25, Variant: "AntiMagic", Condition: "Mage"},
			{Name: "BlacksteelAnkleCuffs", Level: 30},
			{Name: "ExpBoots", Level: 50},
			{Name: "ExpArmbinderHarness", Level: 60},
			{Name: "ExpCollar", Level: 80},
		],
	},
	"dragonRestraints": {
		overridelowerpriority: true,
		priority: 2,
		jail: true,
		parole: false,
		restraints: [
			{Name: "DragonCollar", Level: 0},
			{Name: "ScaleArmCuffs", Level: 0},
			{Name: "ScaleAnkleCuffs", Level: 10},
			{Name: "DragonStraps", Level: 20},
			{Name: "DragonBallGag", Level: 30},
			{Name: "DragonBallGag", Level: 45, Variant: "AntiMagic", Condition: "Mage"},
			{Name: "DragonArmbinder", Level: 50, Condition: "LessBoxbinders", Priority: "MoreBoxbinders"},
			{Name: "DragonMuzzleGag", Level: 60},
			{Name: "ScaleLegCuffs", Level: 60},
			{Name: "DragonBoots", Level: 90},
			{Name: "DragonStrongStraps", Level: 100, Condition: "LessBoxbinders", Priority: "MoreBoxbinders"},
		],
	},
	"dollsmith": {
		overridelowerpriority: true,
		priority: 7,
		jail: true,
		parole: true,
		restraints: [
			{Name: "ControlHarness", Level: 0},
			{Name: "CyberBelt", Level: 0, Condition: "ChastityBelt"},
			{Name: "CyberBra", Level: 0, Condition: "ChastityBra"},
			{Name: "CyberArmCuffs", Level: 0},
			{Name: "CyberMittens", Level: 0},
			{Name: "LatexCatsuit", Level: 0},
			{Name: "TrackingCollar", Level: 0},
			{Name: "CyberBallGag", Level: 20},
			{Name: "CyberLegCuffs", Level: 30},
			{Name: "CyberPlugGag", Level: 40},
			{Name: "CyberAnkleCuffs", Level: 40},
			{Name: "CyberBallGag", Level: 45, Variant: "AntiMagic", Condition: "Mage"},
			{Name: "CyberHeels", Level: 49},
			{Name: "CyberDollJacket", Level: 60, Condition: "LessJackets", Priority: "MoreJackets"},
			{Name: "CyberMuzzle", Level: 75},
		],
	},
	"kittyRestraints": {
		overridelowerpriority: false,
		priority: 2,
		jail: true,
		parole: true,
		restraints: [
			{Name: "KittyPaws", Level: 0},
			{Name: "KittyGag", Level: 10},
			{Name: "KittyGag", Level: 25, Variant: "AntiMagic", Condition: "Mage"},
			{Name: "KittyMuzzle", Level: 45},
			{Name: "KittyBlindfold", Level: 60, Condition: "NoBlindfolds"},
			{Name: "KittySuit", Level: 80},
			{Name: "KittySuit", Level: 100},
			{Name: "KittyPetSuit", Level: 120, Condition: "NoPetsuit", Priority: "MorePetsuits"},
		],
	},
	"obsidianRestraints": {
		overridelowerpriority: false,
		priority: 2,
		jail: true,
		parole: true,
		restraints: [
			{Name: "ObsidianCollar", Level: 0},
			{Name: "ObsidianArmCuffs", Level: 0},
			{Name: "ObsidianAnkleCuffs", Level: 10},
			{Name: "ObsidianGag", Level: 30},
			{Name: "ObsidianGag", Level: 55, Variant: "AntiMagic", Condition: "Mage"},
			{Name: "ObsidianLegCuffs", Level: 60},
			{Name: "ShadowLatexArmbinder", Level: 70, Condition: "LessArmbinders", Priority: "MoreArmbinders"},
			{Name: "ShadowLatexBoxbinder", Level: 70, Condition: "LessBoxbinders", Priority: "MoreBoxbinders"},
			{Name: "ShadowLatexStraitjacket", Level: 75, Condition: "LessJackets", Priority: "MoreJackets"},
			{Name: "ShadowLatexHeels", Level: 85},
			{Name: "ShadowLatexLegbinder", Level: 100},
			{Name: "ShadowLatexStrongArmbinder", Level: 120, Condition: "LessArmbinders", Priority: "MoreArmbinders"},
			{Name: "ShadowLatexStrongBoxbinder", Level: 120, Condition: "LessBoxbinders", Priority: "MoreBoxbinders"},
			{Name: "ShadowLatexStrongJacket", Level: 120, Condition: "LessJackets", Priority: "MoreJackets"},

		],
	},
	"dressmaker": {
		overridelowerpriority: true,
		priority: 3,
		jail: true,
		parole: true,
		restraints: [
			{Name: "TrapBoots", Level: -50},
			{Name: "KiguMaskSmile", Level: 0, Conditions: ["NoKigu", "Kigu"], flags: ["Random1/4"]},
			{Name: "KiguMask", Level: 0, Conditions: ["NoKigu", "Kigu"], flags: ["Random2/4"]},
			{Name: "KiguMaskEmbarrassed", Level: 0, Conditions: ["NoKigu", "Kigu"], flags: ["Random3/4"]},
		],
	},
	"mithrilRestraints": {
		overridelowerpriority: false,
		priority: 1.5,
		jail: true,
		parole: true,
		restraints: [
			{Name: "MithrilArmCuffs", Level: 0},
			{Name: "MithrilCollar", Level: 0},
			{Name: "MithrilAnkleCuffs", Level: 10},
			{Name: "MithrilLegCuffs", Level: 60},
		],
	},
	"leatherRestraints": {
		overridelowerpriority: false,
		priority: 1,
		jail: true,
		parole: true,
		restraints: [
			{Name: "LeatherArmCuffs", Level: 5},
			{Name: "TrapGag", Level: 10},
			{Name: "TrapMittens", Level: 20},
			{Name: "PanelGag", Level: 20},
			{Name: "PanelGag", Level: 35, Variant: "AntiMagic", Condition: "Mage"},
			{Name: "SturdyLeatherBeltsArms", Level: 40},
			{Name: "TrapHarness", Level: 45},
			{Name: "TrapArmbinder", Level: 50, Condition: "LessArmbinders", Priority: "MoreArmbinders"},
			{Name: "TrapBoxbinder", Level: 50, Condition: "LessBoxbinders", Priority: "MoreBoxbinders"},
			{Name: "TrapLegbinder", Level: 60},
			{Name: "SturdyLeatherBeltsFeet", Level: 70},
			{Name: "SturdyLeatherBeltsLegs", Level: 80},
			{Name: "LeatherHood", Level: 110, Condition: "SenseDepHood"},
			{Name: "LeatherMask", Level: 110, Condition: "SenseDepMask"},
		],
	},
	"dressRestraints": {
		overridelowerpriority: false,
		priority: 1,
		jail: true,
		parole: true,
		restraints: [
			{Name: "BindingDress", Level: 0},
			{Name: "DressGag", Level: 40},
			{Name: "NippleClamps", Level: 40},
			{Name: "DressBra", Level: 60, Condition: "ChastityBra"},
			{Name: "DressCorset", Level: 60},
			{Name: "DressMuzzle", Level: 60},
			{Name: "MagicBelt", Level: 80, Condition: "ChastityBelt"},
		],
	},
};

KDJailOutfits.alchemist = JSON.parse(JSON.stringify(KDJailOutfits.latexRestraints));
KDJailOutfits.apprentice = JSON.parse(JSON.stringify(KDJailOutfits.ropeMagicWeak));
KDJailOutfits.witch = JSON.parse(JSON.stringify(KDJailOutfits.ropeMagicStrong));
KDJailOutfits.elf = JSON.parse(JSON.stringify(KDJailOutfits.mithrilRope));
KDJailOutfits.fuuka = JSON.parse(JSON.stringify(KDJailOutfits.celestialRopes));
KDJailOutfits.angel = JSON.parse(JSON.stringify(KDJailOutfits.celestialRopes));
KDJailOutfits.robot = JSON.parse(JSON.stringify(KDJailOutfits.dollsmith));
KDJailOutfits.cyborg = JSON.parse(JSON.stringify(KDJailOutfits.dollsmith));


function KDShouldUpdateJailFlags(player: entity): boolean {
	return !KinkyDungeonFlags.get("JailRandom");
}

function KDRerollJailFlags(player: entity) {
	for (let i = 2; i <= KDNumberOfJailRandoms; i++) {
		let id = Math.ceil(KDRandom()* i) ;
		for (let ii = 1; ii <= i; ii++) {
			KinkyDungeonSetFlag("Random" + ii + '/' + i, ii == id ? -1 : 0);
		}
	}
	KinkyDungeonSetFlag("JailRandom", 1000);
}

let KDJailConditions: Record<string, (r: KDJailRestraint) => boolean> = {
	Mage: (_r) => {
		return KinkyDungeonStatManaMax > 17;
	},
	Warrior: (_r) => {
		return KinkyDungeonStatWillMax > 17;
	},

	
	Kigu: (_r) => {
		return KinkyDungeonFlags.get("displayCD") > 0;
	},
	Rogue: (_r) => {
		return KinkyDungeonStatStaminaMax > 17;
	},
	Kinky: (_r) => {
		return KinkyDungeonStatDistractionMax > 17;
	},
	NoUnmasked: (_r) => {
		return !KinkyDungeonStatsChoice.get("Unmasked");
	},
	Hood: (_r) => {
		return !KinkyDungeonStatsChoice.get("NoHood");
	},
	Plug: (_r) => {
		return !KinkyDungeonPlayerTags.get("SupremeBelt");
	},
	Clamp: (_r) => {
		return !KinkyDungeonPlayerTags.get("SupremeBra");
	},
	SenseDep: (_r) => {
		return !KinkyDungeonStatsChoice.get("NoSenseDep");
	},
	SenseDepMask: (_r) => {
		return !KinkyDungeonStatsChoice.get("NoSenseDep") && !KinkyDungeonStatsChoice.get("Unmasked");
	},
	SenseDepHood: (_r) => {
		return !KinkyDungeonStatsChoice.get("NoSenseDep") && !KinkyDungeonStatsChoice.get("NoHood");
	},
	ChastityBra: (_r) => {
		return !!(!KinkyDungeonStatsChoice.get("FreeBoob2") && (KinkyDungeonPlayerTags.get("ItemNipples") || !KinkyDungeonStatsChoice.get("FreeBoob1")));
	},
	ChastityBelt: (_r) => {
		return !!(!KinkyDungeonStatsChoice.get("NoBelt2") && ((KinkyDungeonPlayerTags.get("ItemVulva") || KinkyDungeonPlayerTags.get("ItemVulvaPiercings") || KinkyDungeonPlayerTags.get("ItemButt")) || !KinkyDungeonStatsChoice.get("NoBelt1")));
	},
	NoPetsuit: (_r) => {
		return !KinkyDungeonStatsChoice.get("NoPet");
	},
	NoKigu: (_r) => {
		return !KinkyDungeonStatsChoice.get("NoKigu");
	},
	NoBlindfolds: (_r) => {
		return !KinkyDungeonStatsChoice.get("NoBlindfolds");
	},
	NoEarplugs: (_r) => {
		return !KinkyDungeonStatsChoice.get("NoEarplugs");
	},
	LessArmbinders: (_r) => {
		return !KinkyDungeonStatsChoice.get("Less_Armbinders")
			|| (KinkyDungeonStatsChoice.get("Less_Jackets")
			&& KinkyDungeonStatsChoice.get("Less_Boxbinders")
			&& KinkyDungeonStatsChoice.get("Less_Yokes"));
	},
	LessBoxbinders: (_r) => {
		return !KinkyDungeonStatsChoice.get("Less_Boxbinders")
			|| (KinkyDungeonStatsChoice.get("Less_Jackets")
			&& KinkyDungeonStatsChoice.get("Less_Armbinders")
			&& KinkyDungeonStatsChoice.get("Less_Yokes"));
	},
	LessJackets: (_r) => {
		return !KinkyDungeonStatsChoice.get("Less_Jackets")
			|| (KinkyDungeonStatsChoice.get("Less_Armbinders")
			&& KinkyDungeonStatsChoice.get("Less_Boxbinders")
			&& KinkyDungeonStatsChoice.get("Less_Yokes"));
	},
	LessYokes: (_r) => {
		return !KinkyDungeonStatsChoice.get("Less_Yokes")
			|| (KinkyDungeonStatsChoice.get("Less_Jackets")
			&& KinkyDungeonStatsChoice.get("Less_Boxbinders")
			&& KinkyDungeonStatsChoice.get("Less_Armbinders"));
	},
	MoreArmbinders: (_r) => {
		return KinkyDungeonStatsChoice.get("More_Armbinders") || KinkyDungeonFlags.get("prefer_armbinder");
	},
	MorePetsuits: (_r) => {
		return KinkyDungeonStatsChoice.get("More_Petsuits") || KinkyDungeonFlags.get("prefer_petsuit");
	},
	MoreYokes: (_r) => {
		return KinkyDungeonStatsChoice.get("More_Yokes") || KinkyDungeonFlags.get("prefer_yoke");
	},
	MoreBoxbinders: (_r) => {
		return KinkyDungeonStatsChoice.get("More_Boxbinders") || KinkyDungeonFlags.get("prefer_boxbinder");
	},
	MoreJackets: (_r) => {
		return KinkyDungeonStatsChoice.get("More_Jackets") || KinkyDungeonFlags.get("prefer_jacket");
	},
};
