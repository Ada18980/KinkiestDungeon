// Baked goods have the requirement that you not be fully gagged
let KDBakeryTypes: Record<string, BakedGoodEffect> = {
	Restore: {
		playerEffect: (inv, quantity, user, target, tx, ty) => {
			let consumable = KDConsumable(inv);
			KDConsumableEffects.restore(consumable, target, inv);
			if (consumable.sideEffects) {
				for (let effect of consumable.sideEffects) {
					if (KDConsumableEffects[effect]) KDConsumableEffects[effect](consumable, target, inv);
				}
			}
			if (KinkyDungeonConsumableVariants[inv.inventoryVariant || inv.name]) {
				if (!KDGameData.IdentifiedObj) KDGameData.IdentifiedObj = {};
				KDGameData.IdentifiedObj[inv.inventoryVariant || inv.name] = 2;
			}
			KinkyDungeonSendActionMessage(9, TextGet("KinkyDungeonInventoryItem" + consumable.name + "Use"), KDBaseMint, 1);
			if (consumable.sfx && KDSoundEnabled())
				AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/" + consumable.sfx + ".ogg");

			return {success: true, consumed: 1, time: consumable.delay ? 0 : 1, componentfailure: "", miscast: false,
				affected: [target],
			};
		},
		entityEffect: (inv, quantity, user, target, tx, ty) => {
			let consumable = KDConsumable(inv);
			let wp = consumable.wp_instant || 0;
			if (consumable.food && KDIsArtificial(target)) {
				KinkyDungeonSendActionMessage(7, TextGet("KDWontRestoreDollNPC"), KDBaseYellow, 2);
			} else if (wp) {
				target.hp = Math.min(target.Enemy.maxhp, target.hp + wp * 5);
			}
			if (user?.player && KDGetFoodOpinion(consumable)) KDAddOpinionPersistent(target.id, KDGetFoodOpinion(consumable));

			if (consumable.sideEffects) {
				for (let effect of consumable.sideEffects) {
					KinkyDungeonConsumableEffectNPC(consumable, target, effect, inv);
				}
			}

			KinkyDungeonSendTextMessage(10,
				TextGet("KDGiveFood")
					.replace("RSTR", KDGetItemName(inv))
					.replace("ENNME", KDEnemyName(target))
					.replace("AMNT1", "" + Math.round(10 * target.hp))
					.replace("AMNT2", "" + Math.round(10 * target.Enemy.maxhp)),
				KDBaseWhite, 1);
			if (consumable.sfx && KDSoundEnabled())
				AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/" + consumable.sfx + ".ogg");

			return {success: true, consumed: 1, time: consumable.delay ? 0 : 1, componentfailure: "", miscast: false,
				affected: [target],
			};
		},
		tileEffect: (inv, quantity, user, target, tx, ty) => {
			KinkyDungeonSendActionMessage(7, TextGet("KDBakedGoodNoTarget"), KDBaseOrange, 1);
			return {success: false, consumed: 0, time: 0, componentfailure: "", miscast: false, affected: []};
		},
	},
}

let KDBakedGoodActions: Record<string, ItemEffect> = {
	BakeryEat: {
		name: "BakeryEat", ...KDBasicBakeryFields,
		delayedTags: ["Action", "Remove", "Restrain"],
		components: [], range: 1.5,
		onUse: function (inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number): ItemEffectResult {
			return KDBakedGoodOnUse("BakeryEat", inv, quantity, user, target, tx, ty,
				(inv, quantity, user, target, tx, ty) => {
					return KDBakeryTypes[KDConsumable(inv).contains].playerEffect(inv, quantity, user, target, tx, ty);
				},
				(inv, quantity, user, target, tx, ty) => {
					return KDBakeryTypes[KDConsumable(inv).contains].entityEffect(inv, quantity, user, target, tx, ty);
				},
				(inv, quantity, user, target, tx, ty) => {
					return KDBakeryTypes[KDConsumable(inv).contains].tileEffect(inv, quantity, user, target, tx, ty);
				}
			)
		},
	}
}

for (let entry of Object.entries(KDBakedGoodActions)) {
	KDItemEffects[entry[0]] = entry[1];
}
