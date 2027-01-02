interface HypnoButton {
    x: number,
    y: number,
    width: number,
    height: number,
    alpha: number,
    clicked?: boolean,
    duration: number,
    startTick: number,
    buff: string,
    amount: number,
    extratrance: number,
    textKey: string,
    textData: Record<string, string>,
    alphaRate: number,
    textKey_after: string,
    callback?: string,
    callbackdata?: any,
    player?: number,
    zIndex?: number,
    renderType?: string,
}

let KDHypnoTextInfo: {[_: string]: KDHypnoTextInfoType} = {};
interface KDHypnoTextInfoTypeBasic {
    id: string,
    text: string,
    color: string,
    stage: number,
    //keepUntil: number,
}
interface KDHypnoTextInfoTypeProps {
    y: number,
    alpha: number,
    fadeInDelay: number,
    fadeOutDelay: number,
}

interface KDHypnoTextInfoType extends KDHypnoTextInfoTypeBasic, KDHypnoTextInfoTypeProps {
}

interface KDHypnoRenderType {
    render: (button: HypnoButton, x: number, y: number, alpha: number, trance: number) => void
}

let KDHypnoRenderTypes: Record<string, KDHypnoRenderType> = {
    Default: {
        render: KDDrawHypnoButton,
    },
    Spiral: {
        render: (button: HypnoButton, x: number, y: number, alpha: number, trance: number) => {
            KDDrawHypnoButton(button, x, y, alpha);
            if (!KDToggles.HypnoSpiral) return;

            let mask = FillRectKD(kdcanvas, kdpixisprites, 
                "hypnobutton_" + button.x + "," + button.y + "," + button.textKey + "_mask", {
                Left: x - KDHypnoIntensity,
                Top: y - KDHypnoIntensity,
                Width: button.width*KinkyDungeonGridSizeDisplay + 2*KDHypnoIntensity,
                Height: button.height*KinkyDungeonGridSizeDisplay + 2*KDHypnoIntensity, 
                Color: KDBaseWhite,
                zIndex: button.zIndex + 100 + 0.01,
                alpha: 1.0
            });

            let angle = kdpixisprites.get("hypnobutton_" + button.x + "," + button.y + "," + button.textKey + "_spiral")?.rotation || 0;
            let exists = !!kdpixisprites.get("hypnobutton_" + button.x + "," + button.y + "," + button.textKey + "_spiral");
            let ang = (angle + KDDrawDelta * KDHypnoSpin * (1 + trance * KDHypnoSpinMult)) % (Math.PI * 2);

            let spiral = KDDraw(kdcanvas, kdpixisprites, "hypnobutton_" + button.x + "," + button.y + "," + button.textKey + "_spiral",
                KinkyDungeonRootDirectory + "HypnoSpiral.png", 
                 x + button.width*KinkyDungeonGridSizeDisplay/2, 
                 y + button.height*KinkyDungeonGridSizeDisplay/2, 
                undefined, undefined,
                ang, {
                    zIndex: button.zIndex + 100 + 0.01,
                    mask: mask,
                    alpha: (0.1 + 0.9 * trance) * alpha * 0.4 * (0.7 + 0.3 * Math.sin((CommonTime() / 3000) % (Math.PI * 2)))
                }
            )
            if (!spiral) return;
            if (!exists) {
                spiral.anchor.set(0.5);

            }
            spiral.scale.set(1.1* button.width*KinkyDungeonGridSizeDisplay/512);
            spiral.rotation = ang;
            
        },
    },

}

let KDHypnoSpin = 0.0005;
let KDHypnoSpinMult = 4;

let KDDollHypnoSuggestions = 10;

let KDHypnoDefaultAlphaRate = 0.5;
let KDMaxHypnoButtons = 20;

function KDDrawHypnoOverlay(xoff: number, yoff: number, xmult: number, ymult: number, alpha: number, delta: number = KinkyDungeonDrawDelta) {
    if (alpha == 0) return;
    if (!KinkyDungeonStatsChoice.get("NoHypno")) {
        let trance = KDEntityBuffedStat(KDPlayer(), "Hypnosis")/100;
        if (!KDGameData.HypnoButtons) {
            KDGameData.HypnoButtons = [];
        }
        let newButtons = [];
        let ii = 0;
        for (let button of KDGameData.HypnoButtons) {
            if (KDGameData.HypnoButtons.length <= KDMaxHypnoButtons
                || ii++ > KDGameData.HypnoButtons.length - KDMaxHypnoButtons) {
                if (button.clicked || KinkyDungeonCurrentTick > button.startTick + button.duration) {
                    button.alpha -= 2*button.alphaRate*delta*0.001;
                } else if (button.alpha < 1) {
                    button.alpha += delta * button.alphaRate*0.001;
                    if (button.alpha > 1) button.alpha = 1;
                }
                if (button.alpha > 0) {
                    KDHypnoRenderTypes[button.renderType || "Default"].render(
                        button, xoff + button.x * xmult, yoff + button.y * ymult, alpha * button.alpha, trance);
                    newButtons.push(button);
                }
            }
            
        }
        KDGameData.HypnoButtons = newButtons;
        KDDoHypnoText(delta);
    }
}

let KDStandardHypnoDuration = 20;
let KDMaxHypnoButtonPlacementAttempts = 64;
let KDStandardHypnoHeight = 1;
let KDStandardHypnoWidth = 2;
let KDStandardHypnoDist = 5;

function KDAddHypnoButton(buff: string, amount: number, textKey: string, textData?: Record<string, string>, textKey_after?: string,
        callback?: {name: string, data: any}, player?: number, duration?: number, extraTrance?: number, x?: number, y?: number, renderType?: string) {
    localStorage.setItem("sawHypno", "1");

    let width = KDStandardHypnoWidth;
    let setPoint = (button) => {
        
        let angle = KDRandom() * Math.PI * 2;
        let length = 1 + KDRandom() * KDStandardHypnoDist;
        button.x = Math.round(Math.cos(angle) * length);
        button.y = Math.round(Math.sin(angle) * length);
    }

    if (!KDGameData.HypnoButtons) {
        KDGameData.HypnoButtons = [];
    }

    let isOnScreen: (button: HypnoButton) => boolean = (button) => {
        if (!KDPlayer()) return true;
        let rx = KDPlayer().x - KinkyDungeonCamX + button.x;
        let ry = KDPlayer().y - KinkyDungeonCamY + button.y;
        return rx >= KDPlayerPortraitWidth/KinkyDungeonGridSizeDisplay && ry >= 0
            && rx + button.width <= Math.floor(PIXIWidth/KinkyDungeonGridSizeDisplay)
            && ry + button.height <= Math.floor(PIXIHeight/KinkyDungeonGridSizeDisplay);
    }

    let button: HypnoButton = {
        x: x || 0,
        y: y || 0,
        alpha: 0,
        alphaRate: KDHypnoDefaultAlphaRate * (0.5 + KDRandom()),
        amount: amount,
        buff: buff,
        extratrance: extraTrance,
        duration: duration || Math.floor(KDStandardHypnoDuration * (0.5 + KDRandom())),
        height: KDStandardHypnoHeight,
        startTick: KinkyDungeonCurrentTick,
        textKey: textKey,
        textData: textData,
        textKey_after: textKey_after,
        width: width,
        clicked: false,
        callback: callback?.name,
        callbackdata: callback?.data,
        player: player,
        renderType: renderType,
        zIndex: KDRandom(),
    };
    if (!x && !y) {
        setPoint(button);
    }
    
    // check for overlaps
    let ii = 0;
    while (ii++ < KDMaxHypnoButtonPlacementAttempts) {
        for (let hb of KDGameData.HypnoButtons) {
            if (((
                (hb.x) == button.x
                || (hb.x+1) == button.x
                || (hb.x-1) == button.x
            ) && hb.y == button.y
            )) {
                setPoint(button);
            } else if (((
                (button.x) == 0
                || (button.x+1) == 0
            ) && button.y == 0
            )) {
                setPoint(button);
            } else if (!isOnScreen(button)) {
                setPoint(button);
            }
        }
    }

    KDGameData.HypnoButtons.push(button);
    return button;
}



let KDMinHypnoButtonAlpha = 0.75;

function KDDrawHypnoButton(button: HypnoButton, x: number, y: number, alpha: number) {

    if (DrawButtonKDEx("hypnobutton_" + button.x + "," + button.y + "," + button.textKey, 
        (data) => {
            if (alpha >= KDMinHypnoButtonAlpha) {
                if (button.textKey_after) {
                    button.textKey = button.textKey_after;
                    delete button.textKey_after;
                } else {
                    button.clicked = true;
                    let player = KDPlayer();
                    if (button.extratrance && player) {
                        KDAddTrance(player, button.extratrance);
                    }
                    if (button.amount && player) {
                        KDAddSpecialStat(button.buff, player, button.amount, true);
                    }
                    if (button.callback && KinkyDungeonFindID(button.player)) {
                        if (KDHypnoCallbacks[button.callback]) {
                            KDHypnoCallbacks[button.callback](button.callbackdata);
                        }
                    }
                }
            }
           
            return true;
        }, 
        alpha > 0, 
        x - KDHypnoIntensity - 1, 
        y - KDHypnoIntensity - 1, 
        button.width * KinkyDungeonGridSizeDisplay + 2 * KDHypnoIntensity + 2, 
        button.height * KinkyDungeonGridSizeDisplay + 2 * KDHypnoIntensity + 2, 
        TextGet(button.textKey), 
        KDBaseWhite, undefined, undefined, 
        undefined, true, 
        KDButtonColor, undefined, undefined, {
            alpha: alpha * 0.4,
            textalpha: alpha,
            zIndex: 100 + button.zIndex || 0,
        })) {
        if (button.textKey_after) {
            button.textKey = button.textKey_after;
            delete button.textKey_after;
        }
        if (button.alpha < 1 && !(button.clicked || KinkyDungeonCurrentTick > button.startTick + button.duration)) {
            button.alpha += 3*KinkyDungeonDrawDelta * button.alphaRate*0.001;
            if (button.alpha > 1) button.alpha = 1;
        }
    }
}


let KDHypnoCallbacks : Record<string, (data: any) => void> = {
    DollAccept: (data) => {
        let player = KinkyDungeonFindID(data.player);
        if (!player) return;
        if (KinkyDungeonJailGuard()?.IntentAction == "CaptureDollShoppe") {
            KDStunTurns(10, true);
            //KDStunTurns(Math.floor(2 * (0.5 + KDRandom())), true);
        } else {
            
            // freeze the player and call an NPC to make the player a doll
            KinkyDungeonSetFlag("GuardCalled", 35);
            KDGameData.JailGuard = 0;
            let entity = KinkyDungeonCallGuard(player.x, player.y,
                    true, true, undefined, "Dressmaker", "dolldressmaker");
            if (entity) {
                if (KDIntentEvents.CaptureDollShoppe.trigger(entity, {})) {
                    KinkyDungeonSetFlag("dollpickup", 300);
                    KDStunTurns(10, true);
                } else {
                    KDStunTurns(10, true);
                }
            }
        }
    },
    DollStill: (data) => {
        if (!KDPlayer()) return;
        KDStunTurns(Math.floor(2 * (0.5 + KDRandom())), false);
    },
    DollSilent: (data) => {
        let player = KinkyDungeonFindID(data.player);
        if (!player) return;
        KDApplyGenBuffs(player, "Silenced", Math.floor(5 * (0.5 + KDRandom())));
    },
}

let KDHypnoSpiralProgress = 0;

function KDDrawAntiHypnosis() {
    FillRectKD(kdcanvas, kdpixisprites, "antiHypnoBG", {
        Left: 0,
        Top: 0,
        Width: PIXIWidth,
        Height: PIXIHeight,
        Color: "#000000",
        zIndex: 50,
        alpha: 1,
    });

    let id = "antiHypnoGraphics";
    let g: PIXIGraphics = kdpixisprites.get(id);
    if (!g || g.destroyed) {
        g = new PIXI.Graphics();
        g.name = id;
        kdcanvas.addChild(g);
        kdpixisprites.set(id, g);
        KDHypnoSpiralProgress = 0;
    }
    kdSpritesDrawn.set(id, true);
    g.visible = true;
    g.zIndex = -100;
    g.position.set(PIXIWidth/2, PIXIHeight/2);
    KDUpdateAntiHypnosisGraphics(g, KDDrawDelta);

    KDDrawHypnoOverlay(PIXIWidth/2, PIXIHeight/2, KinkyDungeonGridSizeDisplay, KinkyDungeonGridSizeDisplay, 1, KDDrawDelta);

    let bw = 350;
    let bh = 64;
    if (MouseIn(PIXIWidth/2 - PIXIWidth/6, PIXIHeight - 200, PIXIWidth/3, 200)) {
        KDAntiHypnoBackButtonY = Math.min(KDAntiHypnoBackButtonYMax, KDAntiHypnoBackButtonY +
            (2 - KDAntiHypnoBackButtonY/KDAntiHypnoBackButtonYMax) * KDAntiHypnoBackButtonYSpeed * KDDrawDelta);
    } else {
        KDAntiHypnoBackButtonY = Math.max(0, KDAntiHypnoBackButtonY - KDAntiHypnoBackButtonYSpeed * KDDrawDelta);
    }
    if (KDAntiHypnoBackButtonY > 0) {
        DrawButtonKDEx("antiHypnoBack", () => {
            KDFadeOut = "Menu";
            KDFadeOutSpeed = 1/1000;
            KDFadeInSpeed = 1/1000;
            KDFadeColor = "#000000";
            KDCurrentFadeAlpha = 0;
            return true;
        }, true, PIXIWidth/2 - bw/2, PIXIHeight - KDAntiHypnoBackButtonY, bw, bh,
        TextGet("KDAntiHypnosisBack"), KDBaseWhite, "", undefined, undefined, undefined, undefined, undefined, undefined, {
            zIndex: 110,
        });
    }
}

let KDAntiHypnoBackButtonY = 0;
let KDAntiHypnoBackButtonYMax = 100;
let KDAntiHypnoBackButtonYSpeed = .7 * KDAntiHypnoBackButtonYMax / 1000;
function KDUpdateAntiHypnosisGraphics(g: PIXIGraphics, elapsed: number) {
    KDHypnoSpiralProgress += KDDrawDelta;
    g.clear();


}

let KDHypnoFadeOutRate: number = 0.35;
let KDHypnoFadeInRate: number = 0.8;
let KDHypnoFadeInStageInterval = 600;
let KDHypnoFadeOutStageInterval = 600;
let KDHypnoBaseY = 300;
let KDHypnoStageYInterval = 50;
let KDHypnoStageFontSize = 36;



function KDDoHypnoText(delta: number, baseY: number = KDHypnoBaseY, baseX = 500 + PIXIWidth/2, zIndex: number = 100) {
    if (!KDGameData.HypnoText) KDGameData.HypnoText = {};

    let textCurrentStage: string[] = []
    let textToDelete: string[] = [];
    let textToFade: string[] = [];

    for (let id in KDHypnoTextInfo) {
        if (!KDGameData.HypnoText[id]) {
            if (KDHypnoTextInfo[id].alpha > 0) {
                textToFade.push(id);
            } else {
                textToDelete.push(id);
            }
        }
    }
    for (let id in KDGameData.HypnoText) {
        if (KDGameData.ActiveHypnoStage != KDGameData.HypnoText[id].stage) {
            if (KDHypnoTextInfo[id] && !textToFade.includes(id)) {
                textToFade.push(id);
            }
        } else if (!KDHypnoTextInfo[id]) {
            KDAddHypnoTextInfo(KDGameData.HypnoText[id], null, -1);
            
            textCurrentStage.push(id);

        } else if (KDGameData.ActiveHypnoStage == KDGameData.HypnoText[id].stage) {
            textCurrentStage.push(id);
        }
    }
    
    let FadedOneIn = false;
    let FadedOneOut = false;
    let FadedOut = false;

    for (let id of textToFade) {
        if (KDHypnoTextInfo[id].fadeOutDelay > 0) {
            if (!FadedOneOut) {
                FadedOneOut = true;
                KDHypnoTextInfo[id].fadeOutDelay -= delta;
                FadedOut = true;
            }
        } else {
            KDHypnoTextInfo[id].alpha = Math.max(0,  KDHypnoTextInfo[id].alpha - delta * KDHypnoFadeOutRate * 0.001)
            FadedOut = true;
        }
    }

    for (let id of textToDelete) {
        delete KDHypnoTextInfo[id];
    }

    if (!FadedOut) {
        for (let id of textCurrentStage) {
            if (KDHypnoTextInfo[id].fadeInDelay > 0) {
                if (!FadedOneIn) {
                    FadedOneIn = true;
                    KDHypnoTextInfo[id].fadeInDelay -= delta;
                }
            } else if (KDHypnoTextInfo[id].alpha < 1)
                KDHypnoTextInfo[id].alpha = Math.min(1,  KDHypnoTextInfo[id].alpha + delta * KDHypnoFadeInRate * 0.001)
        }
    }
    
    // droaw

    for (let id in KDHypnoTextInfo) {
        let text = KDHypnoTextInfo[id];
        if (text.alpha == 0) continue;
        DrawTextFitKD(text.text, baseX, baseY + text.y, PIXIWidth, text.color, KDBaseBlack, 
            KDHypnoStageFontSize, "center", zIndex, text.alpha, undefined, true
        )
    }
    
}

function KDAddHypnoText(id: string, text: string, stage: number, color?: string, infoProps?: KDHypnoTextInfoTypeProps | boolean, textNum: number = -1): KDHypnoTextInfoType {
    if (!KDGameData.HypnoText) KDGameData.HypnoText = {};
    KDGameData.HypnoText[id] = {
        id: id,
        text: text,
        color: color || KDBaseWhite,
        stage: stage,
    };

    if (infoProps) {
        return KDAddHypnoTextInfo(KDGameData.HypnoText[id], 
            typeof infoProps !== "boolean" ? infoProps : undefined, textNum
        );
    }
    return null;
}


function KDAddHypnoTextInfo(text: KDHypnoTextInfoTypeBasic, textInfo: KDHypnoTextInfoTypeProps, numText: number = -1) {
    let id = text.id;
    let temp: any = {};
    Object.assign(temp, text);

    if (numText == -1) {
        numText = Object.values(KDHypnoTextInfo).filter((t) => {
                return t.stage == text.stage;
            }).length
    }
    KDHypnoTextInfo[id] = temp;
    if (!textInfo) {
        KDHypnoTextInfo[id].fadeInDelay = KDHypnoFadeInStageInterval;
        KDHypnoTextInfo[id].fadeOutDelay = KDHypnoFadeOutStageInterval;
        KDHypnoTextInfo[id].alpha = 0;
        KDHypnoTextInfo[id].y = numText * KDHypnoStageYInterval
    } else {
       Object.assign(temp, textInfo);
    }

    Object.assign(text, temp);
    
    return KDHypnoTextInfo[id];
}