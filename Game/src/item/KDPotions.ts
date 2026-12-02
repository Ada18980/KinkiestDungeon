let KDBasicPotionFields = {
	onMiscast: function (result: ItemEffectResult, inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number): ItemEffectResult {
		return result;},// potions cant miscast
	onFailure: function (result: ItemEffectResult, inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number): ItemEffectResult {
		return result;},// no adverse effects from failure yet
	canAttempt: function (inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number): boolean {
		if (KDConsumable(inv)?.itemEffect && KDItemEffects[KDConsumable(inv)?.itemEffect]?.canAttempt) {
			return KDItemEffects[KDConsumable(inv)?.itemEffect]?.canAttempt(inv, quantity, user, target, tx, ty);
		}
		return KDCanAttemptPotion(inv, quantity, user, target, tx, ty);},
	onAttempt: function (inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number): ItemAttemptResult {
		return KDAttemptPotion(inv, quantity, user, target, tx, ty);}
}



interface PotionEffect {
	playerEffect: (inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number) => ItemEffectResult,
	entityEffect: (inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number) => ItemEffectResult,
	tileEffect: (inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number) => ItemEffectResult,
	canAttempt?: (inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number) => boolean,
}


function KDGetPotionRange(item: item, itemEffect: string) {
	// TODO
	return KDItemEffects[itemEffect].range;
}

function KDPotionOnUse(itemEffect: string, inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number,
	playerEffect: (inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number) => ItemEffectResult,
	entityEffect: (inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number) => ItemEffectResult,
	tileEffect: (inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number) => ItemEffectResult,
): ItemEffectResult {

	let item = KDConsumable(inv);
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


function KDCanAttemptPotion(inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number
): boolean {
	// No target yet means we are about to pick one
	if (!target && !tx && !ty) return true;
	if (target?.player) return KinkyDungeonCanDrink() || !!KDConsumable(inv).gagFloor || !!KDConsumable(inv).pour;
	return true;
}

function KDPotionAttemptFail(componentfailure: string = ""): ItemAttemptResult {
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

function KDAttemptPotion(inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number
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

	// Confirm before spilling potion
	if (user?.player && !target && (tx || ty)
		&& !KDConsumable(item).noConfirmDump
		&& !KinkyDungeonEntityAt(tx, ty)) {
		if (!KinkyDungeonFlags.get("confirmpotiondump")) {
			KinkyDungeonSetFlag("confirmpotiondump", 3);
			KinkyDungeonSendActionMessage(7, TextGet("KDConfirmPotionDump"), KDBaseOrange, 2);
			return {
				success: false,
				componentfailure: "",
				failureChance: 0,
				miscastChance: 0,
				miscast: false,
				time: 0,
				quantity: 0,
				delayed: false,
			};
		}
		KinkyDungeonSetFlag("confirmpotiondump", 8);
	}

	if (!target) target = KinkyDungeonEntityAt(tx, ty);

	if (target && !target.player) {
		if (!item?.pour && (item?.needMouth || !item?.gagFloor) && !KDEnemyCanDrink(target)) {
			KinkyDungeonSendActionMessage(7, TextGet("KDInvalidTarget_Gagged"),
				KDBaseOrange, 2);
			return KDPotionAttemptFail("Mouth");
		}
		if (KDNPCRefusesConsumable(target, item, user)) {
			KinkyDungeonSendActionMessage(7, TextGet("KDNPCRefusesConsumable")
				.replace("${Target}", KDEnemyName(target)),
				KDBaseOrange, 2);
			return KDPotionAttemptFail();
		}
	} else if (target?.player && !item?.pour && item?.needMouth && !KinkyDungeonCanDrink()) {
		KinkyDungeonSendActionMessage(7, TextGet("KDInvalidTargetSelf_Gagged"),
			KDBaseOrange, 2);
		return KDPotionAttemptFail("Mouth");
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
			delayed: !!item.delay || (!item.pour && !!KinkyDungeonStatsChoice.has("SavourTheTaste")),
		};
	}
	return {
		success: false,
		componentfailure: "",
		failureChance: 0,
		miscastChance: 0,
		miscast: false,
		time: 0,
		quantity: 0,
		delayed: false,
	};
}

