
let KDButtplugClient: Buttplug.ButtplugClient = null;
let KDButtplugEngine: ButtplugPatterns.PatternEngine = null;
let KDButtplugDefaultAddress = "ws://127.0.0.1:12345";
let KDButtplugServer: string = KDButtplugDefaultAddress;
let KDButtplugBatteryCheckTime = 0;
let KDButtplugBatteryCheckInterval = 1000 * 60 * 15; // 15 minute intervals
let KDButtplugLowBattery = 30;
let KDXtoysWebhook = "";

function KDLoadToysIntegration() {
	
	if (localStorage.getItem("ButtplugConnected")) {
		KDButtplugServer = localStorage.getItem("ButtplugConnected");
		setTimeout(() => {
			KDStartButtplug(true);
		}, 1000);

		
	}

    if (localStorage.getItem("KDXtoysWebhook")) {
        KDXtoysWebhook = localStorage.getItem("KDXtoysWebhook");
    }
	
}

interface KDXtoysPayload {
    data?: any,
    /** number */
    amount?: string,
    front?: string,
    panties?: string,
    rear?: string,
    nipples?: string,
}

async function KDXtoys_Send(action: string, data: KDXtoysPayload) {
    let webhookID = KDXtoysWebhook;
    if (KDToggles.Buttplug && webhookID) {
        const params = new URLSearchParams({ ...(data ?? {}), action })
        const url = `https://webhook.xtoys.app/${webhookID}?${params.toString()}`
        await fetch(url)
    }
}


function KDUpdateButtplug() {
	if (KDToggles.Buttplug) {
		if (!KDToggleGroups.includes("Buttplug")) {
			KDToggleGroups.push("Buttplug");
		}
		KDStartButtplug();
	} else {
		if (KDToggleGroups.includes("Buttplug")) {
			KDToggleGroups.splice(KDToggleGroups.indexOf("Buttplug"), 1);
		}
		KDEndButtplug();
	}
}


async function KDButtplugScan() {
    if (KDButtplugClient.connected) {
        await KDButtplugClient.stopScanning();
        await KDButtplugClient.stopAll();
        await KDButtplugClient.disconnect();
    }
    await KDButtplugClient.connect();
    await KDButtplugClient.requestDeviceList();
    await KDButtplugClient.startScanning();
    KDSendMusicToast(TextGet("KDButtplugConnected"));
}

function KDStartButtplug(scan?: boolean) {
	if (!KDButtplugClient) {
		KDButtplugClient = new Buttplug.ButtplugClient(KDButtplugServer, {
            autoReconnect: true,
            clientName: "Kinky Dungeon"
        });
        //@ts-ignore
		KDButtplugEngine = new ButtplugPatterns.PatternEngine(KDButtplugClient);        

        KDButtplugClient.on("device.added", async ({ data: { device } }) => {
            console.log(`Found: ${device.displayName ?? device.name}`);
            KDUpdateButtplugList = true;

            if (device.canOutput("Vibrate")) {
                await device.vibrate(0.25);
                setTimeout(() => device.stop(), 300);
                KDButtplugDevices[KDGetButtplugDeviceId(device)] = {
                    id: device.name,
                    name: device.displayName ?? device.name,
                    battery: 99,
                    on: false,
                    strength: 100,
                    batteryWarning: false,
                };
                if (localStorage.getItem("buttplug_" + KDGetButtplugDeviceId(device))) {
                    KDButtplugDevices[KDGetButtplugDeviceId(device)] = JSON.parse(localStorage.getItem("buttplug_" + KDGetButtplugDeviceId(device)));
                }
                const level = await device.readSensor("Battery");
                KDButtplugDevices[KDGetButtplugDeviceId(device)].battery = Math.round(level);
                KDButtplugDevices[KDGetButtplugDeviceId(device)].on = false;
                KDButtplugDevices[KDGetButtplugDeviceId(device)].pattern = "";

                KDSendMusicToast(TextGet("KDButtplugFoundDevice") + (device.displayName ?? device.name));
                
            }
        });

        KDButtplugClient.on("device.removed", async ({ data: { device } }) => {
            console.log(`Lost: ${device.displayName ?? device.name}`);
            KDUpdateButtplugList = true;

            if (KDButtplugDevices[KDGetButtplugDeviceId(device)]) {
                KDSendMusicToast(TextGet("KDButtplugLostDevice") + (device.displayName ?? device.name));
                KDButtplugDevices[KDGetButtplugDeviceId(device)] = null;
            }
        });

        KDButtplugClient.on("connection.disconnected", ({ data: { reason } }) => {
            console.log("Disconnected:", reason ?? "unknown");
            KDUpdateButtplugList = true;
            if (reason != "TurnOff")
                KDSendMusicToast(TextGet("KDButtplugDisconnected") + reason);
        });

        KDButtplugClient.on("connection.reconnected", () => {
            console.log("Back online; device list will refresh");
            KDUpdateButtplugList = true;
            KDButtplugClient.requestDeviceList();
        });

        if (scan) {
            return KDButtplugScan().then(() => {
                localStorage.setItem("ButtplugConnected", KDButtplugServer);
            });
        }

	} else if (!KDButtplugClient.connected) {
        if (scan) {
            return KDButtplugScan().then(() => {
                localStorage.setItem("ButtplugConnected", KDButtplugServer);
            });
        }
    }
    return undefined;
}

let KDItchErrorDismissed = false;

function KDIsItchHost(): boolean {
    let host = window.location.hostname;
    return /(^|\.)itch\.(io|zone)$/.test(host);
}

/** get the iframe url with hardcoded backup*/
function KDGetItchDirectLink(): string {
    if (window.top !== window.self && /(^|\.)itch\.zone$/.test(window.location.hostname))
        return window.location.href;
	return TextGet("KDItchWebsocketBackupLink");
}

function KDShowItchWebsocketPopup() {
	const id = "kinky-dungeon-itch-websocket";
	if (document.querySelector(`#${id}`)) {
		return;
	}
	const link = KDGetItchDirectLink();

	const backdrop = document.createElement("div");
	backdrop.id = id;
	Object.assign(backdrop.style, {
		position: "fixed",
		inset: 0,
		backgroundColor: "#000000a0",
		fontFamily: "'Arial', sans-serif",
		fontSize: "1.8vmin",
		lineHeight: 1.6,
		zIndex: 1000,
	});

	const modal = document.createElement("div");
	Object.assign(modal.style, {
		position: "absolute",
		display: "flex",
		flexFlow: "column nowrap",
		width: "90vw",
		maxWidth: "1000px",
		maxHeight: "90vh",
		overflowY: "auto",
		backgroundColor: "#282828",
		color: "#fafafa",
		left: "50%",
		top: "50%",
		transform: "translate(-50%, -50%)",
		padding: "1rem",
		borderRadius: "2px",
		boxShadow: "1px 1px 40px -8px #ffffff80",
	});
	backdrop.appendChild(modal);

	const heading = document.createElement("h1");
	heading.style.textAlign = "center";
	heading.textContent = TextGetFallback("KDItchWebsocketHeading", "Connection Failed");
	modal.appendChild(heading);

	const hr = document.createElement("hr");
	Object.assign(hr.style, {
		border: `1px solid ${KDBorderColor}`,
		margin: "0 0 1.5em",
	});
	modal.appendChild(hr);

	const paragraph = (text: string) => {
		const p = document.createElement("p");
		Object.assign(p.style, {
			margin: "0 0 0.75em",
			fontSize: "1.25em",
			whiteSpace: "pre-line",
		});
		p.textContent = text.replaceAll("\\n", "\n");
		modal.appendChild(p);
		return p;
	};

	const linkStyle = {
		color: KDBorderColor,
		overflowWrap: "anywhere",
	};
    
	const highlightParagraph = (text: string) => {
		const p = paragraph("");
		text = text.replaceAll("\\n", "\n");

		let lastIndex = 0;
		for (let m of text.matchAll(/(?:https?|chrome):\/\/[^\s'"]+/g)) {
			p.appendChild(document.createTextNode(text.slice(lastIndex, m.index)));
			const url = m[0];
			const span = document.createElement("span");
			span.textContent = url;
			Object.assign(span.style, linkStyle, {
				cursor: "pointer",
				textDecoration: "underline",
			});
			span.title = TextGetFallback("KDItchWebsocketCopyHint", "Click to copy");
			span.addEventListener("click", () => {
				navigator.clipboard.writeText(url).then(() => {
					span.textContent = TextGetFallback("KDItchWebsocketCopied", "(copied to clipboard)");
					setTimeout(() => {span.textContent = url;}, 1500);
				}, (err) => console.error(err));
			});
			p.appendChild(span);
			lastIndex = m.index + url.length;
		}

		p.appendChild(document.createTextNode(text.slice(lastIndex)));
		return p;
	};

	highlightParagraph(TextGetFallback("KDItchWebsocketPermissions",
        "Hi! It looks like you are on itch.io and the websocket connection failed. If you haven't tried already, please add 'https://html-classic.itch.zone' and 'https://ada18980.itch.io:443' to your browser's permissions for 'Devices and Apps' and 'Local Network'."));
	highlightParagraph(TextGetFallback("KDItchWebsocketChromium",
        "This should work in firefox. In Chromium you may simply need to use the following link:"));

	const linkP = paragraph("");
	const a = document.createElement("a");
	a.href = link;
	a.target = "_blank";
	a.rel = "noopener";
	a.textContent = link;
	Object.assign(a.style, {
		color: KDBorderColor,
		overflowWrap: "anywhere",
		userSelect: "all",
	});
	linkP.appendChild(a);

	paragraph(TextGetFallback("KDItchWebsocketBackup", 
        "I can make no guarantees the link will not change/become invalidated by itch.io, so keep your saves backed up somewhere. You can make a full backup using the button in the bottom right of the main settings tab."));

	const buttons = document.createElement("div");
	Object.assign(buttons.style, {
		display: "flex",
		flexFlow: "row wrap",
		justifyContent: "flex-end",
		gap: "1em",
	});
	modal.appendChild(buttons);

	const closeButton = KinkyDungeonErrorModalButton(TextGetFallback("KDErrorModalClose", "Close"));
	closeButton.addEventListener("click", () => {
		backdrop.remove();
	});

	const closeForeverButton = KinkyDungeonErrorModalButton(TextGetFallback("KDErrorModalCloseForever", "Close"));
	closeForeverButton.addEventListener("click", () => {
		backdrop.remove();
        KDItchErrorDismissed = true;
	});
	buttons.appendChild(closeForeverButton);
	buttons.appendChild(closeButton);

    

	document.body.appendChild(backdrop);
}

let KDUpdateButtplugList = false;

function KDEndButtplug() {
	if (KDButtplugClient) {
		if (KDButtplugClient.connected) {
			// turn off all devices
			for (let device of KDButtplugClient.devices) {
				device.stop();
			}

			KDButtplugClient.disconnect("TurnOff");
		}
		KDButtplugClient.dispose();
		KDButtplugClient = null;
        KDButtplugEngine = null;
        KDButtplugDevices = {};
	}
}

// Make sure buttplug disconnects when you end the game
window.addEventListener("beforeunload", (ev) => {
	KDEndButtplug();
})

KDCustomToggleTab.Buttplug = KDDrawButtplugTab;

async function KDRunButtplug() {
    if (!KDButtplugClient?.connected) {
        KDButtplugDevices = {};
    }
    if (KDButtplugClient && CommonTime() > KDButtplugBatteryCheckTime) {
        for (let device of KDButtplugClient.devices) {
            if (KDButtplugDevices[KDGetButtplugDeviceId(device)]) {
                if (device.canRead("Battery")) {
                    const level = await device.readSensor("Battery");
                    KDButtplugDevices[KDGetButtplugDeviceId(device)].battery = Math.round(level);
                    if (!KDButtplugDevices[KDGetButtplugDeviceId(device)].batteryWarning && level < KDButtplugLowBattery) {
                        KDButtplugDevices[KDGetButtplugDeviceId(device)].batteryWarning = true;
                        KDSendMusicToast(TextGet("KDButtplugLowBattery", {
                            DEVICE: (device.displayName ?? device.name)
                        }));

                    } else if (KDButtplugDevices[KDGetButtplugDeviceId(device)].batteryWarning && level > 5 + KDButtplugLowBattery) {
                        KDButtplugDevices[KDGetButtplugDeviceId(device)].batteryWarning = false;
                    }
                }
            }
        }

        KDButtplugBatteryCheckTime = CommonTime() + KDButtplugBatteryCheckInterval;
    }
}

function KDDrawButtplugTab(centerX?: number) {
    if (centerX == undefined) {
        centerX = 500 + (PIXIWidth - 500)/2;
    }
    let addressOff = 300;
    DrawTextFitKD(TextGet("KDButtplugInfo"), 
    centerX, 140, 1200, KDBaseWhite, undefined, undefined, "center");

    let TF = KDTextField("KDButtplugAddress", centerX - 400 - addressOff, 220, 800, 40, undefined, undefined, "500");
    if (TF.Created) {
		//@ts-ignore
        TF.Element.placeholder = KDButtplugDefaultAddress;
        TF.Element.oninput = (ev) => {
            KDButtplugServer = ElementValue("KDButtplugAddress") || KDButtplugDefaultAddress;
            if (KDButtplugClient) {
                KDEndButtplug();
            }
        }
    }

    
    DrawTextFitKD(TextGet("KDXtoysWebhookID"), 
    centerX, PIXIHeight - 240, 1200, KDBaseWhite, undefined, undefined, "center");

    TF = KDTextField("KDXToysID", centerX - 400, PIXIHeight - 200, 800, 40, undefined, undefined, "500");
    if (TF.Created) {
        ElementValue("KDXToysID", KDXtoysWebhook);
        TF.Element.oninput = (ev) => {
            KDXtoysWebhook = ElementValue("KDXToysID") || "";
            localStorage.setItem("KDXtoysWebhook", KDXtoysWebhook);
        }
    }

    
    DrawButtonKDEx("KBBackOptions", () => {
        KinkyDungeonKeybindingsTemp = Object.assign({}, KinkyDungeonKeybindingsTemp);
        if (KinkyDungeonGameFlag) {
            KinkyDungeonState = "Game";
        } else KinkyDungeonState = "Menu";
        
        KDOptionFilter = "";
        KDConsentFilter = "";
        //ServerAccountUpdate.QueueData({ KinkyDungeonKeybindings: KinkyDungeonKeybindings });
        return true;
    }, true, 975, 900, 550, 64, TextGet("GameReturnToMenuFromOptions"), KDBaseWhite, "", undefined, undefined, undefined, undefined,
    undefined, undefined, {
        hotkey: KDHotkeyToText(KinkyDungeonKeySkip[0]),
        hotkeyPress: KinkyDungeonKeySkip[0],
    }
    );


    DrawTextFitKD(TextGet(KDButtplugClient?.connected ? "KDConnected" : "KDNotConnected"), 
    centerX - addressOff, 285, 1200, KDButtplugClient?.connected ? KDBaseLightGreen : KDBaseLightGrey, undefined, undefined, "center");


    DrawButtonKDEx("KDBPConnect", async (bdata) => {
        if (!KDButtplugClient?.connected && KDButtplugClient) {
            KDStartButtplug(true)?.catch((err) => {
                console.error(err);
                if (!KDItchErrorDismissed && KDIsItchHost()) KDShowItchWebsocketPopup();
            });
        }
        return true;
    }, true, 
    centerX + 400 - addressOff + 90, 210, 220, 60, TextGet("KDConnect"), 
        KDButtplugClient?.connected ? KDBaseLightGrey : KDBaseWhite
    )
    DrawButtonKDEx("KDBPDConnect", (bdata) => {
        if (KDButtplugClient?.connected) {
            KDButtplugClient.disconnect("TurnOff");
            localStorage.removeItem("ButtplugConnected");
        }
        return true;
    }, true, 
    centerX + 400 - addressOff + 90 + 250, 210, 220, 60, TextGet("KDDisconnect"), 
        KDButtplugClient?.connected ? KDBaseWhite : KDBaseLightGrey
    )

    if (!(KDButtplugClient?.devices?.length > 0)) return;

    let listID = "KDButtplugList";
    let rowSize = 100;
    let listX = centerX - 500;
    let listY = 360;
    let listW = 1000;
    let listH = PIXIHeight - listY - 310;
	if (KDUpdateButtplugList || ShouldUpdateList(listID)) {
        KDUpdateButtplugList = false;
		PopulateList(listID, 
			listX, 
		    listY, 
			listW, listH, 50, 
			Math.floor(listH / rowSize),
			KDButtplugClient.devices, false, false, 250
		);
	}
    
    let numModes = Object.entries(KDVibeSounds).length;
    let catII = 0;
    let numModesLen = listW * 0.4;
    let widthBatt = listW * 0.35;
    if (numModes)
        for (let entry of Object.entries(KDVibeSounds)) {
            DrawTextFitKD(TextGet("KDButtplugCategory_" + entry[0]), 
                listX + (listW - numModesLen) + numModesLen/numModes* catII, listY - 20, numModesLen/numModes, KDBaseWhite, 
                undefined, undefined);
            catII++;
        }

    DrawTextFitKD(TextGet("KDButtplugCategory_Battery"), 
                listX + widthBatt, listY - 20, numModesLen/numModes, KDBaseWhite, 
                undefined, undefined);

    let hotkeyUp = KinkyDungeonKey[0];
    let hotkeyDown = KinkyDungeonKey[2];
	//@ts-ignore
	let drawn: Buttplug.Device = KDDrawScrollableList(listID, true, (
		container: PIXIContainer,
		isClickable: boolean,
		listItem: Buttplug.Device,
		listRow: number,
		visualIndex: number,
		isSelected: boolean,
		selectedIndex: number,
		list: KDScrollableListData)  => {

        let deviceSetting = KDButtplugDevices[KDGetButtplugDeviceId(listItem)];
        if (deviceSetting) {
            DrawTextFitKDTo(container, listItem.displayName || listItem.name, 
            listX + 25, listY + (visualIndex + 0.5) * rowSize, listW * 0.3, KDBaseWhite, 
            undefined, undefined, "left", undefined, undefined, undefined, 
            true, undefined, undefined, listItem.index + listItem.name);
            DrawTextFitKDTo(container, Math.round(deviceSetting.battery) + "%", 
            listX + widthBatt, listY + (visualIndex + 0.5) * rowSize, listW * 0.1, deviceSetting.battery < KDButtplugLowBattery ?
                KDBaseRed : (deviceSetting.battery > 100 - KDButtplugLowBattery ? KDBaseGreal : KDBaseWhite), 
            undefined, undefined, "center", undefined, undefined, undefined, 
            true, undefined, undefined, listItem.index + listItem.name + "Batt");


            catII = 0;
            if (numModes)
                for (let entry of Object.entries(KDVibeSounds)) {
                    DrawCheckboxKDExTo(container, KDGetButtplugDeviceId(listItem) + "checkbox_" + entry[0],
                        (bdata) => {
                            deviceSetting["Enabled_" + entry[0]] = !deviceSetting["Enabled_" + entry[0]];
                            localStorage.setItem("buttplug_" + KDGetButtplugDeviceId(listItem), JSON.stringify(deviceSetting));
                            return true;
                        }, true, 
                        listX + (listW - numModesLen) + numModesLen/numModes* catII - KDButtplugCheckSize/2, listY + (visualIndex + 0.5) * rowSize - KDButtplugCheckSize/2, 
                        KDButtplugCheckSize, KDButtplugCheckSize, "", deviceSetting["Enabled_" + entry[0]])
                    catII++;
                }
        }

        
		
		return false;
	}, undefined, false, undefined, undefined, 
    hotkeyUp, hotkeyDown);
}

let KDButtplugCheckSize = 64;

interface KDButtplugDeviceSettings {
    id: string,
    name: string,
    battery: number,
    on: boolean,
    strength: number,
    batteryWarning: boolean,
    Enabled_ItemButt?: boolean,
    Enabled_ItemVulva?: boolean,
    Enabled_ItemNipples?: boolean,
    pattern?: string,
}

let KDButtplugDevices: Record<string, KDButtplugDeviceSettings> = {};

function KDGetButtplugDeviceId(device: Buttplug.Device) {
    return device.index + device.name + device.displayName;
}

interface KDButtplugTrack {
    featureIndex: number,
    keyframes: {value: number, duration: number, easing?: string}[]

}

let KDVibeSoundsPatternMap: Record<string, ButtplugPatterns.PatternDescriptor> = {
};

KDVibeSoundsPatternMap["Default"] = {
    type: "custom",
    tracks: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0, duration: 0, easing: "step"},
                { value: 1, duration: 500, easing: "step"},
                { value: 0, duration: 500, easing: "step"},
            ],
        },
        {
            featureIndex: 1,
            keyframes: [
                { value: 1, duration: 0, easing: "step"},
                { value: 0, duration: 500, easing: "step"},
                { value: 1, duration: 500, easing: "step"},
            ],
        },
    ],
    loop: true
};
KDVibeSoundsPatternMap[KinkyDungeonRootDirectory + "Audio/Vibe1_Weak.ogg"] = {
    type: "custom",
    tracks: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0, duration: 0, easing: "step"},
                { value: 0.5, duration: 100, easing: "linear"},
                { value: 0.03, duration: 100, easing: "linear"},
                { value: 0.1, duration: 100, easing: "linear"},
                { value: 0.03, duration: 100, easing: "linear"},
                { value: 0.7, duration: 1000, easing: "linear"},
                { value: 0, duration: 100, easing: "linear"},
            ],
        },
        {
            featureIndex: 1,
            keyframes: [
                { value: 0, duration: 0, easing: "step"},
                { value: 0.1, duration: 100, easing: "linear"},
                { value: 0.03, duration: 100, easing: "linear"},
                { value: 0.5, duration: 100, easing: "linear"},
                { value: 0.03, duration: 100, easing: "linear"},
                { value: 0.7, duration: 1000, easing: "linear"},
                { value: 0, duration: 100, easing: "linear"},
            ],
        },
    ],
    loop: true
};

KDVibeSoundsPatternMap[KinkyDungeonRootDirectory + "Audio/Vibe1_Strong.ogg"] = {
    type: "custom",
    tracks: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0, duration: 0, easing: "step"},
                { value: .25, duration: 100, easing: "linear"},
                { value: 0.1, duration: 100, easing: "linear"},
                { value: 1, duration: 100, easing: "linear"},
                { value: 0.1, duration: 100, easing: "linear"},
                { value: 1, duration: 100, easing: "linear"},
                { value: 1, duration: 900},
                { value: 0, duration: 100, easing: "linear"},
            ],
        },
        {
            featureIndex: 1,
            keyframes: [
                { value: 0, duration: 0, easing: "step"},
                { value: 1, duration: 100, easing: "linear"},
                { value: 0.1, duration: 100, easing: "linear"},
                { value: 0.25, duration: 100, easing: "linear"},
                { value: 0.1, duration: 100, easing: "linear"},
                { value: 1, duration: 100, easing: "linear"},
                { value: 1, duration: 900},
                { value: 0, duration: 100, easing: "linear"},
            ],
        },
    ],
    loop: true
};
KDVibeSoundsPatternMap[KinkyDungeonRootDirectory + "Audio/Vibe1_Medium.ogg"] = {
    type: "custom",
    tracks: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0, duration: 0, easing: "step"},
                { value: 0.1, duration: 100, easing: "linear"},
                { value: 0.1, duration: 100, easing: "linear"},
                { value: 0.95, duration: 100, easing: "linear"},
                { value: 0.1, duration: 100, easing: "linear"},
                { value: 0.6, duration: 100, easing: "linear"},
                { value: 0.6, duration: 900},
                { value: 0, duration: 100, easing: "linear"},
            ],
        },
        {
            featureIndex: 1,
            keyframes: [
                { value: 0, duration: 0, easing: "step"},
                { value: 0.95, duration: 100, easing: "linear"},
                { value: 0.1, duration: 100, easing: "linear"},
                { value: 0.1, duration: 100, easing: "linear"},
                { value: 0.1, duration: 100, easing: "linear"},
                { value: 0.6, duration: 100, easing: "linear"},
                { value: 0.6, duration: 900},
                { value: 0, duration: 100, easing: "linear"},
            ],
        },
    ],
    loop: true
};
KDVibeSoundsPatternMap[KinkyDungeonRootDirectory + "Audio/Vibe2_Weak.ogg"] = {
    type: "custom",
    tracks: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0, duration: 100*1, easing: "step"},
                { value: 0.35, duration: 160*1, easing: "linear"},
                { value: 0.35, duration: 938*1, easing: "step"},
                { value: 0, duration: 100*1, easing: "linear"},
                { value: 0, duration: 200*1, easing: "step"},
                { value: 0, duration: 1498, easing: "step"},
            ],
        },
        {
            featureIndex: 1,
            keyframes: [
                { value: 0, duration: 1498, easing: "step"},
                { value: 0, duration: 100*1, easing: "step"},
                { value: 0.35, duration: 160*1, easing: "linear"},
                { value: 0.35, duration: 938*1, easing: "step"},
                { value: 0, duration: 100*1, easing: "linear"},
                { value: 0, duration: 200*1, easing: "step"},
            ],
        },
    ],
    loop: true
};
KDVibeSoundsPatternMap[KinkyDungeonRootDirectory + "Audio/Vibe2_Medium.ogg"] = {
    type: "custom",
    tracks: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0, duration: 100, easing: "step"},
                { value: 0.65, duration: 150, easing: "linear"},
                { value: 0.65, duration: 1000, easing: "step"},
                { value: 0, duration: 600, easing: "step"},
                { value: 0, duration: 1850, easing: "step"},
            ],
        },
        {
            featureIndex: 1,
            keyframes: [
                { value: 0, duration: 1850, easing: "step"},
                { value: 0, duration: 100, easing: "step"},
                { value: 0.65, duration: 150, easing: "linear"},
                { value: 0.65, duration: 1000, easing: "step"},
                { value: 0, duration: 600, easing: "step"},
            ],
        },
    ],
    loop: true
};
KDVibeSoundsPatternMap[KinkyDungeonRootDirectory + "Audio/Vibe2_Strong.ogg"] = {
    type: "custom",
    tracks: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0, duration: 0, easing: "step"},
                { value: 1, duration: Math.round(200*.86), easing: "linear"},
                { value: 1, duration: Math.round(1000*.86), easing: "step"},
                { value: 0, duration: Math.round(100*.86), easing: "step"},
                { value: 0, duration: Math.round(1300*.86), easing: "step"},
            ],
        },
        {
            featureIndex: 1,
            keyframes: [
                { value: 0, duration: Math.round(1300*.86), easing: "step"},
                { value: 1, duration: Math.round(200*.86), easing: "linear"},
                { value: 1, duration: Math.round(1000*.86), easing: "step"},
                { value: 0, duration: Math.round(100*.86), easing: "step"},
            ],
        },
    ],
    loop: true
};

KDVibeSoundsPatternMap[KinkyDungeonRootDirectory + "Audio/Vibe3_Strong.ogg"] = {
    type: "custom",
    tracks: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0, duration: Math.round(230 * .86), easing: "step"},
                { value: 1, duration: Math.round(220 * .86), easing: "step"},
                { value: 0, duration: Math.round(150 * .86), easing: "step"},
                { value: 0, duration: Math.round(400 * .86), easing: "step"},
                { value: 0, duration: Math.round(160 * .86), easing: "step"},
                { value: 1, duration: Math.round(520 * .86), easing: "step"},
                { value: 0, duration: Math.round(555 * .86), easing: "step"},
            ],
        },
        {
            featureIndex: 1,
            keyframes: [
                { value: 0, duration: Math.round(230 * .86), easing: "step"},
                { value: 0, duration: Math.round(220 * .86), easing: "step"},
                { value: 0, duration: Math.round(150 * .86), easing: "step"},
                { value: 1, duration: Math.round(400 * .86), easing: "step"},
                { value: 0, duration: Math.round(160 * .86), easing: "step"},
                { value: 1, duration: Math.round(520 * .86), easing: "step"},
                { value: 0, duration: Math.round(555 * .86), easing: "step"},
            ],
        },
    ],
    loop: true
};


KDVibeSoundsPatternMap[KinkyDungeonRootDirectory + "Audio/Vibe3_Medium.ogg"] = {
    type: "custom",
    tracks: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0, duration: 380, easing: "step"},
                { value: 1, duration: 400, easing: "step"},
                { value: 0, duration: 780, easing: "step"},
                { value: 0, duration: 400, easing: "step"},
                { value: 0, duration: 400, easing: "step"},
            ],
        },
        {
            featureIndex: 1,
            keyframes: [
                { value: 0, duration: 380, easing: "step"},
                { value: 0, duration: 400, easing: "step"},
                { value: 0, duration: 780, easing: "step"},
                { value: 1, duration: 400, easing: "step"},
                { value: 0, duration: 400, easing: "step"},
            ],
        },
    ],
    loop: true
};

KDVibeSoundsPatternMap[KinkyDungeonRootDirectory + "Audio/Vibe3_Weak.ogg"] = {
    type: "custom",
    tracks: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0.0, duration: 40, easing: "step"},
                { value: 1, duration: 800, easing: "step"},
                { value: 0.0, duration: 860, easing: "step"},
                { value: 0.0, duration: 140, easing: "step"},
                { value: 0, duration: 800, easing: "step"},
                { value: 0.0, duration: 960, easing: "step"},
            ],
        },
        {
            featureIndex: 1,
            keyframes: [
                { value: 0.0, duration: 40, easing: "step"},
                { value: 0, duration: 800, easing: "step"},
                { value: 0.0, duration: 860, easing: "step"},
                { value: 0.0, duration: 140, easing: "step"},
                { value: 1, duration: 800, easing: "step"},
                { value: 0.0, duration: 960, easing: "step"},
            ],
        },
    ],
    loop: true
};



KDVibeSoundsPatternMap[KinkyDungeonRootDirectory + "Audio/Vibe_Tease_Weak.ogg"] = {
    type: "custom",
    tracks: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0.0, duration: 10, easing: "step"},
                { value: 0.6, duration: 250, easing: "easeInOut"},
                { value: 0.0, duration: 240, easing: "step"},
                { value: 0.0, duration: 5000, easing: "step"},
            ],
        },
        {
            featureIndex: 1,
            keyframes: [
                { value: 0.0, duration: 10, easing: "step"},
                { value: 0.6, duration: 250, easing: "easeInOut"},
                { value: 0.0, duration: 240, easing: "step"},
                { value: 0.0, duration: 5000, easing: "step"},
            ],
        },
    ],
    loop: true
};
KDVibeSoundsPatternMap[KinkyDungeonRootDirectory + "Audio/Vibe_Tease_Medium.ogg"] = {
    type: "custom",
    tracks: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0.0, duration: 10, easing: "step"},
                { value: 1, duration: 250, easing: "easeInOut"},
                { value: 0.1, duration: 50, easing: "easeOut"},
                { value: 0.0, duration: 340, easing: "step"},
                { value: 0.0, duration: 5100, easing: "step"},
            ],
        },
        {
            featureIndex: 1,
            keyframes: [
                { value: 0.0, duration: 10, easing: "step"},
                { value: 0.1, duration: 150, easing: "easeInOut"},
                { value: 0.1, duration: 200, easing: "step"},
                { value: .85, duration: 150, easing: "easeInOut"},
                { value: 0.0, duration: 140, easing: "step"},
                { value: 0.0, duration: 5100, easing: "step"},
            ],
        },
    ],
    loop: true
};
KDVibeSoundsPatternMap[KinkyDungeonRootDirectory + "Audio/Vibe_Tease_Strong.ogg"] = {
    type: "custom",
    tracks: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0.0, duration: 10, easing: "step"},
                { value: 0.9, duration: 150, easing: "easeInOut"},
                { value: 0.0, duration: 150, easing: "step"},
                { value: 0.1, duration: 150, easing: "easeInOut"},
                { value: 0.0, duration: 150, easing: "step"},
                { value: 0.9, duration: 150, easing: "easeInOut"},
                { value: 0.0, duration: 150, easing: "step"},
                { value: 0.1, duration: 150, easing: "easeInOut"},
                { value: 0.0, duration: 150, easing: "step"},
                { value: 0.9, duration: 150, easing: "easeInOut"},
                { value: 0.0, duration: 150, easing: "step"},
                { value: 0.1, duration: 150, easing: "easeInOut"},
                { value: 0.0, duration: 150, easing: "step"},
                { value: 0.9, duration: 150, easing: "easeInOut"},
                { value: 0.0, duration: 100, easing: "step"},
                { value: 0.0, duration: 5000, easing: "step"},
            ],
        },
        {
            featureIndex: 1,
            keyframes: [
                { value: 0.0, duration: 10, easing: "step"},
                { value: 0.1, duration: 150, easing: "easeInOut"},
                { value: 0.0, duration: 150, easing: "step"},
                { value: 0.9, duration: 150, easing: "easeInOut"},
                { value: 0.0, duration: 150, easing: "step"},
                { value: 0.1, duration: 150, easing: "easeInOut"},
                { value: 0.0, duration: 150, easing: "step"},
                { value: 0.9, duration: 150, easing: "easeInOut"},
                { value: 0.0, duration: 150, easing: "step"},
                { value: 0.1, duration: 150, easing: "easeInOut"},
                { value: 0.0, duration: 150, easing: "step"},
                { value: 0.9, duration: 150, easing: "easeInOut"},
                { value: 0.0, duration: 150, easing: "step"},
                { value: 0.1, duration: 150, easing: "easeInOut"},
                { value: 0.0, duration: 100, easing: "step"},
                { value: 0.0, duration: 5000, easing: "step"},
            ],
        },
    ],
    loop: true
};
// validate all sounds
// also validate merged sounds with ferri


let KDMergedVibeSounds = {
    [KinkyDungeonRootDirectory + "Audio/Vibe_Tease_Strong.ogg"]: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0.0, duration: 10, easing: "step"},
                { value: 0.9, duration: 150, easing: "easeInOut"},
                { value: 0.0, duration: 150, easing: "step"},
                { value: 0.9, duration: 150, easing: "easeInOut"},
                { value: 0.0, duration: 150, easing: "step"},
                { value: 0.9, duration: 150, easing: "easeInOut"},
                { value: 0.0, duration: 150, easing: "step"},
                { value: 0.9, duration: 150, easing: "easeInOut"},
                { value: 0.0, duration: 150, easing: "step"},
                { value: 0.9, duration: 150, easing: "easeInOut"},
                { value: 0.0, duration: 150, easing: "step"},
                { value: 0.9, duration: 150, easing: "easeInOut"},
                { value: 0.0, duration: 150, easing: "step"},
                { value: 0.9, duration: 150, easing: "easeInOut"},
                { value: 0.0, duration: 400, easing: "step"},
                { value: 0.0, duration: 4800, easing: "step"},
            ],
        },
    ],
    [KinkyDungeonRootDirectory + "Audio/Vibe_Tease_Weak.ogg"]: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0.0, duration: 10, easing: "step"},
                { value: 0.6, duration: 250, easing: "easeInOut"},
                { value: 0.0, duration: 240, easing: "step"},
                { value: 0.0, duration: 5000, easing: "step"},
            ],
        },
    ],
    [KinkyDungeonRootDirectory + "Audio/Vibe_Tease_Medium.ogg"]: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0.0, duration: 10, easing: "step"},
                { value: 1, duration: 250, easing: "easeIn"},
                { value: 0, duration: 100, easing: "easeOut"},
                { value: 0.85, duration: 150, easing: "easeIn"},
                { value: 0.0, duration: 240, easing: "easeOut"},
                { value: 0.0, duration: 5000, easing: "step"},
            ],
        },
    ],
    [KinkyDungeonRootDirectory + "Audio/Vibe1_Weak.ogg"]: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0, duration: 0, easing: "step"},
                { value: 0.5, duration: 100, easing: "linear"},
                { value: 0.03, duration: 100, easing: "linear"},
                { value: 0.5, duration: 100, easing: "linear"},
                { value: 0.03, duration: 100, easing: "linear"},
                { value: 0.7, duration: 1000, easing: "linear"},
                { value: 0, duration: 100, easing: "linear"},
            ],
        },
    ],
    [KinkyDungeonRootDirectory + "Audio/Vibe1_Strong.ogg"]: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0, duration: 0, easing: "step"},
                { value: 1, duration: 100, easing: "linear"},
                { value: 0.1, duration: 100, easing: "linear"},
                { value: 1, duration: 100, easing: "linear"},
                { value: 0.1, duration: 100, easing: "linear"},
                { value: 1, duration: 100, easing: "linear"},
                { value: 1, duration: 900},
                { value: 0, duration: 100, easing: "linear"},
            ],
        },
    ],
    [KinkyDungeonRootDirectory + "Audio/Vibe1_Medium.ogg"]: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0, duration: 0, easing: "step"},
                { value: 0.95, duration: 100, easing: "linear"},
                { value: 0.1, duration: 100, easing: "linear"},
                { value: 0.95, duration: 100, easing: "linear"},
                { value: 0.1, duration: 100, easing: "linear"},
                { value: 0.6, duration: 100, easing: "linear"},
                { value: 0.6, duration: 900},
                { value: 0, duration: 100, easing: "linear"},
            ],
        },
    ],
    [KinkyDungeonRootDirectory + "Audio/Vibe2_Weak.ogg"]: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0, duration: 100*1, easing: "step"},
                { value: 0.35, duration: 160*1, easing: "linear"},
                { value: 0.35, duration: 938*1, easing: "step"},
                { value: 0, duration: 100*1, easing: "linear"},
                { value: 0, duration: 200*1, easing: "step"},
            ],
        },
    ],
    [KinkyDungeonRootDirectory + "Audio/Vibe2_Medium.ogg"]: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0, duration: 100, easing: "step"},
                { value: 0.65, duration: 150, easing: "linear"},
                { value: 0.65, duration: 1000, easing: "step"},
                { value: 0, duration: 600, easing: "step"},
            ],
        },
    ],
    [KinkyDungeonRootDirectory + "Audio/Vibe2_Strong.ogg"]: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0, duration: 0, easing: "step"},
                { value: 1, duration: Math.round(200*.86), easing: "linear"},
                { value: 1, duration: Math.round(1000*.86), easing: "step"},
                { value: 0, duration: Math.round(100*.86), easing: "step"},
            ],
        },
    ],

    [KinkyDungeonRootDirectory + "Audio/Vibe3_Strong.ogg"]: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0, duration: Math.round(230 * .86), easing: "step"},
                { value: 1, duration: Math.round(220 * .86), easing: "step"},
                { value: 0, duration: Math.round(150 * .86), easing: "step"},
                { value: 1, duration: Math.round(400 * .86), easing: "step"},
                { value: 0, duration: Math.round(160 * .86), easing: "step"},
                { value: 1, duration: Math.round(520 * .86), easing: "step"},
                { value: 0, duration: Math.round(555 * .86), easing: "step"},
            ],
        },
    ],
    [KinkyDungeonRootDirectory + "Audio/Vibe3_Medium.ogg"]: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0, duration: 300, easing: "step"},
                { value: 1, duration: 300, easing: "step"},
                { value: 0, duration: 850, easing: "step"},
                { value: 1, duration: 300, easing: "step"},
                { value: 0, duration: 600, easing: "step"},
            ],
        },
    ],
    [KinkyDungeonRootDirectory + "Audio/Vibe3_Weak.ogg"]: [
        {
            featureIndex: 0,
            keyframes: [
                { value: 0.0, duration: 140, easing: "step"},
                { value: 1, duration: 800, easing: "step"},
                { value: 0.0, duration: 860, easing: "step"},
                { value: 0.0, duration: 140, easing: "step"},
                { value: 1, duration: 800, easing: "step"},
                { value: 0.0, duration: 860, easing: "step"},
            ],
        },
    ],
}
