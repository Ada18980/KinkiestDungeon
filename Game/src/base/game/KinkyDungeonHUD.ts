let KDUISmoothness = 6;

let KDInteracting = false;

let KDHUDGlobals = {
	PronounPicker_SpacingX: 170,
	PronounPicker_Fontsize: 18,
	PronounPicker_Size: 50,
	PronounPicker_ShowInCollectionByDefault: true,
	PronounPicker_CollectionOptions: {
		spacing: 110,
		fontsize: 14,
		size: 32,
		offX: 6,
		//vertical is currently BROKEN
		//vertical: 1,
		//spacingY: 70,
	},
};



let KinkyDungeonStruggleGroups: StruggleGroup[] = [];
let KinkyDungeonStruggleGroupsBase = [
	"ItemDevices",
	"ItemEars",
	"ItemHead",
	"ItemMouth",
	"ItemNeck",
	"ItemNeckRestraints",
	"ItemArms",
	"ItemHands",
	"ItemBreast",
	"ItemNipples",
	"ItemTorso",
	"ItemPelvis",
	"ItemVulvaPiercings",
	"ItemVulva",
	"ItemButt",
	"ItemLegs",
	"ItemFeet",
	"ItemBoots",
];
/**The names are messed up */
enum KDDrawStruggleEnum {
	ALMOSTALL = 1,
	MOST = 2,
	FULL = 0,
	STRUGGLE = 3,
	NONE = 4,

};
let KDDrawMaxStruggle = 4;
/**The names are messed up */
let KDDrawStruggleIcon = {
	[KDDrawStruggleEnum.ALMOSTALL]: "Most",
	[KDDrawStruggleEnum.MOST]: "AlmostAll",
	[KDDrawStruggleEnum.STRUGGLE]: "Struggle",
	[KDDrawStruggleEnum.NONE]: "True",
};
let KDStruggleDrawMode = KDDrawStruggleEnum.ALMOSTALL;
let KDPlayerSetPose = false;
let KDToggleXRay = 0;
let KDBulletTransparency = false;
let KD_XRayHidden = ["Wrapping", "Tape"];
let KinkyDungeonDrawStruggleHover = false;
let KinkyDungeonDrawState = "Game";
let KinkyDungeonDrawStatesModal = ["Heart", "Orb"];
let KinkyDungeonSpellValid = false;
let KinkyDungeonCamX = 0;
let KinkyDungeonCamY = 0;
let KinkyDungeonCamXLast = 0;
let KinkyDungeonCamYLast = 0;
let KinkyDungeonCamXVis = 0;
let KinkyDungeonCamYVis = 0;
let KinkyDungeonTargetX = 0;
let KinkyDungeonTargetY = 0;
let KinkyDungeonLastDraw = 0;
let KinkyDungeonLastDraw2 = 0;
let KinkyDungeonDrawDelta = 0;

let KD_HUD_RESTRAINTINFOFONTSIZE = 24;
let KD_HUD_RESTRAINTINFOLINESIZE = 34;

const KinkyDungeonLastChatTimeout = 10000;

let KinkyDungeonStatBarHeight = 50;
let KinkyDungeonToggleAutoPass = true;
let KinkyDungeonToggleAutoSprint = false;
let KinkyDungeonInspect = false;

let KinkyDungeonFastMove = true;
let KinkyDungeonFastMovePath = [];
let KinkyDungeonFastStruggle = false;
let KinkyDungeonFastStruggleType = "";
let KinkyDungeonFastStruggleGroup = "";


let KDMinBuffX = 0;
let KDMinBuffXTarget = 1000;
let KDToggleShowAllBuffs = false;

let KinkyDungeonSelectedBuff = "";
let KinkyDungeonSelectedBuffEntity = null;

let KDFocusControls = "";
let KDFocusControlButtons = {
	"AutoPass": {
		HelplessEnemies: false,
		HelplessAllies: true,
		Summons: true,
		Allies: true,
		Neutral: true,
		Shop: false,
		Special: false,
	},
	"AutoWait": {
		Slow: false,
		Normal: true,
		Fast: false,
		VeryFast: false,
	},
	"AutoPath": {
		SuppressBeforeCombat: true,
		StepDuringCombat: true,
	},
};
let KDFocusControlButtonsExclude = {
	AutoWaitSlow: ["AutoWaitNormal", "AutoWaitFast", "AutoWaitVeryFast"],
	AutoWaitFast: ["AutoWaitNormal", "AutoWaitSlow", "AutoWaitVeryFast"],
	AutoWaitVeryFast: ["AutoWaitNormal", "AutoWaitFast", "AutoWaitSlow"],
	AutoWaitNormal: ["AutoWaitSlow", "AutoWaitFast", "AutoWaitVeryFast"],
};

let KDFocusHoverEnter = 0;
let KDFocusHoverDelay = 500;
let KDFocusHoverLast = "";

let KDBuffSprites = {
	"Camo": true,
	"Drenched": true,
	"StoneSkin": true,
	"Conduction": true,
	"Ignite": true,
	"Burning": true,
	"Unsteady": true,
	"Unsteady2": true,
	"Chilled": true,
	"ChillWalk": true,
	"Slimed": true,
	"LightningRod": true,
	"PoisonDagger": true,
	"Cutting": true,
	"Slippery": true,
	"ScrollVerbal": true,
	"ScrollArms": true,
	"ScrollLegs": true,
	"Empower": true,
	"SlimeMimic": true,
	"d_SlimeMimic": true,
	"DisenchantSelf": true,
	"LeatherBurst": true,

	"TabletElements": true,
	"TabletConjure": true,
	"TabletIllusion": true,
	"TabletRope": true,
	"TabletWill": true,
	"TabletMetal": true,
	"TabletLatex": true,
	"TabletLeather": true,

	"AvatarFire": true,
	"AvatarWater": true,
	"AvatarEarth": true,
	"AvatarAir": true,

	"DistractionCast": true,
	"ManaBurst": true,

	"BoundByFate": true,
	"Taunted": true,
	"GreaterInvisibility": true,
	"Invisibility": true,

	"Haunted": true,
	"Cursed": true,
	"GhostDeal": true,
	"GhostDealPleasure": true,
	"DildoBatBuff": true,

	"Corrupted": true,
	"CursedDistract": true,
	"ForcedSubmission": true,
	"CursingCircle": true,

	//KinkyDungeonBuffShrineElements,"Arcane Power: Deals bonus damage when you hit an enemy."
	//KinkyDungeonBuffShrineConjure,"Arcane Protection: Reduces damage taken, and deals retaliation damage."
	//KinkyDungeonBuffShrineIllusion,"Arcane Cunning: You turn invisible briefly after attacking."

	//KinkyDungeonBuffSlimeForm,"Slime Form: You gain bonuses and can slip through bars!"
	//KinkyDungeonBuffShroud2,"Shroud: Visibility decreased, evasion increased."
	//KinkyDungeonBuffShadowBlade,"Darkblade: Increased damage."
	//KinkyDungeonBuffShield,"Runic Ward: Increased Spell Ward."
	//KinkyDungeonBuffInvisibility,"Invisibility: It is very difficult for enemies to see you."
	//KinkyDungeonBuffLesserInvisibility,"Lesser Invisibility: It is harder for enemies to see you."
	//KinkyDungeonBuffCutting,"FULL POWER: Cutting power increased!!!"
	//KinkyDungeonBuffSlippery,"Graceful: Struggling power increased."
	//KinkyDungeonBuffIronBlood,"Iron Blood: Reduced melee cost, increased mana costs."
	//KinkyDungeonBuffSleepy,"Sleepy: You are sluggish and have a hard time keeping your eyes open."
	//KinkyDungeonBuffEvasion,"Afterimage: Evasion greatly increased."

	//KinkyDungeonBuffStraitjacketBolt,"Locked Down: Struggling power is greatly reduced."
	//KinkyDungeonBuffLockdown,"Locked Down: Struggling power is greatly reduced."

	//KinkyDungeonBuffScrollVerbal,"Verbose: You can cast verbal spells while gagged."
	//KinkyDungeonBuffScrollArms,"Dextrous: You can cast arm spells while tied up."
	//KinkyDungeonBuffScrollLegs,"Spell Dance: You can cast leg spells while tied up."

	//KinkyDungeonBuffBondageBusterCharge,"Bondage Buster: Lazor is charging..."
	//KinkyDungeonBuffKatanaCharge,"Katana: Patience is key..."
	//KinkyDungeonBuffStormCharge,"Stormbreaker: You have the Power."
};

let KDStatsSkipLine = {
	"info": 1,
	"training": 1,
	"status": 1,
	"dmg": 1,
	"resist": 1,
};
let KDStatsSkipLineBefore = {
	"kinky": 1,
	"curse": 1,
	"perk": 1,
};

let KDStatsOrder = {
	"info": 10000,
	"status": 7000,
	"training": 4000,
	"resist": 2500,
	"dmg": 2000,
	"help": 1500, // Always good, so since they are buffs they should be high priority
	"buffs": 1000,
	"perk": -500,
	"kinky": -1000,
	"curse": -2000,
};

let KDUIColor = "#111111";
let KDUIAlpha = 0.5;
let KDUIAlphaHighlight = 0.7;



let KDModalArea_x = 600;
let KDModalArea_y = 700;
let KDModalArea_width = 800;
let KDModalArea_height = 100;
let KDModalArea = false;
let KDConfirmDeleteSave = false;
let KDConfirmUpload = false;


function KDDoSetTargetLoc() {
	if (KinkyDungeonIsPlayer() && MouseIn(canvasOffsetX, canvasOffsetY, KinkyDungeonCanvas.width, KinkyDungeonCanvas.height))
		KinkyDungeonSetTargetLocation(!KinkyDungeonTargetingSpell && KDToggles.Helper);
}

function KDHandleGame() {
	if (KinkyDungeonShowInventory && (!KinkyDungeonTargetingSpell || MouseIn(0, 0, 500, PIXIHeight))) {
		// Done, converted to input
		KinkyDungeonhandleQuickInv();
		return true;
	}
	if (KinkyDungeonMessageToggle && KinkyDungeonDrawState == "Game") {
		if (MouseIn(500, KDLogTopPad, 1250, KDLogHeight + 175)) {
			return true;
		}
	}

	KDDoSetTargetLoc();




	// Done, converted to input
	if (!KinkyDungeonTargetingSpell) {
		KinkyDungeonSpellPress = "";
		if (KinkyDungeonHandleSpell()) return true;
	} else {
		KinkyDungeonSpellPress = "";
	}

	if (KinkyDungeonIsPlayer() && KinkyDungeonTargetTile) {
		if (KDHandleModalArea()) return true;
	}
}



function KDGetDungeonName(coord: WorldCoord) {
	if (coord.room == undefined) {
		return TextGet("KDUnknown");
	}
	let mapData = KDGetMapData(coord);
	if (mapData) {

		let altType = KDGetAltType(coord.mapY, mapData.MapMod, mapData.RoomType);
		let dungeonName = altType?.Title ? altType.Title :
			(KinkyDungeonMapIndex[mapData.Checkpoint] || mapData.Checkpoint);
		return KDPersonalAlt[coord.room] ?
			KDGetLairName(coord.room)
			: TextGet("DungeonName" + dungeonName)
	}

	return TextGet("KDUnknown");
}

function KinkyDungeonDrawInterface(_showControls: boolean) {
	if (KDToggles.TurnCounter)
		DrawTextKD(TextGet("TurnCounter") + KinkyDungeonCurrentTick, 1995, 995, KDBaseWhite, "#333333", 12, "right");

	let dungeonName = KDGetDungeonName(KDGetCurrentLocation());
	DrawTextFitKD(
		TextGet("CurrentLevel").replace("FLOORNUMBER", "" + MiniGameKinkyDungeonLevel).replace("DUNGEONNAME",
			dungeonName)
		+ (KinkyDungeonNewGame ? TextGet("KDNGPlus").replace("XXX", "" + KinkyDungeonNewGame) : ""),
		1870, 15, 250, KDBaseWhite, "#333333", 18, "center");





	//if (!KDToggles.TransparentUI) {
	DrawRectKD(kdcanvas, kdpixisprites, "leftBarb", {
		Left: -2, Top: -2, Width: 502,
		Height: 1006,
		Color: KDUIColorHighlight, alpha: KDUIAlphaHighlight, zIndex: -1,
		LineWidth: 2,
		hidden: KDToggles.TransparentUI,
		blockControl: true,
	});
	if (!KDBGColor) {
		FillRectKD(kdcanvas, kdpixisprites, "leftBar", {
			Left: 0, Top: 0, Width: 500,
			Height: 1006,
			Color: KDUIColor, alpha: StandalonePatched ? KDUIAlpha : 0.01, zIndex: -2,
			hidden: KDToggles.TransparentUI,
			blockControl: true,
		});
	}
	//}

	KDDrawStruggleGroups();
	KDDrawStatusBars(1790, 340, 200);
	KinkyDungeonDrawActionBar(1780, 166);
	if (!KinkyDungeonTargetingSpell) {
		if (KDToggles.BuffSide) {
			if (!MouseIn(0, 0, 500, PIXIHeight))
				KDProcessBuffIcons(510, 82, true);
		} else
			KDProcessBuffIcons(830, 995 - 72 - 36 - 24);
	}
	


	if (KinkyDungeonTargetTile) {
		if (KDObjectDraw[KinkyDungeonTargetTile.Type]) {
			KDObjectDraw[KinkyDungeonTargetTile.Type]();
		}
	}
	KDDrawSpellChoices();
	KDDrawNavBar(-1);

	

}

function KDRenderTooltip(button: KDButtonParamData) {
	if (button.hoverData) {
		DrawTextFitKD(button.hoverData,
			button.Left, button.Top - 70, 300,
			KDBaseWhite, "#0c0c0c", undefined, "center");
		return;
	}
}
function KDRenderTooltipRed(button: KDButtonParamData) {
	if (button.hoverData) {
		DrawTextFitKD(button.hoverData,
			button.Left, button.Top - 70, 300,
			"#ffaeae", "#0c0c0c", undefined, "center");
		return;
	}
}
function KDRenderHotbarTooltip(button: KDButtonParamData) {
	if (button.hoverData) {
		if (!KDToggles.HotbarTooltips) return;
		let inv = KinkyDungeonInventoryGet(button.hoverData);
		if (inv) KinkyDungeonDrawInventorySelected(KDGetItemPreview(inv), false,
		true, 0, 0, 10);
	}
}
function KDRenderHotbarTooltipSpell(button: KDButtonParamData) {
	if (button.hoverData) {
		if (!KDToggles.HotbarTooltips) return;
		KDDrawSpellInfo(true, 0,0, button.hoverData,
			false, 10);
	}
}

function KDHotbarItemHover(item: string): HoverObject | undefined {
	if (!item) return undefined;
	return KDButtonTooltip(KDGetItemNameString(item), 
		undefined, "center");
}

function KDHotbarSpellHover(spell: spell): HoverObject | undefined {
	if (!spell) return undefined;
	return KDButtonTooltip(TextGet("KinkyDungeonSpell" + spell.name), 
		undefined, "center");
}

function KDDrawSpellChoices() {
	let i = 0;
	let HotbarStart = 995 - 70;
	let hotBarIndex = 0;
	let hotBarSpacing = 72;
	let hotBarX = 790 + hotBarSpacing;

	const max_choices = Math.max (KinkyDungeonSpellChoices.length, KinkyDungeonConsumableChoices.length, KinkyDungeonWeaponChoices.length, KinkyDungeonArmorChoices.length)
	if (max_choices > KinkyDungeonSpellChoiceCountPerPage) {
		DrawButtonKDEx("CycleSpellButton", () => {
			if (KDShowExtraTooltipMaxCycle == 0)
				KDCycleSpellPage(false, false);
			return KDShowExtraTooltipMaxCycle == 0;
		}, true, hotBarX + 713, HotbarStart, 72, 72, `${KDSpellPage + 1}`, KDBaseWhite,
		KinkyDungeonRootDirectory + "UI/Cycle.png", undefined, undefined, true, undefined, 28, undefined, {
			hotkey: KDHotkeyToText(KinkyDungeonKeySpellPage[0]),
			hotkeyPress: KinkyDungeonKeySpellPage[0],
			scaleImage: true,
			centered: true,
			centerText: true,
		}, KDButtonTooltip(TextGet("KDCycleHotbar"), undefined, "center"));
	}
	KDCullSpellChoices();

	let KDUpcastLevel = KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "SpellEmpower");


	if (KinkyDungeonSpellChoices.length > 0) {
		let hasUpcast = KDCanUpcast();
		if (!KDToggles.TransparentUI) {
			DrawRectKD(
				kdcanvas, kdpixisprites, "hotbarborder", {
					Left: hotBarX - 5 - hotBarSpacing, Top: HotbarStart - 5, Width: 72 * 12,
					Height: 82,
					Color: KDUIColorHighlight, alpha: KDUIAlphaHighlight, zIndex: -2,
					LineWidth: 2,
					hidden: KDToggles.TransparentUI,
					blockControl: true,
				}
			);
			FillRectKD(
				kdcanvas, kdpixisprites, "hotbarbg", {
					Left: hotBarX - 5 - hotBarSpacing, Top: HotbarStart - 5, Width: 72 * 12,
					Height: 82,
					Color: KDUIColor, alpha: KDUIAlpha, zIndex: -1,
					hidden: KDToggles.TransparentUI,
					blockControl: true,
				}
			);
		}

		hotBarIndex = -1;

		if (KinkyDungeonSpellChoices.some((num) => {return KinkyDungeonSpells[num] != undefined;})) {
			DrawButtonKDEx("empowerSpell",
				(_bdata) => {
					KDSendInput("upcast", {});
					return true;
				}, true,
				hotBarX + (hotBarIndex)*hotBarSpacing, HotbarStart, 72, 72, "", "",
				KinkyDungeonRootDirectory + "Spells/" + KDEmpowerSprite + (hasUpcast ? "" : "Fail") + ".png", undefined, false, true,
				undefined, undefined, undefined, {
					hotkey: KDHotkeyToText(KinkyDungeonKeyUpcast[0]),
					scaleImage: true,
				}, KDButtonTooltip(TextGet("KDSpellEmpower" + (hasUpcast ? "" : "Fail")), undefined, "center")
			);
			if (KDUpcastLevel > 0)
				DrawButtonKDEx("empowerSpellCancel",
					(_bdata) => {
						KDSendInput("upcastcancel", {});
						return true;
					}, true,
					hotBarX + (hotBarIndex)*hotBarSpacing - 82, HotbarStart - 82, 72, 72, "", "",
					KinkyDungeonRootDirectory + "Spells/" + KDEmpowerSprite + "Cancel" + ".png", undefined, false, true,
					undefined, undefined, undefined, {
						hotkey: KDHotkeyToText(KinkyDungeonKeyUpcast[1]),
						scaleImage: true,
					}, KDButtonTooltip(TextGet("KDSpellEmpowerCancel"), undefined, "center")
				);
		}
	}

	hotBarIndex = 0;

	let maxSmallIcons = KDToggles.BuffSide ? 7 : 3;
	for (i = 0; i < KinkyDungeonSpellChoiceCountPerPage; i++) {
		let index = i + KDSpellPage * KinkyDungeonSpellChoiceCountPerPage;
		/*let buttonWidth = 40;
		let buttonPad = 80;
		if (KinkyDungeonSpellChoices[i] >= 0)
			DrawButtonKDEx("changespell" + i, (bdata) => {
				KDGoToScreen("MagicSpells");
				KDSwapSpell = index;
				return true;
			}, true, 1650 + (90 - buttonWidth), 40 + i*KinkyDungeonSpellChoiceOffset, buttonWidth, buttonWidth, "", KDBaseWhite, KinkyDungeonRootDirectory + "ChangeSpell.png", undefined, undefined, true);*/
		//let tooltip = false;
		let buttonDim = {
			x: hotBarX + hotBarSpacing*i,
			y: HotbarStart,
			w: 72,
			h: 72,
			wsmall: 36,
			hsmall: 36,
		};


		if (KinkyDungeonSpells[KinkyDungeonSpellChoices[index]] && !KinkyDungeonSpells[KinkyDungeonSpellChoices[index]].passive) {
			let spell = KDGetUpcast(KinkyDungeonSpells[KinkyDungeonSpellChoices[index]].name, KDUpcastLevel) || KinkyDungeonSpells[KinkyDungeonSpellChoices[index]];//KinkyDungeonSpells[KinkyDungeonSpellChoices[index]];
			//let components = KinkyDungeonGetCompList(spell);
			//let comp = "";


			//if (spell.components && spell.components.length > 0) comp = components;
			// Render MP cost
			let data = {
				spell: spell,
				cost: Math.round(KinkyDungeonGetManaCost(
					spell,
					!spell.active && spell.passive,
					!spell.active && spell.type == "passive") * 10) + "mp",
				color: "#ccddFF",
			};
			if (data.cost == "0mp") {
				let c2 = Math.round(KinkyDungeonGetStaminaCost(spell) * 10) + "sp";
				if (c2 != "0sp") {
					data.cost = c2;
				}
			}
			if (data.cost == "0mp") {
				let c2 = Math.round(KinkyDungeonGetChargeCost(spell) * 10) + "c";
				if (c2 != "0c") {
					data.cost = c2;
				}
			}
			if (spell.customCost && KDCustomCost[spell.customCost]) {
				KDCustomCost[spell.customCost](data);
			}

			DrawTextFitKD(data.cost == "0mp" ? TextGet("KDFree") : data.cost, buttonDim.x + buttonDim.w/2, buttonDim.y+buttonDim.h-7, buttonDim.w,
				data.color, "#333333", 12, "center", 110);

			// Draw the main spell icon
			if (spell.type == "passive" && KinkyDungeonSpellChoicesToggle[index]) {
				FillRectKD(kdcanvas, kdpixisprites, "rectspella" + i, {
					Left: buttonDim.x-2,
					Top: buttonDim.y-2,
					Width: buttonDim.w+4,
					Height: buttonDim.h+4,
					Color: "#dbdbdb",
					zIndex: 70,
				});
				FillRectKD(kdcanvas, kdpixisprites, "rectspellb" + i, {
					Left: buttonDim.x,
					Top: buttonDim.y,
					Width: buttonDim.w,
					Height: buttonDim.h,
					Color: "#101010",
					zIndex: 70.1,
				});
			}


			DrawButtonKDEx("SpellCast" + index,
				() => {
					KinkyDungeonHandleSpell(index);
					return true;
				},
				true,
				buttonDim.x, buttonDim.y, buttonDim.w, buttonDim.h, "", "rgba(0, 0, 0, 0)",
				KinkyDungeonRootDirectory + "Spells/" + spell.name + ".png", "", false, true,
				undefined, undefined, undefined, {
					hotkey: KDHotkeyToText(KinkyDungeonKeySpell[i]),
					scaleImage: true,
					hoverData: spell,//TextGet("KinkyDungeonSpell" + spell.name),
					onHover: KDRenderHotbarTooltipSpell,
				}, KDHotbarSpellHover(spell));
			if (KinkyDungeoCheckComponentsPartial(spell, KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, true).length > 0) {
				let sp = KinkyDungeoCheckComponents(spell).failed.length > 0 ? "SpellFail" : "SpellFailPartial";
				KDDraw(kdcanvas, kdpixisprites, "spellFail" + "SpellCast" + i, KinkyDungeonRootDirectory + "Spells/" + sp + ".png",
					buttonDim.x, buttonDim.y, buttonDim.w, buttonDim.h, undefined, {
						zIndex: 72,
					});
			}
			if (KDHasUpcast(spell.name)) {
				KDDraw(kdcanvas, kdpixisprites, "spellCanUpcast" + i, KinkyDungeonRootDirectory + "Spells/" + "CanUpcast" + ".png",
					buttonDim.x, buttonDim.y, 72, 72, undefined, {
						zIndex: 71,
					});
			}
			
			// Render number
			//DrawTextFitKD((i+1) + "", buttonDim.x + 10, buttonDim.y + 13, 25, KDBaseWhite, KDTextGray0, 18, undefined, 101);


			//let cost = KinkyDungeonGetManaCost(spell) + TextGet("KinkyDungeonManaCost") + comp;
		} else if (KinkyDungeonConsumableChoices[index] || KinkyDungeonWeaponChoices[index] || KinkyDungeonArmorChoices[index]) {
			let item = KinkyDungeonConsumableChoices[index] || KinkyDungeonWeaponChoices[index] || KinkyDungeonArmorChoices[index];
			let arm = KinkyDungeonArmorChoices[index];
			let consumable = KinkyDungeonConsumableChoices[index];
			let wep = KinkyDungeonWeaponChoices[index];
			// Draw the main icon
			let name = item;
			if (arm && KinkyDungeonRestraintVariants[arm]) name = KinkyDungeonRestraintVariants[arm].template;
			if (consumable && KinkyDungeonConsumableVariants[consumable]) name = KinkyDungeonConsumableVariants[consumable].template;
			if (wep && KinkyDungeonWeaponVariants[wep]) name = KinkyDungeonWeaponVariants[wep].template;
			
			let enabled = !!arm || !!consumable || KinkyDungeonPlayerWeapon != item;
			//DrawButtonKD("UseItem" + index, true, buttonDim.x, buttonDim.y, buttonDim.w, buttonDim.h, "", "rgba(0, 0, 0, 0)",
			//KDGetItemPreview({name: item, type: consumable ? Consumable : (arm ? LooseRestraint : Weapon)}).preview, "", false, true);
			if (KDGetItemPreview({name: item, id: 0, type: consumable ? Consumable : (arm ? LooseRestraint : Weapon)})) {
				DrawButtonKDEx("UseItem" + index,
					() => {
						KinkyDungeonHandleSpell(index);
						return true;
					},
					enabled,
					buttonDim.x, buttonDim.y, buttonDim.w, buttonDim.h, "", "rgba(0, 0, 0, 0)",
					KDGetItemPreview({name: item, id: 0, type: consumable ? Consumable : (arm ? LooseRestraint : Weapon)}).preview, "", false, true,
					undefined, undefined, undefined, {
						hotkey: KDHotkeyToText(KinkyDungeonKeySpell[i]),
						scaleImage: true,
						hoverData: item,//TextGet((arm ? "Restraint" : "KinkyDungeonInventoryItem") + name),
						onHover: KDRenderHotbarTooltip,
					}, KDHotbarItemHover(item));
				// Render number
				//DrawTextFitKD((i+1) + "", buttonDim.x + 10, buttonDim.y + 13, 25, KDBaseWhite, KDTextGray0, 18, undefined, 101);
				if (consumable || arm) {
					let con = KinkyDungeonInventoryGetConsumable(consumable)
						|| KinkyDungeonInventoryGetLoose(arm);
					if (con) {
						DrawTextFitKD((con.quantity || 0) + 'x',
							buttonDim.x + buttonDim.w-1,
							buttonDim.y + buttonDim.h - 9,
							buttonDim.hsmall, KDBaseWhite, KDTextGray0, 18, "right");
					}
				}
				
			}
			if (!KinkyDungeonInventoryGet(item)) {
				let sp = "SpellFail";
				KDDraw(kdcanvas, kdpixisprites, "spellFail" + "SpellCast" + i, KinkyDungeonRootDirectory + "Spells/" + sp + ".png",
					buttonDim.x, buttonDim.y, buttonDim.w, buttonDim.h, undefined, {
						zIndex: 72,
					});
				//DrawImage(KinkyDungeonRootDirectory + "Spells/" + sp + ".png", buttonDim.x + 2, buttonDim.y + 2,);
			}
			if (!arm && !consumable && !enabled) {
				let sp = "";
					if (KinkyDungeonPlayerWeapon == item) {
						sp = KDAlreadyEquippedWeaponErrorIcon;
						
						
					}
					if (sp) {
						KDDraw(kdcanvas, kdpixisprites, "alreadyEquip" + i, 
							KinkyDungeonRootDirectory + "UI/" + sp + ".png",
						buttonDim.x, buttonDim.y, buttonDim.wsmall, buttonDim.hsmall, undefined, {
							zIndex: 70,
						});
					}
					
				}

		}
		let icon = 0;
		// Draw icons for the other pages, if applicable
		for (let page = 1; page < maxSmallIcons && page <= Math.floor((max_choices - 1) / KinkyDungeonSpellChoiceCountPerPage); page += 1) {
			let pg = KDSpellPage + page;
			if (pg > Math.floor((max_choices) / KinkyDungeonSpellChoiceCountPerPage)) pg -= Math.floor((max_choices) / KinkyDungeonSpellChoiceCountPerPage);

			// Now we have our page...
			let indexPaged = (i + pg * KinkyDungeonSpellChoiceCountPerPage) % (max_choices);
			let spellPaged = KinkyDungeonSpells[KinkyDungeonSpellChoices[indexPaged]];
			let item = KinkyDungeonConsumableChoices[indexPaged] || KinkyDungeonWeaponChoices[indexPaged] || KinkyDungeonArmorChoices[indexPaged];
			let arm = KinkyDungeonArmorChoices[indexPaged];
			let consumable = KinkyDungeonConsumableChoices[indexPaged];
			//let weapon = KinkyDungeonWeaponChoices[index];
			let buttonDimSmall = {
				x: buttonDim.x-1 + (buttonDim.wsmall) * ((page - 1) % 2),
				y: buttonDim.y-1 - (buttonDim.hsmall) * (1 + Math.floor((page - 1)/2)),
			};
			if (spellPaged) {
				if (spellPaged.type == "passive" && KinkyDungeonSpellChoicesToggle[indexPaged]) {
					FillRectKD(kdcanvas, kdpixisprites, page + "pgspell" + i, {
						Left: buttonDimSmall.x - 1,
						Top: buttonDimSmall.y - 1,
						Width: buttonDim.wsmall+2,
						Height: buttonDim.hsmall+2,
						Color: "#dbdbdb",
						zIndex: 70,
					});
					FillRectKD(kdcanvas, kdpixisprites, page + "pgspell2" + i, {
						Left: buttonDimSmall.x,
						Top: buttonDimSmall.y,
						Width: buttonDim.wsmall,
						Height: buttonDim.hsmall,
						Color: "#101010",
						zIndex: 70.1,
					});
				}
				icon += 1;
				DrawButtonKDEx("SpellCast" + indexPaged,
					() => {
						KinkyDungeonHandleSpell(indexPaged);
						return true;
					},
					true, buttonDimSmall.x, buttonDimSmall.y, buttonDim.wsmall, buttonDim.hsmall, "",
					"rgba(0, 0, 0, 0)", KinkyDungeonRootDirectory + "Spells/" + spellPaged.name + ".png", "", false, true,
					undefined, undefined, undefined, {
						scaleImage: true,
						hoverData: spellPaged,//TextGet("KinkyDungeonSpell" + spellPaged.name),
						onHover: KDRenderHotbarTooltipSpell,
					}, KDHotbarSpellHover(spellPaged));
				//DrawImageEx(KinkyDungeonRootDirectory + "Spells/" + spellPaged.name + ".png", buttonDim.x - buttonDim.wsmall * page, buttonDim.y, {
				//Width: buttonDim.wsmall,
				//Height: buttonDim.hsmall,
				//});
				if ((KinkyDungeoCheckComponents(spellPaged).failed.length > 0 || (spellPaged.components.includes("Verbal") && !KinkyDungeonStatsChoice.get("Incantation") && KinkyDungeonGagTotal() > 0 && !spellPaged.noMiscast))) {
					let sp = "SpellFail";
					if (spellPaged.components.includes("Verbal") && !KinkyDungeonStatsChoice.get("Incantation") && KinkyDungeonGagTotal() < 1) {
						sp = "SpellFailPartial";
					}
					KDDraw(kdcanvas, kdpixisprites, "spellFail" + icon + "," + page + "," + indexPaged, KinkyDungeonRootDirectory + "Spells/" + sp + ".png",
						buttonDimSmall.x, buttonDimSmall.y, buttonDim.wsmall, buttonDim.hsmall, undefined, {
							zIndex: 72,
						});

					//DrawImageEx(KinkyDungeonRootDirectory + "Spells/" + sp + ".png", buttonDim.x + 2 - buttonDim.wsmall * page, buttonDim.y + 2, {
					//Width: buttonDim.wsmall,
					//Height: buttonDim.hsmall,
					//});
				}
			} else if (item) {

				icon += 1;
				let itemName = item;
				if (arm && KinkyDungeonRestraintVariants[arm]) itemName = KinkyDungeonRestraintVariants[arm].template;
				if (consumable && KinkyDungeonConsumableVariants[consumable]) itemName = KinkyDungeonConsumableVariants[consumable].template;
				let wep = KinkyDungeonWeaponChoices[indexPaged];
				if (wep && KinkyDungeonWeaponVariants[wep]) itemName = KinkyDungeonWeaponVariants[wep].template;
				let prev = KDGetItemPreview({name: item, id: 0, type: consumable ? Consumable : (arm ? LooseRestraint : Weapon)});
				let enabled = !!arm || !!consumable || KinkyDungeonPlayerWeapon != item;
				
				if (prev) {
					DrawButtonKDEx("UseItem" + indexPaged,
						() => {
							KinkyDungeonHandleSpell(indexPaged);
							return true;
						},
						enabled, buttonDimSmall.x, buttonDimSmall.y, buttonDim.wsmall, buttonDim.hsmall, "",
						"rgba(0, 0, 0, 0)", [prev.preview, prev.preview2], "", false, true,
						undefined, undefined, undefined, {
							zIndex: 71,
							scaleImage: true,
							hoverData: item,//TextGet((arm ? "Restraint" : "KinkyDungeonInventoryItem") + itemName),
							onHover: KDRenderHotbarTooltip,
						}, KDHotbarItemHover(item));
				}


				if (consumable) {
					let con = KinkyDungeonInventoryGetConsumable(consumable);
					//if (con) {
					DrawTextFitKD((con?.quantity || 0) + "x", buttonDimSmall.x + buttonDim.hsmall - 1, buttonDimSmall.y + buttonDim.hsmall - 6, 50,
						KDBaseWhite, KDTextGray0, 12, "right");
					//}
				}

				if (!KinkyDungeonInventoryGet(item)) {
					let sp = "SpellFail";
					KDDraw(kdcanvas, kdpixisprites, "spellFail" + icon + "," + page + "," + indexPaged, KinkyDungeonRootDirectory + "Spells/" + sp + ".png",
						buttonDimSmall.x, buttonDimSmall.y, buttonDim.wsmall, buttonDim.hsmall, undefined, {
							zIndex: 72,
						});
				}
				if (!arm && !consumable && !enabled) {
					let sp = "";
					if (KinkyDungeonPlayerWeapon == item) {
						sp = KDAlreadyEquippedWeaponErrorIcon;
					}
					if (sp)
						KDDraw(kdcanvas, kdpixisprites, "alreadyEquip" + icon + "," + page + "," + indexPaged, 
								KinkyDungeonRootDirectory + "UI/" + sp + ".png",
							buttonDimSmall.x, buttonDimSmall.y, buttonDim.wsmall/2, buttonDim.hsmall/2, undefined, {
								zIndex: 70,
							});
					
				}
				
			}
		}
	}
}

function KDCycleSpellPage(reverse: boolean = false, noWrap: boolean = false, force: boolean = false) {
	const max_choices = Math.max (KinkyDungeonSpellChoices.length, KinkyDungeonConsumableChoices.length, KinkyDungeonWeaponChoices.length, KinkyDungeonArmorChoices.length)

	if (reverse) {
		KDSpellPage -= 1;
	} else KDSpellPage += 1;

	if (KDSpellPage < 0) {
		if (!noWrap)
			KDSpellPage = Math.floor((Math.max(0, (force ? KinkyDungeonSpellChoiceCount : max_choices) - 1))/KinkyDungeonSpellChoiceCountPerPage);
		else KDSpellPage = 0;
	}
	if (KDSpellPage * KinkyDungeonSpellChoiceCountPerPage >= (force ? KinkyDungeonSpellChoiceCount : max_choices)) {
		if (!noWrap)
			KDSpellPage = 0;
		else {
			KDSpellPage = Math.floor((Math.max(0, (force ? KinkyDungeonSpellChoiceCount : max_choices) - 1))/KinkyDungeonSpellChoiceCountPerPage);
		}
	}
}
function KinkyDungeonCanSleep() {
	if (KDGameData.CurrentVibration) return false;
	else return true;
}

function KDLinspace(min: number, max: number, steps: number): number[] {
	if (steps == 0 || Number.isNaN(steps)) return [];
	let spaces: number[] = [];
	for (let i = 0; i < steps; i+= 1) {
		spaces.push(min + i * (max - min) / steps);
	}
	return spaces;
}

function KDSteps(max: number, step: number, maxStep: number = 20): number[] {
	if (step == 0 || Number.isNaN(step)) return [];
	let spaces: number[] = [];
	for (let i = 0; i < Math.ceil(Math.abs(max / step)) && i < maxStep; i+= 1) {
		spaces.push(step > 0 ? step * i : max + step * i);
	}
	return spaces;
}

/**
 * @param x
 * @param y
 * @param width
 */
function KDDrawStatusBars(x: number, y: number, width: number = 125) {
	// Draw labels
	let buttonWidth = 48;
	let heightPerBar = 24;
	let offBarHeight = 7;
	let suff = (!KinkyDungeonCanDrink()) ? "Unavailable" : "";
	if (suff == "Unavailable") {
		let allowPotions = KinkyDungeonPotionCollar();
		if (allowPotions)
			suff = "";
	}
	let distRate = KDGetDistractionRate(0);
	let attackCost = Math.min(-0.5, KDAttackCost().attackCost);


	let barWidthOffset2ndSet = 0;
	let barHeightOffset2ndSet = 2.5;
	let barAmountScale = 0;
	let barBaseScale = 1.0;
	let flip = KDToggles.FlipStatusBars ? -1 : 1;

	// Draw Stamina
	KinkyDungeonBar(x - 5, y + 5 - 2.5*heightPerBar, flip * width * (barBaseScale + barAmountScale*KinkyDungeonStatStaminaMax/KDMaxStatStart), heightPerBar, 100*KinkyDungeonStatStamina/KinkyDungeonStatStaminaMax,
		"#4fd658", "#222222", KDGameData.LastSP/KinkyDungeonStatStaminaMax * 100,
		KDGameData.LastSP > KinkyDungeonStatStamina ? "#e64539" : "#ffee83",
		KDSteps(KinkyDungeonStatStamina/KinkyDungeonStatStaminaMax, attackCost/KinkyDungeonStatStaminaMax), "#283540", "#4fd658");
	DrawTextFitKD(
		TextGet("StatStamina").replace("MAX", KinkyDungeonStatStaminaMax*10 + "")
			.replace("CURRENT", Math.floor(KinkyDungeonStatStamina*10) + ""),
		x, y - 5 - 1.5*heightPerBar, 200, KDBaseWhite, KDBaseBlack, 16, "left", undefined, undefined, 4);

	DrawButtonKDEx("usePotionStamina", (_b) => {
		//if (KinkyDungeonCanTalk(true) || KinkyDungeonPotionCollar())
			// Done, converted to input
		KDSendInput("consumable", {item: "PotionStamina", quantity: 1});
		//else KinkyDungeonSendActionMessage(7, TextGet("KinkyDungeonPotionGagged"), "orange", 1);
		return true;
	}, KinkyDungeonConsumableCount("PotionStamina") && KinkyDungeonStatStamina < KinkyDungeonStatStaminaMax,
	x - buttonWidth/1.85 , y - 5 - 2.5*heightPerBar + 10, buttonWidth, 26, "", (KinkyDungeonStatStamina < KinkyDungeonStatStaminaMax && KinkyDungeonConsumableCount("PotionStamina")) ? "#AAFFAA" : "#333333",
	KinkyDungeonRootDirectory + "UI/UsePotion" + ((suff == "Unavailable") ? "" : "Stamina") + suff + ".png", "", false, true);
	DrawTextFitKD(KinkyDungeonConsumableCount("PotionStamina") + 'x',
		x - buttonWidth, y - 5 - 2*heightPerBar + heightPerBar/2, buttonWidth, KDBaseWhite, "#333333", 14, "left");


	// Draw mana
	KinkyDungeonBar(x - 5, y - 1*heightPerBar, flip * width * (barBaseScale + barAmountScale*KinkyDungeonStatManaMax/KDMaxStatStart), heightPerBar, 100*KinkyDungeonStatMana/KinkyDungeonStatManaMax,
		"#4fa4b8", "#222222", KDGameData.LastMP/KinkyDungeonStatManaMax * 100,
		KDGameData.LastMP > KinkyDungeonStatMana ? "#2d5782" : "#92e8c0",
		KDLinspace(0, 1, Math.ceil(KinkyDungeonStatManaMax/5)), "#4c6885", "#4fa4b8");
	KinkyDungeonBar(x - 5, y - offBarHeight, flip * width * (barBaseScale + barAmountScale*KinkyDungeonStatManaMax/KDMaxStatStart), offBarHeight, 100*KinkyDungeonStatManaPool/KinkyDungeonStatManaPoolMax,
		"#efefff", "none", undefined, undefined, undefined, undefined, undefined, 56);
	DrawTextFitKD(
		TextGet("StatMana").replace("MAX", KinkyDungeonStatManaMax*10 + "")
			.replace("CURRENT", Math.floor(KinkyDungeonStatMana*10) + ""),
		x, y - 0.5*heightPerBar, 200, KDBaseWhite, KDBaseBlack, 16, "left", undefined, undefined, 4);
	DrawButtonKDEx("usePotionMana", (_b) => {
		//if (KinkyDungeonCanTalk(true) || KinkyDungeonPotionCollar())
			// Done, converted to input
		KDSendInput("consumable", {item: "PotionMana", quantity: 1});
		//else KinkyDungeonSendActionMessage(7, TextGet("KinkyDungeonPotionGagged"), "orange", 1);
		return true;
	}, KinkyDungeonConsumableCount("PotionMana") && (KinkyDungeonStatMana < KinkyDungeonStatManaMax || KinkyDungeonStatManaPool < KinkyDungeonStatManaPoolMax),
	x - buttonWidth/1.85, y - 1.5*heightPerBar + 10, buttonWidth, 26, "", (KinkyDungeonStatMana < KinkyDungeonStatManaMax && KinkyDungeonConsumableCount("PotionMana")) ? "#AAAAFF" : "#333333",
	KinkyDungeonRootDirectory + "UI/UsePotion" + ((suff == "Unavailable") ? "" : "Mana") + suff + ".png", "", false, true);

	DrawTextFitKD(KinkyDungeonConsumableCount("PotionMana") + 'x',
		x - buttonWidth, y - 1*heightPerBar + heightPerBar/2, buttonWidth, KDBaseWhite, "#333333", 14, "left");



	// Draw distraction
	KinkyDungeonBar(x - 5 + width * barWidthOffset2ndSet, y - 0.75*heightPerBar + heightPerBar * barHeightOffset2ndSet, flip * width * (barBaseScale + barAmountScale*KinkyDungeonStatDistractionMax/KDMaxStatStart), heightPerBar/2,
		100*KinkyDungeonStatDistraction/KinkyDungeonStatDistractionMax, KDBaseRed,
		"#692464", KDGameData.LastAP/KinkyDungeonStatDistractionMax * 100,
		KDGameData.LastAP > KinkyDungeonStatDistraction ? "#aaaaaa" : "#ffa1b4",
		distRate < 0 ? KDSteps(KinkyDungeonStatDistraction/KinkyDungeonStatDistractionMax, KDGetDistractionRate(0)/KinkyDungeonStatDistractionMax, 3) : undefined, distRate < 0 ? "#692464" : undefined, distRate < 0 ? "#692464" : undefined);
	if (KinkyDungeonStatDistractionLower/KinkyDungeonStatDistractionMax >= 0.05) {
		KDDraw(kdcanvas, kdpixisprites, "dist_lower", KinkyDungeonRootDirectory + "UI/Heart.png",
			x - heightPerBar*0.32 + (flip < 0 ? width * (1 - KinkyDungeonStatDistractionLower/KinkyDungeonStatDistractionMax) : width * KinkyDungeonStatDistractionLower/KinkyDungeonStatDistractionMax),
			y + heightPerBar * barHeightOffset2ndSet - heightPerBar*0.28,
			undefined, undefined, undefined, {
				zIndex: 57,
			});
		KinkyDungeonBar(x - 5 + width * barWidthOffset2ndSet, y - 0.18*heightPerBar + heightPerBar * barHeightOffset2ndSet, flip * width * (barBaseScale + barAmountScale*KinkyDungeonStatDistractionMax/KDMaxStatStart),
			offBarHeight, 100*KinkyDungeonStatDistractionLower/KinkyDungeonStatDistractionMax,
			KDBaseRed, "none", undefined, undefined, undefined, undefined, undefined, 56);

	}
	let showRaw = MouseIn(
		x - 5 + width * barWidthOffset2ndSet,
		y - 5 - 1*heightPerBar + heightPerBar * barHeightOffset2ndSet,
		flip * width * (barBaseScale + barAmountScale*KinkyDungeonStatDistractionMax/KDMaxStatStart),
		heightPerBar
	);
	if (KDToggles.RawDP) {
		showRaw = !showRaw;
	}
	DrawTextFitKD(
		!showRaw ? TextGet("StatDistraction")
			.replace("PERCENT", "" + Math.round(KinkyDungeonStatDistraction/KinkyDungeonStatDistractionMax * 100))
			: TextGet("StatDistractionHover")
			.replace("MAX", KinkyDungeonStatDistractionMax*10 + "")
			.replace("CURRENT", Math.floor(KinkyDungeonStatDistraction*10) + "")
			.replace("PERCENT", "" + Math.round(KinkyDungeonStatDistractionLower/KinkyDungeonStatDistractionMax * 100))

			,
		x  + width * barWidthOffset2ndSet, y + heightPerBar * barHeightOffset2ndSet - 1 - 0.5*heightPerBar, 200, KDBaseWhite, KDBaseBlack, 16, "left", undefined, undefined, 4);

	DrawButtonKDEx("usePotionFrigid", (_b) => {
		//if (KinkyDungeonCanTalk(true) || KinkyDungeonPotionCollar())
			// Done, converted to input
		KDSendInput("consumable", {item: "PotionFrigid", quantity: 1});
		//else KinkyDungeonSendActionMessage(7, TextGet("KinkyDungeonPotionGagged"), "orange", 1);
		return true;
	}, KinkyDungeonConsumableCount("PotionFrigid") && KinkyDungeonStatDistraction > 0,
	x - buttonWidth/1.85 + width * barWidthOffset2ndSet, y + heightPerBar * barHeightOffset2ndSet - 1.5*heightPerBar + 10, buttonWidth, 26, "", (KinkyDungeonStatDistraction > 0 && KinkyDungeonConsumableCount("PotionFrigid")) ? "#333333" : "Pink",
	KinkyDungeonRootDirectory + "UI/UsePotion" + ((suff == "Unavailable") ? "" : "Frigid") + suff + ".png", "", false, true);

	DrawTextFitKD(KinkyDungeonConsumableCount("PotionFrigid") + 'x',
		x - buttonWidth + width * barWidthOffset2ndSet, y + heightPerBar * barHeightOffset2ndSet - 1*heightPerBar + heightPerBar/2, buttonWidth, KDBaseWhite, "#333333", 14, "left");



	// Draw will
	KinkyDungeonBar(x - 5 + width * barWidthOffset2ndSet, y - 5 - 2*heightPerBar + heightPerBar * barHeightOffset2ndSet, flip * width * (barBaseScale + barAmountScale*KinkyDungeonStatDistractionMax/KDMaxStatStart), heightPerBar,
		100*KinkyDungeonStatWill/KinkyDungeonStatWillMax, "#ff4444", "#222222",
		KDGameData.LastWP/KinkyDungeonStatWillMax * 100,
		KDGameData.LastAP > KinkyDungeonStatWill ? "#aa0000" : "#ffee83",
		KDLinspace(0, 1, 4), "#222222", "#ff4444");
	DrawTextFitKD(
		TextGet("StatWill")
			.replace("MAX", KinkyDungeonStatWillMax*10 + "").replace("CURRENT", Math.floor(KinkyDungeonStatWill*10) + ""),
		x + width * barWidthOffset2ndSet, y - 5 + heightPerBar * barHeightOffset2ndSet - 1.5*heightPerBar, 200, KDBaseWhite, KDBaseBlack, 16, "left", undefined, undefined, 4);
	
	let DamageWP = KinkyDungeonFlags.get("healEnabled") ? KDEntityBuffedStat(KDPlayer(), "DamageWP", true) : 0;
	if (DamageWP) {
		KDDraw(kdcanvas, kdpixisprites, "DamageWP+", KinkyDungeonRootDirectory + "UI/HealWill.png",
			x - heightPerBar*0.52 + (flip < 0
				? width * (1 - (KinkyDungeonStatWill + DamageWP)/KinkyDungeonStatWillMax)
				: width * (KinkyDungeonStatWill + DamageWP)/KinkyDungeonStatWillMax),
			y + heightPerBar * barHeightOffset2ndSet - heightPerBar*2,
			undefined, undefined, undefined, {
				zIndex: 57,
			});
	}
	let rallywill = KDEntityBuffedStat(KDPlayer(), "RallyWill", true);
	if (rallywill) {
		KDDraw(kdcanvas, kdpixisprites, "rallywill+", KinkyDungeonRootDirectory + "UI/RallyWill.png",
			x - heightPerBar*0.52 + (flip < 0
				? width * (1 - (KinkyDungeonStatWill + rallywill + DamageWP)/KinkyDungeonStatWillMax)
				: width * (KinkyDungeonStatWill + rallywill + DamageWP)/KinkyDungeonStatWillMax),
			y + heightPerBar * barHeightOffset2ndSet - heightPerBar*2,
			undefined, undefined, undefined, {
				zIndex: 57,
			});
	}

	DrawButtonKDEx("usePotionWill", (_b) => {
		//if (KinkyDungeonCanTalk(true) || KinkyDungeonPotionCollar())
			// Done, converted to input
		KDSendInput("consumable", {item: "PotionWill", quantity: 1});
		//else KinkyDungeonSendActionMessage(7, TextGet("KinkyDungeonPotionGagged"), "orange", 1);
		return true;
	}, KinkyDungeonConsumableCount("PotionWill") && KinkyDungeonStatWill < KinkyDungeonStatWillMax,
	x - buttonWidth/1.85 + width * barWidthOffset2ndSet, y + heightPerBar * barHeightOffset2ndSet - 5 - 2.5*heightPerBar + 10, buttonWidth, 26, "", (KinkyDungeonStatWill < KinkyDungeonStatWillMax && KinkyDungeonConsumableCount("PotionWill")) ? "#ff4444" : "#333333",
	KinkyDungeonRootDirectory + "UI/UsePotion" + ((suff == "Unavailable") ? "" : "Will") + suff + ".png", "", false, true);

	DrawTextFitKD(KinkyDungeonConsumableCount("PotionWill") + 'x',
		x - buttonWidth + width * barWidthOffset2ndSet, y + heightPerBar * barHeightOffset2ndSet - 5 - 2*heightPerBar +  heightPerBar/2, buttonWidth, KDBaseWhite, "#333333", 14, "left");

	// Resources, below the distraction bar
	KDDrawStatusResources(x - buttonWidth / 1.4 - 5, y + heightPerBar * barHeightOffset2ndSet - 2, 
		width);
}

function KDDrawStatusResources(x: number, y: number, width: number) {
	let size = 36;
	let resources: {id: string, count: number, name: string, scale: number, click?: () => void}[] = [
		{id: "Gold", count: KinkyDungeonGold, name: "KinkyDungeonInventoryItemGold", scale: 1.6},
		{id: "Pick", count: KinkyDungeonConsumableCount("Pick"), name: "KinkyDungeonInventoryItemLockpick", scale: 1},
		{id: "RedKey", count: KinkyDungeonConsumableCount("RedKey"), name: "KinkyDungeonInventoryItemRedKey", scale: 1},
	];
	if (KinkyDungeonConsumableCount("BlueKey") > 0)
		resources.push({id: "BlueKey", count: KinkyDungeonConsumableCount("BlueKey"),
		name: "KinkyDungeonInventoryItemMagicKey", scale: 1});

	if (KinkyDungeonConsumableCount("MistressKey") > 0)
		resources.push({id: "MistressKey", count: KinkyDungeonConsumableCount("MistressKey"),
		name: "KinkyDungeonInventoryItemMistressKey", scale: 1});
	if (KinkyDungeonConsumableCount("DivineTear") > 0)
		resources.push({id: "DivineTear", count: KinkyDungeonConsumableCount("DivineTear"),
		name: "KinkyDungeonInventoryItemDivineTear", scale: 1, click: () => {
			KDSendInput("consumable", {item: "DivineTear", quantity: 1});
		}});

	let spacing = Math.min(50, (width) / (resources.length-1));
	
	for (let i = 0; i < resources.length; i++) {
		let r = resources[i];
		let xx = x + i * spacing;
		let imgSize = size * r.scale;
		KDDraw(kdcanvas, kdpixisprites, "statusbarres_" + r.id, KinkyDungeonRootDirectory +
			`Items/${r.id}.png`,
			xx + size/2 - imgSize/2, y + size/2 - imgSize/2, imgSize, imgSize, undefined, {
				zIndex: 90
			});
		DrawTextFitKD("" + r.count, xx + size/2, y + size - 6, spacing - 2, KDBaseWhite, "#333333", 14, undefined, 90);
		DrawButtonKDEx("statusres_" + r.id, (_bdata) => {
			if (r.click) r.click();
			return true;
		}, true, xx + size/2 - spacing/2, y, spacing, size, "", KDButtonColor, undefined, undefined, false, true,
		KDBaseBlack, undefined, undefined, 
		{zIndex: 89, invisible: !r.click}, KDButtonTooltip(
			TextGet(r.name) + ": " + r.count, undefined, "right"));
	}




}

function KDDrawWeaponSwap(x: number, y: number): boolean {
	let heightPerBar = 24;
	let buttonWidth = 48;
	let chargeX = 1775;

	//let stats = KDGetStatsWeaponCast();

	// Draw ancient
	if (KDGameData.AncientEnergyLevel > 0 || KinkyDungeonInventoryGet("AncientPowerSource")) {
		KinkyDungeonBar(chargeX + 5, 830 + 0.25*heightPerBar - 72, 200, heightPerBar*0.5, 100*KDGameData.AncientEnergyLevel, "#ffee83", "#3b2027", 100*KDGameData.OrigEnergyLevel, KDBaseWhite);

		DrawTextFitKD(TextGet("StatAncient").replace("PERCENT", Math.round(KDGameData.AncientEnergyLevel*1000) + ""),
			chargeX + 100, 830 - 72, 200 , (KDGameData.AncientEnergyLevel > 0.01) ? KDBaseWhite : "pink", "#333333", 16, "center");
		
		if (CommonTime() < KinkyDungeonCrystalWarningTime + KinkyDungeonCrystalWarningDuration) {
			DrawBoxKD(chargeX, 830 - 128, 340, 120, KDBaseWhite, false, 0.1 + 0.05 * Math.sin(CommonTime()/200), 100);
																				
		}
		DrawButtonKDEx("potionAncient",
			(_bdata) => {
				KDSendInput("consumable", {item: "AncientPowerSource", quantity: 1});
				return true;
			}, KDGameData.AncientEnergyLevel < 1.0 && KinkyDungeonConsumableCount("AncientPowerSource") != 0,
			chargeX-buttonWidth, 830 - 0.5*heightPerBar + 10 - 72, buttonWidth, 26, "",
			(KDGameData.AncientEnergyLevel < 1.0 && KinkyDungeonConsumableCount("AncientPowerSource")) ? "#ffee83" : "#333333",
			KinkyDungeonRootDirectory + "UI/UsePotionAncient.png", "", false, true);

		DrawTextFitKD("x" + KinkyDungeonConsumableCount("AncientPowerSource"), chargeX, 830 + heightPerBar/2 - 72, buttonWidth, KDBaseWhite, "#333333", 18, "right");
	}


	let width = 144;
	/*let XX = x - 48;
	let YY = y;
	let spriteSize = 48;
	let tooltip = false;

	for (let s of Object.entries(stats)) {
		let stat = s[1];
		if (stat.count)
			DrawTextFitKD(stat.count, XX + spriteSize/2, YY + spriteSize/2 - 10, spriteSize, stat.countcolor || KDBaseWhite, KDBaseBlack,
				16, undefined, 114, 0.8, 5);

		if (!tooltip && MouseIn(XX, YY - Math.ceil(spriteSize/2), spriteSize, spriteSize)) {
			DrawTextFitKD(stat.text, x - 400, y - 48, 600, stat.color, KDBaseBlack, 22, "left", 160, 1.0, 8);
			tooltip = true;
			if (stat.click) {
				DrawButtonKDEx("statHighlight" + stat[0], (bdata) => {
					KDSendInput("buffclick", {
						click: stat.click,
						buff: stat.buffid,
					});
					return true;
				}, true,
				XX, YY - Math.ceil(spriteSize/2), spriteSize, spriteSize, undefined, KDBaseWhite,
				undefined, undefined, false, true, undefined, undefined, undefined,
				{
					zIndex: 10,
				});
			}
		}

		KDDraw(kdstatusboard, kdpixisprites, "wstat" + YY + stat[0], KinkyDungeonRootDirectory + "Buffs/" + (stat.icon || "buff/buff") + ".png",
			XX, YY - Math.ceil(spriteSize/2) , spriteSize, spriteSize, undefined, {
				zIndex: 151,
			});

		YY += spriteSize;
	}*/

	let hover = false;

	if (KDGameData.PreviousWeapon?.length > 0) {
		let ii = 0;
		for (let wep of KDGameData.PreviousWeapon) {
			if (ii >= KDMaxPreviousWeapon) break;
			let Index = ii;
			if (wep && KDWeapon({name: wep}) && DrawButtonKDEx("previousweapon" + wep + "," + ii,(_bdata) => {
				if (!KinkyDungeonControlsEnabled()) return false;
				if (KinkyDungeonInventoryGet(wep))
					KDSwitchWeapon(wep, Index);
				else
					KDSwitchWeapon("Unarmed", Index);
				return true;
			}, KDGameData.PreviousWeapon != undefined, x + 10 + 0.45*width + (ii*0.35*width), y-0.35*width, 0.35*width, 0.35*width, "", KDBaseWhite,
			KinkyDungeonRootDirectory + "Items/" + KDGetItemImageFromString(wep, KDPlayer(), wep == KinkyDungeonPlayerWeapon) + ".png",
			undefined, undefined, KDWeaponSwitchPref != ii, !KinkyDungeonInventoryGet(wep) ? KDBaseRed : undefined, undefined, undefined, {
				hotkey: KDHotkeyToText(KinkyDungeonKeySwitchWeapon[ii]),
				scaleImage: true,
			}, KDButtonTooltip(TextGet("KDSwitchWeapon", {
				Weapon: KDGetItemNameString(wep)
			}), undefined, "right"))) {
				if (KDWeapon(KinkyDungeonInventoryGetWeapon(wep))) {
					let inv = KinkyDungeonInventoryGetWeapon(wep);
					if (inv) KinkyDungeonDrawInventorySelected(KDGetItemPreview(inv), 
					false, true, 0, undefined, 10);
				}
				hover = true;
			}
			ii += 1;
		}
	}
	if (KinkyDungeonPlayerWeapon && KinkyDungeonInventoryGetWeapon(KinkyDungeonPlayerWeapon)) {
		DrawTextFitKD(TextGet("StatWeapon") + KDGetItemName({name: KinkyDungeonPlayerWeapon, type: Weapon, id: -1}),
			x + 0.45/2*width, y - 16, width, KDBaseWhite, "#333333", 16);
	}
	if (DrawButtonKDEx("switchWeapon", (_bdata) => {
		if (!KinkyDungeonControlsEnabled()) return false;
		KDSwitchWeapon();
		return true;
	}, KDGameData.PreviousWeapon != undefined, x, y - 0.45*width, 0.45*width, 0.45*width, "", KDBaseWhite,
	KinkyDungeonPlayerWeapon && KinkyDungeonInventoryGetWeapon(KinkyDungeonPlayerWeapon) ?
		KinkyDungeonRootDirectory + "Items/" + KDGetItemImage(KinkyDungeonPlayerDamage, KDPlayer(), true) + ".png"
		: KinkyDungeonRootDirectory + "Items/Unarmed.png",
	undefined, undefined, true, undefined, undefined, undefined, {
		//hotkey: KDHotkeyToText(KinkyDungeonKeySwitchWeapon[0]),
		scaleImage: true,
	})) {
		if (KDWeapon(KinkyDungeonInventoryGetWeapon(KinkyDungeonPlayerWeapon))) {
			let inv = KinkyDungeonInventoryGetWeapon(KinkyDungeonPlayerWeapon);
			if (inv) KinkyDungeonDrawInventorySelected(KDGetItemPreview(inv), 
			false, true, 0, undefined, 10);
		}
	}
	return hover;
}

let KDLastKneelTurns = 0;

function KinkyDungeonDrawActionBar(_x: number, _y: number) {
	let BalanceOffset = KDToggles.BuffSide ? 850 : 800;
	let BalanceSpacing = 75;
	let II = 0;

	if (KDGameData.KneelTurns > 0 && !KinkyDungeonStatsChoice.get("TrustFall")
		&& (!KDForcedToGround() || KDGameData.KneelTurns > 1)) {
		let KneelStats = KDGetKneelStats(1, false);

		KDLastKneelTurns = Math.max(KDGameData.KneelTurns, KDLastKneelTurns);

		let minKneelTarget = 0;
		if (KDForcedToGround()) {
			minKneelTarget = 1;
		}
		if (KneelStats.minKneel <= minKneelTarget && KneelStats.kneelRate > 0) {
			let kt = Math.max(0, KDGameData.KneelTurns - minKneelTarget);
			DrawTextFitKDTo(kdstatusboard,
				TextGet("KDBalanceGettingUp")
				.replace("AMNT", "" + Math.ceil(kt / KneelStats.kneelRate)),
				1000, BalanceOffset - BalanceSpacing*(II), 300, KDBaseWhite, KDTextGray2,
				24, "left", 110, 0.9);
			KinkyDungeonBarTo(kdstatusboard, 1000, BalanceOffset + 8 - BalanceSpacing*(II), 500, 12,
				(kt / KDLastKneelTurns) * 100,
				KDBaseRed, "#283540", (kt / KDLastKneelTurns) * 100, "#ffee83",
				KDSteps(kt, KneelStats.kneelRate/KDLastKneelTurns), "#283540", "#4fd658");

			II++;
		}

	} else if (KDGameData.Balance < 1 && !KinkyDungeonStatsChoice.get("TrustFall")) {
		DrawTextFitKDTo(kdstatusboard,
			TextGet(KDBalanceSprint() ? "KDBalance" : "KDBalanceNoSprint")
			.replace("AMNT", "" + Math.round(KDGameData.Balance * 100)),
			1000, BalanceOffset - BalanceSpacing*(II), 300, KDBaseWhite, KDTextGray2,
			24, "left", 110, 0.9);
		KinkyDungeonBarTo(kdstatusboard, 1000, BalanceOffset + 8 - BalanceSpacing*(II), 500, 12, 100*KDGameData.Balance,
			"#4fd658", "#283540", KDGameData.Balance * 100, "#ffee83",
			KDSteps(KDGameData.Balance, -KDGetBalanceCost("move", KDPlayer())*1.5), "#283540", "#4fd658");

		if (!KDGameData.Training) KDGameData.Training = {};
		DrawTextFitKDTo(kdstatusboard, TextGet("KDBalanceTraining")
		.replace("AMNT", "" + (KDGameData.Training.Heels?.training_stage || 0)),
			1500, BalanceOffset - BalanceSpacing*(II), 200, KDBaseWhite, KDTextGray2,
			10, "right", 111, 0.9);
		II++;
	}
	if (KDGameData.KneelTurns<= 0) {
		KDLastKneelTurns = 0;
	}
	if (KDGameData.DelayedActions?.length > 0) {
		let action = KDGameData.DelayedActions[0];
		if (action.maxtime > 0 && action.tick != undefined) {
			DrawTextFitKDTo(kdstatusboard,
				TextGet("KDDelayedAction_" + (action.commit || action.update))
					.replace("AMNT", "" + Math.round(action.tick)),
				1000, BalanceOffset - BalanceSpacing*(II), 300, KDBaseWhite, KDTextGray2,
				24, "left", 110, 0.9);
			KinkyDungeonBarTo(kdstatusboard, 1000, BalanceOffset + 8 - BalanceSpacing*(II),
				500, 12, 100*(action.tick / action.maxtime),
				"#aaaaaa", "#222222", undefined, undefined,
				KDSteps(action.tick, -1),
				"#283540", "#4fd658");
			II++;
		}

	}

	

	DrawButtonKDEx("RestHide", (_bdata) => {
		KDStruggleDrawMode += 1;
		if (KDStruggleDrawMode > KDDrawMaxStruggle) KDStruggleDrawMode = 0;
		localStorage.setItem("KDStruggleDrawMode", "" + KDStruggleDrawMode);
		return true;
	}, true, 510, 925, 60, 60, "", KinkyDungeonStruggleGroups.length > 0 ? KDBaseWhite : "#333333", KinkyDungeonRootDirectory + "Hide" + (
		KDDrawStruggleIcon[KDStruggleDrawMode] || "False") + ".png", "", undefined, undefined, undefined, undefined, undefined, undefined,
		KDButtonTooltip(TextGet("KDHideRest"), undefined, "left"));
	if (MouseIn(0, 0, 500, 1000) || MouseIn(500, 900, 320, 200) || KDPlayerSetPose || KDToggleXRay) {
		if (StandalonePatched) {
			DrawButtonKDEx("SetPose", (_bdata) => {
				KDPlayerSetPose = !KDPlayerSetPose;
				return true;
			}, true, 650, 925, 60, 60, "", KDBaseWhite, KinkyDungeonRootDirectory + "Poses/SetPose.png", "", false, false,
			KDPlayerSetPose ? KDTextGray3 : KDButtonColor, undefined, undefined, undefined,
			KDButtonTooltip(TextGet("KDSetPose"), undefined, "left"));
		}
		DrawButtonKDEx("ToggleXray", (_bdata) => {
			KDToggleXRay += 1;
			if (KDToggleXRay > (StandalonePatched ? 2 : 1)) KDToggleXRay = 0;

			KDRefreshCharacter.set(KinkyDungeonPlayer, true);
			KinkyDungeonDressPlayer(KinkyDungeonPlayer, false, true);
			return true;
		}, true, 580, 925, 60, 60, "", KDBaseWhite, KinkyDungeonRootDirectory + "UI/XRay" + KDToggleXRay + ".png", "", false, false,
			KDToggleXRay ? KDTextGray3 : KDButtonColor, undefined, undefined, undefined,
			KDButtonTooltip(TextGet("KDXRay"), undefined, "left"));
	}
	if (MouseIn(0, 0, 500, 1000) || MouseIn(500, 900, 320, 200) || KDBulletTransparency || KDMapData.Bullets?.length > 0) {
		DrawButtonKDEx("SetTransparentBullets", (_bdata) => {
			if (KDStatusToggle) {
				if (!KDBulletTransparency) {
					KDStatusToggle = false;
				} else {
					KDBulletTransparency = false;
				}
			} else {
				if (!KDBulletTransparency) {
					KDBulletTransparency = true;
				} else {
					KDStatusToggle = true;
				}
			}
			return true;
		}, true, 720, 925, 60, 60, "", KDBaseWhite, KinkyDungeonRootDirectory + "UI/BulletTransparency" +
			((!KDBulletTransparency && KDStatusToggle) ? "All" : (KDStatusToggle ? "Only" : (!KDBulletTransparency ? "Bullet" : "None")))
		+".png", "", false, false,
		KDButtonColor, undefined, undefined, undefined,
		KDButtonTooltip(TextGet("KDBulletTransparency"), undefined, "left"));
	}
	if (KDPlayerSetPose) {
		KDPlayerDrawPoseButtons(KinkyDungeonPlayer);
	}


	let actionBarWidth = 64;
	let actionbarHeight = 60;
	let actionBarSpacing = actionBarWidth + 5;
	//let actionBarSpacingV = actionbarHeight + 5;
	//let actionBarVertStart = 560;
	let actionBarII = 0;
	let actionBarXX = 2000 - 5 * actionBarSpacing;
	let actionBarYY = 925;


	if (KDDrawResourcesQuick()) {
		DrawButtonKDEx("openQuickInv", (_b) => {
			KinkyDungeonShowInventory = !KinkyDungeonShowInventory;
			return true;
		}, true, 509, 825, 60, 90, "", KDBaseWhite, KinkyDungeonRootDirectory + (KinkyDungeonShowInventory ? "BackpackOpen.png" : "Backpack.png"), "",
		undefined, undefined, undefined, undefined, undefined,
		{
			hotkey: KDHotkeyToText(KinkyDungeonKeyMenu[0]),
		}, !KinkyDungeonShowInventory ? KDButtonTooltip(TextGet("KDQuickInv"), undefined, "left") : undefined);

	}
	


	// Weapon Switch
	KDDrawWeaponSwap(actionBarXX-5 + 72, actionBarYY - 5 - 80);
	if (KinkyDungeonPlayerDamage && KinkyDungeonPlayerDamage.special) {
		if (MouseIn(580, 825, 50, 90)) DrawTextFitKD(TextGet("KinkyDungeonSpecial" + KinkyDungeonPlayerDamage.name), MouseX, MouseY - 150, 750, KDBaseWhite, "#333333");
		DrawButtonKDEx("rangedattackButton", (_b) => {
			return KinkyDungeonRangedAttack();
		}, true, 580, 825, 50, 90, "", KDBaseWhite, KinkyDungeonRootDirectory + "Ranged.png", "",
		undefined, undefined, undefined, undefined, undefined,
		{
			hotkey: KDHotkeyToText(KinkyDungeonKeyWeapon[0]),
		});
	}


	// Horizontal second layer
	actionBarII = 0;

	let actionBar2nDOffset = 64;


	// Crouch button
	DrawButtonKDEx("toggleCrouch", (_bdata) => {
		KDSendInput("crouch", {});

		return true;
	}, true, actionBarXX + actionBarSpacing*actionBarII++, actionBarYY - actionBar2nDOffset, actionBarWidth, actionbarHeight, "", "",
	KinkyDungeonRootDirectory + (KDGameData.Crouch ? "UI/CrouchOn.png" : "UI/CrouchOff.png"),
	undefined, undefined, !KDGameData.Crouch, KDTextGray05, undefined, false, {alpha: 1.0,
		hotkey: KDHotkeyToText(KinkyDungeonKeyToggle[9]),
		hotkeyPress: KinkyDungeonKeyToggle[9],
		spritealpha: Math.max(0.1, Math.min(1, 
			((KDGameData.Crouch) && (KDAnimSpeed))
				? (((((performance.now() * (KDAnimSpeed)) % (2000)) > ((performance.now() * (KDAnimSpeed)) % 1000)) ? (1.0 - ((performance.now() * (KDAnimSpeed)) % 1000 / 1000))
				: ((performance.now() * (KDAnimSpeed)) % 1000 / 1000)) + 0.3) : 1.0)),
	}, KDButtonTooltip(TextGet("KDCrouch"), undefined, "right"));

	// Pass button
	if (DrawButtonKDEx("togglePass", (_bdata) => {
		KinkyDungeonToggleAutoPass = !KinkyDungeonToggleAutoPass;
		if (KinkyDungeonToggleAutoPass) {
			KDSetFocusControl("AutoPass");
		} else {
			KDSetFocusControl("");
		}
		return true;
	}, true, actionBarXX + actionBarSpacing*actionBarII++, actionBarYY - actionBar2nDOffset, actionBarWidth, actionbarHeight, "", "",
	KinkyDungeonRootDirectory + (KinkyDungeonToggleAutoPass ? "UI/Pass.png" : "UI/NoPass.png"),
	undefined, undefined, !KinkyDungeonToggleAutoPass, KDTextGray05, undefined, false, {alpha: 1.0,
		hotkey: KDHotkeyToText(KinkyDungeonKeyToggle[1]),
		spritealpha: Math.max(0.1, Math.min(1, 
			((KDFocusControls == "AutoPass") && (KDAnimSpeed))
				? (((((performance.now() * (KDAnimSpeed)) % (2000)) > ((performance.now() * (KDAnimSpeed)) % 1000)) ? (1.0 - ((performance.now() * (KDAnimSpeed)) % 1000 / 1000))
				: ((performance.now() * (KDAnimSpeed)) % 1000 / 1000)) + 0.3) : 1.0)),
	}, KDButtonTooltip(TextGet("KDPass"), undefined, "right"))) {
		KDTrySetFocusControl("AutoPass");
	}

	if (DrawButtonKDEx("toggleFastMove", (_bdata) => {
		KinkyDungeonFastMove = !KinkyDungeonFastMove;
		KinkyDungeonFastMovePath = [];
		KDSetFocusControl("AutoPath");
		return true;
	}, true, actionBarXX + actionBarSpacing*actionBarII++, actionBarYY - actionBar2nDOffset, actionBarWidth, actionbarHeight,
	"", "", KinkyDungeonRootDirectory + (KinkyDungeonFastMove ? "FastMove" : "FastMoveOff") + ".png",
	undefined, undefined, !KinkyDungeonFastMove, KDTextGray05, undefined, false, {alpha: 1.0,
		hotkey: KDHotkeyToText(KinkyDungeonKeyToggle[4]),
		spritealpha: Math.max(0.1, Math.min(1, 
			((KDFocusControls == "AutoPath") && (KDAnimSpeed))
				? (((((performance.now() * (KDAnimSpeed)) % (2000)) > ((performance.now() * (KDAnimSpeed)) % 1000)) ? (1.0 - ((performance.now() * (KDAnimSpeed)) % 1000 / 1000))
				: ((performance.now() * (KDAnimSpeed)) % 1000 / 1000)) + 0.3) : 1.0)),
	}, KDButtonTooltip(TextGet("KDAutoPath"), undefined, "right"))) {
		KDTrySetFocusControl("AutoPath")
	}

	// Auto Struggle Button
	DrawButtonKDEx("AutoStruggle", (_bdata) => {
		if (!KinkyDungeonControlsEnabled()) return false;
		KDAutoStruggleClick();
		return true;
	}, true, actionBarXX + actionBarSpacing*actionBarII++, actionBarYY - actionBar2nDOffset, actionBarWidth, actionbarHeight, "", "",
	KinkyDungeonRootDirectory + ("UI/AutoStruggle.png"), undefined, undefined, !KinkyDungeonAutoWaitStruggle, KDTextGray05, undefined, false,
	{
		alpha: 1.0,
		
		hotkey: KDHotkeyToText(KinkyDungeonKeyToggle[3]),
	}, KDButtonTooltip(TextGet("KDAutoStruggle"), undefined, "right"));

	DrawButtonKDEx("toggleInspect", (_bdata) => {
		KDInteracting = false;
		KinkyDungeonInspect = !KinkyDungeonInspect;
		KinkyDungeonUpdateLightGrid = true; // Rerender since cam moved
		KDLastForceRefresh = CommonTime() - KDLastForceRefreshInterval - 10;
		return true;
	}, true, actionBarXX + actionBarSpacing*actionBarII++, actionBarYY - actionBar2nDOffset, actionBarWidth, actionbarHeight,
	"", "", KinkyDungeonRootDirectory + (KinkyDungeonInspect ? "UI/Inspect" : "UI/Inspect") + ".png",
	undefined, undefined, !KinkyDungeonInspect, KDTextGray05, undefined, false, {alpha: 1.0,
		hotkey: KDHotkeyToText(KinkyDungeonKeyToggle[5]),
	}, KDButtonTooltip(TextGet("KDInspect"), undefined, "right"));

	// Horizontal
	actionBarII = 0;

	DrawRectKD(
		kdcanvas, kdpixisprites, "actionborder", {
			Left: actionBarXX-5, Top: actionBarYY - 5 - actionBar2nDOffset, Width: actionBarSpacing*5 + 5,
			Height: actionbarHeight + 25 +actionBar2nDOffset,
			Color: KDUIColorHighlight, alpha: KDUIAlphaHighlight, zIndex: -2,
			LineWidth: 2,
			hidden: KDToggles.TransparentUI,
			blockControl: true,
		}
	);
	FillRectKD(
		kdcanvas, kdpixisprites, "actionbg", {
			Left: actionBarXX-5, Top: actionBarYY - 5 -actionBar2nDOffset, Width: actionBarSpacing*5 + 5,
			Height: actionbarHeight + 25 +actionBar2nDOffset,
			Color: KDUIColor, alpha: KDUIAlpha, zIndex: -1,
			hidden: KDToggles.TransparentUI,
			blockControl: true,
		}
	);

	// Sprint button
	DrawButtonKDEx("toggleSprint", () => {
		KinkyDungeonToggleAutoSprint = !KinkyDungeonToggleAutoSprint; return true;
	},true, actionBarXX + actionBarSpacing*actionBarII++, actionBarYY, actionBarWidth, actionbarHeight,
	"", "", KinkyDungeonRootDirectory + (KinkyDungeonToggleAutoSprint ? "UI/Sprint.png" : "UI/NoSprint.png"),
	undefined, undefined, !KinkyDungeonToggleAutoSprint, KDTextGray05, undefined, false, {alpha: 1.0,
		hotkey: KDHotkeyToText(KinkyDungeonKeySprint[0]),
	}, KDButtonTooltip(TextGet("KDSprint"), undefined, "right"));

	// Door button
	DrawButtonKDEx("interact", (_bdata) => {
		KDInteracting = !KDInteracting;
		KinkyDungeonInspect = false;
		return true;
	}, true, actionBarXX + actionBarSpacing*actionBarII++, actionBarYY, actionBarWidth, actionbarHeight,
	"", "", KinkyDungeonRootDirectory + ("UI/Interact.png"),
	undefined, undefined, !KDInteracting, KDTextGray05, undefined, false, {alpha: 1.0,
		hotkey: KDHotkeyToText(KinkyDungeonKeyToggle[2]),
	}, KDButtonTooltip(TextGet("KDDoor"), undefined, "right"));

	// Play Button
	let playColor = "#283540";
	if (KinkyDungeonCanTryOrgasm()) {
		playColor = KDBaseRed;
	} else if (KinkyDungeonCanPlayWithSelf()) {
		if (KinkyDungeonStatDistraction < KinkyDungeonStatDistractionMax * KinkyDungeonDistractionSleepDeprivationThreshold) playColor = "#4b1d52";
		else if (KinkyDungeonStatDistraction < KinkyDungeonStatDistractionMax * 0.5) playColor = "#692464";
		else if (KinkyDungeonStatDistraction < KinkyDungeonStatDistractionMax * 0.75) playColor = "#9c2a70";
		else playColor = "#cc2f7b";
	} else playColor = "#283540";
	DrawButtonKDEx("PlayButton", (_bdata) => {
		if (!KinkyDungeonControlsEnabled()) return false;
		if (KinkyDungeonCanTryOrgasm()) {
			// Done, converted to input
			KDSendInput("tryOrgasm", {});
		} else if (KinkyDungeonCanPlayWithSelf()) {
			// Done, converted to input
			KDSendInput("tryPlay", {});
		} else {
			KinkyDungeonSendActionMessage(10, TextGet("KDNotFeeling"), KDBaseRed, 1, false, true);
		}
		return true;
	}, true, actionBarXX + actionBarSpacing*actionBarII++, actionBarYY, actionBarWidth, actionbarHeight, "", playColor,
	KinkyDungeonRootDirectory + (KinkyDungeonCanTryOrgasm() ? 
		(KinkyDungeonChastityMult() > 0.75 ? "UI/LetGoChastity.png" : "UI/LetGo.png")
		: (KDGameData.OrgasmTurns > KinkyDungeonOrgasmTurnsCrave ? 
		(KinkyDungeonChastityMult() > 0.75 ? "UI/EdgedChastity.png" : "UI/Edged.png")
		: (KinkyDungeonChastityMult() > 0.75 ? "UI/PlayChastity.png" : "UI/Play.png"))),
	undefined, undefined, !KinkyDungeonCanTryOrgasm(), KDTextGray05, undefined, false, {
		alpha: 1.0,
		spritealpha: Math.max(0.1, Math.min(1, 
			((KinkyDungeonCanTryOrgasm()) && (KDAnimSpeed))
				? (((((performance.now() * (KDAnimSpeed)) % (2000)) > ((performance.now() * (KDAnimSpeed)) % 1000)) ? (1.0 - ((performance.now() * (KDAnimSpeed)) % 1000 / 1000))
				: ((performance.now() * (KDAnimSpeed)) % 1000 / 1000)) + 0.3) : 1.0)),
		hotkey: KDHotkeyToText(KinkyDungeonKeyToggle[8]),
		hotkeyPress: KinkyDungeonKeyToggle[8],
	}, KDButtonTooltip(TextGet(KinkyDungeonCanTryOrgasm() ? "KDLetGo" : "KDPlay"), undefined, "right"));

	// Wait Button
	if (DrawButtonKDEx("WaitButton", (_bdata) => {
		if (!KinkyDungeonControlsEnabled()) return false;
		if (KinkyDungeonAutoWait || KDAutoWaitDelayed) {
			KinkyDungeonAutoWait = false;
			KinkyDungeonTempWait = false;
			KinkyDungeonAutoWaitSuppress = false;
			KDSetFocusControl("");
		} else {
			KinkyDungeonAutoWait = true;
			KinkyDungeonTempWait = true;
			KinkyDungeonAutoWaitSuppress = true;
			KDUpdateWaitTime(100);
			KDSetFocusControl("AutoWait");
		}
		return true;
	}, true, actionBarXX + actionBarSpacing*actionBarII++, actionBarYY, actionBarWidth, actionbarHeight, "", "",
	KinkyDungeonRootDirectory + (KDGameData.KinkyDungeonLeashedPlayer ? "UI/WaitJail.png" : "UI/Wait.png"), undefined,
	 undefined, !KinkyDungeonAutoWait, KDTextGray05,
	undefined, false, {
		alpha: 1.0,
		hotkey: KDHotkeyToText(KinkyDungeonKeyToggle[6]),
		hotkeyPress: KinkyDungeonKeyToggle[6],
		spritealpha: Math.max(0.1, Math.min(1, 
			((KDFocusControls == "AutoWait") && (KDAnimSpeed))
				? (((((performance.now() * (KDAnimSpeed)) % (2000)) > ((performance.now() * (KDAnimSpeed)) % 1000)) ? (1.0 - ((performance.now() * (KDAnimSpeed)) % 1000 / 1000))
				: ((performance.now() * (KDAnimSpeed)) % 1000 / 1000)) + 0.3) : 1.0)),
	}, KDButtonTooltip(TextGet("KDWait"), undefined, "right"))) {
		KDTrySetFocusControl("AutoWait");
	}

	// Make Noise button
    DrawButtonKDEx("HelpButton", (_bdata) => {
        if (!KinkyDungeonControlsEnabled()) return false;
        KDSendInput("noise", {});
        return true;
    }, true, actionBarXX + actionBarSpacing*actionBarII++, actionBarYY, actionBarWidth, actionbarHeight, "", "#aaaaaa",
    KinkyDungeonRootDirectory + ("UI/Help.png"), undefined, undefined, true, 
	KDTextGray05, undefined, false, {
		alpha: 1.0,
        spritealpha: Math.max(0.1, Math.min(1, 
			((KDCanCallGuardHelp(KDPlayer())) && (KDAnimSpeed))
				? (((((performance.now() * (KDAnimSpeed)) % (2000)) > ((performance.now() * (KDAnimSpeed)) % 1000)) ? (1.0 - ((performance.now() * (KDAnimSpeed)) % 1000 / 1000))
				: ((performance.now() * (KDAnimSpeed)) % 1000 / 1000)) + 0.3) : 1.0)),
        hotkey: KDHotkeyToText(KinkyDungeonKeyToggle[7]),
        hotkeyPress: KinkyDungeonKeyToggle[7],
    }, KDButtonTooltip(TextGet("KDHelp"), undefined, "right"));



	if (KDFocusControls && KDFocusControlButtons[KDFocusControls] && !KDModalArea) {
		let list = Object.entries(KDFocusControlButtons[KDFocusControls]);
		let bWidth = 60;
		let bHeight = 60;
		let pad = 10;
		let spacing = bWidth + pad;
		let xxstart = 1710 - spacing * list.length;
		let xx = xxstart;
		let yy = 600;

		let setTo = KDFocusControls;

		DrawTextFitKD(TextGet("KDFocusControls" + setTo), 
			xx, yy - bHeight + 15 - 16, spacing * list.length,
			KDBaseWhite, KDBaseBlack, 18, "left", 110);

		let ii = 0;
		for (let button of list) {
			DrawButtonKDEx("focus" + KDFocusControls + button[0], (_bdata) => {
				KDSetFocusControlToggle(setTo + button[0], !(KDGameData.FocusControlToggle && KDGameData.FocusControlToggle[setTo +  button[0]]));
				KDFocusControls = setTo; // This is to refresh after KDProcessButtons
				return true;
			}, true, 
			xx, yy - bHeight + 15, bWidth, bHeight,
			"", "", KinkyDungeonRootDirectory + `UI/${KDFocusControls}/${ button[0]}.png`,
			undefined, undefined, !KDGameData.FocusControlToggle || !KDGameData.FocusControlToggle[KDFocusControls +  button[0]], KDTextGray1, undefined, false, {
				alpha: 0.7,
				zIndex: 110,
				centered: true,
				hotkey: KDHotkeyToText(KinkyDungeonKeySpell[ii]),
			}, KDButtonTooltip(TextGet("KDFocusControls" + setTo + button[0]), undefined, "right"));
			xx += spacing;
		}
		DrawRectKD(
			kdcanvas, kdpixisprites, "hotbarborder", {
				Left: xxstart - pad, Top: yy - bHeight + 15 - pad,
				Width: (xx + pad) - (xxstart - pad),
				Height: bHeight + 2*pad,
				Color: KDUIColorHighlight, alpha: KDUIAlphaHighlight, zIndex: -2,
				LineWidth: 2,
				blockControl: true,
			}
		);
		FillRectKD(
			kdcanvas, kdpixisprites, "hotbarbg", {
				Left: xxstart - pad, Top: yy - bHeight + 15 - pad,
				Width: (xx + pad) - (xxstart - pad),
				Height: bHeight + 2*pad,
				Color: KDUIColor, alpha: KDUIAlpha, zIndex: -1,
				blockControl: true,
			}
		);
	}

	actionBarII = 0;

	//}
}

function KDAutoStruggleClick() {
	if (KinkyDungeonAutoWaitStruggle) {
		KDDisableAutoWait();
		KinkyDungeonTempWait = false;
		KinkyDungeonAutoWaitSuppress = false;
	} else {
		KinkyDungeonAutoWaitStruggle = true;
		KDUpdateWaitTime(200);
	}
}

let KinkyDungeonCrystalWarningTime = 0;
let KinkyDungeonCrystalWarningDuration = 10000;

function KinkyDungeonActivateWeaponSpell(instant = false) {
	if (KinkyDungeonPlayerDamage && KinkyDungeonPlayerDamage.special) {

		let energyCost = KinkyDungeonPlayerDamage.special.energyCost;
		if (KDGameData.AncientEnergyLevel < energyCost) {
			KinkyDungeonSendActionMessage(8, TextGet("KinkyDungeonInsufficientEnergy"), KDBaseRed, 1);
			KinkyDungeonCrystalWarningTime = CommonTime();
			return true;
		}
		let staminaCost =  KinkyDungeonPlayerDamage.special.minStamina || KinkyDungeonPlayerDamage.special.staminaCost;
		if (staminaCost && !KinkyDungeonHasStamina(staminaCost)) {
			KinkyDungeonSendActionMessage(8, TextGet("KinkyDungeonInsufficientStamina"), KDBaseRed, 1);
			KinkyDungeonCrystalWarningTime = CommonTime();
			return true;
		}
		if (KinkyDungeonPlayerDamage.special.prereq && KDPrereqs[KinkyDungeonPlayerDamage.special.prereq] && !KDPrereqs[KinkyDungeonPlayerDamage.special.prereq](KinkyDungeonPlayerEntity, undefined, {})) {
			KinkyDungeonSendActionMessage(8, TextGet("KDPrereqFail" + KinkyDungeonPlayerDamage.special.prereq), KDBaseRed, 1);
			return true;
		}
		if (KinkyDungeonPlayerDamage.special.selfCast) {
			KinkyDungeonTargetingSpellWeapon = KinkyDungeonPlayerDamage;
			KDStartSpellcast(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, KinkyDungeonFindSpell(KinkyDungeonPlayerDamage.special.spell, true), undefined, KinkyDungeonPlayerEntity, undefined, {
				targetingSpellWeapon: KinkyDungeonTargetingSpellWeapon,
			});
			KinkyDungeonTargetingSpellWeapon = null;
			//KinkyDungeonCastSpell(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, , undefined, undefined, undefined);
		} else if (!instant) {
			KinkyDungeonTargetingSpell = KinkyDungeonFindSpell(KinkyDungeonPlayerDamage.special.spell, true);
			KinkyDungeonTargetingSpellWeapon = KinkyDungeonPlayerDamage;
			KinkyDungeonTargetingSpellItem = null;
			KDModalArea = false;
			KinkyDungeonTargetTile = null;
			KinkyDungeonTargetTileLocation = null;
		} else {
			KinkyDungeonTargetingSpellWeapon = KinkyDungeonPlayerDamage;
			KDStartSpellcast(KinkyDungeonTargetX, KinkyDungeonTargetY, KinkyDungeonFindSpell(KinkyDungeonPlayerDamage.special.spell, true), undefined, KinkyDungeonPlayerEntity, undefined, {
				targetingSpellWeapon: KinkyDungeonTargetingSpellWeapon,
			});
			//KinkyDungeonCastSpell(KinkyDungeonTargetX, KinkyDungeonTargetY, KinkyDungeonFindSpell(KinkyDungeonPlayerDamage.special.spell, true), undefined, KinkyDungeonPlayerEntity, undefined);
			KinkyDungeonTargetingSpellWeapon = KinkyDungeonPlayerDamage;
		}
		return true;
	}
	return false;
}

function KinkyDungeonRangedAttack(x?: number, y?: number) {
	if (!KinkyDungeonPlayerDamage.special) return;
	if (KinkyDungeonPlayerDamage.special.type) {
		if (KinkyDungeonPlayerDamage.special.type == "hitorspell") {
			KinkyDungeonTargetingSpell = {name: "WeaponAttack", components: [], level:1, type:"special", special: "weaponAttackOrSpell", noMiscast: true, manacost: 0,
				onhit:"", time:25, power: 0, range: KinkyDungeonPlayerDamage.special.range ? KinkyDungeonPlayerDamage.special.range : 1.5, size: 1, damage: ""};
			KinkyDungeonTargetingSpellWeapon = KinkyDungeonPlayerDamage;
			KinkyDungeonTargetingSpellItem = null;
			KDModalArea = false;
			KinkyDungeonTargetTile = null;
			KinkyDungeonTargetTileLocation = null;

			if (x || y) {
				KinkyDungeonSetMoveDirection();

				if (KinkyDungeonTargetingSpell) {
					if (KDSpellValid(KinkyDungeonTargetX, KinkyDungeonTargetY,
						KDGetSpellRange(KinkyDungeonTargetingSpell) * KinkyDungeonMultiplicativeStat(-KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "spellRange")),
						false
					)) {
						KDStartSpellcast(KinkyDungeonTargetX, KinkyDungeonTargetY, KinkyDungeonTargetingSpell, undefined, KinkyDungeonPlayerEntity, undefined, {targetingSpellItem: KinkyDungeonTargetingSpellItem, targetingSpellWeapon: KinkyDungeonTargetingSpellWeapon});

						KinkyDungeonTargetingSpell = null;
						KinkyDungeonTargetingSpellItem = null;
						KinkyDungeonTargetingSpellWeapon = null;
					}
				}
			}
			return true;
		} else if (KinkyDungeonPlayerDamage.special.type == "attack") {
			KinkyDungeonTargetingSpell = {name: "WeaponAttack", components: [], level:1, type:"special", special: "weaponAttack", noMiscast: true, manacost: 0,
				onhit:"", time:25, power: 0, range: KinkyDungeonPlayerDamage.special.range ? KinkyDungeonPlayerDamage.special.range : 1.5, size: 1, damage: ""};

			KinkyDungeonTargetingSpellItem = null;
			KinkyDungeonTargetingSpellWeapon = KinkyDungeonPlayerDamage;
			KDModalArea = false;
			KinkyDungeonTargetTile = null;
			KinkyDungeonTargetTileLocation = null;
			if (x || y) {
				// Do it
				KinkyDungeonSetMoveDirection();

				if (KinkyDungeonTargetingSpell) {
					if (KDSpellValid(KinkyDungeonTargetX, KinkyDungeonTargetY,
						KDGetSpellRange(KinkyDungeonTargetingSpell) * KinkyDungeonMultiplicativeStat(-KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "spellRange")),
						false
					)) {
						KDStartSpellcast(KinkyDungeonTargetX, KinkyDungeonTargetY, KinkyDungeonTargetingSpell, undefined, KinkyDungeonPlayerEntity, undefined, {targetingSpellItem: KinkyDungeonTargetingSpellItem, targetingSpellWeapon: KinkyDungeonTargetingSpellWeapon});

						KinkyDungeonTargetingSpell = null;
						KinkyDungeonTargetingSpellItem = null;
						KinkyDungeonTargetingSpellWeapon = null;
					}
				}
			}
			return true;
		} else if (KinkyDungeonPlayerDamage.special.type == "ignite") {
			KDCreateEffectTile(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, {
				name: "Ignition",
				duration: 1,
			}, 0);
			return true;
		} /*else if (KinkyDungeonPlayerDamage.special.type == "attack") {
			KinkyDungeonTargetingSpell = {name: "WeaponAttack", components: [], level:1, type:"special", special: "weaponAttack", noMiscast: true,
				onhit:"", time:25, power: 0, range: KinkyDungeonPlayerDamage.special.range ? KinkyDungeonPlayerDamage.special.range : 1.5, size: 1, damage: ""};
			KinkyDungeonTargetingSpellWeapon = KinkyDungeonPlayerDamage;
			return true;
		}*/ else {
			return KinkyDungeonActivateWeaponSpell(!!(x || y));
		}

	}
	return false;
}

function KinkyDungeonHandleHUD() {
	if (KinkyDungeonDrawState == "Game") {
		KDSetFocusControl("");
		if (KDHandleGame()) return true;
	} else if (KinkyDungeonDrawState == "Orb") {
		// Done, converted to input
		return KinkyDungeonHandleOrb();
	} else if (KinkyDungeonDrawState == "Heart") {
		// Done, converted to input
		return KinkyDungeonHandleHeart();
	} else if (KinkyDungeonDrawState == "Magic") {
		// Done, converted to input
		return KinkyDungeonHandleMagic();
	} else if (KinkyDungeonDrawState == "MagicSpells") {
		// Nothing to convert
		return KinkyDungeonHandleMagicSpells();
	} else if (KinkyDungeonDrawState == "Inventory") {
		// Done, converted to input
		return KinkyDungeonHandleInventory();
	} else if (KinkyDungeonDrawState == "Logbook") {
		// Done, converted to input
		return KinkyDungeonHandleLore();
	} else if (KinkyDungeonDrawState == "Reputation") {
		// Done, converted to input
		return KinkyDungeonHandleReputation();
	} else if (KinkyDungeonDrawState == "Lore") {
		// Done, converted to input
		return KinkyDungeonHandleLore();
	} else if (KinkyDungeonDrawState == "Perks2") {
		if (MouseIn(1650, 920, 300, 64)) {
			KDGoToScreen("Restart");
			KDConfirmDeleteSave = false; KinkyDungeonReplaceColorConfirm = -999; 
			if (KDDebugMode) {
				ElementCreateTextArea("DebugEnemy");
				ElementValue("DebugEnemy", "Maidforce");
				ElementCreateTextArea("DebugItem");
				ElementValue("DebugItem", "TrapArmbinder");
			} else {
				if (document.getElementById("DebugEnemy")) {
					ElementRemove("DebugEnemy");
				}
				if (document.getElementById("DebugItem")) {
					ElementRemove("DebugItem");
				}
			}
			return true;
		}
	} else if (KinkyDungeonDrawState == "Restart") {
		if (MouseIn(600, 20, 64, 64)) {
			if (TestMode) {
				KDDebugMode = !KDDebugMode;
				ElementCreateTextArea("DebugEnemy");
				ElementValue("DebugEnemy", "Maidforce");
				ElementCreateTextArea("DebugItem");
				ElementValue("DebugItem", "TrapArmbinder");
				return true;
			} else {
				if (document.getElementById("DebugEnemy")) {
					ElementRemove("DebugEnemy");
				}
				if (document.getElementById("DebugItem")) {
					ElementRemove("DebugItem");
				}
			}
		}
		if (KDDebugMode) {
			if (MouseIn(1100, 20, 64, 64)) {
				KDDebug = !KDDebug;
				return true;
			} else
			if (MouseIn(1100, 90, 64, 64)) {
				KDDebugPerks = !KDDebugPerks;
				return true;
			} else
			if (MouseIn(1100, 160, 64, 64)) {
				if (KDDebugGold) {
					KDDebugGold = false;
					KinkyDungeonGold = 0;
				} else {
					KDDebugGold = true;
					KinkyDungeonGold = 100000;
				}
				return true;
			} else
			if (MouseIn(1100, 230, 64, 64)) {
				KDDebugLink = !KDDebugLink;
				return true;
			} else
			if (MouseIn(1500, 100, 100, 64)) {
				let enemy = KinkyDungeonEnemies.find((element) => {return element.name.toLowerCase() == ElementValue("DebugEnemy").toLowerCase();});
				if (enemy) {
					let en = KinkyDungeonSummonEnemy(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y, enemy.name, 1, 1.5);
					if (en[0]) {
						KDProcessCustomPatron(en[0].Enemy, en[0], 0.2, true);

					}
					for (let e of en) {
						KDRunCreationScript(e, KDGetCurrentLocation());
					}
				}
				return true;
			}else
			if (MouseIn(1600, 100, 100, 64)) {
				let enemy = KinkyDungeonEnemies.find((element) => {return element.name.toLowerCase() == ElementValue("DebugEnemy").toLowerCase();});
				if (enemy) {
					let e = DialogueCreateEnemy(KinkyDungeonPlayerEntity.x -1, KinkyDungeonPlayerEntity.y, enemy.name);
					e.allied = 9999;
					KDRunCreationScript(e, KDGetCurrentLocation());
				}
				return true;
			}else
			if (MouseIn(1700, 100, 100, 64)) {
				let enemy = KinkyDungeonEnemies.find((element) => {return element.name.toLowerCase() == ElementValue("DebugEnemy").toLowerCase();});
				if (enemy) {
					let e = DialogueCreateEnemy(KinkyDungeonPlayerEntity.x -1, KinkyDungeonPlayerEntity.y, enemy.name);
					e.ceasefire = 1000;

					let shop = KinkyDungeonGetShopForEnemy(e, true);
					if (shop) {
						KinkyDungeonSetEnemyFlag(e, "Shop", -1);
						KinkyDungeonSetEnemyFlag(e, shop, -1);
						KDSetShopMoney(e);
					}
					KDRunCreationScript(e, KDGetCurrentLocation());
				}
				return true;
			} else
			if (MouseIn(1500, 260, 300, 64)) {
				let item = null;
				if (KinkyDungeonConsumables[ElementValue("DebugItem")]) KinkyDungeonChangeConsumable(KinkyDungeonConsumables[ElementValue("DebugItem")], 10);
				else if (KinkyDungeonWeapons[ElementValue("DebugItem")]) KinkyDungeonInventoryAddWeapon(ElementValue("DebugItem"));
				else if (KinkyDungeonGetRestraintByName(ElementValue("DebugItem"))) {
					let restraint = KinkyDungeonGetRestraintByName(ElementValue("DebugItem"));
					KinkyDungeonInventoryAdd({name: ElementValue("DebugItem"), type: LooseRestraint, events: restraint.events, quantity: 10, id: KinkyDungeonGetItemID()});
				} else if (KinkyDungeonOutfitsBase.filter((outfit) => {return outfit.name == ElementValue("DebugItem");}).length > 0) {
					KinkyDungeonInventoryAdd({name: KinkyDungeonOutfitsBase.filter((outfit) => {return outfit.name == ElementValue("DebugItem");})[0].name, type: Outfit, id: KinkyDungeonGetItemID()});
				}

				if (item)
					KinkyDungeonInventoryAdd(item);
				return true;
			}
			if (MouseIn(1500, 320, 300, 64)) {
				KinkyDungeonCompressSave(JSON.stringify(KinkyDungeonSaveGame(true)))
				.then(saveData => {
					KinkyDungeonState = "Save";
					ElementCreateTextArea("saveDataField");
					ElementValue("saveDataField", saveData);
				});
				


				return true;
			}
			
			if (MouseIn(1100, 370, 300, 64)) {
				KDGameData.PrisonerState = 'parole';
				return true;
			}
		}

		//if (MouseIn(600, 650, 64, 64)) {
		//KinkyDungeonFastWait = !KinkyDungeonFastWait;
		//return true;
		//}
		// Done, converted to input
		
		KDConfirmDeleteSave = false; KinkyDungeonReplaceColorConfirm = -999; 
		return true;
	}

	if (KDModalArea && MouseIn(KDModalArea_x, KDModalArea_y, KDModalArea_width, KDModalArea_height)) return true;
	if (MouseIn(0, 0, 500, 1000)) return true;
	if (MouseIn(1950, 0, 60, 1000)) return true;
	if (MouseIn(0, 950, 2000, 60)) return true;
	KDModalArea = false;
	return false;
}

let KDStruggleGroupLinkIndex = {};

function KDGetAdjacentGroups(group: string, max: number = 3): string[] {
	for (let i = 0; i < KinkyDungeonStruggleGroupsBase.length; i++) {
		if (KinkyDungeonStruggleGroupsBase[i] == group) {
			let ret: string[] = [];
			if (i > 0) ret.push(KinkyDungeonStruggleGroupsBase[i-1]);
			if (max > 1 && i > 1) ret.push(KinkyDungeonStruggleGroupsBase[i-2]);
			if (max > 2 && i > 3) ret.push(KinkyDungeonStruggleGroupsBase[i-3]);
			if (i < KinkyDungeonStruggleGroupsBase.length - 1) ret.push(KinkyDungeonStruggleGroupsBase[i+1]);
			if (max > 1 && i < KinkyDungeonStruggleGroupsBase.length - 2) ret.push(KinkyDungeonStruggleGroupsBase[i+2]);
			if (max > 2 && i < KinkyDungeonStruggleGroupsBase.length - 3) ret.push(KinkyDungeonStruggleGroupsBase[i+3]);
			return ret.length > 0 ? ret : null;
		}
	}
	return null;
}

function KinkyDungeonUpdateStruggleGroups() {
	let struggleGroups = KinkyDungeonStruggleGroupsBase;
	KinkyDungeonStruggleGroups = [];

	KDRefreshCharacter.set(KinkyDungeonPlayer, true);

	let surfaceGroups: Record<string, item[]> = {};

	for (let S = 0; S < struggleGroups.length; S++) {
		let sg = struggleGroups[S];
		let Group = sg;

		let restraint = KinkyDungeonGetRestraintItem(Group);

		if (restraint) {
			if (!surfaceGroups[KDRestraint(restraint)?.Group]) {
				surfaceGroups[KDRestraint(restraint)?.Group] = KDDynamicLinkListSurface(restraint);
			}
			KinkyDungeonStruggleGroups.push(
				{
					group:Group,
					left: true, // S % 2 == 0, // Old behavior
					y: S,
					icon:sg,
					name:(KDRestraint(restraint)) ? KDRestraint(restraint).name : "",
					lock:restraint.lock,
					magic: KDRestraint(restraint) ? KDRestraint(restraint).magic : undefined,
					noCut:KDRestraint(restraint) && KDRestraint(restraint).escapeChance && KDRestraint(restraint).escapeChance.Cut == undefined,
					curse:KDRestraint(restraint)? (restraint.curse || KDRestraint(restraint).curse) : undefined,
					blocked: !KDRestraint(restraint).alwaysStruggleable && KDGroupBlocked(Group)});
		}
	}
}

interface StruggleGroup {
	group: string,
	left: boolean,
	y: number,
	icon: string,
	name:string,
	lock:string,
	magic: boolean,
	noCut:boolean,
	curse:string,
	blocked: boolean;
}

/**
 * @param item
 */
function KDCanStruggle(item: item): boolean {
	if (KDGetCurse(item)) return false;
	//let r = KDRestraint(item);
	//let sg = KinkyDungeonStruggleGroups.find((group) => {return r.Group == group.group;});
	//if (sg.blocked) return false;
	return true;
}
/**
 * @param item
 */
function KDCanRemove(item: item): boolean {
	if (KDGetCurse(item)) return false;
	let r = KDRestraint(item);
	let sg = KinkyDungeonStruggleGroups.find((group) => {return r.Group == group.group;});
	if (sg.blocked) return false;
	return true;
}

/**
 * Gets the index of a linked item
 * @param inv
 * @param [allowInaccessible]
 */
function KDGetItemLinkIndex(inv: item, _allowInaccessible?: boolean): number {
	let item = KinkyDungeonGetRestraintItem(KDRestraint(inv).Group);
	let surfaceItems = KDDynamicLinkList(item, true);
	return surfaceItems.indexOf(inv);
}
/**
 * Gets the index of a linked item, including inaccessible
 * @param inv
 * @param [allowInaccessible]
 */
function KDGetItemLinkHost(inv: item): item {
	let item = KinkyDungeonGetRestraintItem(KDRestraint(inv).Group);
	let surfaceItems = KDDynamicLinkList(item, true);
	let index = surfaceItems.indexOf(inv);
	if (index > 0) return surfaceItems[index - 1];
	return null;
}

let KDNavBarStart = 448; // was 432

/**
 * @param skip - Skips the button being drawn in this instance
 */
function KDDrawNavBar(skip: number, _quit: boolean = false) {
	let by = KDNavBarStart;
	let bheight = 55;
	let bwidth = KinkyDungeonDrawState == "Game" ? bheight : 140;
	let bx = 2000 - 10 - bwidth;
	let bspacing = 5;
	let bindex = 0;

	let bInc = () => {
		by += bheight + bspacing;
	};

	let NoButtonText = KinkyDungeonDrawState == "Game";

	{let bb = bindex;
	DrawButtonKDEx((skip == bindex) ? "goGame" : "goQuit", (_bdata) => {
		KDResetAlternateInventoryRender();
		
		if (skip == bb) {
			KDGoToScreen("Game");
			KDRefreshCharacter.set(KinkyDungeonPlayer, true);
			KinkyDungeonDressPlayer();

		} else {
			KDGoToScreen("Restart");
			KDConfirmDeleteSave = false; KinkyDungeonReplaceColorConfirm = -999; 
			if (KDDebugMode) {
				ElementCreateTextArea("DebugEnemy");
				ElementValue("DebugEnemy", "Maidforce");
				ElementCreateTextArea("DebugItem");
				ElementValue("DebugItem", "TrapArmbinder");} else {
					if (document.getElementById("DebugEnemy")) {
						ElementRemove("DebugEnemy");
					}
					if (document.getElementById("DebugItem")) {
						ElementRemove("DebugItem");
					}
				}
			}

		KDRefreshCharacter.set(KinkyDungeonPlayer, true);
		KinkyDungeonDressPlayer();
		return true;
	}, true, bx, by, bwidth, bheight, 
	NoButtonText ? "" : TextGet((skip == bindex) ? "KDNavGame" : "KDNavQuit"), KDBaseWhite,
	KinkyDungeonRootDirectory + ((skip == bindex) ? "UI/button_game.png" : "UI/button_menu.png"), undefined, undefined, false, "", 24, true,
	{
		hotkey: KDHotkeyToText(KinkyDungeonKeyMenu[4]),
	}); bindex++; bInc();}
	{let bb = bindex;
	DrawButtonKDEx((skip == bindex) ? "goGame" : "goInv", (_bdata) => {
		KDResetAlternateInventoryRender();
		
		if (skip == bb)
			KDGoToScreen("Game");
		else
			KDShowInventory(null);
		KDRefreshCharacter.set(KinkyDungeonPlayer, true);
		KinkyDungeonDressPlayer();
		return true;
	}, true, bx, by, bwidth, bheight, 
	NoButtonText ? "" : TextGet((skip == bindex) ? "KDNavGame" : "KinkyDungeonInventory"), KDBaseWhite,
	KinkyDungeonRootDirectory + ((skip == bindex) ? "UI/button_game.png" : "UI/button_inventory.png"), undefined, undefined, false, "", 24, true,
	{
		hotkey: KDHotkeyToText(KinkyDungeonKeyMenu[1]),
	}); bindex++; bInc();}
	{let bb = bindex;
	DrawButtonKDEx((skip == bindex) ? "goGame" : "goSpells", (_bdata) => {
		KDResetAlternateInventoryRender();
		
		if (skip == bb)
			KDGoToScreen("Game");
		else
			KDGoToScreen("MagicSpells");

		KDRefreshCharacter.set(KinkyDungeonPlayer, true);
		KinkyDungeonDressPlayer();
		return true;
	}, true, bx, by, bwidth, bheight, 
	NoButtonText ? "" : TextGet((skip == bindex) ? "KDNavGame" : "KinkyDungeonMagic"), KDBaseWhite,
	KinkyDungeonRootDirectory + ((skip == bindex) ? "UI/button_game.png" : "UI/button_spells.png"), undefined, undefined, false, "", 24, true,
	{
		hotkey: KDHotkeyToText(KinkyDungeonKeyMenu[2]),
	}); bindex++; bInc();}

	{let bb = bindex;
	let numtext = KinkyDungeonNewLoreList.length > 0 ? TextGet("KinkyDungeonN").replace("N", "" + KinkyDungeonNewLoreList.length): "";
	let logtxt = TextGet( "KinkyDungeonLogbook");
	if (skip == bindex) logtxt = TextGet("KDNavGame");
	DrawButtonKDEx((skip == bindex) ? "goGame" : "goLog", (_bdata) => {
		KDResetAlternateInventoryRender();
		
		if (skip == bb)
			KDGoToScreen("Game");
		else {
			KDGoToScreen("Quest");
			KDSortQuests(KDPlayer());
			KinkyDungeonUpdateLore(localStorage.getItem("kdexpLore") ? JSON.parse(localStorage.getItem("kdexpLore")) : {Cover: 1});
		}
		KDRefreshCharacter.set(KinkyDungeonPlayer, true);
		KinkyDungeonDressPlayer();
		return true;
	}, true, bx, by, bwidth, bheight, 
	logtxt, KDBaseWhite,
	KinkyDungeonRootDirectory + ((skip == bindex) ? "UI/button_game.png" : "UI/button_logbook.png"), 
	undefined, undefined, false, "", 24, !NoButtonText, {
		hotkey: KDHotkeyToText(KinkyDungeonKeyMenu[3]),
		subtitle: numtext
	}); bindex++; bInc();}
	{let bb = bindex;
	if (KDGameData.Collection && Object.entries(KDGameData.Collection).length > 0) {
		DrawButtonKDEx((skip == bindex) ? "goGame" : "goCollection", (_bdata) => {
			KDResetAlternateInventoryRender();
			
			if (skip == bb)
				KDGoToScreen("Game");
			else {
				KDGoToScreen("Collection");
				KDResetCollectionScreen();
			}
			KDRefreshCharacter.set(KinkyDungeonPlayer, true);
			KinkyDungeonDressPlayer();
			return true;
		}, true, bx, by, bwidth, bheight, 
		NoButtonText ? "" : (TextGet((skip == bindex) ? "KDNavGame" : "KinkyDungeonCollection")), KDBaseWhite,
		KinkyDungeonRootDirectory + ((skip == bindex) ? "UI/button_game.png" : "UI/button_collection.png"), 
		undefined, undefined, false, "", 24, true,
		{
			hotkey: KDHotkeyToText(KinkyDungeonKeyMenu[5]),
		}); bindex++; bInc();
	}}
}

function KDCullSpellChoices() {
	for (let ii = KinkyDungeonSpellChoiceCount - 1; ii > 0; ii--) {
		if (!(KinkyDungeonSpellChoices[ii] >= 0
			|| KinkyDungeonWeaponChoices[ii]
			|| KinkyDungeonArmorChoices[ii]
			|| KinkyDungeonConsumableChoices[ii]
		)) {
			KinkyDungeonSpellChoices = KinkyDungeonSpellChoices.slice(0, ii);
			KinkyDungeonWeaponChoices = KinkyDungeonWeaponChoices.slice(0, ii);
			KinkyDungeonArmorChoices = KinkyDungeonArmorChoices.slice(0, ii);
			KinkyDungeonConsumableChoices = KinkyDungeonConsumableChoices.slice(0, ii);
		}
		else break;
	}
	if (KinkyDungeonSpellChoices.length >= KinkyDungeonSpellChoiceCount)
		KinkyDungeonSpellChoices = KinkyDungeonSpellChoices.slice(0, KinkyDungeonSpellChoiceCount);
	if (KinkyDungeonWeaponChoices.length >= KinkyDungeonSpellChoiceCount)
		KinkyDungeonWeaponChoices = KinkyDungeonWeaponChoices.slice(0, KinkyDungeonSpellChoiceCount);
	if (KinkyDungeonArmorChoices.length >= KinkyDungeonSpellChoiceCount)
		KinkyDungeonArmorChoices = KinkyDungeonArmorChoices.slice(0, KinkyDungeonSpellChoiceCount);
	if (KinkyDungeonConsumableChoices.length >= KinkyDungeonSpellChoiceCount)
		KinkyDungeonConsumableChoices = KinkyDungeonConsumableChoices.slice(0, KinkyDungeonSpellChoiceCount);
	const max_choices = Math.max (KinkyDungeonSpellChoices.length, KinkyDungeonConsumableChoices.length, KinkyDungeonWeaponChoices.length, KinkyDungeonArmorChoices.length)
	const padded_choices = Math.ceil(max_choices / KinkyDungeonSpellChoiceCountPerPage) * KinkyDungeonSpellChoiceCountPerPage
	KinkyDungeonSpellChoices.length = padded_choices
	KinkyDungeonWeaponChoices.length = padded_choices
	KinkyDungeonArmorChoices.length = padded_choices
	KinkyDungeonConsumableChoices.length = padded_choices
}

let currentHighlightedItem: item = null;
let currentHighlightedItemNoReset = false;
let currentDrawnSG: StruggleGroup = null;
let currentDrawnSGlayers = [];
let currentDrawnSGLength = 0;

/**
 * Sets the focus control and also initializes default settings
 * @param control
 */
function KDSetFocusControl(control: string) {
	KDFocusControls = control;
	if (!control) KDFocusHoverEnter = 0;

	if (control)
		KDInitFocusControl(control);
}
/**
 * Sets the focus control and also initializes default settings
 * @param control
 */
function KDInitFocusControl(control: string) {

	if (localStorage.getItem("focusControl")) {
		KDGameData.FocusControlToggle = JSON.parse(localStorage.getItem("focusControl"));
	}

	KDSetFocusControlToggle("", "");
	if (KDFocusControlButtons[control]) {
		for (let button of Object.entries(KDFocusControlButtons[control])) {
			if (KDGameData.FocusControlToggle[control + button[0]] == undefined) {
				//KDGameData.FocusControlToggle[control + button[0]] = button[1];
				KDSetFocusControlToggle(control + button[0], button[1]);
			}
		}
	}
}

function KDSetFocusControlToggle(key: any, value: any) {
	KDSendInput("focusControlToggle", {key: key, value: value});
}

function KDInputFocusControlToggle(key: string, value: boolean) {
	if (!KDGameData.FocusControlToggle) KDGameData.FocusControlToggle = {};
	if (key)
		KDGameData.FocusControlToggle[key] = value;

	if (value && KDFocusControlButtonsExclude[key]) {
		if (KDFocusControlButtonsExclude[key]) {
			for (let b of KDFocusControlButtonsExclude[key]) {
				KDGameData.FocusControlToggle[b] = false;
			}
		}
	}

	localStorage.setItem("focusControl", JSON.stringify(KDGameData.FocusControlToggle));
}


function KDDrawMMButtons(MinimapX: number, MinimapY: number, zIndex: number) {
	let spacing = 40;
	let starty = MinimapY;
	let ii = 0;
	DrawButtonKDEx("minimapzoomin", (_bdata) => {
		KDMinimapExpandedSize = Math.max(KDMinimapW, KDMinimapExpandedSize - KDMinimapExpandedSizeTick);
		KDRedrawMM = 2;
		KDUpdateMinimapTarget(true);
		return true;
	}, true, MinimapX, starty + ii*spacing, 46, 46, "", KDButtonColor, KinkyDungeonRootDirectory + "UI/ZoomIn.png", undefined, false, true,
	KDBaseBlack, undefined, undefined, {zIndex: zIndex, alpha: 0}); ii++;
	DrawButtonKDEx("minimapzoomout", (_bdata) => {
		KDMinimapExpandedSize = Math.min(KDMinimapWBig, KDMinimapExpandedSize + KDMinimapExpandedSizeTick);
		KDRedrawMM = 2;
		KDUpdateMinimapTarget(true);
		return true;
	}, true, MinimapX, starty + ii*spacing, 46, 46, "", KDButtonColor, KinkyDungeonRootDirectory + "UI/ZoomOut.png", undefined, false, true,
	KDBaseBlack, undefined, undefined, {zIndex: zIndex, alpha: 0}); ii++;
	DrawButtonKDEx("minimapexpand", (_bdata) => {
		KDMinimapExpandedZoom = Math.min(KDMinimapScaleBig, KDMinimapExpandedZoom + KDMinimapExpandedZoomTick);
		KDRedrawMM = 2;
		KDUpdateMinimapTarget(true);
		return true;
	}, true, MinimapX, starty + ii*spacing, 46, 46, "", KDButtonColor, KinkyDungeonRootDirectory + "UI/Expand.png", undefined, false, true,
	KDBaseBlack, undefined, undefined, {zIndex: zIndex, alpha: 0}); ii++;
	DrawButtonKDEx("minimapshrink", (_bdata) => {
		KDMinimapExpandedZoom = Math.max(KDMinimapExpandedZoomTick, KDMinimapExpandedZoom - KDMinimapExpandedZoomTick);
		KDRedrawMM = 2;
		KDUpdateMinimapTarget(true);
		return true;
	}, true, MinimapX, starty + ii*spacing, 46, 46, "", KDButtonColor, KinkyDungeonRootDirectory + "UI/Shrink.png", undefined, false, true,
	KDBaseBlack, undefined, undefined, {zIndex: zIndex, alpha: 0}); ii++;




}

function KDDrawRightMMButtons(MinimapX: number, MinimapY: number, zIndex: number, MinimapWidth: number) {
	let spacing = 40;
	let starty = MinimapY;
	let ii = 0;
	MinimapX += MinimapWidth - 65;


	DrawButtonKDEx("minimapLabels", (_bdata) => {
		KDToggles.MMLabels = !KDToggles.MMLabels;
		KDRedrawMM = 2;
		KDUpdateMinimapTarget(true);
		return true;
	}, true, MinimapX, starty + ii*spacing, 46, 46,
	"", KDButtonColor, KinkyDungeonRootDirectory + "UI/Labels.png",
	undefined, false, !KDToggles.MMLabels,
	KDBaseBlack, undefined, undefined, {zIndex: zIndex, alpha: 0}); ii++;
	DrawButtonKDEx("minimapLabelsChest", (_bdata) => {
		KDMMLabels_Chest = !KDMMLabels_Chest;
		KDRedrawMM = 2;
		KDUpdateMinimapTarget(true);
		return true;
	}, true, MinimapX, starty + ii*spacing, 46, 46,
	"", KDButtonColor, KinkyDungeonRootDirectory + "UI/LabelsChest.png",
	undefined, false, !(KDMMLabels_Chest && KDToggles.MMLabels),
	KDBaseBlack, undefined, undefined, {zIndex: zIndex, alpha: 0}); ii++;
	DrawButtonKDEx("minimapLabelsShrine", (_bdata) => {
		KDMMLabels_Shrine = !KDMMLabels_Shrine;
		KDRedrawMM = 2;
		KDUpdateMinimapTarget(true);
		return true;
	}, true, MinimapX, starty + ii*spacing, 46, 46,
	"", KDButtonColor, KinkyDungeonRootDirectory + "UI/LabelsShrine.png",
	undefined, false, !(KDMMLabels_Shrine && KDToggles.MMLabels),
	KDBaseBlack, undefined, undefined, {zIndex: zIndex, alpha: 0}); ii++;
	DrawButtonKDEx("minimapLabelsOther", (_bdata) => {
		KDMMLabels_Other = !KDMMLabels_Other;
		KDRedrawMM = 2;
		KDUpdateMinimapTarget(true);
		return true;
	}, true, MinimapX, starty + ii*spacing, 46, 46,
	"", KDButtonColor, KinkyDungeonRootDirectory + "UI/LabelsOther.png",
	undefined, false, !(KDMMLabels_Other && KDToggles.MMLabels),
	KDBaseBlack, undefined, undefined, {zIndex: zIndex, alpha: 0}); ii++;
}

let KDMMLabels_Chest = true;
let KDMMLabels_Shrine = true;
let KDMMLabels_Other = true;

function KDDrawMinimap(MinimapX: number, MinimapY: number, ZoomIcons: boolean = true) {
	let zIndex = (KDExpandMinimap || MouseIn(MinimapX, MinimapY, KDMinimapWidth()+21, KDMinimapHeight()+21)) ? 150 : 90;
		
	if (kdminimap.visible && ZoomIcons && KDToggles.ShowZoom && !KDExpandMinimap && !KinkyDungeonMessageToggle) {
		DrawButtonKDEx("mainZoomIn", () => {
			KDChangeZoom(-1);
			return true;
		}, true, MinimapX - 50, 
		MinimapY, 42, 42, undefined, KDBaseWhite,
		KinkyDungeonRootDirectory + "UI/ZoomIn.png", undefined, false, true, undefined, undefined, undefined, {
			zIndex: zIndex - 1,
		});
		DrawButtonKDEx("mainZoomOut", () => {
			KDChangeZoom(1);
			return true;
		}, true, MinimapX - 50, 
		MinimapY + 48, 42, 42, undefined, KDBaseWhite,
		KinkyDungeonRootDirectory + "UI/ZoomOut.png", undefined, false, true, undefined, undefined, undefined, {
			zIndex: zIndex - 1,
		});
	}
	if (kdminimap.visible) {
		if (KDExpandMinimap) {
			KDDrawMMButtons(MinimapX, MinimapY, zIndex);
			KDDrawRightMMButtons(MinimapX, MinimapY, zIndex, KDMinimapWidth()+21);
		}
		kdminimap.zIndex = zIndex - 1;

		// Dummy button to prevent clicks from moving the player inadvertently
		DrawButtonKDEx("minimapdummy", (_bdata) => {
			KDExpandMinimap = !KDExpandMinimap;
			return true;
		}, true, MinimapX-10, MinimapY-10, KDMinimapWidth()+21, KDMinimapHeight()+21, "", KDButtonColor, undefined, undefined, false, true,
		KDBaseBlack, undefined, undefined, {zIndex: zIndex-2, alpha: 0., hotkey: KDHotkeyToText(KinkyDungeonKeyMap[0]), hotkeyPress: KinkyDungeonKeyMap[0]});

		if (KDMinimapWCurrent != KDMinimapWTarget || KDMinimapHCurrent != KDMinimapHTarget) {
			KDRedrawMM = 2;
		}
		KDMinimapWCurrent = (KDMinimapWTarget + KDUISmoothness * KDMinimapWCurrent)/(1 + KDUISmoothness);
		KDMinimapHCurrent = (KDMinimapHTarget + KDUISmoothness * KDMinimapHCurrent)/(1 + KDUISmoothness);

		// Snap when close or skipping smooth transition
		if (Math.abs(KDMinimapWCurrent - KDMinimapWTarget) < 5) KDMinimapWCurrent = KDMinimapWTarget;
		if (Math.abs(KDMinimapHCurrent - KDMinimapHTarget) < 5) KDMinimapHCurrent = KDMinimapHTarget;



		let escapeMethod = KDGetEscapeMethod(MiniGameKinkyDungeonLevel);
		let escape = KDCanEscape(escapeMethod);
		let escapeText = KDGetEscapeMinimapText(escapeMethod)?.split(/\||\\n|\n/);
		if (escapeText) {
			let spacing = 17;
			let II = -(escapeText.length - 1);
			for (let s of escapeText) {
				DrawTextFitKD(s, kdminimap.x + KDMinimapWCurrent/2, kdminimap.y + KDMinimapHCurrent - 12 + II++ * spacing, 0.75 * KDMinimapWCurrent,
				escape ? KDBaseMint : KDBaseRed, KDTextGray0, 16, "center", zIndex + 1);
			}
		}

	}
	kdminimap.x = MinimapX;
	kdminimap.y = MinimapY;
}
interface drawPMIconsData {
	player: entity,
	PM: entity,
	barHeight: number,
	PartyX: number,
	PartyY: number,
	PartyDy: number,
	zIndex: number,
	TopRightPri: number,
	TopLeftPri: number,
	BottomRightPri: number,
	BottomLeftPri: number,
	canRemove: boolean
}
/**
 * Draws the party member display
 * @param {number} PartyX
 * @param {number} PartyY
 * @param {object[]} tooltips
 */
function KDDrawPartyMembers(PartyX: number, PartyY: number, tooltips: object[]) {
	if (KDGameData.Party && KinkyDungeonDrawState == "Game") {
		let PartyDy = 72;
		let PartyPad = 8;
		let barHeight = 10;
		let zIndex = KDToggleShowAllBuffs ? 149 : 152;

		let drawIcons = (PM, PartyX, PartyY, PartyDy) => {
			let data: drawPMIconsData = {
				player: KDPlayer(),
				PM: PM,
				barHeight: barHeight,
				PartyX: PartyX,
				PartyY: PartyY,
				PartyDy: PartyDy,
				zIndex: zIndex,
				TopRightPri: -1,
				TopLeftPri: -1,
				BottomRightPri: -1,
				BottomLeftPri: -1,
				canRemove: KDCanRemovePartyMember(KDPlayer(), PM.id)
			}
			KinkyDungeonSendEvent("drawPMIcons", data);
			if (KDGameData.MistressID == PM.id && data.TopRightPri < 0) {
				KDDraw(kdstatusboard, kdpixisprites, "PM" + PM.id + ",Domme", 
					KinkyDungeonRootDirectory + "UI/HeartShil.png",
					PartyX + PartyDy - 18, PartyY + barHeight, undefined, undefined, undefined, {
							zIndex: data.zIndex + 3,
							tint: 0x999999
						}
				);
			}
			if (!data.canRemove && data.TopLeftPri < 0) {
				KDDraw(kdstatusboard, kdpixisprites, "PM" + PM.id + ",Lock", 
					KinkyDungeonRootDirectory + "UI/LockShil.png",
					PartyX, PartyY + barHeight, undefined, undefined, undefined, {
							zIndex: data.zIndex + 3,
							tint: 0x999999
						}
				);
			}
		};

		for (let i = 0; i < KDGameData.Party.length; i++) {
			let PM = KinkyDungeonFindID(KDGameData.Party[i].id);
			if (PM) {
				let PMForTooltip = PM; // SCOPE ISSUES
					let player = KDPlayer();
				KDDrawEnemySprite(kdstatusboard, PM, 
					PartyX/PartyDy, PartyY/PartyDy, 
					0, 0, true, zIndex + 2, "PM", PartyDy);
				KinkyDungeonBarTo(kdstatusboard, PartyX, PartyY,
					PartyDy, barHeight, PM.visual_hp / PM.Enemy.maxhp * 100, KDBaseMint, KDBaseRed, undefined, undefined, undefined, undefined, undefined, zIndex + 0.05);

				drawIcons(PM, PartyX, PartyY, PartyDy);
				
				let selected = (PM.buffs?.AllySelect?.duration > 0);

				DrawButtonKDExTo(kdstatusboard, "PM" + i + "click", (_bdata) => {
					KDSendInput("select", {enemy: PMForTooltip});
					return true;
				}, true, PartyX, PartyY, PartyDy, PartyDy, "", KDButtonColor, undefined, undefined, false, !selected,
				KDBaseBlack, undefined, undefined, {zIndex: zIndex - 0.1,});

				if (selected) {
					DrawButtonKDExTo(kdstatusboard, "PM" + i + "remove", (_bdata) => {
						KDSendInput("cancelParty", {enemy: PMForTooltip, player: player});
						return true;
					}, true, PartyX + 170, PartyY, 38, 38, "", KDButtonColor, KinkyDungeonRootDirectory + "UI/X.png", undefined, false, false,
					KDBaseBlack, undefined, undefined, {zIndex: zIndex,});
					DrawButtonKDExTo(kdstatusboard, "PM" + i + "come", (_bdata) => {
						KDSendInput("onMe", {enemy: PMForTooltip, player: player});
						return true;
					}, true, PartyX + 90, PartyY, 38, 38, "", KDButtonColor, KinkyDungeonRootDirectory + ((!KDEnemyHasFlag(PM, "NoFollow")) ? "UI/Recall.png" : "UI/Disperse.png"), undefined, false, false,
					KDBaseBlack, undefined, undefined, {zIndex: zIndex,});

					DrawButtonKDExTo(kdstatusboard, "PM" + i + "choose", (_bdata) => {
						KDSendInput("selectOnly", {enemy: PMForTooltip});
						return true;
					}, true, PartyX + 130, PartyY, 38, 38, "", KDButtonColor, KinkyDungeonRootDirectory + "UI/Select.png", undefined, false, false,
					KDBaseBlack, undefined, undefined, {zIndex: zIndex,});
				}

				if (MouseIn(PartyX, PartyY, PartyDy, PartyDy)
					&& KDLastHoverButton?.name == "PM" + i + "click"
					&& (!KDGameData.CurrentDialog || KDGetSpeaker()?.id != PM?.id)) {
					tooltips.push((offset: number) => KDDrawEnemyTooltip(PMForTooltip, offset, false));
				}

			} else {
				PM = KDGameData.Party[i];
				if (PM) {
					let PMForTooltip = PM; // SCOPE ISSUES
					let player = KDPlayer();
					KDDrawEnemySprite(kdstatusboard, PM, 
						PartyX/PartyDy, PartyY/PartyDy, 0, 0, true, 
						zIndex + 2, "PM", PartyDy);
					KDDraw(kdstatusboard, kdpixisprites, "pmFailFind" + PM.id, 
						KinkyDungeonRootDirectory + "UI/NPCJail.png",
						PartyX, PartyY, PartyDy, PartyDy, undefined, {
							zIndex: zIndex + 1,
							alpha: 0.5,
						},
					);
					KinkyDungeonBarTo(kdstatusboard, PartyX, PartyY,
						PartyDy, 10, PM.visual_hp / PM.Enemy.maxhp * 100, KDBaseMint, KDBaseRed, undefined, undefined, undefined, undefined, undefined, zIndex + 0.05);

					drawIcons(PM, PartyX, PartyY, PartyDy);

					let selected = (PM.buffs?.AllySelect?.duration > 0);

					DrawButtonKDExTo(kdstatusboard, "PM" + i + "click", (_bdata) => {
						KDSendInput("select", {enemy: PMForTooltip});
						return true;
					}, true, PartyX, PartyY, PartyDy, PartyDy, "", KDButtonColor, undefined, undefined, false, !selected,
					KDBaseBlack, undefined, undefined, {zIndex: zIndex - 0.1,});

					if (selected) {
						DrawButtonKDExTo(kdstatusboard, "PM" + i + "remove", (_bdata) => {
							KDSendInput("cancelParty", {enemy: PMForTooltip, player: player});
							return true;
						}, true, PartyX + 170, PartyY, 38, 38, "", KDButtonColor, KinkyDungeonRootDirectory + "UI/X.png", undefined, false, false,
						KDBaseBlack, undefined, undefined, {zIndex: zIndex,});

					}

					if (MouseIn(PartyX, PartyY, PartyDy, PartyDy)
						&& KDLastHoverButton?.name == "PM" + i + "click") {
						tooltips.push((offset: number) => KDDrawEnemyTooltip(PMForTooltip, offset, false));
					}
				}

			}
			if (PM) {
				FillRectKD(
					kdstatusboard,
					kdpixisprites,
					"bgPM" + PM.id,
					{
						Left: PartyX,
						Top: PartyY,
						Width: PartyDy,
						Height: PartyDy,
						Color: KDPMColor,
						alpha: 0.9,
						zIndex: zIndex - 0.1,
					}
				);
				DrawRectKD(
					kdstatusboard,
					kdpixisprites,
					"bgPMb" + PM.id,
					{
						Left: PartyX,
						Top: PartyY,
						Width: PartyDy,
						Height: PartyDy,
						Color: KDBorderColor,
						alpha: 0.9,
						zIndex: zIndex - 0.09,
					}
				);
			}
			PartyY += PartyDy + PartyPad;
		}
	}
}

interface statInfo {text: string, icon?: string, overIcon?: string, count?: string, category: string, priority?: number, color: string, bgcolor: string, countcolor?: string, buffData?: any, click?: string, buffid?: string, flashing?: boolean};

function KDGetStatsWeaponCast() {
	let statsDraw: Record<string, statInfo> = {};


	if (KinkyDungeonPlayerDamage) {
		let accuracy = KinkyDungeonGetEvasion();
		let crit = KinkyDungeonGetCrit(accuracy, KinkyDungeonPlayerDamage, undefined, KinkyDungeonPlayerDamage);
		let bindcrit = KinkyDungeonGetBindCrit(accuracy, KinkyDungeonPlayerDamage, undefined, KinkyDungeonPlayerDamage);
		//if (accuracy != 1.0) {
		let weapon = KinkyDungeonWeapons[KinkyDungeonPlayerWeapon] || KinkyDungeonPlayerDamage;
		statsDraw.accuracy = {
			text: TextGet("KinkyDungeonAccuracy") + Math.round(accuracy * 100) + "%, " + TextGet("KinkyDungeonCrit") + Math.round(crit * 100) + "%, " + TextGet("KinkyDungeonBindCrit") + Math.round(bindcrit * 100) + "%",
			count: Math.round(accuracy * 100) + "%",
			icon: "infoAccuracy",//accuracy > weapon.chance * 1.01 ? "infoAccuracyBuff" : (accuracy < weapon.chance * 0.99 ? "infoAccuracyDebuff" : "infoAccuracy"),
			countcolor: accuracy > weapon.chance * 1.01 ? "#c4efaa" : (accuracy < weapon.chance * 0.99 ? KDBaseRed : KDBaseWhite),
			category: "info", color: KDBaseWhite, bgcolor: KDBaseBlack, priority: 10
		};
		//}
	}
	//if (KinkyDungeonMiscastChance > 0) {
	statsDraw.miscast = {
		text: TextGet("StatMiscastChance") + Math.round(KinkyDungeonMiscastChance * 100) + "%",
		count: Math.round(KinkyDungeonMiscastChance * 100) + "%",
		icon: "infoMiscast",
		countcolor: KinkyDungeonMiscastChance > 0 ? KDBaseRed : KDBaseWhite,
		category: "info", color: KDBaseWhite, bgcolor: KDBaseBlack, priority: 9
	};
	return statsDraw;
}

function KDProcessBuffIcons(minXX: number, minYY: number, side: boolean = false) {
	let statsDraw: Record<string, statInfo> = {};

	let accuracy = KinkyDungeonGetEvasion();
	if (KDToggleShowAllBuffs || accuracy < 0.89) {
		if (KinkyDungeonPlayerDamage) {
			let crit = KinkyDungeonGetCrit(accuracy, KinkyDungeonPlayerDamage, undefined, KinkyDungeonPlayerDamage);
			let bindcrit = KinkyDungeonGetBindCrit(accuracy, KinkyDungeonPlayerDamage, undefined, KinkyDungeonPlayerDamage);
			//if (accuracy != 1.0) {
			let weapon = KinkyDungeonWeapons[KinkyDungeonPlayerWeapon] || KinkyDungeonPlayerDamage;
			statsDraw.accuracy = {
				text: TextGet("KinkyDungeonAccuracy") + Math.round(accuracy * 100) + "%, " + TextGet("KinkyDungeonCrit") + Math.round(crit * 100) + "%, " + TextGet("KinkyDungeonBindCrit") + Math.round(bindcrit * 100) + "%",
				count: Math.round(accuracy * 100) + "%",
				icon: "infoAccuracy",//accuracy > weapon.chance * 1.01 ? "infoAccuracyBuff" : (accuracy < weapon.chance * 0.99 ? "infoAccuracyDebuff" : "infoAccuracy"),
				countcolor: accuracy > weapon.chance * 1.01 ? "#c4efaa" : (accuracy < weapon.chance * 0.99 ? KDBaseRed : KDBaseWhite),
				category: "info", color: KDBaseWhite, bgcolor: KDBaseBlack, priority: 10
			};
			//}
		}
	}
	//if (KinkyDungeonMiscastChance > 0) {
	if (KDToggleShowAllBuffs || KinkyDungeonMiscastChance > 0) {
		statsDraw.miscast = {
			text: TextGet("StatMiscastChance") + Math.round(KinkyDungeonMiscastChance * 100) + "%",
			count: Math.round(KinkyDungeonMiscastChance * 100) + "%",
			icon: "infoMiscast",
			countcolor: KinkyDungeonMiscastChance > 0 ? KDBaseRed : KDBaseWhite,
			category: "info", color: KDBaseWhite, bgcolor: KDBaseBlack, priority: 9
		};
	}

	
	if (KDToggleShowAllBuffs || KDToggles.ShowDefensiveStats) {
		let evasion = KinkyDungeonPlayerEvasion();
		let block = KinkyDungeonPlayerBlock();

		statsDraw.evasion = {
			text: TextGet("StatEvasion")
				.replace("Percent", ("") + Math.round((1 - evasion) * 100))
				.replace("EVASIONSUM", ("") + Math.round((KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "Evasion")) * 100))
				.replace("EVASIONPENALTY", ("") + Math.round(KDPlayerEvasionPenalty() * -100)),
			count: ("") + Math.round((1 - evasion) * 100) + "%",
			icon: "infoEvasion",
			countcolor: evasion < 1 ? "#65d45d" : (evasion == 1 ? KDBaseWhite : KDBaseRed),
			category: "info", color: KDBaseWhite, bgcolor: KDBaseBlack, priority: 8
		};
		//}
		
		statsDraw.block = {
			text: TextGet("StatBlock")
				.replace("Percent", ("") + Math.round((1 - block) * 100))
				.replace("BLOCKSUM", ("") + Math.round((KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "Block")) * 100))
				.replace("BLOCKPENALTY", ("") + Math.round(KDPlayerBlockPenalty() * -100)),
			count: ("") + Math.round((1 - block) * 100) + "%",
			icon: "infoBlock",
			countcolor: block < 1 ? "#65d45d" : (block == 1 ? KDBaseWhite : KDBaseRed),
			category: "info", color: KDBaseWhite, bgcolor: KDBaseBlack, priority: 8
		};
		//}
	}
		
		//}
		
		

	if (KDGameData.KneelTurns > 0) {
		statsDraw.lowbalance = {
			text: TextGet("KinkyDungeonStatKnockedDown"),
			icon: "infoKnockedDown",
			flashing: true,
			category: "status", color: KDBaseWhite, bgcolor: KDBaseBlack, priority: -50
		};
	} else
	if (KDGameData.Balance < 0.5) {
		statsDraw.lowbalance = {
			text: TextGet("KinkyDungeonStatLowBalance"),
			icon: "infoLowBalance",
			flashing: true,
			category: "status", color: KDBaseWhite, bgcolor: KDBaseBlack, priority: -50
		};
	}




	let jailstatus = "KinkyDungeonPlayerNotJailed";
	if (KDGameData.PrisonerState == 'jail') {
		jailstatus = "KinkyDungeonPlayerJail";
	} else if (KDGameData.PrisonerState == 'parole') {
		jailstatus = "KinkyDungeonPlayerParole";
	} else if (KDGameData.PrisonerState == 'chase') {
		jailstatus = "KinkyDungeonPlayerChase";
	}
	if (jailstatus == "KinkyDungeonPlayerJail") {
		statsDraw.jail = {
			text: TextGet(jailstatus),
			icon: "infoJailPrisoner",
			category: "help", color: KDBaseWhite, bgcolor: KDBaseBlack, priority: 12
		};
	} else if (jailstatus == "KinkyDungeonPlayerParole") {
		statsDraw.jail = {
			text: TextGet(jailstatus),
			icon: "infoJailSubmissive",
			category: "help", color: KDBaseWhite, bgcolor: KDBaseBlack, priority: 12
		};
	} else if (jailstatus == "KinkyDungeonPlayerChase") {
		statsDraw.jail = {
			text: TextGet(jailstatus),
			icon: "infoJailPrisoner",
			category: "help", color: KDBaseWhite, bgcolor: KDBaseBlack, priority: 12
		};
	}

	/*if (KDToggleShowAllBuffs) {
		let escape = KDCanEscape(KDGetEscapeMethod(MiniGameKinkyDungeonLevel));
		statsDraw.key = {
			text: TextGet(escape ? "StatKeyEscapeKey" : "StatKeyEscapeNoKey"),
			icon: escape ? "infoKey" : "infoNoKey",
			category: "help", color: KDBaseWhite, bgcolor: KDBaseBlack, priority: 5
		};
	}*/




	if (KinkyDungeonIsHandsBound(false, true)) {
		statsDraw.b_hands = {text: TextGet("KDStatHands"), category: "status", icon: "boundHands", color: KDBaseRed, bgcolor: "#333333", priority: 10};
	} else {
		if (KDHandBondageTotal() > 0)
			statsDraw.b_hands = {text: TextGet("KDStatHandsPartial"), category: "status", icon: "boundHandsPartial", color: KDBaseRed, bgcolor: "#333333", priority: 10};
		else if (KDToggleShowAllBuffs)
			statsDraw.b_hands = {text: TextGet("KDStatFreeHands"), category: "status", icon: "status/freeHands", color: KDBaseNeon, bgcolor: "#333333", priority: 10};
	}
	if (KinkyDungeonIsArmsBound(false, false)) {
		statsDraw.b_arms = {text: TextGet("KDStatArms"), category: "status", icon: "boundArms", color: KDBaseRed, bgcolor: "#333333", priority: 11};
	} else if (KDToggleShowAllBuffs) {
		statsDraw.b_arms = {text: TextGet("KDStatFreeArms"), category: "status", icon: "status/freeArms", color: KDBaseNeon, bgcolor: "#333333", priority: 11};
	}
	let gag = KinkyDungeonGagTotal(false);
	if (gag >= 0.99) {
		statsDraw.b_gag = {text: TextGet("KDStatGagFull"), category: "status", icon: "boundGagFull", color: KDBaseRed, bgcolor: "#333333", priority: 7};
	} else if (gag > 0) {
		statsDraw.b_gag = {text: TextGet("KDStatGag", {
			AMOUNT: Math.round(gag * 100) + "%"
		}), category: "status", icon: "boundGag", color: KDBaseRed, bgcolor: "#333333", priority: 7};
	} else if (KDToggleShowAllBuffs) {
		statsDraw.b_gag = {text: TextGet("KDStatFreeMouth"), category: "status", icon: "status/freeMouth", color: KDBaseNeon, bgcolor: "#333333", priority: 7};
	}
	if (KinkyDungeonBlindLevel > 0 || KinkyDungeonStatBlind > 0) {
		statsDraw.b_blind = {text: TextGet("KDStatBlind"), category: "status", icon: "boundBlind", color: KDBaseRed, bgcolor: "#333333", priority: 8};
	} else if (KDToggleShowAllBuffs) {
		statsDraw.b_blind = {text: TextGet("KDStatFreeEyes"), category: "status", icon: "status/freeEyes", color: KDBaseNeon, bgcolor: "#333333", priority: 8};
	}
	if (KDGameData.MovePoints < 0) {
		statsDraw.b_speed = {text: TextGet("KDStatStun"), category: "status", icon: "boundStun", color: KDBaseRed, bgcolor: "#333333", priority: 9, flashing: true};
	} else if (KinkyDungeonSlowLevel > 9) {
		statsDraw.b_speed = {text: TextGet("KDStatSpeedImmobile"), category: "status", icon: "boundImmobile", color: KDBaseRed, bgcolor: "#333333", priority: 9};
	} else if (KinkyDungeonSlowLevel > 3) {
		statsDraw.b_speed = {text: TextGet("KDStatSpeedNoSprint"), category: "status", icon: "boundSlow4", color: KDBaseRed, bgcolor: "#333333", priority: 9};
	}  else if (KinkyDungeonSlowLevel > 2) {
		statsDraw.b_speed = {text: TextGet("KDStatSpeedVerySlow"), category: "status", icon: "boundSlow3", color: KDBaseRed, bgcolor: "#333333", priority: 9};
	} else if (KinkyDungeonSlowLevel == 2) {
		statsDraw.b_speed = {text: TextGet("KDStatSpeedSlow"), category: "status", icon: "boundSlow2", color: KDBaseRed, bgcolor: "#333333", priority: 9};
	} else if (KinkyDungeonSlowLevel > 0) {
		statsDraw.b_speed = {text: TextGet("KDStatSpeedSlightlySlow"), category: "status", icon: "boundSlow1", color: "#e7cf1a", bgcolor: "#333333", priority: 9};
	} else if (KDToggleShowAllBuffs) {
		statsDraw.b_speed = {text: TextGet("KDStatFreeLegs"), category: "status", icon: "status/freeLegs", color: KDBaseNeon, bgcolor: "#333333", priority: 9};
	}

	if (KDGameData.Restriction) {
		statsDraw.b_restriction = {text: TextGet("KDStatRestriction"), category: "status", icon: "restriction", color: KDBaseRed, bgcolor: "#333333", priority: 9,
			count: Math.round(KDGameData.Restriction) + "",
			countcolor: KDBaseRed,
		};
	}

	if (KDToggleShowAllBuffs) {
		
		for (let training of KDTrainingTypes) {
			if (KDTrainingTypeProperties[training] &&
				(!KDTrainingTypeProperties[training].showBuff && !KDToggles.TrainingBuff)
					|| !(KDTrainingTypeProperties[training] && KDTrainingTypeProperties[training].prereq(KDPlayer()))) continue;
			let XPNext = KDGetTrainingXPNext(training, KDPlayer());

			statsDraw["training" + training] = {text: TextGet("KDTrainingLevel" + training)
				.replace("AMNT",
				"" + Math.floor((KDGameData.Training ? (KDGameData.Training[training]?.training_points || 0) : 0)*100))
				.replace("NXT",
				"" + Math.floor((XPNext*100)))
				.replace("LMT",
					"" + Math.floor((
						KDGameData.Training ? (KDGameData.Training[training]?.training_stage || 0) + 1 : 1)*100))
			,
				category: "training", icon: "training/" + training, color: "#2fc6ce", bgcolor: "#333333", priority: 14,
				count: Math.floor(KDGameData.Training ? (KDGameData.Training[training]?.training_stage || 0) : 0) + "",
				countcolor: "#2fc6ce",
				buffData: {training: training},
				click: "Training",


			};
		}

	}




	if (KinkyDungeonBrightnessGet(KinkyDungeonPlayerEntity.x, KinkyDungeonPlayerEntity.y) < KDShadowThreshold) {
		statsDraw.shadow = {text: TextGet("KinkyDungeonPlayerShadow"), icon: "shadow", category: "status", color: "#a3a7c2", bgcolor: "#5e52ff", priority: 1};
		//DrawTextFitKD(TextGet("KinkyDungeonPlayerShadow"), X1, 900 - i * 35, 200, KDTextGray0, "#5e52ff", ); i++;
	}
	let sneak = KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "Sneak", true);
	if (sneak > 2.5) {
		statsDraw.sneak = {text: TextGet("KinkyDungeonPlayerSneak"), category: "status", icon: "invisible", color: "#ceaaed", bgcolor: "#333333", priority: 2};
		//DrawTextFitKD(TextGet("KinkyDungeonPlayerSneak"), X1, 900 - i * 35, 200, KDTextGray0,"#ceaaed"); i++;
	} else {
		let visibility = KinkyDungeonMultiplicativeStat(KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "SlowDetection"));
		if (visibility != 1.0) {
			statsDraw.visibility = {
				text: TextGet("KinkyDungeonPlayerVisibility") + Math.round(visibility * 100) + "%",
				count: Math.round(visibility * 100) + "%",
				icon: "visibility",
				countcolor: visibility < 1 ? "#c4efaa" : KDBaseRed,
				category: "info", color: "#ceaaed", bgcolor: KDTextGray0, priority: 2
			};
			//DrawTextFitKD(TextGet("KinkyDungeonPlayerVisibility") + Math.round(visibility * 100) + "%", X1, 900 - i * 35, 200, KDTextGray0, "#ceaaed"); i++;
		}
	}

	if (KDGameData.Shield > 0) {
		statsDraw.shield = {text: TextGet("KDStatShield"), category: "info", icon: "shield", color: "#88aaff", bgcolor: "#333333", priority: -100,

			count: "" + Math.round(KDGameData.Shield * 10),
			countcolor: KDBaseWhite,
		};
	}
	let help = KinkyDungeonHasAllyHelp() || KinkyDungeonHasGhostHelp();
	if (help) {
		statsDraw.hashelp = {text: TextGet("KinkyDungeonPlayerHelp"), icon: "Help", category: "help", color: KDBaseWhite, bgcolor: "#333333", priority: 5, flashing: true};
		//DrawTextFitKD(TextGet("KinkyDungeonPlayerHelp"), X1, 900 - i * 35, 200, KDBaseWhite, "#333333"); i++;
	} else {
		if (KinkyDungeonGetAffinity(false, "Hook")) {
			statsDraw.helphook = {text: TextGet("KinkyDungeonPlayerHook"), icon: "HelpHook", category: "help", color: KDBaseWhite, bgcolor: "#333333", priority: 5, flashing: true};
			//DrawTextFitKD(TextGet("KinkyDungeonPlayerHook"), X1, 900 - i * 35, 200, KDBaseWhite, "#333333"); i++;
		}
		if (KinkyDungeonGetAffinity(false, "Sharp") && !KinkyDungeonWeaponCanCut(false)) {
			statsDraw.helpsharp = {text: TextGet("KinkyDungeonPlayerSharp"), icon: "HelpSharp", category: "help", color: KDBaseWhite, bgcolor: "#333333", priority: 5};
			//DrawTextFitKD(TextGet("KinkyDungeonPlayerSharp"), X1, 900 - i * 35, 200, KDBaseWhite, "#333333"); i++;
		}
		if (KinkyDungeonGetAffinity(false, "Edge")) {
			statsDraw.helpedge = {text: TextGet("KinkyDungeonPlayerEdge"), icon: "HelpCorner", category: "help", color: KDBaseWhite, bgcolor: "#333333", priority: 5, flashing: true};
			//DrawTextFitKD(TextGet("KinkyDungeonPlayerEdge"), X1, 900 - i * 35, 200, KDBaseWhite, "#333333"); i++;
		}
		if (KinkyDungeonGetAffinity(false, "Sticky")) {
			statsDraw.helpsticky = {text: TextGet("KinkyDungeonPlayerSticky"), icon: "HelpSticky", category: "help", color: KDBaseWhite, bgcolor: "#333333", priority: 5, flashing: true};
			//DrawTextFitKD(TextGet("KinkyDungeonPlayerSticky"), X1, 900 - i * 35, 200, KDBaseWhite, "#333333"); i++;
		}
		if (KinkyDungeonWallCrackAndKnife(false)) {
			statsDraw.helpcrack = {text: TextGet("KinkyDungeonPlayerCrack"), icon: "HelpCrack", category: "help", color: KDBaseWhite, bgcolor: "#333333", priority: 5, flashing: true};
			//DrawTextFitKD(TextGet("KinkyDungeonPlayerSticky"), X1, 900 - i * 35, 200, KDBaseWhite, "#333333"); i++;
		}
	}

	if (KinkyDungeonFlags.has("Quickness") || KDEntityBuffedStat(KDPlayer(), "Quickness")) {
		statsDraw.quickness = {text: TextGet("KinkyDungeonPlayerQuickness"), icon: "quickness", category: "buffs", color: "#e7cf1a", bgcolor: "#333333", priority: 100};
		//DrawTextFitKD(TextGet("KinkyDungeonPlayerQuickness"), X1, 900 - i * 35, 200, "#e7cf1a", "#333333"); i++;
	}

	let aflags = {
		KDDamageHands: true.valueOf,
		KDDamageArms: true.valueOf,
	};
	let adata = {
		flags: aflags,
		buffdmg: 0,
		Damage: KinkyDungeonPlayerDamage,
	};
	KinkyDungeonSendEvent("calcDisplayDamage", adata);
	let stamDiff = (KDAttackCost(undefined, true).orig != KDAttackCost().attackCost);
	if ((KDToggleShowAllBuffs
		|| stamDiff
		|| (KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "AttackDmg") + adata.buffdmg)
	) && KinkyDungeonPlayerDamage) {
		let meleeDamage = (KinkyDungeonPlayerDamage.damage) + KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "AttackDmg") + adata.buffdmg;
		statsDraw.meleeDamage = {
			text: TextGet("KinkyDungeonPlayerDamage")
				.replace("DAMAGEDEALT", "" + Math.round(meleeDamage*10))
				.replace("STMNA", Math.round(-10 * KDAttackCost().attackCost) + "")
				.replace("DAMAGETYPE", TextGet("KinkyDungeonDamageType" + KinkyDungeonPlayerDamage.type)),
			count: Math.round(meleeDamage*10) + (stamDiff ? "/" + Math.round(-10 * KDAttackCost().attackCost) : ""),
			category: "info", color: KDBaseWhite, bgcolor: "#333333", icon: "dmg" + KinkyDungeonPlayerDamage.type, overIcon: "infoDamageMelee", priority: 10.1
		};
	}
	if (KDToggleShowAllBuffs) {
		let armor = KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "Armor");
		if (armor != 0) {
			statsDraw.armor = {text: TextGet("KinkyDungeonPlayerArmor") + Math.round(armor*10), count: (armor > 0 ? "+" : "") + Math.round(armor*10), category: "buffs", icon: "armor", color: "#fca570", bgcolor: "#333333", priority: armor};
			//DrawTextFitKD(TextGet("KinkyDungeonPlayerArmor") + Math.round(armor*10), X2, 900 - i * 25, 200, "#fca570", "#333333"); i++; i++;
		}
		let spellarmor = KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "SpellResist");
		if (spellarmor != 0) {
			statsDraw.spellarmor = {text: TextGet("KinkyDungeonPlayerSpellResist") + Math.round(spellarmor*10), count: (spellarmor > 0 ? "+" : "") + Math.round(spellarmor*10), category: "buffs", icon: "spellarmor", color: "#73efe8", bgcolor: "#333333", priority: spellarmor + 1};
			//DrawTextFitKD(TextGet("KinkyDungeonPlayerSpellResist") + Math.round(spellarmor*10), X2, 900 - i * 25, 200, "#73efe8", "#333333"); i++; i++;
		}
		let restraintblock = KDRestraintBlockPower(KDCalcRestraintBlock(), 10);
		if (KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "RestraintBlock"))
			statsDraw.restraintblock = {
				text: TextGet("StatRestraintBlock")
					.replace("AMNT1", ("") + Math.round((1 - restraintblock) * 100))
					.replace("AMNT2", ("") + Math.round(10 * KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "RestraintBlock")))
					.replace("RESBLKPENALTY", Math.round((1 - KinkyDungeonMultiplicativeStat(KDRestraintBlockPenalty())) * -100) + ("%")),
				count: ("") + Math.round((1 - restraintblock) * 100) + "%",
				icon: "restraintblock",
				countcolor: "#65d45d",
				category: "info", color: KDBaseWhite, bgcolor: KDBaseBlack, priority: 8
			};
		let damageReduction = KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "DamageReduction");
		if (damageReduction > 0) {
			statsDraw.damageReduction = {
				text: TextGet("KinkyDungeonPlayerReduction") + Math.round(damageReduction*10),
				count: "-" + Math.round(damageReduction*10),
				category: "buffs", color: "#73efe8", bgcolor: "#333333", icon: "damageresist", priority: damageReduction * 3
			};
			//DrawTextFitKD(TextGet("KinkyDungeonPlayerReduction") + Math.round(damageReduction*10), X2, 900 - i * 25, 150, "#73efe8", "#333333"); i++; i++;
		}

		let bindAmp = KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "BindAmp");
		if (bindAmp > 0) {
			statsDraw.bindAmp = {
				text: TextGet("KinkyDungeonPlayerBindBuff").replace("PERCENT", Math.round(bindAmp * 100) + "%"),
				count: "+" + Math.round(bindAmp * 100) + "%",
				countcolor: KDBaseWhite,
				icon: "dmgPlus/dmgbind",
				category: "dmg", color: "#ffae70", bgcolor: "#333333", priority: 5 + bindAmp * 20
			};
		}
		let magicResist = KinkyDungeonMultiplicativeStat(KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "magicDamageResist"));
		let meleeResist = KinkyDungeonMultiplicativeStat(KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, "meleeDamageResist"));
		for (let dt of Object.values(KinkyDungeonDamageTypes)) {
			let color = dt.color;
			let type = dt.name;
			let DR = KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, type + "DamageResist");
			let resist = KinkyDungeonMultiplicativeStat(DR);
			let boost = KinkyDungeonGetBuffedStat(KinkyDungeonPlayerBuffs, type + "DamageBuff");
			let melee = KinkyDungeonMeleeDamageTypes.includes(type);
			switch (type) {
				case "melee": boost = KDDamageAmpPerks + KDDamageAmpPerksMelee; break;
				case "magic": boost = KDDamageAmpPerks + KDDamageAmpPerksMagic; break;
				case "spell": boost = KDDamageAmpPerksSpell; break;
			}
			if (resist != 1.0) {
				statsDraw[type + "_resist"] = {
					text: TextGet("KinkyDungeonPlayerDamageResist")
						.replace("DAMAGETYPE", TextGet("KinkyDungeonDamageType" + type).toLocaleLowerCase())
						.replace("DAMAGETYPE", TextGet("KinkyDungeonDamageType" + type).toLocaleLowerCase())
						.replace("DAMAGECATEGORY", TextGet(melee ? "KinkyDungeonDamageTypemelee" : "KinkyDungeonDamageTypemagic").toLocaleLowerCase())
						.replace("PERCENT1", Math.round(resist * (melee ? meleeResist : magicResist) * 100) + "%")
						.replace("PERCENT2", Math.round(DR * 100) + "")
						.replace("PERCENT3", Math.round((melee ? meleeResist : magicResist) * 100) + "%")
						.replace("COUNTPERCENT", (resist > 1 ? '+' : "") + Math.round(resist * 100 - 100) + "%"),
					count: (resist > 1 ? '+' : "") + Math.round(resist * 100 - 100) + "%",
					countcolor: resist < 1 ? "#c4efaa" : KDBaseRed,
					icon: "dmg" + type,
					category: "resist", color: color, bgcolor: "#333333", priority: resist * 10
				};
				//DrawTextFitKD(TextGet("KinkyDungeonPlayerDamageResist").replace("DAMAGETYPE", TextGet("KinkyDungeonDamageType" + type)) + Math.round(resist * 100) + "%", X2, 900 - i * 25, 150, color, "#333333"); i++;
			}

			if (boost != 0) {
				statsDraw[type + "_buff"] = {
					text: TextGet("KinkyDungeonPlayerDamageBuff").replace("DAMAGETYPE", TextGet("KinkyDungeonDamageType" + type)).replace("PERCENT", Math.round(boost * 100) + "%"),
					count: "+" + Math.round(boost * 100) + "%",
					countcolor: KDBaseWhite,
					icon: "dmgPlus/dmg" + type,
					category: "dmg", color: color, bgcolor: "#333333", priority: 5 + boost * 10
				};
				//DrawTextFitKD(TextGet("KinkyDungeonPlayerDamageResist").replace("DAMAGETYPE", TextGet("KinkyDungeonDamageType" + type)) + Math.round(resist * 100) + "%", X2, 900 - i * 25, 150, color, "#333333"); i++;
			}
		}
	}


	if (KinkyDungeonPlugCount > 0) {
		statsDraw.plugs = {
			text: TextGet("KinkyDungeonPlayerPlugged"),
			icon: "Plugged",
			category: "kinky", color: KDBasePink, bgcolor: "#333333", priority: 1,
		};
		//DrawTextFitKD(TextGet("KinkyDungeonPlayerPlugged"), X3, 900 - i * 35, 260, KDBasePink, "#333333"); i++;
		if (KinkyDungeonPlugCount > 1) {
			statsDraw.plugs = {
				text: TextGet("KinkyDungeonPlayerPluggedExtreme"),
				icon: "PluggedFull",
				category: "kinky", color: KDBasePink, bgcolor: "#333333", priority: 2,
			};
			//DrawTextFitKD(TextGet("KinkyDungeonPlayerPluggedExtreme"), X3, 900 - i * 35, 260, KDBasePink, "#333333"); i++;
		}
	}
	if (KinkyDungeonVibeLevel > 0) {
		let locations = KDSumVibeLocations();
		let suff = "";
		if (locations.length == 1 && locations[0] == "ItemVulva") {
			suff = "";
		} else {
			let sum = "";
			if (locations.length > 3)
				sum = TextGet("KinkyDungeonPlayerVibratedLocationMultiple");
			else for (let l of locations) {
				if (sum) sum = sum + ", ";
				sum = sum + TextGet("KinkyDungeonPlayerVibratedLocation" + l);
			}
			suff = ` (${sum})`;
		}
		statsDraw.vibe = {
			text: TextGet("KinkyDungeonPlayerVibrated" + Math.max(0, Math.min(Math.floor(KinkyDungeonVibeLevel), 5))) + suff,
			category: "kinky", color: KDBasePink, bgcolor: "#333333", priority: 11,
			icon: "Vibe" + Math.max(0, Math.min(Math.floor(KinkyDungeonVibeLevel), 5)),
		};
		//DrawTextFitKD(TextGet("KinkyDungeonPlayerVibrated" + Math.max(0, Math.min(Math.floor(KinkyDungeonVibeLevel), 5))) + suff, X3, 900 - i * 35, 260, KDBasePink, "#333333"); i++;
	}
	if (KDGameData.OrgasmStamina > 0) {
		statsDraw.sex = {
			text: TextGet("KinkyDungeonPlayerStatisfied"),
			icon: "Satisfied",
			category: "kinky", color: "#ff88aa", bgcolor: "#333333", priority: 7,
		};
		//DrawTextFitKD(TextGet("KinkyDungeonPlayerStatisfied"), X3, 900 - i * 35, 260, KDBasePink, "#333333"); i++;
	} else if (KDGameData.OrgasmTurns > KinkyDungeonOrgasmTurnsCrave) {
		statsDraw.sex = {
			text: TextGet("KinkyDungeonPlayerEdged", {
				Denial: Math.round(KDEntityBuffedStat(KDPlayer(), "DenialBonus"))
			}),
			icon: "Edged",
			category: "kinky", color: KDBaseRed, bgcolor: "#333333", priority: 7,
		};
		//DrawTextFitKD(TextGet("KinkyDungeonPlayerEdged"), X3, 900 - i * 35, 260, KDBaseRed, "#333333"); i++;
	}
	if (KDGameData.CurrentVibration  && KDGameData.CurrentVibration.denyTimeLeft > 0) {
		statsDraw.deny = {
			text: TextGet("KinkyDungeonPlayerDenied", {
				Denial: Math.round(KDEntityBuffedStat(KDPlayer(), "DenialBonus"))
			}),
			icon: "Denied",
			category: "kinky", color: KDBaseRed, bgcolor: "#333333", priority: 12,
		};
		//DrawTextFitKD(TextGet("KinkyDungeonPlayerDenied"), X3, 900 - i * 35, 260, KDBasePink, "#333333"); i++;
	}

	//KinkyDungeonSelectedBuff = "";

	for (let b of Object.values(KinkyDungeonPlayerBuffs)) {
		if ((b.aura || b.labelcolor) && b.duration > 0 && !b.hide) {
			let count = b.maxCount > 1 ? b.maxCount - (b.currentCount ? b.currentCount : 0) : 0;
			let pri = 0;
			if (b.duration) pri += Math.min(90, b.duration);
			if (count) pri += Math.min(10, count);
			
			KinkyDungeonSelectedBuff = b.id;
			KinkyDungeonSelectedBuffEntity = KDPlayer();
			
			// Compat with old formatting
			let t = TextGet(HasText("KDBuffDesc_" + (b.desc || b.id)) ? "KDBuffDesc_" + (b.desc || b.id) : ("KinkyDungeonBuff" + (b.desc || b.id)), {
				PowerInt: Math.round(b.power),
				Power: Math.round(b.power * 100) / 100
			}) + (count ? ` ${count}/${b.maxCount}` : "")
				+ ((b.duration >= 1 && b.duration < 1000) ? ` (${b.duration})` : "");
			if (b.buffTextReplace) {
				for (let replace of Object.entries(b.buffTextReplace)) {
					t = t.replace(replace[0], (replace as [string , string])[1]);
				}
			}

			if (HasText("KDBuffName_" + (b.desc || b.id)) && TextGet("KDBuffName_" + (b.desc || b.id))) {
				t = TextGet("KDBuffName_" + (b.desc || b.id)) + ": " + t;
			}
			statsDraw[b.id] = {
				text: t,
				count: (b.text ? b.text :
					b.type == "Shield" ? (`${Math.round(b.power*10)} (${b.duration})`) :
					(b.textPower ? (`${Math.round(b.power)}`) :
					(((count ? `${count}/${b.maxCount}` : "") + ((b.duration > 1 && b.duration < 1000) ? ((count ? " " : "") + `${b.duration}`) : ""))))) + 
					(b.textSuff || ""),
				icon: (KDBuffSprites[b.id] || b.buffSprite) ? "buff/buff" + (b.buffSpriteSpecific || b.id) : undefined,
				//countcolor: b.aura ? b.aura : b.labelcolor,
				category: "buffs", color: b.aura ? b.aura : b.labelcolor, bgcolor: "#333333", priority: pri,
				buffid: b.id,
				flashing: b.flashing,
				click: b.click,
			};
		}

	}

	if (KDToggleShowAllBuffs)
		for (let perk of KinkyDungeonStatsChoice.keys()) {
			if (KDPerkIcons[perk] && KDPerkIcons[perk]()) {
				statsDraw["p" + perk] = {
					text: TextGet("KinkyDungeonStatDesc" + KinkyDungeonStatsPresets[perk].id),
					count: KDPerkCount[perk] ? KDPerkCount[perk]() : undefined,
					icon: "perk/perk" + perk,
					//countcolor: b.aura ? b.aura : b.labelcolor,
					category: "perk", color: KDBaseWhite, bgcolor: "#333333", priority: 0,
				};
			}
		}

	KinkyDungeonSendEvent("drawBuffIcons", {stats: statsDraw});

	KDDrawBuffIcons(minXX, minYY, statsDraw, side);
}

let KDSideBuffBarRightX = 566;
let KDSideBuffBarBottomY = 350;
let KDSideBuffBarBottomMaxY = 700;

function KDDrawBuffIcons(minXX: number, minYY: number, statsDraw: Record<string, statInfo>, side: boolean) {
	// Draw the buff icons
	let II = 0;
	let spriteSize = 46;
	if (side) KDSideBuffBarRightX = minXX + spriteSize + 10;
	let sorted = Object.values(statsDraw).sort((a, b) => {
		return (b.priority + KDStatsOrder[b.category]) - (a.priority + KDStatsOrder[a.category]);
	});
	let maxXX = minXX + 800;
	let maxYY = minYY + KDSideBuffBarBottomMaxY;
	if (side) {
		let shrink = KDGetPlayerPoseProperty("shrinkSideBuffBar");
		if (shrink) maxYY = Math.max(minYY, Math.min(maxYY, 1000 - shrink - spriteSize));
		KDSideBuffBarBottomY = maxYY + Math.ceil(spriteSize/2);
	}
	let YY = minYY;
	let textWidth = 44;
	let XX = minXX;
	let XXspacing = spriteSize + 1;
	let YYspacing = spriteSize + 1;
	let currCategory = "";
	let tooltip = false;
	let tooltipY = side ? 25 : 800;

	//if (Object.values(statsDraw).length > 0 || KDToggleShowAllBuffs)
	if (DrawButtonKDEx("toggleShowAllBuffs", (_bdata) => {
		KDToggleShowAllBuffs = !KDToggleShowAllBuffs;
		return true;
	}, true,
	side ? (minXX - 5) : (minXX - 5 - spriteSize), side ? (minYY - 80) : (minYY - 26), side ? (spriteSize + 15) : (spriteSize + 5), side ? (spriteSize + 15) : (spriteSize + 10), undefined, KDBaseWhite, //  + 0.8*spriteSize
	KinkyDungeonRootDirectory + (side ? "Buffs/BuffDotsSide.png" : "Buffs/BuffDots.png"), undefined, false, true, undefined, undefined, true,
	{
		zIndex: 10,
		hotkey: KDHotkeyToText(KinkyDungeonKeyToggle[11]),
		hotkeyPress: KinkyDungeonKeyToggle[11],
	})) {
		DrawTextFitKD(TextGet("KDExpandBuffs"), side ? (minXX + 70) : minXX, tooltipY, 1000, KDBaseWhite, KDBaseBlack, 22, (!side) ? "right" : "left", 160, 1.0, 8);
		tooltip = true;
	}

	let reset = false;
	let resetX = () => {
		XX = minXX;
		reset = true;
	};
	let resetY = () => {
		YY = minYY;
		reset = true;
	};
	resetX();
	resetY();
	reset = false;

	for (let stat of sorted) {
		if (side) {
			if ((YY > minYY) && (KDStatsSkipLine[currCategory] || KDStatsSkipLineBefore[stat.category]) && currCategory != stat.category) {

				if (KDToggleShowAllBuffs) {
					resetY();
					XX += XXspacing;
				}
			}
		} else {
			if (((!KDMinBuffX && XX > minXX) || (KDMinBuffX && XX > KDMinBuffX)) && 
				(KDStatsSkipLine[currCategory] || KDStatsSkipLineBefore[stat.category]) && currCategory != stat.category) {

				if (KDToggleShowAllBuffs) {
					resetX();
					YY -= YYspacing;
				}
			}
		}


		currCategory = stat.category;

		if (stat.count)
			DrawTextFitKDTo(kdstatusboard, stat.count, XX + spriteSize/2, YY + spriteSize/2 - 10, textWidth, stat.countcolor || KDBaseWhite, KDBaseBlack,
				16, undefined, 151.1, undefined, 5);

		if (!tooltip && MouseIn(XX, YY - Math.ceil(spriteSize/2), spriteSize, spriteSize)
			&& !KinkyDungeonShowInventory) {
			
			
			let params = KDGetGenericDialogueParams(KDPlayer(), null);
			let size = RetDrawTextFitKD(TextProvider.applyTemplate(stat.text, params), side ? XX + 100 : minXX, side ? YY : tooltipY, 1000, stat.color,
				KDBaseBlack, 22, "left", 160, 1.0, 8).x;
			FillRectKD(kdcanvas, kdpixisprites, "buffttDesc", {
				Left: (side ? XX + 100 : minXX) - 10,
				Top: (side ? YY : tooltipY) - 25,
				Width: size + 20,
				Height: 48,
				Color: "#030303",
				zIndex: 159,
				alpha: 0.92,
			});
			
			tooltip = true;
			if (stat.click) {
				DrawButtonKDEx("statHighlight" + II, (_bdata) => {
					KDSendInput("buffclick", {
						click: stat.click,
						buff: stat.buffid,
						data: stat.buffData
					});
					return true;
				}, true,
				XX, YY - Math.ceil(spriteSize/2), spriteSize, spriteSize, undefined, KDBaseWhite,
				undefined, undefined, false, true, undefined, undefined, undefined,
				{
					zIndex: 10,
				});
			}
		}

		KDDraw(kdstatusboard, kdpixisprites, "stat" + II, KinkyDungeonRootDirectory + "Buffs/" + (stat.icon || "buff/buff") + ".png",
			XX, YY - Math.ceil(spriteSize/2), spriteSize, spriteSize, undefined, {
				zIndex: 151,
				alpha: (stat.flashing && (KDAnimSpeed)) ? (((((performance.now() * (KDAnimSpeed)) % (2000)) > ((performance.now() * (KDAnimSpeed)) % 1000)) ? (1.0 - ((performance.now() * (KDAnimSpeed)) % 1000 / 1000)) : ((performance.now() * (KDAnimSpeed)) % 1000 / 1000)) + 0.3) : 1.0
			});

		if (stat.overIcon) {
			KDDraw(kdstatusboard, kdpixisprites, "statover" + II, KinkyDungeonRootDirectory + "Buffs/" + (stat.overIcon) + ".png",
				XX, YY - Math.ceil(spriteSize/2), spriteSize, spriteSize, undefined, {
					zIndex: 151.05,
					alpha: (stat.flashing && (KDAnimSpeed)) ? (((((performance.now() * (KDAnimSpeed)) % (2000)) > ((performance.now() * (KDAnimSpeed)) % 1000)) ? (1.0 - ((performance.now() * (KDAnimSpeed)) % 1000 / 1000)) : ((performance.now() * (KDAnimSpeed)) % 1000 / 1000)) + 0.3) : 1.0
				});
		}

		if (side) {
			KDSideBuffBarRightX = Math.max(KDSideBuffBarRightX, XX + spriteSize);
			YY += XXspacing;
			if (YY > maxYY) {
				if (KDToggleShowAllBuffs || (KDToggles.ExtraBuffRow && !reset)) {
					resetY();
					XX += XXspacing;
				} else {
					break;
				}
			}
		} else {
			XX += XXspacing;
			if (XX > maxXX) {
				if (KDToggleShowAllBuffs || (KDToggles.ExtraBuffRow && !reset)) {
					resetX();
					YY -= YYspacing;
				} else {
					break;
				}
			}
		}

		II++;
	}
}

let KDLastStruggleTypeTooltip = "";

function KDDrawStruggleGroups() {
	let i = 0;
	// Draw the struggle buttons if applicable
	KinkyDungeonDrawStruggleHover = false;
	if (!currentHighlightedItemNoReset) {
		currentDrawnSG = null;
		currentHighlightedItem = null;
	} else {
		currentHighlightedItemNoReset = false;
	}
	
	KDStruggleGroupHighlightedItem = null;
	if (KDStruggleDrawMode != KDDrawStruggleEnum.FULL && !KDShowQuickInv() &&
		(((KDStruggleDrawMode > 0 && KDStruggleDrawMode != KDDrawStruggleEnum.NONE) ||
		((currentHighlightedItem) || MouseIn(0, 0, 500, 1000))) && KinkyDungeonStruggleGroups))
		for (let sg of KinkyDungeonStruggleGroups) {
			let ButtonWidth = 48;
			let x = 5 + ((!sg.left) ? (490 - ButtonWidth) : 0);
			let y = 6 + sg.y * (ButtonWidth + 3); // Originally 46

			let item = KinkyDungeonGetRestraintItem(sg.group);
			let drawLayers = 0;

			let MY = 200;
			let surfaceItems = [];
			let dynamicList = [];
			let noRefreshlists = false;



			i = 0;

			let StruggleType = KDLastStruggleTypeTooltip;

			let renderedButtons = false;
			let renderButtons = () => {
				if (item && (
					((currentHighlightedItem && KDRestraint(currentHighlightedItem).Group == sg.group)
					|| (!currentHighlightedItem && MouseIn(((!sg.left) ? (260) : 0), 
					y, 
					500, (ButtonWidth))))
					|| KDStruggleDrawMode == KDDrawStruggleEnum.NONE
					|| KDStruggleDrawMode == KDDrawStruggleEnum.STRUGGLE)) {

					renderedButtons = true;
					//let r = KDRestraint(item);

					if (!KinkyDungeonDrawStruggleHover) {
						KinkyDungeonDrawStruggleHover = true;
					}
					let dataget: KDStruggleButtonGetData = {
						StruggleType: StruggleType,
						x: x,
						y: y,
						ButtonWidth: ButtonWidth,
						sg: sg,
						item: item,
					};

					let buttons = KDGetStruggleButtons(dataget);

					if (KinkyDungeonControlsEnabled())
						for (let button_index = 0; button_index < buttons.length; button_index++) {
							if (!KinkyDungeonFlags.get("tut_restrainthover")) {
								KinkyDungeonSetFlag("tut_restrainthover", -1);
								KinkyDungeonSendTextMessage(10, TextGet("KDTut_RestraintContext2"), KDTutorialColor, 10);
								KinkyDungeonSendTextMessage(10, TextGet("KDTut_RestraintContext"), KDTutorialColor, 10);
							}

							let btn = buttons[sg.left ? button_index : (buttons.length - 1 - button_index)];

							let data: KDStruggleButtonData = {
								btn: btn,
								button_index: button_index,
								...dataget
							};


							if (KDStruggleButtons[btn]) {
								i = KDStruggleButtons[btn](data, i, false, KDPlayer(), KDPlayer()).i;
							}
							dataget.StruggleType = data.StruggleType;
							StruggleType = data.StruggleType;
						}
				}
			};

			let stackDrawn = 0;
			let blocked = false;
			let highlightSG = ((currentHighlightedItem && KDRestraint(currentHighlightedItem).Group == sg.group)
				|| (!currentHighlightedItem && MouseIn(((!sg.left) ? (260) : 0), y, 500, (ButtonWidth+3))));

			if (item) {
				surfaceItems = KDDynamicLinkListSurface(item);
				dynamicList = KDDynamicLinkList(item, true);



				let ret = KDDrawScrollableItemList(x + 3, y + 5, ButtonWidth, 
					ButtonWidth * (
						(KDStruggleDrawMode != KDDrawStruggleEnum.MOST
							|| highlightSG
						) ? (KDScrollableStruggleSectionNum + (
							KDToggles.StruggleScroll ? -1 : 0
						)) : 1.5), sg,
					item, 
					KDDynamicLinkList(KinkyDungeonGetRestraintItem(sg.group), true), 
					KDDynamicLinkListSurface(KinkyDungeonGetRestraintItem(sg.group)), 
					undefined,
					highlightSG
				);
				if (KDToggles.StruggleScroll && highlightSG && dynamicList.length > 1) {
					DrawButtonKDEx("scrollableStruggleGroup_left", (bdata) => {
						if ((KDStruggleGroupLinkIndex[currentDrawnSG.group] > 0)) KDStruggleGroupLinkIndex[currentDrawnSG.group] -= 1;
						setTimeout(() => {
							KDFixScrollableList(ret.id);
						}, 50);
						return true;
					}, true, x + 3 + 1 + ret.width, y + 5, 
					ButtonWidth/2, ButtonWidth, 
					undefined, KDBaseWhite, KinkyDungeonRootDirectory + "LeftSmall.png",
					undefined, undefined, true, KDBaseBlack, undefined, undefined, {
						centered: true,
						alpha: KDStruggleGroupBGAlpha,
					}
					);
					DrawButtonKDEx("scrollableStruggleGroup_Right", (bdata) => {
						if ((KDStruggleGroupLinkIndex[currentDrawnSG.group] < currentDrawnSGLength - 1)) KDStruggleGroupLinkIndex[currentDrawnSG.group] += 1;
						setTimeout(() => {
							KDFixScrollableList(ret.id);
						}, 50);
						return true;
					}, true, x + 3 + 2 + ButtonWidth/2 + ret.width, y + 5, 
					ButtonWidth/2, ButtonWidth, 
					undefined, KDBaseWhite, KinkyDungeonRootDirectory + "RightSmall.png",
					undefined, undefined, true, KDBaseBlack, undefined, undefined, {
						centered: true,
						alpha: KDStruggleGroupBGAlpha,
					}
					);
				}
				if (KDStruggleGroupHighlightedItem && (!currentHighlightedItem || !KDContextMenu) && KDRestraint(KDStruggleGroupHighlightedItem)?.Group
					== sg.group) currentHighlightedItem = KDStruggleGroupHighlightedItem;
			}
			



			if (KDStruggleGroupLinkIndex[sg.group] && item && item.dynamicLink) {
				noRefreshlists = true;
				if (!KDStruggleGroupLinkIndex[sg.group] || KDStruggleGroupLinkIndex[sg.group] >= dynamicList.length) {
					KDStruggleGroupLinkIndex[sg.group] = 0;
				}
				item = dynamicList[KDStruggleGroupLinkIndex[sg.group]];
				blocked = !surfaceItems.includes(item);
			} else if (KDStruggleGroupLinkIndex[sg.group] > 0) {
				delete KDStruggleGroupLinkIndex[sg.group];
				blocked = false;
			}



			
			if (highlightSG && sg) {



				//if (MouseY < y) {
				if (KDToggles.ShowRestraintOnHover || 
					((currentHighlightedItem && KDRestraint(currentHighlightedItem).Group == sg.group)
					|| highlightSG))
					KinkyDungeonDrawInventorySelected(
						KDGetItemPreview(currentHighlightedItem || item), false, 
						true, 700, undefined, 10);
				//}

				if (!KDStruggleGroupHighlightedItem) {

				}
				if (!currentHighlightedItem)
					currentHighlightedItem = item;
				let data = {
					struggleGroup: sg,
					struggleIndex: KDStruggleGroupLinkIndex ? KDStruggleGroupLinkIndex[sg.group] : 0,
					surfaceItems: surfaceItems,
					dynamicList: dynamicList,
					item: item,
					group: sg.group,
					extraLines: [],
					extraLineColor: [],
				};
				KinkyDungeonSendEvent("drawSGTooltip", data);
				let lastO = 0;

				let fontSize = KD_HUD_RESTRAINTINFOFONTSIZE;
				let lineSize = KD_HUD_RESTRAINTINFOLINESIZE;

				let OInit = lastO;



				// 0 = no draw
				// 1 = grey
				// 2 = white
				if (dynamicList.length > 0 || (item && item.dynamicLink)) {

					
					if (!noRefreshlists) {
						surfaceItems = KDDynamicLinkListSurface(item);
						dynamicList = KDDynamicLinkList(item, true);
					}

					

					if (dynamicList.length <= 1) {
						// Delete if there are no additional surface items
						delete KDStruggleGroupLinkIndex[sg.group];
						drawLayers = 1;
					} else {
						if (!KDStruggleGroupLinkIndex[sg.group] || KDStruggleGroupLinkIndex[sg.group] >= dynamicList.length) {
							KDStruggleGroupLinkIndex[sg.group] = 0;
						}
						if (KDStruggleGroupHighlightedItem)
							item = KDStruggleGroupHighlightedItem;
						else item = dynamicList[KDStruggleGroupLinkIndex[sg.group]];

						drawLayers = 2;
					}

					let O = OInit + 1;
					let drawn = false;
					let dListIndex = dynamicList.findIndex((it) => {return it == item});

					let minimumDrawSkip = dynamicList.length > KDDrawLayeredStackMaxNum - 2 ? 
						(dListIndex - KDDrawLayeredStackMaxNum/2 + 1): 0;

					let maxOneSide = KDDrawLayeredStackMaxNum/2;
					if (dynamicList.length > maxOneSide && (KDStruggleGroupLinkIndex[sg.group] || 0) < maxOneSide) {
						maxOneSide += maxOneSide - KDStruggleGroupLinkIndex[sg.group]
						minimumDrawSkip = Math.max(minimumDrawSkip - KDStruggleGroupLinkIndex[sg.group], 0);
					} else if (dynamicList.length > maxOneSide && (dynamicList.length - (KDStruggleGroupLinkIndex[sg.group] || 0)) < maxOneSide) {
						maxOneSide += maxOneSide - (dynamicList.length - (KDStruggleGroupLinkIndex[sg.group] || 0))
						minimumDrawSkip = Math.max(minimumDrawSkip - (dynamicList.length - (KDStruggleGroupLinkIndex[sg.group] || 0)), 0);
					}

						
					let drawnSoFar = 0;


					for (let d of dynamicList) {
						if (dynamicList.length == 0) break;
						//if (d != item)//KDRestraint(item) && (!KDRestraint(item).UnLink || d.name != KDRestraint(item).UnLink))
						//{
						let dotdotdot = false;
						if (drawnSoFar < minimumDrawSkip) {
							if (drawnSoFar < minimumDrawSkip - 1) {drawnSoFar++; continue;};
							dotdotdot = true;
						}

						if (drawnSoFar >= minimumDrawSkip + KDDrawLayeredStackMaxNum/2+2) {
							if (drawnSoFar == minimumDrawSkip + KDDrawLayeredStackMaxNum/2+2) {
								dotdotdot = true;
							} else continue;
						}

						drawn = true;
						drawnSoFar++;
						if (dotdotdot) {
							DrawTextKD("...", 530 + lineSize, MY + O * lineSize, 
							"#999999", "#333333", 
							fontSize, "left", 150);

						} else {
							let msg = KDGetItemName(d);//TextGet("Restraint" + d.name);
							let ic = d.lock;
							if (KDGetCurse(d)) ic = KDCurses[KDGetCurse(d)]?.customIcon_hud || "Curse";

							if (ic) {
								KDDraw(kdcanvas, kdpixisprites, "dynlist" + d.name + ic + O, KinkyDungeonRootDirectory + `Locks/${ic}.png`,
									530 + 1, MY - lineSize/2 + O * lineSize + 1, lineSize - 2, lineSize - 2, undefined, {zIndex: 150});
							}
							DrawTextKD(msg, 530 + lineSize, MY + O * lineSize, 
							d == item ? KDBaseWhite : (surfaceItems.includes(d) ? "#999999" : "#aa5555"), "#333333", fontSize, "left", 150);


						}
						
						if (!dotdotdot && (d.struggleProgress > 0 || d.cutProgress > 0)) {
							if (d.struggleProgress > 0)
								FillRectKD(kdcanvas, kdpixisprites, "Hovprogress"+d.id, {
									Left: 530 + lineSize + (d.cutProgress ? 5 : 1) + 250*(d.cutProgress || 0),
									Top: MY - lineSize/2 + O * lineSize + 1 + lineSize - 5,
									Width: Math.max(1, 250 * (d.struggleProgress) - (d.cutProgress ? 4 : 0)),
									Height: 4,
									Color: "#aaaaaa",
									zIndex: 161,
									alpha: 0.7,
								});
							if (d.cutProgress > 0)
								FillRectKD(kdcanvas, kdpixisprites, "Hovprogresscut"+d.id, {
									Left: 530 + lineSize + 1,
									Top: MY - lineSize/2 + O * lineSize + 1 + lineSize - 5,
									Width: 250 * d.cutProgress,
									Height: 4,
									Color: KDBaseRed,
									zIndex: 162,
									alpha: 0.7,
								});
						}
						O++;
						//}
					}

					lastO = O;
					O = OInit;
					if (drawnSoFar > 1) {
						DrawTextKD(TextGet("KinkyDungeonItemsUnderneathTotal"), 530, MY + O * lineSize, KDBaseWhite, "#333333", fontSize, "left", 150);
					}
					O = lastO + 1;
				} else {
					if (dynamicList.length == 0) {
						let d = item;
						let O = OInit + 0;
						if ((d.struggleProgress > 0 || d.cutProgress > 0)) {
							if (d.struggleProgress > 0)
								FillRectKD(kdcanvas, kdpixisprites, "Hovprogress"+d.id, {
									Left: 530 + (d.cutProgress ? 5 : 1) + 250*(d.cutProgress || 0),
									Top: MY + O * lineSize + 1 - 7,
									Width: Math.max(1, 250 * (d.struggleProgress) - (d.cutProgress ? 4 : 0)),
									Height: 9,
									Color: "#aaaaaa",
									zIndex: 161,
									alpha: 0.7,
								});
							if (d.cutProgress > 0)
								FillRectKD(kdcanvas, kdpixisprites, "Hovprogresscut"+d.id, {
									Left: 530 + 1,
									Top: MY + O * lineSize + 1 - 7,
									Width: 250 * d.cutProgress,
									Height: 9,
									Color: KDBaseRed,
									zIndex: 162,
									alpha: 0.7,
								});
						}
					}
				}


				if (!currentDrawnSG) {
					currentDrawnSG = sg;
					currentDrawnSGlayers = dynamicList;
					currentDrawnSGLength = dynamicList.length;
				}

				if (!currentHighlightedItem)
					currentHighlightedItem = item;



				if (!renderedButtons) {
					renderButtons();
				}
				lastO++;

				if (StruggleType && !sg.blocked && !blocked) {
					// @ts-ignore
					let struggleData: KDStruggleData = {};
					KinkyDungeonStruggle(KDRestraint(item).Group, StruggleType, data.struggleIndex, true, struggleData);

					if (struggleData.lockType && (StruggleType == "Unlock" && !struggleData.lockType.canUnlock(struggleData))
						|| (StruggleType == "Pick" && struggleData.lockType && !struggleData.lockType.canPick(struggleData))) {
						// Nope
					} else if (StruggleType != "ContextMenu" && KDStruggleTypeShowDifficulty.includes(StruggleType)) {
						let O = lastO;
						let pentext = RetDrawTextKD(TextGet("KDItemDifficulty").replace("AMNT",
							Math.max(0,
								Math.round(100 *
									(0.01 * (item.tightness || 0)
									+ 1
									- struggleData.origEscapeChance + struggleData.escapePenalty
									+ Math.max(0, struggleData.extraLim, struggleData.limitChance))))
								+ ""
						).replace("ESCP", TextGet("KDEscape" + StruggleType)),
						530, MY + O * lineSize, KDBaseWhite, "#333333", fontSize, "left", 150);

						if (struggleData.escapePenalty) {
							DrawTextKD("" +
										((struggleData.escapePenalty) ? ` (${struggleData.escapePenalty > 0 ?
											Math.round(-100 * struggleData.escapePenalty)
											: "+" + Math.round(-100 * struggleData.escapePenalty)
										}${struggleData.escapePenalty > 0 ? TextGet("KDPenalty") : TextGet("KDBonus")})` : "")
							.replace("ESCP", TextGet("KDEscape" + StruggleType)),
							560 + pentext, MY + O * lineSize, struggleData.escapePenalty > 0 ? KDBaseRed : KDBaseMint, "#333333", fontSize, "left", 150);
						}
						O++;
						let a = Math.min(10, Math.max(-10, struggleData.escapeChance
							- Math.max(0, struggleData.extraLim, struggleData.limitChance)));
						let b = Math.min(10, Math.max(-10,
							struggleData.escapeChance == 0 ? Math.min(struggleData.lowEscapeChance,
								struggleData.escapeChance,
								struggleData.origEscapeChance) : struggleData.escapeChance));

						let a2 = a;
						let b2 = b;

						if (StruggleType == "Cut") {
							let maxPossible: number;
							let threshold = 0.75;
							if (struggleData.limitChance > struggleData.escapeChance && struggleData.limitChance > 0) {
								threshold = Math.min(threshold, 0.9*(struggleData.escapeChance / struggleData.limitChance));
							} else if (struggleData.limitChance == struggleData.escapeChance || struggleData.limitChance == 0) {
								threshold = 0;
							}

							if (struggleData.limitChance > 0) {
								threshold = KDMaxCutDepth(threshold, struggleData.cutBonus, 
									struggleData.origEscapeChance, struggleData.origLimitChance, struggleData.cutVulnerability);
								// Find the intercept
								maxPossible = Math.max(0, threshold);
							} else maxPossible = struggleData.escapeChance > 0 ? 1 : 0;
							a = maxPossible;
							b = maxPossible;
							a2 = maxPossible;
							b2 = maxPossible;
						} else if (StruggleType == "Struggle") {
							let maxPossible: number;
							let threshold = 0.75;
							if (struggleData.limitChance > struggleData.escapeChance && struggleData.limitChance > 0) {
								threshold = Math.min(threshold, 0.9*(struggleData.escapeChance / struggleData.limitChance));
							} else if (struggleData.limitChance == struggleData.escapeChance || struggleData.limitChance == 0) {
								threshold = 0;
							} else threshold = 1;

							if (struggleData.limitChance > 0) {
								threshold = KDMaxStrugglePct(threshold, struggleData.escapeChance,
									struggleData.limitChance);
								// Find the intercept
								maxPossible = Math.max(0, threshold);
							} else maxPossible = struggleData.escapeChance > 0 ? 1 : 0;
							if (threshold > 0) {
								a = maxPossible;
								b = maxPossible;
							}
						}

						// This is to keep the original numbers option
						let amntPerc = "";
						if (a2 != a || b2 != b) {
							amntPerc = (StruggleType != "Struggle") ?
								Math.round(100 * a2)
								+ " -> "
								+ Math.round(100 * b2)
								:
								Math.round(100 * b2)
								+ " -> "
								+ Math.round(100 * a2);
							if (a2 < 0 && b2 < 0)
								amntPerc = Math.round(100 * Math.max(a2, b2)) + "";
							else if (a2 == b2)
								amntPerc = Math.round(100 * a) + "";
							else if (a2 < 0 && b2 > 0) {
								a2 = Math.max(0, a2);
								if (a2 == b2) {
									amntPerc = Math.round(100 * a2) + "";
								} else if (StruggleType == "Struggle") {
									amntPerc = Math.round(100 * b2)
										+ " -> "
										+ Math.round(100 * a2);
								} else {
									amntPerc = Math.round(100 * a2)
										+ " -> "
										+ Math.round(100 * b2);
								}
							} else if (a2 < 0 && b2 == 0) {
								amntPerc = Math.round(100 * a2) + "";
							}
						}

						let amnt = (StruggleType != "Struggle") ?
							Math.round(100 * a)
							+ " -> "
							+ Math.round(100 * b)
							:
							Math.round(100 * b)
							+ " -> "
							+ Math.round(100 * a);
						if (a < 0 && b < 0)
							amnt = Math.round(100 * Math.max(a, b)) + "";
						else if (a == b)
							amnt = Math.round(100 * a) + "";
						else if (a < 0 && b > 0) {
							a = Math.max(0, a);
							if (a == b) {
								amnt = Math.round(100 * a) + "";
							} else if (StruggleType == "Struggle") {
								amnt = Math.round(100 * b)
									+ " -> "
									+ Math.round(100 * a);
							} else {
								amnt = Math.round(100 * a)
									+ " -> "
									+ Math.round(100 * b);
							}
						} else if (a < 0 && b == 0) {
							amnt = Math.round(100 * a) + "";
						}


						let extraInfo = KDToggles.ShowExtraStruggle && amntPerc ? ` (${amntPerc})` : "";
						let xlen = RetDrawTextKD(TextGet("KDItemStruggle" + (StruggleType)).replace("AMNT",
							amnt
						).replace("ESCP", TextGet("KDEscape" + StruggleType))
						+ extraInfo,
						530, MY + O * lineSize, KDBaseWhite, "#333333", fontSize,
						"left", 150);
						if (!KinkyDungeonHasStamina(-struggleData.cost)) {
							DrawTextKD(TextGet("KDNotEnoughStamStruggle")
							.replace("${Current}", "" + Math.round(KinkyDungeonStatStamina * 10))
							.replace("${Need}", "" + Math.round(-struggleData.cost * 10))
							,
							570 + xlen, MY + O * lineSize, KDBaseRed, "#333333", fontSize,
							"left", 150);

						}

						O++;


						lastO = O;
					}
				}

				//if (lastO) lastO += 1;

				if (data.extraLines.length > 0) {
					for (let lineIndex = 0; lineIndex < data.extraLines.length; lineIndex++) {
						DrawTextFitKD(data.extraLines[lineIndex], 530, MY + lastO * lineSize, 700,data.extraLineColor[lineIndex] || KDBaseWhite, KDBaseBlack, fontSize, "left", 150);
						lastO += 1;
					}
				}

				if (lastO) lastO += 1;

				let maxStrictnessItems = KDDrawStrictnessItemsMaxNum;

				if (item && KDRestraint(item) && KinkyDungeonStrictness(false, KDRestraint(item).Group, item)) {
					let strictItems = KinkyDungeonGetStrictnessItems(KDRestraint(item).Group, item);
					let O = lastO + 1;
					let drawn = false;
					let drawnItems = 0;
					for (let s of strictItems) {
						if (drawnItems > maxStrictnessItems) {
							drawnItems++;
							continue;
						}
						drawn = true;
						let msg = drawnItems == maxStrictnessItems ? "..." : KDGetItemNameString(s);//TextGet("Restraint" + s);
						DrawTextKD(msg, 530, MY + O * lineSize, KDBaseWhite, "#333333", fontSize, "left");
						O++;
						drawnItems++;
					}
					let lastlastO = O;
					O = lastO;
					if (drawn) {
						DrawTextKD(TextGet("KinkyDungeonItemsStrictness"), 530, MY + O * lineSize, KDBaseWhite, "#333333", fontSize, "left", 150); O++;
					}

					O = lastlastO + 1;
					lastO = O;

				}
				if (item.tightness > 0 && !blocked && !KDGetCurse(item) && (KDRestraint(item).escapeChance?.Struggle < 1 || KDRestraint(item).escapeChance?.Remove < 1)) {
					if (!sg.blocked) {
						let O = lastO;
						DrawTextKD(TextGet("KDItemsTightness").replace("TTT",
							TextGet("KDTightness" + (KDRestraint(item)?.tightType || "") + KDTightnessRank(item.tightness))
						), 530, MY + O * lineSize, KDBaseWhite, "#333333", fontSize, "left", 150); O++;
					}

				}






				FillRectKD(kdcanvas, kdpixisprites, "selectedBG", {
					Left: 510, Top: MY - 20, Width: 740,
					Height: lastO * lineSize + 40,
					Color: KDBaseBlack, alpha: 0.9, zIndex: 149
				});
			}

			let mini = (KDStruggleDrawMode == KDDrawStruggleEnum.MOST && 
					!((currentHighlightedItem && KDRestraint(currentHighlightedItem).Group == sg.group)
					|| MouseIn(0, 0, 500, 1000)))
				|| (KDStruggleDrawMode == KDDrawStruggleEnum.ALMOSTALL && 
					!((currentHighlightedItem && KDRestraint(currentHighlightedItem).Group == sg.group)
					|| MouseIn(0, y, 500, ButtonWidth)))
				|| (KDStruggleDrawMode == KDDrawStruggleEnum.STRUGGLE && 
					!(((currentHighlightedItem && KDRestraint(currentHighlightedItem).Group == sg.group)
					|| MouseIn(((!sg.left) ? (260) : 0), 
					y, 
					500, (ButtonWidth))) || KDStruggleDrawMode > 2));

			let color = KDBaseWhite;
			//if (item && (item.lock || KDGetCurse(item)) {color = "#ffaadd";}
			

			/*if (!mini)
				DrawTextFitKD(GroupText, x + (icon? ButtonWidth : 0) + ((!sg.left) ? ButtonWidth - (drawLayers ? ButtonWidth : 0) : 0), y + ButtonWidth/2, 250 - (icon ? ButtonWidth : 0), color, "#333333", 24, sg.left ? "left" : "right");
			else {
				KDDraw(kdcanvas, kdpixisprites, "iconrest" + sg.name + GroupText, 
					KDGetItemPreview(item).preview,
					x + 3, y + 5, ButtonWidth, ButtonWidth, undefined, {zIndex: 69});
				//KDDraw(kdcanvas, kdpixisprites, "iconrest2" + sg.name + GroupText, KDGetItemPreview(item).preview2,
				//x + 3, y + 5, ButtonWidth, ButtonWidth, undefined, {zIndex: 69.1});
			}

			if (drawLayers) {
				KDDraw(kdcanvas, kdpixisprites, "layers" + sg.name, KinkyDungeonRootDirectory + "Layers.png",
					x + (sg.left ? 250 : 12), y, 48, 48, undefined, {zIndex: 70});

			}*/
			/*DrawButtonKDEx("surfaceItems"+sg.group, (_bdata) => {
				if (drawLayers && dynamicList.length > 1 && MouseInKD("surfaceItems"+sg.group)) {
					if (!KDStruggleGroupLinkIndex[sg.group]) KDStruggleGroupLinkIndex[sg.group] = 1;
					else KDStruggleGroupLinkIndex[sg.group] = KDStruggleGroupLinkIndex[sg.group] + 1;
				}
				return true;
			}, drawLayers == 2, x + (sg.left ? 0 : 12), y, 
			mini ? 48 : 250, 48, "", 
			drawLayers == 2 ? KDBaseWhite : "#888888", "", "", 
			undefined, !(drawLayers == 2), KDTextGray05, 
			24, undefined, {
				zIndex: 40,
				alpha: 0.1,
			});*/




			if (!renderedButtons) {
				renderButtons();
			}
		}

	
	KDScrollMovedStruggleItem = false;
	KDLastStruggleTypeTooltip = ""; // consume it
}

/**
 * @param tightness
 */
function KDTightnessRank(tightness: number): string {
	let factor = Math.min(10, Math.max(0, Math.floor(tightness/2) * 2));
	return factor + "";
}

function KDTrySetFocusControl(control: string) {
	if (!KDFocusControls) {
		if (!KDFocusHoverEnter || KDFocusHoverLast != control) {
			KDFocusHoverEnter = CommonTime();
		} else if (CommonTime() > KDFocusHoverEnter + KDFocusHoverDelay)
			KDSetFocusControl(control);
	}
	KDFocusHoverLast = KDFocusControls || control;
}


function KDGetTrainingXPNext(training: string, player: entity) {
	let XPNext = 0;
	if (KDTrainingTypeProperties[training]?.calc_xpnext) {
		return KDTrainingTypeProperties[training].calc_xpnext(player);
	}
	if (KDGameData.Training) {
		if (KDGameData.Training[training]?.turns_total == 0) {
			XPNext = 0;
		} else {
			let trainingPercentage = KDGetTrainingPercentage(training, KDGameData.Training[training], KDPlayer(), true);
			if (KinkyDungeonStatsChoice.get("Mastery" + training)) trainingPercentage *= 0.4;
			XPNext = trainingPercentage;
		}
	}

	return XPNext;
}

function KDGetTrainingXPMax(training: string, player: entity) {
	if (KDTrainingTypeProperties[training]?.calc_xpmax) {
		return KDTrainingTypeProperties[training].calc_xpmax(player);
	}
	

	return (KDGameData.Training ? (KDGameData.Training[training]?.training_stage || 0) + 1 : 1);
}



function KDCanCallGuardHelp(player: entity) {
	if (player?.player) {
		let itemStack = KDAllRestraintDynamicList()?.filter((restraint) => {return restraint.events?.some(
			(e) => {
				return e.type?.startsWith("callGuard");
			}
		);});
		if (itemStack.length > 0) {
			return !KinkyDungeonFlags.get("SuppressGuardCall") && !KinkyDungeonFlags.get("GuardCalled")
		}

	}
	return false;
}

let KDAlreadyEquippedWeaponErrorIcon = "GrabClosed";

function KDDrawResourcesQuick() {
	return !KinkyDungeonTargetingSpell;
}

function KDDrawPronounPicker(
	X: number, Y: number, list: string[], current: string,
	callback: (pronoun: string) => void,
	params?: Record<string, number | string>,
	customID?: number,
	customCallback?: (forms: KDCustomPronounData) => void): number {

	let custom = customID != undefined;
	let customKey = custom ? KDCustomPronounKey(customID) : "";
	let customActive = custom && current == customKey;

	let count = list.length + (custom ? 1 : 0);
	let i = 0;
	let spacing = params?.spacing as number || KDHUDGlobals.PronounPicker_SpacingX;
	let size = params?.size as number || KDHUDGlobals.PronounPicker_Size;
	let fontsize = params?.fontsize as number || KDHUDGlobals.PronounPicker_Fontsize;
	let textcolor = params?.color as string || KDTextWhite;
	let vertical = !!params?.vertical;
	let spacingY = params?.spacingY as number || 0;

	let posX = (ii: number) => X - (!vertical ? (0.5 * (count) * spacing - spacing * ii) : (spacing * 0.5));
	let posY = (ii: number) => Y + (vertical ? spacingY * ii : 0);

	for (let pronoun of KDLanguagesWithCustomPronoun.includes(TranslationLanguage) ? [...list, "Custom"] : list) {
		let ii = i++;
		// custom always shown
		if (!customActive || pronoun == "Custom") {
			if (pronoun == "Custom") {
				DrawCheckboxKDEx("pronounlist" + X + "Custom",
					(d) => {
						if (!customActive && !KDGetCustomPronounData(customKey)) customCallback(getForms());
						callback(customActive ? (list[0] || "") : customKey);
						return true;
					}, true, posX(ii), posY(ii),
					size, size, TextGet("KDPronoun_Custom"), customActive, undefined, textcolor, undefined, {
						fontSize: fontsize,
						//alpha: 0.8,
						zIndex: 91
					});
			} else {
				DrawCheckboxKDEx("pronounlist" + X + pronoun,
				(d) => {
					callback(pronoun);
					return true;
				}, true, posX(ii), posY(ii),
				size, size, TextGet("KDPronoun_" + pronoun), 
				(!pronoun && !current) || current == pronoun, 
				undefined, textcolor, undefined, {
					fontSize: fontsize,
					//alpha: 0.8,
					zIndex: 91
				});
			}
		}
			
	}

	let pad = 4;
	
	let boxX = posX(0) - pad;
	let boxY = Y - pad;
	let boxW = (count) * spacing - pad;
	let boxH = size + 2 * pad + (customActive ? size : 0);
	if (vertical) {
		boxX = posX(0) - pad - spacing;
		boxY = posY(0) - pad;
		boxW = spacing * 3;
		boxH = (count - 1) * spacingY + size + 2 * pad;
	}
	DrawBoxKDTo(kdcanvas, boxX, boxY, boxW, boxH, 
		KDUIColor, false, KDBaseButtonAlpha, 
		90, undefined);


	if (!custom) return boxH;

	if (!customCallback) customCallback = (forms) => {
		KDSendInput("setcustompronoun", {
			id: customID,
			forms: forms,
		});
	};
	let getForms = (): KDCustomPronounData =>
		Object.assign({plural: true}, 
			KDGetCustomPronounData(customKey));

	if (customActive) {
		// fields + plural checkbox
		// vertical is broken atm
		let cells = KDCustomPronounFields.length + 1;
		let cellW = vertical ? boxW/2 - 2 * pad : (boxW - spacing - pad) / Math.ceil(cells/2) - pad;
		let cellH = vertical ? (boxH - pad) / Math.floor(cells) - pad : size;
		let cellX = (ii: number) => boxX + pad + (vertical ? (
			ii % 2 == 0 ? boxW/2 : 0
		) : (
			Math.floor(ii/2)
		) * (cellW + pad));
		let cellY = (ii: number) => boxY + pad + (vertical ? Math.floor(ii/2) * (cellH + pad) : (
			ii % 2 == 0 ? 0 : size
		));

		let ii = 0;
		for (let f of KDCustomPronounFields) {
			let name = "PronounCustom" + f.field + customID;
			let TF = KDTextField(name, 
				cellX(ii), 
			cellY(ii) + cellH * 0.05, 
			cellW * 0.9, 
			cellH * 0.9, "text", "", "20", fontsize);
			ii++;
			if ((f.field == "themself" || f.field == "theirs") && TF.Element) {
				TF.Element.placeholder = KDGetCustomPronounForm(customKey, f.type, true);
			}
			if (TF.Created) {
				ElementValue(name, getForms()[f.field] || "");
				if (f.field != "themself" && f.field != "theirs")
					TF.Element.placeholder = TextGet("KDPro_They" + f.type + "LC");
				TF.Element.oninput = (_event: any) => {
					let forms = getForms();
					forms[f.field] = ElementValue(name);
					customCallback(forms);
				};
			}
		}

		let checkSize = Math.min(cellH, size) * 0.6;
		DrawCheckboxKDEx("pronounlist" + X + "CustomPlural",
			(d) => {
				let forms = getForms();
				forms.plural = !forms.plural;
				customCallback(forms);
				return true;
			}, true, 
			cellX(ii) + cellW * 0.1, 
			cellY(ii) + (cellH - checkSize) / 2,
			checkSize, checkSize, TextGet("KDPronounCustomPlural"), 
			getForms().plural, undefined, 
			textcolor, undefined, {
				fontSize: fontsize,
				alpha: 0.92,
				scaleImage: true,
				maxWidth: Math.max(10, cellW - checkSize - 10),
			});
	}

	return boxH;

	
}

let KDDrawLayeredStackMaxNum = 6;
let KDDrawStrictnessItemsMaxNum = 3;
let KDScrollMovedStruggleItem = false;

function KDDrawScrollableItemList(x: number, y: number, size: number, width: number, sg: StruggleGroup, item: item, dynamicList: item[],
	surfaceItems: item[], zIndex: number = 50, highlightSG?: boolean) {

	
	let listID = x + y + KDRestraint(item).Group;
	let doFix = false;
	if (KinkyDungeonCheckClothesLoss || KDScrollMovedStruggleItem || ShouldUpdateList(listID)) {
		let list = PopulateList(listID, 
			x, 
			y, 
			width, size, zIndex, 
			Math.floor(width / size),
			dynamicList, false, true, 50,
			true // we handle scroll spearately
		);
		list.max = dynamicList.length - 1;
		if (KinkyDungeonCheckClothesLoss || KDScrollMovedStruggleItem) {
			doFix = true;
		}
	}
	let hoverCallback = null;
	//@ts-ignore
	let drawn: item = KDDrawScrollableList(listID, true, (
		container: PIXIContainer,
		isClickable: boolean,
		listItem: item,
		listRow: number,
		visualIndex: number,
		isSelected: boolean,
		selectedIndex: number,
		list: KDScrollableListData)  => {
		let selected = dynamicList[KDStruggleGroupLinkIndex[sg.group] || 0] == listItem;

		if (listItem) {

			let icon = listItem.lock;
			if (KDGetCurse(listItem)) icon = KDCurses[KDGetCurse(listItem)]?.customIcon_hud || "Curse";
			if (!icon && sg.blocked) icon = "Blocked";

			if (icon) {
				KDDraw(container, kdpixisprites, "icon" + sg.name + icon + listItem.id, KinkyDungeonRootDirectory + `Locks/${icon}.png`,
					list.x + visualIndex * size + size/2, list.y + size/2, size/2 - 2, 
					size/2 - 2, undefined, {zIndex: zIndex + 0.1,
						filters: icon != "Blocked" ? [KDLockOutlineFilter] : null
					});
			}
			if (surfaceItems.findIndex((it) => {
				return it.id == listItem.id;
			}) < 0) {
				KDDraw(container, kdpixisprites, "iconblocked" + sg.name + icon + listItem.id, 
					KinkyDungeonRootDirectory + `Locks/Blocked.png`,
					list.x + visualIndex * size, list.y, size, 
					size, undefined, {zIndex: zIndex + 2});
			}

			if (KDToggles.StruggleBars && (listItem.struggleProgress > 0 || listItem.cutProgress > 0)) {
				let barPad = 4;
				let barHeight = 6;
				let barWidth = size - 2 * barPad;
				let barX = list.x + visualIndex * size + barPad;
				let barY = list.y + size - barPad - barHeight;
				let cut = Math.min(1, listItem.cutProgress || 0);
				if (listItem.struggleProgress > 0)
					FillRectKD(container, kdpixisprites, "progress" + sg.name + listItem.id, {
						Left: barX + barWidth * cut,
						Top: barY,
						Width: Math.max(1, barWidth * Math.min(1 - cut, listItem.struggleProgress)),
						Height: barHeight,
						Color: "#aaaaaa",
						zIndex: zIndex + 3,
						alpha: 0.85,
					});
				if (cut > 0)
					FillRectKD(container, kdpixisprites, "progresscut" + sg.name + listItem.id, {
						Left: barX,
						Top: barY,
						Width: barWidth * cut,
						Height: barHeight,
						Color: KDBaseRed,
						zIndex: zIndex + 3.1,
						alpha: 0.85,
					});
			}

			let GroupText = (sg.name && item) ? (KDGetItemName(item)) : ( TextGet("KinkyDungeonGroup"+ sg.group)); // The name of the group to draw.

			let hover = false;

			if (DrawButtonKDExTo(container, listID + "_item_" + listItem.id, (bdata) => {

					if (dynamicList.length > 1) {
						KDStruggleGroupLinkIndex[sg.group] = dynamicList.findIndex((it) => {
							return it.id == listItem.id;
						});
					} else {
						KDStruggleGroupLinkIndex[sg.group] = 0;
					}

				return true;

			}, true, list.x + visualIndex * size, list.y, size, size,
			"", KDBaseWhite, KDGetItemPreview(listItem).preview, undefined,
			!MouseIn(x, y, width, size), 
			!selected || !(highlightSG),// || KDCurrentScrollableListHover?.id == listID, 
			KDBaseBlack, undefined, 
			undefined, {
				unique: true,
				scaleImage: true,
				zIndex: zIndex,
				alpha: KDStruggleGroupBGAlpha,
			})) {
				hover = true;
			}
			if ((hover && MouseIn(x, y, width, size))
					|| (KDStruggleDrawMode == KDDrawStruggleEnum.STRUGGLE && (
					!KDStruggleGroupHighlightedItem && selected))) {
					// draw the hover tooltip

					if (MouseIn(x, y, width, size))
						KDStruggleGroupHighlightedItem = listItem;

					let item = listItem;

					hoverCallback = () => {
						DrawTextFitKD(KDGetItemName(item), 
						list.x + visualIndex * size, list.y + ((list.y < 20 || KDStruggleDrawMode == KDDrawStruggleEnum.STRUGGLE) ? 1 : -1) * size * 0.13, 300, KDBaseWhite, 
						KDBaseBlack, 18, "left", 120)
					}

					
				}
		}

		

		
		return KDStruggleGroupLinkIndex[sg.group] == listRow;
	}, false, true, 0, undefined, 
	"", "", undefined, undefined, 
	undefined, undefined, false);

	if (hoverCallback) hoverCallback();
	if (doFix) {
		KDFixScrollableList(listID, 2);
	}

	return {drawn: drawn, id: listID, width: Math.min(width, dynamicList.length*size)};

}

let KDScrollableStruggleSectionNum = 6.4;
let KDStruggleGroupBGAlpha = 0.6;
let KDStruggleGroupHighlightedItem = null;

let KDStruggleTypeShowDifficulty = [
	"Struggle",
	"Cut",
	"Unlock",
	"Pick",
	"Remove"
]


/**
 * @param item
 */
function KDButtonTooltip(tooltip: string, width?: number, defaultAlign = "left", alpha: number = 0.92, wrap?: boolean,
	border:string = KDBorderColor,
	bg:string = KDTooltipColor): HoverObject {
    let hoverobject: HoverObject = {
        type: "Tooltip",
        name: tooltip,
        TitleTextColor: KDBaseWhite,
        TitleTextColorBack: KDBaseBlack,
		Width: width,
		align: defaultAlign,
		alpha: alpha,
		wrap: wrap,
		bg: bg,
		border: border,
    }
    return hoverobject
}

function KDToggleTooltip(toggle: string): HoverObject | undefined {
	let key = "KDToggleDesc" + toggle;
	if (!HasText(key)) return undefined;
	let desc = TextGet(key);
	if (!desc || desc == key) return undefined;
	return KDButtonTooltip(desc, PIXIWidth * 0.25, "right", undefined, true);
}

let KDLockOutlineFilter = new PIXI.filters.OutlineFilter(2, 0x111111, 0.1, 1, false);
KDLockOutlineFilter.resolution = KDResolution;