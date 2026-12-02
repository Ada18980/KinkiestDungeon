

let KDBasicBakeryFields = {
	onMiscast: function (result: ItemEffectResult, inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number): ItemEffectResult {
		return result;},// baked goods cant miscast
	onFailure: function (result: ItemEffectResult, inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number): ItemEffectResult {
		return result;},// no adverse effects from failure yet
	canAttempt: function (inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number): boolean {
		if (KDConsumable(inv)?.itemEffect && KDItemEffects[KDConsumable(inv)?.itemEffect]?.canAttempt) {
			return KDItemEffects[KDConsumable(inv)?.itemEffect]?.canAttempt(inv, quantity, user, target, tx, ty);
		}
		return KDCanAttemptBakedGood(inv, quantity, user, target, tx, ty);},
	onAttempt: function (inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number): ItemAttemptResult {
		return KDAttemptBakedGood(inv, quantity, user, target, tx, ty);}
}
interface BakedGoodEffect {
	playerEffect: (inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number) => ItemEffectResult,
	entityEffect: (inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number) => ItemEffectResult,
	tileEffect: (inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number) => ItemEffectResult,
	canAttempt?: (inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number) => boolean,
}
function KDGetBakedGoodRange(item: item, itemEffect: string) {
	// TODO
	return KDItemEffects[itemEffect].range;
}

function KDBakedGoodOnUse(itemEffect: string, inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number,
	playerEffect: (inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number) => ItemEffectResult,
	entityEffect: (inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number) => ItemEffectResult,
	tileEffect: (inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number) => ItemEffectResult,
): ItemEffectResult {

	if (!target && !tx && !ty && user == KDPlayer()) {
		return KDTargetConsumable(inv, quantity, itemEffect);
	} else {
		if (!target) target = KinkyDungeonEntityAt(tx, ty);
		if (target?.player) {
			return playerEffect(inv, quantity, user, target, tx, ty);
		} else if (target) {
			return entityEffect(inv, quantity, user, target, tx, ty);
		} else {
			return tileEffect(inv, quantity, user, target, tx, ty);
		}
	}


}

/**
 * Adds a consumable to the player's inventory and immediately eats it
 * skips hands check
 */
function KDForceEatConsumable(name: string): boolean {
	let consumable = KinkyDungeonFindConsumable(name);
	if (!consumable) return false;
	let player = KDPlayer();
	KDChangeConsumable("entity_" + player.id, "item", "theft", consumable, 1);
	let inv = KinkyDungeonGetInventoryItem(name, Consumable)?.item;
	let effect = consumable.itemEffect ? KDItemEffects[consumable.itemEffect] : undefined;
	if (!inv || !effect) return false;

	if (consumable.needMouth && !KDPlayerCanEatConsumable(consumable)) {
		KinkyDungeonSendActionMessage(7, TextGet("KDInvalidTargetSelf_FullGagged"), KDBaseOrange, 2);
		return false;
	}

	if (KinkyDungeonStatsChoice.has("SavourTheTaste")) {
		KDDelayedActionPrune(["Action", "Consume"]);
		let maxtime = consumable.delay || 2;
		for (let i = 1; i <= maxtime; i++)
			KDAddDelayedAction({
				commit: i == maxtime ? "ConsumableEffect" : undefined,
				update: i < maxtime ? "ConsumableEffect" : undefined,
				data: {
					Name: name,
					Quantity: 1,
					id: player.id,
					tX: player.x,
					tY: player.y,
					noAggro: true,
					itemEffect: consumable.itemEffect,
				},
				time: i,
				tick: i - 1,
				maxtime: maxtime,
				tags: effect.delayedTags || ["Action", "Remove", "Restrain"],
			});
		KDDelayedActionStart();
		return true;
	}

	let result = effect.onUse(inv, 1, player, player, player.x, player.y);
	if (!result.success) return false;
	if (result.consumed > 0) {
		KDChangeConsumable("entity_" + player.id, "item", "eat", consumable, -result.consumed);
	}
	return true;
}

/** Whether the player's mouth allows eating this, allowing light gags up to the item's gagMax */
function KDPlayerCanEatConsumable(consumable: consumable): boolean {
	return KinkyDungeonCanEat()
		|| (consumable?.gagMax != undefined && KinkyDungeonGagTotal() <= consumable.gagMax);
}

function KDCanAttemptBakedGood(inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number
): boolean {
	// No target yet means we are about to pick one
	if (!target && !tx && !ty) return true;
	if (target?.player && KDConsumable(inv)?.needMouth) {
		if (!KDPlayerCanEatConsumable(KDConsumable(inv))) {
			KinkyDungeonSendActionMessage(7, TextGet("KDInvalidTargetSelf_FullGagged"),
				KDBaseOrange, 2);
			return false;
		}
	}
	return true;
}

function KDBakedGoodAttemptFail(componentfailure: string = ""): ItemAttemptResult {
	return {
		success: false,
		componentfailure: componentfailure,
		failureChance: 0,
		miscastChance: 0,
		miscast: false,
		time: 0,
		quantity: 0,
		delayed: false,
	};
}

function KDAttemptBakedGood(inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number
): ItemAttemptResult {
	let item = KDConsumable(inv);

	// Choosing a target happens in onUse
	if (!target && !tx && !ty && user?.player) {
		return {
			success: true,
			componentfailure: "",
			failureChance: 0,
			miscastChance: 0,
			miscast: false,
			time: 0,
			quantity: quantity,
			delayed: false,
		};
	}

	if (!target) target = KinkyDungeonEntityAt(tx, ty);

	if (target && !target.player) {
		if (item?.needMouth && !KDEnemyCanEat(target)) {
			KinkyDungeonSendActionMessage(7, TextGet("KDInvalidTarget_FullGagged"),
				KDBaseOrange, 2);
			return KDBakedGoodAttemptFail("Mouth");
		}
		if (KDNPCRefusesConsumable(target, item, user)) {
			KinkyDungeonSendActionMessage(7, TextGet("KDNPCRefusesConsumable")
				.replace("${Target}", KDEnemyName(target)),
				KDBaseOrange, 2);
			return KDBakedGoodAttemptFail();
		}
	} else if (target?.player && item?.needMouth && !KDPlayerCanEatConsumable(item)) {
		KinkyDungeonSendActionMessage(7, TextGet("KDInvalidTargetSelf_FullGagged"),
			KDBaseOrange, 2);
		return KDBakedGoodAttemptFail("Mouth");
	}

	if (!user?.player || KDStandardConsumableHandsCheck(inv, quantity)) {
		return {
			success: true,
			componentfailure: "",
			failureChance: 0,
			miscastChance: 0,
			miscast: false,
			time: item.delay != undefined ? item.delay : 2,
			quantity: quantity,
			delayed: !!item.delay || !!KinkyDungeonStatsChoice.has("SavourTheTaste"),
		};
	}
	return KDBakedGoodAttemptFail();
}
