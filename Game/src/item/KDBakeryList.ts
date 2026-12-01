// Baked goods have the requirement that you not be fully gagged
let KDBakeryTypes: Record<string, BakedGoodEffect> = {
	
}

let KDBakedGoodActions: Record<string, ItemEffect> = {
	BakeryEat: {
		name: "BakeryEat", ...KDBasicBakeryFields,
		delayedTags: ["Action", "Remove", "Restrain"],
		components: [], range: 1.5,
		onUse: function (inv: item, quantity: number, user: entity, target: entity, tx: number, ty: number): ItemEffectResult {
			return KDPotionOnUse("PotionDrink", inv, quantity, user, target, tx, ty,
				(inv, quantity, user, target, tx, ty) => {
					// do based on potion type
					return KDPotionTypes[KDConsumable(inv).contains].playerEffect(inv, quantity, user, target, tx, ty);
				},
				(inv, quantity, user, target, tx, ty) => {
					// do based on potion type
					return KDPotionTypes[KDConsumable(inv).contains].entityEffect(inv, quantity, user, target, tx, ty);
				},
				(inv, quantity, user, target, tx, ty) => {
					// do based on potion type
					return KDPotionTypes[KDConsumable(inv).contains].tileEffect(inv, quantity, user, target, tx, ty);
				}
			)
		},
	}
}

for (let entry of Object.entries(KDBakedGoodActions)) {
	KDItemEffects[entry[0]] = entry[1];
}