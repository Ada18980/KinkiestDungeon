"use strict";


let KDENABLEDISCORDSYNC = false;

let KDGenMapCallback: () => string = null;

let KDClickStateLockoutTime = 75;
let KDLastClickState = "";
let KDClickStateChangeTime = 0;

let KDSaveSlotScanPending = 0;
let KDSaveSlotScanStart = 0;
let KDSaveSlotScanTimeout = 3000;

let KDMAINPORTRAITID = "MainPortraitID";

let KDOptionFilter = "";
let KDConsentFilter = "";
let LaunchedMenu = false;
/** Listing pronouns depends on the language atm */
let KDLanguagesThatShowPronoun = ['', 'EN'];
/** Languages that currently support pronouns */
let KDLanguagesWithPronouns = ['', 'EN', 'CN', 'RU'];
let KDLanguagesWithCustomPronoun = ['', 'EN', 'CN', 'RU'];
let KDLanguagesWithItIts = ['', 'EN', 'CN', 'RU'];
let KDLanguagesWithTheyThem = ['', 'EN', 'RU'];


// Modders look here!
/**
 * Dummy function. You can modify this function as part of your mod like so:
 * let _KDModsAfterGameStart = KDModsAfterGameStart;
 * KDModsAfterGameStart = () => {
 * [Your stuff here]
 * _KDModsAfterGameStart();
 * }
 * It is declared with `let` intentionally to allow the above, without suggesting a type error
 */
let KDModsAfterGameStart = () => {};
/**
 * Dummy function. You can modify this function as part of your mod like so:
 * let _KDModsAfterLoad = KDModsAfterLoad;
 * KDModsAfterLoad = () => {
 * [Your stuff here]
 * _KDModsAfterLoad();
 * }
 * It is declared with `let` intentionally to allow the above, without suggesting a type error
 */
let KDModsAfterLoad = () => {};

let KDFastWaitTime = 100;
let KDVeryFastWaitTime = 50;
let KDNormalWaitTime = 500;
let KDSlowWaitTime = 1500;

let saveSlotsPerPage = 4; // number of save slots, we have space for 4 on the UI
let maxSaveSlotPages = 4; // number of pages of saves we allow
let currentSavePage = 0; // which page are we on

let KDFullscreen = false;
let KDExitButton = false;

let KDPaletteWidth = 6;

let KDDefaultPalette = "";
let KDCULLTIME = 10000; // Garbage collection
let KDCULLTIMELONG = 1000 * 100;
let KDLoadingFinishedSet = false;

// Disable interpolation when scaling, will make texture be pixelated
PIXI.settings.SCALE_MODE = PIXI.SCALE_MODES.LINEAR;

let KDStandardRenderException = {
	Consent: [],
	Intro: [],
	Logo: [],
	Game: ["Game"],
	Stats: [],
	TileEditor: [],
	Wardrobe: [],
	GenMap: [],


};

let KDStateBG = {
	GenMap: "Logo",
}

let KDClipboardDisabled = window.location.host.includes('itch.zone')
	|| !["0", "false", null].includes(new URLSearchParams(window.location.search).get('noclipboard'));
(async function() {
	let queryOpts = { name: 'clipboard-read', allowWithoutGesture: false };
	try {
		let permissionStatus = await navigator.permissions.query(queryOpts as PermissionDescriptor);
		permissionStatus.onchange = () => {
			//console.log(permissionStatus.state);
			if (permissionStatus.state == 'denied') KDClipboardDisabled = true;
		};
	} catch (e) {
		// Handle
		KDClipboardDisabled = true;
	}
})();



let CanvasWidth = 2000;
let CanvasHeight = 1000;
let KDStartTime = 0;
let KDEasterEgg = Math.random() < 0.01;

/** These languages have characters which are rendered bigger than English. */
let KDBigLanguages = ["CN", "KR", "JP"];
let KDBigLanguages2 = ["Chinese", "Korean", "Japanese"];
/** Language List */
let KDLanguages = ["", "CN", "KR", "JP", "RU", "ES"];

let KinkyDungeonPlayerNeedsRefresh = false;
let KinkyDungeonNextRefreshCheck = 0;

// Check URL to see if indev branch
let param_branch = KDSearchParams.has('branch') ? KDSearchParams.get('branch') : "";
let param_test = KDSearchParams.has('test') ? KDSearchParams.get('test') : "";
let param_localhost = KDSearchParams.has('localhost') ? KDSearchParams.get('localhost') : "";
let TestMode = param_test || param_branch || param_localhost || ServerURL == 'https://bc-server-test.herokuapp.com/';

let KDDebugMode = TestMode != false;
let KDDebug = false;
let KDDebugPerks = false;
let KDDebugGold = false;
let KDDebugLink = false;
let KDDebugforceadds = false;

let KDAllModFiles = [];
let KDModFiles = {};

let VersionMajor = -1;
let VersionMinor = -1;
let VersionPatch = -1;

let KinkyDungeonPerksConfig = "1";
let KinkyDungeonSpellsConfig = "1";

let KDUnlockedPerks = [];

let KinkyDungeonBackground = "BrickWall";

let KinkyDungeonPlayer: Character = null;
let KDSpeakerNPC = null;
let KinkyDungeonState = "Logo";

let KDIntroProgress = [0, 0, 0, 0];
let KDIntroStage = -1;

let KinkyDungeonRep = 0; // Variable to store max level to avoid losing it if the server doesnt take the rep update

function KDSetDefaultKeybindings() {
	KinkyDungeonKeybindingsTemp = Object.assign({}, KDDefaultKB);
}

let KinkyDungeonKeybindings = null;
let KinkyDungeonKeybindingsTemp = null;
let KinkyDungeonKeybindingCurrentKey = "";
let KinkyDungeonKeybindingCurrentKeyRelease = "";

let KinkyDungeonNewGame = 0;

let KinkyDungeonGameRunning = false;

let KDLose = false;


let KDLoadingFinished = false;
let KDLoadingDone = 1;
let KDLoadingMax = 1;

//let KinkyDungeonKeyLower = [87+32, 65+32, 83+32, 68+32, 81+32, 45+32, 90+32, 43+32]; // WASD
let KinkyDungeonKey = ['W', 'A', 'S', 'D', 'Q', 'E', 'Z', 'C'];
//let KinkyDungeonKeyNumpad = [56, 52, 50, 54, 55, 57, 49, 51]; // Numpad
let KinkyDungeonKeySpell = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']; // 1 2 3 4 5 6 7
let KinkyDungeonKeyTab = ["!", "@", "#", "$", "%", ]; // 1 2 3 4 5 6 7
//let KinkyDungeonKeySpellConfig = ['<', '@', '#'];
let KinkyDungeonKeyWait = ['X'];
let KinkyDungeonKeySkip = ['Space'];
let KinkyDungeonKeyEnter = ['Enter'];
let KinkyDungeonKeySprint = ['ShiftLeft'];
let KinkyDungeonKeyWeapon = ['R',];
let KinkyDungeonKeyUpcast = ['ControlLeft', 'AltLeft'];
let KinkyDungeonKeyMenu = ['V', 'I', 'M', 'L', "Home", "End"]; // QuikInv, Inventory, Reputation, Magic, Log, Quest, Collection, Pause, Journey
let KinkyDungeonKeyToggle = ['O', 'P', 'B', 'Backspace', '=', "ShiftRight", 'T', '?', '/', "'", 'N', 'K', '~']; // Log, Passing, Door, Auto Struggle, Auto Pathfind, Inspect, Wait till interrupted, Make Noise, Crouch, Buffs
let KinkyDungeonKeySpellPage = ['`'];
let KinkyDungeonKeySwitchWeapon = ['F', 'G', 'H', 'J']; // Swap, Offhand, OffhandPrevious
let KinkyDungeonKeySwitchLoadout = ['[', ']', '\\'];
let KinkyDungeonKeyLogFilter = ['{', '}', ':', '"'];
let KinkyDungeonKeyMap = ['+', '<', '>'];

let KDLoadingTextKeys: Record<string, string> = {};

let kdSpecialModePerks = [
	"arousalMode",
	"easyMode",
	"norescueMode",
	"arousalModePlug",
	"arousalModePiercing",
	"arousalModePlugNoFront",
	"arousalModePlugFront",
];

// Format: restraint model, palette
let KDPalettePrefs: Record<string, string> = {};
let KDPalettePrefsNPC: Record<string, string> = {};
let KDPalettePrefsEnchanted: Record<string, string> = {};

let KinkyDungeonGraphicsQuality = true;

let KDToggleGroups = ["Main", "GFX", "Clothes", "UI", "Controls", "Keybindings"];

// region Toggles

let KDClothesToggles = [
	{name: "ApplyPaletteRestraint"},
	{name: "ApplyPaletteTransform"},
	{name: "NoOutfitPalette"},
];



// endregion

// region Keyboard

let KDDefaultKB = {
	Down: KinkyDungeonKey[2],
	DownLeft: KinkyDungeonKey[6],
	DownRight: KinkyDungeonKey[7],
	Left: KinkyDungeonKey[1],
	Right: KinkyDungeonKey[3],
	Up: KinkyDungeonKey[0],
	UpLeft: KinkyDungeonKey[4],
	UpRight: KinkyDungeonKey[5],

	SpellWeapon: KinkyDungeonKeyWeapon[0],

	Spell1: KinkyDungeonKeySpell[0],
	Spell2: KinkyDungeonKeySpell[1],
	Spell3: KinkyDungeonKeySpell[2],
	Spell4: KinkyDungeonKeySpell[3],
	Spell5: KinkyDungeonKeySpell[4],
	Spell6: KinkyDungeonKeySpell[5],
	Spell7: KinkyDungeonKeySpell[6],
	Spell8: KinkyDungeonKeySpell[7],
	Spell9: KinkyDungeonKeySpell[8],
	Spell0: KinkyDungeonKeySpell[9],

	Tab1: KinkyDungeonKeyTab[0],
	Tab2: KinkyDungeonKeyTab[1],
	Tab3: KinkyDungeonKeyTab[2],
	Tab4: KinkyDungeonKeyTab[3],
	Tab5: KinkyDungeonKeyTab[4],


	Wait: KinkyDungeonKeyWait[0],
	WaitInterrupt: KinkyDungeonKeyToggle[6],
	ToggleBuff: KinkyDungeonKeyToggle[11],
	Skip: KinkyDungeonKeySkip[0],
	Enter: KinkyDungeonKeyEnter[0],

	Pass: KinkyDungeonKeyToggle[1],
	Door: KinkyDungeonKeyToggle[2],
	Sprint: KinkyDungeonKeySprint[0],
	MakeNoise: KinkyDungeonKeyToggle[7],
	PlaySelf: KinkyDungeonKeyToggle[8],
	Crouch: KinkyDungeonKeyToggle[9],

	Upcast: KinkyDungeonKeyUpcast[0],
	UpcastCancel: KinkyDungeonKeyUpcast[1],
	SpellPage: KinkyDungeonKeySpellPage[0],


	QInventory: KinkyDungeonKeyMenu[0],
	Inventory: KinkyDungeonKeyMenu[1],
	//Reputation: KinkyDungeonKeyMenu[2],
	Magic: KinkyDungeonKeyMenu[2],
	Log: KinkyDungeonKeyMenu[3],
	//Quest: KinkyDungeonKeyMenu[5],
	Collection: KinkyDungeonKeyMenu[5],
	//Facilities: KinkyDungeonKeyMenu[7],
	Restart: KinkyDungeonKeyMenu[4],
	//JourneyMap: KinkyDungeonKeyMenu[9],


	SwitchWeapon: KinkyDungeonKeySwitchWeapon[0],
	SwitchWeaponOffhand: KinkyDungeonKeySwitchWeapon[1],
	SwitchWeaponOffhandPrevious: KinkyDungeonKeySwitchWeapon[2],
	SwitchWeaponOffhandPrevious2: KinkyDungeonKeySwitchWeapon[3],
	SwitchLoadout1: KinkyDungeonKeySwitchLoadout[0],
	SwitchLoadout2: KinkyDungeonKeySwitchLoadout[1],
	SwitchLoadout3: KinkyDungeonKeySwitchLoadout[2],

	AStruggle: KinkyDungeonKeyToggle[3],
	APathfind: KinkyDungeonKeyToggle[4],
	AInspect: KinkyDungeonKeyToggle[5],

	Map: KinkyDungeonKeyMap[0],
	MsgLog: KinkyDungeonKeyToggle[0],
	ZoomOut: KinkyDungeonKeyMap[1],
	ZoomIn: KinkyDungeonKeyMap[2],
	BulletTransparency: KinkyDungeonKeyToggle[10],
	Status: KinkyDungeonKeyToggle[12],
};

//endregion

let KDZoomIndex = 4;
let KDZoomLevels = [6, 4, 2, 0, -1, -1.75, -3.25];

let KinkyDungeonRootDirectory = "Game/";

//"Screens/MiniGame/KinkyDungeon/";
let KinkyDungeonGameData = null; // Data sent by other player
let KinkyDungeonGameDataNullTimer = 4000; // If data is null, we query this often
let KinkyDungeonGameDataNullTimerTime = 0;
let KinkyDungeonStreamingPlayers = []; // List of players to stream to

let KinkyDungeonInitTime = 0;

let KinkyDungeonSleepTime = 0;
let KinkyDungeonFreezeTime = 1000;
let KinkyDungeonStunTime = 400;
let KinkyDungeonPlaySelfTime = 300;
let KinkyDungeonOrgasmTime = 1000;
let KinkyDungeonAutoWait = false;
let KinkyDungeonAutoWaitStruggle = false;

let KinkyDungeonConfigAppearance = false;

const Consumable = "consumable";
const Restraint = "restraint";
const LooseRestraint = "looserestraint";
const Outfit = "outfit";
const Accessory = "accessory";
const Weapon = "weapon";
const Misc = "misc";
const Armor = "armor";

let KinkyDungeonStatsChoice = new Map();

let KDJourney = "";

let KDOptOut = false;

let KDDefaultMaxParty = 3;


let KDDefaultJourney = ["grv", "cat", "jng", "tmp", "bel"];
let KDDefaultAlt = ["tmb", "lib", "cry", "ore", "bel"];



// region KDGameData

interface KDGameDataBase {
	PlayerWeaponLastEquipped: string,
	SawFlags: Record<string, Record<string, number>>,
	PersistentItems: Record<string, Record<string, number>>,
	JourneyProgression:		string[],
	AttachedWep:			string,
	InventoryAction:		string,
	InventoryActionTokens: Record<string, string>,
	/** Index 0 : action index 1: chest */
	InventoryActionContainer: string[],
	InventoryActionManaCost:	number,
	SellMarkup:			number,
	CurseLevel:			number,
	UsingConsumable:		string,
	BondageTarget:			number,
	FoodTarget:			number,
	KeysNeeded:			boolean,
	JailRemoveRestraintsTimer:	number;
	KinkyDungeonSpawnJailers:	number;
	KinkyDungeonSpawnJailersMax:	number;
	KinkyDungeonLeashedPlayer:	number;
	KinkyDungeonLeashingEnemy:	number;
	JailGuard:			number;
	GuardTimer:			number;
	GuardTimerMax:			number;
	GuardSpawnTimer:		number;
	GuardSpawnTimerMax:		number;
	GuardSpawnTimerMin:		number;
	KinkyDungeonMaxPrisonReduction:	number;
	KinkyDungeonPrisonReduction:	number;
	KinkyDungeonPrisonExtraGhostRep: number;
	PrisonGoodBehaviorFromLeash:	number;
	KinkyDungeonJailTourTimer:	number;
	KinkyDungeonJailTourTimerMin:	number;
	KinkyDungeonJailTourTimerMax:	number;
	KinkyDungeonPenanceCostCurrent:	number;
	KinkyDungeonAngel:		number;
	KDPenanceStage:			number;
	SpawnedPartyPrisoners:		Record<string, number>;
	KDPenanceStageEnd:		number;
	AngelCurrentRep:		string;
	KDPenanceMode:			string;
	OrgasmStage:			number;
	OrgasmTurns:			number;
	OrgasmStamina:			number;
	SleepTurns:			number;
	SlowMoveTurns:			number;
	PlaySelfTurns:			number;
	RescueFlag:			boolean;
	KinkyDungeonPenance:		boolean;
	GuardApplyTime:			number;
	WarningLevel:			number;
	AncientEnergyLevel:		number;
	OrigEnergyLevel:		number;
	LastMP:				number;
	LastAP:				number;
	LastSP:				number;
	LastWP:				number;
	Outfit:				string,
	Champion:			string,
	ChampionCurrent:		number,
	LastMapSeed:			string,
	AlreadyOpened:			{x: number, y:number}[],
	Journey:			string,
	CheckpointIndices:		number[],
	PrisonerState:			string,
	TimesJailed:			number,
	JailTurns:			number,
	JailKey:			boolean,
	CurrentDialog:			string,
	CurrentDialogStage:		string,
	OrgasmNextStageTimer:		number,
	DistractionCooldown:		number,
	ConfirmAttack:			boolean,
	CurrentDialogMsg:		string,
	MasterworkIntro:		boolean,
	CurrentDialogMsgSpeaker:	string,
	CurrentDialogMsgPersonality:	string,
	CurrentDialogMsgID:		number,
	CurrentDialogEntity:		entity,
	CurrentDialogMsgData:		Record<string, string>,
	CurrentDialogMsgValue:		Record<string, number>,
	AlertTimer:			number,
	HeartTaken:			boolean,
	CurrentVibration:		KinkyVibration,
	Edged:				boolean,
	TimeSinceLastVibeStart:		Record<string, number>,
	TimeSinceLastVibeEnd:		Record<string, number>,
	OfferFatigue:			number,
	Favors:				Record<string, number>,
	RoomType:			string,
	MapMod:				string,
	HunterTimer:			number,
	Hunters:			number[],
	Quests:				string[],
	QuestData:			Record<string, any>,
	RevealedTiles:			Record<string, number>,
	RevealedFog:			Record<string, number>,
	PriorJailbreaks:		number,
	PriorJailbreaksDecay:		number,
	PreviousWeapon:			string[],
	PreviousWeaponLock:		boolean[],
	StaminaPause:			number,
	StaminaSlow:			number,
	ManaSlow:			number,
	TempFlagFloorTicks:		Record<string, number>,
	KneelTurns:			number,
	AllowedSpellPages :		Record<string, string[]>,
	KeyringLocations :		{x: number, y: number}[],
	HiddenItems :			Record<string, boolean>,
	ItemPriority :			Record<string, number>,
	CagedTime :			number,
	DelayedActions:			KDDelayedAction[],
	OfferCount:			number,
	ItemID:				number,
	Offhand:			string,
	OffhandOld:			string,
	OffhandReturn:			string,
	ShopkeeperFee:			number,
	DollCount:			number,
	ChestsGenerated:		string[],
	DollRoomCount:			number,
	CollectedHearts:		number,
	CollectedOrbs:			number,
	otherPlaying:			number,
	Training:			Record<string, KDTrainingRecord>,
	QuickLoadout:			KDPresetLoadout[],
	CurrentLoadout:			number,
	HighestLevelCurrent:		number,
	HighestLevel:			number,
	KDChasingEnemies:		entity[],
	ShopRewardProgram:		number,
	ShopRewardProgramThreshold:	number,
	ShopkeepersMurdered: number,
	tickAlertTimer:			boolean,
	HostileFactions:		string[],
	MovePoints:			number,
	Wait:				number,
	Class:				string,
	Party:				entity[],
	CapturedParty:			entity[],
	PlayerName:			string,
	PlayerPronoun:			string,
	QuickLoadout_Weapon:		boolean,
	QuickLoadout_Merge:		boolean,
	ItemsSold:			Record<string, number>,
	MaxParty:			number,
	Crouch:				boolean,
	FocusControlToggle:		Record<string, boolean>,
	FloorRobotType:			Record<string, string>,
	EpicenterLevel:			number,
	BlockTokens:			number,
	DodgeTokens:			number,
	ShieldTokens:			number,
	BlockTokensMax:			number,
	DodgeTokensMax:			number,
	ShieldTokensMax:		number,
	Shield:				number,
	ShieldDamage:			number,
	Balance:			number,
	BalancePause:			number,
	BalancePauseImm:			boolean,
	NPCRestraints:			Record<string, Record<string, NPCRestraint>>
	Collection:			Record<string, KDCollectionEntry>,
	CollectionSorted:		KDCollectionEntry[],
	/** Effective, goes to 0 when kneelin */
	HeelPowerEffective:			number,
	/** actual, based on worn */
	HeelPower:			number,
	CorsetPowerEffective:			number,
	/** actual, based on worn */
	CorsetPower:			number,
	visionAdjust:			number,
	visionAdjustBlind:		number,
	visionBlind:			number,
	CollectionGuests:		number,
	SelectedEscapeMethod:		string,
	Restriction:			number,
	JourneyX:			number,
	JourneyY:			number,
	ShortcutIndex:			string,
	JourneyMap:			KDJourneyMap,
	JourneyTarget:			{x: number, y: number},
	LastDragon:			string,
	ElevatorsUnlocked:		Record<number, string | boolean>,
	TeleportLocations:		Record<string, {x: number, y: number, portalpos_x: number, portalpos_y: number, type: string, checkpoint: string, level: number}>,
	MaxVisionDist:			number,
	MinVisionDist:			number,
	NightVision:			number,
	LockoutChance:			number,
	StatMaxBonus:			Record<string, number>,
	LogFilters:			Record<string, boolean>,
	NoForceGreet:			boolean,
	InteractTargetX:		number,
	InteractTargetY:		number,
	SummitFurniture:		Record<string, string>, // {"x,y": KDFurniture key}
	RegimentID:			number,
	Containers: Record<string, KDContainer>,
	FacilitiesData:			FacilitiesData,
	Regiments:			Record<string, KDRegiment>,
	QuickLoadouts:			Record<string, string[]>,
	PersistentNPCCache:			Record<string, number[]>,
	NamesGenerated:			Record<string, number>,
	Guilt: number,
	LastSave: number,
	SigilsErased: number,
	SealErasedQuota: number,
	DragonCaptured?: boolean,
	DragonTarget?: number,
	/** 1 = seen it, 2 = worn it */
	IdentifiedObj?: Record<string, number>,

	MaidKnightFloor: number,
	UseJourneyTarget?: boolean,
	AutoRelease: {
		NonNotable: boolean,
		Escaped: boolean,
	},

	WarningTiles: Record<string, WarningTileRecord[]>,
	RecruitedFaction?: string,
	//customColors: Record<string, Record<string, LayerFilter>>,

	currentTitleAuto: string,
	currentTitle: string,
	oldtitles: string[],
	titlesUnlocked: string[],
	titlesUnlockedCache: Record<string, number>,
	titledata: KDPlayerTitleData,
	RecentProgress: Record<string, ProgressRecord>,

	
	PreferredJailPoint?: KDJailPoint,
	PreferredJailPointTick?: number,

	HypnoButtons: HypnoButton[],
	originalBody: string,
	ListenerIndex: Record<string, KDListener>,
	ListenerList: KDListener[],
	RewardTracker: Record<string, number>,
	selectedLabel: Record<number, KDLabel>,
	MistressID: number,
	AutoSprintTriggered: boolean,
	BulletWarnings: Record<string, any>[],
	ShopkeeperFavors: number,
	SeenEntities?: Record<string, boolean>,
	CustomPronouns:			Record<string, KDCustomPronounData>,
	TestState: string,
};


let KDGameDataBase: KDGameDataBase = {
	TestState: "",
	CustomPronouns: {},
	CorsetPower: 0,
	CorsetPowerEffective: 0,
	ShopkeeperFavors: 0,
	AutoSprintTriggered: false,
	BulletWarnings: [],
	originalBody: "",
	HypnoButtons: [],
	PreferredJailPoint: null,
	PreferredJailPointTick: 0,


	titledata: null,
	titlesUnlockedCache: {},
	CurrentDialogEntity: null,
	RecruitedFaction: "",
	WarningTiles: {},
	MasterworkIntro: false,
	AutoRelease: {
		NonNotable: false,
		Escaped: false,
	},
	MaidKnightFloor: 0,
	SealErasedQuota: 0,
	SawFlags: {},
	NamesGenerated: {},
	PersistentNPCCache: {},
	Containers: {},
	PersistentItems: {},
	Regiments: {},
	FacilitiesData: null,
	InteractTargetX: 0,
	InteractTargetY: 0,
	SummitFurniture: {},
	NoForceGreet: false,
	LogFilters: {
		Combat: true,
		Self: true,
		Action: true,
		Struggle: true,
		Ambient: true,
		Dialogue: false,
		Items: true,
		Kills: true,
	},
	LockoutChance: 0,
	ShortcutIndex: '-1',
	JourneyProgression: [...KDDefaultJourney],
	JourneyTarget: null,
	JourneyX: 0,
	JourneyY: 0,
	JourneyMap: {},
	AttachedWep: "",
	Collection: {},
	NPCRestraints: {},
	CollectionSorted: [],
	RevealedTiles: {},
	RevealedFog: {},
	Balance: 1,
	BalancePause: 0,
	BalancePauseImm: false,
	HeelPowerEffective: 1,
	HeelPower: 1,
	SlowMoveTurns: 0,
	Shield: 0,
	ShieldDamage: 0,
	PlayerName: "Ada",
	
	PlayerPronoun: "She",
	Party: [],
	CapturedParty: [],
	BlockTokens: 0,
	DodgeTokens: 0,
	ShieldTokens: 0,
	BlockTokensMax: 0,
	DodgeTokensMax: 0,
	ShieldTokensMax: 0,
	MaxParty: KDDefaultMaxParty,
	QuickLoadout_Weapon: true,
	QuickLoadout_Merge: true,
	FocusControlToggle: {},
	TeleportLocations: {},

	ItemsSold: {},
	CurseLevel: 0,
	UsingConsumable: "",
	MovePoints: 0,
	InventoryAction: "",
	InventoryActionTokens: {},
	InventoryActionContainer: [],
	InventoryActionManaCost: 0,
	SellMarkup: 1,
	BondageTarget: -1,
	FoodTarget: -1,
	ShopRewardProgram: 0,
	ShopRewardProgramThreshold: 500,

	ShopkeepersMurdered: 0,

	QuickLoadouts: {},
	CurrentLoadout: 0,
	Training: {},
	SpawnedPartyPrisoners: {},
	CollectedOrbs: 0,
	CollectedHearts: 0,
	DollRoomCount: 0,
	ChestsGenerated: [],
	DollCount: 0,

	ElevatorsUnlocked: {},

	CagedTime: 0,
	HiddenItems: {},
	ItemPriority: {},
	KeyringLocations: [],
	AllowedSpellPages: {},
	PriorJailbreaks: 0,
	PriorJailbreaksDecay: 0,
	KeysNeeded: false,
	RoomType: "",
	MapMod: "",

	Quests: [],
	QuestData: {},

	HunterTimer: 0,
	Hunters: [],

	AlertTimer: 0,
	OrgasmNextStageTimer: 0,
	DistractionCooldown: 0,

	JailRemoveRestraintsTimer: 0,
	KinkyDungeonSpawnJailers: 0,
	KinkyDungeonSpawnJailersMax: 5,
	KinkyDungeonLeashedPlayer: 0,
	KinkyDungeonLeashingEnemy: 0,

	Guilt: 0,

	JailGuard: 0,
	GuardTimer: 0,
	GuardTimerMax: 55,
	GuardSpawnTimer: 0,
	GuardSpawnTimerMax: 125,
	GuardSpawnTimerMin: 75,
	KinkyDungeonMaxPrisonReduction: 10,
	KinkyDungeonPrisonReduction: 0,
	KinkyDungeonPrisonExtraGhostRep: 0,
	PrisonGoodBehaviorFromLeash: 0,

	KinkyDungeonJailTourTimer: 0,
	KinkyDungeonJailTourTimerMin: 40,
	KinkyDungeonJailTourTimerMax: 60,

	KinkyDungeonPenanceCostCurrent: 100,

	KinkyDungeonAngel: 0,
	KDPenanceStage: 0,
	KDPenanceStageEnd: 0,
	AngelCurrentRep: "",
	KDPenanceMode: "",

	OrgasmStage: 0,
	OrgasmTurns: 0,
	OrgasmStamina: 0,

	KinkyDungeonPenance: false,

	RescueFlag: false,

	SleepTurns: 0,
	PlaySelfTurns: 0,
	GuardApplyTime: 0,

	AncientEnergyLevel: 0,
	OrigEnergyLevel: 0,
	LastAP: 0,
	LastSP: KDMaxStatStart,
	LastMP: KDMaxStatStart,
	LastWP: KDMaxStatStart,

	Outfit: "Default",

	Champion: "",
	ChampionCurrent: 0,

	WarningLevel: 0,
	LastMapSeed: "",

	AlreadyOpened: [],
	Journey: "",
	CheckpointIndices: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],

	TempFlagFloorTicks: {},

	// "" = not a prisoner
	// "jail" = must remain in cell
	// "parole" = can roam but not allowed to take most actions
	PrisonerState: "",
	TimesJailed: 0,
	JailTurns: 0,
	JailKey: false,

	CurrentDialog: "",
	CurrentDialogStage: "",
	CurrentDialogMsg: "",
	CurrentDialogMsgSpeaker: "",
	CurrentDialogMsgPersonality: "",
	CurrentDialogMsgData: {},
	CurrentDialogMsgValue: {},
	CurrentDialogMsgID: -1,

	ConfirmAttack: false,
	HeartTaken: false,

	CurrentVibration: null,
	Edged: false,
	TimeSinceLastVibeStart: {},
	TimeSinceLastVibeEnd: {},

	OfferFatigue: 0,
	Offhand: "",
	OffhandOld: "",
	OffhandReturn: "",

	Favors: {},
	PreviousWeapon: ["Unarmed", "Unarmed", "Unarmed", "Unarmed"],
	PreviousWeaponLock: [false, false, false, false],
	QuickLoadout: [],

	StaminaPause: 0,
	StaminaSlow: 0,
	ManaSlow: 0,
	KneelTurns: 0,
	DelayedActions: [],

	OfferCount: 0,

	KDChasingEnemies: [],

	RegimentID: 0,
	ItemID: 0,
	ShopkeeperFee: 0,
	otherPlaying: 0,
	HighestLevel: 0,
	HighestLevelCurrent: 0,
	tickAlertTimer: false,
	HostileFactions: [],
	Wait: 0,
	Class: "",
	EpicenterLevel: 0,
	CollectionGuests: 0,

	FloorRobotType: {},
	SelectedEscapeMethod: "Key",

	Crouch: false,
	visionAdjust: 1, // Eyes start out fully light adjusted
	visionAdjustBlind: 1, // Slowly follows actual visionadjust, used to determine if blindness occurs
	visionBlind: 0, // Penalty to vision radius based on overbright
	Restriction: 0,
	LastDragon: "",

	MaxVisionDist: 8,
	MinVisionDist: 2.9,
	NightVision: 2.9,

	StatMaxBonus: {
		AP: 0,
		SP: 0,
		MP: 0,
		WP: 0,
	},

	LastSave: 50,
	SigilsErased: 0,
	IdentifiedObj: {},
	UseJourneyTarget: false,
	PlayerWeaponLastEquipped: "",
	//customColors: {},

	currentTitleAuto: "",
	currentTitle: "None",
	oldtitles: [],
	titlesUnlocked: [],
	RecentProgress: {},
	ListenerList: [],
	ListenerIndex: {},
	RewardTracker: {

	} ,
	selectedLabel: {},
	MistressID: 0,
	SeenEntities: {},
};

// endregion

let KDGameData: KDGameDataBase = Object.assign({}, KDGameDataBase);


function KinkyDungeonLeashingEnemy(): entity {
	if (!KDPlayer().leash && !KDGameData.KinkyDungeonLeashedPlayer) return null;
	if (KDGameData.KinkyDungeonLeashingEnemy || KDUpdateEnemyCache) {
		return KinkyDungeonFindID(KDGameData.KinkyDungeonLeashingEnemy);
	}
	if (!KDIsPlayerTethered(KinkyDungeonPlayerEntity)) {
		return null;
	} else if (KinkyDungeonPlayerEntity.leash?.entity) {
		return KinkyDungeonFindID(KinkyDungeonPlayerEntity.leash?.entity);
	}
	return null;
}
let KDJailGuard = null;

function KinkyDungeonJailGuard(): entity {
	if (!KDGameData.JailGuard) return null;
	return KDLookupID(KDGameData.JailGuard);
}

let KDAngel = null;
function KinkyDungeonAngel() {
	if (KDGameData.KinkyDungeonAngel) {
		if (!KDAngel || KDUpdateEnemyCache) {
			KDAngel = KinkyDungeonFindID(KDGameData.KinkyDungeonAngel);
		}
	} else {
		KDAngel = null;
	}
	return KDAngel;
}

function KDUnlockPerk (Perk: string = "") {
	if (Perk && !KDUnlockedPerks.includes(Perk)) {
		KDSendMusicToast(TextGet("KDPerkUnlockedToast") + TextGet("KinkyDungeonStat" + (KinkyDungeonStatsPresets[Perk]?.id || Perk)));
		KDUnlockedPerks.push(Perk);
	}
	KDLoadPerks();
	localStorage.setItem("KDUnlockedPerks", JSON.stringify(KDUnlockedPerks));
}

function KDLoadPerks() {

	KDCategories = Object.assign([], KDCategoriesStart);
	for (let c of KDCategories) {
		c.buffs = [];
		c.debuffs = [];
	}

	for (let stat of Object.entries(KinkyDungeonStatsPresets)) {
		for (let c of KDCategories) {
			if (stat[1].category == c.name) {
				if (!stat[1].buff && (stat[1].debuff || KDGetPerkCost(stat[1]) < 0))
					c.debuffs.push(stat);
				else
					c.buffs.push(stat);
			}
		}
	}


	if (localStorage.getItem("KDUnlockedPerks")) {
		let perks = JSON.parse(localStorage.getItem("KDUnlockedPerks"));
		if (perks) {
			for (let p of perks) {
				if (!KDUnlockedPerks.includes(p)) {
					KDUnlockedPerks.push(p);
				}
			}
		}
	}
}

let KDBGColor = "";

function KDMapInit(list: any): Record<any, any> {
	let map = {};
	for (let l of list) {
		map[l] = true;
	}
	return map;
}

function KDistEuclidean(x: number, y: number): number {
	return Math.sqrt(x*x + y*y);
}

function KDistEuclideanSquared(x: number, y: number): number {
	return x*x + y*y;
}

function KDistChebyshev(x: number, y: number): number {
	return Math.max(Math.abs(x), Math.abs(y));
}

/** Faster function from some math textbook (thanks ewhac) */
function KDistEuclideanApprox (dx: number, dy: number): number
{
    dx = Math.abs (dx);
    dy = Math.abs (dy);

    return dx + dy - Math.min (dx, dy) / 2.0;
}

function KDistTaxicab(x: number, y: number): number {
	return Math.abs(x) + Math.abs(y);
}

function KDLoadToggles() {
	try {
		KDPalettePrefs = JSON.parse(localStorage.getItem("KDPalettePrefs") || "{}");
		KDPalettePrefsNPC = JSON.parse(localStorage.getItem("KDPalettePrefsNPC") || "{}");
		KDPalettePrefsEnchanted = JSON.parse(localStorage.getItem("KDPalettePrefsEnchanted") || "{}");
	} catch (e) {
		KDSendMusicToast(TextGet("KDErrorPalettes"));
		console.log(e);
	}
	KDConsentArray = (localStorage.getItem("KDConsentArray") ? JSON.parse(localStorage.getItem("KDConsentArray")) : {}) || {};
	KDSeenConsents = (localStorage.getItem("KDSeenConsents") ? JSON.parse(localStorage.getItem("KDSeenConsents")) : []) || [];
	
	KDDefaultPalette = localStorage.getItem("KDDefaultPalette") || "";

	let loaded = localStorage.getItem("KDToggles") ? JSON.parse(localStorage.getItem("KDToggles")) : {};
	for (let t of Object.keys(KDToggles)) {
		if (loaded[t] != undefined)
			KDToggles[t] = loaded[t];
	}

	KDUpdateForcePreload();

	KDUpdateButtplug();

	KDSyncModPermissions();
}
function KDSaveToggles() {
	KDUpdateForcePreload();

	localStorage.setItem("KDToggles", JSON.stringify(KDToggles));
	localStorage.setItem("KDConsentArray", JSON.stringify(KDConsentArray));

	try {
		localStorage.setItem("KDPalettePrefs", JSON.stringify(KDPalettePrefs));
		localStorage.setItem("KDPalettePrefsEnchanted", JSON.stringify(KDPalettePrefsEnchanted));
	} catch (e) {
		console.log(e);
		KDSendMusicToast(TextGet("KDErrorPalettes"));
	}

	KDUpdateButtplug();
}


async function KDMigrateSaveToNewSystem() {
	// Refresh saves
	for (var i = 1; i <= (maxSaveSlotPages*saveSlotsPerPage); i++) {
		let num = (i);
		await KinkyDungeonDBLoad(num).then((code) => {
			loadedsaveslots[num - 1] = code;
		});
	}
	// Check for save 1
	if (!loadedsaveslots[0]) {
		KinkyDungeonDBSave(1, localStorage.getItem('KinkyDungeonSave'));
	}
}



function KDReloadMainData(force: boolean) {
	if (force || !KinkyDungeonPlayer) { // new game
		KDrandomizeSeed(false);
		if (KDPatched) {
			// Default player character for legacy reasons
			KinkyDungeonPlayer = CharacterLoadNPC(0, localStorage.getItem("PlayerName") || "Ada");
		}

		KDLoadToggles();


		KinkyDungeonBones = localStorage.getItem("KinkyDungeonBones") != undefined ? localStorage.getItem("KinkyDungeonBones") : KinkyDungeonBones;
		KDBGColor = localStorage.getItem("KDBGColor") != undefined ? localStorage.getItem("KDBGColor") : KDBaseBlack;

		
		if (localStorage.getItem("KDStruggleDrawMode")) {
			let parsed = parseInt(localStorage.getItem("KDStruggleDrawMode"));
			if (parsed != undefined) {
				KDStruggleDrawMode = parsed;
			}
		}

		if (localStorage.getItem("KDResolution")) {
			let parsed = parseInt(localStorage.getItem("KDResolution"));
			if (parsed != undefined) {
				KDResolutionListIndex = parsed;
				if (KDResolutionListIndex > KDResolutionList.length) KDResolutionListIndex = 0;
				KDResolution = KDResolutionList[KDResolutionListIndex];
			}
		}
		// Defaults to the game resolution if never set
		KDModelResolutionListIndex = KDResolutionListIndex;
		if (localStorage.getItem("KDModelResolution")) {
			let parsed = parseInt(localStorage.getItem("KDModelResolution"));
			if (!isNaN(parsed)) {
				KDModelResolutionListIndex = parsed;
			}
		}
		if (!(KDModelResolutionListIndex >= 0 && KDModelResolutionListIndex < KDResolutionList.length)) KDModelResolutionListIndex = 0;
		KDModelResolution = KDResolutionList[KDModelResolutionListIndex];
		if (localStorage.getItem("KDVibeVolume")) {
			let parsed = parseInt(localStorage.getItem("KDVibeVolume"));
			if (parsed != undefined) {
				KDVibeVolumeListIndex = parsed;
				KDVibeVolume = KDVibeVolumeList[KDVibeVolumeListIndex];
			}
		}
		if (localStorage.getItem("KDMusicVolume")) {
			let parsed = parseInt(localStorage.getItem("KDMusicVolume"));
			if (parsed != undefined) {
				KDMusicVolumeListIndex = parsed;
				KDMusicVolume = KDMusicVolumeList[KDMusicVolumeListIndex];
			}
		}
		if (localStorage.getItem("KDSfxVolume")) {
			let parsed = parseInt(localStorage.getItem("KDSfxVolume"));
			if (parsed != undefined) {
				KDSfxVolumeListIndex = parsed;
				KDSfxVolume = KDSfxVolumeList[KDSfxVolumeListIndex];
			}
		}
		if (localStorage.getItem("KDAnimSpeed")) {
			let parsed = parseInt(localStorage.getItem("KDAnimSpeed"));
			if (parsed != undefined) {
				KDAnimSpeedListIndex = parsed;
				KDAnimSpeed = KDAnimSpeedList[KDAnimSpeedListIndex] || 0;
			}
		}
		if (localStorage.getItem("KDSelectedFont")) {
			let parsed = parseInt(localStorage.getItem("KDSelectedFont"));
			if (parsed != undefined) {
				KDSelectedFontListIndex = parsed;
				KDSelectedFont = KDFonts.get(KDSelectedFontList[KDSelectedFontListIndex])?.alias || KDFontName;
			}
		}
		if (localStorage.getItem("KDButtonFont")) {
			let parsed = parseInt(localStorage.getItem("KDButtonFont"));
			if (parsed != undefined) {
				KDButtonFontListIndex = parsed;
				KDButtonFont = KDFonts.get(KDButtonFontList[KDButtonFontListIndex])?.alias || KDFontName;
			}
		}
		if (localStorage.getItem("KDGamma")) {
			let parsed = parseInt(localStorage.getItem("KDGamma"));
			if (parsed != undefined) {
				KDGammaListIndex = parsed;
				KDGamma = KDGammaList[KDGammaListIndex] || 0;
				kdgammafilterstore[0] = KDGamma;
			}
		}
		if (localStorage.getItem("KDCharSize") != undefined) {
			let parsed = parseInt(localStorage.getItem("KDCharSize"));
			if (parsed != undefined) {
				KDCharSizeListIndex = parsed;
				KDCharSize = KDCharSizeList[KDCharSizeListIndex] || 0;
			}
		}
		if (localStorage.getItem("zoomLvl") != undefined) {
			let parsed = parseInt(localStorage.getItem("zoomLvl"));
			if (parsed != undefined) {
				KDZoomIndex = parsed;
			}
		}
		if (localStorage.getItem("WToolsScrollMode") != undefined) {
			let parsed = parseInt(localStorage.getItem("WToolsScrollMode"));
			if (parsed != undefined) {
				KDWToolsToggleScrollModeIndex = parsed;
				KDWToolsToggleScrollMode = KDWToolsToggleScrollModes[KDWToolsToggleScrollModeIndex] || "Layer Bonus";
			}
		}

		if (localStorage.getItem("WToolsLayerAbbr") != undefined) {
			let parsed = parseInt(localStorage.getItem("WToolsLayerAbbr"));
			if (parsed != undefined) {
				KDWToolsLayerAbbrModeIndex = parsed;
				KDWToolsLayerAbbrMode = KDWToolsLayerAbbrModes[KDWToolsLayerAbbrModeIndex] || "Short";
			}
		}


		// Initialize Cloud syncing login variables
		KDCloudLogintype = localStorage.getItem('KDCloudLogintype') ? localStorage.getItem('KDCloudLogintype') : null
		KDCloudLogintoken = localStorage.getItem('KDCloudLogintoken') ? localStorage.getItem('KDCloudLogintoken') : null
		KDCloudLoginiv = localStorage.getItem('KDCloudLoginiv') ? localStorage.getItem('KDCloudLoginiv') : null
		KDDiscordLoginname = localStorage.getItem('KDDiscordLoginname') ? localStorage.getItem('KDDiscordLoginname') : null
		KDDiscordLoginpfp = localStorage.getItem('KDDiscordLoginpfp') ? localStorage.getItem('KDDiscordLoginpfp') : null


		if (localStorage.getItem('KDLastSaveSlot') == undefined
			&& localStorage.getItem('KinkyDungeonSave')) {
			localStorage.setItem('KDLastSaveSlot', "1");
			KDMigrateSaveToNewSystem();
		} else {
			for (var i = 1; i <= (saveSlotsPerPage*maxSaveSlotPages); i++) {
				let num = (i);
				KinkyDungeonDBLoad(num).then((code) => {
					loadedsaveslots[num - 1] = code;
				});
			}
			// Cursed inverted saveslots to account for cloud ones
			// This seemed easier than creating a new indexedDB function separately for clouds
			for (var i = -1; i > -3; i--) {
				let num = (i);
				KinkyDungeonDBLoad(num).then((code) => {
					loadedcloudsaveslots[(num * -1) - 1] = code;
				})
			}
		}


		KDReloadChallenge();

		KinkyDungeonNewDress = true;
		KDCurrentOutfit = parseInt(localStorage.getItem("kdcurrentoutfit") || 0);
		let appearance = DecompressB64(localStorage.getItem("kinkydungeonappearance" + KDCurrentOutfit));
		if (!appearance
			// No appearance, or legacy
			|| (StandalonePatched && JSON.parse(appearance).length && JSON.parse(appearance)[0]?.Asset)) {
			KinkyDungeonNewDress = false;
			if (StandalonePatched)
				appearance = 
			'[{"Model":"BanditBoots","Difficulty":0,"Color":"#ffffff","Filters":{"ShoeLeft":{"gamma":1.4000000000000001,"saturation":0.03333333333333333,"contrast":1.5833333333333333,"brightness":1.6833333333333333,"red":1,"green":1,"blue":1,"alpha":1},"ShoeRight":{"gamma":1.4000000000000001,"saturation":0.03333333333333333,"contrast":1.5833333333333333,"brightness":1.6833333333333333,"red":1,"green":1,"blue":1,"alpha":1}}},{"Model":"WitchBlouse","Difficulty":0,"Color":"#ffffff"},{"Model":"WitchCorset","Difficulty":0,"Color":"#ffffff","Filters":{"Corset":{"gamma":1.45,"saturation":0.4666666666666667,"contrast":1,"brightness":1,"red":1,"green":1,"blue":1,"alpha":1}}},{"Model":"MaidSkirt","Difficulty":0,"Color":"#ffffff","Filters":{"Skirt":{"gamma":1,"saturation":0.23333333333333334,"contrast":1,"brightness":1,"red":1,"green":1,"blue":1.55,"alpha":1.0166666666666666}}},{"Model":"MaidSocks","Difficulty":0,"Color":"#ffffff","Filters":{"SockRight":{"gamma":1,"saturation":0,"contrast":1,"brightness":1,"red":1,"green":1,"blue":1,"alpha":1},"SockLeft":{"gamma":1,"saturation":0,"contrast":1,"brightness":1,"red":1,"green":1,"blue":1,"alpha":1}}},{"Model":"StrappyBikini","Difficulty":0,"Color":"Default"},{"Model":"LatexBra","Difficulty":0,"Color":"Default"}]';
			
		}

		CharacterAppearanceRestore(KinkyDungeonPlayer, appearance, false, true);


		CharacterReleaseTotal(KinkyDungeonPlayer);


		CharacterRefresh(KinkyDungeonPlayer);


		KinkyDungeonInitializeDresses();
		KinkyDungeonDressSet();

		CharacterNaked(KinkyDungeonPlayer);


		
		DrawCharacter(KinkyDungeonPlayer, 0, 0, 0.01,
			undefined, undefined, undefined, 
			undefined, undefined, undefined, undefined,
			KDMAINPORTRAITID + "z"
		);
		
		KDRefreshCharacter.set(KinkyDungeonPlayer, true);
		KinkyDungeonDressPlayer();

		KDInitProtectedGroups(KinkyDungeonPlayer);

	}

	if (localStorage.getItem("KinkyDungeonKeybindings") && JSON.parse(localStorage.getItem("KinkyDungeonKeybindings"))) {
		KinkyDungeonKeybindings = JSON.parse(localStorage.getItem("KinkyDungeonKeybindings"));
		KinkyDungeonKeybindingsTemp = {};
		Object.assign(KinkyDungeonKeybindingsTemp, KinkyDungeonKeybindings);
		console.log(KinkyDungeonKeybindings);
	}
	else {
		console.log("Failed to load keybindings");
		KDSetDefaultKeybindings();
	}
}

/**
 * Loads the kinky dungeon game
 */
function KinkyDungeonLoad(): void {
	KDInitInventory();

	try {
		let API = KDGetAPI();
		if (API) {
			KDExitButton = true;
		}
	} catch (err) {
		console.log(err);
		if (!window.location.host?.includes("127.0.0.1"))
			KDClipboardDisabled = true;
	}
	// Preload
	KDDraw(kdcanvas, kdpixisprites, "bg", "Backgrounds/BrickWall.png", 0, 0, CanvasWidth, CanvasHeight, undefined, {
		zIndex: -115,
	});


	KDLoadToysIntegration();

	currentSavePage = parseInt(localStorage.getItem("KDCurrentSavePage")) || 0;
	

	KDStartTime = CommonTime();

	// Override right click and make it trigger the Skip key
	// Normally we don't override right click on websites but this is a game
	document.addEventListener('contextmenu', event => {
		// @ts-ignore
		if (CommonIsMobile || document.activeElement?.type == "text" || document.activeElement?.type == "textarea") {
			// Trigger mouse clicked
			//MouseClicked = true;
			let wasContextOpen = KDContextMenu;
			if (KDDrawGameContextMenu[KDCurrentHoverButton?.contextMenu]) {
				if (KDDrawGameContextMenu[KDCurrentHoverButton.contextMenu](false, MouseX, MouseY).length > 0) {
					KDContextMenu = !KDContextMenu;
				}
			} else if (KDDrawGameContextMenu[KinkyDungeonDrawState]) {
				if (KDDrawGameContextMenu[KinkyDungeonDrawState](false, MouseX, MouseY).length > 0) {
					KDContextMenu = !KDContextMenu;
				}
			} else KDContextMenu = false;
			if (KDContextMenu) {
				KDContextX = MouseX;
				KDContextY = MouseY;
				KDContextStage = "";
			} else if (!wasContextOpen) {
				// @ts-ignore
				KDNonContextActions(CommonIsMobile, document.activeElement?.type == "text" || document.activeElement?.type == "textarea");
			}

		} else {
			event.preventDefault();
			let wasContextOpen = KDContextMenu;
			if (KDDrawGameContextMenu[KDCurrentHoverButton?.contextMenu]) {
				if (KDDrawGameContextMenu[KDCurrentHoverButton.contextMenu](false, MouseX, MouseY).length > 0) {
					KDContextMenu = !KDContextMenu;
				}
			} else if (KinkyDungeonState == "Game") {
				if (KDDrawGameContextMenu[KinkyDungeonDrawState]) {
					if (KDDrawGameContextMenu[KinkyDungeonDrawState](false, MouseX, MouseY).length > 0) {
						KDContextMenu = !KDContextMenu;
					}
				} else KDContextMenu = false;
			} else KDContextMenu = false;

			let cancel = false;

			if (KDContextMenu) {
				KDContextX = MouseX;
				KDContextY = MouseY;
				KDContextStage = "";
			} else if (!wasContextOpen) {
				cancel = KDNonContextActions(false, false);
			}

			if (!cancel) {
				if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/Click.ogg");
				if (KDCurrentKeyBindSet) KDCurrentKeyBindSet = '';
				else {
					let code = KinkyDungeonKeySkip[0];
					if (!KinkyDungeonKeybindingCurrentKey) {
						KinkyDungeonKeybindingCurrentKey = code;
						KDLastKeyTime[KinkyDungeonKeybindingCurrentKey] = CommonTime() + 100;
						// We also press it for 100 msec
						(async function() {
							KinkyDungeonGameKey.keyPressed[9] = true;
							KDConfirmDeleteSave = false; KinkyDungeonReplaceColorConfirm = -999; 
							await sleep(100);
							KinkyDungeonGameKey.keyPressed[9] = false;
						})();
					}
				}
			}


		}
	});

	for (let entry of Object.entries(KDLoadingTextKeys)) {
		addTextKey(entry[0], entry[1]);
	}

	KDLoadPerks();

	CurrentDarkFactor = 0;

	KinkyDungeonPlayerNeedsRefresh = false;

	KinkyDungeonInitTime = CommonTime();
	KinkyDungeonGameKey.load();

	if (!KinkyDungeonIsPlayer()) KinkyDungeonGameRunning = false;


	if (!KinkyDungeonGameRunning) {
		KDReloadMainData(false);

		if (KinkyDungeonIsPlayer()) {
			KinkyDungeonGameData = null;

			//CharacterAppearancePreviousEmoticon = WardrobeGetExpression(Player).Emoticon;
			//ServerSend("ChatRoomCharacterExpressionUpdate", { Name: "Gaming", Group: "Emoticon", Appearance: ServerAppearanceBundle(Player.Appearance) });
		} else {
			KinkyDungeonState = "Game";
			if (!KinkyDungeonGameData) {
				KDSetWorldSlot(0, 1, 0, 0);
				KinkyDungeonInitialize(1);
			}
		}

	}
}

/**
 * Restricts Devious Dungeon Challenge to only occur when inside the arcade
 * @returns - If the player is in the arcade
 */
function KinkyDungeonDeviousDungeonAvailable(): boolean {
	return KinkyDungeonIsPlayer() && (DialogGamingPreviousRoom == "Arcade" || MiniGameReturnFunction == "ArcadeKinkyDungeonEnd") && !KDPatched;
}

/**
 * Returns whether or not the player is the one playing, which determines whether or not to draw the UI and struggle groups
 * @returns - If the player is the game player
 */
function KinkyDungeonIsPlayer(): boolean {
	return true;//(!KinkyDungeonPlayerCharacter || KinkyDungeonPlayerCharacter == Player) ;
}

/**
 * Runs the kinky dungeon game and draws its components on screen
 * @returns {void} - Nothing
 */

let KinkyDungeonCreditsPos = 0;
let KDMaxPatronPerPage = 4;
let KDMaxPatron = 5;
let KinkyDungeonPatronPos = 0;
let KinkyDungeonFastWait = true;
/** Special wait flag used mainly for situations where player selects to wait specifically,
 * while autowait might be set by something else?
 * there used to be an option to autowait without pressing the wait button
 * thru menu
 * this has been removed,
 * but the vars remain */
let KinkyDungeonTempWait = false;
let KinkyDungeonSexyMode = false;
let KinkyDungeonClassMode = "Mage";
let KinkyDungeonRandomMode = false;
let KinkyDungeonProgressionMode = "Key";
let KinkyDungeonItemMode = 0;
let KinkyDungeonEasyMode = 0;
let KinkyDungeonSaveMode = false;
let KinkyDungeonHardMode = false;
let KinkyDungeonExtremeMode = false;
let KinkyDungeonPerksMode = 0;
let KinkyDungeonPerkProgressionMode = 1;
let KinkyDungeonPerkBondageMode = 1;
let KinkyDungeonPerkBondageVisMode = 2;
let KinkyDungeonSexyPiercing = false;
let KinkyDungeonSexyPlug = false;
let KinkyDungeonSexyPlugFront = false;
let KDOldValue = "";
let KDOldSaveCodeValue = "";

let KDConsentArray: Record<string, string> = {};

let KDResetOutfitToggleFlag = false;

let KDRestart = false;

let fpscounter = 0;
let lastfps = 0;
let dispfps = 60;

async function sleep(msec: number) {
	return new Promise(resolve => setTimeout(resolve, msec));
}

let KDMarkAsCache = [];

let lastGlobalRefresh = 0;
let GlobalRefreshInterval = 2500;
let KDGlobalRefresh = false;
let KDGlobalFilterCacheRefresh = true;

let KDLogoStartTime = 0;
let KDLogoEndTime = 2500;
let KDLogoEndTime2 = 800;

function KDOpenFullscreen() {
	try {
		let API = KDGetAPI();
		if (API?.setFullscreen) API.setFullscreen();
	} catch (err) {
		console.log(err);
	}
}

function KDCloseFullscreen() {
	try {
		let API = KDGetAPI();
		if (API?.setWindowed) API.setWindowed();
	} catch (err) {
		console.log(err);
	}
}

let saveError = false;

let KDErrorText = "";
let KDErrorTextTime = 0;
let KDErrorTextTime_DELAY = 2500;

let KDLastHoverButton: KDButtonParamData = null;
/** Use LastHoverButton to give a chance for other things to render */
let KDCurrentHoverButton: KDButtonParamData = null;
let KDCurrentHoverBox: KDButtonParamData;

let KDHoverTypes = ["InventoryItem", "Tooltip"]
let KDHoverFunctions: Record<string, (hover: KDButtonParamData, HoverObject: HoverObject) => void> = {
    "InventoryItem": (hover, object: InventoryHoverObject) => {
        let currentlyhovering = ((MouseX >= KDCurrentHoverBox.Left) && (MouseX <= KDCurrentHoverBox.Left + KDCurrentHoverBox.Width) && (MouseY >= KDCurrentHoverBox.Top) && (MouseY <= KDCurrentHoverBox.Top + KDCurrentHoverBox.Height));
        if (!currentlyhovering) {
            KDCurrentHoverBox = undefined;
            return;
        }
        let pad = 10;
        let TooltipWidth = Math.max(20, 220, (Math.min(object.name.length * 12, 350)));
        let TooltipHeight = 
			Math.max(20, ((pad * 2) + ((object.ItemMods ?? []).length > 0 ? 46 : 20) + (object.ItemMods ?? []).length * (20 + 10)));

        let tooltipX = KDCurrentHoverBox.Left + KDCurrentHoverBox.Width;
        // Move the tooltip to the left if it would flow off the right side of the screen.
		if (object.align != "right") {
			if ((tooltipX + TooltipWidth + 10) > PIXIWidth) {
				tooltipX = KDCurrentHoverBox.Left - TooltipWidth;
			}
		} else {
			if ((tooltipX - TooltipWidth - 10) > 0) {
				tooltipX = KDCurrentHoverBox.Left - TooltipWidth;
			}
		}
        let tooltipY = KDCurrentHoverBox.Top;
        // Move the tooltip up if it would flow off the bottom of the screen. 
        if ((tooltipY + TooltipHeight + 10) > PIXIHeight) {
            tooltipY = PIXIHeight - TooltipHeight;
        }
        let YY = 20;
        
        if (object.name) {
            DrawTextFitKD(`${object.name}`, tooltipX + (TooltipWidth / 2), tooltipY + YY, TooltipWidth - 2 * pad, object.TitleTextColor, object.TitleTextColorBack, (object.TitleTextSize ? object.TitleTextSize : 24), "center", 701);
            YY += (object.TitleTextSize ? (object.TitleTextSize + 4) : 16);
        }
        YY = YY + 20
        if (object.ItemMods) {
            object.ItemMods.forEach((mod) => {
				let bg = mod.colorBG
				let col = DrawHexToRGB(bg);
				bg = `rgba(${col.r / 2}, ${col.g / 2}, ${col.b / 2}, 0.5)`;
                let height = RetDrawTextFitKDgetHeight(mod.str, tooltipX + pad, 
					tooltipY + YY, TooltipWidth - 2 * pad, mod.colorFG, 
					bg, (mod.TextSize ? mod.TextSize : 20), 
					"left", 701, undefined, undefined, 
					undefined, undefined, object.wrap, "top");
                YY += (height + 10);
				TooltipHeight += height;
				TooltipHeight -= 20;
            })
        }
        FillRectKD(kdcanvas, kdpixisprites, "InventoryItemTooltip_" + object.name, {
            Left: tooltipX,
            Top: tooltipY, //- 25,
            Width: TooltipWidth,
            Height: TooltipHeight, //+ 20,
            Color: object.bg || KDBaseBlack,
            LineWidth: 1,
            zIndex: 700,
            alpha: object.alpha || 0.92,
        });
        DrawRectKD(kdcanvas, kdpixisprites, "InventoryItemTooltipb_" + object.name, {
            Left: tooltipX,
            Top: tooltipY, //- 25,
            Width: TooltipWidth,
            Height: TooltipHeight, //+ 20,
            Color: object.border || KDBorderColor,
            LineWidth: 1,
            zIndex: 700,
            alpha: object.alpha || 0.92,
        });
    },
	"Tooltip": (hover, object) => {
        let currentlyhovering = ((MouseX >= KDCurrentHoverBox.Left) && (MouseX <= KDCurrentHoverBox.Left + KDCurrentHoverBox.Width) && (MouseY >= KDCurrentHoverBox.Top) && (MouseY <= KDCurrentHoverBox.Top + KDCurrentHoverBox.Height));
        if (!currentlyhovering) {
            KDCurrentHoverBox = undefined;
            return;
        }
        let pad = 10;
        let lines = object.extralines || [];
        let lineSize = 18;
        let lineSpacing = lineSize + 2;
        let linesHeight = lines.length * lineSpacing;
        let longest = Math.max(object.name.length * 12, ...lines.map((l) => l.str.length * 10));
        let TooltipWidth = Math.max(20, object.Width ? object.Width : 220, (Math.min(longest, 
			object.Width ? Math.round(object.Width * 1.5) : 350
		)));

        let TooltipHeight = Math.max(20, ((pad * 2) + (20))) + linesHeight;

		// Centered tooltips sit above the button, or below it if there is no room above.
		let aboveButton = object.align == "center" && KDCurrentHoverBox.Top >= 60;
		let tooltipBottom = KDCurrentHoverBox.Top - 2;

        let tooltipX = KDCurrentHoverBox.Left + KDCurrentHoverBox.Width;
		if (object.align == "center") {
			tooltipX = Math.max(0, Math.min(PIXIWidth - TooltipWidth,
				KDCurrentHoverBox.Left + (KDCurrentHoverBox.Width - TooltipWidth) / 2));
		}
        // Move the tooltip to the left if it would flow off the right side of the screen.
		else if (object.align != "right") {
			if ((tooltipX + TooltipWidth + 10) > PIXIWidth) {
				tooltipX = KDCurrentHoverBox.Left - TooltipWidth;
			}
		} else {
			if ((tooltipX - TooltipWidth - 10) > 0) {
				tooltipX = KDCurrentHoverBox.Left - TooltipWidth;
			}
		}
        let tooltipY = (object.align == "center" && !aboveButton)
			? KDCurrentHoverBox.Top + KDCurrentHoverBox.Height + 2
			: KDCurrentHoverBox.Top;
        // Move the tooltip up if it would flow off the bottom of the screen. 
        if ((tooltipY + TooltipHeight + 10) > PIXIHeight) {
            tooltipY = PIXIHeight - TooltipHeight;
        }
        let YY = 10;
        
        if (object.name) {
            let height = DrawTextFitKDgetHeight(`${object.name}`, tooltipX + (TooltipWidth / 2), 
			aboveButton ? tooltipBottom - YY - linesHeight : tooltipY + YY, TooltipWidth - 2 * pad, object.TitleTextColor,
			object.TitleTextColorBack, (object.TitleTextSize ? object.TitleTextSize : 24),
			"center", 701, undefined, undefined, undefined,
			 undefined, object.wrap, aboveButton ? "bottom" : "top");
            YY += (height + 10);
			TooltipHeight += height;
			TooltipHeight -= 20;
        }
		if (aboveButton) tooltipY = tooltipBottom - TooltipHeight;
		let lineY = (aboveButton ? tooltipBottom - pad - linesHeight : tooltipY + YY - pad) + lineSpacing / 2;
		for (let l of lines) {
			DrawTextFitKD(l.str, tooltipX + TooltipWidth / 2, lineY, 
				TooltipWidth - 2 * pad,
				l.color || KDTextWhite, 
				KDBaseBlack, lineSize, "center", 701);
			lineY += lineSpacing;
		}
        FillRectKD(kdcanvas, kdpixisprites, "InventoryItemTooltip_" + object.name, {
            Left: tooltipX,
            Top: tooltipY, //- 25,
            Width: TooltipWidth,
            Height: TooltipHeight, //+ 20,
            Color: object.bg || KDBaseBlack,
            LineWidth: 1,
            zIndex: 700,
            alpha: object.alpha || 0.8,
        });
        DrawRectKD(kdcanvas, kdpixisprites, "InventoryItemTooltipb_" + object.name, {
            Left: tooltipX,
            Top: tooltipY, //- 25,
            Width: TooltipWidth,
            Height: TooltipHeight, //+ 20,
            Color: object.border || KDBorderColor,
            LineWidth: 1,
            zIndex: 700,
            alpha: object.alpha || 0.8,
        });
    }
}

let KDLastScrollableListUpdate = 0;
let mouseHoldTaken = "";

function KinkyDungeonRun() {
	
	KinkyDungeonSFX_Frame = new Set();
	KDPathGraphics.visible = false;

	documentcache = new Map();
	if (!mouseDown)
		mouseHoldTaken = "";

	if (KinkyDungeonState != KDLastClickState) {
		KDLastClickState = KinkyDungeonState;
		KDClickStateChangeTime = CommonTime();
	}

	if (KDButtonHovering > 0) KDButtonHovering--;
	KDLastHoverButton = KDCurrentHoverButton;
	KDCurrentHoverButton = null;

	KDCullDominantColors();

	if (KDSaveQueue.length > 8) {
		// uh...
		KDSaveQueue = [KDSaveQueue[KDSaveQueue.length-1]];
	}

	if (KDSaveQueue.length > 0 && !KDSaveBusy) {
		KDSaveBusy = true;
		let ss = KDSaveSlot;
		KDSendMusicToast(TextGet("KDSaving"));
		let sd = JSON.stringify(KDSaveQueue.splice(0, 1)[0]);
		KinkyDungeonCompressSave(sd).then(
			(data) => {
					try {
						localStorage.setItem('KinkyDungeonSave', data);
					} catch (e: any) {
						KDSendMusicToast(e.message, 0);
						localStorage.setItem('KinkyDungeonSave', "");
						saveError = true;
					}

					if (ss != undefined) {
						KinkyDungeonDBSave(ss, data);
					}
				}
			).finally(() => {
				KDSaveBusy = false;
				if (!saveError)
					KDSendMusicToast(TextGet("KDSaved"), -4000);
				saveError = false;
			});
	}

	if (VersionMajor < 0) {
		let parseString = TextGet("KDVersionStr");
		if (parseString && parseString != "KDVersionStr") {
			let arr = parseString.split('.');


			try {
				VersionMajor = parseInt(arr[0]);
			} catch {
				VersionMajor = 0;
			}
			try {
				VersionMinor = parseInt(arr[1]);
			} catch {
				VersionMinor = 0;
			}
			try {
				if (arr[2].includes('.')) {
					arr[2] = arr[2].substring(0, arr[2].indexOf('.'));
				}
				if (arr[2].includes('-')) {
					arr[2] = arr[2].substring(0, arr[2].indexOf('-'));
				}
				VersionPatch = parseInt(arr[2]);
			} catch {
				VersionPatch = 0;
			}

            if (localStorage.getItem(`KDLastModLoaded`)) {
                // A mod caused the game to stop responding last time we loaded them, throw an error window and disable autoload
                KinkyDungeonShowModLoadFailedModal(localStorage.getItem(`KDLastModLoaded`))
                localStorage.removeItem(`KDLastModLoaded`)
            }
            else {
                if (KDToggles.AutoLoadMods) {
                    if (!KDGetMods) {
                        KDGetMods = true;
                        KDGetModsLoad(true);
                    }
                }
            }
		}
	}


	
	
	KDRunButtplug();

	KDJourneyGraphics.clear();
	KDJourneyGraphicsLower.clear();
	KDJourneyGraphicsUpper.clear();

	let scollablelistdelta = 0.001*(CommonTime() - KDLastScrollableListUpdate);
	KDLastScrollableListUpdate = CommonTime();
	KDUpdateScrollableLists(scollablelistdelta);


	if (mouseDown && !LongHoldPinged && HoldMoved && HoldStartTime > 0 && CommonTime() > HoldStartTime + LongHoldThresh) {
		LongHoldPinged = true;
		KDAddShockwave(
			MouseX,
			MouseY,
			256, "Particles/Shockwave.png",
			false
		);
	}

	if (StandalonePatched) {
		if (KDFullscreen && !KDToggles.Fullscreen) {
			KDCloseFullscreen();
			KDFullscreen = false;
		} else if (!KDFullscreen && KDToggles.Fullscreen) {
			KDOpenFullscreen();
			KDFullscreen = true;
		}
	}

	if (!KDLogoStartTime) KDLogoStartTime = CommonTime();

	if (KinkyDungeonPlayer?.Appearance) {
		for (let A = 0; A < KinkyDungeonPlayer.Appearance.length; A++) {
			if (KinkyDungeonPlayer.Appearance[A]?.Asset?.Name?.includes("Penis")) {
				KinkyDungeonPlayer.Appearance.splice(A, 1);
				A--;
			}
		}
	}
	let refresh = false;
	if (StandalonePatched && KDCurrentModels) {
		if (CommonTime() > lastGlobalRefresh + GlobalRefreshInterval) {
			
			lastGlobalRefresh = CommonTime();
			KDGlobalFilterCacheRefresh = true;
			
			if (KinkyDungeonDrawState != "Game" || KinkyDungeonState != "Game") {
				refresh = true;
			}
		}

		for (let ent of KDCurrentModels.entries()) {
			let MC = ent[1];

			// Cull containers that arent being drawn
			for (let Container of MC.Containers.entries()) {
				
				// remove from the screen
				if (!MC.ContainersDrawn.has(Container[0]) && Container[1]?.Mesh?.parent) {
					Container[1].Mesh.parent.removeChild(Container[1].Mesh);
				}
			}
		}

		
	}




	// Reset the sprites drawn cache
	kdSpritesDrawn = new Map();

	KDLastButtonsCache = KDButtonsCache;
	KDButtonsCache = {};
	KDLastBlockControlCache = KDBlockControlCache;
	KDBlockControlCache = {};
	KDHoldButtonsCache = {};
	KDUpdateVibeSounds();
	KDUpdateMusic();

	KDDoFade();
	
    if (KDHoverTypes.includes(KDCurrentHoverBox?.Hover?.type)) {
        KDHoverFunctions[KDCurrentHoverBox?.Hover?.type](KDCurrentHoverBox, KDCurrentHoverBox.Hover);
    }

	if (KDContextMenu && KDCurrentHoverButton?.contextMenu) {
		KDDrawGameContextMenu[KDCurrentHoverButton.contextMenu](true, MouseX, MouseY);
	} else
	if (KDContextMenu && KDDrawGameContextMenu[KinkyDungeonDrawState]) {
		KDDrawGameContextMenu[KinkyDungeonDrawState](true, MouseX, MouseY);
	}

	if (KDErrorText && KDErrorTextTime + KDErrorTextTime_DELAY > CommonTime()) {

		let txt = KDErrorText.split('\n');
		let w = 100;
		let size = 24;
		let ii = 0;
		let h = size * txt.length;
		for (let t of txt) {
			w = Math.max(w, RetDrawTextFitKD(
				t, MouseX, MouseY - 15 - h + size * ii++, 1000, KDBaseYellow, KDBaseBlack, size, "center", 250
			).x);
		}

		DrawBoxKD(MouseX - w/2 - 10, MouseY - 30 - h - 5, w + 20, 15 + h, KDBGColor, false, 0.7, 249)
	}

	// eslint-disable-next-line no-constant-condition
	if (true || KDToggles.Fullscreen) {
		KinkyDungeonGridWidthDisplay = 2000/KinkyDungeonGridSizeDisplay;//17;
		KinkyDungeonGridHeightDisplay = 1000/KinkyDungeonGridSizeDisplay;//9;
		canvasOffsetX = 0;
		canvasOffsetY = 0;
		KinkyDungeonCanvas.width = 2000;
		KinkyDungeonCanvas.height = 1000;
	}
	// Check to see whether the player (outside of KD) needs a refresh
	KinkyDungeonCheckPlayerRefresh();


	if ((KinkyDungeonState != "Game" || KinkyDungeonDrawState != "Game") && KinkyDungeonState != "TileEditor") {
		let BG = KDStateBG[KinkyDungeonState] ||
			(KinkyDungeonState == "Consent" || KinkyDungeonState == "Stats" || KinkyDungeonState == "Intro" || KinkyDungeonState == "Logo" || KinkyDungeonState == "Game") ? "Logo" : "BrickWall";
		if (StandalonePatched) {
			KDDraw(kdcanvas, kdpixisprites, "bg", "Backgrounds/" + BG + (StandalonePatched ? ".png" : ".jpg"), 0, 0, CanvasWidth, CanvasHeight, undefined, {
				zIndex: -115,
			});
		} else {
			DrawImage("Backgrounds/" + BG + ".jpg", 0, 0);
		}
		kdgameboard.visible = false;
		kdgamefog.visible = false;
		kdminimap.visible = false;
	} else {
		kdgameboard.visible = true;
		kdminimap.visible = KinkyDungeonState != "TileEditor";
		kdgamefog.visible = KinkyDungeonState != "TileEditor";
	}
	// Draw the characters
	if (!KDStandardRenderException[KinkyDungeonState]
		|| (KDStandardRenderException[KinkyDungeonState].length > 0
			&& !KDStandardRenderException[KinkyDungeonState][KinkyDungeonDrawState])) {
		if (KDBGColor) {
			FillRectKD(kdcanvas, kdpixisprites, "playerbg", {
				Left: 0,
				Top: 0,
				Width: KinkyDungeonDrawState == "Game" ? 500 : 2000,
				Height: 1000,
				Color: KDBGColor,
				zIndex: KinkyDungeonDrawState == "Game" ? -1 : -1000,
				alpha: StandalonePatched ? KDUIAlpha : 0.01,
			});
		}
		let Char = (KinkyDungeonState == "LoadOutfit" ? KDSpeakerNPC : null) || KinkyDungeonPlayer;
		DrawCharacter(Char, 
			250 - 250 * KDCharSize,
			0.5*PIXIHeight - 0.5 * PIXIHeight * KDCharSize + (1 - KDCharSize) * PIXIHeight*0.27, KDCharSize, 
			undefined, undefined, undefined, undefined, 
			KinkyDungeonState == "Game" ? KDGamePlayerZIndex : KDMenuPlayerZIndex, 
			KinkyDungeonPlayer == Char ? KDToggles.FlipPlayer : false,
			undefined, KDMAINPORTRAITID);
	}


	if (CommonIsMobile && mouseDown && !KDMouseInPlayableArea()) {
		KDDraw(kdcanvas, kdpixisprites, "cursor", KinkyDungeonRootDirectory + "Cursor.png", MouseX, MouseY, 72, 72, undefined, {
			zIndex: 300,
		});
	}

	if (KDRender[KinkyDungeonState]) {
		KDRender[KinkyDungeonState]();
	} else
	if (KinkyDungeonState == "Logo") {
		if (CommonTime() > KDLogoStartTime + KDLogoEndTime) {
			KinkyDungeonState = "Consent";
			KDLogoStartTime = CommonTime() + 400;
		} else {
			// Draw the strait-laced logo
			KDDraw(kdcanvas, kdpixisprites, "logo", "Logo.png", 500, 0, 1000, 1000, undefined, {
				zIndex: 0,
				alpha: 0.5 - 0.5*Math.cos(Math.PI * 2 * (CommonTime() - KDLogoStartTime) / KDLogoEndTime),
			});
		}
	} else
	if (KinkyDungeonState == "Mods") {

		DrawButtonKDEx("mods_back", (_bdata) => {
			KinkyDungeonState = "Menu";
			KDExecuteMods();
			return true;
		}, true, 975, 850, 350, 64, TextGet("KinkyDungeonLoadBack"), KDBaseWhite, "",
		undefined, undefined, undefined, undefined,
		undefined, undefined, {
			hotkey: KDHotkeyToText(KinkyDungeonKeySkip[0]),
			hotkeyPress: KinkyDungeonKeySkip[0],
		});

		(!KDExecuted)
			DrawButtonKDEx("mods_load", (_bdata) => {
				getFileInputType(CommonIsMobile ? undefined : ".zip");
				return true;
			}, true, 975, 250, 350, 64, TextGet("KinkyDungeonLoadMod"), KDBaseWhite, "");
		DrawTextKD(TextGet("KinkyDungeonLoadModWarning1"), 1175, 100, KDBaseWhite, KDTextGray2);
		DrawTextKD(TextGet("KinkyDungeonLoadModWarning2"), 1175, 150, KDBaseWhite, KDTextGray2);

		KDDrawMods();

		if (onlineModsDeleted) {
			DrawTextKD(TextGet("RestartNeeded" + (localStorage.getItem("BondageClubLanguage") || "EN")), 1740, 200, KDBaseElectricBlue, KDTextGray2, 36);
		}

	} else if (KinkyDungeonState == "Credits") {
		let credits = TextGet("KinkyDungeonCreditsList" + KinkyDungeonCreditsPos).split(/\||\\n|\n/);
		let i = 0;
		for (let c of credits) {
			DrawTextKD(c, 550, 25 + 40 * i, KDBaseWhite, KDTextGray2, undefined, "left");
			i++;
		}
		DrawButtonKDEx("creditsback", (_bdata) => {
			KinkyDungeonState = "Menu";
			return true;
		}, true, 1870, 930, 110, 64, 
		TextGet("KinkyDungeonBack"), KDBaseWhite, "");
		DrawButtonKDEx("creditsnext", (_bdata) => {
			if (KinkyDungeonCreditsPos < 1) KinkyDungeonCreditsPos += 1;
			else KinkyDungeonCreditsPos = 0;
			return true;
		}, true, 1730, 930, 110, 64, 
		TextGet("KinkyDungeonNext"), KDBaseWhite, "");

	} else if (KinkyDungeonState == "Patrons") {
		let credits = KDPatrons;//TextGet("KinkyDungeonPatronsList" + x).split(/\||\\n|\n/);
		DrawTextKD(TextGet("KinkyDungeonPatronsList"), 550, 25, KDBaseWhite, KDTextGray2, undefined, "left");
		let col = 0;
		let iter = 1;
		let height = 30;
		let maxPatron = Math.floor(975/height);
		let maxcolumn = 4;
		let colwidth = 250;
		for (let i = KinkyDungeonPatronPos * maxPatron; i < credits.length; i++) {
			let c = credits[i];
			let yy = 25 + height * iter;
			DrawTextFitKD(c, 550 + colwidth * (col), yy, colwidth - 10, KDBaseWhite, KDTextGray2, 24, "left", 40);
			iter++;
			if (iter > maxPatron) {
				iter = 1;
				col += 1;
			}
			if (col > maxcolumn) break;
		}


		DrawButtonKDEx("patronback", (_bdata) => {
			KinkyDungeonState = "Menu";
			return true;
		}, true, 1870, 930, 110, 64, 
		TextGet("KinkyDungeonBack"), KDBaseWhite, "");
		DrawButtonKDEx("patronnext", (_bdata) => {
			if (KinkyDungeonPatronPos * maxPatron < credits.length - maxPatron) KinkyDungeonPatronPos += 1;
			else KinkyDungeonPatronPos = 0;
			return true;
		}, true, 1730, 930, 110, 64, TextGet("KinkyDungeonNext"), KDBaseWhite, "");
		//DrawButtonVis(1730, 930, 110, 64, TextGet("KinkyDungeonNext"), KDBaseWhite, "");
	} else if (KinkyDungeonState == "Menu") {

		if (CommonTime() < KDLogoStartTime + KDLogoEndTime2) {
			CommonTime(); // ...
			FillRectKD(kdcanvas, kdpixisprites, "greyfade", {
				Left: 0, Top: 0, Width: 2000,
				Height: 1000,
				Color: "#383F4F", alpha: Math.max(0, 1 - (CommonTime() - KDLogoStartTime) / KDLogoEndTime2), zIndex: 200
			});
		}
		KinkyDungeonGameFlag = false;


		if (KDSavingProgress()) {
			DrawTextKD(TextGet("KDSaveBusyMenu"), 1000, 500, KDBaseWhite, KDTextGray2);
		} else {
			DrawCheckboxKDEx("soundToggle", (_bada) => {
				KDToggles.Sound = !KDToggles.Sound;
				KDSaveToggles();
				return true;
			}, 
			!KDSavingProgress(), 1700, 25, 64, 64, TextGet("KDToggleSound"), KDSoundEnabled(), false, KDBaseWhite);
			// Draw temp start screen
			if (KDLose) {
				DrawTextKD(TextGet("End"), 1000, 250, KDBaseWhite, KDTextGray2);
				//DrawTextKD(TextGet("End2"), 1000, 310, KDBaseWhite, KDTextGray2);
				DrawTextKD(TextGet("End3"), 1000, 290, KDBaseWhite, KDTextGray2);
			} else if (!KDPatched) {
				//DrawTextKD(TextGet("Intro"), 1250, 250, KDBaseWhite, KDTextGray2);
				//DrawTextKD(TextGet("Intro2"), 1250, 300, KDBaseWhite, KDTextGray2);
				//DrawTextKD(TextGet("Intro3"), 1250, 350, KDBaseWhite, KDTextGray2);
				DrawTextKD(TextGet("Intro4BC"), 1000, 960, KDBaseWhite, KDTextGray2);
			}

			//let str = TextGet("KinkyDungeon") + " v" + TextGet("KDVersionStr");
			//DrawTextKD(str.substring(0, Math.min(str.length, Math.round((CommonTime()-KDStartTime)/100))), 1000, 80, KDBaseWhite, KDTextGray2, 84);

			KDDraw(kdcanvas, kdpixisprites, "logomm", KinkyDungeonRootDirectory + "SimpleLogo.png", 1000 - 350, 0, 350 * 2, 150 * 2);
			DrawTextKD(KDPatched ? (TextGet("KDVersion") + " " + TextGet("KDVersionStr")) : TextGet("KDLogo2"), 1000, 300, "#fff6bc", KDTextGray2, 24);
			//DrawTextKD(TextGet("KinkyDungeon") + " v" + TextGet("KDVersionStr"), 1000, 200, KDBaseWhite, KDTextGray2);

			if (ArcadeDeviousChallenge && KinkyDungeonDeviousDungeonAvailable() && !KDPatched)
				DrawTextKD(TextGet("DeviousChallenge"), 1000, 925, "#fff6bc", KDTextGray2);


			DrawButtonKDEx("GameContinue", () => {
				let origSaveSlot = KDSaveSlot;
				if (!localStorage.getItem('KinkyDungeonSave')) {
					// Set the save slot - if the player last loaded a save from slot 2, this will continue saving to slot 2.
					KDSaveSlot = (localStorage.getItem('KDLastSaveSlot') !== null) ? parseInt(localStorage.getItem('KDLastSaveSlot')) : 0;

				}

				KDExecuteModsAndStart();
				// Set the save slot - if the player last loaded a save from slot 2, this will continue saving to slot 2.
				KDSaveSlot = (localStorage.getItem('KDLastSaveSlot') !== null) ? parseInt(localStorage.getItem('KDLastSaveSlot')) : 0;

				return true;
			}, localStorage.getItem('KinkyDungeonSave') != ''
				|| !!(localStorage.getItem('KDLastSaveSlot') !== null && loadedsaveslots[parseInt(localStorage.getItem('KDLastSaveSlot'))-1]),
				1000-350/2, 360, 350, 64, TextGet("GameContinue"),
				(localStorage.getItem('KinkyDungeonSave')
			|| (localStorage.getItem('KDLastSaveSlot') !== null && loadedsaveslots[parseInt(localStorage.getItem('KDLastSaveSlot')) - 1])) ? KDBaseWhite : "pink", "");
			DrawButtonKDEx("GameStart", () => {
				KinkyDungeonState = "Name";
				KDRestorePlayerPronoun();
				KDSaveSlot = (localStorage.getItem('KDLastSaveSlot') !== null) ? parseInt(localStorage.getItem('KDLastSaveSlot')) : 4;
				let emptySlot = undefined;
				KDSaveSlotScanPending = saveSlotsPerPage*maxSaveSlotPages;
				KDSaveSlotScanStart = CommonTime();
				for (var i = 1; i <= (saveSlotsPerPage*maxSaveSlotPages); i++) {
					let num = (i);
					KinkyDungeonDBLoad(num).finally(() => {
						KDSaveSlotScanPending--;
					}).then((code) => {
						loadedsaveslots[num - 1] = code;
						let decoded = KinkyDungeonDecompressSave(code, undefined, false);
						if (!decoded) return;
						let parse = JSON.parse(decoded);
						if (decoded && parse?.KDGameData?.PlayerName)
							loadedsaveNames[num - 1] =
								JSON.parse(decoded)?.KDGameData?.PlayerName;
								
						if (decoded && parse?.KDGameData?.HighestLevelCurrent)
							loadedsaveFloors[num - 1] =
								parse.KDGameData.HighestLevelCurrent;
								
						if (decoded && parse?.KDGameData?.Class)
							loadedsaveClasses[num - 1] =
								parse.KDGameData.Class;
						if (decoded && (parse?.npp ||  parse?.stats?.npp))
							loadedsaveNG[num - 1] =
								(parse?.npp ||  parse?.stats?.npp);
						if (!emptySlot && !code) {
							emptySlot = num;
							KDSaveSlot = emptySlot;
						}
					});
				}
				return true;
			}, true, 1000-350/2, 440, 350, 64, TextGet("GameStart"), KDBaseWhite, "");
			DrawButtonKDEx("LoadGame", () => {
				/*KinkyDungeonState = "Load";*/
				KinkyDungeonState = "LoadSlots";

				KDConfirmDeleteSave = false; KinkyDungeonReplaceColorConfirm = -999; 
				KDPreviewModel = Object.assign({}, KinkyDungeonPlayer);
				KDPreviewModel.ID = KinkyDungeonPlayer.ID + 1; // Ensure a unique id.
				KinkyDungeonDBLoad(0).then((code) => {
					KDSlot0 = code;
				});
				for (var i = 1; i <= (saveSlotsPerPage*maxSaveSlotPages); i++) {
					let num = (i);
					KinkyDungeonDBLoad(num).then((code) => {
						loadedsaveslots[num - 1] = code;

						let decoded = KinkyDungeonDecompressSave(code, undefined, false);
						let parse = JSON.parse(decoded);
						if (decoded && JSON.parse(decoded)?.KDGameData?.PlayerName)
							loadedsaveNames[num - 1] =
								JSON.parse(decoded)?.KDGameData?.PlayerName;

						if (decoded && parse?.KDGameData?.HighestLevelCurrent)
							loadedsaveFloors[num - 1] =
								parse.KDGameData.HighestLevelCurrent;
								
						if (decoded && parse?.KDGameData?.Class)
							loadedsaveClasses[num - 1] =
								parse.KDGameData.Class;
						if (decoded && (parse?.npp ||  parse?.stats?.npp))
							loadedsaveNG[num - 1] =
								(parse?.npp ||  parse?.stats?.npp);
					});
				}

				loadedSaveforPreview = null;
				KDExecuteMods();
				ElementCreateTextArea("saveInputField");
				return true;
			}, true, 1000-350/2, 520, 350, 64, TextGet("LoadGame"), KDBaseWhite, "");
			/*DrawButtonKDEx("GameConfigKeys", () => {
				KinkyDungeonState = "Keybindings";

				if (!KinkyDungeonKeybindings)
					KDSetDefaultKeybindings();
				else {
					KinkyDungeonKeybindingsTemp = {};
					Object.assign(KinkyDungeonKeybindingsTemp, KinkyDungeonKeybindings);
				}
				return true;
			}, true, 1000-350/2, 600, 350, 64, TextGet("GameConfigKeys"), KDBaseWhite, "");*/

			if (KinkyDungeonKeybindingsTemp?.Spell1 && KinkyDungeonKeybindingsTemp.Spell1.length > 1 && (KinkyDungeonKeybindingsTemp.Spell1.includes("Digit") || KinkyDungeonKeybindingsTemp.Spell1.includes("Key")))
				DrawTextFitKD(TextGet("KDKeysUpdate" + (KDEasterEgg ? "EasterEgg" : "")), 1000-350/2, 600 + 32, 500, KDBaseWhite, undefined, 18, "right");
			else if (Object.keys(KDDefaultKB).some((key) => {return KinkyDungeonKeybindingsTemp && !KinkyDungeonKeybindingsTemp[key];})) {
				DrawTextFitKD(TextGet("KDKeysNoBound" + (KDEasterEgg ? "EasterEgg" : "")), 1000-350/2, 600 + 32, 500, KDBaseWhite, undefined, 18, "right");
			}
			DrawButtonKDEx("GameToggles", () => {
				KinkyDungeonState = "Toggles";
				KDOptionFilter = "";
				return true;
			}, true, 1000-350/2, 600, 350, 64, TextGet("GameToggles"), KDBaseWhite, "");
			

			let ii = 680;
			if (KDExitButton) {
				DrawButtonKDEx("KDExitButton", () => {
					let API = KDGetAPI();
					if (API?.close) API.close();
					return true;
				}, true, 1000-350/2, ii, 350, 64, TextGet("KDExit"), KDBaseWhite, "");
				ii += 80;
			}
			if (TestMode) {
				DrawButtonKDEx("TileEditor", () => {
					KDInitTileEditor();
					KinkyDungeonState = "TileEditor";
					KinkyDungeonUpdateLightGrid = true;
					return true;
				}, true, 1000-350/2, ii, 350, 64, 
				TextGet("KDTileEditorOpen"), KDBaseWhite, "");
				ii += 80;
			}

			if (!KinkyDungeonStatsChoice.get("NoHypno")) {

				let bw = 350;
				let bx = 1000-350/2;
				let by = ii;
				let bh = 64;

				DrawButtonKDEx("antiHypnoButton", () => {
					KDFadeOut = "AntiHypnosis";
					KDFadeOutSpeed = 1/1000;
					KDFadeColor = "#000000";
					KDCurrentFadeAlpha = 0;
					return true;
				}, true, 
				bx, by, bw, bh,
				TextGet("KDOptionsUndoHypno"), KDBaseWhite, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined,
				KDButtonTooltip(TextGet("KDOptionsUndoHypnoDesc"),
				600, "center"))
				//DrawBoxKD(CombarXX, YY, 350, CombarHeight, KDBaseWhite, false, 
				//	0.1 + 0.05 * Math.sin(CommonTime()/800), 100);

				if (KDToggles.HypnoSpiral) {

					let mask = FillRectKD(kdcanvas, kdpixisprites, 
					"antiHypnoButton_mask", {
						Left: bx,
						Top: by,
						Width: bw - 1,
						Height: bh - 1,
						Color: KDBaseWhite,
						zIndex: 100 + 0.01,
						alpha: 1.0
					});

					let angle = kdpixisprites.get("antiHypnoButton_spiral")?.rotation || 0;
					let exists = !!kdpixisprites.get("antiHypnoButton_spiral");
					let ang = (angle - KDDrawDelta * KDHypnoSpin * (1 + 1 * KDHypnoSpinMult)) % (Math.PI * 2);

					let spiral = KDDraw(kdcanvas, kdpixisprites, 
						"antiHypnoButton_spiral",
						KinkyDungeonRootDirectory + "HypnoSpiral.png", 
						bx + bw/2, 
						by + bh/2, 
						undefined, undefined,
						ang, {
							zIndex: 100 + 0.01,
							mask: mask,
							alpha: (0.1 + 0.9 * 1) * 0.5 * 0.4 * (0.7 + 0.3 * Math.sin((CommonTime() / 3000) % (Math.PI * 2)))
						}
					)
					if (!spiral) return;
					if (!exists) {
						spiral.anchor.set(0.5);

					}
					spiral.scale.set(1.1* bw/512);
					spiral.rotation = ang;
				}

				

				ii += 80;
			}

			KDDrawWardrobeButton();


			DrawButtonKDEx("menucredits", (_bdata) => {
				KinkyDungeonState = "Credits";
				return true;
			}, !KDSavingProgress(), 1850, 942, 135, 50, TextGet("KinkyDungeonCredits"), KDBaseWhite, "");
			DrawButtonKDEx("menupatrons", (_bdata) => {
				KinkyDungeonState = "Patrons";
				return true;
			}, !KDSavingProgress(), 1700, 942, 135, 50, TextGet("KinkyDungeonPatrons"), KDBaseWhite, "");
			
			
			DrawTextKD(TextGet("Language") + " ->", 1675, 898, KDBaseWhite, KDTextGray2, undefined, "right");
			DrawButtonKDEx("menulanguage", (_bdata) => {
				let currentLang = localStorage.getItem("BondageClubLanguage") ?? "";
				let langIndex = Math.max(0, KDLanguages.indexOf(currentLang));
				let newIndex = (langIndex + 1) % KDLanguages.length;
				localStorage.setItem("BondageClubLanguage", KDLanguages[newIndex]);
				localStorage.setItem("LanguageChange", "1");
				KDRestart = true;
				return true;
			}, !KDSavingProgress(), 1700, 874, 280, 50, localStorage.getItem("BondageClubLanguage") || "EN", KDBaseWhite, "");




			if (KDPatched) {

				DrawButtonKDEx("mods_button", (_bdata) => {
					KinkyDungeonState = "Mods";
					return true;
				}, true, 1700, 814, 280, 50,
				!KDExecuted ?
					 TextGet("KDMods") :
					((KDModFileCount === 1) ?
						`${KDModFileCount} ${TextGet("KDModsLoaded").replace("s","")}` :
						`${KDModFileCount} ${TextGet("KDModsLoaded")}`),
					`#ffffff`, "");

				if (Object.keys(KDModConfigs).length > 0) {
					DrawButtonKDEx("modconfigs_button", (_bdata) => {
						KinkyDungeonState = "ModConfig";
						return true;
					}, true, 1700, 755, 280, 50, TextGet("KDModConfigsButton"), KDBaseWhite, "");
				}
			}
		}

		KDRunnewConsentCheck();

		if (KDRestart)
			DrawTextKD(TextGet("RestartNeeded" + (localStorage.getItem("BondageClubLanguage") || "EN")), 1840, 600, KDBaseWhite, KDTextGray2);
	} else if (KinkyDungeonState == "Consent") {
		/*if (CommonTime() < KDLogoStartTime + KDLogoEndTime2) {
			CommonTime(); // ...
			FillRectKD(kdcanvas, kdpixisprites, "greyfade", {
				Left: 0, Top: 0, Width: 2000,
				Height: 1000,
				Color: "#383F4F", alpha: Math.max(0, 1 - (CommonTime() - KDLogoStartTime) / KDLogoEndTime2), zIndex: 200
			});
		}*/
		//let str = TextGet("KinkyDungeon") + " v" + TextGet("KDVersionStr");
		//DrawTextKD(str.substring(0, Math.min(str.length, Math.round((CommonTime()-KDStartTime)/100))), 1000, 80, KDBaseWhite, KDTextGray2, 84);
		//DrawTextKD(TextGet("KDLogo2"), 1000, 180, KDBaseWhite, KDTextGray2);

		if (!KDLoadingFinished) {
			DrawTextKD(CurrentLoading, 1000, 900, KDBaseWhite, KDTextGray2);
			DrawTextKD(TextGet("KDLoading") + Math.round(100 * KDLoadingDone / KDLoadingMax) + "%", 1000, 950, KDBaseWhite, KDTextGray2);
		} else {
			KDOptOut = true;
			if (!LaunchedMenu) {
				LaunchedMenu = true;
				let cb = () => {
					//let Char = KinkyDungeonPlayer;
					//DrawCharacter(Char, 0, 0, 0.01, undefined, undefined, undefined, undefined, undefined, KinkyDungeonPlayer == Char ? KDToggles.FlipPlayer : false);

					KDFirstRunMainmenu();
				};
				setTimeout(cb, 100);
			}
			

			CharacterReleaseTotal(KinkyDungeonPlayer);
			KinkyDungeonDressSet();
			CharacterNaked(KinkyDungeonPlayer);
			KinkyDungeonInitializeDresses();
			KDRefreshCharacter.set(KinkyDungeonPlayer, true);
			KinkyDungeonDressPlayer();
			KDInitProtectedGroups(KinkyDungeonPlayer);
			CharacterRefresh(KinkyDungeonPlayer);
			// Draw the PC for one
			KDLogoStartTime = CommonTime() + 400;

		}
		if (KDLoadingDone >= KDLoadingMax) {

			/*for (let c of PIXI.Cache._cache.keys()) {
				KDTex(c);
			}*/
			if (!KDLoadingFinishedSet) {
				KDLoadingFinishedSet = true;
				setTimeout(() => {
					if (KDLoadingDone >= KDLoadingMax)
						KDLoadingFinished = true;
					else KDLoadingFinishedSet = false;
				}, 1000);
			}
		}

	} else if (KinkyDungeonState == "Intro") {
		if (KDIntroStage < 0) KDIntroStage = 0;// Placeholder
		let currentProgress = KDIntroStage < KDIntroProgress.length ? KDIntroProgress[KDIntroStage] : 1.5;
		if (currentProgress < 3) {
			if (KDIntroStage < KDIntroProgress.length)
				KDIntroProgress[KDIntroStage] += KDDrawDelta*0.001;
		}
		else KDIntroStage += 1;

		for (let i = 0; i < KDIntroProgress.length; i++) {
			let progress = KDIntroProgress[i];
			if (progress > 0) {
				let textSplit = TextGet("KDIntroScene" + (i + 1)).split(/\||\\n|\n/);
				let ii = 0;
				for (let s of textSplit) {
					DrawTextKD(s, 1000, 150 + 200 * i + 33*ii, KDBaseWhite, KDTextGray2, 24, undefined, undefined, Math.max(0.01, Math.min(progress - ii * 0.33, 0.999)));
					ii += 1;
				}
			}
		}



	} else if (KinkyDungeonState == "TileEditor") {
		KDDrawTileEditor();
	} else if (KinkyDungeonState == "Load") {
		DrawButtonVis(875, 750, 350, 64, TextGet("KinkyDungeonLoadConfirm"), KDBaseWhite, "");

		DrawButtonKDEx(
			"KinkyDungeonLoadBack", () => {
				KinkyDungeonState = "Menu";
				KDRestoreOutfit(KinkyDungeonPlayer);
				ElementRemove("saveInputField");
				return true;
			}, true, 1275, 750, 350, 64,
			TextGet("KinkyDungeonLoadBack"),
			KDBaseWhite, "", undefined, undefined, undefined, undefined,
			undefined, undefined, {
				hotkey: KDHotkeyToText(KinkyDungeonKeySkip[0]),
				hotkeyPress: KinkyDungeonKeySkip[0],
			}
		);

		let newValue = ElementValue("saveInputField");
		if (newValue != KDOldSaveCodeValue) {

			KDOldSaveCodeValue = newValue;
			let itt = localStorage.getItem("kinkydungeonappearance" + KDCurrentOutfit);
			let orig = itt ?
				JSON.parse(LZString.decompressFromBase64(itt)).appearance
				|| itt : "";
			if (orig != ElementValue("saveInputField")) KDOutfitOriginalStore[KDCurrentOutfit] = orig;
			let decompressed = KinkyDungeonDecompressSave(ElementValue("saveInputField"), undefined, false);
			if (decompressed) {
				let origAppearance = KinkyDungeonPlayer.Appearance;
				try {
					let decodeSave = JSON.parse(decompressed);
					if (decodeSave?.saveStat?.appearance) {
						if (decodeSave.saveStat.poses) {
							KDCurrentModels.get(KinkyDungeonPlayer).Poses = decodeSave.saveStat.poses;
						}
						let appearanceFromSave = JSON.stringify(decodeSave.saveStat.appearance);
						CharacterAppearanceRestore(KinkyDungeonPlayer, appearanceFromSave, false, false);
						KinkyDungeonPlayer.Palette = decodeSave.saveStat.Palette;
						KinkyDungeonPlayer.metadata = decodeSave.saveStat.metadata;
						CharacterRefresh(KinkyDungeonPlayer);
						UpdateModels(KinkyDungeonPlayer);
						//KDInitProtectedGroups(KinkyDungeonPlayer);
						//KinkyDungeonDressPlayer(KinkyDungeonPlayer, false);

						if (KinkyDungeonPlayer.Appearance.length == 0)
							throw new DOMException();
					}

				} catch (e) {
					console.log("Invalid outfit loaded from save");
					KinkyDungeonPlayer.Appearance = origAppearance;
					/** breaks the link */
					KDRefreshSelectedModel(KinkyDungeonPlayer);
				}
			}
		}

		DrawButtonKDEx(
			"loadFromFile", () => {
				getFileInput(KDLoadSave);
				return true;
			}, true, 875, 650, 750, 64, TextGet("KinkyDungeonLoadFromFile") + ": " + KDSaveName, KDBaseWhite, ""
		);
		ElementPosition("saveInputField", 1250, 450, 1000, 230);
	} else if (KinkyDungeonState == "LoadOutfit") {
		DrawButtonVis(1275, 750, 350, 64, TextGet("KDWardrobeBackTo" + (StandalonePatched ? "Wardrobe" : "Menu")), KDBaseWhite, "");

		let Char = KDSpeakerNPC || KinkyDungeonPlayer;
		if (Char == KinkyDungeonPlayer)
			DrawButtonVis(875, 750, 350, 64, TextGet("LoadOutfit"), KDBaseWhite, "");
		if (StandalonePatched) {

			DrawButtonKDEx(
				"loadFromFile", () => {
					getFileInput(KDLoadOutfit);
					return true;
				}, true, 875, 650, 750, 64, TextGet("KinkyDungeonLoadFromFile") + ": " + KDSaveName, KDBaseWhite, ""
			);

			DrawButtonKDEx("loadclothes", (_b) => {
				KDSaveCodeOutfit(Char, true);
				KinkyDungeonState = "Wardrobe";
				KDClearPaletteFilters()
				KDCanRevertFlag = false;
				//KDWardrobeCallback = null;
				//KDWardrobeRevertCallback = null;

				ElementRemove("saveInputField");
				return true;}, true, 875, 820, 350, 64, TextGet("LoadOutfitClothes"), KDBaseWhite, "");



		}

		let newValue = ElementValue("saveInputField");
		if (newValue != KDOldValue) {

			let itt = localStorage.getItem("kinkydungeonappearance" + KDCurrentOutfit);
			let orig = itt ?
				JSON.parse(LZString.decompressFromBase64(itt)).appearance
				|| itt : "";
			if (orig != ElementValue("saveInputField")) KDOutfitOriginalStore[KDCurrentOutfit] = orig;
			let decompressed = KinkyDungeonDecompressSave(ElementValue("saveInputField"), undefined, false);
			if (decompressed) {
				try {
					CharacterAppearanceRestore(Char, decompressed, true, false);
					CharacterRefresh(Char);
					KDOldValue = newValue;
					KDInitProtectedGroups(Char);
					KinkyDungeonDressPlayer(Char, true);

					if (Char.Appearance.length == 0)
						throw new DOMException();
				} catch (e) {
					console.log("Invalid code.");
				}
			}
		}

		ElementPosition("saveInputField", 1250, 350, 1000, 230);


		KDTextField("savename", 1275, 550, 350, 64, undefined, KDOutfitInfo[KDCurrentOutfit] || "", "100");

		if (ElementValue("saveInputField"))
			DrawButtonKDEx(
				"saveToFile", () => {
					downloadFile(
						(ElementValue("savename") || KDOutfitInfo[KDCurrentOutfit] || "Outfit") + KDOUTFITEXTENSION,
						ElementValue("saveInputField"));
					return true;
				}, true, 875, 550, 350, 64, TextGet("KinkyDungeonSaveToFile"), KDBaseWhite, ""
			);

	} else if (KinkyDungeonState == "CConsent") {
		KDDrawGameSetupTabs();

		KDDrawConsent(500);
	}
	
	else if (KinkyDungeonState == "Challenge") {
		//DrawTextKD(TextGet("KinkyDungeonChallenge"), 1250, 80, KDBaseWhite, KDTextGray1, 48);
		KDDrawGameSetupTabs();

		let II = 0;
		let spacing = 75;

		DrawTextFitKD(TextGet("KDHardMode"), 875 - 50, 190 + II*spacing + 22, 300, KDBaseWhite, KDTextGray1, undefined, "right");

		DrawButtonKDEx("KinkyDungeonHardMode0", (_bdata) => {
			KinkyDungeonExtremeMode = false;
			KinkyDungeonHardMode = false;
			localStorage.setItem("KinkyDungeonHardMode", KinkyDungeonHardMode ? "True" : "False");
			localStorage.setItem("KinkyDungeonExtremeMode", KinkyDungeonExtremeMode ? "True" : "False");
			return true;
		}, true, 875, 190 + II*spacing, 360, 50, TextGet("KinkyDungeonHardMode0"), !KinkyDungeonHardMode ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
		if (MouseInKD("KinkyDungeonHardMode")) {
			DrawTextFitKD(TextGet("KinkyDungeonHardModeDesc0"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}

		DrawButtonKDEx("KinkyDungeonHardMode1", (_bdata) => {
			if (KinkyDungeonHardMode) {
				KinkyDungeonExtremeMode = true;
			}
			KinkyDungeonHardMode = true;
			localStorage.setItem("KinkyDungeonHardMode", KinkyDungeonHardMode ? "True" : "False");
			localStorage.setItem("KinkyDungeonExtremeMode", KinkyDungeonExtremeMode ? "True" : "False");
			return true;
		}, true, 1265, 190 + II*spacing, 360, 50, TextGet(KinkyDungeonExtremeMode ? "KinkyDungeonExtremeMode" : "KinkyDungeonHardMode1"), KinkyDungeonHardMode ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
		if (MouseInKD("KinkyDungeonHardMode1")) {
			DrawTextFitKD(TextGet(KinkyDungeonExtremeMode ? "KinkyDungeonExtremeModeDesc" : "KinkyDungeonHardModeDesc1"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}
		II++;


		DrawTextFitKD(TextGet("KDEasyMode"), 875 - 50, 190 + II*spacing + 22, 300, KDBaseWhite, KDTextGray1, undefined, "right");


		DrawButtonKDEx("KinkyDungeonEasyMode0", (_bdata) => {
			KinkyDungeonEasyMode = 0;
			localStorage.setItem("KinkyDungeonEasyMode", KinkyDungeonEasyMode + "");
			return true;
		}, true, 875, 190 + II*spacing, 225, 50, TextGet("KinkyDungeonEasyMode0"), KinkyDungeonEasyMode == 0 ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
		if (MouseInKD("KinkyDungeonEasyMode0")) {
			DrawTextFitKD(TextGet("KinkyDungeonEasyModeDesc0"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}

		DrawButtonKDEx("KinkyDungeonEasyMode1", (_bdata) => {
			KinkyDungeonEasyMode = 1;
			localStorage.setItem("KinkyDungeonEasyMode", KinkyDungeonEasyMode + "");
			return true;
		}, true, 1137, 190 + II*spacing, 226, 50, TextGet("KinkyDungeonEasyMode1"), KinkyDungeonEasyMode == 1 ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
		if (MouseInKD("KinkyDungeonEasyMode1")) {
			DrawTextFitKD(TextGet("KinkyDungeonEasyModeDesc1"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}

		DrawButtonKDEx("KinkyDungeonEasyMode2", (_bdata) => {
			KinkyDungeonEasyMode = 2;
			localStorage.setItem("KinkyDungeonEasyMode", KinkyDungeonEasyMode + "");
			return true;
		}, true, 1400, 190 + II*spacing, 225, 50, TextGet("KinkyDungeonEasyMode2"), KinkyDungeonEasyMode == 2 ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
		if (MouseInKD("KinkyDungeonEasyMode2")) {
			DrawTextFitKD(TextGet("KinkyDungeonEasyModeDesc2"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}
		II++;



		DrawTextFitKD(TextGet("KDSaveMode"), 875 - 50, 190 + II*spacing + 22, 300, KDBaseWhite, KDTextGray1, undefined, "right");


		DrawButtonKDEx("KinkyDungeonSaveMode0", (_bdata) => {
			KinkyDungeonSaveMode = false;
			localStorage.setItem("KinkyDungeonSaveMode", KinkyDungeonSaveMode ? "True" : "False");
			return true;
		}, true, 875, 190 + II*spacing, 360, 50, TextGet("KinkyDungeonSaveMode0"), !KinkyDungeonSaveMode ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
		if (MouseInKD("KinkyDungeonSaveMode0")) {
			DrawTextFitKD(TextGet("KinkyDungeonSaveModeDesc0"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}

		DrawButtonKDEx("KinkyDungeonSaveMode1", (_bdata) => {
			KinkyDungeonSaveMode = true;
			localStorage.setItem("KinkyDungeonSaveMode", KinkyDungeonSaveMode ? "True" : "False");
			return true;
		}, true, 1265, 190 + II*spacing, 360, 50, TextGet("KinkyDungeonSaveMode1"), KinkyDungeonSaveMode ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
		if (MouseInKD("KinkyDungeonSaveMode1")) {
			DrawTextFitKD(TextGet("KinkyDungeonSaveModeDesc1"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}

		II++;

		DrawTextFitKD(TextGet("KDPerksMode"), 875 - 50, 190 + II*spacing + 22, 300, KDBaseWhite, KDTextGray1, undefined, "right");

		DrawButtonKDEx("KinkyDungeonPerksMode0", (_bdata) => {
			KinkyDungeonPerksMode = 0;
			localStorage.setItem("KinkyDungeonPerksMode", KinkyDungeonPerksMode + "");
			return true;
		}, true, 875, 190 + II*spacing, 175, 50, TextGet("KinkyDungeonPerksMode0"), KinkyDungeonPerksMode == 0 ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
		if (MouseInKD("KinkyDungeonPerksMode0")) {
			DrawTextFitKD(TextGet("KinkyDungeonPerksModeDesc0"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}

		DrawButtonKDEx("KinkyDungeonPerksMode1", (_bdata) => {
			KinkyDungeonPerksMode = 1;
			localStorage.setItem("KinkyDungeonPerksMode", KinkyDungeonPerksMode + "");
			return true;
		}, true, 1070, 190 + II*spacing, 170, 50, TextGet("KinkyDungeonPerksMode1"), KinkyDungeonPerksMode == 1 ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
		if (MouseInKD("KinkyDungeonPerksMode1")) {
			DrawTextFitKD(TextGet("KinkyDungeonPerksModeDesc1"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}

		DrawButtonKDEx("KinkyDungeonPerksMode2", (_bdata) => {
			KinkyDungeonPerksMode = 2;
			localStorage.setItem("KinkyDungeonPerksMode", KinkyDungeonPerksMode + "");
			return true;
		}, true, 1265, 190 + II*spacing, 170, 50, TextGet("KinkyDungeonPerksMode2"), KinkyDungeonPerksMode == 2 ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
		if (MouseInKD("KinkyDungeonPerksMode2")) {
			DrawTextFitKD(TextGet("KinkyDungeonPerksModeDesc2"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}
		DrawButtonKDEx("KinkyDungeonPerksMode3", (_bdata) => {
			KinkyDungeonPerksMode = 3;
			localStorage.setItem("KinkyDungeonPerksMode", KinkyDungeonPerksMode + "");
			return true;
		}, true, 1455, 190 + II*spacing, 170, 50, TextGet("KinkyDungeonPerksMode3"), KinkyDungeonPerksMode == 3 ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
		if (MouseInKD("KinkyDungeonPerksMode3")) {
			DrawTextFitKD(TextGet("KinkyDungeonPerksModeDesc3"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}



		II++;

		DrawTextFitKD(TextGet("KDPerkProgressionMode"), 875 - 50, 190 + II*spacing + 22, 300, KDBaseWhite, KDTextGray1, undefined, "right");

		DrawButtonKDEx("KinkyDungeonPerkProgressionMode0", (_bdata) => {
			KinkyDungeonPerkProgressionMode = 0;
			localStorage.setItem("KinkyDungeonPerkProgressionMode", KinkyDungeonPerkProgressionMode + "");
			return true;
		}, true, 875, 190 + II*spacing, 175, 50, TextGet("KinkyDungeonPerkProgressionMode0"), KinkyDungeonPerkProgressionMode == 0 ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
		if (MouseInKD("KinkyDungeonPerkProgressionMode0")) {
			DrawTextFitKD(TextGet("KinkyDungeonPerkProgressionModeDesc0"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}

		DrawButtonKDEx("KinkyDungeonPerkProgressionMode1", (_bdata) => {
			KinkyDungeonPerkProgressionMode = 1;
			localStorage.setItem("KinkyDungeonPerkProgressionMode", KinkyDungeonPerkProgressionMode + "");
			return true;
		}, true, 1070, 190 + II*spacing, 170, 50, TextGet("KinkyDungeonPerkProgressionMode1"), KinkyDungeonPerkProgressionMode == 1 ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
		if (MouseInKD("KinkyDungeonPerkProgressionMode1")) {
			DrawTextFitKD(TextGet("KinkyDungeonPerkProgressionModeDesc1"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}

		DrawButtonKDEx("KinkyDungeonPerkProgressionMode2", (_bdata) => {
			KinkyDungeonPerkProgressionMode = 2;
			localStorage.setItem("KinkyDungeonPerkProgressionMode", KinkyDungeonPerkProgressionMode + "");
			return true;
		}, true, 1265, 190 + II*spacing, 170, 50, TextGet("KinkyDungeonPerkProgressionMode2"), KinkyDungeonPerkProgressionMode == 2 ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
		if (MouseInKD("KinkyDungeonPerkProgressionMode2")) {
			DrawTextFitKD(TextGet("KinkyDungeonPerkProgressionModeDesc2"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}
		DrawButtonKDEx("KinkyDungeonPerkProgressionMode3", (_bdata) => {
			KinkyDungeonPerkProgressionMode = 3;
			localStorage.setItem("KinkyDungeonPerkProgressionMode", KinkyDungeonPerkProgressionMode + "");
			return true;
		}, true, 1455, 190 + II*spacing, 170, 50, TextGet("KinkyDungeonPerkProgressionMode3"), KinkyDungeonPerkProgressionMode == 3 ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
		if (MouseInKD("KinkyDungeonPerkProgressionMode3")) {
			DrawTextFitKD(TextGet("KinkyDungeonPerkProgressionModeDesc3"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}


		II++;

		if (KinkyDungeonPerkProgressionMode > 0) {
			DrawTextFitKD(TextGet("KDPerkBondageMode"), 875 - 50, 190 + II*spacing + 22, 300, KDBaseWhite, KDTextGray1, undefined, "right");

			if (DrawButtonKDEx("KinkyDungeonPerkBondageMode0", (_bdata) => {
				KinkyDungeonPerkBondageMode = 0;
				localStorage.setItem("KinkyDungeonPerkBondageMode", KinkyDungeonPerkBondageMode + "");
				return true;
			}, true, 875, 190 + II*spacing, 170, 50, 
			TextGet("KinkyDungeonPerkBondageMode0"), 
			KinkyDungeonPerkBondageMode == 0 ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor)) {
				DrawTextFitKD(TextGet("KinkyDungeonPerkBondageModeDesc0"), 
				1250, 120, 1000, KDBaseWhite, KDTextGray0);
			}

			if (DrawButtonKDEx("KinkyDungeonPerkBondageMode1", (_bdata) => {
				KinkyDungeonPerkBondageMode = 1;
				localStorage.setItem("KinkyDungeonPerkBondageMode", KinkyDungeonPerkBondageMode + "");
				return true;
			}, true, 1070, 190 + II*spacing, 170, 50, 
			TextGet("KinkyDungeonPerkBondageMode1"), 
			KinkyDungeonPerkBondageMode == 1 ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor)) {
				DrawTextFitKD(TextGet("KinkyDungeonPerkBondageModeDesc1"), 
				1250, 120, 1000, KDBaseWhite, KDTextGray0);
			}

			if (DrawButtonKDEx("KinkyDungeonPerkBondageMode2", (_bdata) => {
				KinkyDungeonPerkBondageMode = 2;
				localStorage.setItem("KinkyDungeonPerkBondageMode", KinkyDungeonPerkBondageMode + "");
				return true;
			}, true, 1265, 190 + II*spacing, 170, 50, 
			TextGet("KinkyDungeonPerkBondageMode2"), 
			KinkyDungeonPerkBondageMode == 2 ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor)) {
				DrawTextFitKD(TextGet("KinkyDungeonPerkBondageModeDesc2"), 
				1250, 120, 1000, KDBaseWhite, KDTextGray0);
			}
			
			if (DrawButtonKDEx("KinkyDungeonPerkBondageMode3", (_bdata) => {
				KinkyDungeonPerkBondageMode = 3;
				localStorage.setItem("KinkyDungeonPerkBondageMode", KinkyDungeonPerkBondageMode + "");
				return true;
			}, true, 1455, 190 + II*spacing, 170, 50, 
			TextGet("KinkyDungeonPerkBondageMode3"), 
			KinkyDungeonPerkBondageMode == 3 ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor)) {
				DrawTextFitKD(TextGet("KinkyDungeonPerkBondageModeDesc3"), 
				1250, 120, 1000, KDBaseWhite, KDTextGray0);
			}
		}


		II++;

		if (KinkyDungeonPerkBondageMode > 0 && KinkyDungeonPerkProgressionMode > 0) {
			DrawTextFitKD(TextGet("KDPerkBondageVisMode"), 875 - 50, 190 + II*spacing + 22, 300, KDBaseWhite, KDTextGray1, undefined, "right");

			DrawButtonKDEx("KinkyDungeonPerkBondageVisMode0", (_bdata) => {
				KinkyDungeonPerkBondageVisMode = 0;
				localStorage.setItem("KinkyDungeonPerkBondageVisMode", KinkyDungeonPerkBondageVisMode + "");
				return true;
			}, true, 1400, 190 + II*spacing, 226, 50, TextGet("KinkyDungeonPerkBondageVisMode0"), KinkyDungeonPerkBondageVisMode == 0 ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
			if (MouseInKD("KinkyDungeonPerkBondageVisMode0")) {
				DrawTextFitKD(TextGet("KinkyDungeonPerkBondageVisModeDesc0"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
			}

			DrawButtonKDEx("KinkyDungeonPerkBondageVisMode1", (_bdata) => {
				KinkyDungeonPerkBondageVisMode = 1;
				localStorage.setItem("KinkyDungeonPerkBondageVisMode", KinkyDungeonPerkBondageVisMode + "");
				return true;
			}, true, 1137, 190 + II*spacing, 226, 50, TextGet("KinkyDungeonPerkBondageVisMode1"), KinkyDungeonPerkBondageVisMode == 1 ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
			if (MouseInKD("KinkyDungeonPerkBondageVisMode1")) {
				DrawTextFitKD(TextGet("KinkyDungeonPerkBondageVisModeDesc1"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
			}

			DrawButtonKDEx("KinkyDungeonPerkBondageVisMode2", (_bdata) => {
				KinkyDungeonPerkBondageVisMode = 2;
				localStorage.setItem("KinkyDungeonPerkBondageVisMode", KinkyDungeonPerkBondageVisMode + "");
				return true;
			}, true, 875, 190 + II*spacing, 226, 50, TextGet("KinkyDungeonPerkBondageVisMode2"), KinkyDungeonPerkBondageVisMode == 2 ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
			if (MouseInKD("KinkyDungeonPerkBondageVisMode2")) {
				DrawTextFitKD(TextGet("KinkyDungeonPerkBondageVisModeDesc2"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
			}
		}

		II++;


		DrawTextFitKD(TextGet("KDItemMode"), 875 - 50, 190 + II*spacing + 22, 300, KDBaseWhite, KDTextGray1, undefined, "right");

		DrawButtonKDEx("KinkyDungeonItemMode0", (_bdata) => {
			KinkyDungeonItemMode = 0;
			localStorage.setItem("KinkyDungeonItemMode", KinkyDungeonItemMode + "");
			return true;
		}, true, 875, 190 + II*spacing, 226, 50, TextGet("KinkyDungeonItemMode0"), KinkyDungeonItemMode == 0 ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
		if (MouseInKD("KinkyDungeonItemMode0")) {
			DrawTextFitKD(TextGet("KinkyDungeonItemModeDesc0"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}

		DrawButtonKDEx("KinkyDungeonItemMode1", (_bdata) => {
			KinkyDungeonItemMode = 1;
			localStorage.setItem("KinkyDungeonItemMode", KinkyDungeonItemMode + "");
			return true;
		}, true, 1400, 190 + II*spacing, 226, 50, TextGet("KinkyDungeonItemMode1"), KinkyDungeonItemMode == 1 ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
		if (MouseInKD("KinkyDungeonItemMode1")) {
			DrawTextFitKD(TextGet("KinkyDungeonItemModeDesc1"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}

		DrawButtonKDEx("KinkyDungeonItemMode2", (_bdata) => {
			KinkyDungeonItemMode = 2;
			localStorage.setItem("KinkyDungeonItemMode", KinkyDungeonItemMode + "");
			return true;
		}, true, 1137, 190 + II*spacing, 226, 50, TextGet("KinkyDungeonItemMode2"), KinkyDungeonItemMode == 2 ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
		if (MouseInKD("KinkyDungeonItemMode2")) {
			DrawTextFitKD(TextGet("KinkyDungeonItemModeDesc2"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}





	} else if (KinkyDungeonState == "Diff") {
		KDDrawGameSetupTabs();
		KDDrawWardrobeButton();
		//DrawTextKD(TextGet("KinkyDungeonDifficulty"), 1250, 80, KDBaseWhite, KDTextGray1, 48);
		//DrawButtonVis(875, 350, 750, 64, TextGet("KinkyDungeonDifficulty0"), KDBaseWhite, "");
		//DrawButtonVis(875, 450, 750, 64, TextGet("KinkyDungeonDifficulty3"), KDBaseWhite, "");
		//DrawButtonVis(875, 550, 750, 64, TextGet("KinkyDungeonDifficulty1"), KDBaseWhite, "");
		DrawButtonKDEx("startQuick", () => {
			KinkyDungeonStatsChoice = new Map();
			KDUpdatePlugSettings(true, false);
			KDLose = false;
			KinkyDungeonStartNewGame();
			if (!KDToggles.SkipTutorial) {
				KDStartDialog("Tutorial");
			}
			KDAddListener("SpeciesChecker");
			return true;
		}, true, 875, 650, 750, 64, TextGet("KinkyDungeonStartGameQuick"), KDBaseWhite, "");
		DrawButtonKDEx("startGameKinky", () => {
			KinkyDungeonStatsChoice = new Map();
			for (let kink of KDKinkyPerks) {
				KinkyDungeonStatsChoice.set(kink, true);
			}
			KDUpdatePlugSettings(true, false);
			KDLose = false;
			KinkyDungeonStartNewGame();
			if (!KDToggles.SkipTutorial) {
				KDStartDialog("Tutorial");
			}
			KDAddListener("SpeciesChecker");
			return true;
		}, true, 875, 720, 750, 64, TextGet("KinkyDungeonStartGameKinky"), KDBaseWhite, "");
		DrawButtonKDEx("startGame", () => {
			KinkyDungeonState = "Stats";
			KinkyDungeonLoadStats();
			KDUpdatePlugSettings(true, false);
			return true;
		}, true, 875, 790, 750, 64, TextGet("KinkyDungeonStartGameAdv"), KDBaseWhite, "");



		if (MouseIn(875, 650, 750, 64)) {
			DrawTextFitKD(TextGet("KinkyDungeonStartGameDesc"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		} else if (MouseIn(875, 720, 750, 64)) {
			DrawTextFitKD(TextGet("KinkyDungeonStartGameDescKinky"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		} else if (MouseIn(875, 790, 750, 64)) {
			DrawTextFitKD(TextGet("KinkyDungeonStartGameDescAdc"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}

		DrawTextFitKD(TextGet("KDClasses"), 875 - 50, 190 + 22, 300, KDBaseWhite, KDTextGray1, undefined, "right");


		KDDrawClasses(0, 0);

		DrawTextFitKD(TextGet("KDSexyMode"), 875 - 50, 420 + 22, 300, KDBaseWhite, KDTextGray1, undefined, "right");


		DrawButtonKDEx("KinkyDungeonSexyMode0", (_bdata) => {
			KinkyDungeonSexyMode = false;
			KDUpdatePlugSettings(true, false);
			localStorage.setItem("KinkyDungeonSexyMode", KinkyDungeonSexyMode ? "True" : "False");
			return true;
		}, true, 875, 420, 275, 50, TextGet("KinkyDungeonSexyMode0"), !KinkyDungeonSexyMode ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
		if (MouseInKD("KinkyDungeonSexyMode0")) {
			DrawTextFitKD(TextGet("KinkyDungeonSexyModeDesc0"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}

		DrawButtonKDEx("KinkyDungeonSexyMode1", (_bdata) => {
			KinkyDungeonSexyMode = true;
			KDUpdatePlugSettings(true, false);
			localStorage.setItem("KinkyDungeonSexyMode", KinkyDungeonSexyMode ? "True" : "False");
			return true;
		}, true, 1175, 420, 275, 50, TextGet("KinkyDungeonSexyMode1"), KinkyDungeonSexyMode ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
		if (MouseInKD("KinkyDungeonSexyMode1")) {
			DrawTextFitKD(TextGet("KinkyDungeonSexyModeDesc1"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}

		DrawTextFitKD(TextGet("KDRandomMode"), 875 - 50, 500 + 22, 300, KDBaseWhite, KDTextGray1, undefined, "right");


		DrawButtonKDEx("KinkyDungeonRandomMode0", (_bdata) => {
			KinkyDungeonRandomMode = false;
			localStorage.setItem("KinkyDungeonRandomMode", KinkyDungeonRandomMode ? "True" : "False");
			return true;
		}, true, 875, 500, 275, 50, TextGet("KinkyDungeonRandomMode0"), !KinkyDungeonRandomMode ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
		if (MouseInKD("KinkyDungeonRandomMode0")) {
			DrawTextFitKD(TextGet("KinkyDungeonRandomModeDesc0"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}

		DrawButtonKDEx("KinkyDungeonRandomMode1", (_bdata) => {
			KinkyDungeonRandomMode = true;
			localStorage.setItem("KinkyDungeonRandomMode", KinkyDungeonRandomMode ? "True" : "False");
			return true;
		}, true, 1175, 500, 275, 50, TextGet("KinkyDungeonRandomMode1"), KinkyDungeonRandomMode ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
		if (MouseInKD("KinkyDungeonRandomMode1")) {
			DrawTextFitKD(TextGet("KinkyDungeonRandomModeDesc1"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}


		if (KinkyDungeonSexyMode) {

			/*DrawCheckboxKDEx("KinkyDungeonSexyPlugsFront", (_bdata) => {
				KinkyDungeonSexyPlugFront = !KinkyDungeonSexyPlugFront;
				localStorage.setItem("KinkyDungeonSexyPlugFront", KinkyDungeonSexyPlugFront ? "True" : "False");
				return true;
			}, true, 1500, 420, 64, 64, TextGet("KinkyDungeonSexyPlugsFront"), !KinkyDungeonSexyPlugFront, false, KDBaseWhite);
			DrawCheckboxKDEx("KinkyDungeonSexyPlugs", (_bdata) => {
				KinkyDungeonSexyPlug = !KinkyDungeonSexyPlug;
				localStorage.setItem("KinkyDungeonSexyPlug", KinkyDungeonSexyPlug ? "True" : "False");
				return true;
			}, true, 1500, 490, 64, 64, TextGet("KinkyDungeonSexyPlugs"), KinkyDungeonSexyPlug, false, KDBaseWhite);
			*/
			/*DrawCheckboxKDEx("KinkyDungeonSexyPiercings", (bdata) => {
				KinkyDungeonSexyPiercing = !KinkyDungeonSexyPiercing;
				localStorage.setItem("KinkyDungeonSexyPiercing", KinkyDungeonSexyPiercing ? "True" : "False");
				return true;
			}, true, 1500, 430, 64, 64, TextGet("KinkyDungeonSexyPiercings"), KinkyDungeonSexyPiercing, false, KDBaseWhite);*/
		}
		// Sorry Aelie-- removed this b/c now its all handled in the logic for the roguelike map selector
		/*
		DrawTextFitKD(TextGet("KDProgressionMode"), 875 - 50, 580 + 22, 300, KDBaseWhite, KDTextGray1, undefined, "right");


		DrawButtonKDEx("KinkyDungeonProgressionMode0", (bdata) => {
			KinkyDungeonProgressionMode = "Key";
			localStorage.setItem("KinkyDungeonProgressionMode", "Key");
			return true;
		}, true, 875, 580, 175, 50, TextGet("KinkyDungeonProgressionMode0"), KinkyDungeonProgressionMode == "Key" ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
		if (MouseInKD("KinkyDungeonProgressionMode0")) {
			DrawTextFitKD(TextGet("KinkyDungeonProgressionModeDesc0"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}

		DrawButtonKDEx("KinkyDungeonProgressionMode1", (bdata) => {
			KinkyDungeonProgressionMode = "Random";
			localStorage.setItem("KinkyDungeonProgressionMode", "Random");
			return true;
		}, true, 1075, 580, 175, 50, TextGet("KinkyDungeonProgressionMode1"), KinkyDungeonProgressionMode == "Random" ? KDBaseWhite : "#888888", "", undefined, undefined, true, KDButtonColor);
		if (MouseInKD("KinkyDungeonProgressionMode1")) {
			DrawTextFitKD(TextGet("KinkyDungeonProgressionModeDesc1"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}

		DrawButtonKDEx("KinkyDungeonProgressionMode2", (bdata) => {
			KinkyDungeonProgressionMode = "Select";
			localStorage.setItem("KinkyDungeonProgressionMode", "Select");
			return true;
		}, KinkyDungeonPerkProgressionMode != 0, 1275, 580, 175, 50, TextGet("KinkyDungeonProgressionMode2"), KinkyDungeonPerkProgressionMode == 0 ? KDBaseRed : (KinkyDungeonProgressionMode == "Select" ? KDBaseWhite : "#888888"), "", undefined, undefined, true, KDButtonColor);
		if (MouseIn(1275, 580, 175, 50)) {
			DrawTextFitKD(TextGet("KinkyDungeonProgressionModeDesc2"), 1250, 120, 1000, KDBaseWhite, KDTextGray0);
		}

	*/


	} if (KinkyDungeonState == "Name") {
		if (KDSaveSlot < 1) KDSaveSlot = 1;

		DrawTextFitKD(TextGet("KDName"), 975 + 550/2, 125, 550, KDBaseWhite, KDTextGray1, 32, "center");

		let NF = KDTextField("PlayerNameField",
			975, 160, 550, 64
		);
		if (NF.Created) {
			ElementValue("PlayerNameField",
				localStorage.getItem("PlayerName") || "Ada"
			);
		}
		
		if (KDLanguagesWithPronouns.includes(TranslationLanguage))
			KDDrawPronounPicker(975 + 550/2, 238, KDGameGlobals.Pronouns, 
				KDGameData.PlayerPronoun, (pronoun) => {
				KDGameData.PlayerPronoun = pronoun;
				localStorage.setItem('KDLastPronoun', pronoun);
			}, undefined, -1, (forms) => {
				KDSetCustomPronoun(-1, forms);
				localStorage.setItem('KDPlayerCustomPronoun', JSON.stringify(forms));
			});
		KDDrawWardrobeButton();

		DrawButtonKDEx("randomName", () => {


			let name = "Ada";

			let nameList = KDDefaultNames[Math.floor(Math.random() * KDDefaultNames.length)];
			if (nameList && KDNameList[nameList]) {
				name = KDNameList[nameList][Math.floor(Math.random() * KDNameList[nameList].length)];
			}
			ElementValue("PlayerNameField", name);
			return true;
		}, true, 1550, 160, 200, 64, TextGet("KDRandom"), KDBaseWhite, "");

		// Left to decrement
		DrawButtonKDEx(`SaveButtonL`, (_bdata) => {
			if (KDSaveSlot > 1) {
				KDSaveSlot--;
			} else {
				KDSaveSlot = (saveSlotsPerPage*maxSaveSlotPages);
			}
			KDConfirmDeleteSave = false; KinkyDungeonReplaceColorConfirm = -999; 
			return true;
		}, true, 1350, 350, 64, 64, '<', KDBaseWhite);
		// Label for the button
		DrawTextFitKD(TextGet("KDChooseSlot"), 1150, 385, 360, KDBaseWhite, undefined, 30);
		DrawTextFitKD(`${KDSaveSlot}`, 1430, 385, 360, KDBaseWhite, undefined, 30);
		// Right to increment
		DrawButtonKDEx(`SaveButton4`, (_bdata) => {
			if (KDSaveSlot < (saveSlotsPerPage*maxSaveSlotPages)) {
				KDSaveSlot++;
			} else {
				KDSaveSlot = 1;
			}
			KDConfirmDeleteSave = false; KinkyDungeonReplaceColorConfirm = -999; 
			return true;
		}, true, 1450, 350, 64, 64, '>', KDBaseWhite);

		// If the save slot is occupied, warn the player!
		let danger = false;
		if (loadedsaveslots[KDSaveSlot-1]) {
			danger = true;
			DrawTextFitKD(TextGet("KDWillOverride").replace("NME",
				loadedsaveNames[KDSaveSlot-1] ? loadedsaveNames[KDSaveSlot-1] : ""
			), 1550, 385, 440, KDBaseRed, undefined, 36, "left");
		} else {
			KDConfirmDeleteSave = false; KinkyDungeonReplaceColorConfirm = -999; 
		}

		// draw 8 slots with names if they're already occupied
		const xOffsets = [1250 - 225 - 200, 1250 + 225 - 200]; // first and second column pixel offset from left
		const startY = 550, cols = 2, rows = 4;
		// if slots 0-8 selected it's +0, then 9-16 it's +8...
		let pageSlotOffset = Math.floor((KDSaveSlot - 1)/(cols*rows)) * (cols*rows);
		const dangerColor = KDBaseRed, defaultColor = KDBaseWhite, selectedColor = KDBaseYellow;
		for(let row = 0; row < rows; row++) {
			for(let col = 0; col < cols; col++) {
				let slot = rows*col + row + pageSlotOffset + 1;
				let yOffset = startY + row*70;
				let slotText = slot + ". " + (((loadedsaveNames[slot-1] ? loadedsaveNames[slot - 1] : "")
					+ (loadedsaveClasses[slot-1] ? TextGet("KDClassSaveLabel") + TextGet("KinkyDungeonStatMC_" + loadedsaveClasses[slot-1]) : "")
					+ (loadedsaveFloors[slot-1] ? TextGet("KDFloorSaveLabel") + loadedsaveFloors[slot-1] : "")
					+ (loadedsaveNG[slot-1] ? TextGet("KDNGSaveLabel") + loadedsaveNG[slot-1] : "")
				) || TextGet("KDEmpty"));
				let textColor = (danger && (slot == KDSaveSlot)) ? dangerColor : (slot == KDSaveSlot ? selectedColor : defaultColor);
				DrawTextFitKD(slotText, 
					((danger && (slot == KDSaveSlot)) ? (Math.random() > 0.5 ? -1 : 1) : 0) + xOffsets[col % 2] + 10, 
					((danger && (slot == KDSaveSlot)) ? (Math.random() > 0.5 ? -1 : 1) : 0) + yOffset + 25, 
					385, textColor, undefined, undefined, "left")
				DrawButtonKDEx("slot_" + slot + "prev", () => { // on click change save slot
					KDSaveSlot = slot;
					return true;
				}, true,
				((danger && (slot == KDSaveSlot)) ? (Math.random() > 0.5 ? -1 : 1) : 0) + xOffsets[col % 2],
				((danger && (slot == KDSaveSlot)) ? (Math.random() > 0.5 ? -1 : 1) : 0) + yOffset,
				400, 50, "", textColor, "", 
				undefined, undefined,
				true, KDButtonColor, undefined, true, {
					centerText: false,
					
				});
			}
		}

		let slotScanDone = KDSaveSlotScanPending <= 0 || CommonTime() - KDSaveSlotScanStart > KDSaveSlotScanTimeout;
		DrawButtonKDEx("selectName", () => {

			if (danger && !KDConfirmDeleteSave) {
				KDConfirmDeleteSave = true;
                if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/ClickError.ogg");
			} else {
				KDConfirmDeleteSave = false; KinkyDungeonReplaceColorConfirm = -999; 
				localStorage.setItem("PlayerName", ElementValue("PlayerNameField") || "Ada");
				localStorage.setItem("KDLastSaveSlot", KDSaveSlot.toString());
				KDGameData.PlayerName = ElementValue("PlayerNameField") || "Ada";
				KinkyDungeonPlayer.Name = KDGameData.PlayerName;
				if (localStorage.getItem("diff_sawConsentTab")) {
					KinkyDungeonState = "Diff";
				} else {
					localStorage.setItem("diff_sawConsentTab", "true")
					KinkyDungeonPreviousState = "Diff";
					KinkyDungeonState = "CConsent";
					KDConsentFilter = "";
				}

				KDExecuteMods();
				KinkyDungeonLoadStats();
			}

			return true;
		}, slotScanDone, (KDConfirmDeleteSave ? (Math.random() > 0.5 ? -1 : 1) : 0) + 875, KDConfirmDeleteSave ?
			(Math.random() > 0.5 ? -1 : 1) + 450 : 450, 750, 64, TextGet(KDConfirmDeleteSave ?
			"KDConfirmREALLY" : "KDConfirm"), !slotScanDone ? "#888888" : KDConfirmDeleteSave ? KDBaseRed : KDBaseWhite, "");

		DrawButtonKDEx("backButton", (_b) => {
			KinkyDungeonState = "Menu";
			return true;
		}, true, 1075, 900, 350, 64, TextGet("KinkyDungeonLoadBack"), KDBaseWhite, "",
		undefined, undefined, undefined, undefined,
		undefined, undefined, {
			hotkey: KDHotkeyToText(KinkyDungeonKeySkip[0]),
			hotkeyPress: KinkyDungeonKeySkip[0],
		});


	} else if (KinkyDungeonState == "Wardrobe") {
		KDDrawWardrobe("menu", KDSpeakerNPC);
	} else if (KinkyDungeonState == "GenMap") {
		DrawTextFitKD(TextGet("KDGenMap"),
		PIXIWidth/2, PIXIHeight/2, 1000, KDBaseWhite, undefined, 36);
		FillRectKD(kdcanvas, kdpixisprites, "GenMapBG", {
			Left: 0,
			Top: 0,
			Width: PIXIWidth,
			Height: PIXIHeight,
			Color: KDBaseBlack,
			LineWidth: 1,
			zIndex: -19,
			alpha: 0.3
		});
		if (KDGenMapCallback) {
			setTimeout(RunGenMapCallback, 100);
		}
	} else if (KinkyDungeonState == "Stats") {

		let tooltip = KinkyDungeonDrawPerks(false);
		DrawTextKD(TextGet("KinkyDungeonStats"), 1000, 30, KDBaseWhite, KDTextGray2);
		//DrawTextKD(TextGet("KinkyDungeonStats2"), 1000, 80, KDBaseWhite, KDTextGray2);
		if (!tooltip) {
			let points = KinkyDungeonGetStatPoints(KinkyDungeonStatsChoice);
			//let hardmode = points >= KDHardModeThresh ? TextGet("KDHardMode") : "";
			DrawTextKD(TextGet("KinkyDungeonStatPoints").replace("AMOUNT",
				"" + Math.round(KDPERKCOSTMULT*points)), 1000, 150, KDBaseWhite, KDTextGray2);
		}

		let minPoints = 0;

		DrawButtonKDEx("KDPerksStart", (_bdata) => {
			if (KinkyDungeonGetStatPoints(KinkyDungeonStatsChoice) >= minPoints) {
				KDLose = false;
				KinkyDungeonStartNewGame();

				if (!KDToggles.SkipTutorial) {
					KDStartDialog("Tutorial");
				}
				KDAddListener("SpeciesChecker");
			}
			return true;
		}, true, 875, 920, 350, 64, TextGet("KinkyDungeonStartGame"), KinkyDungeonGetStatPoints(KinkyDungeonStatsChoice) >= minPoints ? KDBaseWhite : "pink", "");

		DrawButtonKDEx("KDPerksBack", (_bdata) => {
			KinkyDungeonState = "Diff";
			return true;
		}, true, 1275, 920, 350, 64, TextGet("KDWardrobeSaveDiff"), KDBaseWhite, "", undefined, undefined, undefined, undefined,
		undefined, undefined, {
			hotkey: KDHotkeyToText(KinkyDungeonKeySkip[0]),
			hotkeyPress: KinkyDungeonKeySkip[0],
		});

		DrawButtonKDEx("KDPerksClear", (_bdata) => {
			KinkyDungeonStatsChoice = new Map();
			KDUpdatePlugSettings(true, false);
			return true;
		}, true, 40, 920, 190, 64, TextGet("KinkyDungeonClearAll"), KDBaseWhite, "");

		DrawButtonKDEx("KDPerkConfig1", (_bdata) => {
			KinkyDungeonPerksConfig = "1";
			KinkyDungeonLoadStats();
			return true;
		}, true, 270, 930, 100, 54, TextGet("KinkyDungeonConfig") + "1", KinkyDungeonPerksConfig == "1" ? KDBaseWhite : "#888888", "");

		DrawButtonKDEx("KDPerkConfig2", (_bdata) => {
			KinkyDungeonPerksConfig = "2";
			KinkyDungeonLoadStats();
			return true;
		}, true, 380, 930, 100, 54, TextGet("KinkyDungeonConfig") + "2", KinkyDungeonPerksConfig == "2" ? KDBaseWhite : "#888888", "");

		DrawButtonKDEx("KDPerkConfig3", (_bdata) => {
			KinkyDungeonPerksConfig = "3";
			KinkyDungeonLoadStats();
			return true;
		}, true, 490, 930, 100, 54, TextGet("KinkyDungeonConfig") + "3", KinkyDungeonPerksConfig == "3" ? KDBaseWhite : "#888888", "");


		let TF = KDTextField("PerksFilter", 600, 930, 210, 54, "text", "", "45");
		if (TF.Created) {
			TF.Element.oninput = (_event: InputEvent) => {
				KDPerksFilter = ElementValue("PerksFilter");
				KDPerksIndex = 0;
			};
		}
		DrawTextFitKD(TextGet("KinkyDungeonFilter"), 600 + 210/2, 930 + 54/2, 210, "#aaaaaa");

		if (!KDClipboardDisabled)
			DrawButtonKDEx("copyperks", (_bdata) => {
				navigator.clipboard.writeText(KDGetPerkListText("\n"));
				return true;
			}, true, 1850, 930, 140, 54, TextGet("KinkyDungeonCopyPerks"), KDBaseWhite, "");
		else
			KDDrawCopyPerksField(1700, 930, 280, 54, true);

		if (!KDClipboardDisabled)
			DrawButtonKDEx("pasteperks", (_bdata) => {
				navigator.clipboard.readText()
					.then(text => {
						KDImportPerkList(text);
					})
					.catch(err => {
						console.error('Failed to read clipboard contents: ', err);
					});
				return true;
			}, true, 1700, 930, 140, 54, TextGet("KinkyDungeonPastePerks"), KDBaseWhite, "");


		if (KinkyDungeonKeybindingCurrentKey && KinkyDungeonGameKeyDown()) {
			if (KinkyDungeonKeybindingCurrentKey)
				KDLastKeyTime[KinkyDungeonKeybindingCurrentKey] = CommonTime();
			KinkyDungeonKeybindingCurrentKey = '';
		}
	} else if (KinkyDungeonState == "Save") {
		// Draw temp start screen
		DrawTextKD(TextGet("KinkyDungeonSaveIntro0"), 1250, 350, KDBaseWhite, KDTextGray2);
		DrawTextKD(TextGet("KinkyDungeonSaveIntro1"), 1250, 475, KDBaseWhite, KDTextGray2);
		/*DrawTextKD(TextGet("KinkyDungeonSaveIntro"), 1250, 475, KDBaseWhite, KDTextGray2);
		DrawTextKD(TextGet("KinkyDungeonSaveIntro2"), 1250, 550, KDBaseWhite, KDTextGray2);
		DrawTextKD(TextGet("KinkyDungeonSaveIntro3"), 1250, 625, KDBaseWhite, KDTextGray2);
		DrawTextKD(TextGet("KinkyDungeonSaveIntro4"), 1250, 700, KDBaseWhite, KDTextGray2);*/

		KDTextArea("saveDataField", 750, 100, 1000, 230);

		KDTextField("savename", 1275, 650, 350, 64, undefined, KDGameData.PlayerName, "100");

		if (ElementValue("saveDataField"))
			DrawButtonKDEx(
				"saveToFile", () => {
					const ext = KDToggles.NativeCompression  ? KDSAVEEXTENSION_GZ  : KDSAVEEXTENSION;
					downloadFile((ElementValue("savename") || KDGameData.PlayerName || "Save") + ext, 
						ElementValue("saveDataField"));
					return true;
				}, true, 875, 650, 350, 64, TextGet("KinkyDungeonSaveToFile"), KDBaseWhite, ""
			);


		//DrawButtonVis(875, 750, 350, 64, TextGet("KinkyDungeonGameSave"), KDBaseWhite, "");
		DrawButtonVis(875, 750, 750, 64, TextGet("KinkyDungeonGameContinue"), KDBaseWhite, "");
	} else if (KinkyDungeonState == "Game") {
		KinkyDungeonGameRunning = true;
		KinkyDungeonGameFlag = true;
		KinkyDungeonDrawGame();
		if (KinkyDungeonInputQueue.length < 1) {
			let _CharacterRefresh = CharacterRefresh;
			let _CharacterAppearanceBuildCanvas = CharacterAppearanceBuildCanvas;
			CharacterRefresh = () => {KDRefresh = true;};
			CharacterAppearanceBuildCanvas = () => {};

			if (!KDContextMenu && KinkyDungeonDrawState != "Restart") {
				if (!KDGameData.SlowMoveTurns) {
					KDWaitTimeSetpoint = 0;
				}
				if (KDGameData.SleepTurns > 0) {
					if (CommonTime() > KinkyDungeonSleepTime) {
						KDGameData.SleepTurns -= 1;
						if (KinkyDungeonAggressive())
							KinkyDungeonTotalSleepTurns += 1;
						if (KinkyDungeonStatStamina >= KinkyDungeonStatStaminaMax && KinkyDungeonStatWill >= KinkyDungeonStatWillMax)  {
							KDGameData.SleepTurns = 0;
						}
						// Decrease offer fatigue
						KDIncreaseOfferFatigue(-1);
						KDSendInput("tick", {delta: 1, sleep: true}, false, true);
						KDUpdateWaitTime(10)
					}
					if (KDGameData.SleepTurns == 0) {
						let data = {
							interrupt: false,
							kneelTurns: 1,
						};
						KinkyDungeonSendEvent("sleepEnd", data);
						KDChangeStamina("", "", "", 0);
						KDChangeWill("", "", "", 0);
						KDGameData.KneelTurns = data.kneelTurns;
					}
				} else if (KDGameData.PlaySelfTurns > 0) {
					if (CommonTime() > KinkyDungeonSleepTime) {
						KDSendInput("tick", {delta: 1}, false, true);
						KDGameData.PlaySelfTurns -= 1;
						KDPauseBalance(5);

						KDUpdateWaitTime((KinkyDungeonFlags.get("PlayerOrgasm") ? KinkyDungeonOrgasmTime : KinkyDungeonPlaySelfTime) * (0.25 + KDAnimSpeed * 0.75));
					}
					if (KDGameData.SleepTurns == 0) {
						KDChangeStamina("", "", "", 0);
					}
				} else if (KinkyDungeonStatFreeze > 0) {
					if (CommonTime() > KinkyDungeonSleepTime) {
						KinkyDungeonStatFreeze -= 1;
						KDPauseBalance(5);
						KDSendInput("tick", {delta: 1, NoUpdate: false, NoMsgTick: true}, false, true);
						KDUpdateWaitTime(KinkyDungeonFreezeTime * (0.25 + KDAnimSpeed * 0.75));
					}
				} else if (KDGameData.SlowMoveTurns > 0) {
					if (CommonTime() > KinkyDungeonSleepTime) {
						KDGameData.SlowMoveTurns -= 1;
						KDPauseBalance(5);
						KDSendInput("tick", {delta: 1, NoUpdate: false, NoMsgTick: true}, false, true);
						KDUpdateWaitTime((KDWaitTimeSetpoint || KinkyDungeonStunTime) * (0.35 + KDAnimSpeed * 0.65));
					}
				} else if (KinkyDungeonFastMove && KinkyDungeonFastMovePath && KinkyDungeonFastMovePath.length > 0) {
					if (CommonTime() > KinkyDungeonSleepTime) {
						if (KinkyDungeonFastMovePath.length > 0) {
							let next = KinkyDungeonFastMovePath[0];
							//KinkyDungeonFastMovePath.splice(0, 1);
							if (Math.max(Math.abs(next.x-KinkyDungeonPlayerEntity.x), Math.abs(next.y-KinkyDungeonPlayerEntity.y)) < 1.5) {
								let MP = KDGameData.MovePoints;
								if (KDSendInput("move", {dir: {x:next.x-KinkyDungeonPlayerEntity.x, y:next.y-KinkyDungeonPlayerEntity.y}, delta: 1,
									AllowInteract: KinkyDungeonFastMovePath.length == 1 && KDFastMoveAllowInteract, // only last square
									AutoDoor: false, AutoPass: KinkyDungeonToggleAutoPass, sprint: KinkyDungeonToggleAutoSprint, SuppressSprint: KinkyDungeonSuppressSprint}, false, false)
									== "move" || MP == KDGameData.MovePoints) {
									KinkyDungeonFastMovePath.splice(0, 1);
								}
							}
							else KinkyDungeonFastMovePath = [];
						}
						KDUpdateWaitTime(100 * (0.25 + KDAnimSpeed * 0.75));
					}
				} else if (KinkyDungeonFastStruggle && KinkyDungeonFastStruggleType && KinkyDungeonFastStruggleGroup) {
					if (CommonTime() > KinkyDungeonSleepTime) {
						let result = KDSendInput("struggle", {group: KinkyDungeonFastStruggleGroup, type: KinkyDungeonFastStruggleType}, false, true);
						if (result != "Fail" || !KinkyDungeonHasStamina(2.5)) {
							KinkyDungeonFastStruggleType = "";
							KinkyDungeonFastStruggleGroup = "";
						}
						KDUpdateWaitTime((KinkyDungeonInDanger() ? 250 : 0) + 250 * (0.25 + KDAnimSpeed * 0.75));
					}
				} else if (KinkyDungeonAutoWait || (KDAutoWaitDelayed && KDGameData.DelayedActions?.length > 0)) {
					if (CommonTime() > KinkyDungeonSleepTime) {
						let lastStamina = KinkyDungeonStatStamina;
						let wt = KDNormalWaitTime;
						if (KinkyDungeonAutoWait) {
							if (KinkyDungeonFastStruggle && KinkyDungeonStatStamina == KinkyDungeonStatStaminaMax && lastStamina < KinkyDungeonStatStamina) {
								if (KinkyDungeonTempWait && !KDGameData.KinkyDungeonLeashedPlayer && !KinkyDungeonInDanger())
									KDDisableAutoWait();
							}
							if (KDGameData.FocusControlToggle.AutoWaitSlow) wt = KDSlowWaitTime;
							else if (KDGameData.FocusControlToggle.AutoWaitNormal) wt = KDNormalWaitTime;
							else if (KDGameData.FocusControlToggle.AutoWaitFast) wt = KDFastWaitTime;
							else if (KDGameData.FocusControlToggle.AutoWaitVeryFast) wt = KDVeryFastWaitTime;
						} else {
							wt = KDWaitTimeDelayedAction();
							//(KinkyDungeonInDanger() ? 250 : 0) + 250 * (0.25 + KDAnimSpeed * 0.75)
						}
						KDSendInput("move", {dir: {x:0, y: 0, delta: 0}, delta: 1, AllowInteract: true, AutoDoor: false, AutoPass: KinkyDungeonToggleAutoPass, sprint: KinkyDungeonToggleAutoSprint, SuppressSprint: KinkyDungeonSuppressSprint}, false, true);


						KDUpdateWaitTime(wt);
					}
				} else if (KinkyDungeonAutoWaitStruggle) {
					if (CommonTime() > KinkyDungeonSleepTime) {
						//KDSendInput("move", {dir: {x:0, y: 0, delta: 0}, delta: 1, AllowInteract: true, AutoDoor: KinkyDungeonToggleAutoDoor, AutoPass: KinkyDungeonToggleAutoPass, sprint: KinkyDungeonToggleAutoSprint, SuppressSprint: KinkyDungeonSuppressSprint}, false, true);

						if (!(KDGameData.DelayedActions?.length > 0)) {
							KDHandleAutoStruggle(KinkyDungeonPlayerEntity);
						}
						if (KinkyDungeonInDanger())
							KDDisableAutoWait();
						KDUpdateWaitTime((300 + Math.min(1200, KDAutoStruggleData.lastDelay * 270)) * (0.5 + KDAnimSpeed * 0.5));
					}
				} else {
					KDUpdateWaitTime(100);
				}
			}

			CharacterRefresh = _CharacterRefresh;
			CharacterAppearanceBuildCanvas = _CharacterAppearanceBuildCanvas;


		} else KDRefreshSleep();

	} else if (KinkyDungeonState == "End") {
		KinkyDungeonGameRunning = false;
		// Draw temp start screen
		DrawTextKD(TextGet("EndWin"), 1250, 100, KDBaseWhite, KDTextGray0);

		let xoff = 0;
		let yoff = 200;
		if (!KDDrawClasses(xoff, yoff,
			(kurasu) => {
				return !KDNoMulticlass[kurasu];
			}, (kurasu) => {
				if (KinkyDungeonClassMode == kurasu) {
					return KDBaseGreal;
				} else if (!(!KDClassReqs[kurasu] || KDClassReqs[kurasu]())) {
					return KDBaseRed;
				} else return KinkyDungeonStatsChoice.get("MC_" + (KDClassSynonyms[kurasu] ? KDClassSynonyms[kurasu] : kurasu))
					? KDBaseGreal
					: (
						(KDCanPickPerk("MC_" + (KDClassSynonyms[kurasu] ? KDClassSynonyms[kurasu] : kurasu), 999))
						? (KinkyDungeonClassModeChoice == kurasu ? KDBaseWhite : "#888888")
						: KDBaseRed
					);
			}, (kurasu) => {
				return KinkyDungeonClassMode == kurasu ?
					KinkyDungeonRootDirectory + "UI/Checked.png"
					: (KinkyDungeonStatsChoice.get("MC_" + (KDClassSynonyms[kurasu] ? KDClassSynonyms[kurasu] : kurasu))
						? KinkyDungeonRootDirectory + "UI/CheckedHalf.png"
						: ""
					);
			}, (kurasu) => {
				if (KinkyDungeonClassMode == kurasu) {
					return false;
				} else if (!(!KDClassReqs[kurasu] || KDClassReqs[kurasu]())) return false;
				else if (KinkyDungeonStatsChoice.get("MC_" + (KDClassSynonyms[kurasu] ? KDClassSynonyms[kurasu] : kurasu))) return false;
				else if ((KDCanPickPerk("MC_" + (KDClassSynonyms[kurasu] ? KDClassSynonyms[kurasu] : kurasu), 999))) {
					if (KinkyDungeonClassModeChoice == kurasu) {
						KinkyDungeonClassModeChoice = "";
					} else {
						KinkyDungeonClassModeChoice = kurasu;
					}
					return true;
				}
				return false;
			}
		)) {
			DrawTextFitKD(TextGet("KDMulticlass"),
			xoff + 1250,
			yoff + 75, 1000, KDBaseWhite, KDTextGray0);
			DrawTextFitKD(TextGet("KDMulticlass2"),
			xoff + 1250,
			yoff + 125, 1000, KDBaseWhite, KDTextGray0);
		}

		DrawButtonKDEx("ngp_1", () => {
			KinkyDungeonState = "Game";
			if (KinkyDungeonClassModeChoice) {
				KinkyDungeonStatsChoice.set("MC_" + (KDClassSynonyms[KinkyDungeonClassModeChoice]
					? KDClassSynonyms[KinkyDungeonClassModeChoice]
					: KinkyDungeonClassModeChoice), true)
			}
			KinkyDungeonNewGamePlus(false);
			return true;
		}, true, 1075, 650, 350, 64, TextGet("KinkyDungeonNewGamePlus"), KDBaseWhite, "");

		if (!KinkyDungeonStatsChoice.get("extremeMode")) {
			DrawButtonKDEx("ngp_2", () => {
				KinkyDungeonState = "Game";
				if (KinkyDungeonClassModeChoice) {
					KinkyDungeonStatsChoice.set("MC_" + (KDClassSynonyms[KinkyDungeonClassModeChoice]
						? KDClassSynonyms[KinkyDungeonClassModeChoice]
						: KinkyDungeonClassModeChoice), true)
				}
				KinkyDungeonNewGamePlus(true);
				return true;
			}, true, 1075, 750, 350, 64, TextGet("KinkyDungeonNewGamePlus"
				+ (KinkyDungeonStatsChoice.get("hardMode") ? "Extreme" : "Hard")
			), KDBaseWhite, "");

		}
		DrawButtonKDEx("ngp_leave", () => {
			KinkyDungeonState = "Menu";
			// restore outfit
			let itt = localStorage.getItem("kinkydungeonappearance" + KDCurrentOutfit);
			if (itt) {
				
				CharacterAppearanceRestore(KinkyDungeonPlayer, itt, false);
				KinkyDungeonNewDress = true;
				KinkyDungeonDressSet();
				KinkyDungeonCheckClothesLoss = true;
				KinkyDungeonDressPlayer();
			}
			return true;
		}, true, 1075, 850, 350, 64, TextGet("KinkyDungeonMenu"),
		KDBaseWhite, "");
	} else if (KinkyDungeonState == "Toggles") {
		KDTogglesDraw();
	} else if (KinkyDungeonState == "AntiHypnosis") {
		KDDrawAntiHypnosis();
	} else if (KinkyDungeonState == "ModConfig") {
		KDDrawModConfigs();
	} else if (KinkyDungeonState == "LoadSlots") {
		KDUpdateDiscordName()
		KDDrawLoadMenu();
	}


	KDTickAdaptiveTexCache(KDDrawDelta/KDCULLTIME);
	// Cull temp elements
	KDCullTempElements();

	//if (KDDebugMode) {
	//DrawTextKD(dispfps, 20, 20, KDBaseWhite, undefined, undefined, "left");
	//}
	// Cull the sprites that werent rendered or updated this frame
	KDCullSprites();
	for (let id of KDNPCTooltipMasks.keys()) {
		if (!KDNPCTooltipMasksDrawn.get(id)) {
			KDNPCTooltipMasks.get(id).mask.destroy();
			KDNPCTooltipMasks.delete(id);
		}
	}
	KDNPCTooltipMasksDrawn = new Map();
	if (!preloaded)
		KDCullPreloadedAssets();
	KDCullCaches();
	KDCullRTList(kdRTcache);
	KDCullTexList(kdTexcache);
	KDCullModelContainers(CommonTime(), refresh);
	
	if (CommonTime() > lastFloaterRefresh + KDFloaterRefreshTime) {
		KDEntitiesFloaterRegisty = new Map();
		lastFloaterRefresh = CommonTime();

	}





	KDDrawDelta = performance.now() - lastfps;
	fpscounter++;
	if (fpscounter > 10) {
		KDPurgeFilterSprites();
		fpscounter = 0;
		dispfps = Math.round(1000 / Math.max(KDDrawDelta, 1));
	}

	lastfps = performance.now();
	KDUpdateParticles(KDDrawDelta);

	KDDrawMusic(KDDrawDelta);

	if (StandalonePatched) {
		/*if (KinkyDungeonState == "Game") {
			if (!kdTrackGameParticles) {
				kdcanvas.addChild(kdparticles);
				kdTrackGameParticles = true;
			}
		} else {
			if (kdTrackGameParticles) {
				kdcanvas.removeChild(kdparticles);
				kdTrackGameParticles = false;
			}
		}*/
	} else {
		// Draw the context layer even if we haven't updated it
		if (pixirenderer) {
			pixirenderer.render(kdcanvas, {
				clear: false,
				antialias: !CommonIsMobile,
				useContextAlpha: false,
			});
			pixirenderer.render(kdui, {
				clear: false,
				antialias: !CommonIsMobile,
				useContextAlpha: false,
			});
		}
	}


	if (!(KinkyDungeonState == "Toggles" && KDToggleTab == "Keybindings") || KDCurrentKeyBindSet) {
		if (KDCurrentKeyBindSet && (KinkyDungeonState == "Toggles" && KDToggleTab == "Keybindings")) {
			if (KinkyDungeonKeybindingCurrentKey) {
				KinkyDungeonKeybindingsTemp[KDCurrentKeyBindSet] = KinkyDungeonKeybindingCurrentKey;
				KDCurrentKeyBindSet = "";
				KinkyDungeonKeybindingCurrentKey = "";
			}
		} else {
			KDCurrentKeyBindSet = "";
			if (KinkyDungeonKeybindingCurrentKey && KinkyDungeonGameKeyDown()) {

			if ((KDIsFocusable(document.activeElement))) {
				if (KinkyDungeonKeybindingCurrentKey)
					KDLastKeyTime[KinkyDungeonKeybindingCurrentKey] = CommonTime();
				KinkyDungeonKeybindingCurrentKey = '';
				return true;
			}
			/*for (let [k, v] of Object.entries(KDButtonsCache)) {
				if (v.hotkeyPress == KinkyDungeonKeybindingCurrentKey) {
					KDClickButton(k);
					return true;
				}
			}

			for (let keybinding of Object.values(KDKeyCheckers)) {
				if (keybinding()) return true;
			}*/


			if (KinkyDungeonKeybindingCurrentKey) {
				KDLastKeyTime[KinkyDungeonKeybindingCurrentKey] = CommonTime();
			}
			KinkyDungeonKeybindingCurrentKey = '';
		}
		}
	}

	//MainCanvas.textBaseline = "middle";

	KDLastButtonsCache = {};
	KDLastHoldButtonsCache = {};
	KDLastBlockControlCache = {};

	if (mouseDown)
		KDHandleMouseDown();
	//MouseClicked = false;

	if ((!KDDebugMode && KinkyDungeonDrawState == "Restart") || (KDDebugMode && (KinkyDungeonDrawState != "Restart" || KinkyDungeonState != "Game"))) {
		ElementRemove("DebugEnemy");
		ElementRemove("DebugItem");
	}

	KDDoGraphicsSanitize();


	KDForceAllCull = false;
	KDUpdateEnemySprites = false;
	KDForceEnemyUpdate = 0;
	
	KDLastActiveElement = document.activeElement;
}

let KDUpdateEnemySprites = true;
let KDForceEnemyUpdate = 0;

let KDLastActiveElement = null;

let KDDrawDelta = 0;

let kdTrackGameBoard = false;
let kdTrackGameFog = false;
let kdTrackGameParticles = false;

let KDlastCull = new Map();

function KDGetCullTime() {
	// Adaptive culling
	let MCNumber = Math.max(1, KDCurrentModels.size);
	return Math.max(1000, KDCULLTIME/MCNumber);
}

function KDPurgeFilterSprites() {
	let newM = new Map();
	for (let entry of kdFilterSprites.entries()) {
		//@ts-ignore
		if (entry[0].destroyed || entry[0].parent === null || entry[0].parent?.parent === null || !entry[0].baseTexture) {
			KDPurgeSpriteRelatedFilters(entry[0]);
		} else newM.set(entry[0], entry[1]);
		
		
	}
	kdFilterSprites = newM;
}

function KDPurgeSpriteRelatedFilters(sprite: PIXISprite | PIXITexture) {
	if (kdFilterSprites.get(sprite)) {
		for (let f of kdFilterSprites.get(sprite)) {
			KDFilterCacheToDestroy.push(f.filter);
			KDAdjustmentFilterCache.delete(f.hash);
		}
		kdFilterSprites.delete(sprite);
	}
}

function KDCullModelContainers(time: number, refresh: boolean) {
	//KDDoFilterRefresh();

	let MCNumber = Math.max(1, KDCurrentModels.size);
	for (let ent of KDCurrentModels.entries()) {
		if (ent[1].lastDrawn + Math.max(5000,KDModelContainerTimeout/MCNumber) < time) {
			KDClearModel(ent[0]);
		} else if (ent[1].lastDrawn + Math.max(1000,KDModelContainerContainerTimeout/MCNumber) < time) {
			let MC = ent[1];

			// Cull containers that arent being drawn
			for (let Container of MC.Containers.entries()) {
				

				if (!MC.ContainersDrawn.has(Container[0]) && Container[1]) {
					Container[1].Mesh?.parent?.removeChild(Container[1].Container);
					MC.Containers.delete(Container[0]);
					MC.Update.delete(Container[0])
					MC.ForceUpdate.delete(Container[0])
					MC.Refresh.delete(Container[0])
					KDClearContainer(Container[1]);
					MC.Mods.delete(Container[0]);
					MC.EndMods.delete(Container[0]);
				} else {
					if (refresh && (
						ent[0] == KinkyDungeonPlayer
						|| ent[0] == KDSpeakerNPC
						|| ent[0] == KDPreviewModel
						|| Math.random() < 0.01
					))
						// We only always refresh NPCs that are front and center, for optimization reasons
						MC.Update.delete(Container[0]);
				}
			}
		}

		
		ent[1].ContainersDrawn.clear();
	}
}

function KDCullSprites(): void {
	if (!KDlastCull.get(kdpixisprites)) KDlastCull.set(kdpixisprites, 0);
	let cull = CommonTime() > ((KDlastCull.get(kdpixisprites) || 0) + KDGetCullTime());
	//let containersToPurge = new Map();
	for (let sprite of kdpixisprites.entries()) {
		if (!kdSpritesDrawn.has(sprite[0]) || KDForceAllCull) {
			if (cull && !sprite[1].destroyed) {
				if (kdprimitiveparams.has(sprite[0])) kdprimitiveparams.delete(sprite[0]);
				kdpixisprites.delete(sprite[0]);
				delete sprite[1].filters;
				KDPurgeSpriteRelatedFilters(sprite[1]);
				if (sprite[1].removeChildren) sprite[1].removeChildren();
				if (sprite[1].destroy) {
					if (!sprite[1].destroyed) {
						if (sprite[1].clear) {sprite[1].clear(); sprite[1].removeFromParent(); sprite[1].destroy();}
						else sprite[1].destroy();
						/*if (sprite[1].parent) {
							if (!containersToPurge.get(sprite[1].parent)) {
								containersToPurge.set(sprite[1].parent, new Map());
							}
							containersToPurge.get(sprite[1].parent).set(sprite[1], true);
						} else {
							sprite[1].destroy();
						}*/
					}
				} else {
					if (sprite[1].removeFromParent) sprite[1].removeFromParent();
				}
			} else {
				sprite[1].visible = false;
			}
		}// else sprite[1].visible = true;
	}
	/*for (let entry of containersToPurge.entries()) {
		if (entry[0].children) {
			let newChildren = [];
			for (let child of entry[0].children) {
				if (!entry[1].get(child)) {
					newChildren.push(child);
				} else {
					child.oldparent = child.parent;
					child.parent = null;
				}
			}
			entry[0].children = newChildren;
		}

	}
	
	for (let entry of containersToPurge.entries()) {
		for (let child of entry[1].keys()) {
			child.destroy();
		}
	}*/
	if (cull) KDlastCull.set(kdpixisprites, CommonTime());
	if (cull) KDTickRTCache();
}
function KDCullSpritesList(list: Map<string, any>): void {
	if (!KDlastCull.get(list)) KDlastCull.set(list, 0);
	let cull = CommonTime() > ((KDlastCull.get(list) || 0) + KDGetCullTime());
	//let containersToPurge = new Map();
	for (let sprite of list.entries()) {
		if (!kdSpritesDrawn.has(sprite[0]) || KDForceAllCull) {
			if (cull && !sprite[1].destroyed) {
				//if (sprite[1].removeFromParent) sprite[1].removeFromParent();
				if (kdprimitiveparams.has(sprite[0])) kdprimitiveparams.delete(sprite[0]);
				list.delete(sprite[0]);
				delete sprite[1].filters;
				if (sprite[1].removeChildren) sprite[1].removeChildren();
				KDPurgeSpriteRelatedFilters(sprite[1]);
				if (sprite[1].destroy) {
					if (!sprite[1].destroyed) {
						if (sprite[1].clear)  {sprite[1].clear(); sprite[1].removeFromParent(); sprite[1].destroy();}
						else sprite[1].destroy();
						/*if (sprite[1].parent) {
							if (!containersToPurge.get(sprite[1].parent)) {
								containersToPurge.set(sprite[1].parent, new Map());
							}
							containersToPurge.get(sprite[1].parent).set(sprite[1], true);
						} else {
							sprite[1].destroy();
						}*/
					}
				} else {
					if (sprite[1].removeFromParent) sprite[1].removeFromParent();
				}
				

			} else sprite[1].visible = false;
		}// else sprite[1].visible = true;
	}
	
	/*for (let entry of containersToPurge.entries()) {
		if (entry[0].children) {
			let newChildren = [];
			for (let child of entry[0].children) {
				if (!entry[1].get(child)) {
					newChildren.push(child);
				} else {
					child.parent = null;
				}
			}
			entry[0].children = newChildren;
		}

	}
	
	for (let entry of containersToPurge.entries()) {
		for (let child of entry[1].keys()) {
			child.destroy();
		}
	}*/
	if (cull) KDlastCull.set(list, CommonTime());
}


function KDCullRTList(list: Map<string, PIXIRenderTexture>): void {
	let ct = CommonTime() - KDGetCullTime();
	for (let sprite of list.entries()) {
		if (!kdRTlastLookup.has(sprite[0])
			||
			ct > kdRTlastLookup.get(sprite[0])
	) {
			list.delete(sprite[0]);

			if (kdRTSpritecache.get(sprite[1])) {
				if (kdRTSpritecache.get(sprite[1]).destroy && !kdRTSpritecache.get(sprite[1]).destroyed)
					kdRTSpritecache.get(sprite[1]).destroy();
				kdRTSpritecache.delete(sprite[1]);
			}

			KDPurgeSpriteRelatedFilters(sprite[1]);
			kdRTlastLookup.delete(sprite[0]);
			sprite[1].destroy(true);
		}
	}
}

function KDCullTexList(list: Map<string, PIXITexture>): void {
	let ct = CommonTime() - KDGetCullTime();
	for (let sprite of list.entries()) {
		if (!kdTexlastLookup.has(sprite[0])
			||
			ct > kdTexlastLookup.get(sprite[0])
	) {
			list.delete(sprite[0]);
			kdTexlastLookup.delete(sprite[0]);
			KDPurgeSpriteRelatedFilters(sprite[1]);
			sprite[1].destroy(false);
		}
	}
}

interface KDButtonPressData {
	/** mouse or hotkey */
	source: string,
}

interface KDButtonParamData {
	Left: number,
	name: string,
	Top: number,
	Width: number,
	Height: number,
	enabled: boolean,
	func?: (bdata: KDButtonPressData) => boolean,
	priority: number,
	scrollfunc?: (amount: number) => void,
	hotkeyPress?: string, 
	contextMenu?: string,
	nonplayable?: boolean,
	hoverData?: any,
	onHover?: (button: KDButtonParamData) => void,
  Hover?: HoverObject
}
function KDHoverBlockedByHigher(name: string, priority: number = 100): boolean {
	let b = KDLastHoverButton;
	return !!b && b.name != name && (b.priority || 0) > priority
		&& MouseIn(b.Left, b.Top, b.Width, b.Height);
}

/** For most things use LastButtonsCache as buttons might not have been rendered yet this frame. Will lag a frame behind but eh. */
let KDButtonsCache: Record<string, KDButtonParamData> = {
};
let KDHoldButtonsCache: Record<string, KDButtonParamData> = {
};

let KDLastButtonsCache: Record<string, KDButtonParamData> = {
};
let KDLastHoldButtonsCache: Record<string, KDButtonParamData> = {
};
let KDBlockControlCache: Record<string, KDBlockControlArea> = {
};
let KDLastBlockControlCache: Record<string, KDBlockControlArea> = {
};

/**
 * Draws a button component
 * @param name - Name of the button element
 * @param enabled - Whether or not you can click on it
 * @param Left - Position of the component from the left of the canvas
 * @param Top - Position of the component from the top of the canvas
 * @param Width - Width of the component
 * @param Height - Height of the component
 * @param Label - Text to display in the button
 * @param Color - Color of the component
 * @param [Image] - URL of the image to draw inside the button, if applicable
 * @param [HoveringText] - Text of the tooltip, if applicable
 * @param [Disabled] - Disables the hovering options if set to true
 * @param [NoBorder] - Disables the border and stuff
 * @returns - Nothing
 */
function DrawButtonKD (
	name:		string,
	enabled:	boolean,
	Left:		number,
	Top:		number,
	Width:		number,
	Height:		number,
	Label:		string,
	Color:		string,
	Image?:		string,
	HoveringText?:	string,
	Disabled?:	boolean,
	NoBorder?:	boolean,
    Hover?:      HoverObject,
): void
{
	let params = {
		name,
		Left,
		Top,
		Width,
		Height,
		enabled,
		priority: 0,
        Hover
	};
	let hover = ((MouseX >= Left) && (MouseX <= Left + Width) && (MouseY >= Top) && (MouseY <= Top + Height) && !CommonIsMobile && !Disabled);
	if (hover && KDHoverBlockedByHigher(name, params.priority)) {Disabled = true; hover = false;}
	if (hover) {
		if (!KDCurrentHoverButton || ((params.priority || 0) > (KDCurrentHoverButton.priority || 0))) {
            KDCurrentHoverButton = params;
            KDCurrentHoverBox = params;
        }
		else {Disabled = true; hover = false;}
	}
	DrawButtonVis(Left, Top, Width, Height, Label, Color, Image, HoveringText, Disabled, NoBorder, undefined, undefined, undefined, undefined, undefined,undefined, name);
	KDButtonsCache[name] = params;
}




/**
 * Draws a button component that triggers each frame it is held
 * @param name - Name of the button element
 * @param func - Whether or not you can click on it
 * @param enabled - Whether or not you can click on it
 * @param Left - Position of the component from the left of the canvas
 * @param Top - Position of the component from the top of the canvas
 * @param Width - Width of the component
 * @param Height - Height of the component
 * @param Label - Text to display in the button
 * @param Color - Color of the component
 * @param [Image] - URL of the image to draw inside the button, if applicable
 * @param [HoveringText] - Text of the tooltip, if applicable
 * @param [Disabled] - Disables the hovering options if set to true
 * @param [NoBorder] - Disables border
 * @param [FillColor] - BG color
 * @param [FontSize] - Font size
 * @param [ShiftText] - Shift text to make room for the button
 * @param [options] - Additional options
 * @param [options.noTextBG] - Dont show text backgrounds
 * @param [options.alpha] - Dont show text backgrounds
 * @param [options.zIndex] - zIndex
 * @param [options.scaleImage] - zIndex
 * @param [options.centered] - centered
 * @param [options.centerText] - centered
 * @param [options.tint] - tint
 * @param [options.hotkey] - hotkey
 * @param [options.hotkeyPress] - hotkey
 * @param [options.filters] - filters
 * @returns - Whether or not the mouse is in the button
 */
function DrawHoldButtonKDExTo (
	Container: PIXIContainer,
	name:		string,
	func:		(bdata: any) => any,
	enabled:	boolean,
	Left:		number,
	Top:		number,
	Width:		number,
	Height:		number,
	Label:		string,
	Color:		string,
	Image?:		string,
	HoveringText?:	string,
	Disabled?:	boolean,
	NoBorder?:	boolean,
	FillColor?:	string,
	FontSize?:	number,
	ShiftText?:	boolean,
	options?:	any,
	priority: number = 0
): boolean
{
	let params = {
		name,
		Left,
		Top,
		Width,
		Height,
		enabled,
		func,
		priority: priority,
		hotkeyPress: options?.hotkeyPress,
		nonplayable: options?.nonplayable,
	};
	let hover = ((MouseX >= Left) && (MouseX <= Left + Width) && (MouseY >= Top) && (MouseY <= Top + Height) && !CommonIsMobile && !Disabled);
	if (hover && KDHoverBlockedByHigher(name, params.priority)) {Disabled = true; hover = false;}
	if (hover) {
		
		if (!KDCurrentHoverButton || ((params.priority || 0) > (KDCurrentHoverButton.priority || 0))) KDCurrentHoverButton = params;
		else Disabled = true;
	}
	DrawButtonVisTo(Container, Left, Top, Width, Height, Label, Color, Image, HoveringText, Disabled, NoBorder, FillColor, FontSize, ShiftText, undefined, options?.zIndex, options, name);
	KDHoldButtonsCache[name] = params
	return MouseIn(Left,Top,Width,Height);
}



/**
 * Draws a button component
 * @param name - Name of the button element
 * @param func - Whether or not you can click on it
 * @param enabled - Whether or not you can click on it
 * @param Left - Position of the component from the left of the canvas
 * @param Top - Position of the component from the top of the canvas
 * @param Width - Width of the component
 * @param Height - Height of the component
 * @param Label - Text to display in the button
 * @param Color - Color of the component
 * @param [Image] - URL of the image to draw inside the button, if applicable
 * @param [HoveringText] - Text of the tooltip, if applicable
 * @param [Disabled] - Disables the hovering options if set to true
 * @param [NoBorder] - Disables border
 * @param [FillColor] - BG color
 * @param [FontSize] - Font size
 * @param [ShiftText] - Shift text to make room for the button
 * @param [options] - Additional options
 * @param [options.noTextBG] - Dont show text backgrounds
 * @param [options.alpha] - Dont show text backgrounds
 * @param [options.zIndex] - zIndex
 * @param [options.scaleImage] - zIndex
 * @param [options.centered] - centered
 * @param [options.centerText] - centered
 * @param [options.tint] - tint
 * @param [options.hotkey] - hotkey
 * @param [options.hotkeyPress] - hotkey
 * @param [options.filters] - filters
 * @returns - Whether or not the mouse is in the button
 */
function DrawButtonKDEx (
	name:		string,
	func:		(bdata: any) => any,
	enabled:	boolean,
	Left:		number,
	Top:		number,
	Width:		number,
	Height:		number,
	Label:		string,
	Color:		string,
	Image?:		string | string[],
	HoveringText?:	string,
	Disabled?:	boolean,
	NoBorder?:	boolean,
	FillColor?:	string,
	FontSize?:	number,
	ShiftText?:	boolean,
	options?:	ButtonOptions,
  	Hover?:      HoverObject,
): boolean
{
	let params = {
		name,
		Left,
		Top,
		Width,
		Height,
		enabled,
		func,
		priority: (options?.zIndex || 100),
		hotkeyPress: options?.hotkeyPress,
		hoverData: options?.hoverData,
		onHover: options?.onHover,
		nonplayable: options?.nonplayable,
    Hover,
	};
	let hover = ((MouseX >= Left) && (MouseX <= Left + Width) && (MouseY >= Top) && (MouseY <= Top + Height) && !Disabled);
	if (hover && KDHoverBlockedByHigher(name, params.priority)) {Disabled = true; hover = false;}
	if (hover) {
		if (!KDCurrentHoverButton || ((params.priority || 0) > (KDCurrentHoverButton.priority || 0))) {
            KDCurrentHoverButton = params;
            KDCurrentHoverBox = params;
        }
		else {Disabled = true; hover = false;}
	}
	if (!options?.invisible)
		DrawButtonVis(Left, Top, Width,
			Height, Label, Color,
			Image, HoveringText, Disabled,
			NoBorder, FillColor,
			FontSize, ShiftText, undefined,
			options?.zIndex, options, name);
	else if (hover && !CommonIsMobile && !options?.noblockplayable) KDButtonHovering = 2;
	KDButtonsCache[name] = params
	if (hover && options?.onHover) options.onHover(params);
	return MouseIn(Left,Top,Width,Height);
}

type BackNextButtonOptions = ButtonOptions & {
	/// hotkey for the back (left) half
	hotkeyPressLeft?: string;
	/// hotkey for the next (right) half
	hotkeyPressRight?: string;
};

/**
 * DrawBackNextButtonVis but with buttons
 * halves are each an individual button
 * @param name - buttons are registered as name + "--back" and name + "--next", dashes to avoid accidental collisions with other _back or _next
 * @param func - dir -1 for back (left) and 1 for next (right)
 * @param [options.hotkeyPressLeft] - hotkey for back
 * @param [options.hotkeyPressRight] - hotkey for next
 */
function DrawBackNextButtonKDEx (
	name:		string,
	func:		(dir: number, bdata: any) => any,
	enabled:	boolean,
	Left:		number,
	Top:		number,
	Width:		number,
	Height:		number,
	Label:		string,
	Color:		string,
	Image?:		string,
	BackText?:	() => string,
	NextText?:	() => string,
	Disabled?:	boolean,
	ArrowWidth?:	number,
	NoBorder?:	boolean,
	options?:	BackNextButtonOptions,
): boolean
{
	if (ArrowWidth == null || ArrowWidth > Width / 2) ArrowWidth = Width / 2;

	DrawBackNextButtonVis(Left, Top, Width, Height, Label, Color, Image,
		BackText, NextText, Disabled, ArrowWidth, NoBorder, options);

	DrawButtonKDEx(name + "--back", (bdata) => func(-1, bdata), enabled && !Disabled,
		Left, Top, ArrowWidth, Height, "", Color, undefined, undefined, Disabled, true,
		undefined, undefined, undefined, {
			zIndex: options?.zIndex,
			hotkeyPress: options?.hotkeyPressLeft,
			nonplayable: options?.nonplayable,
			invisible: true,
		});
	DrawButtonKDEx(name + "--next", (bdata) => func(1, bdata), enabled && !Disabled,
		Left + Width - ArrowWidth, Top, ArrowWidth, Height, "", Color, undefined, undefined, Disabled, true,
		undefined, undefined, undefined, {
			zIndex: options?.zIndex,
			hotkeyPress: options?.hotkeyPressRight,
			nonplayable: options?.nonplayable,
			invisible: true,
		});

	return MouseIn(Left, Top, Width, Height);
}

let KDTooltipZ = 115;
let KDTooltipPadX = 16;
let KDTooltipPadY = 10;

function KDRenderMouseTooltip(button: KDButtonParamData) {
	if (button.hoverData) {
		let ttwidth = button.hoverData.width || 900;
		let ttheight = button.hoverData.height || 100;
		let offsets = KDGetBoxShiftOffset(MouseX - ttwidth/2, MouseY - ttheight/2, ttwidth, ttheight);
		let size = RetDrawTextFitKD(button.hoverData.text,
			MouseX + offsets.x, MouseY + offsets.y - ttheight/2, ttwidth,
			KDBaseWhite, undefined, undefined, "center", KDTooltipZ + .1);
		size.x += KDTooltipPadX;
		size.y += KDTooltipPadY;
		FillRectKD(kdcanvas, kdpixisprites, "tooltipbox_" + button.name, {
			Color: KDBaseDarkGrey,
			alpha: 0.95,
			Left: MouseX + offsets.x - size.x/2,
			Top: MouseY + offsets.y - ttheight/2 - size.y/2,
			Width: size.x,
			Height: size.y,
			zIndex: KDTooltipZ,
		})
		
	}
}


/**
 * Draws a button component
 * @param name - Name of the button element
 * @param func - Whether or not you can click on it
 * @param enabled - Whether or not you can click on it
 * @param Left - Position of the component from the left of the canvas
 * @param Top - Position of the component from the top of the canvas
 * @param Width - Width of the component
 * @param Height - Height of the component
 * @param Label - Text to display in the button
 * @param Color - Color of the component
 * @param [Image] - URL of the image to draw inside the button, if applicable
 * @param [HoveringText] - Text of the tooltip, if applicable
 * @param [Disabled] - Disables the hovering options if set to true
 * @param [NoBorder] - Disables border
 * @param [FillColor] - BG color
 * @param [FontSize] - Font size
 * @param [ShiftText] - Shift text to make room for the button
 * @param [options] - Additional options
 * @param [options.noTextBG] - Dont show text backgrounds
 * @param [options.alpha] - Dont show text backgrounds
 * @param [options.zIndex] - zIndex
 * @param [options.scaleImage] - zIndex
 * @param [options.centered] - centered
 * @param [options.centerText] - centered
 * @param [options.tint] - tint
 * @param [options.hotkey] - hotkey
 * @param [options.hotkeyPress] - hotkey
 * @param [options.filters] - filters
 * @returns - Whether or not the mouse is in the button
 */
function DrawButtonKDExContext (
	name:		string,
	contextMenu: string,
	func:		(bdata: any) => any,
	enabled:	boolean,
	Left:		number,
	Top:		number,
	Width:		number,
	Height:		number,
	Label:		string,
	Color:		string,
	Image?:		string | string[],
	HoveringText?:	string,
	Disabled?:	boolean,
	NoBorder?:	boolean,
	FillColor?:	string,
	FontSize?:	number,
	ShiftText?:	boolean,
	options?:	any,
): boolean
{

	let params = {
		name,
		Left,
		Top,
		Width,
		Height,
		enabled,
		func,
		priority: (options?.zIndex || 100),
		hotkeyPress: options?.hotkeyPress,
		contextMenu: contextMenu,
		hoverData: options?.hoverData,
		onHover: options?.onHover,
		nonplayable: options?.nonplayable,
	};
	let hover = ((MouseX >= Left) && (MouseX <= Left + Width) && (MouseY >= Top) && (MouseY <= Top + Height) && !CommonIsMobile && !Disabled);
	if (hover && KDHoverBlockedByHigher(name, params.priority)) {Disabled = true; hover = false;}
	if (hover) {
		
		if (!KDCurrentHoverButton || ((params.priority || 0) > (KDCurrentHoverButton.priority || 0))) KDCurrentHoverButton = params;
		else Disabled = true;
	}
	DrawButtonVis(Left, Top, Width, Height, Label, Color, Image, HoveringText, Disabled, NoBorder, FillColor, FontSize, ShiftText, undefined, options?.zIndex, options, name);
	KDButtonsCache[name] = params;
	if (hover && options?.onHover) options.onHover(params);
	return MouseIn(Left,Top,Width,Height);
}



/**
 * Draws a button component
 * @param name - Name of the button element
 * @param func - Whether or not you can click on it
 * @param enabled - Whether or not you can click on it
 * @param Left - Position of the component from the left of the canvas
 * @param Top - Position of the component from the top of the canvas
 * @param Width - Width of the component
 * @param Height - Height of the component
 * @param Label - Text to display in the button
 * @param Color - Color of the component
 * @param [Image] - URL of the image to draw inside the button, if applicable
 * @param [HoveringText] - Text of the tooltip, if applicable
 * @param [Disabled] - Disables the hovering options if set to true
 * @param [NoBorder] - Disables border
 * @param [FillColor] - BG color
 * @param [FontSize] - Font size
 * @param [ShiftText] - Shift text to make room for the button
 * @param [options] - Additional options
 * @param [options.noTextBG] - Dont show text backgrounds
 * @param [options.alpha] - Dont show text backgrounds
 * @param [options.zIndex] - zIndex
 * @param [options.scaleImage] - zIndex
 * @param [options.centered] - centered
 * @param [options.centerText] - centered
 * @param [options.tint] - tint
 * @param [options.hotkey] - hotkey
 * @param [options.hotkeyPress] - hotkey
 * @returns - Whether or not the mouse is in the button
 */
function DrawButtonKDExScroll (
	name:		string,
	scrollfunc:	(amount: number) => boolean | void,
	func:		(bdata: any) => boolean,
	enabled:	boolean,
	Left:		number,
	Top:		number,
	Width:		number,
	Height:		number,
	Label:		string,
	Color:		string,
	Image?:		string | string[],
	HoveringText?:	string,
	Disabled?:	boolean,
	NoBorder?:	boolean,
	FillColor?:	string,
	FontSize?:	number,
	ShiftText?:	boolean,
	options?:	any,
  Hover?:      HoverObject,
): boolean
{

	let params: KDButtonParamData = {
		name,
		Left,
		Top,
		Width,
		Height,
		enabled,
		func,
		priority: (options?.zIndex || 100),
		scrollfunc: scrollfunc,
		hotkeyPress: options?.hotkeyPress,
		hoverData: options?.hoverData,
		onHover: options?.onHover,
		nonplayable: options?.nonplayable,
    Hover,
	};
	let hover = ((MouseX >= Left) && (MouseX <= Left + Width) && (MouseY >= Top) && (MouseY <= Top + Height) && !CommonIsMobile && !Disabled);
	if (hover && KDHoverBlockedByHigher(name, params.priority)) {Disabled = true; hover = false;}
	if (hover) {
		if (!KDCurrentHoverButton || ((params.priority || 0) > (KDCurrentHoverButton.priority || 0))) {
            KDCurrentHoverButton = params;
            KDCurrentHoverBox = params;
        }
		else {Disabled = true; hover = false;}
	}
	DrawButtonVis(Left, Top, Width, Height, Label, Color, Image, HoveringText, Disabled, NoBorder, FillColor, FontSize, ShiftText, undefined, options?.zIndex, options, name);
	KDButtonsCache[name] = params
	if (hover && options?.onHover) options.onHover(params);
	return MouseIn(Left,Top,Width,Height);
}



/**
 * Draws a button component
 * @param name - Name of the button element
 * @param func - Whether or not you can click on it
 * @param enabled - Whether or not you can click on it
 * @param Left - Position of the component from the left of the canvas
 * @param Top - Position of the component from the top of the canvas
 * @param Width - Width of the component
 * @param Height - Height of the component
 * @param Label - Text to display in the button
 * @param Color - Color of the component
 * @param [Image] - URL of the image to draw inside the button, if applicable
 * @param [HoveringText] - Text of the tooltip, if applicable
 * @param [Disabled] - Disables the hovering options if set to true
 * @param [NoBorder] - Disables border
 * @param [FillColor] - BG color
 * @param [FontSize] - Font size
 * @param [ShiftText] - Shift text to make room for the button
 * @param [options] - Additional options
 * @param [options.noTextBG] - Dont show text backgrounds
 * @param [options.alpha] - Dont show text backgrounds
 * @param [options.zIndex] - zIndex
 * @param [options.scaleImage] - zIndex
 * @param [options.centered] - centered
 * @param [options.centerText] - centered
 * @param [options.tint] - tint
 * @param [options.hotkey] - hotkey
 * @param [options.hotkeyPress] - hotkey
 * @returns - Whether or not the mouse is in the button
 */
function DrawButtonKDExScrollTo (
	Container:	any,
	name:		string,
	scrollfunc:	(amount: number) => boolean | void,
	func:		(bdata: any) => boolean,
	enabled:	boolean,
	Left:		number,
	Top:		number,
	Width:		number,
	Height:		number,
	Label:		string,
	Color:		string,
	Image?:		string | string[],
	HoveringText?:	string,
	Disabled?:	boolean,
	NoBorder?:	boolean,
	FillColor?:	string,
	FontSize?:	number,
	ShiftText?:	boolean,
	options?:	any,
  Hover?:      HoverObject,
): boolean
{

	let params: KDButtonParamData = {
		name,
		Left,
		Top,
		Width,
		Height,
		enabled,
		func,
		priority: (options?.zIndex || 100),
		scrollfunc: scrollfunc,
		hotkeyPress: options?.hotkeyPress,
		hoverData: options?.hoverData,
		onHover: options?.onHover,
		nonplayable: options?.nonplayable,
    Hover,
	};
	let hover = ((MouseX >= Left) && (MouseX <= Left + Width) && (MouseY >= Top) && (MouseY <= Top + Height) && !CommonIsMobile && !Disabled);
	if (hover && KDHoverBlockedByHigher(name, params.priority)) {Disabled = true; hover = false;}
	if (hover) {
		if (!KDCurrentHoverButton || ((params.priority || 0) > (KDCurrentHoverButton.priority || 0))) {
            KDCurrentHoverButton = params;
            KDCurrentHoverBox = params;
        }
		else {Disabled = true; hover = false;}
	}
	DrawButtonVisTo(Container, Left, Top, Width, Height, Label, Color, Image, HoveringText, Disabled, NoBorder, FillColor, FontSize, ShiftText, undefined, options?.zIndex, options, name);
	KDButtonsCache[name] = params
	if (hover && options?.onHover) options.onHover(params);
	return MouseIn(Left,Top,Width,Height);
}

/**
 * Draws a button component
 * @param Container - Container to draw to
 * @param name - Name of the button element
 * @param func - Whether or not you can click on it
 * @param enabled - Whether or not you can click on it
 * @param Left - Position of the component from the left of the canvas
 * @param Top - Position of the component from the top of the canvas
 * @param Width - Width of the component
 * @param Height - Height of the component
 * @param Label - Text to display in the button
 * @param Color - Color of the component
 * @param [Image] - URL of the image to draw inside the button, if applicable
 * @param [HoveringText] - Text of the tooltip, if applicable
 * @param [Disabled] - Disables the hovering options if set to true
 * @param [NoBorder] - Disables border
 * @param [FillColor] - BG color
 * @param [FontSize] - Font size
 * @param [ShiftText] - Shift text to make room for the button
 * @param [options] - Additional options
 * @param [options.noTextBG] - Dont show text backgrounds
 * @param [options.alpha] - Dont show text backgrounds
 * @param [options.zIndex] - zIndex
 * @param [options.hotkey] - hotkey
 * @param [options.hotkeyPress] - hotkey
 * @param [options.unique] - This button is unique, so X and Y are not differentiators
 * @returns - Whether or not the mouse is in the button
 */
function DrawButtonKDExTo (
	Container:	any,
	name:		string,
	func:		(bdata: any) => boolean,
	enabled:	boolean,
	Left:		number,
	Top:		number,
	Width:		number,
	Height:		number,
	Label:		string,
	Color:		string,
	Image?:		string | string[],
	HoveringText?:	string,
	Disabled?:	boolean,
	NoBorder?:	boolean,
	FillColor?:	string,
	FontSize?:	number,
	ShiftText?:	boolean,
	options?:	any,
	priority = 0,
	Hover?: HoverObject,
): boolean
{
	let params = {
		name,
		Left,
		Top,
		Width,
		Height,
		enabled,
		func,
		priority: priority,//(options?.zIndex || 0),
		hotkeyPress: options?.hotkeyPress,
		hoverData: options?.hoverData,
		onHover: options?.onHover,
		Hover,
	};
	let hover = ((MouseX >= Left) && (MouseX <= Left + Width) && (MouseY >= Top) && (MouseY <= Top + Height) && !CommonIsMobile && !Disabled);
	if (hover && KDHoverBlockedByHigher(name, params.priority)) {Disabled = true; hover = false;}
	if (hover) {
		
		if (!KDCurrentHoverButton || ((params.priority || 0) > (KDCurrentHoverButton.priority || 0))) {
			KDCurrentHoverButton = params;
			KDCurrentHoverBox = params;
		}
		else {
			Disabled = true;
			hover = false;
		}
	}
	DrawButtonVisTo(Container, Left, Top, Width, Height, Label, Color, Image, HoveringText, Disabled, NoBorder, FillColor, FontSize, ShiftText, undefined, options?.zIndex, options, name);
	KDButtonsCache[name] = params;
	if (hover && options?.onHover) options.onHover(params);
	return MouseIn(Left,Top,Width,Height);
}

interface KDDeltaScrollEvent {
	deltaY: number,
	deltaX: number,
}

function KDMouseWheel (event: KDDeltaScrollEvent): void {
	if (!KDProcessButtonScroll(event.deltaY)) {
		// If we fail we dilate the buttons vertically
		if (KDProcessButtonScroll(event.deltaY, 15)) return;
	} else return;

	if (KDScrollScrollableLists(MouseX, MouseY, Math.sign(event.deltaY)
		* Math.ceil(Math.abs(event.deltaY / 100)))) return;
	if (KDFunctionCycleTabScroll(event.deltaY)) return;
	if (KDFunctionRestraintIndexScroll(event.deltaY)) return;

	if (KDFunctionOptionsScroll(event.deltaY)) return;
	if (KDFunctionCollectionScroll(event.deltaY)) return;
	if (KDFunctionFacilitiesScroll(event.deltaY)) return;
	if (KDFunctionContainerScroll(event.deltaY)) return;
	if (KDFunctionDialogueScroll(event.deltaY)) return;
	if (KDFunctionPerksScroll(event.deltaY || event.deltaX)) return;
	if (KDFunctionQuestScroll(event.deltaY || event.deltaX)) return;
	if (KDFunctionMagicPageScroll(event.deltaY || event.deltaX)) return;
	if (KDFunctionMagicSpellPageScroll(event.deltaY || event.deltaX)) return;
	if (KDFunctionInventoryScroll(event.deltaY || event.deltaX)) return;
	if (KDFunctionMsgScroll(event.deltaY)) return;
	if (KDFunctionShopScroll(event.deltaY)) return;
	if (KDFunctionSpellPageScroll(event.deltaY || event.deltaX)) return;
	if (KDFunctionJourneyMapScroll(event.deltaY || event.deltaX)) return;
}


function KDFunctionCycleTabScroll(amount: number): boolean {
	if (KinkyDungeonState == "Game" && KinkyDungeonDrawState == "Game") {
		// Cycle if we are inspecting tooltip and click
		if (KDShowExtraTooltipMaxCycle > 0 && amount) {
			if (amount > 0) {
				KDShowExtraTooltipCycle = (KDShowExtraTooltipCycle + 1) % (KDShowExtraTooltipMaxCycle + 1);
				lastExtraTooltipCycleTimeAuto = CommonTime() + lastExtraTooltipCycleTimeAuto_ManualDelay;
			} else {
				KDShowExtraTooltipCycle--;
				if (KDShowExtraTooltipCycle < 0) {
					KDShowExtraTooltipCycle = KDShowExtraTooltipMaxCycle;
				}
				lastExtraTooltipCycleTimeAuto = CommonTime() + lastExtraTooltipCycleTimeAuto_ManualDelay;
			}
			return true;
		}
		return false;
	}
	return false;
}

function KDFunctionOptionsScroll(amount: number): boolean {
	if (KinkyDungeonState == "Toggles") {
		let index = KDToggleGroups.indexOf(KDToggleTab);
		if (amount > 0) {
			if (index >= 0) index += 1;
			if (index >= KDToggleGroups.length) index = 0;
		} else {
			if (index >= 0) index -= 1;
			if (index < 0) index = KDToggleGroups.length-1;
		}
		if (index >= 0)
			KDToggleTab = KDToggleGroups[index];
		return true;
	}
	return false;
}
function KDFunctionPerksScroll(amount: number): boolean {
	if (KinkyDungeonState == "Stats" || KinkyDungeonDrawState == "Perks2" ) {
		if (amount > 0) {
			KDClickButton("perks>");
		} else {
			KDClickButton("perks<");
		}
		return true;
	}
	return false;
}
function KDFunctionQuestScroll(amount: number): boolean {
	if (KinkyDungeonState == "Game" && KinkyDungeonDrawState == "Quest") {
		if (amount > 0) {
			KDClickButton("questDown");
		} else {
			KDClickButton("questUp");
		}
		return true;
	}
	return false;
}
function KDFunctionCollectionScroll(amount: number): boolean {
	if (KinkyDungeonState == "Game" && (KinkyDungeonDrawState == "Collection" || KinkyDungeonDrawState == "Bondage")) {
		if (amount > 0) {
			KDClickButton("collDOWN");
		} else {
			KDClickButton("collUP");
		}
		return true;
	}
	return false;
}
function KDFunctionFacilitiesScroll(amount: number): boolean {
	if (KinkyDungeonState == "Game" && KinkyDungeonDrawState == "Facilities") {
		if (amount > 0) {
			KDClickButton("facDown");
		} else {
			KDClickButton("facUp");
		}
		return true;
	}
	return false;
}
function KDFunctionContainerScroll(amount: number): boolean {
	if (KinkyDungeonState == "Game" && KinkyDungeonDrawState == "Container") {
		if (amount > 0) {
			KDClickButton("conDown");
		} else {
			KDClickButton("conUp");
		}
		return true;
	}
	return false;
}
function KDFunctionJourneyMapScroll(amount: number): boolean {
	if (KinkyDungeonState == "Game" && KinkyDungeonDrawState == "JourneyMap") {
		if (amount > 0) {
			KDClickButton("journeyDown");
		} else {
			KDClickButton("journeyUp");
		}
		return true;
	}
	return false;
}
function KDFunctionSpellPageScroll(amount: number): boolean {
	if (KinkyDungeonState == "Game" && KinkyDungeonDrawState == "Game" && !KDCurrentScrollableListHover) {
		if (amount > 0) {
			KDCycleSpellPage(false, true);
		} else {
			KDCycleSpellPage(true, true);
		}
		return true;
	}
	return false;
}
function KDFunctionMagicPageScroll(amount: number): boolean {
	if (KinkyDungeonState == "Game" && KinkyDungeonDrawState == "Magic" ) {
		if (amount > 0) {
			KDClickButton("magicnextpage");
		} else {
			KDClickButton("magiclastpage");
		}
		return true;
	}
	return false;
}
function KDFunctionMagicSpellPageScroll(amount: number): boolean {
	if (KinkyDungeonState == "Game" && KinkyDungeonDrawState == "MagicSpells") {
		if (MouseY < 225) {
			if (amount > 0) {
				KinkyDungeonCurrentSpellsPage += 1;
				if (KinkyDungeonCurrentSpellsPage >= KinkyDungeonLearnableSpells.length - 1) KinkyDungeonCurrentSpellsPage = KinkyDungeonLearnableSpells.length - 1;
			} else {
				KinkyDungeonCurrentSpellsPage -= 1;
				if (KinkyDungeonCurrentSpellsPage < 0) KinkyDungeonCurrentSpellsPage = 0;
			}
		}

		return true;
	}
	return false;
}
function KDFunctionInventoryScroll(amount: number): boolean {
	if (KinkyDungeonState == "Game" && KinkyDungeonDrawState == "Inventory" ) {
		if (amount > 0) {
			KDClickButton("invnextpage");
		} else {
			KDClickButton("invlastpage");
		}
		return true;
	}
	return false;
}
function KDFunctionMsgScroll(amount: number): boolean {
	if (KinkyDungeonState == "Game" && KinkyDungeonDrawState == "Game" && KinkyDungeonMessageToggle) {
		if (amount > 0) {
			KDClickButton("logscrolldown");
		} else {
			KDClickButton("logscrollup");
		}
		return true;
	}
	return false;
}
function KDFunctionRestraintIndexScroll(amount: number): boolean {
	if (KinkyDungeonState == "Game" && KinkyDungeonDrawState == "Game"
		//&& !KDCurrentScrollableListHover
		&& KinkyDungeonDrawStruggleHover && currentDrawnSG && currentDrawnSGLength) {
		KDScrollMovedStruggleItem = true
		if (amount > 0) {
			if ((KDStruggleGroupLinkIndex[currentDrawnSG.group] < currentDrawnSGLength - 1)) KDStruggleGroupLinkIndex[currentDrawnSG.group] += 1;
		} else {
			if ((KDStruggleGroupLinkIndex[currentDrawnSG.group] > 0)) KDStruggleGroupLinkIndex[currentDrawnSG.group] -= 1;
		}
		return true;
	}
	return false;
}
function KDFunctionDialogueScroll(amount: number): boolean {
	if (KinkyDungeonState == "Game" && KinkyDungeonDrawState == "Game" && KDGameData.CurrentDialog) {
		if (amount > 0) {
			KDClickButton("dialogueDOWN");
		} else {
			KDClickButton("dialogueUP");
		}
		return true;
	}
	return false;
}
function KDFunctionShopScroll(amount: number): boolean {
	if (KinkyDungeonState == "Game" && KinkyDungeonDrawState == "Game" && KinkyDungeonTargetTile?.Type == "Shrine" && KinkyDungeonTargetTile.Name == "Commerce") {
		if (amount < 0) {
			KinkyDungeonShopIndex = (KinkyDungeonShopIndex + 1) % KDMapData.ShopItems.length;
			KDShopBuyConfirm = false;
			return true;
		} else {
			KinkyDungeonShopIndex = KinkyDungeonShopIndex - 1;
			if (KinkyDungeonShopIndex < 0) KinkyDungeonShopIndex = KDMapData.ShopItems.length - 1;
			KDShopBuyConfirm = false;
			return true;
		}
	}
	return false;
}


function KDProcessButtonScroll(amount: number, padV: number = 0): boolean {
	let buttons = [];
	for (let button of Object.entries(KDButtonsCache)) {
		if (button[1].enabled && button[1].scrollfunc) {
			if (MouseInKD(button[0], 0, padV)) {
				buttons.push(button[1]);
			}
		}
	}
	for (let button of Object.entries(KDHoldButtonsCache)) {
		if (button[1].enabled && button[1].scrollfunc) {
			if (MouseInKD(button[0], 0, padV)) {
				buttons.push(button[1]);
			}
		}
	}
	if (buttons.length > 0) {
		buttons = buttons.sort((a, b) => {return b.priority - a.priority;});
		buttons[0].scrollfunc(amount);
		return true;
	}


	return false;
}

function KDProcessButtons() {
	//KDFocusControls = "";
	let buttons = [];
	for (let button of Object.entries(KDButtonsCache)) {
		if (button[1].enabled && button[1].func) {
			if (MouseInKD(button[0])) {
				buttons.push(button[1]);
			}
		}
	}
	if (buttons.length > 0) {
		buttons = buttons.sort((a, b) => {return (b.priority || 0) - (a.priority || 0);});
		return buttons[0].func({
			source: "mouse",
			button: buttons[0],
		});
	}

	return false;
}
function KDProcessHoldButtons() {
	//KDFocusControls = "";
	let buttons = [];
	for (let button of Object.entries(KDHoldButtonsCache)) {
		if (button[1].enabled && button[1].func) {
			if (MouseInKD(button[0])) {
				buttons.push(button[1]);
			}
		}
	}
	if (buttons.length > 0) {
		buttons = buttons.sort((a, b) => {return b.priority - a.priority;});
		return buttons[0].func({
			source: "mouse",
			button: buttons[0],
		});
	}

	return false;
}

/**
 * Buttons are clickable one frame later, please factor this in to UI design (especially when enforcing validation)
 */
function KDClickButton(name: string, source: string = "hotkey", key: string = ""): boolean {
	let button = KDButtonsCache[name] || KDLastButtonsCache[name];
	if (button && button.enabled) {
		if (button.hotkeyPress == KinkyDungeonKeySkip[0]) {
			KinkyDungeonGameKey.keyPressed[9] = false;
		}
		return button.func({
			source: source
		});
	}
	return false;
}
/**
 * Buttons are clickable one frame later, please factor this in to UI design (especially when enforcing validation)
 */
function KDHoldButton(name: string, source: string = "hotkey", key: string = ""): boolean {
	let button = KDHoldButtonsCache[name] || KDLastHoldButtonsCache[name];
	if (button && button.enabled) {
		return button.func({
			source: source
		});
	}
	return false;
}

function MouseInKD(name: string, padX: number = 0, padV: number = 0) {
	let button = KDButtonsCache[name] || KDHoldButtonsCache[name];
	if (button && button.enabled) {
		return MouseIn(button.Left - padX, button.Top - padV, button.Width + 2*padX, button.Height + 2*padV);
	}
	return false;
}

function KinkyDungeonGetTraitsCount() {
	return Array.from(KinkyDungeonStatsChoice.keys()).filter((element) => {return !element.includes('arousalMode');}).length;
}

function KDSendTrait(_trait) {
	// Banish Google
}

function KDSendSpell(_spell) {
	// Banish Google
}

function KDSendSpellCast(_spell) {
	// Banish Google
}
function KDSendWeapon(_weapon) {
	// Banish Google
}

// @ts-ignore
function KDSendStatus(_type, _data?, _data2?) {
	// Banish Google from existence
}
// @ts-ignore
function KDSendEvent(_type) {
	// Banish Google from existence
}

function KinkyDungeonLoadStats() {
	KinkyDungeonStatsChoice = new Map();
	KDReloadChallenge();
	KDUpdatePlugSettings(false);
	let statsChoice = localStorage.getItem('KinkyDungeonStatsChoice' + KinkyDungeonPerksConfig);
	if (statsChoice) {
		let statsArray = JSON.parse(statsChoice);
		if (statsArray) {
			for (let s of statsArray) {
				if (!kdSpecialModePerks.includes(s) && KinkyDungeonStatsPresets[s] && KDValidatePerk(KinkyDungeonStatsPresets[s]))
					KinkyDungeonStatsChoice.set(s, true);
			}
		}
	}
	KDUpdatePlugSettings(true, false);
}

let KinkyDungeonGameFlag = false;




function KDInitializeJourney(Journey: string, Level: number = 0) {
	KDCurrentWorldSlot = {x: 0, y: Level || 0};
	KDWorldMap = {};

	InitPersistentGen();

	let newIndex: string[] = [];

	if (Journey != undefined)
		KDGameData.Journey = Journey;

	if (KDGameData.Journey == "Random") {

		// https://stackoverflow.com/questions/2450954/how-to-randomize-shuffle-a-javascript-array
		let randList = [...KDDefaultJourney, ...KDDefaultAlt];
		for (let i = randList.length - 1; i >= 0; i--) {
			let j = Math.floor(KDRandom() * (i + 1));
			let temp = randList[i];
			randList[i] = randList[j];
			randList[j] = temp;
		}
		for (let i = 0; i < KDDefaultJourney.length; i++) {
			newIndex.push(randList[i]);
		}
	} else if (KDGameData.Journey == "Harder") {
		for (let i = 0; i < KDDefaultJourney.length; i++) {
			//newIndex[KDDefaultAlt[i]] = KDDefaultJourney[i];
			newIndex = [...KDDefaultAlt];
		}
	} else if (KDGameData.Journey == "Explorer") {
		newIndex = [...KDDefaultJourney];
		newIndex[0] = 'jng';
		newIndex[1] = 'grv';
		newIndex[2] = 'tmp';
		newIndex[3] = 'ore';
		newIndex[4] = 'bel';
	} else if (KDGameData.Journey == "Doll") {
		newIndex = [...KDDefaultJourney];
		newIndex[0] = 'bel';
		newIndex[1] = 'bel';
		newIndex[2] = 'bel';
		newIndex[3] = 'cry';
		newIndex[4] = 'cat';
	} else if (KDGameData.Journey == "Temple") {
		newIndex = [...KDDefaultJourney];
		newIndex[0] = 'tmp';
		newIndex[1] = 'lib';
		newIndex[2] = 'tmb';
		newIndex[3] = 'cat';
		newIndex[4] = 'jng';
	} else if (KDGameData.Journey == "Test") {
		newIndex = [...KDDefaultJourney];
		newIndex[0] = 'bel';
	} else {
		newIndex = [...KDDefaultJourney];
	}

	KDGameData.JourneyProgression = newIndex;

	KinkyDungeonMapIndex = {};

	for (let map of KDDefaultJourney) {
		KinkyDungeonMapIndex[map] = map;
	}
	for (let map of KDDefaultAlt) {
		KinkyDungeonMapIndex[map] = map;
	}


	// Option to shuffle the dungeon types besides the initial one (graveyard)
	/*

		let newIndex = {};

		for (let map of KDDefaultJourney) {
			newIndex[map] = map;
		}
		for (let map of KDDefaultAlt) {
			newIndex[map] = map;
		}

		if (Journey)
			KDGameData.Journey = Journey;

	if (KDGameData.Journey == "Random") {

		// https://stackoverflow.com/questions/2450954/how-to-randomize-shuffle-a-javascript-array
		let randList = Array.from(Object.keys(newIndex));
		for (let i = randList.length - 1; i >= 0; i--) {
			let j = Math.floor(KDRandom() * (i + 1));
			let temp = randList[i];
			randList[i] = randList[j];
			randList[j] = temp;
		}
		let ii = 0;
		for (let index of Object.keys(newIndex)) {
			newIndex[index] = randList[ii];
			ii++;
		}

	} else if (KDGameData.Journey == "Harder") {
		for (let i = 0; i < KDDefaultJourney.length; i++) {
			newIndex[KDDefaultAlt[i]] = KDDefaultJourney[i];
			newIndex[KDDefaultJourney[i]] = KDDefaultAlt[i];
		}
	} else if (KDGameData.Journey == "Explorer") {
		newIndex.grv = 'jng';
		newIndex.tmb = 'cry';
		newIndex.cat = 'grv';
		newIndex.lib = 'cat';
		newIndex.jng = 'tmp';
		newIndex.cry = 'lib';
		newIndex.tmp = 'ore';
		newIndex.ore = 'tmb';
		newIndex.bel = 'bel';
	} else if (KDGameData.Journey == "Doll") {
		newIndex.grv = 'bel';
		newIndex.tmb = 'tmp';
		newIndex.cat = 'bel';
		newIndex.lib = 'ore';
		newIndex.jng = 'bel';
		newIndex.cry = 'lib';
		newIndex.tmp = 'cry';
		newIndex.ore = 'tmb';
		newIndex.bel = 'cat';
	} else if (KDGameData.Journey == "Temple") {
		newIndex.grv = 'tmp';
		newIndex.tmb = 'ore';
		newIndex.cat = 'lib';
		newIndex.lib = 'ore';
		newIndex.jng = 'tmb';
		newIndex.cry = 'bel';
		newIndex.tmp = 'cat';
		newIndex.ore = 'cry';
		newIndex.bel = 'jng';
	} else if (KDGameData.Journey == "Test") {
		newIndex.grv = 'bel';
		newIndex.tmb = 'bel';
	}

	KinkyDungeonMapIndex = newIndex;
	*/



	KDInitJourneyMap(Level);
}



function KDCommitKeybindings() {
	KinkyDungeonKey = [KinkyDungeonKeybindings.Up, KinkyDungeonKeybindings.Left, KinkyDungeonKeybindings.Down, KinkyDungeonKeybindings.Right, KinkyDungeonKeybindings.UpLeft, KinkyDungeonKeybindings.UpRight, KinkyDungeonKeybindings.DownLeft, KinkyDungeonKeybindings.DownRight]; // WASD
	KinkyDungeonGameKey.KEY_UP = (KinkyDungeonKeybindings.Up);
	KinkyDungeonGameKey.KEY_DOWN = (KinkyDungeonKeybindings.Down);
	KinkyDungeonGameKey.KEY_LEFT = (KinkyDungeonKeybindings.Left);
	KinkyDungeonGameKey.KEY_RIGHT = (KinkyDungeonKeybindings.Right);
	KinkyDungeonGameKey.KEY_UPLEFT = (KinkyDungeonKeybindings.UpLeft);
	KinkyDungeonGameKey.KEY_DOWNLEFT = (KinkyDungeonKeybindings.DownLeft);
	KinkyDungeonGameKey.KEY_UPRIGHT = (KinkyDungeonKeybindings.UpRight);
	KinkyDungeonGameKey.KEY_DOWNRIGHT = (KinkyDungeonKeybindings.DownRight);

	//let KinkyDungeonKeyNumpad = [56, 52, 50, 54, 55, 57, 49, 51]; // Numpad
	KinkyDungeonKeyTab = [
		KinkyDungeonKeybindings.Tab1,
		KinkyDungeonKeybindings.Tab2,
		KinkyDungeonKeybindings.Tab3,
		KinkyDungeonKeybindings.Tab4,
		KinkyDungeonKeybindings.Tab5,
	],
	KinkyDungeonKeySpell = [
		KinkyDungeonKeybindings.Spell1,
		KinkyDungeonKeybindings.Spell2,
		KinkyDungeonKeybindings.Spell3,
		KinkyDungeonKeybindings.Spell4,
		KinkyDungeonKeybindings.Spell5,
		KinkyDungeonKeybindings.Spell6,
		KinkyDungeonKeybindings.Spell7,
		KinkyDungeonKeybindings.Spell8,
		KinkyDungeonKeybindings.Spell9,
		KinkyDungeonKeybindings.Spell0,
	]; // ! @ #
	KinkyDungeonKeyUpcast = [KinkyDungeonKeybindings.Upcast, KinkyDungeonKeybindings.UpcastCancel];
	KinkyDungeonKeyWait = [KinkyDungeonKeybindings.Wait];
	KinkyDungeonKeySkip = [KinkyDungeonKeybindings.Skip];
	KinkyDungeonKeyWeapon = [KinkyDungeonKeybindings.SpellWeapon]; // 8 (57)
	KinkyDungeonKeyMenu = [
		KinkyDungeonKeybindings.QInventory,
		KinkyDungeonKeybindings.Inventory,
		KinkyDungeonKeybindings.Magic,
		KinkyDungeonKeybindings.Log,
		KinkyDungeonKeybindings.Restart,
		KinkyDungeonKeybindings.Collection,
		/*KinkyDungeonKeybindings.Reputation,
		KinkyDungeonKeybindings.Quest,
		KinkyDungeonKeybindings.Collection,
		KinkyDungeonKeybindings.Facilities,
		KinkyDungeonKeybindings.JourneyMap,*/
	];
	KinkyDungeonKeyToggle = [
		KinkyDungeonKeybindings.MsgLog,
		KinkyDungeonKeybindings.Pass,
		KinkyDungeonKeybindings.Door,
		KinkyDungeonKeybindings.AStruggle,
		KinkyDungeonKeybindings.APathfind,
		KinkyDungeonKeybindings.AInspect,
		KinkyDungeonKeybindings.WaitInterrupt,
		KinkyDungeonKeybindings.MakeNoise,
		KinkyDungeonKeybindings.PlaySelf,
		KinkyDungeonKeybindings.Crouch,
		KinkyDungeonKeybindings.BulletTransparency,
		KinkyDungeonKeybindings.ToggleBuff,
		KinkyDungeonKeybindings.Status,
	];

	KinkyDungeonKeyMap = [KinkyDungeonKeybindings.Map, KinkyDungeonKeybindings.ZoomOut, KinkyDungeonKeybindings.ZoomIn];
	KinkyDungeonKeyEnter = [KinkyDungeonKeybindings.Enter];
	KinkyDungeonKeySpellPage = [KinkyDungeonKeybindings.SpellPage];
	KinkyDungeonKeySwitchWeapon = [KinkyDungeonKeybindings.SwitchWeapon, KinkyDungeonKeybindings.SwitchWeaponOffhand, KinkyDungeonKeybindings.SwitchWeaponOffhandPrevious, KinkyDungeonKeybindings.SwitchWeaponOffhandPrevious2];
	KinkyDungeonKeySprint = [KinkyDungeonKeybindings.Sprint];
	KinkyDungeonKeySwitchLoadout = [KinkyDungeonKeybindings.SwitchLoadout1, KinkyDungeonKeybindings.SwitchLoadout2, KinkyDungeonKeybindings.SwitchLoadout3];

	KinkyDungeonGameKey.KEY_WAIT = (KinkyDungeonKeybindings.Wait);
	KinkyDungeonGameKey.KEY_SKIP = (KinkyDungeonKeybindings.Skip);
}

let afterLoaded = false;

let KDGameSaveDBStoreName = "KinkyDungeonSave";

/**
 * Open a new database if it doesn't exist and give a db object that automatically increments when modifying stuff.
 * Returns a thenable with the database once it's open.
 */
function KinkyDungeonDBOpen(): Promise<IDBDatabase> {
	// Return a promise so we can guarantee the db is open!
	return new Promise<IDBDatabase>((res, _rej) => {
		// Open the KinkyDungeonSave DB, creating one if it doesn't already exist.
		const request = indexedDB.open(KDGameSaveDBStoreName); // Open without a version parameter to get the most current version.
		let db: IDBDatabase;

		// Whenever an update is made, increment the version number.
		request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
			// @ts-ignore
			db = event.target.result;
			if (!db.objectStoreNames.contains(KDGameSaveDBStoreName)) {
				db.createObjectStore(KDGameSaveDBStoreName, { autoIncrement: true });
			}
		};

		// Return the event results when it's successful
		request.onsuccess = (event: Event) => {
			db = (event.target as IDBOpenDBRequest).result;

			// Give back a db object so we can manipulate it.
			res(db);
		};

		// Throw an error if it breaks
		request.onerror = (event: Event) => {
			console.error("IndexedDB error");
			console.log(event);
			res(db);
		};
	});
}

/**
 * Save a game to the database.
 */
function KinkyDungeonDBSave(saveslot: number, gamecode?: string) {
	let save: string = undefined;
	if (saveslot == undefined) {
		console.error("Save slot is not defined");
		return; // This is an invalid call or the save slot has not been set.
	}

	let dbOpen = (save) => {
		// Get the savegame database
		KinkyDungeonDBOpen().then((db) => {
			// Create a transaction
			const transaction = db.transaction(KDGameSaveDBStoreName, "readwrite");
			const store = transaction.objectStore(KDGameSaveDBStoreName);
			const data = { content: save };
			const request = store.put(data, `save_${saveslot}`);

			request.onsuccess = () => {
				console.log(`Game saved to save_${saveslot}`, request.result);
			};
			request.onerror = () => {
				console.error("Could not add data to the store");
			};
			transaction.oncomplete = () => {
				db.close();
				return true;
			};
		});
	}
	if (gamecode == undefined) {
		// We are going to use the current game state as a save code.
		KinkyDungeonCompressSave(JSON.stringify(KinkyDungeonGenerateSaveData())).then((save) => {
			dbOpen(save);
		});
	}
	else {
		save = gamecode;
		dbOpen(save);
	}

	
}

/**
 * Load a game from the database - Returns a thenable with the gamedata string, false if nothing loaded.
 */
function KinkyDungeonDBLoad(saveslot: number): Promise<string | null> {
	return new Promise((res, _rej) => {
		if (saveslot == undefined) {
			console.error("Save slot is not defined");
			return; // This is an invalid call or the save slot has not been set.
		}

		// Get the savegame database
		KinkyDungeonDBOpen().then((db) => {
			// Create a transaction
			const transaction = db.transaction(KDGameSaveDBStoreName, "readonly");
			const store = transaction.objectStore(KDGameSaveDBStoreName);
			const request = store.get(`save_${saveslot}`);

			request.onsuccess = () => {
				if (request.result) {
					console.log(`Successfully loaded save game in slot ${saveslot}`);
					let outstring = Object.assign({}, request.result).content;
					res(outstring);
				}
				else {
					console.log(`Successfully loaded, but no save data present in slot ${saveslot}`);
					res(null);
				}
			};
			request.onerror = () => {
				console.error(`Could not fetch data in slot save_${saveslot}`);
				res(null);
			};
		});
	});
}

/**
 * Delete a saved game in a slot.
 */
function KinkyDungeonDBDelete(saveslot: number) {
	return new Promise((res, _rej) => {
		if (saveslot == undefined) {
			console.error("Save slot is not defined");
			return; // This is an invalid call or the save slot has not been set.
		}

		// Get the savegame database
		KinkyDungeonDBOpen().then((db) => {
			// Create a transaction
			const transaction = db.transaction(KDGameSaveDBStoreName, "readwrite");
			const store = transaction.objectStore(KDGameSaveDBStoreName);
			const request = store.delete(`save_${saveslot}`);

			request.onsuccess = () => {
				console.log(`Slot ${saveslot} deleted successfully`);
				res(true);
			};
			request.onerror = () => {
				console.error(`Error deleting slot ${saveslot}`);
				res(false);
			};
		});
	});
}

let LoadMenuCurrentSave: string;
let LoadMenuCurrentSlot: number;
let loadedsaveslots: string[] = [];
let loadedcloudsaveslots: string[] = [];
let loadedsaveNames: string[] = [];
let loadedsaveClasses: string[] = [];
let loadedsaveFloors: string[] = [];
let loadedsaveNG: string[] = [];
for (let i = 0; i < (saveSlotsPerPage*maxSaveSlotPages); i++) {
	loadedsaveslots.push(null);
	loadedsaveNames.push("");
	loadedsaveClasses.push("");
	loadedsaveFloors.push("");
	loadedsaveNG.push("");
}

let loadedSaveforPreview: KinkyDungeonSave = null;
let KDPreviewModel = null;
let KDSaveSlot = 1;

// Moved these to text doc -Ada

let ModelPreviewLoaded = false;
let KDDeleteSaveIndex = -1;
let KDUploadSaveIndex = null;
let KDLoadCloudGames = false;

let KDSlot0 = "";

let KDCloudLogintype = undefined;
let KDCloudLogintoken = undefined;
let KDCloudLoginiv = undefined;
let KDDiscordLoginname = undefined;
let KDDiscordLoginpfp = undefined;

// Load Menu function
function KDDrawLoadMenu() {
	let YYstart = 140;
	let YY = YYstart;
	let YYd = 74;
	YY = YYstart + 50;
	YYd = 80;
	let CombarXX = 520;
	let saveSlotXOffset = 100;
	let saveSlotWidth = 300;
	let slotPageBtnWidth = 64;
	// Save slots buttons
	DrawTextFitKD(TextGet("PlayGameWithCurrentCode"), 1250, YYstart - 70, 1000, KDBaseWhite, undefined, 40);
	if (KDENABLEDISCORDSYNC) {
		DrawButtonKDEx(TextGet("KDLocalSaves"), () => {
			KDLoadCloudGames = false;
			LoadMenuCurrentSlot = 0;
			loadedSaveforPreview = null;
			KDSaveSlot = null;
		}, true, CombarXX + 50, YYstart - 5, 150, 45, TextGet("KDLocalSaves"), KDBaseWhite, undefined, "")
		DrawButtonKDEx(TextGet("KDCloudSaves"), () => {
			KDLoadCloudGames = true;
			LoadMenuCurrentSlot = 0;
			loadedSaveforPreview = null;
			KDSaveSlot = null;
		}, true, CombarXX + 210, YYstart - 5, 150, 45, TextGet("KDCloudSaves"), KDBaseWhite, undefined, "")
	}

	

	DrawCheckboxKDEx(
		"LoadoverrideOF", () => {
			KDToggles.OverrideOutfit = !KDToggles.OverrideOutfit;
			KDSaveToggles();
			
			// Dress the KDPreviewModel
			ModelPreviewLoaded = false;
			KinkyDungeonDressModelPreview();
			return true;
		}, true, CombarXX + 20, YY + 165 + 375 + 19, 52, 52, 
		TextGet("KDToggleOverrideOutfitAbbr"), KDToggles.OverrideOutfit, false, KDTextWhite,
	undefined, {

	});

	

	DrawCheckboxKDEx(
		"LoadoverrideCo", () => {
			KDToggles.OverrideConsent = !KDToggles.OverrideConsent;
			KDSaveToggles();
			
			// Dress the KDPreviewModel
			ModelPreviewLoaded = false;
			KinkyDungeonDressModelPreview();
			return true;
		}, true, CombarXX + 20, YY + 165 + 375 + 25 + 58, 52, 52, 
		TextGet("KDToggleOverrideConsentAbbr"), KDToggles.OverrideConsent, false, KDTextWhite,
	undefined, {

	});


	if (!KDLoadCloudGames) {
		// Left button to switch to previous page
		DrawButtonKDEx(`PreviousPage`, (_bdata) => {
			// when on page 0 and going left, wrap over to last page
			currentSavePage = (currentSavePage - 1) < 0 ? maxSaveSlotPages - 1 : currentSavePage - 1;
			localStorage.setItem("KDCurrentSavePage", "" + currentSavePage);
			return true;
		}, true, CombarXX + saveSlotXOffset + (saveSlotWidth/2) - slotPageBtnWidth - 35, YYstart - 20, slotPageBtnWidth, slotPageBtnWidth, '<', "#ffffff");
		// page number / max pages displayed as text
		DrawTextFitKD(`${currentSavePage + 1}/${maxSaveSlotPages}`,
			CombarXX + saveSlotXOffset + (saveSlotWidth/2), YYstart+10, 80, "#ffffff", undefined, 35
		);
		// Right button to switch to next page
		DrawButtonKDEx(`NextPage`, (_bdata) => {
			// when on last page and going right, wrap to 0th page
			currentSavePage = (currentSavePage + 1) % maxSaveSlotPages;
			localStorage.setItem("KDCurrentSavePage", "" + currentSavePage);
			return true;
		}, true, CombarXX + saveSlotXOffset + (saveSlotWidth/2) + 35, YYstart - 20, slotPageBtnWidth, slotPageBtnWidth, '>', "#ffffff");

		let startSaveSlot = currentSavePage*saveSlotsPerPage + 1;
		let endSaveSlot = startSaveSlot + saveSlotsPerPage;
		for (let i = startSaveSlot; i < endSaveSlot; i++) {
			let num = (i);
			// Slot button
			let slot = i;
			let slotText = slot + ". " + (((loadedsaveNames[slot-1] ? loadedsaveNames[slot - 1] : "")
					+ (loadedsaveClasses[slot-1] ? TextGet("KDClassSaveLabel") + TextGet("KinkyDungeonStatMC_" + loadedsaveClasses[slot-1]) : "")
					+ (loadedsaveFloors[slot-1] ? TextGet("KDFloorSaveLabel") + loadedsaveFloors[slot-1] : "")
					+ (loadedsaveNG[slot-1] ? TextGet("KDNGSaveLabel") + loadedsaveNG[slot-1] : "")
				) || (TextGet("KDSaveSlotButton") + i));
			
			DrawButtonKDEx(TextGet("KDSaveSlotButton") + num, () => {
				console.log("Pressed button for save slot " + num);
				loadedSaveforPreview = null;
				LoadMenuCurrentSlot = num;
				LoadMenuCurrentSave = loadedsaveslots[num - 1];
				loadedSaveforPreview = KinkyDungeonLoadPreview(LoadMenuCurrentSave);

				let origSaveSlot = KDSaveSlot;
				KDSaveSlot = num;
				// @ts-ignore
				if (!loadedSaveforPreview.invalid) {
					// Dress the KDPreviewModel
					ModelPreviewLoaded = false;
					KinkyDungeonDressModelPreview();
				}

				KDConfirmDeleteSave = false; KinkyDungeonReplaceColorConfirm = -999; 


				return true;
			}, true, CombarXX + saveSlotXOffset, YY, saveSlotWidth, 64,
			 slotText, KDBaseWhite, "");
			// Selected arrow if the currently selected slot matches
			if (num == LoadMenuCurrentSlot) {
				DrawTextFitKD(`<--`, CombarXX + 430, YY + 35, 50, KDBaseWhite, undefined, 40);
			}
			// Delete button only if the slot has data
			if (loadedsaveslots[num - 1]) {
				DrawButtonKDEx("KDDeleteSlotButton" + i, (_b) => {
					if (!KDConfirmDeleteSave || KDDeleteSaveIndex != num) {
						KDConfirmDeleteSave = true;
                	if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/ClickError.ogg");
						KDDeleteSaveIndex = num;
					} else {
						KDConfirmDeleteSave = false; KinkyDungeonReplaceColorConfirm = -999; 
						KinkyDungeonDBDelete(num);
						loadedsaveslots[num - 1] = null;
					}
					return true;
				}, true,
				CombarXX + 15 - ((KDDeleteSaveIndex == num && KDConfirmDeleteSave) ? 100 + (Math.random() < 0.5 ? -1 : 1) : 0),
				YY - ((KDDeleteSaveIndex == num && KDConfirmDeleteSave) ? (Math.random() < 0.5 ? -1 : 1) : 0),
				64, 64, (KDDeleteSaveIndex == num && KDConfirmDeleteSave) ? "!" : "", KDBaseWhite, KinkyDungeonRootDirectory + "UI/X.png",
				undefined, undefined, undefined, undefined, 36, true, {
					centered: true,
				});
				if ((KDDeleteSaveIndex == num && KDConfirmDeleteSave)) {
					DrawTextFitKD(
						TextGet("KDDelete"),
						CombarXX + 42,
						YY + 32,
						120,
						KDBaseRed,
					);
				}
			// @ts-ignore
			} else if (LoadMenuCurrentSlot == -1 && loadedSaveforPreview && !loadedSaveforPreview?.invalid) {
				// Import button
				if (
					DrawButtonKDEx("KDImportSlotButton" + i, (_b) => {
						if (!loadedsaveslots[num - 1]) {
							loadedsaveslots[num - 1] = ElementValue("saveInputField");
							KinkyDungeonDBSave(num, newValue = loadedsaveslots[num - 1]);
							LoadMenuCurrentSlot = num;
						}
						return true;
					}, true,
					CombarXX + 15,
					YY,
					64, 64, "", KDBaseWhite, KinkyDungeonRootDirectory + "UI/Plus.png",
					undefined, undefined, undefined, undefined, 36, undefined, {
						centered: true,
					})
				) {
					DrawTextFitKD(
						TextGet("KDImport"),
						CombarXX + 5,
						YY + 32,
						300,
						KDBaseWhite,
						KDTextGray05,
						24, "right"
					);
				}
			}
			YY += YYd;
		}
	}

	// CLOUD GAMES
	else {
        for (let i = 1; i < 3; i++) {
            let num = (i);
			// make it show name
			let slot = i;
			let slotText = slot + ". " + (((loadedsaveNames[slot-1] ? loadedsaveNames[slot - 1] : "")
					+ (loadedsaveClasses[slot-1] ? TextGet("KDClassSaveLabel") + TextGet("KinkyDungeonStatMC_" + loadedsaveClasses[slot-1]) : "")
					+ (loadedsaveFloors[slot-1] ? TextGet("KDFloorSaveLabel") + loadedsaveFloors[slot-1] : "")
					+ (loadedsaveNG[slot-1] ? TextGet("KDNGSaveLabel") + loadedsaveNG[slot-1] : "")
				) || (TextGet("KDSaveSlotButton") + i));
            DrawButtonKDEx(TextGet("KDSaveSlotButton") + num, () => {
				// Slot button
                console.log("Pressed button for save slot " + num);
                loadedSaveforPreview = null;
                LoadMenuCurrentSlot = num;
                LoadMenuCurrentSave = loadedcloudsaveslots[num - 1];
                loadedSaveforPreview = KinkyDungeonLoadPreview(LoadMenuCurrentSave);
				let origSaveSlot = KDSaveSlot;
				KDSaveSlot = num;
				// @ts-ignore
                if (!loadedSaveforPreview.invalid) {
					// Dress the KDPreviewModel
                    ModelPreviewLoaded = false;
                    KinkyDungeonDressModelPreview();
                }
                KDConfirmDeleteSave = false; KinkyDungeonReplaceColorConfirm = -999; 
                KDConfirmUpload = false;
                return true;
            }, true, CombarXX + 160, YY, 240, 64, 
			slotText, KDBaseWhite, "");
			// Selected arrow if the currently selected slot matches
            if (num == LoadMenuCurrentSlot) {
                DrawTextFitKD(`<--`, CombarXX + 430, YY + 35, 50, KDBaseWhite, undefined, 40);
            }
			// Delete button only if the slot has data
            if (loadedcloudsaveslots[num - 1]) {
                DrawButtonKDEx("KDDeleteSlotButton" + i, (_b) => {
                    if (!KDConfirmDeleteSave || KDDeleteSaveIndex != num) {
                        KDConfirmDeleteSave = true;
                	if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/ClickError.ogg");
                        KDDeleteSaveIndex = num;
                    }
                    else {
                        KDConfirmDeleteSave = false; KinkyDungeonReplaceColorConfirm = -999; 
                        KinkyDungeonDBDelete(num * -1);
						// @ts-ignore
                        localStorage.setItem(`KDCloudLastSync${i - 1}`, 10)
                        loadedcloudsaveslots[num - 1] = null;
                    }
                    return true;
                }, true, CombarXX + 15 - ((KDDeleteSaveIndex == num && KDConfirmDeleteSave) ? 100 + (Math.random() < 0.5 ? -1 : 1) : 0), YY - ((KDDeleteSaveIndex == num && KDConfirmDeleteSave) ? (Math.random() < 0.5 ? -1 : 1) : 0), 64, 64, (KDDeleteSaveIndex == num && KDConfirmDeleteSave) ? "!" : "", KDBaseWhite, KinkyDungeonRootDirectory + "UI/X.png", undefined, undefined, undefined, undefined, 36, true, {
                    centered: true,
                });
                if ((KDDeleteSaveIndex == num && KDConfirmDeleteSave)) {
                    DrawTextFitKD(TextGet("KDDelete"), CombarXX + 42, YY + 32, 120, KDBaseRed);
                }
                DrawButtonKDEx("KDUploadSlotButton" + i, (_b) => {
                    if (!KDConfirmUpload || KDUploadSaveIndex != num) {
                        KDConfirmUpload = true;
                	if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/ClickError.ogg");
                        KDUploadSaveIndex = num;
                    }
                    else {
                        KDConfirmUpload = false;
                        KDSaveGameToCloud(num - 1);
                    }
                    return true;
                }, true, CombarXX + 88 - ((KDUploadSaveIndex == num && KDConfirmUpload) ? + (Math.random() < 0.5 ? -1 : 1) : 0), YY - ((KDUploadSaveIndex == num && KDConfirmUpload) ? (Math.random() < 0.5 ? -1 : 1) : 0), 64, 64, (KDUploadSaveIndex == num && KDConfirmUpload) ? "!" : "", KDBaseWhite, KinkyDungeonRootDirectory + "UI/clouduploadicon.png", undefined, undefined, undefined, undefined, 36, true, {
                    centered: true,
                });
            }
			// @ts-ignore
            else if (LoadMenuCurrentSlot == -1 && loadedSaveforPreview && !loadedSaveforPreview?.invalid) {
                if (DrawButtonKDEx("KDImportSlotButtonCloud" + i, (_b) => {
                    if (!loadedcloudsaveslots[num - 1]) {
                        loadedcloudsaveslots[num - 1] = ElementValue("saveInputField");
                        KinkyDungeonDBSave(num * -1, newValue = loadedcloudsaveslots[num - 1]);
                        LoadMenuCurrentSlot = num;
                    }
                    return true;
                }, true, CombarXX + 15, YY, 64, 64, "", KDBaseWhite, KinkyDungeonRootDirectory + "UI/Plus.png", undefined, undefined, undefined, undefined, 36, undefined, {
                    centered: true,
                })) {
                    DrawTextFitKD(TextGet("KDImport"), CombarXX + 5, YY + 32, 300, KDBaseWhite, KDTextGray05, 24, "right");
                }
            }
            YY += YYd;
        }
		// @ts-ignore
        if ((KDCloudLogintoken != null) && (KDCloudLogintoken != undefined) && (KDCloudLogintoken != "null")) {
            DrawTextFitKD(TextGet("KDDiscordSigninText"), CombarXX + 250, YY + 120, 240, KDBaseWhite, undefined, 40);
            KDDraw(kdcanvas, kdpixisprites, "KDLoginPicture", KDDiscordLoginpfp, CombarXX + 45, YY + 85, 64, 64, undefined, { zIndex: 20 })
            KDDraw(kdcanvas, kdpixisprites, "KDLoginBorder", "Game/UI/circleborder.png", CombarXX + 45, YY + 85, 64, 64, undefined, { zIndex: 21 })

            DrawButtonKDEx(TextGet("KDSyncFromCloudButton"), () => {
                KDSyncCloudSaveGame();
            }, true, CombarXX + 15, YY, 385, 64, TextGet("KDSyncFromCloudButton"), KDBaseWhite, undefined, "")
        }
        else { // Draw a login button so they can login!
            DrawButtonKDEx(TextGet("KDLoginButton"), () => {
                KDLoginDiscord();
            }, true, CombarXX + 70, YY + 85, 280, 75, TextGet("KDLoginButton"), KDBaseWhite, undefined, "")
        }
        YY += YYd;
        YY += YYd;
    }
	// Pastebox for code
	ElementPosition("saveInputField", CombarXX + 215, YY + 145 - 33, 400, 300 - 85);
	let newValue = ElementValue("saveInputField");
	// Load from Code button
	DrawButtonKDEx("LoadFromCodeButton", () => {
		KinkyDungeonKeybindingsTemp = Object.assign({}, KinkyDungeonKeybindingsTemp);
		LoadMenuCurrentSlot = undefined;
		const decodeSrc = newValue || KDSlot0;
		const slotidx = !!newValue ? -1 : 0;

		if (decodeSrc) {
			loadedSaveforPreview = KinkyDungeonLoadPreview (decodeSrc);
			if (loadedSaveforPreview) {
				LoadMenuCurrentSlot = slotidx;
		}
			if (slotidx == 0) {
				LoadMenuCurrentSave = decodeSrc;
			}
		} else {
			loadedSaveforPreview = null;
			LoadMenuCurrentSlot = -1;
		}

		if (loadedSaveforPreview) {
			LoadMenuCurrentSave = newValue || KDSlot0;

			KDSaveSlot = 0;
			// @ts-ignore
			if (!loadedSaveforPreview.invalid) {
				// Dress the KDPreviewModel
				ModelPreviewLoaded = false;
				KinkyDungeonDressModelPreview();
			}

		}
		return true;
	}, true, CombarXX + 220, 880, 180, 64,
	TextGet((!newValue && KDSlot0) ?
		"LoadFromCodeButton0" :
		"LoadFromCodeButton"), KDBaseWhite, "");
	// Load from File button
	DrawButtonKDEx("LoadFromFileButton", () => {
		getFileInput(KDLoadSave);
		return true;
	}, true, CombarXX + 20, 880, 180, 64, TextGet("LoadFromFileButton"), KDBaseWhite, "");
	// Draw Save Slot details display
	FillRectKD(kdcanvas, kdpixisprites, "maintogglebg", {
		Left: CombarXX + 500,
		Top: YYstart - 10,
		Width: 900,
		Height: 700,
		Color: KDBaseBlack,
		LineWidth: 1,
		zIndex: -19,
		alpha: 0.3
	});
	DrawRectKD(kdcanvas, kdpixisprites, "maintogglebg2", {
		Left: CombarXX + 500,
		Top: YYstart - 10,
		Width: 900,
		Height: 700,
		Color: KDBaseBlack,
		LineWidth: 1,
		zIndex: -19,
		alpha: 0.9
	});
	// Save Slot Text
	if (LoadMenuCurrentSlot == -1) {
		DrawTextFitKD(TextGet("KDSaveFromCode"), CombarXX + 680, YYstart + 40, 400, KDBaseWhite, undefined, 40);
		DrawTextFitKD(`<--`, CombarXX + 430, YY + 180, 50, KDBaseWhite, undefined, 40);
	}
	else if (LoadMenuCurrentSlot != undefined) {
		DrawTextFitKD(`${TextGet("KDSaveSlotButton")}${LoadMenuCurrentSlot}`, CombarXX + 680, YYstart + 40, 400, KDBaseWhite, undefined, 40);
	}
	if (loadedSaveforPreview?.KDGameData) {
		// Player Name and Class
		DrawTextFitKD(loadedSaveforPreview.KDGameData.PlayerName, CombarXX + 680, YYstart + 630, 400, KDBaseWhite, undefined, 40);
		
		if (KDLanguagesThatShowPronoun.includes(TranslationLanguage))
			DrawTextFitKD(KDGetPronounLabel(loadedSaveforPreview.KDGameData.PlayerPronoun, loadedSaveforPreview.KDGameData),
				CombarXX + 680, YYstart + 650, 400, KDBaseWhite, undefined, 12);
		if (loadedSaveforPreview.KDGameData.Class)
			DrawTextFitKD(
				TextGet("KinkyDungeonStatMC_" + loadedSaveforPreview.KDGameData.Class),
				CombarXX + 680, YYstart + 670, 400, KDBaseWhite, undefined, 28);

		// Player Paper Doll
		if (ModelPreviewLoaded) {
			if (KDCurrentModels.get(KDPreviewModel))
				DrawCharacter(KDPreviewModel, CombarXX + 530, YYstart + 35, 0.6, 
			undefined, undefined, undefined, undefined, 
			100, true, undefined, "SaveModelPreview");

		}
		// New Game Text
		DrawTextFitKD(TextGet("KDSlotLocFormat")
			.replace("FLR", "" + loadedSaveforPreview.level)
			.replace("DGN", (loadedSaveforPreview.KDPersonalAlt
				&& loadedSaveforPreview.KDPersonalAlt[loadedSaveforPreview.KDGameData.RoomType]) ?
				KDGetLairName(loadedSaveforPreview.KDGameData.RoomType)
				: TextGet("DungeonName" + loadedSaveforPreview.checkpoint))
			+ ((loadedSaveforPreview.npp > 0) ? TextGet("KDSlotLocNG")
				.replace("AMNT", "" + loadedSaveforPreview.npp) : ""), CombarXX + 1100, YYstart + 40, 450, KDBaseWhite, undefined, 40);

		// Difficulty
		let difficultytext = "KDHardMode0";
		if (loadedSaveforPreview.hardmode == true) {
			difficultytext = "KDHardMode1";
		}
		if (loadedSaveforPreview.extrememode == true) {
			difficultytext = "KDHardMode2";
		}
		DrawTextFitKD(`${TextGet("KDJourney" + (loadedSaveforPreview.journey || "None"))}${TextGet(difficultytext)}`,
			CombarXX + 1100, YYstart + 90, 450, KDBaseWhite, undefined, 40);

		// Save Code Seed
		DrawTextFitKD(TextGet("KDMapSeed") + `${loadedSaveforPreview.seed}`, CombarXX + 1100, YYstart + 140, 400, KDBaseWhite, undefined, 40);

		if (loadedSaveforPreview.saveStat?.version && TestMode)
			DrawTextFitKD(loadedSaveforPreview.saveStat?.version,
				CombarXX + 1100, YYstart + 170, 400, KDBaseWhite, undefined, 24);



		// Draw misc challenge settings
		let challengeInfo = [""];
		let challengeheight = 0;
		let challengeIndex = 0;
		let challengeMaxPerRow = 2;

		challengeInfo[challengeheight] = challengeInfo[challengeIndex] + TextGet("KinkyDungeonSexyMode" + (loadedSaveforPreview.arousalMode ? "1" : "0"));
		challengeIndex++;

		if (loadedSaveforPreview.random) {
			if (challengeIndex >= challengeMaxPerRow) {
				challengeheight++;
				challengeInfo.push("");
			}
			if (challengeInfo[challengeheight]) challengeInfo[challengeheight] = challengeInfo[challengeheight] + ", ";
			challengeInfo[challengeheight] = challengeInfo[challengeheight] + TextGet("KinkyDungeonRandomMode1");
			challengeIndex++;
		}
		if (loadedSaveforPreview.savemode) {
			if (challengeIndex >= challengeMaxPerRow) {
				challengeheight++;
				challengeInfo.push("");
			}
			if (challengeInfo[challengeheight]) challengeInfo[challengeheight] = challengeInfo[challengeheight] + ", ";
			challengeInfo[challengeheight] = challengeInfo[challengeheight] + TextGet("KinkyDungeonSaveMode" + (loadedSaveforPreview.savemode ? "1" : "0"));
			challengeIndex++;
		}

		for (let i = 0; i <= challengeheight; i++) {
			DrawTextFitKD(challengeInfo[i], CombarXX + 1100,
				YYstart + 260 - (challengeheight + 1) * 20 + i * 40,
				400, KDBaseWhite, undefined, 32);
		}



		let itemOffset = 575;
		// Gold Held by the Player
		KDDraw(kdcanvas, kdpixisprites, "gold", KinkyDungeonRootDirectory + "Items/Gold.png",
			CombarXX + 880, YYstart + itemOffset, 100, 100, undefined, {
				zIndex: 90
			});
		DrawTextFitKD(`${loadedSaveforPreview.gold}`, CombarXX + 930, YYstart + itemOffset + 80, 200, KDBaseWhite, "#333333",
			24, undefined, 90);

		// Lockpicks held by the Player
		KDDraw(kdcanvas, kdpixisprites, "picks", KinkyDungeonRootDirectory + "Items/Pick.png",
			CombarXX + 970, YYstart + itemOffset, 100, 100, undefined, {
				zIndex: 90
			});
		DrawTextFitKD(`${loadedSaveforPreview.picks}`, CombarXX + 1020, YYstart + itemOffset + 80, 200, KDBaseWhite, "#333333",
			24, undefined, 90);

		// Red Keys held by the Player
		KDDraw(kdcanvas, kdpixisprites, "rkeys", KinkyDungeonRootDirectory + "Items/RedKey.png",
			CombarXX + 1060, YYstart + itemOffset, 100, 100, undefined, {
				zIndex: 90
			});
		DrawTextFitKD(`${loadedSaveforPreview.rkeys}`, CombarXX + 1110, YYstart + itemOffset + 80, 200, KDBaseWhite, "#333333",
			24, undefined, 90);

		// Blue Keys held by the Player
		KDDraw(kdcanvas, kdpixisprites, "bkeys", KinkyDungeonRootDirectory + "Items/BlueKey.png",
			CombarXX + 1150, YYstart + itemOffset, 100, 100, undefined, {
				zIndex: 90
			});
		DrawTextFitKD(`${loadedSaveforPreview.bkeys}`, CombarXX + 1200, YYstart + itemOffset + 80, 200, KDBaseWhite, "#333333",
			24, undefined, 90);

		// Blue Keys held by the Player
		KDDraw(kdcanvas, kdpixisprites, "MistressKeys", KinkyDungeonRootDirectory + "Items/MistressKey.png",
			CombarXX + 1240, YYstart + itemOffset, 100, 100, undefined, {
				zIndex: 90
			});
		DrawTextFitKD(`${loadedSaveforPreview.mistresskey}`, CombarXX + 1290, YYstart + itemOffset + 80, 200, KDBaseWhite, "#333333",
			24, undefined, 90);


		let barOffset = itemOffset - 47;

		// Draw bars below the stat text.
		let heightPerBar = 45;
		let barwidth = 400;
		let barborder = 2;
		let offsetmult = 50;
		let offsetcount = 0;

		FillRectKD(kdcanvas, kdpixisprites, `KDPreviewBarSPBack`, {
			Left: CombarXX + 900 + (offsetcount * offsetmult),
			Top: barOffset + (offsetcount * offsetmult) - heightPerBar/2,
			Width: barwidth,
			Height: heightPerBar,
			Color: "#0d0d0d",
			LineWidth: 1,
			zIndex: 57,
		});
		FillRectKD(kdcanvas, kdpixisprites, `KDPreviewBarSPBack2`, {
			Left: CombarXX + 900 + (offsetcount * offsetmult) + barborder,
			Top: barOffset + (offsetcount * offsetmult) + barborder - heightPerBar/2,
			Width: barwidth - (barborder * 2),
			Height: heightPerBar - (barborder * 2),
			Color: "#283540",
			LineWidth: 1,
			zIndex: 58,
		});
		FillRectKD(kdcanvas, kdpixisprites, `KDPreviewBarSPBack3`, {
			Left: CombarXX + 900 + (offsetcount * offsetmult) + barborder,
			Top: barOffset + (offsetcount * offsetmult) + barborder - heightPerBar/2,
			Width: Math.floor((barwidth - (barborder * 2)) * (Math.floor(loadedSaveforPreview.stamina * 10))
				/ ((loadedSaveforPreview.KDGameData.StatMaxBonus?.SP + 10) * 10)),
			Height: heightPerBar - (barborder * 2),
			Color: "#4fd658",
			LineWidth: 1,
			zIndex: 59,
		});

		DrawTextFitKD(`${TextGet("KDSavePreviewStamina")}${Math.floor(loadedSaveforPreview.stamina * 10)}/${(loadedSaveforPreview.KDGameData.StatMaxBonus?.SP + 10) * 10}`,
			CombarXX + 1100, barOffset + (offsetcount * offsetmult), 400, KDBaseWhite, undefined, 32);

		// Stamina Potions Held by the Player
		KDDraw(kdcanvas, kdpixisprites, "PotionStamina", KinkyDungeonRootDirectory + "UI/UsePotionStamina.png",
			CombarXX + 1310, barOffset + (offsetcount * offsetmult) - 13, 44, 26, undefined, {
				zIndex: 90
			});
		DrawTextFitKD(`${loadedSaveforPreview.potions.stamina}`, CombarXX + 1360, barOffset + (offsetcount * offsetmult), 200, KDBaseWhite, "#333333",
			24, undefined, 90);


		offsetcount++;
		FillRectKD(kdcanvas, kdpixisprites, `KDPreviewBarMPBack`, {
			Left: CombarXX + 900,
			Top: barOffset + (offsetcount * offsetmult) - heightPerBar/2,
			Width: barwidth,
			Height: heightPerBar,
			Color: "#0d0d0d",
			LineWidth: 1,
			zIndex: 57 + (offsetcount * 5),
		});
		FillRectKD(kdcanvas, kdpixisprites, `KDPreviewBarMPBack2`, {
			Left: CombarXX + 900 + barborder,
			Top: barOffset + (offsetcount * offsetmult) + barborder - heightPerBar/2,
			Width: barwidth - (barborder * 2),
			Height: heightPerBar - (barborder * 2),
			Color: "#4fa4b8",
			LineWidth: 1,
			zIndex: 58 + (offsetcount * 5),
		});
		FillRectKD(kdcanvas, kdpixisprites, `KDPreviewBarMPBack3`, {
			Left: CombarXX + 900 + barborder,
			Top: barOffset + (offsetcount * offsetmult) + barborder - heightPerBar/2,
			Width: Math.floor((barwidth - (barborder * 2)) * (Math.floor(loadedSaveforPreview.mana * 10))
				/ ((loadedSaveforPreview.KDGameData.StatMaxBonus?.MP + 10) * 10)),
			Height: heightPerBar - (barborder * 2),
			Color: "#4c6885",
			LineWidth: 1,
			zIndex: 59 + (offsetcount * 5),
		});

		DrawTextFitKD(`${TextGet("KDSavePreviewMana")}${Math.floor(loadedSaveforPreview.mana * 10)}/${(loadedSaveforPreview.KDGameData.StatMaxBonus?.MP + 10) * 10}`,
			CombarXX + 1100, barOffset + (offsetcount * offsetmult), 400, KDBaseWhite, undefined, 32);

		// Mana Potions Held by the Player
		KDDraw(kdcanvas, kdpixisprites, "PotionMana", KinkyDungeonRootDirectory + "UI/UsePotionMana.png",
			CombarXX + 1310, barOffset + (offsetcount * offsetmult) - 13, 44, 26, undefined, {
				zIndex: 90
			});
		DrawTextFitKD(`${loadedSaveforPreview.potions.mana}`, CombarXX + 1360, barOffset + (offsetcount * offsetmult), 200, KDBaseWhite, "#333333",
			24, undefined, 90);


		offsetcount++;
		FillRectKD(kdcanvas, kdpixisprites, `KDPreviewBarWPBack`, {
			Left: CombarXX + 900,
			Top: barOffset + (offsetcount * offsetmult) - heightPerBar/2,
			Width: barwidth,
			Height: heightPerBar,
			Color: "#0d0d0d",
			LineWidth: 1,
			zIndex: 57 + (offsetcount * 5),
		});
		FillRectKD(kdcanvas, kdpixisprites, `KDPreviewBarWPBack2`, {
			Left: CombarXX + 900 + barborder,
			Top: barOffset + (offsetcount * offsetmult) + barborder - heightPerBar/2,
			Width: barwidth - (barborder * 2),
			Height: heightPerBar - (barborder * 2),
			Color: "#222222",
			LineWidth: 1,
			zIndex: 58 + (offsetcount * 5),
		});
		FillRectKD(kdcanvas, kdpixisprites, `KDPreviewBarWPBack3`, {
			Left: CombarXX + 900 + barborder,
			Top: barOffset + (offsetcount * offsetmult) + barborder - heightPerBar/2,
			Width: Math.floor((barwidth - (barborder * 2)) * (Math.floor(loadedSaveforPreview.willpower * 10))
				/ ((loadedSaveforPreview.KDGameData.StatMaxBonus?.WP + 10) * 10)),
			Height: heightPerBar - (barborder * 2),
			Color: "#ff4444",
			LineWidth: 1,
			zIndex: 59 + (offsetcount * 5),
		});

		DrawTextFitKD(`${TextGet("KDSavePreviewWillpower")}${Math.floor(loadedSaveforPreview.willpower * 10)}/${(loadedSaveforPreview.KDGameData.StatMaxBonus?.WP + 10) * 10}`,
			CombarXX + 1100, barOffset + (offsetcount * offsetmult), 400, KDBaseWhite, undefined, 32);

		// Will Potions Held by the Player
		KDDraw(kdcanvas, kdpixisprites, "PotionWill", KinkyDungeonRootDirectory + "UI/UsePotionWill.png",
			CombarXX + 1310, barOffset + (offsetcount * offsetmult) - 13, 44, 26, undefined, {
				zIndex: 90
			});
		DrawTextFitKD(`${loadedSaveforPreview.potions.will}`, CombarXX + 1360, barOffset + (offsetcount * offsetmult), 200, KDBaseWhite, "#333333",
			24, undefined, 90);


		offsetcount++;
		FillRectKD(kdcanvas, kdpixisprites, `KDPreviewBarDPBack`, {
			Left: CombarXX + 900,
			Top: barOffset + (offsetcount * offsetmult) - heightPerBar/2,
			Width: barwidth,
			Height: heightPerBar,
			Color: "#0d0d0d",
			LineWidth: 1,
			zIndex: 57 + (offsetcount * 5),
		});
		FillRectKD(kdcanvas, kdpixisprites, `KDPreviewBarDPBack2`, {
			Left: CombarXX + 900 + barborder,
			Top: barOffset + (offsetcount * offsetmult) + barborder - heightPerBar/2,
			Width: barwidth - (barborder * 2),
			Height: heightPerBar - (barborder * 2),
			Color: "#692464",
			LineWidth: 1,
			zIndex: 58 + (offsetcount * 5),
		});
		FillRectKD(kdcanvas, kdpixisprites, `KDPreviewBarDPBack3`, {
			Left: CombarXX + 900 + barborder,
			Top: barOffset + (offsetcount * offsetmult) + barborder - heightPerBar/2,
			Width: Math.floor((barwidth - (barborder * 2)) * (Math.floor(loadedSaveforPreview.distraction * 10))
				/ ((loadedSaveforPreview.KDGameData.StatMaxBonus?.AP + 10) * 10)),
			Height: heightPerBar - (barborder * 2),
			Color: KDBaseRed,
			LineWidth: 1,
			zIndex: 59 + (offsetcount * 5),
		});

		DrawTextFitKD(`${TextGet("KDSavePreviewDistraction")}${Math.floor(loadedSaveforPreview.distraction * 10)}/${(loadedSaveforPreview.KDGameData.StatMaxBonus?.AP + 10) * 10}`,
			CombarXX + 1100, barOffset + (offsetcount * offsetmult), 400, KDBaseWhite, undefined, 32);

		// Frigid Potions Held by the Player
		KDDraw(kdcanvas, kdpixisprites, "PotionDistraction", KinkyDungeonRootDirectory + "UI/UsePotionFrigid.png",
			CombarXX + 1310, barOffset + (offsetcount * offsetmult) - 13, 44, 26, undefined, {
				zIndex: 90
			});
		DrawTextFitKD(`${loadedSaveforPreview.potions.dist}`, CombarXX + 1360, barOffset + (offsetcount * offsetmult), 200, KDBaseWhite, "#333333",
			24, undefined, 90);

	}
	// @ts-ignore
	else if (loadedSaveforPreview?.nodata) {
		DrawTextFitKD(TextGet("KDNoData"), CombarXX + 1100, YYstart + 40, 450, KDBaseWhite, undefined, 40);
		DrawTextFitKD(`?`, CombarXX + 680, YYstart + 350, 450, KDBaseWhite, undefined, 128);
	// @ts-ignore
	} else if (loadedSaveforPreview?.invalid) {
		DrawTextFitKD(TextGet("KDInvalid"), CombarXX + 1100, YYstart + 40, 450, KDBaseWhite, undefined, 40);
		DrawTextFitKD(`?`, CombarXX + 680, YYstart + 350, 450, KDBaseWhite, undefined, 128);
	}
	// Return to main menu
	DrawButtonKDEx("KDBackOptions", () => {
		KinkyDungeonKeybindingsTemp = Object.assign({}, KinkyDungeonKeybindingsTemp);
		KinkyDungeonState = "Menu";
		ElementRemove("saveInputField");
		return true;
	}, true, 975, 880, 550, 64, TextGet("GameReturnToMenuFromOptions"), KDBaseWhite, "",
	undefined, undefined, undefined, undefined, undefined, undefined, {
		hotkey: KDHotkeyToText(KinkyDungeonKeySkip[0]),
		hotkeyPress: KinkyDungeonKeySkip[0],
	});
	// Play Game with current save data!
	DrawButtonKDEx("KDLoadGame", () => {
		if (LoadMenuCurrentSave != "") {
			KinkyDungeonKeybindingsTemp = Object.assign({}, KinkyDungeonKeybindingsTemp);
			KinkyDungeonNewGame = 0;
			KDMapData.Grid = "";
			if (KDToggles.OverrideOutfit) KinkyDungeonNewDress = true;
			KinkyDungeonInitialize(1, true);
			MiniGameKinkyDungeonCheckpoint = "grv";
			

			if (KDToggles.OverrideOutfit) {
				KinkyDungeonNewDress = true;
				CharacterReleaseTotal(KinkyDungeonPlayer);
				KinkyDungeonDressSet();
				CharacterNaked(KinkyDungeonPlayer);
				KinkyDungeonInitializeDresses();
				KDRefreshCharacter.set(KinkyDungeonPlayer, true);
			}
			if (KDTryLoadGame(LoadMenuCurrentSave, KDToggles.OverrideConsent)) {
				if (KDToggles.OverrideConsent) {
					KDToggles.OverrideConsent = false;
					KDSaveToggles();
				}
				KDGenMapCallback = () => {
					if (KDMapData.Grid == "")
						KinkyDungeonCreateMap(KinkyDungeonMapParams[(KinkyDungeonMapIndex[MiniGameKinkyDungeonCheckpoint] || MiniGameKinkyDungeonCheckpoint)],
							KDMapData.RoomType || "", KDMapData.MapMod || "", MiniGameKinkyDungeonLevel, false, true);
					KinkyDungeonState = "Game";
					if (KinkyDungeonKeybindings) {
						KDCommitKeybindings();
					}
					KDModsAfterGameStart();
					return "Game";
				};
				KinkyDungeonState = "GenMap";

			}
			LoadMenuCurrentSave = undefined;
			LoadMenuCurrentSlot = undefined;
			ElementRemove("saveInputField");
		}
		return true;
	}, (((LoadMenuCurrentSave != undefined) && (LoadMenuCurrentSave != "")) ? true : false), 1570, 880, 350, 64,

		LoadMenuCurrentSlot > 0 ? TextGet("KDPlayWithSlot") + LoadMenuCurrentSlot
	: TextGet("KDPlayWithoutSlot"),
	(((LoadMenuCurrentSave != undefined) && (LoadMenuCurrentSave != "")) ? KDBaseWhite : "#888888"), "");
}

function KDUpdateDiscordName() {
    // Set login name
    if ((KDDiscordLoginname != "null") && (KDDiscordLoginname != null)) {
        addTextKey('KDDiscordSigninText', TextGet(`KDDiscordSigninText_loggedin`).replace("NAME", KDDiscordLoginname))
    }
    else {
        addTextKey('KDDiscordSigninText', TextGet(`KDDiscordSigninText_none`))
    }
}

function KDLoginDiscord() {
    let stateoutput = (localStorage.getItem('cloudsyncstate') != "null") ? localStorage.getItem('cloudsyncstate') : "no-id"

    if (stateoutput == "no-id") {
		// @ts-ignore
        localStorage.setItem('cloudsyncstate', Math.floor(Math.random() * Math.random() * (1000000000000 * Math.random())))
        stateoutput = localStorage.getItem('cloudsyncstate');
        // Clear the state value after 15 minutes, same as what the remote server respects.
        setTimeout(() => {
            localStorage.setItem('cloudsyncstate', null)
        }, 900000)
    }

    let req = new XMLHttpRequest()
    console.log(`opening https://gettoken-830808080683.us-central1.run.app?state=${stateoutput}`)
    req.open('GET', `https://gettoken-830808080683.us-central1.run.app?state=${stateoutput}`)
    let resp = req.send()

    // Set up event listener for the request
    req.onload = (data) => {
        let respdata = undefined;
        try {
			// @ts-ignore
            respdata = JSON.parse(data.target.response);
            if (respdata.oauthlink) {
                let childWindow = open(respdata.oauthlink);
                let newinterval = setInterval(() => {
                    if (childWindow.closed) {
                        clearInterval(newinterval)
                        console.log(`Window was closed!`)
                        let reqnew = new XMLHttpRequest()
                        reqnew.open('GET', `https://gettoken-830808080683.us-central1.run.app?state=${stateoutput}`)
                        let respnew = reqnew.send()

                        reqnew.onload = (data) => {
                            //if (data.statusCode == 201) {
                                console.log(data);
								// @ts-ignore
                                let respdata = JSON.parse(data.target.response)
                                if (respdata.content) {
                                    console.log(respdata.content)
                                }
                                else if (respdata.id != undefined) {
                                    localStorage.setItem('KDDiscordLoginname', respdata.name);
                                    localStorage.setItem('KDDiscordLoginpfp', respdata.pfp);
                                    localStorage.setItem('KDCloudLogintoken', respdata.id);
                                    localStorage.setItem('KDCloudLoginiv', respdata.iv);
                                    localStorage.setItem('KDCloudLogintype', "Discord")
									// @ts-ignore
                                    localStorage.setItem('KDCloudLastLogin', Date.now()) // if this is older than 30 days, we'll invalidate on opening
                                    KDDiscordLoginname = respdata.name
                                    KDDiscordLoginpfp = respdata.pfp
                                    KDCloudLogintoken = respdata.id
                                    KDCloudLoginiv = respdata.iv
                                    KDCloudLogintype = "Discord"
                                    KDUpdateDiscordName()
                                }
                            //}
                        }
                    }
                }, 100)
            }
            else {
                // This shouldn't happen.
                console.log("It happened.")
                localStorage.setItem('KDDiscordLoginname', respdata.name);
                localStorage.setItem('KDDiscordLoginpfp', respdata.pfp);
                localStorage.setItem('KDCloudLogintoken', respdata.id);
                localStorage.setItem('KDCloudLoginiv', respdata.iv);
                localStorage.setItem('KDCloudLogintype', "Discord")
				// @ts-ignore
                localStorage.setItem('KDCloudLastLogin', Date.now()) // if this is older than 30 days, we'll invalidate on opening
                KDDiscordLoginname = respdata.name
                KDDiscordLoginpfp = respdata.pfp
                KDCloudLogintoken = respdata.id
                KDCloudLoginiv = respdata.iv
                KDCloudLogintype = "Discord"
                KDUpdateDiscordName()
            }
        }
        catch (err) {
            console.log(err);
        }
    }
}

function KDLogoutDiscord() {
    localStorage.setItem('KDDiscordLoginname', null);
    localStorage.setItem('KDDiscordLoginpfp', null);
    localStorage.setItem('KDCloudLogintoken', null);
    localStorage.setItem('KDCloudLoginiv', null);
    localStorage.setItem('KDCloudLogintype', null)
	// @ts-ignore
    localStorage.setItem('KDCloudLastLogin', Date.now()) // if this is older than 30 days, we'll invalidate on opening
    KDCloudLogintype = localStorage.getItem('KDCloudLogintype') ? localStorage.getItem('KDCloudLogintype') : null
    KDCloudLogintoken = localStorage.getItem('KDCloudLogintoken') ? localStorage.getItem('KDCloudLogintoken') : null
    KDCloudLoginiv = localStorage.getItem('KDCloudLoginiv') ? localStorage.getItem('KDCloudLoginiv') : null
    KDDiscordLoginname = localStorage.getItem('KDDiscordLoginname') ? localStorage.getItem('KDDiscordLoginname') : null
    KDDiscordLoginpfp = localStorage.getItem('KDDiscordLoginpfp') ? localStorage.getItem('KDDiscordLoginpfp') : null
    KDUpdateDiscordName()
}

// Save data should be committed to the indexedDB by this point. We want to grab that.
function KDSaveGameToCloud(saveslot) {
    let updateslot = ((saveslot * -1) - 1) // Should output -1 or -2, if we supply 0 or 1.
    KinkyDungeonDBLoad(updateslot).then((res) => {
        // res should be a save data string. Lets make sure it's not null.
        try {
            if (res) {
                const url = `https://savegame-830808080683.us-central1.run.app?id=${KDCloudLogintoken}&iv=${KDCloudLoginiv}`;

                let jsonbody = JSON.stringify({
                    saveslot: saveslot,
                    data: res
                })

                console.log(jsonbody)

                fetch(url, {
                    method: 'POST',
                    body: jsonbody,
                    headers: {}
                })
                .then(response => response.json())
                .then(data => {
                    if (data.content) { // There was an error while saving
                        if (data.content == 'Data received and stored') {
                            console.log("Successfully saved")
                            KDSendMusicToast(TextGet("KDCloudSavedGameSuccess").replace("SLOTNUM", saveslot + 1));
                        }
                        else {
                            console.log("Problem while saving")
                            console.log(data);
                        }
                    }
                    else {
                        console.log(data);
                    }
                })
                .catch((err) => {
                    console.log(err)
                })
            }
        }
        catch(err) {
            console.log(err);
        }
    })
}

function KDSyncCloudSaveGame() {
    for (let i = 0; i < 2; i++) {
        try {
            let updateslot = ((i * -1) - 1) // Should output -1 or -2, if we supply 0 or 1.
            let KDCloudLastSync = localStorage.getItem(`KDCloudLastSync${i}`) ? localStorage.getItem(`KDCloudLastSync${i}`) : 0
            let lastsaveddate = (new Date(KDCloudLastSync)).valueOf()

            const url = `https://retrievegame-830808080683.us-central1.run.app?id=${KDCloudLogintoken}&iv=${KDCloudLoginiv}&timestamp=${lastsaveddate}&saveslot=${i}`;

            fetch(url, {
                method: 'GET',
                //body: jsonbody,
                headers: {}
            })
            .then(response => response.json())
            .then(data => {
                if (data.content) {
                    console.log(data);
                }
                else { // This should always be a save game with data and timestamp properties.
                    console.log(data);
                    KinkyDungeonDBSave(updateslot, data.data);
                    loadedcloudsaveslots[i] = data.data
                    localStorage.setItem(`KDCloudLastSync${i}`, data.timestamp)
                }
            })
            .catch((err) => {
                console.log(err)
            })
        }
        catch(err) {
            console.log(err);
        }
    }
}

function KinkyDungeonDressModelPreview() {
	return new Promise((res, _rej) => {
		KDPreviewModel = Object.assign({}, JSON.parse(JSON.stringify(KinkyDungeonPlayer)));
		KDPreviewModel.ID++;
		if (!KDToggles.OverrideOutfit) {
			CharacterNaked(KDPreviewModel);
			KDNaked = true;
			if (loadedSaveforPreview.saveStat?.appearance) {
				KDPreviewModel.Appearance = JSON.parse(JSON.stringify(loadedSaveforPreview.saveStat.appearance));
				/** breaks the link */
				KDRefreshSelectedModel(KDPreviewModel);
				if (KDCurrentModels.get(KDPreviewModel))
					KDCurrentModels.get(KDPreviewModel).Poses = loadedSaveforPreview.saveStat.poses;
	
				UpdateModels(KDPreviewModel);
			}
		}
		
		//CharacterAppearanceRestore(KDPreviewModel, DecompressB64(localStorage.getItem(`kinkydungeonappearance${KDCurrentOutfit}`)))
		//setTimeout(() => {
		DrawCharacter(KDPreviewModel, PIXIWidth, PIXIHeight, 0.1);
		KDRefreshCharacter.set(KDPreviewModel, true);
		KinkyDungeonDressPlayer(KDPreviewModel, false, true, undefined,
			loadedSaveforPreview.inventoryarray.restraint,
			KinkyDungeonUpdateRestraints(KDPreviewModel, 0, 0,
				loadedSaveforPreview.inventoryarray.restraint),
			KDToggles.ForcePalette ? KDDefaultPalette : undefined, true);
		DrawCharacter(KDPreviewModel, PIXIWidth, PIXIHeight, 0.1);
		ModelPreviewLoaded = true;
		res(true);
		//}, 50);
	});
}

/**
 * Generate Preview data function
 */
function KinkyDungeonLoadPreview(String: string): KinkyDungeonSave {
	if (!String) {
		return {
			// @ts-ignore
			nodata: true,
			invalid: true,
		};
	}
	try {
		let str: string = KinkyDungeonDecompressSave(String.trim(), undefined, false);
		let returndata: KinkyDungeonSave = null;

		// We do a little JS witchery here
		returndata = {} as KinkyDungeonSave;

		if (str) {
			let saveData = JSON.parse(str);
			if (    saveData
			    &&  saveData.spells != undefined
			    &&  saveData.level != undefined
			    &&  saveData.checkpoint != undefined
			    &&  saveData.inventory != undefined
			    &&  saveData.costs != undefined
			    &&  saveData.rep != undefined
			    &&  saveData.dress != undefined)
			{
				returndata.errorloading = false;
				returndata.modsmissing = false;

				if (saveData.KinkyDungeonCurrentTick) returndata.KinkyDungeonCurrentTick = saveData.KinkyDungeonCurrentTick;

				// No need for this?
				//if (saveData.flags && saveData.flags.length) returndata.flags = new Map(saveData.flags);
				returndata.level = saveData.level;
				if (Array.from(Object.keys(KinkyDungeonMapParams)).includes(saveData.checkpoint))
					returndata.checkpoint = saveData.checkpoint;
				else returndata.checkpoint = "grv";
				//KinkyDungeonShrineCosts = saveData.costs;
				//KinkyDungeonGoddessRep = saveData.rep;
				returndata.dress = saveData.dress;
				if (saveData.seed) returndata.seed = saveData.seed;
				if (saveData.pcosts) returndata.pcosts = saveData.pcosts;
				//if (saveData.choices) KinkyDungeonSpellChoices = saveData.choices;
				//if (saveData.choices_wep) KinkyDungeonWeaponChoices = saveData.choices_wep;
				//if (saveData.choices_arm) KinkyDungeonArmorChoices = saveData.choices_arm;
				//if (saveData.choices_con) KinkyDungeonConsumableChoices = saveData.choices_con;
				//if (saveData.choices2) KinkyDungeonSpellChoicesToggle = saveData.choices2;
				//if (saveData.buffs) KinkyDungeonPlayerBuffs = saveData.buffs;
				if (saveData.gold != undefined) returndata.gold = saveData.gold;
				//if (saveData.id != undefined) KinkyDungeonEnemyID = saveData.id;
				//if (saveData.idspell != undefined) KinkyDungeonSpellID = saveData.idspell;
				if (saveData.points != undefined) returndata.points = saveData.points;
				//if (saveData.lostitems != undefined) KinkyDungeonLostItems = saveData.lostitems;
				if (saveData.rescued != undefined) returndata.rescued = saveData.rescued;
				if (saveData.aid != undefined) returndata.aid = saveData.aid;
				//if (saveData.KDCurrentWorldSlot) KDCurrentWorldSlot = saveData.KDCurrentWorldSlot;


				// These are ignored for compatibility reasons
				if (saveData.stats) {
					if (saveData.stats.picks != undefined) returndata.picks = saveData.stats.picks;
					if (saveData.stats.keys != undefined) returndata.rkeys = saveData.stats.keys;
					if (saveData.stats.bkeys != undefined) returndata.bkeys = saveData.stats.bkeys;
					if (saveData.stats.mana != undefined) returndata.mana = saveData.stats.mana;
					if (saveData.stats.manapool != undefined) returndata.manapool = saveData.stats.manapool;
					if (saveData.stats.stamina != undefined) returndata.stamina = saveData.stats.stamina;
					if (saveData.stats.willpower != undefined) returndata.willpower = saveData.stats.willpower;
					if (saveData.stats.distraction != undefined) returndata.distraction = saveData.stats.distraction;
					if (saveData.stats.distractionlower != undefined) returndata.distractionlower = saveData.stats.distractionlower;
					//if (saveData.stats.wep != undefined) KDSetWeapon(saveData.stats.wep);
					if (saveData.stats.npp != undefined) returndata.npp = saveData.stats.npp;


				//KDOrigStamina = KinkyDungeonStatStamina*10;
				//KDOrigWill = KinkyDungeonStatWill*10;
				//KDOrigMana = KinkyDungeonStatMana*10;
				//KDOrigDistraction = KinkyDungeonStatDistraction*10;
				} else {
					if (saveData.picks != undefined) returndata.picks = saveData.picks;
					if (saveData.rkeys != undefined) returndata.rkeys = saveData.rkeys;
					if (saveData.bkeys != undefined) returndata.bkeys = saveData.bkeys;
					if (saveData.mana != undefined) returndata.mana = saveData.mana;
					if (saveData.manapool != undefined) returndata.manapool = saveData.manapool;
					if (saveData.stamina != undefined) returndata.stamina = saveData.stamina;
					if (saveData.willpower != undefined) returndata.willpower = saveData.willpower;
					if (saveData.distraction != undefined) returndata.distraction = saveData.distraction;
					if (saveData.distractionlower != undefined) returndata.distractionlower = saveData.distractionlower;
					if (saveData.npp != undefined) returndata.npp = saveData.npp;
				}
				returndata.KDGameData = JSON.parse(JSON.stringify(KDGameDataBase));
				if (saveData.KDGameData != undefined) returndata.KDGameData = Object.assign({}, saveData.KDGameData);


				//InitFacilities();

				//KDEventData = JSON.parse(JSON.stringify(KDEventDataBase));
				//if (saveData.KDEventData != undefined) KDEventData = Object.assign({}, saveData.KDEventData);
				if (saveData.inventoryVariants) returndata.inventoryVariants = saveData.inventoryVariants;
				if (saveData.weaponVariants) returndata.weaponVariants = saveData.weaponVariants;
				if (saveData.consumableVariants) returndata.consumableVariants = saveData.consumableVariants;

				if (saveData.statchoice != undefined) {
					returndata.statchoice = saveData.statchoice;
					let statsMap = new Map(returndata.statchoice);

					returndata.arousalMode = statsMap.get("arousalMode");
					returndata.itemMode = statsMap.get("itemMode") ? 1 : 0;
					returndata.plug = statsMap.get("arousalModePlug");
					returndata.plugFront = statsMap.get("arousalModePlugNoFront");
					returndata.piercing = statsMap.get("arousalModePiercing");
					returndata.random = statsMap.get("randomMode");
					returndata.savemode = statsMap.get("saveMode");
					returndata.hardmode = statsMap.get("hardMode");
					returndata.extrememode = statsMap.get("extremeMode");
					//KinkyDungeonPerksMode = KinkyDungeonStatsChoice.get("perksMode");
					returndata.perksmode = statsMap.get("hardperksMode") ? 2 : (statsMap.get("perksMode") ? 1 : 0);
					returndata.easymode = statsMap.get("norescueMode") ? 2 : (statsMap.get("easyMode") ? 1 : 0);
					returndata.progressionmode = statsMap.get("escapekey") ? "Key" : statsMap.get("escaperandom") ? "Random" : statsMap.get("escapeselect") ? "Select" : "Key";

				}
				//if (saveData.uniqueHits != undefined) KDUniqueBulletHits = new Map(saveData.uniqueHits);




				//if (saveData.faction != undefined) KinkyDungeonFactionRelations = saveData.faction;
				//KDInitFactions();
				//if (typeof KDGameData.TimeSinceLastVibeStart === "number") KDGameData.TimeSinceLastVibeStart = {};
				//if (typeof KDGameData.TimeSinceLastVibeEnd === "number") KDGameData.TimeSinceLastVibeEnd = {};

				//if (!KDGameData.AlreadyOpened) KDGameData.AlreadyOpened = [];

				//if (saveData.perks) {
				//KDUnlockedPerks = saveData.perks;
				//KDLoadPerks();
				//}
				//KDUnlockPerk();
				let inventoryarray = {
					consumable: [],
					restraint: [],
					looserestraint: [],
					weapon: [],
					outfit: []
				};

				for (let item of saveData.inventory) {
					try {
						inventoryarray[item.type].push({
							name: item.name,
							quantity: item.quantity,
							id: item.id
						});
					}
					catch (err) {
						console.log("Error adding item");
						console.log(item);
						returndata.errorloading = true;
					}
				}
				returndata.inventoryarray = inventoryarray;
				returndata.outfitForPreview = [];

				// Now we have all the restraints in inventory, lets try to parse any variants for the paper doll preview.
				inventoryarray.restraint.forEach((item) => {
					let outputname = item.name;
					// Check if the item name is on the inventory variants
					if (returndata.inventoryVariants[item.name]) {
					// Modify the item name in place
						outputname = returndata.inventoryVariants[item.name].template;
					}
					// This should give us an array of base item names we can reference later.
					returndata.outfitForPreview.push(outputname);
				});

				// Find out how many Mistress Keys the save has.
				returndata.mistresskey = 0;
				let mistresskeysobj = returndata.inventoryarray.consumable.find((item) => item.name === "MistressKey");
				if (mistresskeysobj != undefined) {
					returndata.mistresskey = mistresskeysobj.quantity;
				}
				// Find out how many potions the save has.
				returndata.potions = {
					stamina: 0,
					mana: 0,
					will: 0,
					dist: 0
				};
				let potionsstamina = returndata.inventoryarray.consumable.find((item) => item.name === "PotionStamina");
				if (potionsstamina != undefined) {
					returndata.potions.stamina = potionsstamina.quantity;
				}
				let potionsmana = returndata.inventoryarray.consumable.find((item) => item.name === "PotionMana");
				if (potionsmana != undefined) {
					returndata.potions.mana = potionsmana.quantity;
				}
				let potionswill = returndata.inventoryarray.consumable.find((item) => item.name === "PotionWill");
				if (potionswill != undefined) {
					returndata.potions.will = potionswill.quantity;
				}
				let potionsdist = returndata.inventoryarray.consumable.find((item) => item.name === "PotionFrigid");
				if (potionsdist != undefined) {
					returndata.potions.dist = potionsdist.quantity;
				}

				returndata.journey = saveData.KDGameData.Journey;

				returndata.saveStat = saveData.saveStat;

				return returndata;
			}
		}
		else {
			return {
				// @ts-ignore
				invalid: true
			};
		}
	}
	catch (err) {
		console.log(err);
		return {
			// @ts-ignore
			invalid: true
		};
	}
}

function KinkyDungeonStartNewGame(Load: boolean = false) {
	KinkyDungeonSendEvent("beforeNewGame", {Load: Load});
	KinkyDungeonNewGame = 0;
	let cp = KinkyDungeonMapIndex.grv;
	KDUpdateHardMode();
	//let Override = KDToggles.OverrideOutfit;
	//KDToggles.OverrideOutfit = false;
	if (!Load || KDToggles.OverrideOutfit)
		KinkyDungeonNewDress = true;
	KinkyDungeonInitialize(1, Load);
	MiniGameKinkyDungeonCheckpoint = "grv";
	KDMapData.Grid = "";
	if (Load) {
		

		if (KDToggles.OverrideOutfit) {
			KinkyDungeonNewDress = true;
			CharacterReleaseTotal(KinkyDungeonPlayer);
			KinkyDungeonDressSet();
			CharacterNaked(KinkyDungeonPlayer);
			KinkyDungeonInitializeDresses();
			KDRefreshCharacter.set(KinkyDungeonPlayer, true);
		}

		if (!KDTryLoadGame(undefined, true)) {
			KinkyDungeonState = "Menu";
			return;
		}
		
		KDSendEvent('loadGame');
	} else {
		KDSendEvent('newGame');
		KDGameData.RoomType = "JourneyFloor";//KinkyDungeonStatsChoice.get("easyMode") ? "ShopStart" : "JourneyFloor";
		KDSetWorldSlot(0, 0, 0, 0);
		KDInitializeJourney("");



		if (KDTileToTest) {
			KinkyDungeonMapIndex.grv = cp;
		}

		KDGameData.PlayerName = localStorage.getItem("PlayerName") || "Ada";
		KinkyDungeonPlayer.Name = KDGameData.PlayerName;
		KDRestorePlayerPronoun();
	}
	if (!KDMapData.Grid) {
		KinkyDungeonCreateMap(KinkyDungeonMapParams[(KinkyDungeonMapIndex[MiniGameKinkyDungeonCheckpoint] || MiniGameKinkyDungeonCheckpoint)], "JourneyFloor", "", MiniGameKinkyDungeonLevel, false, Load);
		KDInitPerks();
	}
	//KDToggles.OverrideOutfit = Override;
	KinkyDungeonState = "Game";

	if (KinkyDungeonKeybindings) {
		KDCommitKeybindings();
	}
	if (KDSoundEnabled()) KinkyDungeonPlaySound(KinkyDungeonRootDirectory + "Audio/StoneDoor_Close.ogg", KDPlayer(), 0.65);



	KDModsAfterGameStart();
	if (!Load)
		KinkyDungeonSendEvent("afterNewGame", {Load: Load});
	else KinkyDungeonSendEvent("afterModsLoadedAndLoadGame", {Load: Load});
}

let KDConsentPerkTypes = ["Red", "Yellow", "Green"];

function KDUpdateConsentSettings(allowBackport: boolean) {

	for (let entry of Object.entries(KDConsentListBasic)) {
		if ((!entry[1].prereq || entry[1].prereq()) && KDConsentArray[entry[0]]) {
			for (let type of KDConsentPerkTypes) {
				if (entry[1]["perk" + type]) {
					// reset all perks related to this consent entry
					for (let type2 of KDConsentPerkTypes) {
						if (entry[1]["perk" + type2])
							KinkyDungeonStatsChoice.delete(entry[1]["perk" + type2]);
						if (entry[1]["perkNo" + type2])
							KinkyDungeonStatsChoice.delete(entry[1]["perk" + type2]);
					}
				}
			}
			for (let type of KDConsentPerkTypes) {
				if (KDConsentArray[entry[0]] == type) {
					KinkyDungeonStatsChoice.set(entry[1]["perk" + type], true);
					break;
				}
			}
		} else if ((!entry[1].prereq || entry[1].prereq()) && allowBackport) {
			// important for backward compatibility - update the consent
			for (let type of KDConsentPerkTypes) {
				if (entry[1]["perk" + type] && KinkyDungeonStatsChoice.get(entry[1]["perk" + type])) {
					KDConsentArray[entry[0]] = type; break;
					//KinkyDungeonStatsChoice.set(entry[1]["perk" + type], true);
					break;
				}
			}
			// update consent based on NoPerks
			if (entry[1].populateFromNoPerks)
				for (let type of KDConsentPerkTypes) {
					if (entry[1]["perkNo" + type] && !KinkyDungeonStatsChoice.get(entry[1]["perkNo" + type])
					) {
						KDConsentArray[entry[0]] = type; break;
						break;
					}
				}
		} else {
			// remove relevant perks
			for (let type of KDConsentPerkTypes) {
				if (entry[1]["perk" + type])
					KinkyDungeonStatsChoice.delete(entry[1]["perk" + type]);
			}
		}


		// mark any "no" entries
		for (let type of KDConsentPerkTypes) {
			if (entry[1]["perkNo" + type] && !KDConsentArray[entry[0]])
				KinkyDungeonStatsChoice.set(entry[1]["perkNo" + type], true);
		}
	}

}

function KDUpdatePlugSettings(evalHardMode: boolean, allow_backport_consent?: boolean) {

	KinkyDungeonStatsChoice.set("arousalMode", KinkyDungeonSexyMode ? true : undefined);
	//KinkyDungeonStatsChoice.set("arousalModePlug", KinkyDungeonSexyPlug ? true : undefined);
	//KinkyDungeonStatsChoice.set("arousalModePlugNoFront", KinkyDungeonSexyPlugFront ? true : undefined);
	//KinkyDungeonStatsChoice.set("arousalModePiercing", KinkyDungeonSexyPiercing ? true : undefined);

	KinkyDungeonStatsChoice.set("randomMode", KinkyDungeonRandomMode ? true : undefined);
	KinkyDungeonStatsChoice.set("itemMode", KinkyDungeonItemMode == 1 ? true : undefined);
	KinkyDungeonStatsChoice.set("itemPartialMode", KinkyDungeonItemMode == 2 ? true : undefined);
	KinkyDungeonStatsChoice.set("saveMode", KinkyDungeonSaveMode ? true : undefined);
	KinkyDungeonStatsChoice.set("hardMode", KinkyDungeonHardMode ? true : undefined);
	KinkyDungeonStatsChoice.set("extremeMode", KinkyDungeonExtremeMode ? true : undefined);
	KinkyDungeonStatsChoice.set("hardperksMode", KinkyDungeonPerksMode == 2 ? true : undefined);
	KinkyDungeonStatsChoice.set("vhardperksMode", KinkyDungeonPerksMode == 3 ? true : undefined);
	KinkyDungeonStatsChoice.set("perksMode", KinkyDungeonPerksMode == 1 ? true : undefined);
	KinkyDungeonStatsChoice.set("easyMode", KinkyDungeonEasyMode == 1 ? true : undefined);
	KinkyDungeonStatsChoice.set("norescueMode", KinkyDungeonEasyMode == 2 ? true : undefined);

	KinkyDungeonStatsChoice.set("noperks", KinkyDungeonPerkProgressionMode == 0 ? true : undefined);
	KinkyDungeonStatsChoice.set("perksmandatory", KinkyDungeonPerkProgressionMode >= 2 ? true : undefined);
	KinkyDungeonStatsChoice.set("perksdebuff", KinkyDungeonPerkProgressionMode == 3 ? true : undefined);
	KinkyDungeonStatsChoice.set("perkBondage", KinkyDungeonPerkBondageMode >= 2 ? true : undefined);
	KinkyDungeonStatsChoice.set("perkBondageOnly", KinkyDungeonPerkBondageMode == 3 ? true : undefined);
	KinkyDungeonStatsChoice.set("perkNoBondage", KinkyDungeonPerkBondageMode == 0 ? true : undefined);

	KinkyDungeonStatsChoice.set("hideperkbondage", KinkyDungeonPerkBondageVisMode == 0 ? true : undefined);
	KinkyDungeonStatsChoice.set("partialhideperkbondage", KinkyDungeonPerkBondageVisMode == 1 ? true : undefined);

	KinkyDungeonStatsChoice.set("escapekey", KinkyDungeonProgressionMode == "Key" ? true : undefined);
	KinkyDungeonStatsChoice.set("escaperandom", KinkyDungeonProgressionMode == "Random" ? true : undefined);
	//KinkyDungeonStatsChoice.set("escapeselect", KinkyDungeonProgressionMode == "Select" ? true : undefined);



	if (KDClassReqs[KinkyDungeonClassMode] && !KDClassReqs[KinkyDungeonClassMode]()) {
		// disable the class if we don't meet its requirements
		KinkyDungeonClassMode = "Peasant";
	}
	let classCount = Object.keys(KDClassStart).length;
	for (let i = 0; i < classCount; i++) {
		KinkyDungeonStatsChoice.set("classMode", KinkyDungeonClassMode == Object.keys(KDClassStart)[i] ? true : undefined);
	}

	if (evalHardMode) {
		KDUpdateHardMode();
	}

	
	KDUpdateConsentSettings(allow_backport_consent);
}

/** Deprecated */
function KDUpdateHardMode() {
	//let points = KinkyDungeonGetStatPoints(KinkyDungeonStatsChoice);
	//KinkyDungeonStatsChoice.set("hardMode", points >= KDHardModeThresh ? true : undefined);
}

let KDHardModeThresh = 10;
let KDAwaitingModLoad = false;

function KDHandleMouseDown() {
	allowMusic = true;
	if (KDAwaitingModLoad) return true;
	if (KDContextMenu && KDCurrentHoverButton?.contextMenu
	) {
		if (!MouseIn(KDContextXX, KDContextYY, KDContextW, KDContextH)) {
			//KDContextMenu = false;
			return true;
		}
		KDProcessHoldButtons();
		return true;
	} else if (KDContextMenu && KDDrawGameContextMenu[KinkyDungeonDrawState]
	) {
		if (!MouseIn(KDContextXX, KDContextYY, KDContextW, KDContextH)) {
			//KDContextMenu = false;
			return true;
		}
		KDProcessHoldButtons();
		return true;
	}
	if (KDProcessHoldButtons()) return true;




	return false;
}

function KinkyDungeonHandleClick(event: MouseEvent) {
	allowMusic = true;
	KDLastForceRefresh = CommonTime() - KDLastForceRefreshInterval - 10;
	if (KDAwaitingModLoad) return true;
	if (KinkyDungeonState != KDLastClickState || CommonTime() - KDClickStateChangeTime < KDClickStateLockoutTime) return true;
	if (KDContextMenu && KDCurrentHoverButton?.contextMenu
	) {
		if (!MouseIn(KDContextXX, KDContextYY, KDContextW, KDContextH)) {
			KDContextMenu = false;
			return true;
		}
		KDProcessButtons();
		return true;
	} else if (KDContextMenu && KDDrawGameContextMenu[KinkyDungeonDrawState]
	) {
		if (!MouseIn(KDContextXX, KDContextYY, KDContextW, KDContextH)) {
			KDContextMenu = false;
			return true;
		}
		KDProcessButtons();
		return true;
	}
	if (KDProcessButtons()) return true;



	if (MouseIn(1885, 25, 90, 90) && (!KDPatched)) {
		ElementRemove("saveDataField");
		ElementRemove("saveInputField");
		KinkyDungeonExit();
		return true;
	}
	if (KinkyDungeonState == "Journey") {
		if (MouseIn(875, 350, 750, 64)) {
			KDJourney = "";
			KinkyDungeonState = "Stats";
			return true;
		} else if (MouseIn(875, 450, 750, 64)) {
			KDJourney = "Random";
			KinkyDungeonState = "Stats";
			return true;
		} else if (MouseIn(875, 550, 750, 64)) {
			KDJourney = "Harder";
			KinkyDungeonState = "Stats";
			return true;
		} else if (MouseIn(1075, 850, 350, 64)) {
			KinkyDungeonState = "Menu";
			return true;
		}
	} else if (KinkyDungeonState == "Diff") {

		KDUpdatePlugSettings(true, false);
	} else if (KinkyDungeonState == "Stats") {

		// Removed and moved to DrawButtonKDEx
	} else if (KinkyDungeonState == "TileEditor") {
		KDHandleTileEditor();
	}  else if (KinkyDungeonState == "Load"){
		if (MouseIn(875, 750, 350, 64)) {
			KinkyDungeonNewGame = 0;
			KDMapData.Grid = "";
			if (!KDToggles.OverrideOutfit)
				KinkyDungeonConfigAppearance = false;
			if (KDToggles.OverrideOutfit) KinkyDungeonNewDress = true;
			KinkyDungeonInitialize(1, true);
			MiniGameKinkyDungeonCheckpoint = "grv";

			

			if (KDToggles.OverrideOutfit) {
				KinkyDungeonNewDress = true;
				CharacterReleaseTotal(KinkyDungeonPlayer);
				KinkyDungeonDressSet();
				CharacterNaked(KinkyDungeonPlayer);
				KinkyDungeonInitializeDresses();
				KDRefreshCharacter.set(KinkyDungeonPlayer, true);
			}

			if (KDTryLoadGame(ElementValue("saveInputField"), KDToggles.OverrideConsent)) {
				if (KDToggles.OverrideConsent) {
					KDToggles.OverrideConsent = false;
					KDSaveToggles();
				}
				KDSendEvent('loadGame');
				//KDInitializeJourney(KDJourney);
				if (KDMapData.Grid == "") KinkyDungeonCreateMap(KinkyDungeonMapParams[(KinkyDungeonMapIndex[MiniGameKinkyDungeonCheckpoint] || MiniGameKinkyDungeonCheckpoint)], KDMapData.RoomType || "", KDMapData.MapMod || "", MiniGameKinkyDungeonLevel, false, true);
				ElementRemove("saveInputField");
				KinkyDungeonState = "Game";

				if (KinkyDungeonKeybindings) {
					KDCommitKeybindings();
				}
				KDModsAfterGameStart();
			}
			return true;
		}
	} else if (KinkyDungeonState == "LoadOutfit"){
		let Char = KDSpeakerNPC || KinkyDungeonPlayer;
		if (MouseIn(875, 750, 350, 64) && Char == KinkyDungeonPlayer) {
			KDSaveCodeOutfit(Char);
			CharacterReleaseTotal(Char);
			if (Char == KinkyDungeonPlayer)
				KinkyDungeonDressSet();
			KDRefreshCharacter.set(Char, true);
			KinkyDungeonDressPlayer(Char, true);
			KinkyDungeonState = "Wardrobe";
			KDClearPaletteFilters()
			KDCanRevertFlag = false;
			//KDWardrobeCallback = null;
			//KDWardrobeRevertCallback = null;

			// Return to menu
			ElementRemove("saveInputField");
			return true;
		} else if (MouseIn(1275, 750, 350, 64)) {
			if (StandalonePatched) {
				KDRestoreOutfit(KinkyDungeonPlayer);
				KinkyDungeonState = "Wardrobe";
				KDClearPaletteFilters()
				KDCanRevertFlag = false;
				KDWardrobeCallback = null;
				KDWardrobeRevertCallback = null;
			} else {
				KinkyDungeonState = "Menu";
			}
			ElementRemove("saveInputField");
			return true;
		}
	} else if (KinkyDungeonState == "Consent") {
		return true;
	} else if (KinkyDungeonState == "Menu" || KinkyDungeonState == "Lose") {

		if (KDSavingProgress()) {
			// Nothing!
		} else {


			if (MouseIn(1100, 150, 100, 100)) {
				TestMode = !TestMode;
			}

		}

	} else if (KinkyDungeonState == "Save") {
		if (!KinkyDungeonIsPlayer()) KinkyDungeonState = "Game";
		if (MouseIn(1075, 750, 350, 64)) {
			KinkyDungeonState = "Game";
			ElementRemove("saveDataField");
			return true;
		}
	} else if (KinkyDungeonState == "Game") {
		if (KinkyDungeonIsPlayer()) KinkyDungeonClickGame(event);
	} else if (KinkyDungeonState == "Keybindings") {
		// Replaced by DrawButtonKDEx
	} else if (KinkyDungeonState == "Toggles") {
		// Replaced by DrawBackNextButtonKDEx


	}


	return false;
}

function KDCycleIndex(index: number, length: number, amount: number): number {
	return (index + length + amount) % length;
}

/**
 * Handles clicks during the kinky dungeon game
 */
function KinkyDungeonClick(): void {
	//
}

function KDClick(event: MouseEvent) {
	//let origState = KinkyDungeonState;
	//let origDrawState = KinkyDungeonDrawState;
	if (KinkyDungeonState == "Logo") {
		//KinkyDungeonState = "Consent";
		//KDLogoStartTime = CommonTime();
		return true;
	}
	else
	if (KinkyDungeonState == "Intro") {
		if (CommonTime() < KDLogoStartTime + KDLogoEndTime2) {
			CommonTime(); // ...
			FillRectKD(kdcanvas, kdpixisprites, "greyfade", {
				Left: 0, Top: 0, Width: 2000,
				Height: 1000,
				Color: "#383F4F", alpha: Math.max(0, 1 - (CommonTime() - KDLogoStartTime) / KDLogoEndTime2), zIndex: 200
			});
		}
		let currentProgress = KDIntroStage < KDIntroProgress.length ? KDIntroProgress[KDIntroStage] : 1;
		if (currentProgress < 3) {
			for (let i = 0; i <= KDIntroStage && i < KDIntroProgress.length; i++) {
				KDIntroProgress[i] = 3;
			}

		}
		KDIntroStage += 1;
		if (KDIntroStage > KDIntroProgress.length) {
			KinkyDungeonState = "Menu";
			PIXI.BaseTexture.defaultOptions.scaleMode = PIXI.SCALE_MODES.LINEAR;
			
			KDCheckedConsentAtStartup = false;
			KDUpdatedSeenConsents = false;
			// Draw the PC for one
			let Char = (KinkyDungeonState == "LoadOutfit" ? KDSpeakerNPC : null) || KinkyDungeonPlayer;
			DrawCharacter(Char, 0, 0, .01, 
				undefined, undefined, undefined, 
				undefined, undefined, KinkyDungeonPlayer == Char ? KDToggles.FlipPlayer : false);
			KDLogoStartTime = CommonTime();
		}
		else if (KDIntroStage < KDIntroProgress.length) {
			KDIntroProgress[KDIntroStage] = -0.33; // UI delay
		}
		else
			KDIntroProgress[KDIntroStage - 1] = 4; // UI delay
	} else
	if (KinkyDungeonHandleClick(event)) {
		if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/Click.ogg");
	} else {
		KDCancelConfirms();
	}
	if (KinkyDungeonReplaceConfirm > 0) KinkyDungeonReplaceConfirm -= 1;


	//if (origState != KinkyDungeonState || origDrawState != origDrawState) {
	lastGlobalRefresh = CommonTime() - GlobalRefreshInterval + 100;
	//}
}

function KDCancelConfirms() {
	// just the one for now to avoid causing other problems
	KinkyDungeonReplaceColorConfirm = -999;
}

/**
 * Handles exit during the kinky dungeon game
 */
function KinkyDungeonExit(): void {
	KinkyDungeonGameKey.removeKeyListener();
	CommonDynamicFunction(MiniGameReturnFunction + "()");

	// Refresh the player character if needed
	if (ArcadeDeviousChallenge && KinkyDungeonPlayerNeedsRefresh) {
		if (ServerPlayerIsInChatRoom()) {
			ChatRoomCharacterUpdate(DefaultPlayer);
		} else {
			CharacterRefresh(DefaultPlayer);
		}
	}

	if (CharacterAppearancePreviousEmoticon) {
		CharacterSetFacialExpression(DefaultPlayer, "Emoticon", CharacterAppearancePreviousEmoticon);
		CharacterAppearancePreviousEmoticon = "";
	}

	if (MiniGameKinkyDungeonLevel > Math.max(KinkyDungeonRep, ReputationGet("Gaming")) || Math.max(KinkyDungeonRep, ReputationGet("Gaming")) > KinkyDungeonMaxLevel) {
		KinkyDungeonRep = Math.max(KinkyDungeonRep, MiniGameKinkyDungeonLevel);
		DialogSetReputation("Gaming", KinkyDungeonRep);
	}

	if (CurrentScreen == "ChatRoom" && KinkyDungeonState != "Menu" && KDLose) {
		let Dictionary = [
			{ Tag: "SourceCharacter", Text: CharacterNickname(DefaultPlayer), MemberNumber: DefaultPlayer.MemberNumber },
			{ Tag: "KinkyDungeonLevel", Text: String(MiniGameKinkyDungeonLevel)},
		];
		ChatRoomPublishCustomAction("KinkyDungeonLose", false, Dictionary);
	}
	CharacterRefresh(DefaultPlayer, true);

	KinkyDungeonTeardownCrashHandler();
}




/**
 * Handles key presses during the mini game. (Both keyboard and mobile)
 */
function KinkyDungeonKeyDown(): void {
	// n/a
}



let mouseDown = false;
let MouseClicked = false;
let DisableButtonsOneFrame = false;

let LastHoldTime = 0;
let LongHoldThresh = 750;
let LongHoldPinged = false;

let HoldStartTime = 0;
let HoldStartPosX = 0;
let HoldStartPosY = 0;
let HoldEndPosX = 0;
let HoldEndPosY = 0;

/** Becomes true if at any point a touch moves more than HoldMoveThresh px from initial point */
let HoldMoved = false;
let HoldMoveThresh = 140;


	
window.addEventListener('mousemove', function(event) {
	lastWasTouch = false;
});

window.addEventListener('click', function(event) {
	MouseMove(event, true);
	if ((!CommonIsMobile || !MouseClicked) && !mouseHoldTaken) {
		//let touch = event.touches[0];
		if (!DisableButtonsOneFrame)
			KDClick(event);
	}
	MouseClicked = true;
	mouseDown = false;
	//CommonClick(event);
});
window.addEventListener('mousedown', function(event) {
	if (document.activeElement != event.target && KDIsFocusable(document.activeElement)) {
		(document.activeElement as HTMLElement).blur();
	}
	mouseDown = true;
	HoldStartTime = CommonTime();
	HoldMoved = false;
	LongHoldPinged = false;

	if (PIXICanvas) {
		HoldStartPosX = Math.round((event.pageX - PIXICanvas.offsetLeft) * 2000 / PIXICanvas.clientWidth);
		HoldStartPosY = Math.round((event.pageY - PIXICanvas.offsetTop) * 1000 / PIXICanvas.clientHeight);
	} else if (MainCanvas) {
		HoldStartPosX = Math.round((event.pageX - MainCanvas.canvas.offsetLeft) * 2000 / MainCanvas.canvas.clientWidth);
		HoldStartPosY = Math.round((event.pageY - MainCanvas.canvas.offsetTop) * 1000 / MainCanvas.canvas.clientHeight);
	}
	
	dragStartX = MouseX;
	dragStartY = MouseY;
	lastWasTouch = false;

	if (!CommonIsMobile)
		MouseClicked = true;
});
let dragStartX = -1;
let dragStartY = -1;
window.addEventListener('touchstart', function(event) {
	MouseClicked = true;
	HoldMoved = false;
	LongHoldPinged = false;
	HoldStartTime = CommonTime();
	//if (CommonIsMobile) {
	let touch = event.touches[0];
	if (PIXICanvas) {
		MouseX = Math.round((touch.pageX - PIXICanvas.offsetLeft) * 2000 / PIXICanvas.clientWidth);
		MouseY = Math.round((touch.pageY - PIXICanvas.offsetTop) * 1000 / PIXICanvas.clientHeight);
	} else if (MainCanvas) {
		MouseX = Math.round((touch.pageX - MainCanvas.canvas.offsetLeft) * 2000 / MainCanvas.canvas.clientWidth);
		MouseY = Math.round((touch.pageY - MainCanvas.canvas.offsetTop) * 1000 / MainCanvas.canvas.clientHeight);
	}
	dragStartX = MouseX;
	dragStartY = MouseY;
	//CommonClick(event);
	CommonTouchList = event.touches;
	mouseDown = true;
	MouseClicked = false;
	//}
});

let lastWasTouch = true;

window.addEventListener('touchmove', function(event) {
	let touch = event.touches[0];
	let startedInPlayableArea = KDMouseInPlayableArea();

	if (PIXICanvas) {
		MouseX = Math.round((touch.pageX - PIXICanvas.offsetLeft) * 2000 / PIXICanvas.clientWidth);
		MouseY = Math.round((touch.pageY - PIXICanvas.offsetTop) * 1000 / PIXICanvas.clientHeight);
	} else if (MainCanvas) {
		MouseX = Math.round((touch.pageX - MainCanvas.canvas.offsetLeft) * 2000 / MainCanvas.canvas.clientWidth);
		MouseY = Math.round((touch.pageY - MainCanvas.canvas.offsetTop) * 1000 / MainCanvas.canvas.clientHeight);
	}

	if (!HoldMoved) {
		if (PIXICanvas) {
			if (KDistEuclidean(MouseX - HoldStartPosX, MouseY - HoldStartPosY) > HoldMoveThresh) {
				HoldMoved = true;
			}
		} else if (MainCanvas) {
			if (KDistEuclidean(MouseX - HoldStartPosX, MouseY - HoldStartPosY) > HoldMoveThresh) {
				HoldMoved = true;
			}
		}
	}

	if ((startedInPlayableArea && !KDMouseInPlayableArea() && !KinkyDungeonTargetingSpell)
		|| (!startedInPlayableArea && KDMouseInPlayableArea())) {
		MouseClicked = true; // To prevent KDClick on end
	}
	if ((KDistEuclidean(MouseX - dragStartX, MouseY - dragStartY) > PIXIHeight * 0.14)) {
		KDDoSetTargetLoc();
		MouseClicked = true; // To prevent KDClick on end
	}
});
window.addEventListener('touchend', function(event: TouchEvent) {

	let touch = event.touches[0];
	if (PIXICanvas) {
		HoldEndPosX = MouseX;
		HoldEndPosY = MouseY;
	} else if (MainCanvas) {
		HoldEndPosX = MouseX;
		HoldEndPosY = MouseY;
	}

	LastHoldTime = CommonTime() - HoldStartTime;


	if (mouseDown && !MouseClicked) {
		if (!mouseHoldTaken) {
			if (!DisableButtonsOneFrame) {
				KDClick(undefined);
				lastWasTouch = true;
			}
		}
		MouseClicked = true;
	} else {
		if (!HoldMoved && LastHoldTime > LongHoldThresh) {
			if (KDMouseInPlayableArea()) {
				let wasContextOpen = KDContextMenu;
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
					KDContextX = MouseX;
					KDContextY = MouseY;
					KDContextStage = "";
				} else if (!wasContextOpen) {
					// @ts-ignore
					KDNonContextActions(CommonIsMobile, document.activeElement?.type == "text" || document.activeElement?.type == "textarea");
				}
			}
		}
		MouseClicked = false;
	}

	mouseDown = false;
	lastWasTouch = true;

	
	dragStartX = -1;
	dragStartY = -1;

});


window.addEventListener('mouseup', function(event) {
	mouseDown = false;
	if (!CommonIsMobile && !mouseHoldTaken)
		MouseClicked = false;


	if (!HoldMoved) {
		if (PIXICanvas) {
			let tempx = Math.round((event.pageX - PIXICanvas.offsetLeft) * 2000 / PIXICanvas.clientWidth);
			let tempy = Math.round((event.pageY - PIXICanvas.offsetTop) * 1000 / PIXICanvas.clientHeight);
			if (KDistEuclidean(tempx - HoldStartPosX, tempy - HoldStartPosY) > HoldMoveThresh) {
				HoldMoved = true;
			}
		} else if (MainCanvas) {
			let tempx = Math.round((event.pageX - MainCanvas.canvas.offsetLeft) * 2000 / MainCanvas.canvas.clientWidth);
			let tempy = Math.round((event.pageY - MainCanvas.canvas.offsetTop) * 1000 / MainCanvas.canvas.clientHeight);
			if (KDistEuclidean(tempx - HoldStartPosX, tempy - HoldStartPosY) > HoldMoveThresh) {
				HoldMoved = true;
			}
		}
	}




	if (PIXICanvas) {
		HoldEndPosX = Math.round((event.pageX - PIXICanvas.offsetLeft) * 2000 / PIXICanvas.clientWidth);
		HoldEndPosY = Math.round((event.pageY - PIXICanvas.offsetTop) * 1000 / PIXICanvas.clientHeight);
	} else if (MainCanvas) {
		HoldEndPosX = Math.round((event.pageX - MainCanvas.canvas.offsetLeft) * 2000 / MainCanvas.canvas.clientWidth);
		HoldEndPosY = Math.round((event.pageY - MainCanvas.canvas.offsetTop) * 1000 / MainCanvas.canvas.clientHeight);
	}

	
	dragStartX = -1;
	dragStartY = -1;

	LastHoldTime = CommonTime() - HoldStartTime;
});
window.addEventListener('wheel', function(event) {
	if (Math.abs(event.deltaX)
		&& Math.sign(event.deltaX) != Math.sign(KDScrollCapacitorX))
		KDScrollCapacitorX = 0;
	if (Math.abs(event.deltaY)
		&& Math.sign(event.deltaY) != Math.sign(KDScrollCapacitorY))
		KDScrollCapacitorY = 0;
	KDScrollCapacitorX += event.deltaX;
	KDScrollCapacitorY += event.deltaY;

	if (Math.abs(KDScrollCapacitorX) >= KDScrollCapacitorFactor
		|| Math.abs(KDScrollCapacitorY) >= KDScrollCapacitorFactor) {

		KDMouseWheel({
			deltaX: Math.abs(KDScrollCapacitorX) >= KDScrollCapacitorFactor ?
				KDScrollCapacitorX : 0,
			deltaY: Math.abs(KDScrollCapacitorY) >= KDScrollCapacitorFactor ?
				KDScrollCapacitorY : 0,
		});
		if (Math.abs(KDScrollCapacitorX) >= KDScrollCapacitorFactor)
			KDScrollCapacitorX = 0;
		if (Math.abs(KDScrollCapacitorY) >= KDScrollCapacitorFactor)
			KDScrollCapacitorY = 0;
	}
	
});

let KDScrollCapacitorFactor = 100;
let KDScrollCapacitorX = 0;
let KDScrollCapacitorY = 0;


/**
 * Game keyboard input handler object. Contains the functions and properties required to handle key press events.
 * @constant
 */
let KinkyDungeonGameKey: any = {
	keyPressed : [false, false, false, false, false, false, false, false, false],

	KEY_UP:		'KeyB',
	KEY_DOWN:	'KeyV',
	KEY_LEFT:	'KeyC',
	KEY_RIGHT:	'KeyX',
	KEY_UPLEFT:	'KeyC',
	KEY_UPRIGHT:	'KeyB',
	KEY_DOWNLEFT:	'KeyX',
	KEY_DOWNRIGHT:	'KeyV',
	KEY_WAIT:	'KeyV',
	KEY_SKIP:	'KeyEnter',

	load : function(){
		KinkyDungeonGameKey.keyPressed = [false, false, false, false, false, false, false, false, false];
		KinkyDungeonGameKey.addKeyListener();
	},

	addKeyListener : function () {
		window.addEventListener('keydown', KinkyDungeonGameKey.keyDownEvent);
		window.addEventListener('keyup', KinkyDungeonGameKey.keyUpEvent);
	},
	removeKeyListener : function () {
		window.removeEventListener('keydown', KinkyDungeonGameKey.keyDownEvent);
		window.removeEventListener('keyup', KinkyDungeonGameKey.keyUpEvent);
	},
	keyDownEvent : {
		handleEvent : function (event: KeyboardEvent) {
			let code = !(event.code.includes("Digit") || (event.key.length == 1 && event.code != "Space")) ? event.code : event.key.toUpperCase();
			if (!KDLastKeyTime[code] || (!code.includes("Shift") && event.shiftKey)) {
				KinkyDungeonKeybindingCurrentKey = code;
				KDLastKeyTime[KinkyDungeonKeybindingCurrentKey] = CommonTime();
			}
			switch(code){
				case KinkyDungeonGameKey.KEY_UP:
					if(!KinkyDungeonGameKey.keyPressed[0]){
						KinkyDungeonGameKey.keyPressed[0] = true;
					}
					break;
				case KinkyDungeonGameKey.KEY_DOWN:
					if(!KinkyDungeonGameKey.keyPressed[1]){
						KinkyDungeonGameKey.keyPressed[1] = true;
					}
					break;
				case KinkyDungeonGameKey.KEY_LEFT:
					if(!KinkyDungeonGameKey.keyPressed[2]){
						KinkyDungeonGameKey.keyPressed[2] = true;
					}
					break;
				case KinkyDungeonGameKey.KEY_RIGHT:
					if(!KinkyDungeonGameKey.keyPressed[3]){
						KinkyDungeonGameKey.keyPressed[3] = true;
					}
					break;
				case KinkyDungeonGameKey.KEY_UPLEFT:
					if(!KinkyDungeonGameKey.keyPressed[4]){
						KinkyDungeonGameKey.keyPressed[4] = true;
					}
					break;
				case KinkyDungeonGameKey.KEY_UPRIGHT:
					if(!KinkyDungeonGameKey.keyPressed[5]){
						KinkyDungeonGameKey.keyPressed[5] = true;
					}
					break;
				case KinkyDungeonGameKey.KEY_DOWNLEFT:
					if(!KinkyDungeonGameKey.keyPressed[6]){
						KinkyDungeonGameKey.keyPressed[6] = true;
					}
					break;
				case KinkyDungeonGameKey.KEY_DOWNRIGHT:
					if(!KinkyDungeonGameKey.keyPressed[7]){
						KinkyDungeonGameKey.keyPressed[7] = true;
					}
					break;
				case KinkyDungeonGameKey.KEY_WAIT:
					if(!KinkyDungeonGameKey.keyPressed[8]){
						KinkyDungeonGameKey.keyPressed[8] = true;
					}
					break;
				case KinkyDungeonGameKey.KEY_SKIP:
					if(!KinkyDungeonGameKey.keyPressed[9]){
						KinkyDungeonGameKey.keyPressed[9] = true;
						KDConfirmDeleteSave = false; KinkyDungeonReplaceColorConfirm = -999; 
					}
					break;
				case "PageUp":
					if (!KDPageScrollableLists(-1)) {
						KDMouseWheel({
							deltaX: 0,
							deltaY: -100,
						});
					}
					break;
				case "PageDown":
					if (!KDPageScrollableLists(1)) {
						KDMouseWheel({
							deltaX: 0,
							deltaY: 100,
						});
					}
					break;
			}
		}
	},
	keyUpEvent : {
		handleEvent : function (event: KeyboardEvent) {
			let code = !(event.code.includes("Digit") || (event.key.length == 1 && event.code != "Space")) ? event.code : event.key.toUpperCase();

			KinkyDungeonKeybindingCurrentKeyRelease = code;
			if (KinkyDungeonKeybindingCurrentKeyRelease) KinkyDungeonGameKeyUp(KDLastKeyTime[KinkyDungeonKeybindingCurrentKeyRelease]);
			if (KDLastKeyTime[code]) delete KDLastKeyTime[code];
			KinkyDungeonKeybindingCurrentKeyRelease = '';
			switch(code){
				case KinkyDungeonGameKey.KEY_UP:
					if (KinkyDungeonGameKey.keyPressed[0]) KinkyDungeonLastMoveTimerStart = 0;
					KinkyDungeonGameKey.keyPressed[0] = false;
					break;
				case KinkyDungeonGameKey.KEY_DOWN:
					if (KinkyDungeonGameKey.keyPressed[1]) KinkyDungeonLastMoveTimerStart = 0;
					KinkyDungeonGameKey.keyPressed[1] = false;
					break;
				case KinkyDungeonGameKey.KEY_LEFT:
					if (KinkyDungeonGameKey.keyPressed[2]) KinkyDungeonLastMoveTimerStart = 0;
					KinkyDungeonGameKey.keyPressed[2] = false;
					break;
				case KinkyDungeonGameKey.KEY_RIGHT:
					if (KinkyDungeonGameKey.keyPressed[3]) KinkyDungeonLastMoveTimerStart = 0;
					KinkyDungeonGameKey.keyPressed[3] = false;
					break;
				case KinkyDungeonGameKey.KEY_UPLEFT:
					if (KinkyDungeonGameKey.keyPressed[4]) KinkyDungeonLastMoveTimerStart = 0;
					KinkyDungeonGameKey.keyPressed[4] = false;
					break;
				case KinkyDungeonGameKey.KEY_UPRIGHT:
					if (KinkyDungeonGameKey.keyPressed[5]) KinkyDungeonLastMoveTimerStart = 0;
					KinkyDungeonGameKey.keyPressed[5] = false;
					break;
				case KinkyDungeonGameKey.KEY_DOWNLEFT:
					if (KinkyDungeonGameKey.keyPressed[6]) KinkyDungeonLastMoveTimerStart = 0;
					KinkyDungeonGameKey.keyPressed[6] = false;
					break;
				case KinkyDungeonGameKey.KEY_DOWNRIGHT:
					if (KinkyDungeonGameKey.keyPressed[7]) KinkyDungeonLastMoveTimerStart = 0;
					KinkyDungeonGameKey.keyPressed[7] = false;
					break;
				case KinkyDungeonGameKey.KEY_WAIT:
					if (KinkyDungeonGameKey.keyPressed[8]) KinkyDungeonLastMoveTimerStart = 0;
					KinkyDungeonGameKey.keyPressed[8] = false;
					break;
				case KinkyDungeonGameKey.KEY_SKIP:
					if (KinkyDungeonGameKey.keyPressed[9]) KinkyDungeonLastMoveTimerStart = 0;
					KinkyDungeonGameKey.keyPressed[9] = false;
					break;
			}

		}
	},
};



/**
 * Outputs a savegame
 */
function KinkyDungeonGenerateSaveData(): KinkyDungeonSave {
	let save = {} as KinkyDungeonSave;
	save.startingClass = KinkyDungeonClassMode;
	save.version = TextGet("KDVersionStr");
	save.level = MiniGameKinkyDungeonLevel;
	save.checkpoint = MiniGameKinkyDungeonCheckpoint;
	save.rep = KinkyDungeonGoddessRep; // 神的声望
	save.costs = KinkyDungeonShrineCosts;
	save.pcosts = KinkyDungeonPenanceCosts;
	save.dress = KinkyDungeonCurrentDress;
	save.gold = KinkyDungeonGold;
	save.points = KinkyDungeonSpellPoints;
	save.id = KinkyDungeonEnemyID;
	save.idspell = KinkyDungeonSpellID;
	save.choices = KinkyDungeonSpellChoices;
	save.choices_wep = KinkyDungeonWeaponChoices;
	save.choices_arm = KinkyDungeonArmorChoices;
	save.choices_con = KinkyDungeonConsumableChoices;
	save.choices2 = KinkyDungeonSpellChoicesToggle;
	save.buffs = KinkyDungeonPlayerBuffs;
	save.lostitems = KinkyDungeonLostItems;
	save.rescued = KinkyDungeonRescued;
	save.aid = KinkyDungeonAid;
	save.seed = KinkyDungeonSeed;
	save.statchoice = Array.from(KinkyDungeonStatsChoice);
	//save.mapIndex = KinkyDungeonMapIndex;
	save.KDStruggleDrawMode = KDStruggleDrawMode;

	save.flags = Array.from(KinkyDungeonFlags);
	save.KDCommanderRoles = Array.from(KDCommanderRoles);
	save.faction = KinkyDungeonFactionRelations;
	save.perks = KDUnlockedPerks;
	save.inventoryVariants = KinkyDungeonRestraintVariants;
	save.weaponVariants = KinkyDungeonWeaponVariants;
	save.consumableVariants = KinkyDungeonConsumableVariants;
	save.uniqueHits = Array.from(KDUniqueBulletHits);

	save.KinkyDungeonCurrentTick = KinkyDungeonCurrentTick;

	save.saveStat = {
		version: TextGet("KDVersionStr"),
		appearance: JSON.parse(JSON.stringify(KinkyDungeonPlayer.Appearance)),
		default: JSON.parse(JSON.stringify(KDGetDressList().Default)),
		poses: JSON.parse(JSON.stringify(KDCurrentModels.get(KinkyDungeonPlayer).Poses)),
		Palette: KinkyDungeonPlayer.Palette,
		metadata: KinkyDungeonPlayer.metadata,

		ConsentArray: JSON.parse(JSON.stringify(KDConsentArray)),

		outfit: KDGameData.Outfit,
		name: KDGameData.PlayerName,
		pronoun: KDGameData.PlayerPronoun,
		level: MiniGameKinkyDungeonLevel,
		sp: Math.round(KinkyDungeonStatStamina * 10) + '/' + KinkyDungeonStatStaminaMax * 10,
		mp: Math.round(KinkyDungeonStatMana * 10) + '/' + KinkyDungeonStatManaMax * 10,
		wp: Math.round(KinkyDungeonStatWill * 10) + '/' + KinkyDungeonStatWillMax * 10,
		dp: Math.round(KinkyDungeonStatDistraction * 10) + '/' + KinkyDungeonStatDistractionMax * 10,
	};

	let spells = [];
	let newInv: item[] = [];

	for (let inv of KinkyDungeonFullInventory()) {
		let item = Object.assign({}, inv);
		newInv.push(item);
	}

	for (let spell of KinkyDungeonSpells) {
		spells.push(spell.name);
	}

	save.spells = spells;
	save.inventory = newInv;
	save.KDGameData = KDGameData;
	KDMapData.RandomPathablePoints = {};
	save.KDMapData = KDMapData;
	KinkyDungeonGenNavMap();
	save.KDEventData = KDEventData;
	save.KDWorldMap = KDWorldMap;
	save.KDCurrentWorldSlot = KDCurrentWorldSlot;
	save.KinkyDungeonPlayerEntity = KinkyDungeonPlayerEntity;

	save.KDPersonalAlt = JSON.stringify(KDPersonalAlt);
	save.KDPersistentNPCs = JSON.stringify(KDPersistentNPCs);
	save.KDDeletedIDs = JSON.stringify(KDDeletedIDs);


	save.picks = KinkyDungeonItemCount("Pick");
	save.rkeys = KinkyDungeonItemCount("RedKey");
	save.bkeys = KinkyDungeonItemCount("BlueKey");
	save.mana = KinkyDungeonStatMana;
	save.manapool = KinkyDungeonStatManaPool;
	save.stamina = KinkyDungeonStatStamina;
	save.willpower = KinkyDungeonStatWill;
	save.distraction = KinkyDungeonStatDistraction;
	save.distractionlower = KinkyDungeonStatDistractionLower;
	save.wep = KinkyDungeonPlayerWeapon;
	save.npp = KinkyDungeonNewGame;
	save.diff = KinkyDungeonStatsChoice.get("randomMode");

	return save;
}

let KDSaveQueue: KinkyDungeonSave[] = [];
let KDSaveBusy = false;

function KinkyDungeonSaveGame(ToString: boolean = false): KinkyDungeonSave {
	// Make a deep copy
	let save = JSON.parse(JSON.stringify(KinkyDungeonGenerateSaveData()));

	if (!ToString && !KDGameData.TestState) {
		KDSaveQueue.push(save);
	}

	return save;
}


enum SaveType {
	Game     = 'game',
	Outfit   = 'outfit',
	Wardrobe = 'wardrobe',	// Complete outfit collection; TBD
}

interface SaveWorkerMsg {
	op:	'cmp' | 'err' | 'cmp-legacy';
	type:	SaveType;
	data:	string;
}

let KDSaveTimeout = 600000; // 10 minutes
async function KinkyDungeonCompressSave(save: string, type = SaveType.Game): Promise<string> {
	if (window.Worker) {
		const workerMsg: SaveWorkerMsg = {
			op:	KDToggles.NativeCompression  ? 'cmp'  : 'cmp-legacy',
			type:	type,
			data:	save
		};
		const myWorker = new Worker("out/saveworker.js");
		let pp = new Promise<SaveWorkerMsg>(function (resolve, reject) {
			myWorker.onmessage = function(e) {
				console.log('Compressed data received from worker');
				resolve(e.data);
			}
			//myWorker.postMessage(save);
			myWorker.postMessage(workerMsg);
			console.log('Save message posted to worker');
			setTimeout(reject, KDSaveTimeout); // 10 min timeout
		});
		return Promise.resolve(pp)
			.then((v) => {
				console.log('Yay');
				myWorker.terminate();
				return v.data;})
			.catch((_v) => {
				console.log('Nay');
				myWorker.terminate();
				return LZString.compressToBase64(save);});
	} else {
		/**
		 * IMPORTANT: Keep this block in sync with saveworker.js.
		 */
		console.log('Your browser doesn\'t support web workers.');
		const mime_type = `application/vnd.straightlaced.kinkydungeon.save.${type.toString()}+gzip;version=2`;

		
		/** Base64-encode bytes; chunked so large saves don't overflow String.fromCharCode's argument limit. */
		function bytesToBase64 (bytes) {
			let bin = "";
			const chunk = 0x8000;
			for (let i = 0; i < bytes.length; i += chunk) {
				bin += String.fromCharCode.apply (null, bytes.subarray (i, i + chunk));
			}
			return btoa (bin);
		}

		/** same output format as compressNative. */
		function compressFflate (data, mime_type) {
			//@ts-ignore
			if (typeof fflate == 'undefined') throw new Error ("fflate not available");
			//@ts-ignore
			const save_z = fflate.gzipSync (fflate.strToU8 (data));
			return `data:${mime_type};base64,${bytesToBase64 (save_z)}`;
		}


		if (KDToggles.NativeCompression) {
			try {
				// Blob.  CompressionStream discards MIME-type; we'll add it later.
				const save_b_js = new Blob ([save]);
				const save_pipe = save_b_js.stream().pipeThrough (new CompressionStream ('gzip'));

				// Compressed blob.
				const resp = new Response (save_pipe, { headers: [["Content-Type", mime_type ]]});
				const save_b_z = await resp.blob();

				// Snarfed from MDN Web docs.
				async function toBase64DataURL (blob: Blob): Promise<string> {
					return await new Promise ((resolve, reject) => {
						const reader = Object.assign (new FileReader(), {
							onload:  () => resolve (reader.result as string),
							onerror: () => reject (reader.error)
						});
						reader.readAsDataURL (blob);
					});
				}

				const save_z64 = await toBase64DataURL (save_b_z);

				return save_z64;
			} catch (err) {
				try {
					console.log (`Caught ${err}; falling back to fflate...`);
					return compressFflate (save, mime_type);
				} catch (err) {
					console.log (`Caught ${err}; falling back to LZString...`);
				}
			}

		}
		
		
		return LZString.compressToBase64 (save);
	}
}

/** Synchronous save- uses library to gzip instead of CompressionStream */
function KDCompressSync(save: string, type = SaveType.Game): string {
	/**
	 * IMPORTANT: Keep this block in sync with saveworker.js.
	 */
	console.log('Your browser doesn\'t support web workers.');
	const mime_type = `application/vnd.straightlaced.kinkydungeon.save.${type.toString()}+gzip;version=2`;

	
	/** Base64-encode bytes; chunked so large saves don't overflow String.fromCharCode's argument limit. */
	function bytesToBase64 (bytes) {
		let bin = "";
		const chunk = 0x8000;
		for (let i = 0; i < bytes.length; i += chunk) {
			bin += String.fromCharCode.apply (null, bytes.subarray (i, i + chunk));
		}
		return btoa (bin);
	}

	/** same output format as compressNative. */
	function compressFflate (data, mime_type) {
		//@ts-ignore
		if (typeof fflate == 'undefined') throw new Error ("fflate not available");
		//@ts-ignore
		const save_z = fflate.gzipSync (fflate.strToU8 (data));
		return `data:${mime_type};base64,${bytesToBase64 (save_z)}`;
	}


	if (KDToggles.NativeCompression) {
		try {
			return compressFflate (save, mime_type);
		} catch (err) {
			console.log (`Caught ${err}; falling back to LZString...`);
		}

	}
	
	
	return LZString.compressToBase64 (save);
}

/**
 * Decompress a save code into JSON.
 *
 * @param save - Compressed save code, either old-style LZString, or new `data:` URL.
 * @param expected_type - Expected type of save.
 * @return - JSON string, suitable for parsing; or null if the expected_type doesn't match the code's type.
 */
function KinkyDungeonDecompressSave (save: string, expected_type = SaveType.Game, quiet: boolean = true): string | null
{
	if (!save  ||  !save.trim) {
		return null;
	}

	/*
	 * Trim leading/trailing whitespace, and join newline-separated
	 * lines into single string.
	 */
	save = "".concat (...save.trim().split ('\n'));

	if (!save.startsWith ('data:')) {
		/*  Legacy LSZtring save code.  */
		if (!quiet)
			console.log ("Decompressing old-style LZString save code...");
		return LZString.decompressFromBase64 (save);
	}

	/*
	 * New style `data:` URL.
	 * Verify type and version number.  (Don't need to match against the whole thing.)
	 */
	const save_head = save.slice (0, 256);

	/*
	 * Check save type.
	 * TODO: Test for `+gzip` and skip decompression if it's not there.
	 */
	let re = /vnd.straightlaced.kinkydungeon.save.(\w+)(?:\+gzip)?;/
	let res = save_head.match (re);
	if (!res  ||  res.length < 2) {
		console.log ("Unrecognized save type.");
		return null;
	}
	const save_type = res[1];
	if (save_type != expected_type) {
		console.log (`Expected save code type ${expected_type}, got ${save_type}.`);
		return null;
	}

	/*
	 * Check version.
	 */
	re = /;version=(\d+);/
	res = save_head.match (re);
	if (!res  ||  res.length < 2) {
		console.log ("Missing version in save code.");
		return null;
	}
	const save_version = res[1];
	if (Number (save_version) != 2) {
		console.log (`Unsupported save version ${save_version}`);
		return null;
	}

	try {
		const b64 = save.slice(save.indexOf(',') + 1);
		const bin = atob(b64);
		const bytes = new Uint8Array(bin.length);
		for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
		//@ts-ignore
		return new TextDecoder().decode(fflate.gunzipSync(bytes));
	} catch (err) {
		console.log(`Save code decompression failed: ${err}`);
	}
	return null;
}

let KDShowLoading = false;

// LZString code
// N4IgNgpgbhYgXARgDQgMYAsJoNYAcB7ASwDsAXBABlQCcI8FQBxDAgZwvgFoBWakAAo0ibAiQg0EvfgBkIAQzJZJ8fgFkIZeXFWoASgTwQqqAOpEwO/gFFIAWwjk2JkAGExAKwCudFwElLLzYiMSoAX1Q0djJneGAIkAIaACNYgG0AXUisDnSskAATOjZYkAARCAAzeS8wClQAcwIwApdCUhiEAGZUSBgwWNBbCAcnBBQ3Tx9jJFQAsCCQknGEtiNLPNRSGHIkgE8ENNAokjYvO3lkyEYQEnkHBEECMiW1eTuQBIBHL3eXsgOSAixzEZwuVxmoDuD3gTxeYgAylo7KR5J9UD8/kQAStkCDTudLtc4rd7jM4UsAGLCBpEVrfX7kbGAxDAkAAdwUhGWJOh5IA0iQiJVjGE2cUyDR5B0bnzHmUvGgyAAVeRGOQNZwJF4NDBkcQlca9Ai4R7o0ASqUy3lk+WKlVqiCUiCaNTnOwHbVEXX6iCG2bgE04M1hDJhIA=
function KinkyDungeonLoadGame(String: string = null, kdloadconsent = false): boolean {
	localStorage.setItem('KDLastSaveSlot', "" + KDSaveSlot);
	KinkyDungeonSendEvent("beforeLoadGame", {});
	KDShowLoading = true;
	setTimeout(() => {
		KDShowLoading = false;
	}, 1000);
	const src_str = String  ||  localStorage.getItem('KinkyDungeonSave')  ||  loadedsaveslots[KDSaveSlot-1];

	if (src_str) {
		//const str = DecompressB64 (src_str);
		const str = KinkyDungeonDecompressSave (src_str, undefined, false);

		let saveData: KinkyDungeonSave = JSON.parse(str);
		if (    saveData
		    &&  saveData.spells != undefined
		    &&  saveData.level != undefined
		    &&  saveData.checkpoint != undefined
		    &&  saveData.inventory != undefined
		    &&  saveData.costs != undefined
		    &&  saveData.rep != undefined
		    &&  saveData.dress != undefined)
		{
			if (!KDToggles.OverrideOutfit && saveData.saveStat) {
				if (saveData.saveStat.default) {
					KDGetDressList().Default = saveData.saveStat.default;
				}
				KinkyDungeonPlayer.Palette = saveData.saveStat.Palette;
				KinkyDungeonPlayer.metadata = saveData.saveStat.metadata;
			}

			KDPathfindingCacheFails = 0;
			KDPathfindingCacheHits = 0;
			KDPathCache = new Map();
			KDThoughtBubbles = new Map();

			KDMapData.Entities = [];
			KDCommanderRoles = new Map();
			KDUpdateEnemyCache = true;
			if (saveData.flags && saveData.flags.length) KinkyDungeonFlags = new Map(saveData.flags);
			MiniGameKinkyDungeonLevel = saveData.level;
			if (Array.from(Object.keys(KinkyDungeonMapParams)).includes(saveData.checkpoint))
				MiniGameKinkyDungeonCheckpoint = saveData.checkpoint;
			else MiniGameKinkyDungeonCheckpoint = "grv";
			KinkyDungeonShrineCosts = saveData.costs;
			KinkyDungeonGoddessRep = saveData.rep;
			KinkyDungeonCurrentDress = saveData.dress;
			KDGameData.KinkyDungeonSpawnJailers = 0;
			KDGameData.KinkyDungeonSpawnJailersMax = 0;
			if (saveData.startingClass) KinkyDungeonClassMode = saveData.startingClass;
			if (saveData.KinkyDungeonCurrentTick) KinkyDungeonCurrentTick = saveData.KinkyDungeonCurrentTick;
			if (saveData.seed) KDsetSeed(saveData.seed);
			if (saveData.pcosts) KinkyDungeonPenanceCosts = saveData.pcosts;
			if (saveData.choices) KinkyDungeonSpellChoices = saveData.choices;
			if (saveData.choices_wep) KinkyDungeonWeaponChoices = saveData.choices_wep;
			if (saveData.choices_arm) KinkyDungeonArmorChoices = saveData.choices_arm;
			if (saveData.choices_con) KinkyDungeonConsumableChoices = saveData.choices_con;
			if (saveData.choices2) KinkyDungeonSpellChoicesToggle = saveData.choices2;
			if (saveData.buffs) KinkyDungeonPlayerBuffs = saveData.buffs;
			if (saveData.gold != undefined) KinkyDungeonGold = saveData.gold;
			if (saveData.id != undefined) KinkyDungeonEnemyID = saveData.id;
			if (saveData.idspell != undefined) KinkyDungeonSpellID = saveData.idspell;
			if (saveData.points != undefined) KinkyDungeonSpellPoints = saveData.points;
			if (saveData.lostitems != undefined) KinkyDungeonLostItems = saveData.lostitems;
			if (saveData.rescued != undefined) KinkyDungeonRescued = saveData.rescued;
			if (saveData.aid != undefined) KinkyDungeonAid = saveData.aid;
			if (saveData.KDCurrentWorldSlot) KDCurrentWorldSlot = saveData.KDCurrentWorldSlot;
			if (saveData.KDStruggleDrawMode !== undefined) KDStruggleDrawMode = saveData.KDStruggleDrawMode;


			KDOrigStamina = KinkyDungeonStatStamina*10;
			KDOrigWill = KinkyDungeonStatWill*10;
			KDOrigMana = KinkyDungeonStatMana*10;
			KDOrigDistraction = KinkyDungeonStatDistraction*10;
			KDGameData = JSON.parse(JSON.stringify(KDGameDataBase));
			if (!KDGameData.HeelPowerEffective) KDGameData.HeelPowerEffective = 0; // compatibility
			if (saveData.KDGameData != undefined) KDGameData = Object.assign({}, saveData.KDGameData);

			if (!KDGameData.NamesGenerated) KDGameData.NamesGenerated = {};
			if (!KDGameData.Containers) KDGameData.Containers = {};
			if (!KDGameData.NPCRestraints) KDGameData.NPCRestraints = {};
			if (!KDGameData.BulletWarnings) KDGameData.BulletWarnings = [];
			if (!KDGameData.SummitFurniture) KDGameData.SummitFurniture = {};

			InitFacilities();

			KDEventData = JSON.parse(JSON.stringify(KDEventDataBase));
			//@ts-ignore
			if (saveData.KDEventData != undefined) KDEventData = Object.assign({}, saveData.KDEventData);
			if (saveData.inventoryVariants) KinkyDungeonRestraintVariants = saveData.inventoryVariants;
			if (saveData.weaponVariants) KinkyDungeonWeaponVariants = saveData.weaponVariants;
			if (saveData.consumableVariants) KinkyDungeonConsumableVariants = saveData.consumableVariants;

			if (saveData.statchoice != undefined) KinkyDungeonStatsChoice = new Map(saveData.statchoice);
			if (saveData.uniqueHits != undefined) KDUniqueBulletHits = new Map(saveData.uniqueHits);

			KDLoadConsentFromSave(saveData, kdloadconsent);

			KinkyDungeonSexyMode = KinkyDungeonStatsChoice.get("arousalMode");
			KinkyDungeonItemMode = KinkyDungeonStatsChoice.get("itemMode") ? 1 : 0;
			//KinkyDungeonSexyPlug = KinkyDungeonStatsChoice.get("arousalModePlug");
			//KinkyDungeonSexyPlugFront = KinkyDungeonStatsChoice.get("arousalModePlugNoFront");
			//KinkyDungeonSexyPiercing = KinkyDungeonStatsChoice.get("arousalModePiercing");
			KinkyDungeonRandomMode = KinkyDungeonStatsChoice.get("randomMode");
			KinkyDungeonSaveMode = KinkyDungeonStatsChoice.get("saveMode");
			KinkyDungeonHardMode = KinkyDungeonStatsChoice.get("hardMode");
			KinkyDungeonExtremeMode = KinkyDungeonStatsChoice.get("extremeMode");
			//KinkyDungeonPerksMode = KinkyDungeonStatsChoice.get("perksMode");
			KinkyDungeonPerksMode = KinkyDungeonStatsChoice.get("hardperksMode") ? 2 : (KinkyDungeonStatsChoice.get("perksMode") ? 1 : 0);
			KinkyDungeonEasyMode = KinkyDungeonStatsChoice.get("norescueMode") ? 2 : (KinkyDungeonStatsChoice.get("easyMode") ? 1 : 0);
			KinkyDungeonProgressionMode = KinkyDungeonStatsChoice.get("escapekey") ? "Key" : KinkyDungeonStatsChoice.get("escaperandom") ? "Random" : KinkyDungeonStatsChoice.get("escapeselect") ? "Select" : "Key";


			if (!KDToggles.OverrideOutfit && saveData.saveStat) {
				if (saveData.saveStat.poses || saveData.saveStat.appearance || saveData.saveStat.default) {
					KinkyDungeonPlayer.Appearance = AppearanceItemParse(JSON.stringify(saveData.saveStat.appearance));
					/** breaks the link */
					KDRefreshSelectedModel(KinkyDungeonPlayer);
					KDGetDressList().Default = saveData.saveStat.default;
					KDCurrentModels.get(KinkyDungeonPlayer).Poses = saveData.saveStat.poses;
					KinkyDungeonPlayer.Palette = saveData.saveStat.Palette;
					KinkyDungeonPlayer.metadata = saveData.saveStat.metadata;
					UpdateModels(KinkyDungeonPlayer);
					
				}
			}
			if (saveData.stats) {
				if (saveData.stats.mana != undefined) KinkyDungeonStatMana = saveData.stats.mana;
				if (saveData.stats.manapool != undefined) KinkyDungeonStatManaPool = saveData.stats.manapool;
				if (saveData.stats.stamina != undefined) KinkyDungeonStatStamina = saveData.stats.stamina;
				if (saveData.stats.willpower != undefined) KinkyDungeonStatWill = saveData.stats.willpower;
				if (saveData.stats.distraction != undefined) KinkyDungeonStatDistraction = saveData.stats.distraction;
				if (saveData.stats.distractionlower != undefined) KinkyDungeonStatDistractionLower = saveData.stats.distractionlower;
				if (saveData.stats.wep != undefined) KDSetWeapon(saveData.stats.wep);
				if (saveData.stats.npp != undefined) KinkyDungeonNewGame = saveData.stats.npp;
			} else {

				if (saveData.mana != undefined) KinkyDungeonStatMana = saveData.mana;
				if (saveData.manapool != undefined) KinkyDungeonStatManaPool = saveData.manapool;
				if (saveData.stamina != undefined) KinkyDungeonStatStamina = saveData.stamina;
				if (saveData.willpower != undefined) KinkyDungeonStatWill = saveData.willpower;
				if (saveData.distraction != undefined) KinkyDungeonStatDistraction = saveData.distraction;
				if (saveData.distractionlower != undefined) KinkyDungeonStatDistractionLower = saveData.distractionlower;
				if (saveData.wep != undefined) KDSetWeapon(saveData.wep);
				if (saveData.npp != undefined) KinkyDungeonNewGame = saveData.npp;
			}

			//@ts-ignore
			if (saveData.faction != undefined) KinkyDungeonFactionRelations = saveData.faction;
			KDInitFactions();
			if (typeof KDGameData.TimeSinceLastVibeStart === "number") KDGameData.TimeSinceLastVibeStart = {};
			if (typeof KDGameData.TimeSinceLastVibeEnd === "number") KDGameData.TimeSinceLastVibeEnd = {};

			if (!KDGameData.AlreadyOpened) KDGameData.AlreadyOpened = [];

			if (saveData.perks) {
				KDUnlockedPerks = saveData.perks;
				KDLoadPerks();
			}
			KDUnlockPerk();

			KDInitInventory();


			for (let item of saveData.inventory) {
				if (item.type == Restraint) {
					let restraint = KinkyDungeonGetRestraintByName(item.name);
					if (restraint) {
						let sd = KDToggles.Sound;
						KDToggles.Sound = false;
						KinkyDungeonAddRestraint(restraint, 0, true, item.lock, undefined, undefined, undefined, undefined, item.faction, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, true); // Add the item
						KDToggles.Sound = sd;
						let createdrestraint = KinkyDungeonGetRestraintItem(restraint.Group);
						if (createdrestraint) createdrestraint.lock = item.lock; // Lock if applicable
						if (createdrestraint) createdrestraint.events = item.events; // events if applicable
						if (item.dynamicLink) {
							let host = item;
							let link = item.dynamicLink;
							while (link) {
								if (!KinkyDungeonGetRestraintByName(link.name)) {
									//host = link; do not chjange the host
									link = link.dynamicLink;
									host.dynamicLink = link;
								} else {
									host = link;
									link = link.dynamicLink;
								}

							}
						}
						KinkyDungeonInventoryAdd(item);
					}
				} else {
					if (KDConsumable(item) != undefined || KDWeapon(item) != undefined || KDRestraint(item) != undefined || KDOutfit(item) != undefined)
						KinkyDungeonInventoryAdd(item);
				}
				KDUpdateItemEventCache = true;
			}

			if (saveData.stats) {
				if (saveData.stats.picks != undefined && !KinkyDungeonItemCount("Pick"))
					KDAddConsumable("Pick", saveData.stats.picks);
				if (saveData.stats.keys != undefined && !KinkyDungeonItemCount("RedKey"))
					KDAddConsumable("RedKey", saveData.stats.keys);
				if (saveData.stats.bkeys != undefined && !KinkyDungeonItemCount("BlueKey"))
					KDAddConsumable("BlueKey", saveData.stats.bkeys);
			} else {

				if (saveData.picks != undefined && !KinkyDungeonItemCount("Pick"))
					KDAddConsumable("Pick", saveData.picks);
				if (saveData.rkeys != undefined && !KinkyDungeonItemCount("RedKey"))
					KDAddConsumable("RedKey", saveData.rkeys);
				if (saveData.bkeys != undefined && !KinkyDungeonItemCount("BlueKey"))
					KDAddConsumable("BlueKey", saveData.bkeys);
			}

			KinkyDungeonSpells = [];
			KDRefreshSpellCache = true;
			for (let spell of saveData.spells) {
				let sp = KinkyDungeonFindSpell(spell);
				if (sp) KDPushSpell(sp);
			}

			if (KDHasSpell("BattleRhythm") && !KDHasSpell("FighterOffhand")) {
				let sp = KinkyDungeonFindSpell("FighterOffhand");
				if (sp) KDPushSpell(sp);
			}
			KDMapData = undefined;
			if (saveData.KDWorldMap) {
				KDWorldMap = JSON.parse(JSON.stringify(saveData.KDWorldMap));
				if (saveData.KDCurrentWorldSlot) {
					let slot = KDGetWorldMapLocation({
						x: saveData.KDCurrentWorldSlot.x,
						y: saveData.KDCurrentWorldSlot.y,
					});
					if (slot) {
						let data = slot.data[KDGameData.RoomType];
						if (data) KDMapData = data;
					}
				}
			}
			if (saveData.KDPersistentNPCs) KDPersistentNPCs = JSON.parse(saveData.KDPersistentNPCs);
			if (saveData.KDDeletedIDs) KDDeletedIDs = JSON.parse(saveData.KDDeletedIDs);
			if (saveData.KDPersonalAlt) KDPersonalAlt = JSON.parse(saveData.KDPersonalAlt);

			if (saveData.KinkyDungeonPlayerEntity) KinkyDungeonPlayerEntity = saveData.KinkyDungeonPlayerEntity;
			if (saveData.KDMapData) {
				KDMapData = Object.assign(KDMapData || KDDefaultMapData(0, MiniGameKinkyDungeonLevel),
					JSON.parse(JSON.stringify(saveData.KDMapData)));
				if (!KDMapData.Traffic || KDMapData.Traffic.length == 0) KDGenerateBaseTraffic();
				KinkyDungeonGenNavMap();
			} else {
				if (saveData.KinkyDungeonEffectTiles) KDMapData.EffectTiles = saveData.KinkyDungeonEffectTiles;
				if (saveData.KinkyDungeonTiles) KDMapData.Tiles = saveData.KinkyDungeonTiles;
				if (saveData.KinkyDungeonTilesSkin) KDMapData.TilesSkin = saveData.KinkyDungeonTilesSkin;
				if (saveData.KinkyDungeonTilesMemory) KDMapData.TilesMemory = saveData.KinkyDungeonTilesMemory;
				if (saveData.KinkyDungeonRandomPathablePoints) KDMapData.RandomPathablePoints = saveData.KinkyDungeonRandomPathablePoints;
				if (saveData.KinkyDungeonRandomPathablePoints) RandomPathList = Object.values(saveData.KinkyDungeonRandomPathablePoints);
				if (saveData.KinkyDungeonEntities) KDMapData.Entities = saveData.KinkyDungeonEntities;
				if (saveData.KinkyDungeonBullets) KDMapData.Bullets = saveData.KinkyDungeonBullets;
				if (saveData.KinkyDungeonStartPosition) KDMapData.StartPosition = saveData.KinkyDungeonStartPosition;
				if (saveData.KinkyDungeonEndPosition) KDMapData.EndPosition = saveData.KinkyDungeonEndPosition;
				if (saveData.KinkyDungeonGrid) {
					KDMapData.Grid = saveData.KinkyDungeonGrid;
					KDMapData.GridWidth = saveData.KinkyDungeonGridWidth;
					KDMapData.GridHeight = saveData.KinkyDungeonGridHeight;
				}
				KinkyDungeonResetFog();
				if (saveData.KinkyDungeonFogGrid) KDMapData.FogGrid = saveData.KinkyDungeonFogGrid;
			}

			KDUnPackEnemies(KDMapData);
			for (let en of KDMapData.Entities) {
				if (en.id == -1 || en.player) {
					KinkyDungeonPlayerEntity = en;
				}
			}
			KinkyDungeonLeashingEnemy();
			KinkyDungeonJailGuard();
			if (saveData.KDCommanderRoles) KDCommanderRoles = new Map(saveData.KDCommanderRoles);

			KDUpdateEnemyCache = true;

			// bandaids
			if (KDWorldMap["0,0"])
				KDWorldMap["0,0"].main = "ShopStart";
			for (let enemy of KDMapData.Entities) {
				if (enemy.buffs) {
					for (let b of Object.keys(enemy.buffs)) {
						if (!enemy.buffs[b]) {
							delete enemy.buffs[b];
						}
					}
				}
			}

			if (typeof KDGameData.PreviousWeapon == 'string') KDGameData.PreviousWeapon = ["Unarmed", "Unarmed", "Unarmed", "Unarmed"];

			// validating chests
			if (KDGameData.Containers)
				for (let chest of Object.values(KDGameData.Containers)) {
					let newItems = {};
					for (let entry in chest.items) {
						if (KDItem(chest.items[entry])) {
							newItems[entry] = chest.items[entry];
						}
					}
					chest.items = newItems;
				}

			KinkyDungeonSetMaxStats();
			KDRefreshCharacter.set(KinkyDungeonPlayer, true);
			KDNaked = false;
			KinkyDungeonDressPlayer();
			if (KDToggles.OverrideOutfit) {
				KDInitProtectedGroups(KinkyDungeonPlayer);
				CharacterRefresh(KinkyDungeonPlayer);
			}
			KDRefresh = true;
			KDUpdateEnemyCache = true;
			if (KDGameData.Journey)
				KDJourney = KDGameData.Journey;
			//if (saveData.mapIndex && !saveData.mapIndex.length) KinkyDungeonMapIndex = saveData.mapIndex;

			if (!KDGameData.SlowMoveTurns) KDGameData.SlowMoveTurns = 0;
			if (String) {
				try {
					localStorage.setItem('KinkyDungeonSave', String);
				} catch (e: any) {
					KDSendMusicToast(e.message, 0);
					localStorage.setItem('KinkyDungeonSave', "");
					saveError = true;
				}
			}

			if (saveData.KDGameData && saveData.KDGameData.LastMapSeed) KDsetSeed(saveData.KDGameData.LastMapSeed);

			if (!KinkyDungeonMapIndex.grv || !KDGameData.JourneyProgression)
				KDInitializeJourney(KDGameData.Journey, MiniGameKinkyDungeonLevel);

			if (!KDGameData.JourneyMap) {
				KDInitJourneyMap(MiniGameKinkyDungeonLevel);
			}

			if (saveData.KDMapData || saveData.KinkyDungeonGrid) {
				KDUpdateVision();
			}

			// Fix old chastity
			for (let enemy of KDMapData.Entities) {
				if (enemy.buffs?.Chastity) {
					enemy.buffs.Chastity = JSON.parse(JSON.stringify(KDChastity));
				}
			}

			KDOrigMana = KinkyDungeonStatMana;
			KDOrigDistraction = KinkyDungeonStatDistraction;
			KDOrigStamina = KinkyDungeonStatStamina;
			KDOrigWill = KinkyDungeonStatWill;

			KinkyDungeonFloaters = [];
			KDFixNeeds();
			KDUpdateBuffsOnLoad();
			KDSortCollection();
			KinkyDungeonAdvanceTime(0, true, true);
			KinkyDungeonSendEvent("afterLoadGame", {});
			return true;
		}
	}
	return false;
}

function KDRandomGen(seed: string) {
	return sfc32(xmur3(KinkyDungeonSeed)(), xmur3(KinkyDungeonSeed)(), xmur3(KinkyDungeonSeed)(), xmur3(KinkyDungeonSeed)());
}

let KinkyDungeonSeed = (Math.random() * 4294967296).toString();
let KDRandom = KDRandomGen(KinkyDungeonSeed);


/**
 * @param {boolean} Native Decides whether or not to use native KDRandom to randomize
 */
function KDrandomizeSeed(Native: boolean) {
	let rand = Native ? KDRandom : () => {return Math.random();};
	KinkyDungeonSeed = (rand() * 4294967296).toString();
	for (let i = 0; i < 20; i++) {
		let index = rand() * KinkyDungeonSeed.length;
		KinkyDungeonSeed = KinkyDungeonSeed.replaceAt(index, String.fromCharCode(65 + Math.floor(rand()*50)) + String.fromCharCode(65 + Math.floor(rand()*50)));
	}
	KDRandom = sfc32(xmur3(KinkyDungeonSeed)(), xmur3(KinkyDungeonSeed)(), xmur3(KinkyDungeonSeed)(), xmur3(KinkyDungeonSeed)());
	for (let i = 0; i < 1000; i++) {
		KDRandom();
	}
}

function KDsetSeed(str: string) {
	KinkyDungeonSeed = str;
	KDRandom = sfc32(xmur3(KinkyDungeonSeed)(), xmur3(KinkyDungeonSeed)(), xmur3(KinkyDungeonSeed)(), xmur3(KinkyDungeonSeed)());
	for (let i = 0; i < 1000; i++) {
		KDRandom();
	}
}

/**
 * It takes a string and returns a function that returns a random number
 * @param str - The string to hash.
 * @returns A function that returns a random number.
 */
function xmur3(str: string) {
	let h = 1779033703 ^ str.length;
	for(let i = 0; i < str.length; i++) {
		h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
		h = h << 13 | h >>> 19;
	} return function() {
		h = Math.imul(h ^ (h >>> 16), 2246822507);
		h = Math.imul(h ^ (h >>> 13), 3266489909);
		return (h ^= h >>> 16) >>> 0;
	};
}

/**
 * It takes four 32-bit integers and returns a function that returns a random number between 0 and 1
 * @param a - The first parameter.
 * @param b - 0x9e3779b9
 * @param c - 0x9e3779b9
 * @param d - The seed.
 * @returns A function that returns a random number between 0 and 1.
 */
function sfc32(a: number, b: number, c: number, d: number) {
	return function() {
		a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0;
		let t = (a + b) | 0;
		a = b ^ b >>> 9;
		b = c + (c << 3) | 0;
		c = (c << 21 | c >>> 11);
		d = d + 1 | 0;
		t = t + d | 0;
		c = c + t | 0;
		return (t >>> 0) / 4294967296;
	};
}



/**
 * From https://gist.github.com/hyamamoto/fd435505d29ebfa3d9716fd2be8d42f0
 */
function hashCode(s: string) {
	let h = 0;
	for(let i = 0; i < s.length; i++)
		h = Math.imul(31, h) + s.charCodeAt(i) | 0;
	return h;
}

function TextGetKD(Text: string) {
	if (TextGet(Text))
		return TextGet(Text);
	else return KDLoadingTextKeys[Text] || "Missing text";
}


function KinkyDungeonCheckPlayerRefresh() {
	if (!ArcadeDeviousChallenge || CommonTime() < KinkyDungeonNextRefreshCheck) {
		return;
	}

	// We've exceeded the refresh check time - check again in 1 second
	KinkyDungeonNextRefreshCheck = CommonTime() + 1000;

	if (!KinkyDungeonPlayerNeedsRefresh) {
		return;
	}

	KinkyDungeonPlayerNeedsRefresh = false;

	if (ServerPlayerIsInChatRoom()) {
		ChatRoomCharacterUpdate(DefaultPlayer);
	} else {
		CharacterRefresh(DefaultPlayer);
	}
}

function CharacterCheckerGetLength(text: string): number{
	return text.length + CharacterCheckerMatchCJK(text).length;
}
function CharacterCheckerMatchCJK(text: string): string[] {
	return text.match(/[\u3000-\u9fff\uff01-\uffdc\uac00-\ud7af]/g) || [];
}
function CharacterCheckerHasCJK(text: string): boolean{
	return (/[\u3000-\u9fff\uff01-\uffdc\uac00-\ud7af]+/u).test(text);
}
function CharacterCheckerHasCJKSP(text: string): boolean{
	return (/[\uff1b\uff0c\uff1a\u201c\u201d\uff08\uff09\uff1f\uff01\uffe5\u3000-\u303f]+/g).test(text);
}


function KinkyDungeonGetCanvas(id: string): HTMLCanvasElement {
	const canvas = document.getElementById(id);
	if (!(canvas instanceof HTMLCanvasElement)) throw new Error(`Not a canvas element: ${canvas.id}`);
	return canvas;
}



function KDDrawGameSetupTabs(_xOffset: number = 500, xpad: number = 10, num: number = 3): number {
	if (KDGameData.PlayerName) {
		DrawTextFitKD(KDGameData.PlayerName, 250, 25, 480, KDBaseWhite, KDTextGray0, 32, "center", 20);
	}
	let tabwidth = 1500/num - 2*xpad;
	let ii = 0;


	if (!KinkyDungeonPreviousState || KinkyDungeonPreviousState == "Name" || KinkyDungeonPreviousState == "Diff") {
		DrawButtonKDEx("TabDiff", (_b) => {
			KinkyDungeonState = "Diff";
			return true;
		}, true, _xOffset + xpad*(ii+1) + tabwidth*ii, 10, tabwidth, 40, TextGet("KDDiffTab_Diff"), KDBaseWhite, undefined, undefined, undefined,
		KinkyDungeonState != "Diff", KDButtonColor, undefined, undefined,
	{
			hotkey: KDHotkeyToText(KinkyDungeonKeyTab[ii]),
			hotkeyPress: KinkyDungeonKeyTab[ii],
		});
		ii++;
		DrawButtonKDEx("TabChallenge", (_b) => {
			KinkyDungeonPreviousState = "";
			KinkyDungeonState = "Challenge";
			return true;
		}, true, _xOffset + xpad*(ii+1) + tabwidth*ii, 10, tabwidth, 40, TextGet("KDDiffTab_Challenge"), KDBaseWhite, undefined, undefined, undefined,
		KinkyDungeonState != "Challenge", KDButtonColor, undefined, undefined,
	{
			hotkey: KDHotkeyToText(KinkyDungeonKeyTab[ii]),
			hotkeyPress: KinkyDungeonKeyTab[ii],
		});
		ii++;
		DrawButtonKDEx("TabConsent", (_b) => {
			KinkyDungeonPreviousState = KinkyDungeonState;
			KinkyDungeonState = "CConsent";
			KDConsentFilter = "";
			return true;
		}, true, _xOffset + xpad*(ii+1) + tabwidth*ii, 10, tabwidth, 40, TextGet("KDDiffTab_Consent"), KDBaseWhite, undefined, undefined, undefined,
		KinkyDungeonState != "CConsent", KDButtonColor, undefined, undefined,
	{
			hotkey: KDHotkeyToText(KinkyDungeonKeyTab[ii]),
			hotkeyPress: KinkyDungeonKeyTab[ii],
		});
		ii++;
	}
	


	DrawButtonKDEx("backButton", (_b) => {
		KDShowConsents = null;
		if (KinkyDungeonPreviousState) {
			KinkyDungeonState = KinkyDungeonPreviousState;
			KinkyDungeonPreviousState = "";
			KDConsentFilter = "";
			return true;
		}
		KinkyDungeonState = KinkyDungeonState != "Diff" ? "Diff" : "Name";
		
		KDConsentFilter = "";
		return true;
	}, true, 1075, 900, 350, 64, TextGet(
		KinkyDungeonPreviousState ? "KDWardrobeSave" + KinkyDungeonPreviousState :  (KinkyDungeonState != "Diff"? "KDWardrobeSaveDiff" : "KDWardrobeSaveName")
	), KDBaseWhite, "", undefined, undefined, undefined, undefined,
	undefined, undefined, {
		hotkey: KDHotkeyToText(KinkyDungeonKeySkip[0]),
		hotkeyPress: KinkyDungeonKeySkip[0],
	});
	return ii;
}



function DecompressB64(str: string, expected_type?: SaveType): string {
	if (!str || !str.trim) return str;

	return KinkyDungeonDecompressSave(str, expected_type);
	//return LZString.decompressFromBase64("".concat(...str.trim().split('\n')));
}

let KDToggleTab = "Main";

function KDDrawToggleTabs(xOffset: number) {
	let w = 1990 - xOffset;
	FillRectKD(kdcanvas, kdpixisprites, "maintogglebg", {
		Left: xOffset,
		Top: canvasOffsetY_ui - 157,
		Width: w,
		Height: 977,
		Color: KDBaseBlack,
		LineWidth: 1,
		zIndex: -19,
		alpha: 0.3
	});
	DrawRectKD(kdcanvas, kdpixisprites, "maintogglebg2", {
		Left: xOffset,
		Top: canvasOffsetY_ui - 157,
		Width: w,
		Height: 977,
		Color: KDBaseBlack,
		LineWidth: 1,
		zIndex: -19,
		alpha: 0.9
	});
	let list = KDToggleGroups;
	let II = 0;
	for (let tab of list) {
		DrawButtonKDEx("TabTog" + tab, (_b) => {
			KDToggleTab = tab;
			return true;
		}, true, xOffset + II * w / list.length, 10, w / list.length - 4, 40,
		TextGet("KDToggleTab" + tab), KDBaseWhite, undefined, undefined, undefined,
		KDToggleTab != tab, KDButtonColor, undefined, undefined, {
			hotkey: KDHotkeyToText(KinkyDungeonKeySpell[II]),
			hotkeyPress: KinkyDungeonKeySpell[II],
		});
		II++;
	}
}

function KinkyDungeonMultiplayerUpdate(_delay) {
	// Do nothing. Placeholder for when/if there is ever any MP functionality
}

let saveFile = null;
let KDSAVEEXTENSION = '.kdsave';
let KDSAVEEXTENSION_GZ = '.kdsav2';
let KDOUTFITEXTENSION = '.kdoutfit';
let KDBACKUPEXTENSION = '.kdsettings';
let KDOUTFITBACKUP = '.kdcharbackup';
let KDSaveName = "";

function KDLoadSave(files) {
	for (let f of files) {
		if (f && f.name) {
			if (f.name.endsWith(KDSAVEEXTENSION)
				|| f.name.endsWith(KDSAVEEXTENSION_GZ)
				|| f.name.endsWith('.lzstr')
				|| f.name.endsWith('.txt')) {
				let str = "";
				KDSaveName = f.name;
				try {
					const reader = new FileReader();
					reader.addEventListener('load', (event) => {
						str = event.target.result.toString();
						ElementValue("saveInputField",
							str
						);
					});
					reader.readAsText(f);
				} catch (err) {
					console.log (err);
				}
				return;
			}
		}
	}
}


function downloadFile(filename: string, text: string) {
	const blob = new Blob([text], { type: 'text/plain' });
	const url = URL.createObjectURL(blob);

	const link = document.createElement('a');
	link.href = url;
	link.download = filename;
	link.textContent = 'Download Save';

	// Trigger a click event on the link to prompt the user to download
	const clickEvent = new MouseEvent('click', {
		view: window,
		bubbles: true,
		cancelable: true,
	});
	link.dispatchEvent(clickEvent);

	// Clean up the object URL after download
	URL.revokeObjectURL(url);
}

let KDBusyLoadingFile = false;
let KDBusySavingBackup = false;

async function KDLoadBackupDialog() {
	getFileInputType(KDBACKUPEXTENSION, (files) => {
		if (files.length > 0) {
			let file = files[0];
			let str = "";

			try {
				KDBusyLoadingFile = true;
				const reader = new FileReader();
				reader.addEventListener('load', async (event) => {
					str = event.target.result.toString();

					let jsonobj: KDFullBackupData = JSON.parse(str);
					if (jsonobj?.localStorage) {
						for (let key in jsonobj.localStorage) {
							localStorage.setItem(key, jsonobj.localStorage[key])
						}
					}
					if (jsonobj?.saveDB) {
						let result = await KinkyDungeonDBOpen().then(async (db) => {
							let ressucc = true;
							for (let key in jsonobj.saveDB) {
								let result = await new Promise<any>((resolve, reject) => {
									const transaction = db.transaction(KDGameSaveDBStoreName, "readwrite");
									const store = transaction.objectStore(KDGameSaveDBStoreName);
									const data = jsonobj.saveDB[key];
									const request = store.put(data, key);

									request.onsuccess = () => {
										resolve(null)
									};
									request.onerror = () => {
										reject(null);
									}
								}).then(() => {}, () => {ressucc = false;});
							}
							db.close();
							if (ressucc) {
								KDSendMusicToast(TextGet("KDBackupLoadSuccess"));
								KDReloadMainData(true);
							} else {
								KDSendMusicToast(TextGet("KDBackupLoadFail"));
							}
						});
					} else if (jsonobj.localStorage) {
						KDSendMusicToast(TextGet("KDBackupLoadSuccess"));
						KDReloadMainData(true);
					} else {
						KDSendMusicToast(TextGet("KDBackupLoadFail"));
					}
					
					
				});
				reader.readAsText(file);
			} catch (err) {
				console.log (err);
				KDSendMusicToast(TextGet("KDBackupLoadFail"));
			} finally {
				KDBusyLoadingFile = false;
			}

		}
	});
}

interface KDFullBackupData {
	localStorage: Record<string, string>,
	saveDB: Record<string, string>,
}

async function KDGenBackupString() : Promise<string> {
	return new Promise(async (res, _rej) => {
		KDBusySavingBackup = true;
		let ret = "";
		try {

			let obj: KDFullBackupData = {
				localStorage: {},
				saveDB: {},
			};

			for (let key in localStorage) {
				obj.localStorage[key] = localStorage.getItem(key);
			}
			await KinkyDungeonDBOpen().then((db) => {
				const transaction = db.transaction(KDGameSaveDBStoreName, "readonly");
				const store = transaction.objectStore(KDGameSaveDBStoreName);
				const keys = store.getAllKeys();

				return new Promise<any>((resolve, reject) => {
						keys.onsuccess = async (event) => {
							let keylist = (event.target as IDBRequest).result;
							for (let key of keylist) {
								await new Promise<any>((resolve, reject) => {
									const readkey = db.transaction(KDGameSaveDBStoreName, "readonly");
									const store = readkey.objectStore(KDGameSaveDBStoreName);
									let result = store.get(key);
									result.onsuccess = (event) => {
										let object_read: string = (event.target as IDBRequest).result
										obj.saveDB[key.toString()] = object_read;
										resolve(null);
									}
									result.onerror = (event) => {
										resolve(null);
									}
								}).then();
							}

							resolve(null);
						}
						keys.onerror = (event) => {
							console.log("Error getting save database!");
							resolve(null);
						}
					}).then();
			});
			ret = JSON.stringify(obj);
		} finally {
			KDBusySavingBackup = false;
		}
		res(ret);
	});
}

async function KDSaveBackupDialog(filename: string, text: string) {
	return new Promise<any>((resolve, reject) => {
		const blob = new Blob([text], { type: 'text/plain' });
			const url = URL.createObjectURL(blob);

			const link = document.createElement('a');
			link.href = url;
			link.download = filename;
			link.textContent = 'Download Full Backup';

			// Trigger a click event on the link to prompt the user to download
			const clickEvent = new MouseEvent('click', {
				view: window,
				bubbles: true,
				cancelable: true,
			});
			if (link.dispatchEvent(clickEvent)) {
				// Clean up the object URL after download
				URL.revokeObjectURL(url);
				resolve(null);
			} else {
				// Clean up the object URL after download
				URL.revokeObjectURL(url);
				reject(null);
			}
	});
	
}

function KDChangeZoom(change: number) {
	KDZoomIndex += change;
	if (KDZoomIndex < 0) KDZoomIndex = 0;
	else if (KDZoomIndex > KDZoomLevels.length - 1) KDZoomIndex = KDZoomLevels.length - 1;

	KinkyDungeonUpdateLightGrid = true;
	KDRedrawFog = 2;
	setTimeout(() => {KinkyDungeonAdvanceTime(0);}, 100);

	localStorage.setItem('zoomLvl', KDZoomIndex + "");


	KinkyDungeonSendActionMessage(10, TextGet("ZoomSet").replace("PCNT",
		"" + Math.round(100*(72 + KDZoomLevels[KDZoomIndex] * 12)/72)
	), KDBaseWhite, 1);
}

let KDMinimized = false;
let KDFocusSounds = setInterval(() => {
    if (document.hasFocus()) {
		KDMinimized = false;
    }
    else {
        KDMinimized = true;
    }
}, 100);

function KDSoundEnabled() {
	let enabled = KDToggles.Sound && (!KDToggles.SoundOffWhenMin || !KDMinimized);
	if (KDWebAudio) {

		if (enabled && KDWebAudio.state === "suspended") {
			KDWebAudio.resume().then(() => {
				console.log("Audio "+KDWebAudio.state)
			});
			
		} else if (!enabled && KDWebAudio.state === "running") {
			KDWebAudio.suspend().then(() => {
				console.log("Audio " + KDWebAudio.state)
			});
		}
	}
	return enabled;
}

async function RunGenMapCallback() {
	let ff = KDGenMapCallback;
	KDGenMapCallback = null;
	if (ff)
		(() => {
			KinkyDungeonState = ff();
		})();
}

function KDReloadChallenge() {
	KDSeenConsents = (localStorage.getItem("KDSeenConsents") ? JSON.parse(localStorage.getItem("KDSeenConsents")) : []) || [];
	
	KDConsentArray = (localStorage.getItem("KDConsentArray") ? JSON.parse(localStorage.getItem("KDConsentArray")) : {}) || {};
	KinkyDungeonSexyMode = localStorage.getItem("KinkyDungeonSexyMode") != undefined ? localStorage.getItem("KinkyDungeonSexyMode") == "True" : true;
	KinkyDungeonClassMode = localStorage.getItem("KinkyDungeonClassMode") != undefined ? localStorage.getItem("KinkyDungeonClassMode") : "Mage";
	//KinkyDungeonSexyPiercing = localStorage.getItem("KinkyDungeonSexyPiercing") != undefined ? localStorage.getItem("KinkyDungeonSexyPiercing") == "True" : false;
	//KinkyDungeonSexyPlug = localStorage.getItem("KinkyDungeonSexyPlug") != undefined ? localStorage.getItem("KinkyDungeonSexyPlug") == "True" : false;
	//KinkyDungeonSexyPlugFront = localStorage.getItem("KinkyDungeonSexyPlugFront") != undefined ? localStorage.getItem("KinkyDungeonSexyPlugFront") == "True" : false;
	KinkyDungeonProgressionMode = localStorage.getItem("KinkyDungeonProgressionMode") != undefined ? localStorage.getItem("KinkyDungeonProgressionMode") : "Key";
	KinkyDungeonSaveMode = localStorage.getItem("KinkyDungeonSaveMode") != undefined ? localStorage.getItem("KinkyDungeonSaveMode") == "True" : false;
	KinkyDungeonHardMode = localStorage.getItem("KinkyDungeonHardMode") != undefined ? localStorage.getItem("KinkyDungeonHardMode") == "True" : false;
	KinkyDungeonExtremeMode = localStorage.getItem("KinkyDungeonExtremeMode") != undefined ? localStorage.getItem("KinkyDungeonExtremeMode") == "True" : false;
	KinkyDungeonPerksMode = localStorage.getItem("KinkyDungeonPerksMode") != undefined ? parseInt(localStorage.getItem("KinkyDungeonPerksMode")) || 0 : 0;
	KinkyDungeonPerkProgressionMode = localStorage.getItem("KinkyDungeonPerkProgressionMode") != undefined ? parseInt(localStorage.getItem("KinkyDungeonPerkProgressionMode")) || 0 : 1;
	KinkyDungeonPerkBondageMode = localStorage.getItem("KinkyDungeonPerkBondageMode") != undefined ? parseInt(localStorage.getItem("KinkyDungeonPerkBondageMode")) || 0 : 1;
	KinkyDungeonPerkBondageVisMode = localStorage.getItem("KinkyDungeonPerkBondageVisMode") != undefined ? parseInt(localStorage.getItem("KinkyDungeonPerkBondageVisMode")) || 0 : 2;
	KinkyDungeonRandomMode = localStorage.getItem("KinkyDungeonRandomMode") != undefined ? localStorage.getItem("KinkyDungeonRandomMode") == "True" : false;
	KinkyDungeonEasyMode = localStorage.getItem("KinkyDungeonEasyMode") != undefined ? parseInt(localStorage.getItem("KinkyDungeonEasyMode")) || 0 : 0;
	KinkyDungeonItemMode = localStorage.getItem("KinkyDungeonItemMode") != undefined ? parseInt(localStorage.getItem("KinkyDungeonItemMode")) || 0 : 0;

}


let KDDontDrawToggleFilter: Record<string, boolean> = {
	Buttplug: true,
};
let KDCustomToggleTab: Record<string, () => void > = {
	Keybindings: () => {
		// Draw temp start screen
		DrawButtonKDEx("KBBack", () => {
			KinkyDungeonKeybindings = Object.assign({}, KinkyDungeonKeybindingsTemp);
			if (KinkyDungeonGameFlag) {
				KinkyDungeonState = "Game";
				if (KinkyDungeonKeybindings) {
					KDCommitKeybindings();
				}
			} else KinkyDungeonState = "Menu";
			localStorage.setItem("KinkyDungeonKeybindings", JSON.stringify(KinkyDungeonKeybindings));
			//ServerAccountUpdate.QueueData({ KinkyDungeonKeybindings: KinkyDungeonKeybindings });
			return true;
		}, true, 1450, 780, 350, 64, TextGet("GameReturnToMenu"), KDBaseWhite, "");

		// Draw temp start screen
		DrawButtonKDEx("KBBack2", () => {
			KinkyDungeonKeybindingsTemp = Object.assign({}, KinkyDungeonKeybindings);
			if (KinkyDungeonGameFlag) {
				KinkyDungeonState = "Game";
			} else KinkyDungeonState = "Menu";
			//ServerAccountUpdate.QueueData({ KinkyDungeonKeybindings: KinkyDungeonKeybindings });
			return true;
		}, true, 1450, 700, 350, 64, TextGet("GameReturnToMenu2"), 
		KDBaseWhite, "", undefined, undefined, undefined, undefined,
		undefined, undefined, {
			hotkey: KDHotkeyToText(KinkyDungeonKeySkip[0]),
			hotkeyPress: KinkyDungeonKeySkip[0],
		});

		// Draw temp start screen
		DrawButtonKDEx("KDReset", () => {
			KinkyDungeonKeybindingsTemp = Object.assign({}, KDDefaultKB);
			return true;
		}, true, 1450, 500, 350, 64, TextGet("KDResetKeys"), KDBaseWhite, "");



		// Draw key buttons

		let maxY = 850;

		let sY = 80;

		let X = 500;
		let Y = sY;
		let dX = 300;
		let dY = 40;
		let pad = 1;
		let xpad = 15;

		for (let key of Object.keys(KDDefaultKB)) {
			let txt = KDOptionFilter ? TextGet("KinkyDungeonKey" + key).toLocaleLowerCase() : "";

			if (KDOptionFilter != "" && !(txt == KDOptionFilter.toLocaleLowerCase() || txt.includes(KDOptionFilter.toLocaleLowerCase())))continue;
			DrawButtonKDEx("KB" + key, 
				() => {
					KDCurrentKeyBindSet = key;
					KinkyDungeonKeybindingCurrentKey = '';
					return true;
				}, true,
				X, Y, dX, dY, 
				TextGet("KinkyDungeonKey" + key) + ": '" + (KinkyDungeonKeybindingsTemp[key]) + "'",
				KinkyDungeonKeybindingsTemp[key] == KinkyDungeonKeybindingCurrentKey ? KDBaseWhite : "#aaaaaa", 
				"", undefined, undefined, KDCurrentKeyBindSet != key, 
				KDCurrentKeyBindSet == key ? KDButtonColorLight : KDButtonColor);

			Y += dY + pad;
			if (Y > maxY) {
				Y = sY;
				X += dX + xpad;
			}
		}

		if (KDCurrentKeyBindSet)
			DrawTextKD(TextGet("KinkyDungeonCurrentPress") + ": '" + (TextGet("KinkyDungeonKey" + KDCurrentKeyBindSet)) + "'", 1250, 900, KDBaseWhite, KDTextGray2);

		DrawTextKD(TextGet("KinkyDungeonCurrentPressInfo"), 1450, 950, KDBaseWhite, KDTextGray2);
	
	}
};

let KDCurrentKeyBindSet = "";

/** Milliseconds to pause when player is settled in something, to allow clicking to disable wait */
let KDBaseDelayWaitTime = 1250;
function KDDelayWaitTime() : number {
	let wt = 0;
	if (KDGameData.FocusControlToggle.AutoWaitSlow) wt = KDSlowWaitTime;
	else if (KDGameData.FocusControlToggle.AutoWaitNormal) wt = KDNormalWaitTime;
	else if (KDGameData.FocusControlToggle.AutoWaitFast) wt = KDFastWaitTime;
	else if (KDGameData.FocusControlToggle.AutoWaitVeryFast) wt = KDVeryFastWaitTime;
	return KDBaseDelayWaitTime + wt;
}
function KDRefreshSleep() {
	//KinkyDungeonSleepTime = Math.min(KinkyDungeonSleepTime, CommonTime() + 100000);
	KDUpdateWaitTime(100);
}



let KDCustomOptionsFontSize = {
	UI: 20,
	Main: 22,
};
let KDCustomOptionsSize = {
	Main: 54,
	UI: 50,
	"ClothesToggles": 48,
};
let KDCustomOptionsSpacing = {
	"Main": 64,
	UI: 54,
	"ClothesToggles": 52,
};


// Get the canvas offset with respect to the game window.
// x and y are pixel offsets from the edge of the window to the edge of the game canvas.
// width and height are window.innerWidth and window.innerHeight respectively.
// widthscale and heightscale are float values as a % of the game canvas size. These will currently always be the same.
//     -> For example, window width 1500 should return a scale of 0.75 because the base canvas is 2000x1000 at this writing.
// When referencing something such as hardpoints, use this scale to get actual pixel offsets.
// canvaswidth and canvasheight are the current actual width and height of the canvas.
// Returns { x, y, width, height, widthscale, heightscale, canvaswidth, canvasheight }
function KDGetWindowCanvasOffset() {
	let windowwidth = window.innerWidth;
	let windowheight = window.innerHeight;

	// Determine the ratio of the width x height and height x width
	let canvaswidth = KinkyDungeonGetCanvas("MainCanvas").width
	let canvasheight = KinkyDungeonGetCanvas("MainCanvas").height
	let canvasratio = canvaswidth / canvasheight
	let canvasratioinvert = Math.pow(canvasratio, -1)

	let offsetobject = { x: 0, y: 0, width: windowwidth, height: windowheight, widthscale: 1.0, heightscale: 1.0, canvaswidth: KinkyDungeonCanvas.width, canvasheight: KinkyDungeonCanvas.height }

	// The window has black bars on top and bottom
	if ((windowwidth / windowheight) < canvasratio) {
		offsetobject.y = (windowheight - (windowwidth * canvasratioinvert)) / 2
		let newscale = windowwidth / KinkyDungeonCanvas.width
		offsetobject.widthscale = newscale;
		offsetobject.heightscale = newscale;
		offsetobject.canvaswidth = KinkyDungeonCanvas.width * newscale
		offsetobject.canvasheight = KinkyDungeonCanvas.height * newscale
	}
	// The window has black bars on left and right
	if ((windowheight / windowwidth) < canvasratioinvert) {
		offsetobject.x = (windowwidth - (windowheight * canvasratio)) / 2
		let newscale = windowheight / KinkyDungeonCanvas.height
		offsetobject.widthscale = newscale;
		offsetobject.heightscale = newscale;
		offsetobject.canvaswidth = KinkyDungeonCanvas.width * newscale
		offsetobject.canvasheight = KinkyDungeonCanvas.height * newscale
	}

	return offsetobject
}

function KDResetPlayerTags(player?: entity) {
	if (player?.player || !player) {
		KinkyDungeonPlayerTags = new Map();
		if (KDEntityRestraintMetadata.get(player?.id || -1)) {
			KDEntityRestraintMetadata.delete(player?.id || -1);
		}
	} else {
		if (KDEntityRestraintMetadata.get(player.id)) {
			KDEntityRestraintMetadata.delete(player.id);
		}
	}
}

function KDTogglesDraw() {
	KDDrawToggleTabs(500);

	if (!KDDontDrawToggleFilter[KDToggleTab]) {
		DrawTextFitKD(
			TextGet("KDOptionFilter"),
			700, 890, 300, KDBaseWhite, KDTextGray0, 18, "center");
		let TF = KDTextField("OptionFilter", 550, 910,  300, 45, "text", "", "45");
		if (TF.Created) {
			KDOptionFilter = "";
			TF.Element.oninput = (_event: any) => {
				KDOptionFilter = ElementValue("OptionFilter");
			};
		}

	}
	
	if (KDCustomToggleTab[KDToggleTab]) {
		KDCustomToggleTab[KDToggleTab]();
	} else {
		if (KDToggleTab == "Main") {

			

			DrawButtonKDEx("kdtoggle_save", (b) => {

				KDGenBackupString().then((text) => {
					if (text) {
						KDSaveBackupDialog("KDFullBackup" + KDBACKUPEXTENSION, text).then(() => {
							KDSendMusicToast(TextGet("KDBackupSaveSuccess"));
						}, () => {
							KDSendMusicToast(TextGet("KDBackupSaveFail"));
						});;
					}
				})
				return true;
			}, !KDBusySavingBackup && !KinkyDungeonGameFlag, 
			PIXIWidth - 235, PIXIHeight - 100, 200, 64, 
			TextGet("KDFullBackup"), (KDBusySavingBackup || KinkyDungeonGameFlag) ? KDBaseLightGrey : KDBaseWhite,  undefined,  undefined,  undefined, 
			undefined,  undefined, undefined, undefined, {
				hoverData: {
					text: TextGet("KDFullBackupDesc")
				},
				onHover: KDRenderMouseTooltip,
				hotkey: KDHotkeyToText(KinkyDungeonKeyMenu[3]),
				hotkeyPress: KinkyDungeonKeyMenu[3],
			});
			
			DrawButtonKDEx("kdtoggle_load", (b) => {
				KDLoadBackupDialog();
				return true;
			}, !KDBusyLoadingFile && !KinkyDungeonGameFlag, 
			PIXIWidth - 450, 900, 200, 64, 
			TextGet("KDLoadBackup"), (KDBusySavingBackup || KinkyDungeonGameFlag) ? KDBaseLightGrey : KDBaseWhite,  undefined,  undefined,  undefined, 
			undefined,  undefined, undefined, undefined, {
				hoverData: {
					text: TextGet("KDLoadBackupDesc")
				},
				onHover: KDRenderMouseTooltip,
				hotkey: KDHotkeyToText(KinkyDungeonKeyMenu[4]),
				hotkeyPress: KinkyDungeonKeyMenu[4],
			});
		}

		let XX = KDToggleTab == "Main" ? 940 : 540;
		let YYstart = 60;
		let YYmax = 810;
		let by = YYstart;

		let YYd = KDCustomOptionsSpacing[KDToggleTab] || 74;
		let size = KDCustomOptionsSize[KDToggleTab] || 64;
		let XXd = 450;
		let toggles = Object.keys(KDToggles);
		//MainCanvas.textAlign = "left";
		for (let toggle of toggles.filter((tog) => {return KDToggleCategories[tog] == KDToggleTab || (!KDToggleCategories[tog] && KDToggleTab == "Main");})) {
			// Draw temp start screen
			let txt = KDOptionFilter ? TextGet("KDToggle" + toggle).toLocaleLowerCase() : "";
			
			if (KDOptionFilter != "" && !(txt == KDOptionFilter.toLocaleLowerCase() || txt.includes(KDOptionFilter.toLocaleLowerCase())))continue;
			DrawCheckboxKDEx("toggle" + toggle, () => {
				if (KDCustomToggleIndiv[toggle]) {
					if (KDCustomToggleIndiv[toggle](toggle)) {
						KDToggles[toggle] = !KDToggles[toggle];
					}
				} else
					KDToggles[toggle] = !KDToggles[toggle];
				KDSaveToggles();
				return true;
			}, true, XX, by, size, size, TextGet("KDToggle" + toggle), KDToggles[toggle], false, KDBaseWhite, undefined, {
				maxWidth: 350,
				fontSize: KDCustomOptionsFontSize[KDToggleTab] || 24,
				scaleImage: true,
			}, KDToggleTooltip(toggle));

			by += YYd;
			if (by > YYmax) {
				by = YYstart;
				XX += XXd;
			}
		}
		//MainCanvas.textAlign = "center";

		by = YYstart + 0;
		YYd = 72;
		let bx = 550;
		let CombarHeight = 50;


		if (KDToggleTab == "Main") {
			if (StandalonePatched) {
				DrawBackNextButtonKDEx("optResolution", (dir, _bdata) => {
					KDResolutionListIndex = KDCycleIndex(KDResolutionListIndex, KDResolutionList.length, dir);
					KDResolution = KDResolutionList[KDResolutionListIndex];
					KDResolutionConfirm = true;
					if (KDSoundEnabled()) AudioPlayInstantSoundKD(KinkyDungeonRootDirectory + "Audio/ClickError.ogg");
					localStorage.setItem("KDResolution", "" + KDResolutionListIndex);
					KDUpdateScreen();
					return true;
				}, true,
					bx, by, 350, CombarHeight,
					TextGet("KDResolution" + (KDResolutionConfirm ? "Confirm" : "")) + " " + Math.round(KDResolution * 50) + "%", KDBaseWhite, "",
					() => KDResolutionList[(KDResolutionListIndex + KDResolutionList.length - 1) % KDResolutionList.length] * 50 + "%",
					() => KDResolutionList[(KDResolutionListIndex + 1) % KDResolutionList.length] * 50 + "%");
				by += YYd;
				DrawBackNextButtonKDEx("optModelResolution", (dir, _bdata) => {
					KDModelResolutionListIndex = KDCycleIndex(KDModelResolutionListIndex, KDResolutionList.length, dir);
					KDModelResolution = KDResolutionList[KDModelResolutionListIndex];
					localStorage.setItem("KDModelResolution", "" + KDModelResolutionListIndex);
					KDRefreshAllModels();
					return true;
				}, true,
					bx, by, 350, CombarHeight,
					TextGet("KDModelResolution") + " " + Math.round(KDModelResolution * 50) + "%", KDBaseWhite, "",
					() => KDResolutionList[(KDModelResolutionListIndex + KDResolutionList.length - 1) % KDResolutionList.length] * 50 + "%",
					() => KDResolutionList[(KDModelResolutionListIndex + 1) % KDResolutionList.length] * 50 + "%");
				by += YYd;
				DrawBackNextButtonKDEx("optGamma", (dir, _bdata) => {
					KDGammaListIndex = KDCycleIndex(KDGammaListIndex, KDGammaList.length, dir);
					KDGamma = KDGammaList[KDGammaListIndex] || 0;
					localStorage.setItem("KDGamma", "" + KDGammaListIndex);
					kdgammafilterstore[0] = KDGamma;
					return true;
				}, true,
					bx, by, 350, CombarHeight, TextGet("KDGamma") + " " + (Math.round(KDGamma * 100) + "%"), KDBaseWhite, "",
					() => KDGammaList[(KDGammaListIndex + KDGammaList.length - 1) % KDGammaList.length] * 100 + "%",
					() => KDGammaList[(KDGammaListIndex + 1) % KDGammaList.length] * 100 + "%");
				by += YYd * 1.25;
				DrawBackNextButtonKDEx("optCharSize", (dir, _bdata) => {
					KDCharSizeListIndex = KDCycleIndex(KDCharSizeListIndex, KDCharSizeList.length, dir);
					KDCharSize = KDCharSizeList[KDCharSizeListIndex] || 0;
					localStorage.setItem("KDCharSize", "" + KDCharSizeListIndex);
					return true;
				}, true,
					bx, by, 350, CombarHeight, TextGet("KDCharSize") + " " + (Math.round(KDCharSize * 100) + "%"), KDBaseWhite, "",
					() => KDCharSizeList[(KDCharSizeListIndex + KDCharSizeList.length - 1) % KDCharSizeList.length] * 100 + "%",
					() => KDCharSizeList[(KDCharSizeListIndex + 1) % KDCharSizeList.length] * 100 + "%");
				by += YYd;
			}

			DrawBackNextButtonKDEx("optVibeVolume", (dir, _bdata) => {
				KDVibeVolumeListIndex = KDCycleIndex(KDVibeVolumeListIndex, KDVibeVolumeList.length, dir);
				KDVibeVolume = KDVibeVolumeList[KDVibeVolumeListIndex];
				localStorage.setItem("KDVibeVolume", "" + KDVibeVolumeListIndex);
				return true;
			}, true,
				bx, by, 350, CombarHeight, TextGet("KDVibeVolume") + " " + (KDVibeVolume * 100 + "%"), KDBaseWhite, "",
				() => KDVibeVolumeList[(KDVibeVolumeListIndex + KDVibeVolumeList.length - 1) % KDVibeVolumeList.length] * 100 + "%",
				() => KDVibeVolumeList[(KDVibeVolumeListIndex + 1) % KDVibeVolumeList.length] * 100 + "%");
			by += YYd;
			DrawBackNextButtonKDEx("optMusicVolume", (dir, _bdata) => {
				KDMusicVolumeListIndex = KDCycleIndex(KDMusicVolumeListIndex, KDMusicVolumeList.length, dir);
				KDMusicVolume = KDMusicVolumeList[KDMusicVolumeListIndex];
				localStorage.setItem("KDMusicVolume", "" + KDMusicVolumeListIndex);
				return true;
			}, true,
				bx, by, 350, CombarHeight, TextGet("KDMusicVolume") + " " + (KDMusicVolume * 100 + "%"), KDBaseWhite, "",
				() => KDMusicVolumeList[(KDMusicVolumeListIndex + KDMusicVolumeList.length - 1) % KDMusicVolumeList.length] * 100 + "%",
				() => KDMusicVolumeList[(KDMusicVolumeListIndex + 1) % KDMusicVolumeList.length] * 100 + "%");
			by += YYd;
			DrawBackNextButtonKDEx("optSfxVolume", (dir, _bdata) => {
				KDSfxVolumeListIndex = KDCycleIndex(KDSfxVolumeListIndex, KDSfxVolumeList.length, dir);
				KDSfxVolume = KDSfxVolumeList[KDSfxVolumeListIndex];
				localStorage.setItem("KDSfxVolume", "" + KDSfxVolumeListIndex);
				return true;
			}, true,
				bx, by, 350, CombarHeight, TextGet("KDSfxVolume") + " " + (KDSfxVolume * 100 + "%"), KDBaseWhite, "",
				() => KDSfxVolumeList[(KDSfxVolumeListIndex + KDSfxVolumeList.length - 1) % KDSfxVolumeList.length] * 100 + "%",
				() => KDSfxVolumeList[(KDSfxVolumeListIndex + 1) % KDSfxVolumeList.length] * 100 + "%");
			by += YYd;
			DrawBackNextButtonKDEx("optAnimSpeed", (dir, _bdata) => {
				KDAnimSpeedListIndex = KDCycleIndex(KDAnimSpeedListIndex, KDAnimSpeedList.length, dir);
				KDAnimSpeed = KDAnimSpeedList[KDAnimSpeedListIndex] || 0;
				localStorage.setItem("KDAnimSpeed", "" + KDAnimSpeedListIndex);
				return true;
			}, true,
				bx, by, 350, CombarHeight, TextGet("KDAnimSpeed") + " " + (KDAnimSpeed * 100 + "%"), KDBaseWhite, "",
				() => KDAnimSpeedList[(KDAnimSpeedListIndex + KDAnimSpeedList.length - 1) % KDAnimSpeedList.length] * 100 + "%",
				() => KDAnimSpeedList[(KDAnimSpeedListIndex + 1) % KDAnimSpeedList.length] * 100 + "%");
			by += YYd * 1.25;
			DrawBackNextButtonKDEx("optSelectedFont", (dir, _bdata) => {
				KDSelectedFontListIndex = KDCycleIndex(KDSelectedFontListIndex, KDSelectedFontList.length, dir);
				KDSelectedFont = KDFonts.get(KDSelectedFontList[KDSelectedFontListIndex])?.alias || KDFontName;
				localStorage.setItem("KDSelectedFont", "" + KDSelectedFontListIndex);
				return true;
			}, true,
				bx, by, 350, CombarHeight, TextGet("KDSelectedFont") + " " + (KDSelectedFont), KDBaseWhite, "",
				() => KDSelectedFontList[(KDSelectedFontListIndex + KDSelectedFontList.length - 1) % KDSelectedFontList.length],
				() => KDSelectedFontList[(KDSelectedFontListIndex + 1) % KDSelectedFontList.length]);
			by += YYd;
			DrawBackNextButtonKDEx("optButtonFont", (dir, _bdata) => {
				KDButtonFontListIndex = KDCycleIndex(KDButtonFontListIndex, KDButtonFontList.length, dir);
				KDButtonFont = KDFonts.get(KDButtonFontList[KDButtonFontListIndex])?.alias || KDFontName;
				localStorage.setItem("KDButtonFont", "" + KDButtonFontListIndex);
				return true;
			}, true,
				bx, by, 350, CombarHeight, TextGet("KDButtonFont") + " " + (KDButtonFont), KDBaseWhite, "",
				() => KDButtonFontList[(KDButtonFontListIndex + KDButtonFontList.length - 1) % KDButtonFontList.length],
				() => KDButtonFontList[(KDButtonFontListIndex + 1) % KDButtonFontList.length], undefined, undefined, undefined, {
					font: KDButtonFont
				});
			by += YYd;
			






		} else if (KDToggleTab == "Clothes") {
			let scale = 72;
			let x = 1500;
			let y = 100;
			let w = KDPaletteWidth;
			DrawTextFitKD(TextGet("KDBackgroundColor"), x + scale*(0.5 + w)/2, y, scale*w, KDBaseWhite, KDTextGray0, 20);


			let CF = KDTextField("KDBGColor", x + scale*(0.5 + w)/2 - 100, y + 24, 200, 30, undefined, KDBGColor + "", "7");
			if (CF.Created) {
				CF.Element.oninput = (_event: InputEvent) => {
					let value = ElementValue("KDBGColor");
					try {
						if (/^#[0-9A-F]{6}$/i.test(value)) {
							KDBGColor = value;
							localStorage.setItem("KDBGColor", KDBGColor);
						} else {
							KDBGColor = "";
						}
					} catch (err) {
						console.log("Invalid color");
					}

				};
			}


			KDDrawCustomPalettes(KDGetPalettes(KinkyDungeonPlayer), KinkyDungeonPlayer.ID + "_", x, 250, w, scale, undefined, undefined);

			let options = KDClothesToggles;

			let ii = 0;
			let spacing = KDCustomOptionsSpacing["ClothesToggles"] || 70;
			let size = KDCustomOptionsSize["ClothesToggles"] || 64;
			for (let o of options) {
				if (o.name) {
					DrawCheckboxKDEx("toggle" + o.name, () => {
						// @ts-ignore
						if (o.cb) o.cb();
						else {
							KDToggles[o.name] = !KDToggles[o.name];
							KDSaveToggles();
						}
						return true;
					}, true, x + 85, 948 - (spacing * Object.keys(options).length) + ii * spacing, size, size,
					TextGet("KDToggle" + o.name),
					KDToggles[o.name], false, KDBaseWhite, undefined, {
						maxWidth: 265,
						fontSize: 18,
						scaleImage: true,
					}, KDToggleTooltip(o.name));
				}
				ii++;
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

	}
}

let KDTickleReplaceStrings = ["tickling", "tickles", "tickle"];

function KDTextReplace(text: string, replacestrings: string[], FromSuff?: string, ToSuff?: string) {
	let str = text;

	for (let replace of replacestrings) {
		let from = TextGet("KDReplaceText_" + replace + "_From" + (FromSuff || ""));
		let to = TextGet("KDReplaceText_" + replace + "_To" + (ToSuff || ""));
		str = str.replace(
			from,
			 to);

		from = from.substring(0, 1)
			+ from.substring(1);
		to = to.substring(0, 1)
			+ to.substring(1);
			 
		str = str.replace(
			from,
			 to);
			 
	}

	return str;
}

let KinkyDungeonPreviousState = "";

function KDDrawWardrobeButton() {
	DrawButtonKDEx("GoToWardrobe", (_bdata) => {

		if (StandalonePatched) {
			KDSpeakerNPC = null;
			KinkyDungeonPreviousState = KinkyDungeonState;
			KinkyDungeonState = "Wardrobe";
			KDClearPaletteFilters()
			KDCanRevertFlag = false;
			KDWardrobeCallback = null;
			KDWardrobeRevertCallback = null;
			KDPlayerSetPose = false;
			KDInitInventory();
			KDResetPlayerTags();
			CharacterReleaseTotal(KinkyDungeonPlayer);
			KDUpdateChar(KinkyDungeonPlayer);
			KDInitCurrentPose();
			KinkyDungeonInitializeDresses();
			KDUpdateModelList();
			KDRefreshOutfitInfo();
			let itt = localStorage.getItem("kinkydungeonappearance" + KDCurrentOutfit);
			let orig = itt ?
				JSON.parse(LZString.decompressFromBase64(itt)).appearance
				|| itt : "";
			let current = LZString.compressToBase64(AppearanceItemStringify(KinkyDungeonPlayer.Appearance));
			if (orig != current) KDOutfitOriginalStore[KDCurrentOutfit] = orig;
		}
		let appearance = DecompressB64(localStorage.getItem("kinkydungeonappearance" + KDCurrentOutfit));
		if (appearance) {
			CharacterAppearanceRestore(KinkyDungeonPlayer, appearance, false, true);
			let parsed = JSON.parse(appearance);
			if (parsed.metadata) {
				let metadata: KDOutfitMetadata = parsed.metadata;
				KinkyDungeonPlayer.Palette = metadata.palette;
				KinkyDungeonPlayer.metadata = metadata;
			}

			CharacterRefresh(KinkyDungeonPlayer);
		}
		KinkyDungeonNewDress = true;
		KDOutfitOriginalStore[KDCurrentOutfit] = "";

		CharacterReleaseTotal(KinkyDungeonPlayer);
		KinkyDungeonDressSet(KinkyDungeonPlayer);
		KinkyDungeonDressPlayer();
		KinkyDungeonConfigAppearance = true;
		if (appearance) {
			CharacterAppearanceRestore(KinkyDungeonPlayer, appearance, false, true);
			let parsed = JSON.parse(appearance);
			if (parsed.metadata) {
				let metadata: KDOutfitMetadata = parsed.metadata;
				KinkyDungeonPlayer.Palette = metadata.palette;
				KinkyDungeonPlayer.metadata = metadata;
			}
			CharacterRefresh(KinkyDungeonPlayer);
		}
		return true;
	}, true, 30, 942, 440, 50, TextGet("KinkyDungeonDressPlayer"), KDBaseWhite, "");

}

function KDLoadConsentFromSave(saveData: KinkyDungeonSave, override) {
	if (override && saveData.saveStat) {
		
		let dontPopulate: Record<string, string> = {};

		for (let entry of Object.entries(KDConsentListBasic)) {
			if (entry[1].dontPopulateFromSave) {
				if (KDConsentArray[entry[0]]) {
					dontPopulate[entry[0]] = KDConsentArray[entry[0]];
				} else dontPopulate[entry[0]] = "";
			}
		}
		KDConsentArray = saveData.saveStat.ConsentArray || {};
		KDUpdateConsentSettings(true);

		for (let entry of Object.entries(dontPopulate)) {
			KDConsentArray[entry[0]] = entry[1];
		}
	} else
		KDUpdateConsentSettings(false);
}

function KDFirstRunMainmenu() {
	if (KDToggles.SkipIntro) {
		KinkyDungeonState = "Menu";
		
		KDCheckedConsentAtStartup = false;
		KDUpdatedSeenConsents = false;
		
 	} else {
		KDCheckedConsentAtStartup = false;
		KinkyDungeonState = "Intro";
	}

}

function KDRunnewConsentCheck() {
	if (!KDCheckedConsentAtStartup ) {
		KDCheckedConsentAtStartup = true;
		if (localStorage.getItem("diff_sawConsentTab")) {
			let failedToFind = [];
			for (let kink of Object.values(KDConsentListBasic)) {
				if (!KDSeenConsents.includes(kink.name)) {
					failedToFind.push(kink.name);
				}
			}
			if (failedToFind.length > 0) {
				KinkyDungeonPreviousState = "Menu";
				KinkyDungeonState = "CConsent";
				KDShowConsents = failedToFind;
			}
		}
	}
}

/** If id is specified, overwrites. Otherwise, does nothing if a listener is already in place. */
function KDAddListener(type: string, data?: object, id?: string) {

	if (id) {
		if (!KDGameData.ListenerIndex) {
			KDGameData.ListenerIndex = {};
		}
		/*KDGameData.ListenerList = KDGameData.ListenerList.filter((listener) => {
			return listener.id == id;
		});*/
		KDGameData.ListenerIndex[id] = {type: type, id: id, data: data};
		//KDGameData.ListenerList.push(KDGameData.ListenerIndex[id]);
	} else {
		if (!KDGameData.ListenerList) {
			KDGameData.ListenerList = [];
		}
		KDGameData.ListenerList.push({type: type, data: data});
	}

}
function KDRemoveListener(id: string) {
	if (KDGameData.ListenerIndex) {
		delete KDGameData.ListenerIndex[id];
	}
}
function KDHasListener(id: string) {
	if (KDGameData.ListenerIndex) {
		return !!KDGameData.ListenerIndex[id];
	}
	return false;
}

function KDTrackReward(reward: string, amount: number, add: boolean): boolean {
	if (!KDGameData.RewardTracker) {
		KDGameData.RewardTracker = {};
	}
	if (!KDGameData.RewardTracker[reward]) {
		KDGameData.RewardTracker[reward] = 0;
	}
	if (add) {
		KDGameData.RewardTracker[reward] += amount;
		if (KDGameData.RewardTracker[reward] >= 1) {
			KDGameData.RewardTracker[reward] -= 1;
			return true;
		}
	} else {
		if (KDGameData.RewardTracker[reward] + amount >= 1) {
			return true;
		}
	}
}

function KDSplitIntoSublists(list: any[], perList = 10): any[] {
	let ret = [];

	for (let i = 0; i <= Math.floor(list.length / perList); i++) {
		let rett = [];
		for (let ii = 0; ii < perList; ii++) {
			if ((i * perList + ii) < list.length) {
				rett.push(list[i * perList + ii]);
			}
		}
		if (rett.length > 0)
			ret.push(rett);
	}
	return ret;
}

function KDGoToScreen(screen: string, noReset?: boolean) {
	if (!noReset) {
		KDResetCollectionScreen();
	}
	KinkyDungeonDrawState = screen;
	
	// clear KDCurrentKeyBindSet when changing screens
	if (KDCurrentKeyBindSet && !(KinkyDungeonState == "Toggles" && KDToggleTab == "Keybindings")) {
		KDCurrentKeyBindSet = "";
	}
}

function KDUpdateScreen() {
	resolution = KDResolution
	PIXIapp.renderer.resolution = resolution;
				
	PIXIapp.renderer.resize(PIXIWidth * resolution, PIXIHeight * resolution);
	PIXIapp.view.width = PIXIWidth * resolution;
	PIXIapp.view.height = PIXIHeight * resolution;
}

/** marks all models for rerendering, like when changing resolution or enabling supersampling */
function KDRefreshAllModels() {
	for (let C of [...KDCurrentModels.keys()]) {
		KDClearModel(C);
		KDRefreshCharacter.set(C, true);
	}
}

function KDClearPaletteFilters() {
	for (let f of KDPIXIPaletteFilters.values()) {
		KDFilterCacheToDestroy.push(...f);
	}
	KDPIXIPaletteFilters.clear();

}

let KDCustomToggleIndiv: Record<string, (toggle) => boolean> = {
	ModelMultisample: (toggle) => {
		KDRefreshAllModels();
		return true;
	},
	ModMicrophone: (toggle) => {KDSetModPermission(toggle, !KDToggles[toggle]); return false;},
	ModWebcam: (toggle) => {KDSetModPermission(toggle, !KDToggles[toggle]); return false;},
	ModNotifications: (toggle) => {KDSetModPermission(toggle, !KDToggles[toggle]); return false;},
	ModDevices: (toggle) => {KDSetModPermission(toggle, !KDToggles[toggle]); return false;},
	ModClearClipboard: (toggle) => {KDSetModPermission(toggle, !KDToggles[toggle]); return false;},
	ModFileAccess: (toggle) => {KDSetModPermission(toggle, !KDToggles[toggle]); return false;},
}




let KDLastCacheCull = 0;
let KDLastCacheCullTime = 100;
function KDCullCaches() {
	if (CommonTime() < KDLastCacheCull) return;
	KDLastCacheCull = CommonTime() + KDLastCacheCullTime;

	if (KDCanImprisonInFurnitureCache.size > 0) KDCanImprisonInFurnitureCache.clear();
}

let KDFadeOut: string = "";
let KDFadeOutSpeed = 1/1000;
let KDCurrentFadeAlpha = 0;
let KDFadeColor = "#000000";

function KDDoFade() {
	if (KDCurrentFadeAlpha > 0) {
		if (!KDFadeOut) KDCurrentFadeAlpha = Math.max(0,  KDCurrentFadeAlpha - KDFadeOutSpeed * KDDrawDelta);
	}
	if (KDFadeOut) {
		KDCurrentFadeAlpha = Math.min(1,  KDCurrentFadeAlpha + KDFadeOutSpeed * KDDrawDelta);
		if (KDCurrentFadeAlpha >= 1) {
			KinkyDungeonState = KDFadeOut;
			KDFadeOut = ""; 
		}
	}
	if (KDCurrentFadeAlpha > 0) {
		FillRectKD(kdcanvas, kdpixisprites, "fadebg", {
			Left: 0,
			Top: 0,
			Width: PIXIWidth,
			Height: PIXIHeight,
			Color: KDFadeColor,
			zIndex: 10000,
			alpha: KDCurrentFadeAlpha,
		});
	}
}