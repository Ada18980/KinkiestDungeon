"use strict";

type KDSpellSpecialCode = (
	spell: spell,
	data: any,
	targetX: number,
	targetY: number,
	tX: number,
	tY: number,
	entity: entity,
	enemy: entity,
	moveDirection: MoveDirection,
	bullet: any, /** TODO add bullet definition */
	miscast: boolean,
	faction: string,
	cast: any, /** Todo add CastInfo definition */
	selfCast: boolean) => void | string;

let KinkyDungeonSpellSpecials: Record<string, KDSpellSpecialCode> = {
	"analyze": (_spell, _data, targetX, targetY, _tX, _tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let en = KinkyDungeonEnemyAt(targetX, targetY);
		if (en) {
			if (!en.buffs || !en.buffs.Analyze) {
				if (_miscast) return "Miscast";
				if (!en.buffs) en.buffs = {};
				KDApplyBuffToEntity(en, {
					id: "Analyze",
					aura: KDBaseWhite,
					type: "DamageAmp",
					duration: 99999,
					power: 0.3,
					player: false,
					enemies: true,
					maxCount: 3,
					tags: ["defense", "damageTaken"],
				});
				KDApplyBuffToEntity(en, {id: "Analyze2", type: "Info", duration: 99999, power: 1.0, player: false, enemies: true, tags: ["info"]});
			} else return "Fail";
		} else {
			let tile = KinkyDungeonTilesGet(targetX + "," + targetY);
			if (tile) {
				if (tile.Loot && tile.Roll) {
					if (_miscast) return "Miscast";
					let event = KinkyDungeonLoot(MiniGameKinkyDungeonLevel, KDCurrIndex(), tile.Loot, tile.Roll, tile, true);
					if (event.trap || tile.lootTrap) KinkyDungeonSendActionMessage(10, TextGet("KinkyDungeonShrineTooltipTrap"), KDBaseRed, 2);
					else KinkyDungeonSendActionMessage(10, TextGet("KinkyDungeonShrineTooltipNoTrap"), KDBaseLightGreen, 2);

				} else return "Fail";
			} else return "Fail";
		}
	},
	"LeashSpell": (spell, _data, targetX, targetY, _tX, _tY, entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let en = KinkyDungeonEntityAt(targetX, targetY);
		if (en != entity) {
			if (!KDLeashReason.PlayerLeash(undefined)) {
				KinkyDungeonSendActionMessage(7, TextGet("KDLeashSpellCant", KDGetGenericDialogueParams(entity, en)), "#e64539", 1);
				return "Fail";
			} else if (!KDLeashReason.PlayerLeash(en)) {
				KinkyDungeonSendActionMessage(7, TextGet("KDLeashSpellMustTie", KDGetGenericDialogueParams(entity, en)), "#e64539", 1);
				return "Fail";
			}
		}

		if (en) {
			if (en == entity) {
				KinkyDungeonSendActionMessage(7, TextGet("KDLeashSpellRemoveAll", KDGetGenericDialogueParams(entity, en)), "#63ab3f", 1);
				KDBreakAllLeashedTo(en, "PlayerLeash");
				return "Cast";
			} else {
				if (KDGetLeashedToCount(entity) >= 3) {
					KinkyDungeonSendActionMessage(7, TextGet("KDTooManyLeashes"), "#e64539", 1);
					return "Fail";
				}
				if (!(en.leash?.reason == "PlayerLeash")) {
					KinkyDungeonSendActionMessage(7, TextGet("KDLeashSpell", KDGetGenericDialogueParams(entity, en)).replace("ENMY", KDGetEnemyTypeName(en)), "#63ab3f", 1);
					KinkyDungeonAttachTetherToEntity(spell.range, entity, en, "PlayerLeash", "#e64539", 7);
					return "Cast";

				} else if (en.leash?.reason == "PlayerLeash") {
					KinkyDungeonSendActionMessage(7, TextGet("KDLeashSpellRemove", KDGetGenericDialogueParams(entity, en)).replace("ENMY", KDGetEnemyTypeName(en)), "#63ab3f", 1);
					KDBreakTether(en);
					return "Cast";
				}
			}
			return "Fail";
		} else {
			return "Fail";
		}
	},
	"BoulderKick": (spell, _data, targetX, targetY, tX, tY, entity, _enemy, moveDirection, bullet, miscast, faction, cast, selfCast) => {
		let en = KinkyDungeonEnemyAt(targetX, targetY);
		if (en) {
			if (en.Enemy.tags.summonedRock) {
				if (miscast) return "Miscast";
				en.hp = 0;
				en.faction = "Player";
				en.rage = 0;
				en.hostile = 0;
				let spell2 = KinkyDungeonFindSpell("BoulderKicked", true);
				let size = (spell2.size) ? spell2.size : 1;
				let xx = entity.x;
				let yy = entity.y;
				if (!bullet || (bullet.spell && bullet.spell.cast && bullet.spell.cast.offset)) {
					xx += moveDirection.x;
					yy += moveDirection.y;
				}
				let b = KinkyDungeonLaunchBullet(xx, yy,
					tX-entity.x,tY - entity.y,
					spell2.speed, {noSprite: spell2.noSprite, faction: faction, name:spell2.name, block: spell2.block, volatile: spell2.volatile, blockType: spell2.blockType,
						volatilehit: spell2.volatilehit,
						source: entity?.id,
						width:size, height:size, summon:spell2.summon, cast: cast, dot: spell2.dot,
						bulletColor: spell.bulletColor, bulletLight: spell.bulletLight,
						effectTile: spell2.effectTile, effectTileDurationMod: spell2.effectTileDurationMod,
						effectTileTrail: spell2.effectTileTrail, effectTileDurationModTrail: spell2.effectTileDurationModTrail, effectTileTrailAoE: spell2.effectTileTrailAoE,
						passthrough: spell2.noTerrainHit, noEnemyCollision: spell2.noEnemyCollision, alwaysCollideTags: spell2.alwaysCollideTags, nonVolatile:spell2.nonVolatile, noDoubleHit: spell2.noDoubleHit,
						pierceEnemies: spell2.pierceEnemies, piercing: spell2.piercing, events: spell2.events,
						lifetime:miscast || selfCast ? 1 : (spell2.bulletLifetime ? spell2.bulletLifetime : 1000), origin: {x: entity.x, y: entity.y}, range: KDGetSpellRange(spell2), hit:spell2.onhit,
						damage: {evadeable: spell2.evadeable, noblock: spell2.noblock,  damage:spell2.power, type:spell2.damage, crit: spell2.crit, bindcrit: spell2.bindcrit, bind: spell2.bind,
							shield_crit: spell2?.shield_crit, // Crit thru shield
							shield_stun: spell2?.shield_stun, // stun thru shield
							shield_freeze: spell2?.shield_freeze, // freeze thru shield
							shield_bind: spell2?.shield_bind, // bind thru shield
							shield_snare: spell2?.shield_snare, // snare thru shield
							shield_slow: spell2?.shield_slow, // slow thru shield
							shield_distract: spell2?.shield_distract, // Distract thru shield
							shield_vuln: spell2?.shield_vuln, // Vuln thru shield
							bindEff: spell2.bindEff, distract: spell2.distract, distractEff: spell2.distractEff, desireMult: spell2.desireMult, boundBonus: spell2.boundBonus, time:spell2.time, flags:spell2.damageFlags}, spell: spell2}, miscast,
					entity.x, entity.y);
				b.visual_x = entity.x;
				b.visual_y = entity.y;
				KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(entity, en)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			} else return "Fail";
		} else return "Fail";
	},
	"Volcanism": (spell, _data, targetX, targetY, _tX, _tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) =>  {
		let rocks = [];
		for (let e of KDMapData.Entities) {
			if (spell.filterTags.some((tag: string) => {return e.Enemy.tags[tag];}) && KDistEuclidean(targetX - e.x, targetY - e.y) <= spell.aoe
				&& (!e.buffs || !KinkyDungeonHasBuff(e.buffs, KDVolcanism.id))) {
				rocks.push(e);
			}
		}
		if (rocks.length == 0) return "Fail";
		for (let rock of rocks) {
			if (_miscast) return "Miscast";
			KDApplyBuffToEntity(rock, KDVolcanism);
			rock.hostile = 9999;
		}
		KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
	},
	"dress": (spell, _data, _targetX, _targetY, _tX, _tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		if (_miscast) return "Miscast";
		KinkyDungeonSetDress(spell.outfit);
		KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
	},
	"MoiraiScissors": (spell, _data, _targetX, _targetY, tX, tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let enList = KDNearbyEnemies(tX, tY, spell.range);

		if (enList.length > 0) {
			let succeed = false;
			for (let en of enList) {
				if (KDAllied(en) && en.boundLevel > 0) {
					if (_miscast) return "Miscast";
					succeed = true;
					// Free allies
					en.boundLevel = 0;
					en.specialBoundLevel = {};
				}
				if (KDHostile(en) && KDIsHumanoid(en)) {
					if (_miscast) return "Miscast";
					succeed = true;
					// Disrobe enemies
					KDApplyBuffToEntity(en, {
						id: "MoiraiDisrobe",
						aura: "#ff88ff", auraSprite: "Disrobe",
						duration: spell.time,
						power: spell.power,
						type: "charmDamageResist",
					});
					KDApplyBuffToEntity(en, {
						id: "MoiraiDisrobe2",
						duration: spell.time,
						power: 10,
						type: "ArmorBreak",
					});
					KDApplyBuffToEntity(en, {
						id: "MoiraiDisrobe3",
						duration: spell.time,
						power: 10,
						type: "SpellResistBreak",
					});
				}
			}
			if (succeed) {
				KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/MagicSlash.ogg");
				KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
				KDChangeCharge("divine", "weapon", "wepSpecial", -KinkyDungeonGetChargeCost(spell));
				return "Cast";
			}

			KinkyDungeonSendActionMessage(3, TextGet("KDMoiraiFail"), KDBaseRed, 2);
			return "Fail";
		}
		KinkyDungeonSendActionMessage(3, TextGet("KDMoiraiFail"), KDBaseRed, 2);
		return "Fail";
	},
	"Charge": (spell, _data, targetX, targetY, _tX, _tY, entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let cost = KDAttackCost().attackCost + KDSprintCost(undefined, undefined, true);
		let en = KinkyDungeonEntityAt(targetX, targetY);
		let space = false;
		let dash_x = targetX;
		let dash_y = targetY;
		let push_x = targetX;
		let push_y = targetY;
		let powerful = false;
		if (en?.Enemy) {
			if (KinkyDungeonHasStamina(-cost)) {
				let dist = KDistChebyshev(en.x - entity.x, en.y - entity.y);
				if (dist < 1.5) {
					// if enemy is nearby we need room to push them
					push_x = en.x*2 - entity.x;
					push_y = en.y*2 - entity.y;
					if (KinkyDungeonNoEnemy(push_x, push_y) && KDIsMovable(push_x, push_y)) {
						space = true;
					}
				} else {
					// Otherwise we need a space between us and the enemy
					dash_x = Math.round((en.x + entity.x) / 2);
					dash_y = Math.round((en.y + entity.y) / 2);
					push_x = en.x + dash_x - entity.x;
					push_y = en.y + dash_y - entity.y;
					if (KinkyDungeonNoEnemy(dash_x, dash_y) && KDIsMovable(dash_x, dash_y)) {
						space = true;
					}
				}
				if (space) {
					if (_miscast) return "Miscast";
					let origHP = en.hp;
					let result = KinkyDungeonLaunchAttack(en, 1);
					if (en.hp <= origHP * 0.8 + 0.01) powerful = true;
					let failPush = true;
					if (result == "confirm" || result == "dialogue") return "Fail";
					if (result == "hit" || result == "capture") {
						if (!KDIsImmobile(en, true) && powerful && KinkyDungeonNoEnemy(push_x, push_y) && KDIsMovable(push_x, push_y)) {
							let xx = en.x;
							let yy = en.y;
							KDMoveEntity(en, push_x, push_y, false);
							KDMovePlayer(xx, yy, true, true);
							KinkyDungeonRemoveBuffsWithTag(en, ["displaceend"]);
							KinkyDungeonRemoveBuffsWithTag(KDPlayer(), ["displaceend"]);
							failPush = false;
						} else if (KinkyDungeonNoEnemy(dash_x, dash_y) && KDIsMovable(dash_x, dash_y)) {
							KDMovePlayer(dash_x, dash_y, true, true);
						}
						if (failPush && powerful) {
							KinkyDungeonDamageEnemy(en, {
								type: "crush",
								damage: 0.15 * en.Enemy.maxhp,
								time: 2,
								bind: 0,
							}, false, false, spell, undefined, entity);
						}
						KinkyDungeonSendTextMessage(8, TextGet("KinkyDungeonSpellCastCharge"), "#e7cf1a", 1, false);
						KDChangeStamina(spell.name, "spell", "cast", KDSprintCost(undefined, undefined, true));
					} else if (result == "miss") {
						if (KinkyDungeonNoEnemy(dash_x, dash_y) && KDIsMovable(dash_x, dash_y)) {
							KDMovePlayer(dash_x, dash_y, true, true);
						}
						KinkyDungeonSendTextMessage(8, TextGet("KDChargeFail_AttackMiss"), KDBaseRed, 1, true);
					}
					KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/Miss.ogg");
					return "Cast";
				} else {
					KinkyDungeonSendTextMessage(8, TextGet("KDChargeFail_NoSpace"), KDBaseRed, 1, true);
				}
			} else {
				KinkyDungeonSendTextMessage(8, TextGet("KDChargeFail_NoStamina"), KDBaseRed, 1, true);
			}
		} else {
			KinkyDungeonSendTextMessage(8, TextGet("KDChargeFail_NoTarget"), KDBaseRed, 1, true);
		}
		return "Fail";
	},

	"Bondage": (spell, _data, targetX, targetY, _tX, _tY, entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let en = KinkyDungeonEntityAt(targetX, targetY);
		if (en?.Enemy) {
			let cp = KinkyDungeoCheckComponents(spell, entity.x, entity.y, false);
			let fail = cp.failed.length > 0;
			if (!fail) {
				let castdata = {
					targetX: targetX,
					targetY: targetY,
					spell: spell,
					components: cp.components,
					flags: {
						miscastChance: KinkyDungeonMiscastChance,
					},
					gaggedMiscastFlag: false,
					gaggedMiscastType: "Gagged",
				};
				let cpp = KinkyDungeoCheckComponentsPartial(spell,
					entity.x,
					entity.y,
					false,
					false,
				);

				if (cpp.length > 0)
					KDDoGaggedMiscastFlag(castdata, cpp);

				if (castdata.gaggedMiscastFlag) fail = true;
			}
			if (!fail) {
				if (KDCanBind(en)) {
					//KDGameData.InventoryAction = "Bondage";

					let canApply = KDCanApplyBondageMsg(en, entity,
						KinkyDungeonTargetingSpellItem ? (
							KDRestraint(KinkyDungeonTargetingSpellItem)?.quickBindCondition ?
							(t: entity, p: entity) => (KDQuickBindConditions[KDRestraint(KinkyDungeonTargetingSpellItem)?.quickBindCondition](
								t, p,
								KDRestraint(KinkyDungeonTargetingSpellItem),
								KinkyDungeonTargetingSpellItem)) :
							undefined
						) : undefined, KinkyDungeonTargetingSpellItem ? KDRestraint(KinkyDungeonTargetingSpellItem) : undefined, false);
					if (!canApply) {
						KinkyDungeonSendTextMessage(8, TextGet("KDBondageFailInvalidTarget"
							+ (KinkyDungeonTargetingSpellItem ? (KDRestraint(KinkyDungeonTargetingSpellItem).quickBindCondition || "") : "")), KDBaseRed, 1, true);
					}

					if (KinkyDungeonTargetingSpellItem) {
						let r = KDRestraint(KinkyDungeonTargetingSpellItem);
						let raw = r.shrine.includes("Raw");

						if (raw) {
							KDNPCBindingGeneric = true;

							KDSelectedGenericRestraintType = Object.values(KDRestraintGenericTypes).find(
								(type) => {return type.raw == r.name;}
							)?.raw || null;

							KDCurrentRestrainingTarget = en.id;
							KDGoToScreen("Bondage");
							// Select non wrists
							UpdateRestraintBindingData = true;
							KDNPCBindingSelectedSlot = null;
							//KDSetBindingSlot(NPCBindingGroups[3].layers[2], NPCBindingGroups[4]);
						} else {
							// get the binding slot this item fits in
							let slots = KDGetNPCBindingSlotForItem(r, en.id);
							if (slots) {
								let rs = KDGetNPCRestraints(en.id);
								if (rs && rs[slots.sgroup.id] != undefined) {
									// If its filled we indicate to the player that its full
									KDNPCBindingGeneric = false;
									UpdateRestraintBindingData = true;
									KDNPCBindingSelectedRow = slots.row;
									KDNPCBindingSelectedSlot = slots.sgroup;
									KDSelectedGenericBindItem = KinkyDungeonTargetingSpellItem.name;
								} else {
									// if it's empty we attempt to apply it
									let condition = KDCanEquipItemOnNPC(r, en.id, KDWillingBondage(en, entity), r.DefaultLock, r.curse);
									if (condition) {
										KinkyDungeonSendTextMessage(8,
											TextGet("KDBondageCondition_" + condition),
											KDBaseRed, 1, true);

										KDCurrentRestrainingTarget = en.id;
										KDGoToScreen("Bondage");
										// Hover the new item
										KDNPCBindingGeneric = false;
										UpdateRestraintBindingData = true;
										KDNPCBindingSelectedRow = slots.row;
										KDNPCBindingSelectedSlot = slots.sgroup;
										KDSelectedGenericBindItem = KinkyDungeonTargetingSpellItem.name;
									} else if (canApply) {
										KDInputSetNPCRestraint({
											slot: slots.sgroup.id,
											id: undefined,
											faction: KinkyDungeonTargetingSpellItem.faction,
											restraint: KinkyDungeonTargetingSpellItem.name,
											restraintid: KinkyDungeonTargetingSpellItem.id,
											data: KinkyDungeonTargetingSpellItem.data,
											seed: KinkyDungeonTargetingSpellItem.seed,
											lock: "",
											variant: undefined,
											events: KinkyDungeonTargetingSpellItem.events,
											powerbonus: undefined,
											inventoryVariant: KinkyDungeonTargetingSpellItem.inventoryVariant,
											npc: en.id,
											player: entity?.id,
											name: undefined,
										});

										KinkyDungeonSendTextMessage(10,
											TextGet("KDTieUpEnemy")
												.replace("RSTR",
													KDGetItemName(KinkyDungeonTargetingSpellItem))//TextGet("Restraint" + KDRestraint(item)?.name))
												.replace("ENNME",
													TextGet("Name" + en?.Enemy.name))
												.replace("AMNT",
													"" + Math.round(100 * en?.boundLevel / en?.Enemy.maxhp)),
											KDBaseWhite, 1);

										KinkyDungeonAdvanceTime(1, true);
										KDSetCollFlag(en.id, "restrained", 1);
										KDSetCollFlag(en.id, "restrained_recently", 24);
										if (KDNPCChar.get(en.id))
											KDRefreshCharacter.set(KDNPCChar.get(en.id), true);
									}
								}
							} else {
								KinkyDungeonSendTextMessage(8,
									TextGet("KDAlreadyBound"),
									KDBaseRed, 1, true);

								KDCurrentRestrainingTarget = en.id;
								KDGoToScreen("Bondage");
								KinkyDungeonSetFlag("quickBind", 1);
								// Hover the new item
								KDNPCBindingGeneric = false;
								slots = KDGetNPCBindingSlotForItem(r, en.id, true);
								if (slots) {
									UpdateRestraintBindingData = true;
									KDNPCBindingSelectedRow = slots.row;
									KDNPCBindingSelectedSlot = slots.sgroup;
								}
								KDSelectedGenericBindItem = KinkyDungeonTargetingSpellItem.name;
								//KinkyDungeonTargetingSpellItem = null;
							}
						}
						return "Cast";
					} else {

						KDCurrentRestrainingTarget = en.id;
						KDGoToScreen("Bondage");

						// Select non wrists
						UpdateRestraintBindingData = true;
						KDNPCBindingSelectedSlot = null;

						// Select wrists
						//KDSetBindingSlot(NPCBindingGroups[3].layers[2], NPCBindingGroups[4]);

						KinkyDungeonSendTextMessage(8, TextGet("KDBondageTarget"), KDBaseRed, 1, true);
						return "Fail";
					}

					//KinkyDungeonCurrentFilter = LooseRestraint;
				} else {
					KinkyDungeonSendTextMessage(8, TextGet("KDBondageFailInvalidTarget"), KDBaseRed, 1, true);
					return "Fail";
				}
			}
			KinkyDungeonSendTextMessage(8, TextGet("KDBondageFailComponents"), KDBaseRed, 1, true);
			return "Fail";

		} else if (en == entity && entity == KDPlayer()) {
			if (KinkyDungeonTargetingSpellItem) {
				if (KDIsGeneric(KinkyDungeonTargetingSpellItem)) {
					KDShowInventory(null);
					KinkyDungeonCurrentFilter = LooseRestraint;
					KDCurrentAlternateInventory = "GenericRaw";

					let filteredInventory = KinkyDungeonFilterInventory(KinkyDungeonCurrentFilter, undefined,
						undefined, undefined, undefined, KDInvFilter,
						KDInventoryActionContainer(entity)?.items);
					let index = filteredInventory.findIndex((element) => {return element.item.name == KinkyDungeonTargetingSpellItem.name;});
					if (index >= 0) {
						KinkyDungeonCurrentPageInventory = index;
					}
				} else {
					let r = KDRestraint(KinkyDungeonTargetingSpellItem);
					if (r) {
						let equippable = false;
						if (KDDebugLink) {
							equippable = KDCanAddRestraint(r, true, "", false,
								KinkyDungeonTargetingSpellItem, true, true);
						} else {
							equippable = !KinkyDungeonGetRestraintItem(r.Group)
								|| KDCurrentItemLinkable(KinkyDungeonGetRestraintItem(r.Group), r);
						}
						if (equippable) {
							if (KDSendInput("equip", {name: KinkyDungeonTargetingSpellItem.name,
								inventoryVariant: KinkyDungeonTargetingSpellItem.name != r.name ?
									KinkyDungeonTargetingSpellItem.name : undefined,
								faction: KinkyDungeonTargetingSpellItem.faction,
								group: r.Group, curse: KinkyDungeonTargetingSpellItem.curse,
								currentItem: KinkyDungeonGetRestraintItem(r.Group) ?
									KinkyDungeonGetRestraintItem(r.Group).name : undefined,
								events: Object.assign([], KinkyDungeonTargetingSpellItem.events)}, undefined, undefined, true)) {
								return "Cast";
							} else {
								KinkyDungeonSendTextMessage(8, TextGet("KDBondageFailError"), KDBaseRed, 1, true);
							}
						} else {
							KinkyDungeonSendTextMessage(8, TextGet("KDBondageFailCantAdd"), KDBaseRed, 1, true);
						}


					} else {
						KinkyDungeonSendTextMessage(8, TextGet("KDBondageFailError"), KDBaseRed, 1, true);
					}
				}
			}
			KinkyDungeonSendTextMessage(8, TextGet("KDBondageFailNoSelect"), KDBaseRed, 1, true);
			return "Fail";
		}
		KinkyDungeonSendTextMessage(8, TextGet("KDBondageFailNoTarget"), KDBaseRed, 1, true);
		return "Fail";
	},
	"Pickaxe": (spell, _data, targetX, targetY, _tX, _tY, entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let tile = KinkyDungeonMapGet(targetX, targetY);
		if (KDCrackableTiles.includes(tile)) {
			
			let fail = false;/*KinkyDungeoCheckComponents(spell, entity.x, entity.y, false).length > 0;
			if (!fail) {
				let castdata = {
					targetX: targetX,
					targetY: targetY,
					spell: spell,
					flags: {
						miscastChance: KinkyDungeonMiscastChance,
					},
					gaggedMiscastFlag: false,
					gaggedMiscastType: "Gagged",
				};
				KDDoGaggedMiscastFlag(castdata);

				if (castdata.gaggedMiscastFlag) fail = true;
			}*/
			if (!fail) {
				let tileOppX = targetX + Math.sign(targetX - entity.x);
				let tileOppY = targetY + Math.sign(targetY - entity.y);
				let oppTile = KinkyDungeonMapGet(tileOppX, tileOppY);
				if (KDCrackableTiles.includes(oppTile) || KDInteractableTiles.includes(oppTile)) {
					if (_miscast) return "Miscast";
					KDChangeStamina(KinkyDungeonPlayerDamage?.name || "Pickaxe", "weapon", "wepSpecial", -3, false, 1);
					KDCrackTile(targetX, targetY, undefined, {});
					KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
					KinkyDungeonSendTextMessage(8, TextGet("KDPickaxeSucceed"), KDBaseMint, 1, false);
					return "Cast";
				}
				KinkyDungeonSendTextMessage(8, TextGet("KDPickaxeFailNoOpen"), KDBaseWhite, 1, true);
				return "Fail";
			}
			KinkyDungeonSendTextMessage(8, TextGet("KDPickaxeFailNoComp"), KDBaseRed, 1, true);
			return "Fail";
		}
		KinkyDungeonSendTextMessage(8, TextGet("KDPickaxeFailNoTarget"), KDBaseRed, 1, true);
		return "Fail";
	},
	"CommandWord": (spell, data, targetX, targetY, _tX, _tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		
		let lockTileLocation = targetX + "," + targetY;
		let lockTile = KinkyDungeonTilesGet(lockTileLocation);
		
		let gagTotal = KinkyDungeonGagTotal();
		if (!KDSpellIgnoreComp(spell) && (data.gaggedMiscastFlag && gagTotal >= 0.25)) {
			KinkyDungeonSendTextMessage(8, 
				TextGet(
					lockTile?.Lock?.includes("Purple") ? "KinkyDungeonUnlockDoorPurpleUseGaggedFail"
					: "KDCommandWordFail_Miscast"), KDBaseRed, 1);
			if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/SoftShield.ogg");
			return "Miscast";
		}
		
		if (lockTile?.Lock?.includes("Purple") && !KinkyDungeonEnemyAt(targetX, targetY)) {
			lockTile.OGLock = lockTile.Lock;
			lockTile.Lock = undefined;
			lockTile.LockSeen = undefined;
			if (lockTile.Type == "Lock") delete lockTile.Type;
			KDUpdateDoorNavMap();
			if (KinkyDungeonTargetTileLocation == lockTileLocation) {
				KinkyDungeonTargetTile = null;
				KinkyDungeonTargetTileLocation = "";
			}
			KDModalArea = false;
			if (gagTotal) {
				KinkyDungeonSendActionMessage(10, TextGet("KinkyDungeonUnlockDoorPurpleUseGagged"), "#aa44ff", 1);
			} else {
				KinkyDungeonSendActionMessage(10, TextGet("KinkyDungeonUnlockDoorPurpleUse"), "#aa44ff", 1);
			}
			KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
			return "Cast";
		}
		let en = KinkyDungeonEnemyAt(targetX, targetY);
		if (en) {
			let cc = false;
			if (en.boundLevel > 0) {
				if (_miscast) return "Miscast";
				if (KDHostile(en) && en.hp <= en.Enemy.maxhp * 0.1) {
					en.ceasefire = 50;
				} else if (!KDHostile(en) && en.hp <= en.Enemy.maxhp * 0.1) {
					en.faction = "Player";
					let ff = KDGetFactionOriginal(en);
					if (!KinkyDungeonHiddenFactions.has(ff)) {
						KinkyDungeonChangeFactionRep(ff, 0.005);
					}
				}
				if (en.buffs)
					for (let b of Object.values(en.buffs)) {
						if (b.tags && b.tags.includes("commandword")) {
							b.duration = 0;
						}
					}
				KDUntieEnemy(en, 2*spell.power, false, false);

				cc = true;

				if (!KDHelpless(en)) {
					KDRescueRepGain(en);
				}
			}

			if (KDRescueEnemy("Unlock", en, true) || cc) {
				if (_miscast) return "Miscast";
				KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity, en)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
				KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
				if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/Magic.ogg");
				return "Cast";
			}
			KinkyDungeonSendTextMessage(8, TextGet("KDCommandWordFail_NoEnemy", KDGetGenericDialogueParams(_entity, en)), KDBaseRed, 1, true);
			return "Fail";
		} else if (targetX == KinkyDungeonPlayerEntity.x && targetY == KinkyDungeonPlayerEntity.y) {
			let unlocking = false;
			if (spell.aoe > 0) {
				for (let r of KinkyDungeonPlayerGetRestraintsWithLocks(KDMagicLocks, true)) {
					KinkyDungeonLock(r, "", false, false, false, false);
					unlocking = true;
				}
				KinkyDungeonSendTextMessage(4, TextGet("KinkyDungeonPurpleLockRemove"), "#e7cf1a", 2);
				KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
				if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/Magic.ogg");
			} else if (data.lockGroup) {
				let item = KinkyDungeonGetRestraintItem(data.lockGroup);
				if (item && data.lockIndex) {
					item = KDDynamicLinkList(item, true)[data.lockIndex];
				}
				if (item && KDMagicLocks.includes(item.lock) && KDIsItemAccessible(item)) {
					KinkyDungeonLock(item, "");
					KinkyDungeonSendTextMessage(4, TextGet("KinkyDungeonPurpleLockRemove"), "#e7cf1a", 2);
					KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
					if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/Magic.ogg");
					unlocking = true;
				}
			} else {
				let items = KinkyDungeonPlayerGetRestraintsWithLocks(KDMagicLocks, true);
				items = items.filter(i => KDIsItemAccessible(i));
				if (items.length > 0) {
					KDGameData.InventoryAction = "RemoveMagicLock";
					KDShowInventory(null);
					KinkyDungeonCurrentFilter = Restraint;
					KDGameData.InventoryActionManaCost = KinkyDungeonGetManaCost(spell);
					unlocking = true;
				}
			}
			if (unlocking) {
				return "Cast";
			}
			KinkyDungeonSendTextMessage(8, TextGet("KDCommandWordFail_NoLocks"), KDBaseRed, 1, true);
			return "Fail";
		} else if (KinkyDungeonTilesGet(targetX + "," + targetY) && KinkyDungeonTilesGet(targetX + "," + targetY).Type == "Charger" && KinkyDungeonTilesGet(targetX + "," + targetY).NoRemove) {
			KinkyDungeonTilesGet(targetX + "," + targetY).NoRemove = false;
			KinkyDungeonSendActionMessage(4, TextGet("KinkyDungeonPurpleLockRemoveCharger"), "#e7cf1a", 2);
			KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
			if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/Magic.ogg");
			return "Cast";
		}
		KinkyDungeonSendTextMessage(8, TextGet("KDCommandWordFail_NoTarget"), KDBaseRed, 1, true);
		return "Fail";
	},
	"Windup": (spell, _data, _targetX, _targetY, _tX, _tY, entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		if (!KDEnemyHasFlag(entity, "winding")) {
			if (_miscast) return "Miscast";
			KinkyDungeonSetEnemyFlag(entity, "winding", spell.time);
			KinkyDungeonSetEnemyFlag(entity, "winding2", spell.time - 1);
		} else if (!KDEnemyHasFlag(entity, "winding2")) {
			if (_miscast) return "Miscast";
			KinkyDungeonSetEnemyFlag(entity, "windup", 9);
			KDApplyBuffToEntity(entity, {id: "ExtraSight", type: "Vision", duration:9, power: 7});
		}
		if (_miscast) return "Miscast";
		KinkyDungeonPlaySound(spell.sfx, entity);

		KinkyDungeonSendTextMessage(4, TextGet("KDWindup"), "#888888", 2);
		return "Cast";
	},
	"Lockdown": (spell, _data, targetX, targetY, _tX, _tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let en = KinkyDungeonEntityAt(targetX, targetY);
		if (en && !en.player && en.boundLevel > 0) {
			if (_miscast) return "Miscast";
			KDApplyBuffToEntity(en, {
				id: "Lockdown", aura: "#a96ef5", type: "MinBoundLevel", duration: 9000, power: Math.min(en.Enemy.maxhp + 0.01, en.boundLevel), maxCount: 1, tags: ["lock", "debuff", "commandword", "CM1"]
			});
			KinkyDungeonCastSpell(targetX, targetY, KinkyDungeonFindSpell("EffectEnemyLock1", true), undefined, undefined, undefined);
			KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity, en)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
			if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/Magic.ogg");
			return "Cast";
		} else if (en && en.player) {
			let lockable = KDLockableRestraints();
			if (lockable.length > 0) {
				if (_miscast) return "Miscast";
				for (let item of lockable) {
					KinkyDungeonLock(item, "Purple");
				}
				KinkyDungeonSendTextMessage(4, TextGet("KDSelfLock"), KDBaseLightBlue, 2);
				KinkyDungeonCastSpell(targetX, targetY, KinkyDungeonFindSpell("EffectEnemyLock1", true), undefined, undefined, undefined);
				KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
				if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/Magic.ogg");
				return "Cast";
			}


		}

		return "Fail";
	},
	"Wall": (spell, _data, targetX, targetY, _tX, _tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let en = KinkyDungeonEnemyAt(targetX, targetY);
		if (!en) {
			if (_miscast) return "Miscast";
			let tile = KinkyDungeonMapGet(targetX, targetY);
			let door = (tile == 'D' || tile == 'd');
			let e = DialogueCreateEnemy(targetX, targetY, "Wall" + (door ? "Door" : ""));
			if (e) {
				if (_miscast) return "Miscast";
				if (door) {
					KinkyDungeonMapSet(targetX, targetY, 'D');
					if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/DoorClose.ogg");
				}
				KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
				KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity, en)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
				if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/Magic.ogg");
				return "Cast";
			}
		} else return "Fail";
	},
	"Enemy_CM1": (_spell, _data, targetX, targetY, _tX, _tY, entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let en = KinkyDungeonEnemyAt(targetX, targetY);
		if (en) {
			if (_miscast) return "Miscast";
			KinkyDungeonTickBuffTag(en, "CM1", 1);
			KinkyDungeonCastSpell(targetX, targetY, KinkyDungeonFindSpell("EffectEnemyCM" + (entity?.Enemy?.unlockCommandLevel || 1), true), undefined, undefined, undefined);
			if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/Magic.ogg");
			if (entity?.Enemy) {
				KinkyDungeonSetEnemyFlag(entity, "commandword", entity.Enemy.unlockCommandCD || 90);
				KinkyDungeonSendActionMessage(7,
					TextGet("KDCastCM1").replace("EnemyName", TextGet("Name" + entity.Enemy.name)).replace("TargetName", TextGet("Name" + en.Enemy.name)),
					KDBaseRed, 4);
			}
			return "Cast";
		}
		return "Fail";
	},
	"Chastity": (spell, _data, targetX, targetY, tX, tY, _entity, _enemy, _moveDirection, _bullet, _miscast, faction, _cast, _selfCast) => {
		let en = KinkyDungeonEnemyAt(targetX, targetY);
		if (en && en.Enemy.bound && (KinkyDungeonIsDisabled(en) || KDIsInPartyID(en.id) || KDCanDom(en)) && !en.Enemy.nonHumanoid) {
			if (_miscast) return "Miscast";
			KDTieUpEnemy(en, spell.power, "Metal");
			if (KDBindEnemyWithTags(en.id,
				["magicBeltForced"], 50,
				MiniGameKinkyDungeonLevel + 10,
				true, undefined, false, false, undefined,
				undefined, 0).length > 0) {
					KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity, en)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));

					KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
				} else {
					KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCastB"+spell.name), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));

					KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell)/4);
				}
			return "Cast";
		} else {
			if (en && !(KinkyDungeonIsDisabled(en) || KDIsInPartyID(en.id) || KDCanDom(en))) {
				KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCastFail"+spell.name), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			} else if (KinkyDungeonPlayerEntity.x == tX && KinkyDungeonPlayerEntity.y == tY) {
				let restraintAdd = KinkyDungeonGetRestraint({tags: ["magicBeltForced"]}, MiniGameKinkyDungeonLevel + 10, KDCurrIndex(), undefined, undefined,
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
				if (restraintAdd) {
					if (_miscast) return "Miscast";
					KinkyDungeonSendActionMessage(3, TextGet("KDZoneOfPuritySelf"), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
					KinkyDungeonAddRestraintIfWeaker(restraintAdd, 0, false, undefined, false, false, undefined, faction);
					KDSendStatus('bound', restraintAdd.name, "spell_" + spell.name);
					return "Cast";
				}
			}
			return "Fail";
		}
		return "Fail";
	},
	"DisplayStand": (spell, _data, targetX, targetY, _tX, _tY, entity, _enemy, _moveDirection, _bullet, _miscast, faction, _cast, _selfCast) => {
		let en = KinkyDungeonEntityAt(targetX, targetY);
		if (en && en.player) {
			let restraintAdd = KinkyDungeonGetRestraint({tags: ["displaySpell"]}, KDGetEffLevel(),KDCurrIndex());
			if (restraintAdd) {
				if (_miscast) return "Miscast";
				KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCastSelf"+spell.name), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
				KinkyDungeonAddRestraintIfWeaker(restraintAdd, 0, false, undefined, false, false, undefined, faction);
				KDSendStatus('bound', restraintAdd.name, "spell_" + spell.name);
				return "Cast";
			}


		} else if (en && KDCanBind(en) && KDHelpless(en) && !en.Enemy.nonHumanoid && KDCanBeDestroyed(en)) {
			// Summon a pet
			let Enemy = KinkyDungeonGetEnemyByName("PetDisplay");
			if (Enemy) {
				if (_miscast) return "Miscast";
				
				// Deal 0 damage to aggro
				KinkyDungeonDamageEnemy(en, {
					type: "chain",
					damage: 0,
					time: 0,
					bind: 0,
				}, false, true, undefined, undefined, entity);
				en.hp = 0;
				KinkyDungeonSetEnemyFlag(en, "cap", 2);

				let doll = {
					summoned: true,
					rage: Enemy.summonRage ? 9999 : undefined,
					Enemy: Enemy,
					id: KinkyDungeonGetEnemyID(),
					x: en.x,
					y: en.y,
					hp: (Enemy.startinghp) ? Enemy.startinghp : Enemy.maxhp,
					movePoints: 0,
					attackPoints: 0
				};
				if (KDAddNewEntity(doll)) {
					KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(entity, en)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));

					KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
					KDChangeCharge(spell.name, "spell", "cast", 0.05);
					return "Cast";
				}
				

				
			}
			return "Fail";
		} else return "Fail";
	},
	"Petsuit": (spell, _data, targetX, targetY, _tX, _tY, entity, _enemy, _moveDirection, _bullet, _miscast, faction, _cast, _selfCast) => {
		let en = KinkyDungeonEntityAt(targetX, targetY);
		if (en && en.player) {
			let restraintAdd = KinkyDungeonGetRestraint({tags: ["petsuitSpell"]}, KDGetEffLevel(),KDCurrIndex());
			if (restraintAdd) {
				if (_miscast) return "Miscast";
				KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCastSelf"+spell.name), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
				KinkyDungeonAddRestraintIfWeaker(restraintAdd, 0, false, undefined, false, false, undefined, faction);
				KDSendStatus('bound', restraintAdd.name, "spell_" + spell.name);
				return "Cast";
			}


		} else if (en && KDCanBind(en) && KDHelpless(en) && !en.Enemy.nonHumanoid && KDCanBeDestroyed(en)) {
			KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(entity, en)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			// Summon a pet
			let Enemy = KinkyDungeonGetEnemyByName("Pet");
			if (Enemy) {
				if (_miscast) return "Miscast";
				// Deal 0 damage to aggro
				KinkyDungeonDamageEnemy(en, {
					type: "chain",
					damage: 0,
					time: 0,
					bind: 0,
				}, false, true, undefined, undefined, entity);
				en.hp = 0;
				KinkyDungeonSetEnemyFlag(en, "cap", 2);

				let doll = {
					summoned: true,
					rage: Enemy.summonRage ? 9999 : undefined,
					Enemy: Enemy,
					id: KinkyDungeonGetEnemyID(),
					x: en.x,
					y: en.y,
					hp: (Enemy.startinghp) ? Enemy.startinghp : Enemy.maxhp,
					movePoints: 0,
					attackPoints: 0
				};
				KDAddNewEntity(doll);

				KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
				return "Cast";
			}
			return "Fail";
		} else return "Fail";
	},
	"CommandCapture": (spell, _data, targetX, targetY, tX, tY, entity, _enemy, _moveDirection, bullet, miscast, faction, _cast, _selfCast) => {
		let en = KinkyDungeonEntityAt(targetX, targetY);
		if (en && (en.player || en.Enemy.bound)) {
			// Only bind bindable targets
			let bindTypes = [];
			let bindCounts = {};
			for (let X = -Math.ceil(spell.aoe); X <= Math.ceil(spell.aoe); X++)
				for (let Y = -Math.ceil(spell.aoe); Y <= Math.ceil(spell.aoe); Y++) {
					if (KDistEuclidean(X, Y) <= spell.aoe) {
						let loc = (tX + X) + "," + (tY + Y);
						if (KinkyDungeonEffectTilesGet(loc)) {
							for (let tile of Object.values(KinkyDungeonEffectTilesGet(loc))) {
								if (tile.tags && tile.tags.includes("bind")) {
									for (let t of tile.tags) {
										// Run the special feature per restraint type
										if (KDCommandCaptureBindings[t]) {
											if (miscast) return "Miscast";
											bindTypes.push(t);
											if (!bindCounts[t]) bindCounts[t] = 0;
											bindCounts[t] += 1;
											KDCommandCaptureBindings[t](spell, en, faction, bullet, miscast, entity, bindCounts[t]);
										}
									}
								}
							}
						}
					}
				}
			if (bindTypes.length > 0) {
				if (miscast) return "Miscast";
				KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(entity, en)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
				KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
				if (!en.player)
					KinkyDungeonDamageEnemy(en, {
						type: "chain",
						damage: spell.power,
						time: spell.time,
						bind: spell.bind,
					}, false, false, undefined, undefined, entity);
				return "Cast";
			} else return "Fail";
		} else return "Fail";
	},
	"AnimatePuppet": (spell, _data, _targetX, _targetY, tX, tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let maxCount = 3;
		let enemies = [];
		for (let X = -Math.ceil(spell.aoe); X <= Math.ceil(spell.aoe); X++)
			for (let Y = -Math.ceil(spell.aoe); Y <= Math.ceil(spell.aoe); Y++) {
				if (KDistEuclidean(X, Y) <= spell.aoe) {
					let en = KinkyDungeonEntityAt(tX+X, tY+Y);
					if (en && !en.player && en.Enemy && KDHelpless(en) && KDCanBeDestroyed(en) && KDEntityBuffedStat(en, "SlimeProgress") >= 1.99) {
						if (KDRandom() < 0.5)
							enemies.push(en);
						else
							enemies.unshift(en);
					}
				}
			}
		if (enemies.length > 0) {
			let n = 0;
			let cost = KinkyDungeonGetManaCost(spell) / 3;
			for (let s of enemies) {
				if (n < maxCount) {
					if (_miscast) return "Miscast";
					KDChangeMana(spell.name, "spell", "cast", -cost);
					s.hp = 0;
					KinkyDungeonSetEnemyFlag(s, "cap", 2);
					let Enemy = KinkyDungeonGetEnemyByName("AllyDoll");
					let doll = {
						summoned: true,
						rage: Enemy.summonRage ? 9999 : undefined,
						Enemy: Enemy,
						id: KinkyDungeonGetEnemyID(),
						x: s.x,
						y: s.y,
						hp: (Enemy.startinghp) ? Enemy.startinghp : Enemy.maxhp,
						movePoints: 0,
						attackPoints: 0
					};
					KDAddNewEntity(doll);
					n += 1;
				}
			}
			KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			return "Cast";
		} else return "Fail";
	},
	"Animate": (spell, _data, _targetX, _targetY, tX, tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let maxCount = 3;
		let slots = [];
		for (let X = -Math.ceil(spell.aoe); X <= Math.ceil(spell.aoe); X++)
			for (let Y = -Math.ceil(spell.aoe); Y <= Math.ceil(spell.aoe); Y++) {
				if (KDistEuclidean(X, Y) <= spell.aoe) {
					let loc = (tX + X) + "," + (tY + Y);
					if (KinkyDungeonEffectTilesGet(loc)) {
						for (let tile of Object.values(KinkyDungeonEffectTilesGet(loc))) {
							if (tile.tags && tile.tags.includes("slime") && !KinkyDungeonEntityAt(tX+X, tY+Y)) {
								if (KDRandom() < 0.5)
									slots.push({x: tX+X, y:tY+Y});
								else
									slots.unshift({x: tX+X, y:tY+Y});
							}
						}
					}
				}
			}
		if (slots.length > 0) {
			if (_miscast) return "Miscast";
			let n = 0;
			let cost = KinkyDungeonGetManaCost(spell) / 3;
			for (let s of slots) {
				if (n < maxCount) {
					KDChangeMana(spell.name, "spell", "cast", -cost);
					KinkyDungeonSummonEnemy(s.x, s.y, "SmallSlime", 1, 0.5, undefined, 50, undefined, undefined, "Player",
						undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, true);
					n += 1;
				}
			}
			KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			return "Cast";
		} else return "Fail";
	},
	"AnimateLarge": (spell, _data, _targetX, _targetY, tX, tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let slimeCount = 0;
		let slots = [];
		for (let X = -Math.ceil(spell.aoe); X <= Math.ceil(spell.aoe); X++)
			for (let Y = -Math.ceil(spell.aoe); Y <= Math.ceil(spell.aoe); Y++) {
				if (KDistEuclidean(X, Y) <= spell.aoe) {
					let loc = (tX + X) + "," + (tY + Y);
					if (KinkyDungeonEffectTilesGet(loc)) {
						for (let tile of Object.values(KinkyDungeonEffectTilesGet(loc))) {
							if (tile.tags && tile.tags.includes("slime")) {
								if (!KinkyDungeonEntityAt(tX+X, tY+Y)) {
									if (KDRandom() < 0.5)
										slots.push({x: tX+X, y:tY+Y});
									else
										slots.unshift({x: tX+X, y:tY+Y});
								}
								slimeCount += 1;
							}
						}
					}
				}
			}
		if (slimeCount > 0 && slots.length > 0) {
			if (_miscast) return "Miscast";
			let cost = KinkyDungeonGetManaCost(spell) / 3;
			let s = slots[Math.floor(KDRandom() * slots.length)];
			KDChangeMana(spell.name, "spell", "cast", -cost);
			KinkyDungeonSummonEnemy(s.x, s.y, "BigSlime", 1, 0.5, undefined, 90, undefined, undefined, "Player",
				undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, true);
			KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			return "Cast";
		} else return "Fail";
	},
	"ElasticGrip": (spell, _data, targetX, targetY, tX, tY, entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		
		let en = KinkyDungeonEntityAt(targetX, targetY);
		let rett = KDCheckMagicPath(entity.x, entity.y, tX, tY, spell);
		if (typeof rett == "boolean") {
			KinkyDungeonSendActionMessage(8, TextGet("KinkyDungeonSpellCastFail"+spell.name), KDBaseRed, 1);
			return "Fail";
		} else if (rett) {
			en = rett;
		}
		if (en && !en.player) {
			if (!KDIsImmobile(en)) {
				if (_miscast) return "Miscast";
				if (!en.player)
					KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(entity, en)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
				
				let path = KDGetMagicPath(entity.x, entity.y, tX, tY, spell, true);
				if (path.length <= 1) return "Fail";
				let pathIndex = Math.max(1, path.findIndex((p) => {
					return p.entity == en;
				}));
				let pathIndexEnd = Math.max(1, pathIndex - Math.round(Math.max(1, KDPushModifier(4, en))));
				
				let lastx = en.x;
				let lasty = en.y;
				let pullToX = entity.x;
				let pullToY = entity.y;

				let ii = 0;
				for (let index = pathIndex; index >= pathIndexEnd; index -= 1) {
					if (KDistChebyshev(pullToX - en.x, pullToY - en.y) > 1.5) {
						let newX = path[index].x;
						let newY = path[index].y;

						if (KinkyDungeonMovableTilesEnemy.includes(
							KinkyDungeonMapGet(newX, newY))
							&& KinkyDungeonNoEnemy(newX, newY, true)) {
							let px = lastx;
							let py = lasty;
							KDMoveEntity(en, newX, newY, 
								false, true, KDHostile(en));
							if (en.x != lastx || en.y != lasty) {
								lastx = en.x;
								lasty = en.y;
								for (let ang = -0.25; ang <= 0.26; ang += 0.1) {
									let v = Math.random() * .12 + .02;
									let angle = Math.atan2(en.y - py, en.x - px) + ang;
									KDAddParticle(
									(px - KinkyDungeonCamX + 0.25 + 0.5 * Math.random()) * KinkyDungeonGridSizeDisplay,
									(py - KinkyDungeonCamY + 0.25 + 0.5 * Math.random()) * KinkyDungeonGridSizeDisplay,
									KinkyDungeonRootDirectory + `Particles/SlimeBall.png`,
									undefined, {
										time: 50 + -75 * ii,
										lifetime: (600 + 400 * Math.random()) * (0.5 + 0.5 * KDAnimSpeed),
										vx: Math.cos(angle) * v,
										vy: Math.sin(angle) * v,
										zIndex: -1,
										sin_x: 0.04,
										sin_x_spread: .01,
										sin_y: .04,
										sin_y_spread: .01,
										sin_period: 0.4,
										phase: 6 * Math.random(),
										fadeEase: "invcos",
									});
								}
								
								//KDCreateParticle(px, py, "ElasticGripHit");
							}
							KinkyDungeonSetEnemyFlag(en, "takeFF", 2);

							KinkyDungeonRemoveBuffsWithTag(en, ["displaceend"]);
						}
					} else break;
					ii++;
				}


				KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
				KDCreateParticle(en.x, en.y, "ElasticGripHit");

				if (!en.player)
					KinkyDungeonDamageEnemy(en, {
						type: "glue",
						damage: spell.power,
						time: spell.time,
						bind: spell.bind,
					}, false, true, undefined, undefined, entity);
				return "Cast";
			} else return "Fail";
		} else return "Fail";
	},
	"RecoverObject": (spell, _data, targetX, targetY, tX, tY, entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		if (!spell.aoe && !KDCheckMagicPath(entity.x, entity.y, tX, tY, 
			spell, undefined, undefined, undefined, undefined,
			false)) {
			KinkyDungeonSendActionMessage(8, TextGet("KinkyDungeonSpellCastFailObstacle"+spell.name), KDBaseRed, 1);
			return "Fail";
		}
		let tilesToCheck = [{x:targetX, y:targetY}];
		if (spell.aoe) {
			tilesToCheck = [];
			for (let x = Math.floor(-spell.aoe); x < Math.ceil(spell.aoe); x++)
				for (let y = Math.floor(-spell.aoe); y < Math.ceil(spell.aoe); y++) {
					if (AOECondition(targetX, targetY, targetX+x, targetY+y, spell.aoe, spell.aoetype, entity.x, entity.y)) {
						tilesToCheck.push({x:targetX+x, y:targetY+y});
					}
				}
		}
		let found = false;
		let grabbed = false;
		let chest = false;
		let locked = false;
		for (let tt of tilesToCheck) {
			let items = KDMapData.GroundItems.filter((item) => {return item.x == tt.x && item.y == tt.y;});
			let tile = KinkyDungeonMapGet(tt.x, tt.y);
			let allowedTiles = "CYR";
			if (items.length > 0 || allowedTiles.includes(tile)) {
				if (_miscast) return "Miscast";
				let dist = KDistEuclidean(tt.x - entity.x, tt.y - entity.y);
				let pullToX = entity.x;
				let pullToY = entity.y;
				KDCreateParticle(tX, tY, "RecoverObjectHit");
				let lastx = tt.x;
				let lasty = tt.y;
				let xxx = tt.x;
				let yyy = tt.y;

				for (let i = dist; i > 0; i -= 0.2499) {
					if (KDistChebyshev(pullToX - xxx, pullToY - yyy) > 1.5) {
						let newX = pullToX + Math.round((xxx - pullToX) * i / dist);
						let newY = pullToY + Math.round((yyy - pullToY) * i / dist);
						xxx = newX;
						yyy = newY;
						if (xxx != lastx || yyy != lasty) {
							lastx = xxx;
							lasty = yyy;
							KDCreateParticle(xxx, yyy, "RecoverObjectHit");
						}
					} else break;
				}
				let success = true;
				KinkyDungeonItemCheck(tt.x, tt.y, MiniGameKinkyDungeonLevel, true);
				if (allowedTiles.includes(tile)) {
					if (KDMoveObjectFunctions[tile]) {
						if (!KinkyDungeonTilesGet(tt.x + ',' + tt.y)?.Lock) {
							if (_miscast) return "Miscast";
							KinkyDungeonChestConfirm = true;
                			if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/ClickError.ogg");
							success = KDMoveObjectFunctions[tile](tt.x, tt.y);
							KinkyDungeonChestConfirm = false;
						} else {
							locked = true;
							success = false;
						}
					}
				}

				if (success) {
					if (_miscast) return "Miscast";
					if (tile == 'C') chest = true;
					KDCreateParticle(tt.x, tt.y, "RecoverObjectHit");
					grabbed = true;
				}
				found = true;
			}
		}
		if (locked) KinkyDungeonSendActionMessage(8, TextGet("KinkyDungeonSpellCastFailLock"+spell.name), KDBaseRed, 1);
		if (grabbed) {
			if (_miscast) return "Miscast";
			KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell) * (chest ? 1.0 : 0.25));
			return "Cast";
		} else if (!found) KinkyDungeonSendActionMessage(8, TextGet("KinkyDungeonSpellCastFail"+spell.name), KDBaseRed, 1);
		return "Fail";
	},
	"Aim_MaidKnightLight": (spell, data, targetX, targetY, _tX, _tY, entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		// Spell that can ONLY be cast by NPCs
		let aimBuff = KDEntityGetBuff(entity, "Aim");
		if (aimBuff && aimBuff.data) {
			let aimMode = KDEntityBuffedStat(entity, "Aim");
			if (aimMode > 1.5) {
				// FIRE!!!
				KinkyDungeonCastSpell(
					aimBuff.data.x,
					aimBuff.data.y,
					KinkyDungeonFindSpell("RubberSniper",
						true),
						entity, undefined, undefined);

				KinkyDungeonExpireBuff(entity, "Aim");
				KinkyDungeonExpireBuff(entity, "Aim2");
			} else {
				// Do nothing. Aim buff handles the subroutine just fine
				KDApplyBuffToEntity(entity, KDAim, {
					data: {
						x: aimBuff.data.x,
						y: aimBuff.data.y,
						vx: aimBuff.data.vx,
						vy: aimBuff.data.vy,
				}});
			}
			return "Cast";
		} else {
			// Start aiming
			KDApplyBuffToEntity(entity, KDAim, {
				data: {
					x: entity.x,
					y: entity.y,
					vx: entity.x,
					vy: entity.y,
					delay: 1,
			}});
			return "Cast";
		}

		return "Fail";
	},
	"TelekineticSlash": (spell, data, targetX, targetY, _tX, _tY, entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let tilesHit = [];
		for (let xx = -spell.aoe; xx <= spell.aoe; xx++) {
			for (let yy = -spell.aoe; yy <= spell.aoe; yy++) {
				if (AOECondition(targetX, targetY, targetX+xx, targetY+yy, spell.aoe, 'slash', entity.x, entity.y)) {
					tilesHit.push({x:targetX + xx, y:targetY+yy});
				}
			}
		}
		let hit = false;
		for (let tile of tilesHit) {
			let en = KinkyDungeonEnemyAt(tile.x, tile.y);
			if (en && !KDAllied(en) && !KDHelpless(en) && en.hp > 0) {
				if (_miscast) return "Miscast";
				if (!hit) {
					KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
				}
				KDTriggerSpell(spell, data, false, false);
				hit = true;
				let mod = (KinkyDungeonFlags.get("KineticMastery") ? 1.5 : 0) + KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "KinesisBase");
				let scaling = 0.9 * (KinkyDungeonMultiplicativeStat(-KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "KinesisScale")));
				let ad : damageInfo = {
					name: KinkyDungeonPlayerDamage.name,
					nodisarm: true,
					damage: spell.power + mod + KinkyDungeonPlayerDamage.damage * scaling,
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
					tease: KinkyDungeonPlayerDamage.tease};
				data = {
					target: en,
					attackCost: 0.0, // Important
					attackCostOrig: 0.0,
					skipTurn: false,
					spellAttack: true,
					attackData: ad
				};
				if (KinkyDungeonPlayerDamage.stam50mult && KinkyDungeonStatMana/KinkyDungeonStatManaMax >= 0.50) {
					data.attackData.damage *= KinkyDungeonPlayerDamage.stam50mult;
				}
				KinkyDungeonSendEvent("beforePlayerLaunchAttack", data);

				KinkyDungeonAttackEnemy(en, data.attackData, Math.max(1, KinkyDungeonGetEvasion(undefined, false, true, true)),
					undefined, KinkyDungeonPlayerDamage);
			}
		}
		if (hit) {
			if (KinkyDungeonStatsChoice.has("BerserkerRage")) {
				KDChangeDistraction(spell.name, "spell", "cast", 0.7 + 0.5 * KinkyDungeonGetManaCost(spell), false, 0.33);
			}
			if (!KDEventData.shockwaves) KDEventData.shockwaves = [];
			KDEventData.shockwaves.push({
				x: targetX,
				y: targetY,
				radius: 1.5,
				sprite: "Particles/Slash.png",
			});
			KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			return "Cast";
		}

		return "Fail";
	},


	"Swap": (spell, _data, targetX, targetY, tX, tY, entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		if (!KDCheckMagicPath(entity.x, entity.y, tX, tY, spell,
			undefined, undefined, undefined, undefined,
			false)) {
			KinkyDungeonSendActionMessage(8, TextGet("KinkyDungeonSpellCastFail"+spell.name), KDBaseRed, 1);
			return "Fail";
		}
		let en = KinkyDungeonEntityAt(targetX, targetY);
		if (en && !en.player) {
			if (!KDIsImmobile(en)) {

				if (_miscast) return "Miscast";

				let newX = entity.x;
				let newY = entity.y;


				let tdata = {
					x: newX,
					y: newY,
					cancel: false,
					entity: KDPlayer(),
					willing: true,
				};
				KinkyDungeonSendEvent("beforeTeleport", tdata);

				if (tdata.cancel) {
					return "Fail";
				}

				if (!(en.Enemy.tags?.unstoppable)) {

					KDMovePlayer(en.x, en.y, true, false, false, true);
					KDMoveEntity(en, newX, newY, false, false, KDHostile(en));
					KDSyncVisualPosition(KDPlayer());
					KDSyncVisualPosition(en);

					KinkyDungeonRemoveBuffsWithTag(en, ["displaceend"]);
					KinkyDungeonRemoveBuffsWithTag(KDPlayer(), ["displaceend"]);


					KinkyDungeonSetEnemyFlag(en, "takeFF", 3);
					KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(entity, en)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
					KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
				} else {
					let point = KinkyDungeonGetNearbyPoint(en.x, en.y, true, undefined, true, true);
					if (point) {
						KDMovePlayer(point.x, point.y, true, false, false, true);
						KDSyncVisualPosition(KDPlayer());

						KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCastPartial"+spell.name), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
						KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
					} else {
						KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCastFail"+spell.name), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
					}
				}

				return "Cast";
			} else return "Fail";
		} else return "Fail";
	},

	"UniversalSolvent": (spell, _data, targetX, targetY, _tX, _tY, entity, _enemy, _moveDirection, bullet, _miscast, _faction, _cast, _selfCast) => {
		if (KDistChebyshev(entity.x - targetX, entity.y - targetY) && KinkyDungeonIsArmsBound(true, true)) {
			KinkyDungeonSendActionMessage(8, TextGet("KDUniversalSolventFail"), KDBaseRed, 1);
			return "Fail";
		}
		let en = KinkyDungeonEntityAt(targetX, targetY);
		if (en && !en.player) {
			if (_miscast) return "Miscast";
			KinkyDungeonDamageEnemy(en, {
				type: spell.damage,
				damage: spell.power,
				time: spell.time,
				bind: spell.bind,
			}, false, true, spell, undefined, entity);

			let bondage = en.specialBoundLevel;
			let mult = 4;
			let repgain = en.boundLevel > 0;
			if (bondage)
				for (let b of Object.entries(bondage)) {
					if (KDSpecialBondage[b[0]]?.latex) {
						en.boundLevel = Math.max(0, en.boundLevel - Math.min(b[1], mult * spell.power));
						bondage[b[0]] -= mult * spell.power;
						if (bondage[b[0]] <= 0)
							delete bondage[b[0]];
					}
				}
			if ((KDRescueEnemy("Slime", en, true) || repgain) && !KDHelpless(en)) {
				KDRescueRepGain(en);
			}

			KinkyDungeonRemoveBuffsWithTag(en, ["encased", "slimed"]);


			KDRescueSlime(en, entity);

			KDApplyBuffToEntity(en, KDGlueResist, {duration: 30});

			KinkyDungeonSendActionMessage(3, TextGet("KDUniversalSolventSucceedEnemy")
				.replace("ENMY", KDGenEnemyName(en)),
				KDBaseLightGreen, 2 + (spell.channel ? spell.channel - 1 : 0));


			return "Cast";
		} else if (en?.player) {
			if (_miscast) return "Miscast";
			let dmg = KinkyDungeonDealDamage({damage: spell.power, type: spell.damage}, bullet);

			KDAddSpecialStat("LatexIntegration", KDPlayer(), -25, true);
			for (let inv of KinkyDungeonAllRestraintDynamic()) {
				let r = inv.item;
				let restraint = KDRestraint(r);
				if (restraint?.shrine.includes("Latex") || restraint?.shrine.includes("Slime")) {
					if (!r.events) r.events = KDGetEventsForRestraint(r.inventoryVariant || r.name);

					if (!r.events.some((ev) => {
						return ev.type == "UniversalSolvent";
					})) {
						r.events.push({
							trigger: "beforeStruggleCalc",
							type: "UniversalSolvent",
							power: 0.1,
						});
						r.events.push({
							original: "UniversalSolvent",
							trigger: "inventoryTooltip",
							type: "varModifier",
							msg: "UniversalSolvent",
							color: KDBaseBlack,
							bgcolor: "#ff8933"
						});
						r.events.push({
							original: "UniversalSolvent",
							trigger: "drawSGTooltip",
							type: "simpleMsg",
							msg: "KDVariableModifier_UniversalSolvent",
							color: "#ff8933",
							bgcolor: KDTextGray0,
						});
						KDUpdateItemEventCache = true;



					}
				}
			}

			KinkyDungeonRemoveBuffsWithTag(en, ["encased", "slimed"]);
			KDApplyBuffToEntity(en, KDGlueResist, {duration: 30});

			KinkyDungeonSendActionMessage(3, TextGet("KDUniversalSolventSucceedSelf")
				.KDReplaceOrAddDmg( dmg.string),
				KDBaseLightGreen, 2 + (spell.channel ? spell.channel - 1 : 0));

			let hasLocks = true;
			while (hasLocks) {
				hasLocks = false;
				for (let inv of KinkyDungeonAllRestraintDynamic()) {
					if (KDIsItemAccessible(inv.item)) {
						if (inv.item.lock == "Rubber") {
							// TODO make this more generic for different types of locks
							let lock = inv.item.lock;
							KinkyDungeonLock(inv.item, "", false, false, false, false);
							if (inv.item.lock != lock) {
								hasLocks = true;
								KinkyDungeonSendTextMessage(
									7, TextGet("KDLockMelt")
										.replace("${Lock}",
											TextGet("Kinky" + lock + "Lock"))
										.replace("${Restraint}",
											KDGetItemName(inv.item))
									, KDBaseLightGreen, 1);
							}
						}
					}
				}
			}


			return "Cast";
		}
		return "Fail";
	},
	"Awaken": (spell, _data, _targetX, _targetY, tX, tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let count = 0;
		for (let X = -Math.ceil(spell.aoe); X <= Math.ceil(spell.aoe); X++)
			for (let Y = -Math.ceil(spell.aoe); Y <= Math.ceil(spell.aoe); Y++) {
				if (KDistEuclidean(X, Y) <= spell.aoe) {
					let loc = (tX + X) + "," + (tY + Y);
					if (KinkyDungeonEffectTilesGet(loc)) {
						for (let tile of Object.values(KinkyDungeonEffectTilesGet(loc))) {
							if (tile.tags && (tile.tags.includes("slime") || tile.tags.includes("latex"))) {
								//for (let t of tile.tags) {
								// Run the special feature per restraint type
								count += 1;
								if (_miscast) return "Miscast";
								KinkyDungeonCastSpell(tX + X, tY + Y, KinkyDungeonFindSpell("AwakenStrike", true), undefined, undefined, undefined, "Player");
								//}
							}
						}
					}
				}
			}
		if (count > 0) {
			KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
			return "Cast";
		} else return "Fail";
	},
	"Spread": (spell, _data, _targetX, _targetY, tX, tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let slots = [];
		for (let X = -Math.ceil(spell.aoe); X <= Math.ceil(spell.aoe); X++)
			for (let Y = -Math.ceil(spell.aoe); Y <= Math.ceil(spell.aoe); Y++) {
				if (KDistEuclidean(X, Y) <= spell.aoe) {
					let loc = (tX + X) + "," + (tY + Y);
					if (KinkyDungeonEffectTilesGet(loc)) {
						for (let tile of Object.values(KinkyDungeonEffectTilesGet(loc))) {
							if (tile.tags && (tile.tags.includes("slime"))) {
								slots.push({x: tX + X, y: tY+Y, duration: tile.duration});
							}
						}
					}
				}
			}
		if (slots.length > 0) {
			if (_miscast) return "Miscast";
			for (let s of slots) {
				for (let xx = -1; xx <= 1; xx++)
					for (let yy = -1; yy <= 1; yy++) {
						if ((xx == 0 || yy == 0) && KinkyDungeonGroundTiles.includes(KinkyDungeonMapGet(s.x + xx, s.y + yy)))
							KDCreateEffectTile(s.x + xx, s.y + yy, {
								name: "Slime",
								duration: Math.max(s.duration, 12),
							}, 8);
					}

			}
			KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity,)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
			return "Cast";
		} else return "Fail";
	},
	"CommandBind": (spell, _data, _targetX, _targetY, tX, tY, entity, _enemy, _moveDirection, bullet, miscast, faction, _cast, _selfCast) => {
		let count = 0;
		for (let X = -Math.ceil(spell.aoe); X <= Math.ceil(spell.aoe); X++)
			for (let Y = -Math.ceil(spell.aoe); Y <= Math.ceil(spell.aoe); Y++) {
				if (KDistEuclidean(X, Y) <= spell.aoe) {
					let loc = (tX + X) + "," + (tY + Y);
					if (KinkyDungeonEffectTilesGet(loc)) {
						for (let tile of Object.values(KinkyDungeonEffectTilesGet(loc))) {
							if (tile.tags && tile.tags.includes("bind")) {
								for (let t of tile.tags) {
									// Run the special feature per restraint type
									if (KDCommandCaptureBindings[t]) {
										if (miscast) return "Miscast";
										count += 1;
										KDCommandBindBindings[t](spell, tX + X, tY + Y, faction, bullet, miscast, entity);
									}
								}
							}
						}
					}
				}
			}
		if (count > 0) {
			KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
			return "Cast";
		} else return "Fail";
	},
	"Coalesce": (spell, _data, _targetX, _targetY, tX, tY, entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let count = 0;
		let finalTile = "Slime";
		let finalTilePri = -1;
		let finalTileDuration = 0;
		for (let X = -Math.ceil(spell.aoe); X <= Math.ceil(spell.aoe); X++)
			for (let Y = -Math.ceil(spell.aoe); Y <= Math.ceil(spell.aoe); Y++) {
				if (KDistEuclidean(X, Y) <= spell.aoe) {
					let loc = (tX + X) + "," + (tY + Y);
					if (KinkyDungeonEffectTilesGet(loc)) {
						for (let tile of Object.values(KinkyDungeonEffectTilesGet(loc))) {
							if (tile.tags && tile.tags.includes("slime")) {
								if (_miscast) return "Miscast";
								count += 1;
								if (tile.duration > finalTileDuration) finalTileDuration = tile.duration;
								if (tile.priority > finalTilePri) {
									finalTile = tile.name;
									finalTilePri = tile.priority;
								}
								tile.duration = 0;
								tile.pauseDuration = 0;
							}
						}
					}
				}
			}
		if (count == 0) return "Fail";

		KDCreateEffectTile(tX, tY, {
			name: finalTile,
			duration: finalTileDuration,
		}, 10);

		let enList = KDNearbyEnemies(tX, tY, spell.aoe);

		if (enList.length > 0) {
			KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			for (let en of enList) {
				if (en.buffs && KinkyDungeonGetBuffedStat(en.buffs, "SlimeProgress")) {
					KDApplyBuffToEntity(en, KDEncased);
					KinkyDungeonDamageEnemy(en, {
						type: spell.damage,
						damage: spell.power * count,
						time: spell.time,
						bind: spell.bind,
					}, false, true, undefined, undefined, entity);
					// Get a point near the target point
					let point = KinkyDungeonEntityAt(tX, tY) ? KinkyDungeonGetNearbyPoint(tX, tY, true, undefined, true) : {x:tX, y:tY};
					if (point) {
						KDMoveEntity(en, point.x, point.y, false, true);

						KinkyDungeonRemoveBuffsWithTag(en, ["displaceend"]);
						KinkyDungeonRemoveBuffsWithTag(KDPlayer(), ["displaceend"]);
					}
				}
			}
			KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell)/2);
		}

		KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell)/2);
		return "Cast";
	},
	"SlimeToLatex": (spell, _data, _targetX, _targetY, tX, tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let count = 0;
		for (let X = -Math.ceil(spell.aoe); X <= Math.ceil(spell.aoe); X++)
			for (let Y = -Math.ceil(spell.aoe); Y <= Math.ceil(spell.aoe); Y++) {
				if (KDistEuclidean(X, Y) <= spell.aoe) {
					let loc = (tX + X) + "," + (tY + Y);
					if (KinkyDungeonEffectTilesGet(loc)) {
						for (let tile of Object.values(KinkyDungeonEffectTilesGet(loc))) {
							if (tile.tags && tile.tags.includes("slime")) {
								if (_miscast) return "Miscast";
								count += 1;
								tile.duration = 0;
								tile.pauseDuration = 0;
								KDCreateEffectTile(tX + X, tY + Y, {
									name: "Latex"
								}, 20);
							}
						}
					}
				}
			}
		if (count == 0) return "Fail";

		KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
		KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
		return "Cast";
	},
	"LiquidMetal": (spell, _data, _targetX, _targetY, tX, tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let count = 0;
		for (let X = -Math.ceil(spell.aoe); X <= Math.ceil(spell.aoe); X++)
			for (let Y = -Math.ceil(spell.aoe); Y <= Math.ceil(spell.aoe); Y++) {
				if (KDistEuclidean(X, Y) <= spell.aoe) {
					let loc = (tX + X) + "," + (tY + Y);
					if (KinkyDungeonEffectTilesGet(loc)) {
						for (let tile of Object.values(KinkyDungeonEffectTilesGet(loc))) {
							if (tile.tags && tile.tags.includes("latex")) {
								count += 1;
								if (_miscast) return "Miscast";
								tile.duration = 0;
								tile.pauseDuration = 0;
								KDCreateEffectTile(tX + X, tY + Y, {
									name: "LiquidMetal"
								}, 20);
							}
						}
					}
				}
			}
		if (count == 0) return "Fail";

		KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
		KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
		return "Cast";
	},

	"CommandDisenchant": (spell, _data, _targetX, _targetY, tX, tY, entity, _enemy, _moveDirection, _bullet, _miscast, _faction, cast, _selfCast) => {
		let enList = KDNearbyEnemies(tX, tY, spell.aoe);

		if (enList.length > 0) {
			KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			for (let en of enList) {
				if (en.Enemy.tags.construct && (!en.buffs || !en.buffs.Disenchant1)) {
					if (_miscast) return "Miscast";
					KDApplyBuffToEntity(en, KDDisenchant1);
					KDApplyBuffToEntity(en, KDDisenchant2);
					KinkyDungeonDamageEnemy(en, {
						type: "cold",
						damage: spell.power,
						time: 0,
						bind: 0,
					}, false, true, undefined, undefined, entity);
				}
			}
			cast = true;
		}

		if (AOECondition(tX, tY, KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, spell.aoe, KinkyDungeonTargetingSpell.aoetype || "")) {
			if (_miscast) return "Miscast";
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, KDDisenchantSelf);
			cast = true;
		}
		if (cast) {
			KDChangeMana(spell.name, "spell", "cast", -(1 - 0.5 * Math.min(1, (enList.length-1) / 2)) * (KinkyDungeonGetManaCost(spell)));
			return "Cast";
		} else return "Fail";
	},
	"NegateRune": (spell, _data, _targetX, _targetY, tX, tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, cast, _selfCast) => {
		let bList = KDMapData.Bullets.filter((b) => {
			return AOECondition(tX, tY, b.x, b.y, spell.aoe, KinkyDungeonTargetingSpell.aoetype || "") && b.bullet?.spell?.tags?.includes("rune");
		});

		if (AOECondition(tX, tY, KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, spell.aoe, KinkyDungeonTargetingSpell.aoetype || "")) {
			KinkyDungeonSendActionMessage(5, TextGet("KDNegateRuneSelf"), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));

			bList = KDMapData.Bullets.filter((b) => {
				return b.bullet.source == -1 && b.bullet?.spell?.tags?.includes("rune");
			});

		} else {
			if (_miscast) return "Miscast";
			cast = true;
		}

		let refund = false;
		if (bList.length > 0) {
			if (_miscast) return "Miscast";
			KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			for (let b of bList) {
				b.time = 0;
				if (b.bullet?.source != -1) {
					refund = true;
				}
			}
			cast = true;
		}

		if (cast) {
			if (refund) {
				KinkyDungeonSendActionMessage(6, TextGet("KDNegateRuneEnemy"), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
				KDChangeMana(spell.name, "spell", "cast", 1, false, 0, undefined, true);
			} else if (bList.length == 0) {
				KinkyDungeonSendActionMessage(6, TextGet("KDNegateRuneFail"), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
				KDChangeMana(spell.name, "spell", "cast", -0.5, false, 0, undefined, true);
			}
			return "Cast";
		} else return "Fail";
	},
	"DollConvert": (spell, _data, _targetX, _targetY, tX, tY, entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let enList = KDNearbyEnemies(tX, tY, spell.aoe);

		if (enList.length > 0) {
			let count = 0;
			let seen = 0;
			for (let en of enList) {
				if (!KDHelpless(en) && KDCanBeDestroyed(en) && en.Enemy.tags?.dollmakerconvert) {
					if (_miscast) return "Miscast";
					en.hp = 0;
					let e = DialogueCreateEnemy(en.x, en.y, "DollsmithDoll");
					if (entity)
						e.faction = KDGetFaction(entity);
					count += 1;
					KDCreateEffectTile(en.x, en.y, {
						name: "Latex",
						duration: 4,
					}, 0);
					if (KinkyDungeonVisionGet(en.x, en.y) > 0)
						seen += 1;
				}
				if (count >= 3) break;
			}
			if (count > 0) {
				if (_miscast) return "Miscast";
				if (KinkyDungeonVisionGet(entity?.x||0, entity?.y||0) > 0 || seen > 0)
					KinkyDungeonSendTextMessage(6, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(entity)).replace("ENEMYNAME", TextGet("Name" + entity?.Enemy?.name)), "#ff4488", 2);

				return "Cast";
			}

		}
		return "Fail";
	},

	"CommandVibrate": (spell, _data, _targetX, _targetY, tX, tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, cast, _selfCast) => {
		if (!KDGameData.CurrentVibration
			&& AOECondition(tX, tY,
				KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y,
				spell.aoe, spell.aoetype || "")) {

			let vibes = [];
			if (KinkyDungeonPlayerTags.get("ItemVulvaFull")) vibes.push("ItemVulva");
			if (KinkyDungeonPlayerTags.get("ItemButtFull")) vibes.push("ItemButt");
			if (KinkyDungeonPlayerTags.get("ItemVulvaPiercingsFull")) vibes.push("ItemVulvaPiercings");
			if (KinkyDungeonPlayerTags.get("ItemNipplesFull")) vibes.push("ItemNipples");

			if (vibes.length > 0) {
				if (_miscast) return "Miscast";
				if (!KDGameData.CurrentVibration) {
					KinkyDungeonStartVibration(
						KinkyDungeonGetRestraintItem(vibes[Math.floor(KDRandom() * vibes.length)]).name,
						"tease",
						vibes,
						0.5, 30, undefined, undefined, undefined, undefined, true);
				} else {
					KinkyDungeonAddVibeModifier(
						KinkyDungeonGetRestraintItem(vibes[Math.floor(KDRandom() * vibes.length)]).name,
						"tease",
						vibes[0],
						1, 30, undefined, false, false, false, false, true, 0.1, 0.2);
				}
				cast = true;
			}
		}
		cast = KDCastSpellToEnemies((en) => {
			if (en.Enemy.bound && KDEnemyCanBeVibed(en)) {
				if (_miscast) return true;
				KDApplyGenBuffs(en, "Vibrate1", spell.time);
				return true;
			}
		}, tX, tY, spell) || cast;
		if (cast) {
			if (_miscast) return "Miscast";
			KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
			KDChangeCharge(spell.name, "spell", "cast", -KinkyDungeonGetChargeCost(spell));
			return "Cast";
		} else return "Fail";
	},
	"CommandVibrateLV2": (spell, _data, _targetX, _targetY, tX, tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, cast, _selfCast) => {
		if (!KDGameData.CurrentVibration && AOECondition(tX, tY, KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, spell.aoe, spell.aoetype || "")
			&& (KinkyDungeonPlayerTags.get("ItemVulvaFull")
			|| KinkyDungeonPlayerTags.get("ItemButtFull")
			|| KinkyDungeonPlayerTags.get("ItemVulvaPiercingsFull")
			|| KinkyDungeonPlayerTags.get("ItemNipplesFull"))) {

			let vibes = [];
			if (KinkyDungeonPlayerTags.get("ItemVulvaFull")) vibes.push("ItemVulva");
			if (KinkyDungeonPlayerTags.get("ItemButtFull")) vibes.push("ItemButt");
			if (KinkyDungeonPlayerTags.get("ItemVulvaPiercingsFull")) vibes.push("ItemVulvaPiercings");
			if (KinkyDungeonPlayerTags.get("ItemNipplesFull")) vibes.push("ItemNipples");

			if (vibes.length > 0 && _miscast) return "Miscast";
			KinkyDungeonStartVibration(KinkyDungeonGetRestraintItem(vibes[Math.floor(KDRandom() * vibes.length)]).name, "tease", vibes, 2.0, 15, undefined, undefined, undefined, undefined, false);

			cast = true;
		}
		cast = cast || KDCastSpellToEnemies((en) => {
			if (en.Enemy.bound && KDEnemyCanBeVibed(en)) {
				if (_miscast) return true;
				KDApplyGenBuffs(en, "Vibrate2", spell.time);
				return true;
			}
		}, tX, tY, spell);
		if (cast) {
			if (_miscast) return "Miscast";
			KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
			KDChangeCharge(spell.name, "spell", "cast", -KinkyDungeonGetChargeCost(spell));
			return "Cast";
		} else return "Fail";
	},
	"CommandVibrateLV3": (spell, _data, _targetX, _targetY, tX, tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, cast, _selfCast) => {
		if (!KDGameData.CurrentVibration && AOECondition(tX, tY, KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, spell.aoe, spell.aoetype || "")
			&& (KinkyDungeonPlayerTags.get("ItemVulvaFull")
			|| KinkyDungeonPlayerTags.get("ItemButtFull")
			|| KinkyDungeonPlayerTags.get("ItemVulvaPiercingsFull")
			|| KinkyDungeonPlayerTags.get("ItemNipplesFull"))) {

			let vibes = [];
			if (KinkyDungeonPlayerTags.get("ItemVulvaFull")) vibes.push("ItemVulva");
			if (KinkyDungeonPlayerTags.get("ItemButtFull")) vibes.push("ItemButt");
			if (KinkyDungeonPlayerTags.get("ItemVulvaPiercingsFull")) vibes.push("ItemVulvaPiercings");
			if (KinkyDungeonPlayerTags.get("ItemNipplesFull")) vibes.push("ItemNipples");

			if (vibes.length > 0 && _miscast) return "Miscast";
			KinkyDungeonStartVibration(KinkyDungeonGetRestraintItem(vibes[Math.floor(KDRandom() * vibes.length)]).name, "tease", vibes, 3.0, 10, undefined, undefined, undefined, undefined, false);

			cast = true;
		}
		cast = KDCastSpellToEnemies((en) => {
			if (en.Enemy.bound && KDEntityBuffedStat(en, "Plug") > 0) {
				if (_miscast) return true;
				KDApplyGenBuffs(en, "Vibrate3", spell.time);
				return true;
			}
		}, tX, tY, spell) || cast;
		if (cast) {
			if (_miscast) return "Miscast";
			KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
			KDChangeCharge(spell.name, "spell", "cast", -KinkyDungeonGetChargeCost(spell));
			return "Cast";
		} else return "Fail";
	},
	"CommandOrgasm": (spell, _data, _targetX, _targetY, tX, tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, cast, _selfCast) => {
		if (!KDGameData.CurrentVibration && AOECondition(tX, tY, KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, spell.aoe, KinkyDungeonTargetingSpell.aoetype || "")
			&& (KinkyDungeonPlayerTags.get("ItemVulvaFull") || KinkyDungeonPlayerTags.get("ItemButtFull") || KinkyDungeonPlayerTags.get("ItemVulvaPiercingsFull"))) {

			let vibes = [];
			if (KinkyDungeonPlayerTags.get("ItemVulvaFull")) vibes.push("ItemVulva");
			if (KinkyDungeonPlayerTags.get("ItemButtFull")) vibes.push("ItemButt");
			if (KinkyDungeonPlayerTags.get("ItemVulvaPiercingsFull")) vibes.push("ItemVulvaPiercings");
			if (vibes.length > 0 && _miscast) return "Miscast";
			KinkyDungeonStartVibration(KinkyDungeonGetRestraintItem(vibes[Math.floor(KDRandom() * vibes.length)]).name, "tease", vibes, 3.0, 10, undefined, undefined, undefined, undefined, true);
			KinkyDungeonCastSpell(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, KinkyDungeonFindSpell("OrgasmStrike", true), undefined, undefined, undefined, "Player");
			cast = true;
		}
		cast = KDCastSpellToEnemies((en) => {
			if (en.Enemy.bound && en.distraction > 0) {
				if (_miscast) return true;
				let dist = en.distraction / en.Enemy.maxhp;
				if (dist >= 0.9) dist *= 2;
				KinkyDungeonDamageEnemy(en, {
					type: "charm",
					damage: spell.power * Math.max(0.1, dist),
				}, true, false, spell);
				if (KDIsDistracted(en)) {
					KDEnemyRelease(en);
				}
				KinkyDungeonCastSpell(en.x, en.y, KinkyDungeonFindSpell("OrgasmStrike", true), undefined, undefined, undefined, "Player");
				en.distraction = 0;
				return true;
			}
		}, tX, tY, spell) || cast;
		if (cast) {
			if (_miscast) return "Miscast";
			KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
			return "Cast";
		} else return "Fail";
	},
	"CommandSlime": (spell, _data, _targetX, _targetY, tX, tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let enList = KDNearbyEnemies(tX, tY, spell.aoe);
		let count = 0;

		if (enList.length > 0) {
			count += enList.length;
			for (let en of enList) {
				if (_miscast) return "Miscast";
				let repgain = false;
				if (en.boundLevel) {
					repgain = true;
					KDUntieEnemy(en, 5, false, false);
				}
				if ((KDRescueEnemy("Slime", en, true) || repgain) && !KDHelpless(en)) {
					KDRescueRepGain(en);
				}
				KinkyDungeonRemoveBuffsWithTag(en, ["encased", "slimed"]);
				KDRescueSlime(en, _entity);

				KDApplyBuffToEntity(en, KDGlueResist, {duration: 10});
			}
		}

		let tried = false;
		let playerInRange = KDistEuclidean(KinkyDungeonPlayerEntity.x - tX, KinkyDungeonPlayerEntity.y - tY) <= spell.aoe;
		if (playerInRange) {
			let active = false;
			let restraints = KinkyDungeonAllRestraint();
			for (let r of restraints) {
				if (KDRestraint(r).shrine && KDRestraint(r).shrine.includes("Slime")) {
					if (_miscast) return "Miscast";
					KinkyDungeonRemoveRestraint(KDRestraint(r).Group);
					active = true;
					tried = true;
				} else if (!tried && KDRestraint(r).shrine && KDRestraint(r).shrine.includes("SlimeHard")) {
					tried = true;
				}
			}

			if (active) count += 1;
		}

		if (count > 0) {
			if (_miscast) return "Miscast";
			KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
			return "Cast";
		} else {
			if (tried && playerInRange) {
				KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCastFail"+spell.name), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			}
			return "Fail";
		}
	},
	"EssenceMote": (spell, _data, _targetX, _targetY, tX, tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let mote: effectTile = null;
		let moteDist = 0;
		for (let X = -Math.ceil(spell.aoe); X <= Math.ceil(spell.aoe); X++)
			for (let Y = -Math.ceil(spell.aoe); Y <= Math.ceil(spell.aoe); Y++) {
				let dd = KDistEuclidean(X, Y);
				if (dd <= spell.aoe) {
					let loc = (tX + X) + "," + (tY + Y);
					if (KinkyDungeonEffectTilesGet(loc)) {
						for (let tile of Object.values(KinkyDungeonEffectTilesGet(loc))) {
							if (tile.tags && tile.tags.includes("distractionmote")) {
								if (!mote || moteDist > dd) {
									moteDist = dd;
									mote = tile;
								}
							}
						}
					}
				}
			}

		if (mote) {
			if (_miscast) return "Miscast";
			mote.duration = 0;
			if (!KDEventData.shockwaves) KDEventData.shockwaves = [];
			KDEventData.shockwaves.push({
				x: mote.x,
				y: mote.y,// - .167,
				radius: 1,
				sprite: "Particles/PinkGlow.png",
			});
			KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/PowerMagic.ogg");
			KDApplyBuffToEntity(KinkyDungeonPlayerEntity, {
				id: "DistractionCast",
				type: "MiscastChance",
				power: -1,
				duration: KDEssenceMoteDuration(),
				aura: KDBasePink, auraSprite: "Heart",
				buffSprite: true,
				events: [
					{type: "EssenceMote", trigger: "tick", mult: -1/KDEssenceMoteDuration()}
				],
			});
			KDAddEssenceMoteDP();
			KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));

			return "Cast";
		}
		return "Fail";

	},
	"MakeEssenceMote": (spell, _data, _targetX, _targetY, tX, tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {

		let loc = (_targetX) + "," + (_targetY);
		if (KinkyDungeonEffectTilesGet(loc)) {
			for (let tile of Object.values(KinkyDungeonEffectTilesGet(loc))) {
				if (tile.tags && tile.tags.includes("mote")) {
					KinkyDungeonSendActionMessage(3,
						TextGet("KinkyDungeonSpellTarget"+spell.name), KDBaseRed, 2 + (spell.channel ? spell.channel - 1 : 0));

					return "Fail";
				}
			}
		}

		if (KinkyDungeonStatDistraction == KinkyDungeonStatDistractionMax) {
			KinkyDungeonSendActionMessage(3,
				TextGet("KinkyDungeonSpellTooDistracted"+spell.name), KDBaseRed, 2 + (spell.channel ? spell.channel - 1 : 0));

			return "Fail";
		}

		if (KinkyDungeonMovableTilesEnemy.includes(KinkyDungeonMapGet(_targetX, _targetY))) {
			if (KinkyDungeonStatDistraction >= spell.power) {
				KDChangeDistraction(spell.name, "spell", "cast", -spell.power, undefined,
					0
				);
				let cost = KinkyDungeonGetManaCost(spell, false, false);

				KDCreateEffectTile(_targetX, _targetY, {
					name: "DistractionMote"
				}, 0);
				if (!KDEventData.shockwaves) KDEventData.shockwaves = [];
				KDEventData.shockwaves.push({
					x: _targetX,
					y: _targetY,// - .167,
					radius: 1.5,
					sprite: "Particles/PinkGlow.png",
				});

				if (cost > 0)
					KDChangeMana(spell.name, "spell", "cast", -cost, false, 0, false, true);
				KinkyDungeonSendActionMessage(10, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity)), "#ff44ff", 2);
				KinkyDungeonAdvanceTime(1);
				KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/MagicSlash.ogg");

				return "Cast";
			}

			KinkyDungeonSendActionMessage(3,
				TextGet("KinkyDungeonSpellFail"+spell.name), KDBaseRed, 2 + (spell.channel ? spell.channel - 1 : 0));
			return "Fail";

		} else {
			KinkyDungeonSendActionMessage(3,
				TextGet("KinkyDungeonSpellNoRoom"+spell.name), KDBaseRed, 2 + (spell.channel ? spell.channel - 1 : 0));
			return "Fail";
		}
		return "Fail";

	},
	"DistractionBurst": (spell, _data, _targetX, _targetY, tX, tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		if (KinkyDungeonStatDistractionLower < KinkyDungeonStatDistractionMax * 0.1) {
			KinkyDungeonSendTextMessage(10, TextGet("KDDistractionBurst_No"), KDBasePink, 2, true);
			return "Fail";
		}
		let player = _entity;
		let aoe = 2.5;

		let motes: effectTile[] = []
		for (let X = -Math.ceil(spell.aoe); X <= Math.ceil(spell.aoe); X++)
			for (let Y = -Math.ceil(spell.aoe); Y <= Math.ceil(spell.aoe); Y++) {
				let dd = KDistEuclidean(X, Y);
				if (dd <= spell.aoe) {
					let loc = (tX + X) + "," + (tY + Y);
					if (KinkyDungeonEffectTilesGet(loc)) {
						for (let tile of Object.values(KinkyDungeonEffectTilesGet(loc))) {
							if (tile.tags && tile.tags.includes("distractionmote")) {
								motes.push(tile);
							}
						}
					}
				}
			}


		if (motes.length > 0) {
			let cost = KinkyDungeonGetManaCost(spell, false, true);

			if (KinkyDungeonHasMana(cost)) {
				if (KinkyDungeonStatDistractionLower >= 1) {
					let frac = motes.length * 0.1;
					let dmgMult = 0.2;
					let amount = Math.min(KinkyDungeonStatDistractionLower, KinkyDungeonStatDistractionMax*frac);
					let desire = Math.max(0.01, -KDChangeDesire(spell.name, "spell", "cast", -amount, false));
					if (desire > 0) {
						if (_miscast) return "Miscast";

						for (let mote of motes) {
							mote.duration = 0;
							if (!KDEventData.shockwaves) KDEventData.shockwaves = [];
							KDEventData.shockwaves.push({
								x: mote.x,
								y: mote.y,
								radius: 3,
								sprite: "Particles/ShockwaveDesire.png",
							});
							let nearby = KDNearbyEntities(mote.x, mote.y, aoe);
							for (let enemy of nearby) {
								if (enemy.player) {
									let dmg = KinkyDungeonDealDamage({damage: spell.power + dmgMult * (desire/frac), type: spell.damage,});
									KinkyDungeonSendTextMessage(5, TextGet("KDDistractionBurstEffect").KDReplaceOrAddDmg( dmg.string), KDBaseRed, 2);
								} else {
									if (enemy.hp > 0 && KDHostile(enemy) && !KDHelpless(enemy)) {
										KinkyDungeonDamageEnemy(enemy, {
											type: spell.damage,
											damage: spell.power + dmgMult * (desire/frac),
										}, true, false, spell, undefined, player);

										let sp = KinkyDungeonFindSpell("DistractionBurstBullet", true);
										if (sp) {
											KinkyDungeonCastSpell(enemy.x, enemy.y, sp, undefined, undefined, undefined);
										}

									}
								}

							}
						}
						if (cost > 0)
							KDChangeMana(spell.name, "spell", "cast", -cost, false, 0, false, true);
						KinkyDungeonSendActionMessage(10, TextGet("KDDistractionBurst_Yes"), "#ff44ff", 2);
						KinkyDungeonAdvanceTime(1);
						KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/PowerMagic.ogg");

						return "Cast";
					}
				}
				KinkyDungeonSendTextMessage(10, TextGet("KDDistractionBurst_No"), KDBasePink, 2, true);
			} else {
				KinkyDungeonSendTextMessage(10, TextGet("KDDistractionBurst_NoMana"), KDBasePink, 2, true);
			}

		}
		KinkyDungeonSendTextMessage(10, TextGet("KDDistractionBurst_NoMote"), KDBasePink, 2, true);
		return "Fail";

	},


	"CommandRelease": (spell, _data, _targetX, _targetY, tX, tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let enList = KDNearbyEnemies(tX, tY, spell.aoe);
		let count = 0;

		if (enList.length > 0) {
			count += enList.length;
			for (let en of enList) {
				if (_miscast) return "Miscast";
				let repgain = false;
				if (en.boundLevel) {
					repgain = true;

					KDUntieEnemy(en, spell.power, false, false);

				}


				if ((KDRescueEnemy("Remove", en, true) || repgain) && !KDHelpless(en)) {
					KDRescueRepGain(en);
				}
			}
		}

		let tried = false;
		let playerInRange = KDistEuclidean(KinkyDungeonPlayerEntity.x - tX, KinkyDungeonPlayerEntity.y - tY) <= spell.aoe;
		if (playerInRange) {
			let active = false;
			let restraints = KinkyDungeonAllRestraint();
			if (restraints.length > 0) tried = true;
			for (let r of restraints) {
				if (!r.lock && !KDGetCurse(r) && KDGetEscapeChance(r, "Remove", undefined, undefined, false, false).escapeChance > 0 && !KDGroupBlocked(KDRestraint(r).Group)) {
					if (_miscast) return "Miscast";
					KinkyDungeonRemoveRestraint(KDRestraint(r).Group);
					active = true;
				}
			}
			if (active) count += 1;
		}

		if (count > 0) {
			if (_miscast) return "Miscast";
			KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			KDChangeMana(spell.name, "spell", "cast", -KinkyDungeonGetManaCost(spell));
			return "Cast";
		} else {
			if (tried && playerInRange) {
				KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCastFail"+spell.name), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			}
			return "Fail";
		}
	},
	"AllyToggle": (spell, _data, targetX, targetY, _tX, _tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let en = KinkyDungeonEnemyAt(targetX, targetY);
		if (en && KDAllied(en)) {
			if (en.buffs?.AllySelect) KinkyDungeonExpireBuff(en, "AllySelect");
			else KDApplyBuffToEntity(en, {
				id: "AllySelect",
				aura: KDBaseWhite, auraSprite: "Select",
				duration: 9999, infinite: true,
				type: "Sel",
				power: 1,
			});
			KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity, en)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			return "Cast";
		} else return "Fail";
	},
	"AllyAttention": (spell, _data, targetX, targetY, _tX, _tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let list = KDNearbyEnemies(targetX, targetY, spell.aoe);
		let succeed = false;
		for (let en of list)
			if (en && KDAllied(en)) {
				KDApplyBuffToEntity(en, {
					id: "AllySelect",
					aura: KDBaseWhite, auraSprite: "Select",
					duration: 9999, infinite: true,
					type: "Sel",
					power: 1,
				});
				succeed = true;
			}
		KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
		if (succeed) return "Cast";
		return "Fail";
	},
	"AllyDeselect": (spell, _data, targetX, targetY, _tX, _tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let list = KDNearbyEnemies(targetX, targetY, spell.aoe);
		let succeed = false;
		for (let en of list)
			if (en && KDAllied(en)) {
				if (en.buffs?.AllySelect) KinkyDungeonExpireBuff(en, "AllySelect")
				succeed = true;
			}
		KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
		if (succeed) return "Cast";
		return "Fail";
	},
	"AllyMove": (spell, _data, targetX, targetY, _tX, _tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let list = KDMapData.Entities.filter((en) => {
			return !KDHelpless(en) && KDAllied(en);
		});
		let succeed = false;
		for (let en of list)
			if (en && en.buffs?.AllySelect) {
				en.gx = targetX;
				en.gy = targetY;
				if (en.flags?.NoFollow == -1) {
					en.orderX = targetX;
					en.orderY = targetY;
				} else {
					KinkyDungeonSetEnemyFlag(en, "NoFollow", 100);
					en.orderX = targetX;
					en.orderY = targetY;
				}
				succeed = true;
			}
			
		KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
		if (succeed) return "Cast";
		return "Fail";
	},
	"Disarm": (spell, _data, targetX, targetY, _tX, _tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let en = KinkyDungeonEnemyAt(targetX, targetY);
		if (en) {
			if (_miscast) return "Miscast";
			let time = Math.max(1, spell.time
				- (en.Enemy.disarm ? en.Enemy.disarm : 0)
				- (en.Enemy.tags.elite ? 1 : 0)
				- (en.Enemy.tags.miniboss ? 2 : 0)
				- (en.Enemy.tags.boss ? 4 : 0));
			en.disarm = Math.max(0, time);
			return "Cast";
		} else return "Fail";
	},
	useConsumable: (spell, _data, targetX, targetY, tX, tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		let item = KinkyDungeonTargetingSpellItem;
		KinkyDungeonTargetingSpellItem = null;
		let en = KinkyDungeonEntityAt(targetX, targetY);
		if (_miscast) return "Miscast";

		return KDUseItemEffectOn(spell.itemEffect, item, spell.quantity, KDPlayer(), en, targetX, targetY, spell.noAggro);
	},


	"weaponAttack": (spell, _data, targetX, targetY, _tX, _tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		KinkyDungeonTargetingSpellWeapon = null;
		let en = KinkyDungeonEnemyAt(targetX, targetY);
		if (en) {
			if (_miscast) return "Miscast";
			
			KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity, en)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			KinkyDungeonLaunchAttack(en);
			return "Cast";
		} else return "Fail";
	},
	"weaponAttackOrSpell": (spell, _data, targetX, targetY, _tX, _tY, _entity, _enemy, _moveDirection, _bullet, _miscast, _faction, _cast, _selfCast) => {
		KinkyDungeonTargetingSpellWeapon = null;
		let en = KinkyDungeonEnemyAt(targetX, targetY);
		if (en) {
			if (_miscast) return "Miscast";
			
			KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity, en)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			KinkyDungeonLaunchAttack(en);
			return "Cast";
		} else {
			if (_miscast) return "Miscast";
			
			KinkyDungeonSendActionMessage(3, TextGet("KinkyDungeonSpellCast"+spell.name, KDGetGenericDialogueParams(_entity, en)), "#88AAFF", 2 + (spell.channel ? spell.channel - 1 : 0));
			return KinkyDungeonActivateWeaponSpell(true) ? "Cast" : "Fail";
		}
	},
	"debugBind": (spell, _data, targetX, targetY, tX, tY, entity, _enemy, moveDirection, bullet, miscast, faction, cast, selfCast) => {
		try {
			let e = KDNearbyEnemies(tX, tY, 1)
			let debugDamage = {
				type: "chain",
				damage: 999.9,
				time: 0,
				bind: 1000,
				distract: 0,
			}
			if (e) {
				console.log(e);
				if (e[0]) {
					KinkyDungeonDamageEnemy(e[0], debugDamage, false, true, undefined, undefined, KinkyDungeonPlayerEntity, 0.1);
				}
			}
		}
		catch (err) {
			console.log(err);
		}
	},
	"debugDefeat": (spell, _data, targetX, targetY, tX, tY, entity, _enemy, moveDirection, bullet, miscast, faction, cast, selfCast) => {
		try {
			let e = KDNearbyEnemies(tX, tY, 1)
			let debugDamage = {
				type: "pain",
				damage: 999.9,
				time: 0,
				bind: 0,
				distract: 0,
			}
			if (e) {
				console.log(e);
				if (e[0]) {
					KinkyDungeonDamageEnemy(e[0], debugDamage, false, true, undefined, undefined, KinkyDungeonPlayerEntity, 0.1);
				}
			}
		}
		catch (err) {
			console.log(err);
		}
	}
};

let KDCommandCaptureBindings: Record<string, (spell: spell, entity: entity, faction: string, bullet: any, miscast: any, attacker: entity, counter: number) => void> = {
	"vine": (spell, entity, faction, bullet, _miscast, _attacker, _counter) => {
		// Vines slow the target down
		if (entity.player) {
			let restraintAdd = KinkyDungeonGetRestraint({tags: ["vineRestraints"]}, MiniGameKinkyDungeonLevel + spell.power, KDCurrIndex());
			if (restraintAdd) {
				KinkyDungeonAddRestraintIfWeaker(restraintAdd, spell.power, false, undefined, false, false, undefined, faction);
				KDSendStatus('bound', restraintAdd.name, "spell_" + spell.name);
				KinkyDungeonSendTextMessage(5, TextGet("KinkyDungeonSingleVine"), KDBaseRed, spell.time);
			} else {
				KDGameData.MovePoints = Math.max(-1, KDGameData.MovePoints-1); // This is to prevent stunlock while slowed heavily
				KinkyDungeonSendTextMessage(3, TextGet("KinkyDungeonSlowedBySpell"), "yellow", spell.time);
				KinkyDungeonDealDamage({damage: spell.power, type: spell.damage}, bullet);
			}
		} else {
			if (!(entity.slow)) entity.slow = spell.level * 5;
		}
	},
	"rope": (spell, entity, faction, bullet, _miscast, attacker, counter) => {
		// Ropes slow the target down
		if (entity.player) {
			let restraintAdd = KinkyDungeonGetRestraint({tags: ["ropeRestraints"]}, MiniGameKinkyDungeonLevel + spell.power, KDCurrIndex());
			if (restraintAdd) {
				KinkyDungeonAddRestraintIfWeaker(restraintAdd, spell.power, false, undefined, false, false, undefined, faction);
				KDSendStatus('bound', restraintAdd.name, "spell_" + spell.name);
				KinkyDungeonSendTextMessage(5, TextGet("KinkyDungeonSingleRope"), KDBaseRed, spell.time);
			} else {
				KDGameData.MovePoints = Math.max(-1, KDGameData.MovePoints-1); // This is to prevent stunlock while slowed heavily
				KinkyDungeonSendTextMessage(3, TextGet("KinkyDungeonSlowedBySpell"), "yellow", spell.time);
				KinkyDungeonDealDamage({damage: spell.power, type: spell.damage}, bullet);
			}
		} else {
			if (!(entity.slow)) entity.bind = counter * spell.level * 3;
			else entity.bind = Math.max(entity.bind, counter * spell.level * 3);
			KinkyDungeonDamageEnemy(entity, {
				type: "chain",
				damage: 0,
				time: 0,
				bind: 0,
			}, false, false, undefined, undefined, attacker);
		}
	},
	"fabric": (spell, entity, faction, bullet, _miscast, attacker, counter) => {
		// Ropes slow the target down
		if (entity.player) {
			let restraintAdd = KinkyDungeonGetRestraint({tags: ["ribbonRestraints"]}, MiniGameKinkyDungeonLevel + spell.power, KDCurrIndex());
			if (restraintAdd) {
				KinkyDungeonAddRestraintIfWeaker(restraintAdd, spell.power, false, undefined, false, false, undefined, faction);
				KDSendStatus('bound', restraintAdd.name, "spell_" + spell.name);
				KinkyDungeonSendTextMessage(5, TextGet("KinkyDungeonSingleFabric"), "#ff0055", spell.time);
			} else {
				KDGameData.MovePoints = Math.max(-1, KDGameData.MovePoints-1); // This is to prevent stunlock while slowed heavily
				KinkyDungeonSendTextMessage(3, TextGet("KinkyDungeonSlowedBySpell"), "yellow", spell.time);
				KinkyDungeonDealDamage({damage: spell.power, type: spell.damage}, bullet);
			}
		} else {
			if (!(entity.slow)) entity.bind = counter * spell.level * 3;
			else entity.bind = Math.max(entity.bind, counter * spell.level * 3);
			KinkyDungeonDamageEnemy(entity, {
				type: "glue",
				damage: 0,
				time: 0,
				bind: 0,
			}, false, false, undefined, undefined, attacker);
		}
	},
	"belt": (spell, entity, faction, bullet, _miscast, attacker, _counter) => {
		// Belts apply extra binding (10 per spell level)
		if (entity.player) {
			let restraintAdd = KinkyDungeonGetRestraint({tags: ["leatherRestraints"]}, MiniGameKinkyDungeonLevel + spell.power, KDCurrIndex());
			if (restraintAdd) {
				KinkyDungeonAddRestraintIfWeaker(restraintAdd, spell.power, false, undefined, false, false, undefined, faction);
				KDSendStatus('bound', restraintAdd.name, "spell_" + spell.name);
				KinkyDungeonSendTextMessage(5, TextGet("KinkyDungeonSingleBelt"), KDBaseRed, spell.time);
			} else {
				KDGameData.MovePoints = Math.max(-1, KDGameData.MovePoints-1); // This is to prevent stunlock while slowed heavily
				KinkyDungeonSendTextMessage(3, TextGet("KinkyDungeonSlowedBySpell"), "yellow", spell.time);
				KinkyDungeonDealDamage({damage: spell.power, type: spell.damage}, bullet);
			}
		} else {
			KinkyDungeonDamageEnemy(entity, {
				type: "chain",
				damage: 0,
				time: 0,
				bind: spell.level * 2.0,
			}, false, true, undefined, undefined, attacker);
		}
	},
	"chain": (spell, entity, faction, bullet, _miscast, attacker, _counter) => {
		// Chains deal crush damage
		if (entity.player) {
			let restraintAdd = KinkyDungeonGetRestraint({tags: ["chainRestraints"]}, MiniGameKinkyDungeonLevel + spell.power, KDCurrIndex());
			if (restraintAdd) {
				KinkyDungeonAddRestraintIfWeaker(restraintAdd, spell.power, false, undefined, false, false, undefined, faction);
				KDSendStatus('bound', restraintAdd.name, "spell_" + spell.name);
				KinkyDungeonSendTextMessage(5, TextGet("KinkyDungeonSingleChain"), KDBaseRed, spell.time);
			} else {
				KDGameData.MovePoints = Math.max(-1, KDGameData.MovePoints-1); // This is to prevent stunlock while slowed heavily
				KinkyDungeonSendTextMessage(3, TextGet("KinkyDungeonSlowedBySpell"), "yellow", spell.time);
				KinkyDungeonDealDamage({damage: spell.power, type: spell.damage}, bullet);
			}
		} else {
			KinkyDungeonDamageEnemy(entity, {
				type: "crush",
				damage: spell.level * 1.5,
				time: 0,
				bind: 0,
			}, false, true, undefined, undefined, attacker);
		}
	},
};


let KDCommandBindBindings: Record<string, (spell: spell, x: number, y: number, faction: string, bullet: any, miscast: any, attacker: entity, counter?: number) => void> = {
	"vine": (_spell, x, y, _faction, _bullet, _miscast, _attacker, _counter) => {
		KinkyDungeonCastSpell(x, y, KinkyDungeonFindSpell("BindVine", true), undefined, undefined, undefined, "Player");
	},
	"rope": (_spell, x, y, _faction, _bullet, _miscast, _attacker, _counter) => {
		KinkyDungeonCastSpell(x, y, KinkyDungeonFindSpell("BindRope", true), undefined, undefined, undefined, "Player");
	},
	"fabric": (_spell, x, y, _faction, _bullet, _miscast, _attacker, _counter) => {
		KinkyDungeonCastSpell(x, y, KinkyDungeonFindSpell("BindFabric", true), undefined, undefined, undefined, "Player");
	},
	"wrapping": (_spell, x, y, _faction, _bullet, _miscast, _attacker, _counter) => {
		KinkyDungeonCastSpell(x, y, KinkyDungeonFindSpell("BindWrapping", true), undefined, undefined, undefined, "Player");
	},
	"chain": (_spell, x, y, _faction, _bullet, _miscast, _attacker, _counter) => {
		KinkyDungeonCastSpell(x, y, KinkyDungeonFindSpell("BindChain", true), undefined, undefined, undefined, "Player");
	},
	"belt": (_spell, x, y, _faction, _bullet, _miscast, _attacker, _counter) => {
		KinkyDungeonCastSpell(x, y, KinkyDungeonFindSpell("BindBelt", true), undefined, undefined, undefined, "Player");
	},
};


function KDRescueSlime(en: entity, rescuer: entity) {
	if (en.Enemy.tags?.rescueslime && !KDEnemyIsTemporary(en)) {
		// Replace with a random adventurer. We do NOT refresh the health
		let newType = KDRandom() < 0.25 ? "Adventurer_Sub_Fighter"
			: (KDRandom() < 0.25 ? "Adventurer_Brat_Fighter"
				: KDRandom() < 0.25 ? "Adventurer_Switch_Fighter"
					: "Adventurer_Dom_Fighter");
		let enemyType = KinkyDungeonGetEnemyByName(newType);
		if (enemyType) {
			en.Enemy = JSON.parse(JSON.stringify(enemyType));
		}
		en.hp = Math.min(en.Enemy.maxhp, en.hp);
		KDResetAggro(en);
		en.faction = KDGetFaction(rescuer);
	}
}

function KDEssenceMoteDuration() {
	return 10;
}
function KDAddEssenceMoteDP() {
	KDChangeDistraction("EssenceMote", "mote", "mote", 1, false, 0.1);
}