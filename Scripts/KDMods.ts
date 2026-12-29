let KDModsLoaded = false;

let KDMods: Record<string, File> = {};
let KDModInfo: Record<string, MODJSON> = {};
let KDModIndex = 0;
let KDModCount = 9;
let KDModSpacing = 50;

let KDGetMods = false;
let KDOffline = false;

let KDModCompat = {
	"KinkyDungeonHiddenFactions.push(": "KinkyDungeonHiddenFactionsPush(",
	"KDSetNPCLocation(": "KDMovePersistentNPC(",
	"KinkyDungeonChangeDesire(": "KDChangeDesire('','','',",
	"KinkyDungeonChangeCharge(": "KDChangeCharge('','','',",
	"KinkyDungeonChangeWill(": "KDChangeWill('','','',",
	"KinkyDungeonChangeStamina(": "KDChangeStamina('','','',",
	"KinkyDungeonChangeMana(": "KDChangeMana('','','',",
	"KDChangeBalance(": "KDChangeBalanceSrc('','','',",
	"KinkyDungeonChangeDistraction(": "KDChangeDistraction('','','',",
	"KinkyDungeonCanPickStat(": "KDCanPickPerk(",
};

/** Mod compatibility stubs */
function CharacterLoadCanvas() {}
let KinkyDungeonDresses: Record<string, KinkyDungeonDress> = new Proxy({}, {
	get: (_this, key) => KDModelDresses[key as string],
	set: (_this, key, value) => {
		KDModelDresses[key as string] = value;
		return true;
	},
	has: (_this, key) => key in KDModelDresses,
	deleteProperty: (_this, key) => delete KDModelDresses[key as string],
	ownKeys: () => Reflect.ownKeys(KDModelDresses),
	getOwnPropertyDescriptor: (_this, key) => {
		let desc = Reflect.getOwnPropertyDescriptor(KDModelDresses, key);
		if (desc) desc.configurable = true;
		return desc;
	},
});
let TextScreenCache = {
	cache: new Proxy({} as Record<string, string>, {
		get: (_this, key) => typeof key == "string" ? TextGet(key) : undefined,
		set: (_this, key, value) => {
			if (typeof key == "string") addTextKey(key, String(value));
			return true;
		},
		has: (_this, key) => typeof key == "string" && HasText(key),
	}),
};

let KDModToggleTab = "None";
let KDModListPage = 0;
let KDModPage = 0;
let KDModSettings = {};
let KDModConfigs = {};
let KDModFileCount = 0;

interface MODJSON {
	modname: string,
	moddesc: string,
	author: string,
	modbuild: string,
	gamemajor: number,
	gameminor: number,
	gamepatch_min: number,
	gamepatch_max: number,
	/** Higher = earlier */
	priority: number,
	/** number is minimum version number  UNIMPLEMENTED */
	dependencies?: Record<string, number>,
	/** optional or recommended  UNIMPLEMENTED */
	optional?: Record<string, string>,
	/** warn or error  UNIMPLEMENTED */
	incompatibilities?: Record<string, string>,
	/** if the mod id is present, loads before. UNIMPLEMENTED */
	loadbefore?: string[],
	/** if the mod id is present, loads after. UNIMPLEMENTED */
	loadafter?: string[],
	/** if the mod needs to load certain files first, specify them here */
	fileorder?: string[],
}

function KDLoadModJSON(json: string): MODJSON {
	let ret: MODJSON = {
		modname: "",
		moddesc: "",
		author: "",

		modbuild: "",
		gamemajor: 5,
		gameminor: 3,
		gamepatch_min: -1,
		gamepatch_max: -1,
		priority: 0,
		fileorder: [],
	};

	try {
		// Reduce chance of bomb
		if (json.length < 100000) {
			Object.assign(ret, JSON.parse(json));
		}
	} catch (e) {
		console.log(e.toString());
	}

	return ret;
}

function KDGetAPI() {
	//@ts-ignore
	let API = window.kdAPI;
	if (API) {return API;}
	return null;
}

interface KDUserData {
	/** directory + filename */
	base: string,
	/**  filename */
	name: string,
	/** directory */
	directory: string,
	/** is this a dir */
	isDirectory?: true,
	file?: Uint8Array,
}

interface KDUserDataOpRet {
	ok: boolean,
	error?: string,
}

async function KDGetUserData(): Promise<KDUserData[]> {
	try {
		let API = KDGetAPI();
		if (API) {
			KDOffline = true;
			return await API.getUserData();
		}
	} catch (err) {
		console.error(err);
	}
	return [];
}

async function KDWriteUserDataFile(relativePath: string,
	data: string | ArrayBuffer | ArrayBufferView,
	folder?: boolean): Promise<KDUserDataOpRet> {
	try {
		let API = KDGetAPI();
		if (API) {
			KDOffline = true;
			return await API.writeUserDataFile(relativePath, folder ? null : data, !!folder);
		}
		return {ok: false, error: "No API- offline only feature"};
	} catch (err) {
		console.error(err);
		return {ok: false, error: String(err?.message || err)};
	}
}
async function KDDeleteUserDataFile(relativePath: string): Promise<KDUserDataOpRet> {
	try {
		let API = KDGetAPI();
		if (API) {
			KDOffline = true;
			return await API.deleteUserDataFile(relativePath);
		}
		return {ok: false, error: "No API- offline only feature"};
	} catch (err) {
		console.error(err);
		return {ok: false, error: String(err?.message || err)};
	}
}
/** Deletes a whole folder. Be careful!!!!!!!! */
async function KDDeleteUserDataFolder(relativePath: string): Promise<KDUserDataOpRet> {
	try {
		let API = KDGetAPI();
		if (API) {
			KDOffline = true;
			return await API.deleteUserDataFolder(relativePath);
		}
		return {ok: false, error: "No API- offline only feature"};
	} catch (err) {
		console.error(err);
		return {ok: false, error: String(err?.message || err)};
	}
}
async function KDMoveUserDataFile(from: string, to: string): Promise<KDUserDataOpRet> {
	try {
		let API = KDGetAPI();
		if (API) {
			KDOffline = true;
			return await API.moveUserDataFile(from, to);
		}
		return {ok: false, error: "No API- offline only feature"};
	} catch (err) {
		console.error(err);
		return {ok: false, error: String(err?.message || err)};
	}
}

/** Mod permission toggles. The Electron main process owns the real values, since mods can edit KDToggles */
let KDModPermissionToggles = ["ModMicrophone", "ModWebcam", "ModNotifications", "ModDevices", "ModClearClipboard", "ModFileAccess"];

/** Copies the main process's mod permission settings into KDToggles */
async function KDSyncModPermissions() {
	try {
		let API = KDGetAPI();
		if (!API?.getModPermissions) return;
		let perms = await API.getModPermissions();
		for (let key of KDModPermissionToggles) {
			if (perms && typeof perms[key] == "boolean") KDToggles[key] = perms[key];
		}
	} catch (err) {
		console.error(err);
	}
}

/** Asks the main process to change a mod permission. Loosening one asks the player in a native dialog */
async function KDSetModPermission(key: string, value: boolean) {
	try {
		let API = KDGetAPI();
		if (!API?.setModPermission) return;
		let perms = await API.setModPermission(key, value);
		if (perms && typeof perms[key] == "boolean") {
			KDToggles[key] = perms[key];
			KDSaveToggles();
		}
	} catch (err) {
		console.error(err);
	}
}

/** Runs right before any mod code executes */
async function KDModsLoadingHook() {
	try {
		let API = KDGetAPI();
		if (API?.modsLoading) await API.modsLoading();
	} catch (err) {
		console.error(err);
	}
}

async function KDGetModsLoad(execute) {
	let modsFromIndexedDB: File[]
	try {
		let API = KDGetAPI();
		if (API) {
			KDOffline = true;
			/*if (localStorage.getItem("KDMods") && JSON.parse(localStorage.getItem("KDMods"))) {
				let mods = JSON.parse(localStorage.getItem("KDMods"));
				if (mods)
					for (let m of mods) {
						if (m) {
							let fileObject = await API.getFile(m);
							if (fileObject) KDMods[fileObject.base] = fileObject.file;
						}
					}
			}*/
			let modFiles = await API.getMods();
			for (let mod of modFiles) {
				if (mod.file) {
					// Create a Blob using the buffer
					const blob = new Blob([mod.file], { type: 'application/octet-stream' });

					// Create a File object with the Blob
					const fileObject = new File([blob], mod.base, { type: 'application/octet-stream' });
					if (fileObject) {
						KDMods[mod.base] = fileObject;
					}
				}

			}

		} else {
			// [online] auto load mods from indexedDB
			const mods = await autoLoadMods();
			modsFromIndexedDB = mods;
		}
	} catch (err) {
		// We are online and no local mod loading :()
	}

	if (modsFromIndexedDB) {
		await KDLoadMod(modsFromIndexedDB);
	} else {
		// refresh load order before executing
		await KDUpdateModInfo();
	}

	if (execute) {
		KDExecuteMods();
	}
}

function KDDrawMods() {
	if (!KDGetMods && (KDToggles.AutoLoadMods || KDToggles.AutoLoadMods == undefined)) {
		KDGetMods = true;
		KDGetModsLoad(false);
	}
	let count = 0;
	let keys = KDModLoadOrder.map((ent) => {return ent.name;});
	for (let i = KDModIndex; i < keys.length && count < KDModCount; i++) {
		let color = "#222222";
		let info = "KDNoModJSON";
		let name = keys[i];
		let ver = "0";
		let num1 = "" + VersionMajor;
		let num2 = "" + VersionMajor;
		if (KDModInfo[keys[i]]) {
			color = KDBaseWhite;
			info = "";
			try {
				name = KDModInfo[keys[i]].modname || name; // if blank, ignore modname
				if (KDModInfo[keys[i]].gamemajor >= 0 && VersionMajor != KDModInfo[keys[i]].gamemajor) {
					color = KDBaseRed;
					info = "KDModOutdated2";
					num2 = "" + KDModInfo[keys[i]].gamemajor;
				} else if (KDModInfo[keys[i]].gameminor >= 0 && VersionMinor != KDModInfo[keys[i]].gameminor) {
					color = KDBaseOrange;
					info = "KDModOutdated3";
					num1 = "" + VersionMinor;
					num2 ="" +  KDModInfo[keys[i]].gameminor;
				} else if (KDModInfo[keys[i]].gamepatch_min >= 0 && VersionPatch < KDModInfo[keys[i]].gamepatch_min) {
					color = KDBaseYellow;
					info = "KDModOutdated";
					num1 = "" + VersionPatch;
					num2 = `>${KDModInfo[keys[i]].gamepatch_min}`;
				} else if (KDModInfo[keys[i]].gamepatch_max >= 0 && VersionPatch > KDModInfo[keys[i]].gamepatch_max) {
					color = KDBaseYellow;
					info = "KDModOutdated";
					num1 = "" + VersionPatch;
					num2 = `<${KDModInfo[keys[i]].gamepatch_max}`;
				}

				ver = KDModInfo[keys[i]].modbuild;
			} catch (e) {
				console.log(e.toString());
				color = "#ff00ff";
				info = "KDModMiscError";
			}
		}
		DrawTextKD(name + (info ? ` (${TextGet(info)
			.replace("${Num1}", num1)
			.replace("${Num2}", num2)
		})` : (TextGet("KDModVer") + ver)), 975, 370 + KDModSpacing * count, color, KDTextGray2);
		if (!KDExecuted ||
			// if load success from indexedDB, can del cache mod
			onlineModsLoaded
		)
			DrawButtonKDEx("moddelete_" + i, (bdata) => {
				delete KDMods[keys[i]];
				delete KDModInfo[keys[i]];
				if (onlineModsLoaded) {
					let currModName = keys[i];
					if (currModName.endsWith(".zip")) currModName = currModName.replace(".zip", "");
					KinkyDungeonModDelete(currModName).then(() => {
						onlineModsDeleted = true;
					});
				}
				KDUpdateModInfo();
				return true;
			}, true, 1625, 350 + KDModSpacing * count, 200, 45, TextGet("KinkyDungeonDeleteMod"), KDBaseWhite, "");
		count++;
	}
}

function getFileInput(callback?, ...callbackArgs) {
	getFileInputType(undefined, callback, ...callbackArgs);
}

function getFileInputType(Type: string = undefined, callback?, ...callbackArgs) {
	let input = document.createElement('input');
	input.type = 'file';
	input.multiple = true;
	if (Type)
		input.accept = Type; // filter out unwanted files
	input.onchange = _this => {
		let files = Array.from(input.files);
		if (callback) {callback(files,...callbackArgs);}
		else {
			const api = KDGetAPI();
			// [online] save mods to indexedDB
			if (KDToggles.AutoLoadMods && !api) {
				batchSaveMods(files);
			}
			KDLoadMod(files);
		}
	};
	input.click();
}

async function KDLoadMod(files: any[]) {
	console.log(files);
	for (let f of files) {
		if (f && f.name) {
			KDMods[f.name] = f;
			KDLoadModJSON[f.name] = null;
		}
	}

	await KDUpdateModInfo();
}

let KDExecuted = false;
let KDLoading = false;

async function KDExecuteModsAndStart() {
	await KDExecuteMods();

	if (!KDToggles.OverrideOutfit)
		KinkyDungeonConfigAppearance = false;
	KinkyDungeonStartNewGame(true);
}

/** Updates mod info by unzipping mods and reading the info only */
async function KDUpdateModInfo() {
	while (KDLoading) {
		await sleep(100);
	}
	KDLoading = false;
	let errored = false;
	let modsProcessed = 0;
	let modFiles: {mod: File, name: string, priority: number, fileorder: string[]}[] = [];
	try {
		KDModLoadOrder = [];
		for (let mod of Object.entries(KDMods)) {
			let file = mod[1];
			let entries = await model.getEntries(file, {});
			let priority = 0;
			let foundInfo = false;
			if (entries && entries.length) {
				for (let entry of entries) {
					let filename = entry.filename.split('/').pop();
					if (filename == 'mod.json') {
						foundInfo = true;
						const controller = new AbortController();
						const signal = controller.signal;
						const blobURL = await model.getURL(entry, {
							password: undefined,
							onprogress: (index, max) => {
								console.log(`Loading progress: ${index},${max}`);
							},
							signal
						});
						let blob = await fetch(blobURL).then(r => r.blob());
						let reader = new FileReader();
						let file = new File([blob], entry.filename);

						await new Promise((resolve,reject) => { 
							reader.onload = function(event) {
								console.log("LOADING MOD INFO " + file.name);
								if (typeof event.target.result === "string") {
									//@ts-ignore
									let res = event.target.result;
									let json = KDLoadModJSON(res);
									if (json) {
										KDModInfo[mod[0]] = json;
										if (json.priority) {
											priority = json.priority;
										}

										modFiles.push({mod: mod[1], name: mod[0], priority: priority, fileorder: json.fileorder});

										KDModLoadOrder = modFiles.sort((a, b) => {
											return (b.priority || 0) - (a.priority || 0);
										}).map((ent) => {return {mod: ent.mod, name: ent.name, fileorder: ent.fileorder};});
										modsProcessed += 1;
										resolve(true);
									} else
										resolve(false);
								}
							};
							reader.readAsText(file);
						});

					}
				}
			}
			if (!foundInfo) {
				modFiles.push({mod: mod[1], name: mod[0], priority: priority, fileorder: []});
				modsProcessed += 1;
			}
		}
		console.log(modFiles);
	} catch (e) {
		modsProcessed = Object.entries(KDMods).length;
		console.log(e.toString());
		errored = true;
		KDModLoadOrder = Object.entries(KDMods).map((ent) => {return {mod: ent[1], name: ent[0], fileorder: []};});
	}
	while(modsProcessed < Object.entries(KDMods).length) {
		await sleep(100);
	}
	if (!errored)
		KDModLoadOrder = modFiles.sort((a, b) => {
			return (b.priority || 0) - (a.priority || 0);
		}).map((ent) => {return {mod: ent.mod, name: ent.name, fileorder: ent.fileorder};});
	KDLoading = false;

}

let KDModLoadOrder: {mod: File, name: string, fileorder: string[]}[] = [];

async function KDExecuteMods() {
	if (KDExecuted || Object.keys(KDModLoadOrder).length == 0) return;
	KDExecuted = true;
	KDAwaitingModLoad = true;
	await KDModsLoadingHook();
	KDAllModFiles = [];
	KDUpdatedSeenConsents = false;

	await KDUpdateModInfo();

	if (KDOffline) {
		let mods = [];
		for (let file of KDModLoadOrder.map((ent) => {return ent.mod;})) {
		//@ts-ignore
			console.log(file.path);
			//@ts-ignore
			mods.push(file.path);
		}
		//@ts-ignore
		localStorage.setItem("KDMods", JSON.stringify(mods));

		await KDUpdateModInfo();
	}
	for (let file of KDModLoadOrder.map((ent) => {return ent.mod;})) {
		let entries = await model.getEntries(file, {});
		if (entries && entries.length) {
			//const filenamesUTF8 = Boolean(!entries.find(entry => !entry.filenameUTF8));
			//const encrypted = Boolean(entries.find(entry => entry.encrypted));
			//encodingInput.value = filenamesUTF8 ? "utf-8" : filenameEncoding || "cp437";

			entries.forEach((entry, entryIndex) => {
				KDAllModFiles.push(entry);
			});

			KDModFileCount++;

		}

	}

	let processMod = async (mod) => {
		console.log(`Loading ${mod.name}`)
        localStorage.setItem(`KDLastModLoaded`, mod.name)
		let fileloader = Promise.resolve(null);
		let entries = await model.getEntries(mod.mod, {});

		// Look through each file and add it if it is missing. We will load files in this
		// order with any missing files at the end.
		for (let entry of entries) {
			if ((!mod.fileorder.includes(entry.filename)) && (!entry.filename.endsWith('.csv'))) {
				mod.fileorder.push(entry.filename);
			}
		}
		for (let entry of entries) {
			if (entry.filename.endsWith(`EN.csv`)) {
				mod.fileorder.push(entry.filename);
			}
		}
		if (TranslationLanguage !== '') {
			for (let entry of entries) {
				if (entry.filename.endsWith(`${TranslationLanguage}.csv`)) {
					mod.fileorder.push(entry.filename);
				}
			}
		}
		console.log(mod.fileorder);

		try {
			await mod.fileorder.reduce(async (promiseChain, currFile) => {
				await promiseChain;
				return processFile(currFile, entries);
			}, Promise.resolve(null));
		} catch (err) {
			console.log(err);
		}
	}

	let processFile = async (file, entries) => {
		console.log("Loading " + file);
		try {
			const entry = entries.find((ent) => ent.filename == file);
			const controller = new AbortController();
			const signal = controller.signal;
			const blobURL = await model.getURL(entry, {
				password: undefined,
				onprogress: (index, max) => {
					console.log(`Loading progress: ${index},${max}`);
				},
				signal
			});
			console.log(blobURL);
			let blob = await fetch(blobURL).then(r => r.blob());
			console.log(blob);

			// ignore files that start with .
			if (file.startsWith('.')) {
				// none
			// Translation file. As this may overwrite, we should chain this
			} else if (file.endsWith('EN.csv') || ((file.endsWith(`${TranslationLanguage}.csv`)) && (TranslationLanguage !== ''))) {
				try {
					let reader = new FileReader();
					let file = new File([blob], entry.filename);
					reader.onload = function(event) {
						console.log(`READING TRANSLATIONS FILE ${file}`);
						if (typeof event.target.result === "string") {
							//@ts-ignore
							let res = event.target.result;
							KDLoadTranslations(res);
						}
					};
					reader.readAsText(file);
				}
				catch (err) {
					console.log(`Error while loading ${file} - ${err}`);
				}
			// create a thenable promise if the file is a js or ks file.
			} else if (file.endsWith('.js') || file.endsWith('.ks')) {
				try {
					let reader = new FileReader();
					let readfile = new File([blob], entry.filename);
					// Eval js files. eval() is dangerous. Don't load untrusted mods.
					await new Promise((resolve,reject) => {
						reader.onload = async function(event) {
							console.log("EXECUTING MOD FILE " + file);                       
							if (typeof event.target.result === "string") {
								//@ts-ignore
								let res = event.target.result;
								if (KDToggles.ModCompat) {
                                    for (let compat of Object.entries(KDModCompat)) {
										console.log(`Replacing ${compat[0]} with ${compat[1]}`); // Debugging
										const escapedKey = compat[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
										res = res.replace(new RegExp(escapedKey, 'g'), compat[1]);
									  }
								}
								let evaluated = await eval(res);
								resolve(evaluated);
							}
						};
						reader.readAsText(readfile);
					})
				}
				catch (err) {
					console.log(`Error while loading ${file} - ${err}`);
				}
			// asset file - just return the promise after loading with PIXI as the load order here won't be critical.
			} else {
				KDModFiles[(KinkyDungeonRootDirectory + file).replace("\\", "/")] = URL.createObjectURL(blob);
				KDModFiles[(KinkyDungeonRootDirectory + "" + file).replace("\\", "/")] = KDModFiles[KinkyDungeonRootDirectory + file];

				if (file?.startsWith("Data/")
					|| file?.startsWith("DisplacementMaps/")
					|| file?.startsWith("Models/")
					|| file?.startsWith("ModelsBack/")
					|| file?.startsWith("TextureAtlas/")
					|| file?.startsWith("Music/")
					|| file?.startsWith("Gui/")
				|| file?.startsWith("Data\\")
					|| file?.startsWith("DisplacementMaps\\")
					|| file?.startsWith("Models\\")
					|| file?.startsWith("ModelsBack\\")
					|| file?.startsWith("TextureAtlas\\")
					|| file?.startsWith("Music\\")
					|| file?.startsWith("Gui\\")) {
						KDModFiles[file.replace("\\", "/")] = URL.createObjectURL(blob);
						KDModFiles[(PIXI.utils.path.toAbsolute(file)).replace("\\", "/")] = URL.createObjectURL(blob);
				}
			}
		} catch (err) {
			console.log(err);
		}
	}

	try {
		await KDModLoadOrder.reduce(async (promiseChain, currMod) => {
			await promiseChain;
			return processMod(currMod);
		}, Promise.resolve(null));
		// All mods should be loaded at this point.
		console.log("Finished Loading Mods");
		KDLoadModSettings();
	} catch (err) {
		console.log(err);
	}

	for (let [k, v] of Object.entries(KDModFiles) as [string, string][]) {
		// compat w/ PIXI loading
		let ext = PIXI.utils.path.extname(k);
		//if (ext) PIXI.Assets.load();
		KDModFiles[PIXI.utils.path.toAbsolute(k)] = v;
		PIXI.Assets.resolver.add(k, {
			src: v,
			format: ext,
		});
		PIXI.Assets.resolver.add(PIXI.utils.path.toAbsolute(k), {
			src: v,
			format: ext,
		});
	}

	if (KDAllModFiles.length > 0)
		KDModsLoaded = true;

	KDLoadPerks();
	KinkyDungeonRefreshRestraintsCache();
	KinkyDungeonRefreshEnemiesCache();
	KDAwaitingModLoad = false;

	KinkyDungeonSendEvent("afterLoadMods", {});
    localStorage.removeItem(`KDLastModLoaded`)

	// reload the player
	KDRefreshCharacter.set(KinkyDungeonPlayer, true);
	KinkyDungeonCheckClothesLoss = true;
	KinkyDungeonDressPlayer();
}

function KinkyDungeonShowModLoadFailedModal(errormod: string) {
    let modtext = ``;
    if (localStorage.getItem(`KinkyDungeonModList`)) {
        removeModFromOnlineList(errormod.replace(".zip", ``));
        modtext = TextGetFallback("KDModCrashRemoved", `and has been removed from automatically loading. Please refresh the game (F5)!`);
    }

    const id = 'kinky-dungeon-moderror-report'

    if (document.querySelector(`#${id}`)) {
        return;
    }

    const backdrop = document.createElement("div");
	backdrop.id = id;
	Object.assign(backdrop.style, {
		position: "fixed",
		inset: 0,
		backgroundColor: "#000000a0",
		fontFamily: "'Arial', sans-serif",
		fontSize: "1.8vmin",
		lineHeight: 1.6,
	});

	const modal = document.createElement("div");
	Object.assign(modal.style, {
		position: "absolute",
		display: "flex",
		flexFlow: "column nowrap",
		width: "90vw",
		maxWidth: "600px",
		maxHeight: "90vh",
		overflow: "hidden",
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
	Object.assign(heading.style, {
		display: "flex",
		flexFlow: "row nowrap",
		alignItems: "center",
		justifyContent: "space-around",
		textAlign: "center",
	});
	/*heading.appendChild(KinkyDungeonErrorImage("WolfgirlPet"));
	heading.appendChild(KinkyDungeonErrorImage("Wolfgirl"));
	heading.appendChild(KinkyDungeonErrorImage("WolfgirlPet"));*/
	heading.appendChild(document.createTextNode(TextGetFallback("KDModCrashHeading", "Error Loading Mods")));
	/*heading.appendChild(KinkyDungeonErrorImage("WolfgirlPet"));
	heading.appendChild(KinkyDungeonErrorImage("Wolfgirl"));
	heading.appendChild(KinkyDungeonErrorImage("WolfgirlPet"));*/
	modal.appendChild(heading);

	const hr = document.createElement("hr");
	Object.assign(hr.style, {
		border: `1px solid ${KDBorderColor}`,
		margin: "0 0 1.5em",
	});
	modal.appendChild(hr);

	const preamble = KinkyDungeonErrorPreamble([
		TextGetFallback("KDModCrashFailed", "Kinky Dungeon failed to load mods last time it was running. "),
		TextGetFallback("KDModCrashDisabled", "Automatic mod loading has been disabled for this session."),
		TextGetFallback("KDModCrashCause", "The mod that caused the crash on loading was "),
	]);
	preamble.appendChild(document.createTextNode(" " + errormod + " " + modtext));
	modal.appendChild(preamble);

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
	buttons.appendChild(closeButton);

	document.body.appendChild(backdrop);
}

function KDDrawModConfigs() {
    let XX = KDToggleTab == "Main" ? 940 : 540;
    let YYstart = 140;
    let YYmax = 800;
    let YY = YYstart;
    let YYd = 74;
    let XXd = 450;
    let toggles = Object.keys(KDToggles);
    YY = YYstart + 50;
    YYd = 80;
    let CombarXX = 550;
    let modrows = 8; // Number of mods or config options
    // Draw text as a title for mod configuration
    DrawTextFitKD(`${TextGet("KDModConfigurationTitle")}${TextGet("KDModButton" + (KDModToggleTab))}`, 1250, YYstart - 70, 1000, KDBaseWhite, undefined, 40);
    let loadedmods = Object.keys(KDModConfigs);
    loadedmods = loadedmods.splice((KDModListPage) * modrows, modrows); // Select only the page of mods for which we are on
    loadedmods.forEach((loadedmod) => {
        DrawButtonKDEx(TextGet("KDModButton" + (loadedmod)), () => {
            console.log("Pressed button for " + loadedmod);
            KDModPage = 0;
            KDModToggleTab = loadedmod;
			return true;
        }, true, CombarXX, YY, 300, 64, TextGet("KDModButton" + (loadedmod)), KDBaseWhite, "");
        YY += YYd;
    })
    if (Object.keys(KDModConfigs).length > modrows) {
        if (KDModListPage != 0) {
            DrawButtonKDEx("KDModConfigListUp", (b) => {
                KDModListPage -= 1;
                return true;
            }, true, CombarXX + 105, YYstart, 90, 40, "", KDBaseWhite, KinkyDungeonRootDirectory + "Up.png");
        }
        if (KDModListPage < (((Object.keys(KDModConfigs).length % modrows) == 0) ? (Object.keys(KDModConfigs).length / modrows - 1) : Math.floor(Object.keys(KDModConfigs).length / modrows))) {
            DrawButtonKDEx("KDModConfigListDown", (b) => {
                KDModListPage += 1;
                return true;
            }, true, CombarXX + 105, YYstart + ((YYd) * modrows) + 50, 90, 40, "", KDBaseWhite, KinkyDungeonRootDirectory + "Down.png");
        }
    }
    YY = YYstart + 50;
    YYd = 80;
    let modtoggleoffset = 350;
    if (KDModConfigs.hasOwnProperty(KDModToggleTab)) {
    	let configtabset = KDModConfigs[KDModToggleTab].slice((KDModPage) * (modrows * 2), (KDModPage) * (modrows * 2) + (modrows * 2));
		let modsecondrowoffset = 0;
        let modtogglecount = 0;
        configtabset.forEach((modbutton) => {
            // variable is a toggle of some sort that is expecting a true/false value.
            if (modbutton.type == "boolean") {
                if (KDModSettings[KDModToggleTab] == undefined) { KDModSettings[KDModToggleTab] = {}};
                if (KDModSettings[KDModToggleTab][modbutton.refvar] == undefined) { KDModSettings[KDModToggleTab][modbutton.refvar] = (modbutton.default != undefined) ? modbutton.default : false};
                var blocking = (typeof modbutton.block == "function") ? modbutton.block() : undefined
                DrawCheckboxKDEx(modbutton.refvar, (bdata) => {
                    KDModSettings[KDModToggleTab][modbutton.refvar] = !KDModSettings[KDModToggleTab][modbutton.refvar]
                    return true;
                }, blocking ? false : true, CombarXX + modtoggleoffset + modsecondrowoffset, YY, 64, 64, TextGet(`KDModButton${modbutton.refvar}`), KDModSettings[KDModToggleTab][modbutton.refvar], false, blocking ? "#888888" : KDBaseWhite);
                YY += YYd;
            }
            // variable is a range that cycles by stepcount between rangelow and rangehigh.
            else if (modbutton.type == "range") {
                if (KDModSettings[KDModToggleTab] == undefined) { KDModSettings[KDModToggleTab] = {}};
                if (KDModSettings[KDModToggleTab][modbutton.refvar] == undefined) { KDModSettings[KDModToggleTab][modbutton.refvar] = (modbutton.default != undefined) ? modbutton.default : ((modbutton.rangehigh + modbutton.rangelow) / 2)};
                var blocking = (typeof modbutton.block == "function") ? modbutton.block() : undefined
                // Determine the significant digits from the stepcount - this will be used in a .toFixed operation to ensure we get valid results.
                let decimalPlacesInBase = (modbutton.stepcount.toString()).includes('.') ? (modbutton.stepcount.toString()).split('.')[1].length : 0;
                // Left to decrement
                DrawButtonKDEx(`ModRangeButtonL${modbutton.name}`, (bdata) => {
                    if (KDModSettings[KDModToggleTab][modbutton.refvar] > modbutton.rangelow) {
                        KDModSettings[KDModToggleTab][modbutton.refvar] = parseFloat((KDModSettings[KDModToggleTab][modbutton.refvar] - modbutton.stepcount).toFixed(decimalPlacesInBase))
                    }
                    return true;
                }, blocking ? false : true, CombarXX + modtoggleoffset + modsecondrowoffset, YY, 64, 64, '<', blocking ? "#888888" : KDBaseWhite);
                // Label for the button
                DrawTextFitKD(`${TextGet(`KDModButton${modbutton.refvar}`)}: ${KDModSettings[KDModToggleTab][modbutton.refvar]}`, CombarXX + modtoggleoffset + 64 + 190 + modsecondrowoffset, YY + 32, 360, blocking ? "#888888" : KDBaseWhite, undefined, 30);
                // Right to increment
                DrawButtonKDEx(`ModRangeButtonR${modbutton.name}`, (bdata) => {
                    if (KDModSettings[KDModToggleTab][modbutton.refvar] < modbutton.rangehigh) {
                        KDModSettings[KDModToggleTab][modbutton.refvar] = parseFloat((KDModSettings[KDModToggleTab][modbutton.refvar] + modbutton.stepcount).toFixed(decimalPlacesInBase))
                    }
                    return true;
                }, blocking ? false : true, CombarXX + modtoggleoffset + 64 + 360 + 20 + modsecondrowoffset, YY, 64, 64, '>', blocking ? "#888888" : KDBaseWhite);
                YY += YYd;
            }
            // variable has custom code that wants to run when clicking a button.
            else if ((modbutton.type == "custom") || (modbutton.type == "button")) {
                if (KDModSettings[KDModToggleTab] == undefined) { KDModSettings[KDModToggleTab] = {}};
                if (KDModSettings[KDModToggleTab][modbutton.refvar] == undefined) { KDModSettings[KDModToggleTab][modbutton.refvar] = (modbutton.default != undefined) ? modbutton.default : false};
                var blocking = (typeof modbutton.block == "function") ? modbutton.block() : undefined

                DrawButtonKDEx(modbutton.name, modbutton.click, blocking ? false : true, CombarXX + modtoggleoffset + modsecondrowoffset, YY, 370, 64, (HasText(`KDModButton${modbutton.refvar}`)) ? TextGet(`KDModButton${modbutton.refvar}`) : modbutton.name, blocking ? "#888888" : KDBaseWhite, "");
                YY += YYd;
            }
            // variable is a spacer - Only print text here.
            else if (modbutton.type == "text") {
                var blocking = (typeof modbutton.block == "function") ? modbutton.block() : undefined
                DrawTextFitKD(`${(modbutton.refvar != undefined) ? TextGet(`KDModButton${modbutton.refvar}`) : ""}`, CombarXX + modtoggleoffset + 64 + 190 + modsecondrowoffset, YY + 32, 480, blocking ? "#888888" : KDBaseWhite, undefined, 30);
                YY += YYd;
            }
			// variable is a string value - Put an input box here.
			else if (modbutton.type == "string") {
				let elem = (KDTextField(modbutton.refvar, CombarXX + modtoggleoffset + modsecondrowoffset, YY, 480, 64, undefined, KDModSettings[KDModToggleTab][modbutton.refvar], "100")).Element;
				elem.addEventListener('input', function() {
					//@ts-ignore
					let currValue = elem.value;
					KDModSettings[KDModToggleTab][modbutton.refvar] = currValue;
				})
				YY += YYd;
			}
			// variable is a list of options - Similar to range, but we are iterating over an options property.
			else if (modbutton.type == "list") {
                if (KDModSettings[KDModToggleTab] == undefined) { KDModSettings[KDModToggleTab] = {}};
                if (KDModSettings[KDModToggleTab][modbutton.refvar] == undefined) { modbutton.default };
                var blocking = (typeof modbutton.block == "function") ? modbutton.block() : undefined
                // Left to decrement
                DrawButtonKDEx(`ModRangeButtonL${modbutton.name}`, (bdata) => {
					let newindex = ((modbutton.options.indexOf(KDModSettings[KDModToggleTab][modbutton.refvar])-1) == -1) ? (modbutton.options.length-1) : (modbutton.options.indexOf(KDModSettings[KDModToggleTab][modbutton.refvar])-1);
                    KDModSettings[KDModToggleTab][modbutton.refvar] = modbutton.options[newindex];
                    return true;
                }, blocking ? false : true, CombarXX + modtoggleoffset + modsecondrowoffset, YY, 64, 64, '<', blocking ? "#888888" : KDBaseWhite);
                // Label for the button
                DrawTextFitKD(`${TextGet(`KDModButton${modbutton.refvar}`)}: ${KDModSettings[KDModToggleTab][modbutton.refvar]}`, CombarXX + modtoggleoffset + 64 + 190 + modsecondrowoffset, YY + 32, 360, blocking ? "#888888" : KDBaseWhite, undefined, 30);
                // Right to increment
                DrawButtonKDEx(`ModRangeButtonR${modbutton.name}`, (bdata) => {
                    let newindex = ((modbutton.options.indexOf(KDModSettings[KDModToggleTab][modbutton.refvar])+1) == modbutton.options.length) ? (0) : (modbutton.options.indexOf(KDModSettings[KDModToggleTab][modbutton.refvar])+1);
                    KDModSettings[KDModToggleTab][modbutton.refvar] = modbutton.options[newindex];
                    return true;
                }, blocking ? false : true, CombarXX + modtoggleoffset + 64 + 360 + 20 + modsecondrowoffset, YY, 64, 64, '>', blocking ? "#888888" : KDBaseWhite);
                YY += YYd;
            }
            modtogglecount++;
            if (modtogglecount == 8) {
                modsecondrowoffset = 550;
                YY = YYstart + 50;
            }
        })
        if (KDModConfigs[KDModToggleTab].length > (modrows * 2)) {
            if (KDModPage != 0) {
                DrawButtonKDEx("KDModToggleListUp", (b) => {
                    KDModPage -= 1;
                    return true;
                }, true, CombarXX + 105 + modtoggleoffset * 2, YYstart, 90, 40, "", KDBaseWhite, KinkyDungeonRootDirectory + "Up.png");
            }
            if (KDModPage < (((KDModConfigs[KDModToggleTab].length % (modrows * 2)) == 0) ? (KDModConfigs[KDModToggleTab].length / (modrows * 2) - 1) : Math.floor(KDModConfigs[KDModToggleTab].length / (modrows * 2)))) {
                DrawButtonKDEx("KDModToggleListDown", (b) => {
                    KDModPage += 1;
                    return true;
                }, true, CombarXX + 105 + modtoggleoffset * 2, YYstart + ((YYd) * modrows) + 50, 90, 40, "", KDBaseWhite, KinkyDungeonRootDirectory + "Down.png");
            }
        }
    }
    DrawButtonKDEx("KBBackOptions", () => {
        KinkyDungeonKeybindingsTemp = Object.assign({}, KinkyDungeonKeybindingsTemp);
        KinkyDungeonState = "Menu";
        try {
            localStorage.setItem("KDModSettings", JSON.stringify(KDModSettings));
        }
        catch (err) {
            console.error(err);
        }
        KinkyDungeonSendEvent("afterModConfig", {}); // Mods can register events with this handle in generic events, to do stuff after leaving the mod config window.
        return true;
    }, true, 975, 880, 550, 64, TextGet("GameReturnToMenuFromOptions"), KDBaseWhite, "");
}

function KDLoadModSettings() {
    try {
        KDModSettings = JSON.parse(localStorage.getItem('KDModSettings'))
        // Assign null objects as {}
        if (KDModSettings === null) { KDModSettings = {} }
    }
    catch (err) {
        console.log("Cannot load mod config from local storage.")
    }
	addTextKey("KDModConfigsButton", "Mod Configuration");
	KinkyDungeonSendEvent("afterModSettingsLoad", {});
}

if (typeof TransformStream == "undefined") {
	const script = document.createElement("script");
	script.src = "lib/web-streams-polyfill.min.js";
	document.body.appendChild(script);
}


const model = (() => {

	return {
		getEntries(file, options) {
			return (new zip.ZipReader(new zip.BlobReader(file))).getEntries(options);
		},
		async getURL(entry, options) {
			return URL.createObjectURL(await entry.getData(new zip.BlobWriter(), options));
		},
		getEntryFile : function(entry, creationMethod, onend, onprogress) {
			var writer, zipFileEntry;

			function getData() {
				entry.getData(writer, function(blob) {
					var blobURL = creationMethod == "Blob" ? URL.createObjectURL(blob) : zipFileEntry.toURL();
					onend(blobURL);
				}, onprogress);
			}
			//Write the entire file as a blob
			if (creationMethod == "Blob") {
				writer = new zip.BlobWriter();
				getData();
			} else {
				//Use the file writer to write the file clicked by user.
				console.log("No blob");
			}
		}
	};

})();
