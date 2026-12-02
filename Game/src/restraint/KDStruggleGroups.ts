
interface KDStruggleButtonGetData {
	StruggleType: string,
	x: number,
	y: number,
	ButtonWidth: number,
	sg: any,
	item: item,
}
interface KDStruggleButtonData extends KDStruggleButtonGetData {
	btn: string,
	button_index: number,
}

interface KDStruggleGroupReturn {
    i: number,
    allowed: boolean,
    type: string,
    action?: (bdata) => boolean,
    image?: string,
    text?: string,
}

let KDStruggleButtons: Record<string, (data: KDStruggleButtonData, i: number, query: boolean, target: entity, entity: entity) => KDStruggleGroupReturn>  = {
	Struggle: (data, i, query, target, entity) => {
		let {btn, StruggleType, x, y, ButtonWidth, sg, button_index, item} = {...data};
        let action = (_b) => {
            if ((KDGetCurse(item))) KDSendInput("struggleCurse", {
                group: sg.group,
                image: "Struggle",
                index: KDStruggleGroupLinkIndex[sg.group],
                curse: (KDGetCurse(item))});
			else {
				if (KinkyDungeonFastStruggle) {
					KinkyDungeonFastStruggleGroup = sg.group;
					KinkyDungeonFastStruggleType = "Struggle";
				} else
					KDSendInput("struggle", {group: sg.group, index: KDStruggleGroupLinkIndex[sg.group], type: "Struggle"});
					//KinkyDungeonStruggle(sg, "Struggle");
			}
			return true;
        }
        if (query) {
            return {
                i: 10, // repurpose i as priority
                allowed: true,
                image: "Struggle",
                type: (KDGetCurse(data?.item)) ? "StruggleCurse" : "Struggle",
                action: action,
            };
        }
        let allowed = false;
		if (DrawButtonKDEx("sgStruggle" + button_index + sg.group, (_b) => {
			return action(_b);
		}, true, x + 495 - ButtonWidth + ((sg.left) ? -(ButtonWidth)*i : (ButtonWidth)*i), y, ButtonWidth, ButtonWidth,
		"", KDBaseWhite, KinkyDungeonRootDirectory + "Struggle.png", "", undefined, true, KDButtonColorIntense, undefined, undefined, {scaleImage: true}))
			data.StruggleType = data.btn;
		i++;
        allowed = true;
		return {i: i, 
            image: "Struggle", allowed: allowed, type: (KDGetCurse(item)) ? "StruggleCurse" : "Struggle"};
	},
	
	CurseInfo: (data, i, query, target, entity) => {
		let {btn, StruggleType, x, y, ButtonWidth, sg, button_index, item} = {...data};
        let allowed = !!(KDGetCurse(item));
        let action = !allowed ? null : (_b) => {
            KinkyDungeonCurseInfo(item, (KDGetCurse(item)));
            return true;
        };
        if (query) {
            return {
                i: 8, // repurpose i as priority
                allowed: allowed,
                image: "CurseInfo",
                type: "CurseInfo",
                action: action,
            };
        }
		if (allowed) {
			DrawButtonKDEx("sgCurseInfo" + button_index + sg.group, (_b) => {
				return action(_b);
			}, true, x + 495 - ButtonWidth + ((sg.left) ? -(ButtonWidth)*i : (ButtonWidth)*i), y, ButtonWidth, ButtonWidth, "", KDBaseWhite, KinkyDungeonRootDirectory + ((KDGetCurse(item) && KDCurses[KDGetCurse(item)].customIcon_RemoveInfo) ? KDCurses[KDGetCurse(item)].customIcon_RemoveInfo : "CurseInfo") + ".png", "", undefined, true, KDButtonColorIntense, undefined, undefined, {scaleImage: true});
            i++;
		} 
		return {i: i, 
            image: "CurseInfo",allowed: allowed, type: "CurseInfo"};
	},
	CurseUnlock: (data, i, query, target, entity) => {
		let {btn, StruggleType, x, y, ButtonWidth, sg, button_index, item} = {...data};
        let allowed = (KDGetCurse(data?.item))
            && !KinkyDungeonCurseAvailable(data?.item, (KDGetCurse(data?.item)));
        let action = !allowed ? null : (_b) => {
				KDSendInput("curseUnlock", {group: sg.group, index: KDStruggleGroupLinkIndex[sg.group], curse: (KDGetCurse(item))});
				return true;
			}
        if (query) {
            let ret: KDStruggleGroupReturn = {
                i: 9, // repurpose i as priority
                allowed: allowed,
                image: "CurseUnlock",
                type: "CurseUnlock",
                action: action,
            };
            
            if (KDGetCurse(data.item) && KDCurses[KDGetCurse(data.item)].customIcon_RemoveSuccess) {
                ret.image = "CustomStruggle/" + (KDGetCurse(data.item) ? KDCurses[KDGetCurse(data.item)].customIcon_RemoveSuccess : "");
            }
            if (KDGetCurse(data.item) && KDCurses[KDGetCurse(data.item)].unlockText) {
                ret.text = KDCurses[KDGetCurse(data.item)].unlockText(item);
            }
            return ret;
        }
		if (allowed) {
			DrawButtonKDEx("sgCurseUnlock" + button_index + sg.group, (_b) => {
				return action(_b);
			}, true, x + 495 - ButtonWidth + ((sg.left) ? -(ButtonWidth)*i : (ButtonWidth)*i), y, 
            ButtonWidth, ButtonWidth, "", KDBaseWhite, 
            KinkyDungeonRootDirectory
                + ((KDGetCurse(item) && KDCurses[KDGetCurse(item)].customIcon_RemoveSuccess)
                ? "CustomStruggle/" + KDCurses[KDGetCurse(item)].customIcon_RemoveSuccess : "CurseUnlock") + ".png", 
                "", undefined, true, KDButtonColorIntense, undefined, undefined, {scaleImage: true});
            i++;
		}
		return {i: i, allowed: allowed, type: "CurseUnlock"};
	},
    CurseUnlock2: (data, i, query, target, entity) => {
		let {btn, StruggleType, x, y, ButtonWidth, sg, button_index, item} = {...data};
        let allowed = (KDGetCurse(data?.item))
            && !KinkyDungeonCurseAvailable_Alt(data?.item, (KDGetCurse(data?.item)));
        let action = !allowed ? null : (_b) => {
				KDSendInput("curseUnlock", {group: sg.group, alt: 1, index: KDStruggleGroupLinkIndex[sg.group], curse: (KDGetCurse(item))});
				return true;
			}
        if (query) {
            let ret: KDStruggleGroupReturn = {
                i: 9, // repurpose i as priority
                allowed: allowed,
                image: "CurseUnlock",
                type: "CurseUnlock2",
                action: action,
            };
            if (KDGetCurse(data.item) && KDCurses[KDGetCurse(data.item)].altIcon) {
                ret.image = "CustomStruggle/" + (KDGetCurse(data.item) ? KDCurses[KDGetCurse(data.item)].altIcon : "");
            }
            if (KDGetCurse(data.item) && KDCurses[KDGetCurse(data.item)].altText) {
                ret.text = KDCurses[KDGetCurse(data.item)].altText(item);
            }
            return ret;
        }
		if (allowed) {
			DrawButtonKDEx("sgCurseUnlock_2" + button_index + sg.group, (_b) => {
				return action(_b);
			}, true, x + 495 - ButtonWidth + ((sg.left) ? -(ButtonWidth)*i : (ButtonWidth)*i), 
            y, ButtonWidth, ButtonWidth, "", KDBaseWhite, 
            KinkyDungeonRootDirectory
                + ((KDGetCurse(item) && KDCurses[KDGetCurse(item)].altIcon)
                    ? "CustomStruggle/" + KDCurses[KDGetCurse(item)].altIcon
                    : "CurseUnlock") + ".png", 
            "", undefined, true, KDButtonColorIntense, undefined, undefined, {scaleImage: true});
            i++;
		}
		return {i: i, allowed: allowed, type: "CurseUnlock"};
	},
	Remove: (data, i, query, target, entity) => {
		let {btn, StruggleType, x, y, ButtonWidth, sg, button_index, item} = {...data};
        let allowed = !(KDGetCurse(item)) && !sg.blocked;
        let img = "Unlock";
        if (data?.item.lock) img = KinkyDungeonRootDirectory + "Locks/" + data?.item.lock + ".png";
        let action = (_b) => {
            if (KinkyDungeonFastStruggle) {
                KinkyDungeonFastStruggleGroup = sg.group;
                KinkyDungeonFastStruggleType = (item.lock) ? "Unlock" : "Remove";
            } else
                KDSendInput("struggle", {
                    group: sg.group,
                    image: data?.item.lock ? img : "Remove", index: KDStruggleGroupLinkIndex[sg.group], type: (item.lock) ? "Unlock" : "Remove"});
            return true;
        };
        if (query) {
            return {
                i: 9, // repurpose i as priority
                allowed:allowed,
                image: data?.item.lock ? img : "Remove",
                type: data?.item.lock ? "Unlock" : "Remove",
                action: action,
            };
        }
		if (allowed) {

			let toolSprite = (item.lock) ? KDGetLockVisual(item) : "Buckle.png";
			if (DrawButtonKDEx("sgRemove" + button_index + sg.group, (_b) => {
				return action(_b);
			}, true, x + 495 - ButtonWidth + ((sg.left) ? -(ButtonWidth)*i : (ButtonWidth)*i), y, ButtonWidth, ButtonWidth, "", KDBaseWhite, KinkyDungeonRootDirectory + toolSprite, "", undefined, true, KDButtonColorIntense, undefined, undefined, {scaleImage: true}))
				data.StruggleType = (item.lock) ? "Unlock" : "Remove";
			i++;
		}
		return {i: i, allowed: allowed, type: 
           item.lock ? "Unlock" : "Remove",
        image: data?.item.lock ? img : "Remove",
        };
	},
	Cut: (data, i, query, target, entity) => {
		let {btn, StruggleType, x, y, ButtonWidth, sg, button_index, item} = {...data};
        let name = ((KinkyDungeonPlayerDamage && KinkyDungeonPlayerDamage.name && !KinkyDungeonPlayerDamage.unarmed) ? "Items/" + KDGetItemImage(KinkyDungeonPlayerDamage, KDPlayer()) : "Cut");
			
        let img = KinkyDungeonRootDirectory + name + ".png";
        let allowed = !(KDGetCurse(item))
            && !sg.blocked
            && (KinkyDungeonAllWeapon().some(
                (inv) => {return KDWeapon(inv).light
                    && KDWeapon(inv).cutBonus != undefined;})
                    || KinkyDungeonGetAffinity(false, "Sharp"))
            && !sg.noCut;
        let action = !allowed ? null : (_b) => {
            if (KinkyDungeonFastStruggle) {
                KinkyDungeonFastStruggleGroup = sg.group;
                KinkyDungeonFastStruggleType = "Cut";
            } else
                KDSendInput("struggle", {group: sg.group,
                    image: img, index: KDStruggleGroupLinkIndex[sg.group], type: "Cut"});
                //KinkyDungeonStruggle(sg, "Cut");
            return true;
        };
        if (query) {
            return {
                i: 5, // repurpose i as priority
                allowed: allowed,
                type: "Cut",
                image: img,
                action: action,
            };
        }
		if (allowed) {
			if (
				DrawButtonKDEx("sgCut" + button_index + sg.group, (_b) => {
					return action(_b);
				}, true, x + 495 - ButtonWidth + ((sg.left) ? -(ButtonWidth)*i : (ButtonWidth)*i), y, ButtonWidth, ButtonWidth, "",
						(sg.magic) ? "#8394ff" : KDBaseWhite, KinkyDungeonRootDirectory + name + ".png", 
                        "", undefined, true, (sg.magic) ? "#8394ff" : KDButtonColorIntense, undefined, undefined, {scaleImage: true}))
				data.StruggleType = btn;
			i++;
		}
		return {i: i,
            image: img, allowed: allowed, type: "Cut"};
	},
	Pick: (data, i, query, target, entity) => {
		let {btn, StruggleType, x, y, ButtonWidth, sg, button_index, item} = {...data};
        let allowed = !!(!(KDGetCurse(data?.item))
        && !data?.sg.blocked
        && data.btn == "Pick"
        && KinkyDungeonItemCount("Pick") > 0
        && data.item.lock);
        let action = !allowed ? null : (_b) => {
            if (KinkyDungeonFastStruggle) {
                KinkyDungeonFastStruggleGroup = sg.group;
                KinkyDungeonFastStruggleType = "Pick";
            } else
                KDSendInput("struggle", {group: sg.group,
                    image: "UseTool", index: KDStruggleGroupLinkIndex[sg.group], type: "Pick"});
                //KinkyDungeonStruggle(sg, "Pick");
            return true;
        };
        if (query) {
            return {
                i: 3, // repurpose i as priority
                allowed: allowed,
                type: "Pick",
                image: "UseTool",
                action: action,
            };
        }
		if (allowed) {
			if (
				DrawButtonKDEx("sgPick" + button_index + sg.group, (_b) => {
					return action(_b);
				}, true, x + 495 - ButtonWidth + ((sg.left) ? -(ButtonWidth)*i : (ButtonWidth)*i), y, ButtonWidth, ButtonWidth, "", KDBaseWhite, KinkyDungeonRootDirectory + "UseTool.png", "", undefined, true, KDButtonColorIntense, undefined, undefined, {scaleImage: true}))
				data.StruggleType = btn;
                
			i++;
		}
		return {i: i,
            image: "UseTool", allowed: allowed, type: "Pick"};
	},
	CommandWord: (data, i, query, target, entity) => {
		let {sg, item} = {...data};
		let spell = KDHasSpell("CommandWord") ? KinkyDungeonFindSpell("CommandWord", true)
			: null;
		let allowed = !!(spell && target?.player && item?.lock
			&& KDMagicLocks.includes(item.lock)
            && KDIsItemAccessible(item));
		if (!query) return {i: i, allowed: false, type: "CommandWord"};
		return {
			i: 4, // repurpose i as priority
			allowed: allowed,
			type: "CommandWord",
			image: KinkyDungeonRootDirectory + "InventoryAction/CommandWord.png",
			text: spell ? TextGet("KinkyDungeonSpell" + spell.name) : undefined,
			action: !allowed ? null : (_b) => {
				KDSendInput("tryCastSpell", {
					tx: KDPlayer().x, ty: KDPlayer().y,
					spellname: spell.name, player: KDPlayer(),
					lockGroup: sg.group, lockIndex: KDStruggleGroupLinkIndex[sg.group],
				});
				return true;
			},
		};
	},
    CommandWordGreater: (data, i, query, target, entity) => {
		let {sg, item} = {...data};
		let spell = KDHasSpell("CommandWordGreater") ?
            KinkyDungeonFindSpell("CommandWordGreater", true) : null;
		let allowed = !!(spell && target?.player && item?.lock
			&& KDMagicLocks.includes(item.lock) && KDIsItemAccessible(item));
		if (!query) return {i: i, allowed: false, type: "CommandWordGreater"};
		return {
			i: 4, // repurpose i as priority
			allowed: allowed,
			type: "CommandWordGreater",
			image: KinkyDungeonRootDirectory + "Spells/CommandWordGreater.png",
			text: spell ? TextGet("KinkyDungeonSpell" + spell.name) : undefined,
			action: !allowed ? null : (_b) => {
				KDSendInput("tryCastSpell", {
					tx: KDPlayer().x, ty: KDPlayer().y,
					spellname: spell.name, player: KDPlayer(),
				});
				return true;
			},
		};
	},
	ContextMenu: (data, i, query, target, entity) => {
        if (query) {
            return {
                i: 0, // repurpose i as priority
                allowed: false, // not a real action
                type: "ContextMenu",
            };
        }
		let {btn, StruggleType, x, y, ButtonWidth, sg, button_index, item} = {...data};
        let allowed = false;
        if (
            DrawButtonKDExContext("sgContext" + button_index + sg.group, "RestraintContext", (_b) => {
                if (KDContextMenu && KDCurrentHoverButton?.contextMenu) {
                    if (KDDrawGameContextMenu[KDCurrentHoverButton.contextMenu](false, MouseX, MouseY).length > 0) {
                        KDContextMenu = !KDContextMenu;
                    }
                } else if (KDDrawGameContextMenu[KinkyDungeonDrawState]) {
                    if (KDDrawGameContextMenu[KinkyDungeonDrawState](false, MouseX, MouseY).length > 0) {
                        KDContextMenu = !KDContextMenu;
                    }
                } else KDContextMenu = false;
                if (KDContextMenu) {
                    KDContextX = MouseX - 350;
                    KDContextY = MouseY;
                    KDContextStage = "";
                }
                return true;
            }, true, x + 495 - ButtonWidth + ((sg.left) ? -(ButtonWidth)*i : (ButtonWidth)*i), y, ButtonWidth, ButtonWidth, "", KDBaseWhite, KinkyDungeonRootDirectory + "ContextMenu.png", "", undefined, true, KDButtonColorIntense, undefined, undefined, {scaleImage: true}))
            data.StruggleType = btn;
            
        i++;
        allowed = true;
		return {i: i, allowed: allowed, type: "ContextMenu"};
	},
}

function KDGetStruggleButtons(data: KDStruggleButtonGetData) {
	if (KDToggles.StruggleContext) return ["ContextMenu"];
	return ["Struggle", "CurseInfo", "CurseUnlock", "CurseUnlock2", "Cut", "Remove", "Pick"];
}

function KDGetStruggleContextMenu(item: item, sg: StruggleGroup, target: entity, entity: entity) {
	return ["Struggle", "CurseInfo", "CurseUnlock", "CurseUnlock2", "Cut", "Remove", "Pick", "CommandWord", "CommandWordGreater"];
}