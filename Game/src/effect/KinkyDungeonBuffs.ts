"use strict";

/**
 * Updates buff data on save load of older versions.
 */
function KDUpdateBuffsOnLoad(): void {
	if (VersionMajor <= 5 && VersionMinor <= 4 && VersionPatch <= 43) {
		for (let buff of Object.values(KinkyDungeonPlayerBuffs)) {
			let data = {};
			if (buff["x"]) {
				data = buff["x"];
				delete buff["x"];
			}
			if (buff["y"]) {
				data = buff["y"];
				delete buff["y"];
			}
			if (buff["vx"]) {
				data = buff["vx"];
				delete buff["vx"];
			}
			if (buff["vy"]) {
				data = buff["vy"];
				delete buff["vy"];
			}
			if (buff["delay"]) {
				data = buff["delay"];
				delete buff["delay"];
			}

			if (Object.keys(data)) {
				buff.data = {
					...buff.data,
					...data,
				}
			}

			if (buff["aurasprite"]) {
				buff.auraSprite = buff["aurasprite"];
				delete buff["aurasprite"];
			}
			if (buff["disabletypes"]) {
				buff.auraSprite = buff["disabletypes"];
				delete buff["disableTypes"];
			}

			
		}
	}
}

function KinkyDungeonSendBuffEvent(event: string, data: any): void {
	if (!KDMapHasEvent(KDEventMapBuff, event)) return;
	for (let buff of Object.values(KinkyDungeonPlayerBuffs)) {
		if (buff && buff.events) {
			for (let e of buff.events) {
				if (e.trigger == event) {
					KinkyDungeonHandleBuffEvent(event, e, buff, KinkyDungeonPlayerEntity, data);
				}
			}
		}
	}

	for (let ent of KDMapData.Entities) {
		if (ent.buffs) {
			for (let buff of Object.values(ent.buffs)) {
				if (buff && buff.events) {
					for (let e of buff.events) {
						if (e.trigger == event) {
							KinkyDungeonHandleBuffEvent(event, e, buff, ent, data);
						}
					}
				}
			}
		}
	}
}

/**
 * Decreases time left in buffs and also applies effects
 * @param entity
 * @param delta
 * @param endFloor
 */
function KinkyDungeonTickBuffs(entity: entity, delta: number, endFloor: boolean): void {
	let list: Record<string, KDBuff> = null;
	if (entity == KinkyDungeonPlayerEntity)
		list = KinkyDungeonPlayerBuffs;
	else if (entity.buffs) list = entity.buffs;
	for (const [key, value] of Object.entries(list)) {
		const buff = value;
		if (buff) {
			let end = false;
			if (buff.endFloor && endFloor) {end = true;}
			else if (buff.endSleep && KDGameData.SleepTurns > 1) {end = true;}
			else if (!buff.duration || buff.duration < 0 || (buff.resetDurationTime && buff.duration <= 1)) {
				if (buff.resetDurationTime) {
					let amt = buff.resetDurationPower || 1;
					let newPower = buff.power - amt;
					if ((amt > 0 && newPower <= 0) || (amt < 0 && newPower >= 0)) {
						end = true;
					} else {
						buff.duration = buff.resetDurationTime;
						buff.power = newPower;
					}
				} else end = true;
			} 
			if (!end) {
				if (delta > 0) {
					if (buff.type == "restore_mp") KDChangeMana(buff.id, "buff", "tick", buff.power);
					else if (buff.type == "restore_wp") KDChangeWill(buff.id, "buff", "tick", buff.power);
					else if (buff.type == "restore_sp") KDChangeStamina(buff.id, "buff", "tick", buff.power);
					else if (buff.type == "restore_ap") KDChangeDistraction(buff.id, "buff", "tick", buff.power, true);
					else if (buff.type == "restore_dp") KDChangeDesire(buff.id, "buff", "tick", buff.power, true);

					else if (buff.type == "SpellCastConstant" && buff.spell && entity) {
						KinkyDungeonCastSpell(entity.x, entity.y, KinkyDungeonFindSpell(buff.spell, true), undefined, undefined, undefined);
					}

				}
				
				else if (buff.type == "Flag") {
					KinkyDungeonSetFlag(buff.id, 1 + delta);
				}
				else if (KDCustomBuff[buff.type]) {
					KDCustomBuff[buff.type](entity, buff, delta);
				}

				if (buff.flag) {
					KinkyDungeonSetFlag(buff.flag, 1 + delta);
				}

				if (!(buff.infinite))
					buff.duration -= delta;
			} else {
				KinkyDungeonExpireBuff(entity, key);
			}
		}
	}
}

/**
 * @param entity
 * @param tag
 * @param amout
 */
function KinkyDungeonTickBuffTag(entity: entity, tag: string, amout: number = 1): void {
	let list: Record<string, KDBuff> = null;
	if (entity == KinkyDungeonPlayerEntity)
		list = KinkyDungeonPlayerBuffs;
	else if (entity.buffs) list = entity.buffs;
	if (list)
		for (const [key, value] of Object.entries(list)) {
			const buff = value;
			if (buff) {
				if (buff.maxCount && buff.tags?.includes(tag)) {
					if (!buff.currentCount) buff.currentCount = 0;
					buff.currentCount += amout;
					if (buff.currentCount >= buff.maxCount) KinkyDungeonExpireBuff(entity, key);
					KDUpdateBuffStatMemo(list, buff.type);
				}
			}
		}
}

/**
 * @param entity
 * @param tag
 */
function KDEntityHasBuffTags(entity: entity, tag: string): boolean {
	let list = entity.player ? KinkyDungeonPlayerBuffs : entity.buffs;
	if (list) {
		for (const buff of Object.values(list)) {
			if (buff) {
				if (buff.tags && buff.tags.includes(tag)) return true;
			}
		}
	}
	return false;
}

/**
 * @param entity
 * @param tag
 * @returns {Record<string, any>}
 */
function KDGetBuffsWithTag(entity: entity, tag: string): Record<string, KDBuff> {
	let ret: Record<string, KDBuff> = {};
	let list = entity.player ? KinkyDungeonPlayerBuffs : entity.buffs;
	if (list) {
		for (const [key, buff] of Object.entries(list)) {
			if (buff) {
				if (buff.tags && buff.tags.includes(tag)) ret[key] = buff;
			}
		}
	}
	return ret;
}

/**
 * @param entity
 * @param tags
 */
function KinkyDungeonRemoveBuffsWithTag(entity: entity, tags: string[]): void {
	let list: Record<string, KDBuff> = null;
	if (entity && entity.player) {
		list = KinkyDungeonPlayerBuffs;
	} else if (entity?.buffs) list = entity.buffs;
	if (list)
		for (const [key, value] of Object.entries(list)) {
			const buff = value;
			if (buff) {
				for (let t of tags)
					if (buff.tags && buff.tags.includes(t)) {
						KinkyDungeonExpireBuff(entity, key);
					}
			}
		}
}

// Updates buffs for all creatures
function KinkyDungeonUpdateBuffs(delta: number, endFloor: boolean): void {
	if (delta > 0) {
		KDBuffedStatTypeMemo = new Map();
		KDBuffedStatTypeMemoUpdate = new Map();
	}
	// Tick down buffs the buffs
	KinkyDungeonSendEvent("tickBuffs", {delta: delta});
	KinkyDungeonTickBuffs(KinkyDungeonPlayerEntity, delta, endFloor);
	for (let enemy of KDMapData.Entities) {
		if (!enemy.buffs) enemy.buffs = {};
		KinkyDungeonTickBuffs(enemy, delta, endFloor);
	}

	// Apply the buffs from bullets
	for (let b of KDMapData.Bullets) {
		if (b.bullet.spell && b.bullet.spell.buffs) { // Apply the buff
			for (let buff of b.bullet.spell.buffs) {

				if (buff.player && buff.range >= Math.sqrt((KinkyDungeonPlayerEntity.x - b.x) * (KinkyDungeonPlayerEntity.x - b.x) + (KinkyDungeonPlayerEntity.y - b.y) * (KinkyDungeonPlayerEntity.y - b.y))) {
					KDApplyBuffToEntity(KinkyDungeonPlayerEntity, buff);
				}
				if (buff.enemies) {
					let nearby = KDNearbyEnemies(b.x, b.y, buff.range);
					for (let enemy of nearby) {
						if ((KDHostile(enemy) || !buff.noAlly)
							&& (KDAllied(enemy) || !buff.onlyAlly)
							&& (!b.bullet.spell.filterTags || b.bullet.spell.filterTags.some((tag: string) => {return enemy.Enemy.tags[tag];}))
							//&& buff.range >= Math.sqrt((enemy.x - b.x) * (enemy.x - b.x) + (enemy.y - b.y) * (enemy.y - b.y))
						) {
							KDApplyBuffToEntity(enemy, buff);
						}
					}

				}
			}
		}
	}

	KDUpdatePlayerShield();
}

function KDUpdatePlayerShield(PlayerBuffs?: Record<string, KDBuff>): void {
	if (!PlayerBuffs) PlayerBuffs = KinkyDungeonPlayerBuffs;
	let buffs = Object.values(PlayerBuffs);//Object.values(KinkyDungeonPlayerBuffs).sort((a, b) => {return (a.power || 0) - (b.power || 0);});
	KDGameData.Shield = 0;

	for (const bb of buffs) {
		const b = bb;
		if (b.type == "Shield" && b.power > 0)
			KDGameData.Shield += b.power;
	}
}


function KDDamagePlayerShield(Amount: number, Player: entity): void {
	if (!Player) Player = KinkyDungeonPlayerEntity;
	let PlayerBuffs = KinkyDungeonPlayerBuffs;
	let buffs = Object.values(PlayerBuffs).filter((b) => {return b.type == "Shield";}).sort((a, b) => {return (a.power || 0) - (b.power || 0);});

	KDGameData.ShieldDamage = (KDGameData.ShieldDamage || 0) + Amount;

	for (let b of buffs) {
		if (b.type == "Shield" && b.power > 0) {
			b.power -= Amount;
			if (b.power < 0) {
				Amount = -b.power;
				b.power = 0;
			}
		}
	}

	KDUpdatePlayerShield(PlayerBuffs);
}

function KDBuffEnabled(list: Record<string, KDBuff>, buff: KDBuff, onlyPositiveDuration: boolean, temporary?: boolean): boolean {
	return (!onlyPositiveDuration || buff.duration > 0)
		&& (!temporary || (buff.duration < 9000 && !buff.infinite && !buff.constant))
		&& (!buff.disableTypes || !buff.disableTypes.some((tag: string) => {
			return list[tag] != undefined;
		}));
}

let KDBuffedStatTypeMemo: Map<Record<string, KDBuff>, Record<string, KDBuff[]>> = new Map();
let KDBuffedStatTypeMemoUpdate: Map<Record<string, KDBuff>, string[]> = new Map();

function KDUpdateBuffedStatTypeMemo(list: Record<string, KDBuff>): void {
	let obj = KDBuffedStatTypeMemo.get(list) || {};
	let updateList = KDBuffedStatTypeMemoUpdate.get(list);
	if (!KDBuffedStatTypeMemo.get(list) || !updateList) {
		obj = {};
		KDBuffedStatTypeMemo.set(list, obj);
		for (let buff of Object.values(list)) {
			if (buff) {
				if (!obj[buff.type]) obj[buff.type] = [];
				obj[buff.type].push(buff);
			}
		}
	} else {
		for (let stat of updateList) {
			obj[stat] = []
			for (let buff of Object.values(list)) {
				if (buff && buff.type == stat) {
					obj[stat].push(buff);
				}
			}
		}
	}

	KDBuffedStatTypeMemoUpdate.delete(list);
}

function KinkyDungeonGetBuffedStat(list: Record<string, KDBuff>, Stat: string, onlyPositiveDuration?: boolean, temporary?: boolean): number {
	let stat = 0;
	if (list) {
		if (KDBuffedStatTypeMemoUpdate.get(list)?.length > 0
			|| !KDBuffedStatTypeMemo.get(list)) {
			KDUpdateBuffedStatTypeMemo(list);
		}
		if (KDBuffedStatTypeMemo.get(list)) {
			if (KDBuffedStatTypeMemo.get(list) && KDBuffedStatTypeMemo.get(list)[Stat])
				for (let buff of KDBuffedStatTypeMemo.get(list)[Stat]) {
					if (buff && buff.type == Stat
						&& KDBuffEnabled(list, buff, onlyPositiveDuration, temporary)) {
						stat += buff.power;
					}
				}
		} else {
			for (let buff of Object.values(list)) {
				if (buff && buff.type == Stat
					&& KDBuffEnabled(list, buff, onlyPositiveDuration, temporary)) {
					stat += buff.power;
				}
			}
		}

	}
	return stat;
}
function KinkyDungeonGetMaxBuffedStat(list: Record<string, KDBuff>, Stat: string, onlyPositiveDuration: boolean, temporary?: boolean): number {
	let stat = 0;
	if (list)
		for (let buff of Object.values(list)) {
			if (buff && buff.type == Stat && KDBuffEnabled(list, buff, onlyPositiveDuration, temporary)) {
				stat = Math.max(stat, buff.power);
			}
		}
	return stat;
}

/**
 * @param entity
 * @param key
 */
interface KDExpireBuffEventData {
	entity: entity,
	buff: KDBuff,
}

function KinkyDungeonExpireBuff(entity: entity, key: string): void {
	let list = null;
	if (entity == KinkyDungeonPlayerEntity)
		list = KinkyDungeonPlayerBuffs;
	else if (entity.buffs) list = entity.buffs;
	if (list && list[key]) {
		let data: KDExpireBuffEventData = {
			entity: entity,
			buff: list[key],
		};
		let tt = list[key].type;
		KinkyDungeonSendEvent("expireBuff", data);
		KDUpdateBuffStatMemo(list, tt);
		delete list[key];
	}
}

function KDUpdateBuffStatMemo(list: Record<string, KDBuff>, stat: string): void {
	if (!KDBuffedStatTypeMemoUpdate.get(list)) {
		KDBuffedStatTypeMemoUpdate.set(list, []);
	}
	if (!KDBuffedStatTypeMemoUpdate.get(list).includes(stat)) {
		KDBuffedStatTypeMemoUpdate.get(list).push(stat);
	}
}

/**
 * @deprecated
 * @param {entity} entity Target entity to add the buff to
 * @param {KDBuff} origbuff The base buff to apply
 * @param {Record<string, any>} [changes] Additional changes to the base buff
 * @returns {KDBuff} The newly added KDBuff
 */
function KinkyDungeonApplyBuffToEntity(entity: entity, origbuff: KDBuff, changes?: Record<string, any>): KDBuff {
	return KDApplyBuffToEntity(entity, origbuff, changes)
}

/**
 * @param {entity} entity Target entity to add the buff to
 * @param {KDBuff} origbuff The base buff to apply
 * @param {Record<string, any>} [changes] Additional changes to the base buff
 * @returns {KDBuff} The newly added KDBuff
 */
function KDApplyBuffToEntity(entity: entity, origbuff: KDBuff, changes?: Record<string, any>): KDBuff {
	if (entity && entity.player) {
		return KDApplyBuff(KinkyDungeonPlayerBuffs, origbuff, changes, entity);
	} else if (entity) {
		if (!entity.buffs) entity.buffs = {};
		return KDApplyBuff(entity.buffs, origbuff, changes, entity);
	}
	return null;
}

/**
 * 
 * @param {Record<string, KDBuff>} list 
 * @param {KDBuff} origbuff The base buff to apply
 * @param {Record<string, any>} changes Overwrites certain fields
 * @param {entity} entity Target entity to add the buff to
 * @returns {KDBuff} The newly added KDBuff 
 */
function KDApplyBuff(list: Record<string, KDBuff>, origbuff: KDBuff, changes: Record<string, any>, entity: entity): KDBuff {
	if (!origbuff) return null;
	// Creates a deep copy of the whole Buff, except for the data part.
	let buff: KDBuff = {
		...origbuff,
		events: [...origbuff.events || []],
		tags: [...origbuff.tags || []],
		buffTextReplace: {...origbuff.buffTextReplace || {}},
		disableTypes: [...origbuff.disableTypes || []],
	};
	if (changes)
		Object.assign(buff, changes);
	let id = buff.id ? buff.id : buff["name"];

	if (list[id] && buff.cancelOnReapply) {
		KinkyDungeonExpireBuff(entity, id);
		return null;
	} else {
		if (!list[id] && buff.sfxApply) KinkyDungeonPlaySoundLocation(KinkyDungeonRootDirectory + "Audio/" + buff.sfxApply + ".ogg", KDPlayer(), entity);
		if (!list[id]
			|| (list[id].power >= 0 && buff.power >= list[id].power)
			|| (list[id].power < 0
				&& ((buff.power > 0 && buff.power >= list[id].power)
					|| buff.power <= list[id].power)))
			list[id] = buff;
		if ((list[id].power && buff.power == list[id].power && buff.duration >= list[id].duration))
			list[id].duration = buff.duration;
		KDUpdateBuffStatMemo(list, buff.type);
		if (buff.tags)
			for (let tag of buff.tags) {
				if (tag == "darkness" && list == KinkyDungeonPlayerBuffs) {
					KinkyDungeonBlindLevelBase = Math.max(KinkyDungeonBlindLevelBase, 1);
				} else if (tag == "heavydarkness" && list == KinkyDungeonPlayerBuffs) {
					KinkyDungeonBlindLevelBase = Math.max(KinkyDungeonBlindLevelBase, 2);
				}
			}
		return buff;
	}
}

function KinkyDungeonGetbuff(list: Record<string, KDBuff>, buffId: string): KDBuff {
	if (list && list[buffId]) return list[buffId];
	else return null;
}

function KinkyDungeonHasBuff(list: Record<string, KDBuff>, buffId: string, excludeNoDuration?: boolean): boolean {
	if (list && list[buffId] && (!excludeNoDuration || list[buffId].duration > 0)) return true;
	else return false;
}

/**
 * @param entity
 * @param buffId
 * @param [excludeNoDuration]
 */
function KDEntityHasBuff(entity: entity, buffId: string, excludeNoDuration: boolean = false): boolean {
	if (entity.player) {
		return KinkyDungeonHasBuff(KinkyDungeonPlayerBuffs, buffId, excludeNoDuration);
	} else return KinkyDungeonHasBuff(entity.buffs, buffId, excludeNoDuration);
}

/**
 * @param entity
 * @param stat
 * @param [onlyPositiveDuration]
 */
function KDEntityBuffedStat(entity: entity, stat: string, onlyPositiveDuration?: boolean): number {
	if (!entity) return 0;
	if (entity.player) {
		return KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, stat, onlyPositiveDuration);
	} else return KinkyDungeonGetBuffedStat(entity.buffs, stat, onlyPositiveDuration);
}

/**
 * @param entity
 * @param stat
 * @param [onlyPositiveDuration]
 */
function KDEntityMaxBuffedStat(entity: entity, stat: string, onlyPositiveDuration?: boolean): number {
	if (entity.player) {
		return KinkyDungeonGetMaxBuffedStat(KinkyDungeonPlayerBuffs, stat, onlyPositiveDuration);
	} else return KinkyDungeonGetMaxBuffedStat(entity.buffs, stat, onlyPositiveDuration);
}

/**
 * @param entity
 */
function KDEntityGetBuff(entity: entity, buffId: string): KDBuff {
	if (entity.player) {
		return KinkyDungeonGetbuff(KinkyDungeonPlayerBuffs, buffId);
	} else return KinkyDungeonGetbuff(entity.buffs, buffId);
}

