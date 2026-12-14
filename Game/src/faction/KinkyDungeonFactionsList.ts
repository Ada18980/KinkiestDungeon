"use strict";

let KDFactionNoCollection = ["Ambush", "Training"];


/**
 */
let KDFactionProperties: Record<string, KDFactionProps> = {
	Dressmaker: {
		honor: -1,
		jailBackupFaction: "Apprentice",
		jailRoom: "DollShoppe",
		selfishFaction: true,
		honor_specific: {
			Witch: 1,
		},
		weight: (_Floor, _Checkpoint, tags, _bonustags, _X, _Y) => {
			let w = 5;
			if (tags.includes("dressmaker")) w += 40;
			if (tags.includes("magical")) w += 5;
			if (tags.includes("book")) w += 5;
			if (tags.includes("manakin")) w += 15;
			if (tags.includes("dollsmith")) w += 10;
			return w;
		},
		jailOutfit: "Bikini",
	},
	Bountyhunter: {
		nameList: ["bountyhunter"],
		jailBackupFaction: "Maidforce",
		honor: 1,
		honor_specific: {
		},
		weight: (_Floor, _Checkpoint, tags, _bonustags, _X, _Y) => {
			let w = 10;
			if (tags.includes("bountyhunter")) w += 40;
			if (tags.includes("ninja")) w += 20;
			if (tags.includes("police")) w += 20;
			if (tags.includes("human")) w += 5;
			if (tags.includes("tech")) w += 5;
			return w;
		},
		jailOutfit: "LatexPrisoner",
	},
	AncientRobot: {
		honor: 0,
		honor_specific: {
			Dollsmith: -1,
		},
		customDefeat: "DollStorage",
		customHiSecDialogue: (enemy) => {
			if (KDGetEnemyPlayLine(enemy).includes("Robot")) {
				KinkyDungeonSendDialogue(enemy, TextGet("KDJailerHiSecDialogue" + KDGetEnemyPlayLine(enemy),
									KDGetGenericDialogueParams(KDPlayer(), enemy)),
					KDGetColor(enemy), 8, 10, true);
				KinkyDungeonSetFlag("LeashToPrison", -1);
				if (enemy?.hostile) {
					enemy.hostile = 300;
				}
				KinkyDungeonStartChase(undefined, "Jailbreak");
			}
			else {
				return "CyberHiSec";
			}
			return "";
		},
		weight: (_Floor, _Checkpoint, tags, _bonustags, _X, _Y) => {
			let w = 0;
			if (tags.includes("robot")) w += 100;
			if (tags.includes("oldrobot")) w += 10;
			if (tags.includes("electric")) w += 5;
			if (tags.includes("estim")) w += 5;
			if (tags.includes("metal")) w += 5;
			if (tags.includes("factory")) w += 15;
			if (tags.includes("industrial")) w += 15;
			return w;
		},
		jailOutfit: "CyberDoll",
	},
	Elf: {
		honor: 1,
		honor_specific: {
			Plant: 0,
			Nature: 0,
		},
		weight: (_Floor, _Checkpoint, tags, _bonustags, _X, _Y) => {
			let w = 0;
			if (tags.includes("elf")) w += 50;
			if (tags.includes("nature")) w += 40;
			if (tags.includes("magical")) w += 20;
			if (tags.includes("jungle")) w += 10;
			return w;
		},
		jailOutfit: "Elven",
	},
	Bast: {
		honor: 0,
		honor_specific: {
		},
		weight: (_Floor, _Checkpoint, tags, _bonustags, _X, _Y) => {
			let w = 0;
			if (tags.includes("bast")) w += 100;
			if (tags.includes("mummy")) w += 50;
			if (tags.includes("egyptian")) w += 10;
			return w;
		},
		jailOutfit: "Bast",
	},
	Maidforce: {
		honor: 1,
		jailBackupFaction: "Bountyhunter",
		honor_specific: {
		},
		weight: (_Floor, _Checkpoint, tags, _bonustags, _X, _Y) => {
			let w = 5;
			if (tags.includes("maid")) w += 100;
			if (tags.includes("slime")) w += 20;
			if (tags.includes("urban")) w += 5;
			if (tags.includes("library")) w += 20;
			if (tags.includes("tech")) w += 5;
			return w;
		},
		jailOutfit: "Maid",
	},
	Dragon: {
		honor: 1,
		jailBackupFaction: "Bountyhunter",
		honor_specific: {
		},
		weight: (_Floor, _Checkpoint, tags, _bonustags, _X, _Y) => {
			let w = 5;
			if (tags.includes("dragon")) w += 40;
			if (tags.includes("elemental")) w += 15;
			if (tags.includes("magical")) w += 5;
			if (tags.includes("adventurer")) w += 5;
			if (tags.includes("crystalline")) w += 5;
			return w;
		},
		jailOutfit: "Dragon",
	},
	Elemental: {
		honor: -1,
		jailBackupFaction: "Witch",
		honor_specific: {
		},
		weight: (_Floor, _Checkpoint, tags, _bonustags, _X, _Y) => {
			let w = 0;
			if (tags.includes("elemental")) w += 40;
			if (tags.includes("magical")) w += 20;
			if (tags.includes("book")) w += 10;
			if (tags.includes("library")) w += 10;
			if (tags.includes("witch")) w += 20;
			if (tags.includes("shadow")) w += 5;
			if (tags.includes("angel")) w += 5;
			return w;
		},
		jailOutfit: "Obsidian",
	},
	Apprentice: {
		honor: 1,
		jailBackupFaction: "Dragon",
		honor_specific: {
			Witch: 0,
			Wizard: -1,
		},
		weight: (_Floor, _Checkpoint, tags, _bonustags, _X, _Y) => {
			let w = 5;
			if (tags.includes("apprentice")) w += 40;
			if (tags.includes("witch")) w += 5;
			if (tags.includes("library")) w += 20;
			if (tags.includes("magical")) w += 20;
			if (tags.includes("book")) w += 15;
			return w;
		},
		jailOutfit: "Lingerie",
	},
	Witch: {
		honor: 1,
		jailBackupFaction: "Apprentice",
		honor_specific: {
			Apprentice: 0,
			Wizard: -1,
		},
		weight: (_Floor, _Checkpoint, tags, _bonustags, _X, _Y) => {
			let w = 5;
			if (tags.includes("apprentice")) w += 10;
			if (tags.includes("witch")) w += 35;
			if (tags.includes("library")) w += 20;
			if (tags.includes("magical")) w += 20;
			if (tags.includes("book")) w += 15;
			return w;
		},
		jailOutfit: "Lingerie",
	},
	Nevermere: {
		honor: -1,
		jailBackupFaction: "Dressmaker",
		honor_specific: {
		},
		weight: (_Floor, _Checkpoint, tags, _bonustags, _X, _Y) => {
			let w = 5;
			if (tags.includes("nevermere")) w += 40;
			if (tags.includes("metal")) w += 15;
			if (tags.includes("crystalline")) w += 10;
			if (tags.includes("wolfgirl")) w += 5;
			if (tags.includes("tech")) w += 5;
			return w;
		},
		jailOutfit: "Wolfgirl",
	},
	Alchemist: {
		honor: 0,
		jailBackupFaction: "Apprentice",
		honor_specific: {
		},
		weight: (_Floor, _Checkpoint, tags, _bonustags, _X, _Y) => {
			let w = 5;
			if (tags.includes("alchemist")) w += 40;
			if (tags.includes("latex")) w += 25;
			if (tags.includes("tech")) w += 15;
			if (tags.includes("slime")) w += 15;
			if (tags.includes("library")) w += 20;
			if (tags.includes("magical")) w += 5;
			return w;
		},
		jailOutfit: "BlueSuit",
	},
	Bandit: {
		honor: -1,
		honor_specific: {
		},
		weight: (_Floor, _Checkpoint, tags, _bonustags, _X, _Y) => {
			let w = 20;
			if (tags.includes("bandit")) w += 40;
			if (tags.includes("cavern")) w += 15;
			if (tags.includes("jungle")) w += 5;
			if (tags.includes("nature")) w += 5;
			return w;
		},
		jailOutfit: "Prisoner",
	},

	Virus: {
		honor: 0,
		honor_specific: {
			AncientRobot: -1,
			Dollsmith: 1,
		},
		customDefeat: "DollStorage",
		customHiSecDialogue: (enemy) => {
			if (KDGetEnemyPlayLine(enemy).includes("Robot")) {
				KinkyDungeonSendDialogue(enemy, TextGet("KDJailerHiSecDialogue" + KDGetEnemyPlayLine(enemy),
									KDGetGenericDialogueParams(KDPlayer(), enemy)),
					KDGetColor(enemy), 8, 10, true);
				KinkyDungeonSetFlag("LeashToPrison", -1);
				if (enemy?.hostile) {
					enemy.hostile = 300;
				}
				KinkyDungeonStartChase(undefined, "Jailbreak");
			}
			else {
				return "CyberHiSec";
			}
			return "";
		},
		weight: (_Floor, _Checkpoint, _tags, _bonustags, _X, _Y) => {
			return 0;
		},
		jailAlliedFaction: "Dollsmith",
		jailBackupFaction: "Dollsmith",
		jailOutfit: "CyberDoll",

	},

	Owners: {
		customDefeat: "ElementalSlave",
		jailAlliedFaction: "Elemental",
		jailBackupFaction: "Witch",
		honor: 1,
		jailFaction: "Elemental",
		honor_specific: {
		},
		weight: (_Floor, _Checkpoint, _tags, _bonustags, _X, _Y) => {
			return 0;
		},
		jailOutfit: "Obsidian",
	},
	WolfgirlHunters: {
		customDefeat: "WolfgirlHunters",
		jailAlliedFaction: "Nevermere",
		jailBackupFaction: "Bandit",
		jailFaction: "Bandit",
		honor: 1,
		honor_specific: {
		},
		weight: (_Floor, _Checkpoint, _tags, _bonustags, _X, _Y) => {
			return 0;
		},
		jailOutfit: "Nevermere",
	},
	Delinquent: {
		customDefeat: "MaidSweeper",
		jailAlliedFaction: "Maidforce",
		jailBackupFaction: "Bountyhunter",
		jailFaction: "Maidforce",
		honor: 1,
		honor_specific: {
		},
		weight: (_Floor, _Checkpoint, _tags, _bonustags, _X, _Y) => {
			return 0;
		},
		jailOutfit: "Lingerie",
	},
	RopeDojo: {
		customDefeat: "RopeDojo",
		jailAlliedFaction: "Apprentice",
		jailBackupFaction: "Bountyhunter",
		honor: 1,
		honor_specific: {
		},
		weight: (_Floor, _Checkpoint, _tags, _bonustags, _X, _Y) => {
			return 0;
		},
		jailOutfit: "Bikini",
	},
	Adventurer: {
		customDefeat: "Adventurer",
		jailAlliedFaction: "Bountyhunter",
		jailBackupFaction: "Dragonheart",
		honor: 1,
		honor_specific: {
		},
		weight: (_Floor, _Checkpoint, _tags, _bonustags, _X, _Y) => {
			return 0;
		},
		jailOutfit: "Bikini",
	},
	DollShoppe: {
		customDefeat: "DollShoppe",
		jailRoom: "DollShoppe",
		selfishFaction: true,
		jailAlliedFaction: "Dressmaker",
		jailBackupFaction: "Apprentice",
		jailFaction: "Dressmaker",
		honor: -1,
		honor_specific: {
		},
		weight: (_Floor, _Checkpoint, _tags, _bonustags, _X, _Y) => {
			return 0;
		},
		jailOutfit: "BindingDress",
	},
};

/** Hidden factions do not auto-rep change when you attack them */
let KDHiddenFactions = [
	"Plant",
	"Natural",
	"Barrel",
	"Door",
	"Player",
	"Enemy",
	"Jail",
	"Prisoner",
	"Beast",
	"DragonQueen",
	"Slime",
	"Latex",
	"Mold",
	"KinkyConstruct",
	"Boss",
	"Ambush",
	"Training",
	"Rage",
	"Ghost",
	"Trap",
	"Rebel",
	"Rock",
	"Delinquent",
	"Virus",
	"ShadowClan",
	"Dollsmith",
	"Warden",
	"DollShoppe",
	"RopeDojo",
	"Fuuka",
	"DubiousWitch",
	"Extraplanar",
	"Owners",
	"Debate",
	"Wolfhunter",
	"Chase",
	"Mushy",
	"Witch",
	"Curse",
	"Observer",
	"Door",
	"Adventurer",
];

let KinkyDungeonHiddenFactions: Map<string, boolean> = new Map();
for (let f of KDHiddenFactions) {
	KinkyDungeonHiddenFactions.set(f, true);
}

function KinkyDungeonHiddenFactionsPush(str: any) {
	KinkyDungeonHiddenFactions.set(str, true);
}



let KDFactionSecurityMod = {
	Dressmaker: {
		level_magic: 1,
		level_key: 1,
	},
	Witch: {
		level_magic: 1,
		level_key: 1,
	},
	Elemental: {
		level_magic: 2,
	},
	Mushy: {
		level_magic: 1,
		level_tech: 0,
	},
	Apprentice: {
		level_magic: 0,
		level_key: -1,
	},
	Elf: {
		level_magic: 1,
		level_key: 1,
	},
	Bast: {
		level_magic: 1,
	},
	AncientRobot: {
		level_tech: 2,
		level_key: 1,
	},
	Nevermere: {
		level_tech: 1,
		level_key: 1,
	},
	Maidforce: {
		level_tech: 0,
		level_magic: -1,
		level_key: 1,
	},
	Alchemist: {
		level_tech: 1,
		level_magic: -1,
	},
	Bountyhunter: {
		level_tech: 0,
		level_key: 2,
	},
};

let KDBaseSecurity = {
	level_key: 0,
};

let KDPiousFactions = {
	"Angel": 1.0,
};

/** Shows tooltips for these factions even though they are hidden */
let KinkyDungeonTooltipFactions = [
	"Rebel",
	"Ambush",
	"Training",
	"Delinquent",
	"DubiousWitch",
	"Extraplanar",
	"Owners",
	"Virus",
	"ShadowClan",
	"DollShoppe",
	"RopeDojo",
	"Dollsmith",
	"Warden",
	"Fuuka",
	"Debate",
	"Wolfhunter",
	"Rock",
	"Rage",
	"Curse",
	"Observer",
];

/** Tag for these factions, these also can have increased chances to appear on a map */
let KinkyDungeonFactionTag : Record<string, string> = {
	Bountyhunter: "bountyhunter",
	Bandit: "bandit",
	Alchemist: "alchemist",
	Nevermere: "nevermere",
	Apprentice: "apprentice",
	RopeDojo: "apprentice",
	Dressmaker: "dressmaker",
	DollShoppe: "dressmaker",
	Witch: "witch",
	Elemental: "elemental",
	Owners: "elemental",
	Dragon: "dragon",
	Maidforce: "maid",
	Delinquent: "maid",
	Bast: "mummy",
	Elf: "elf",
	//Mushy: "mushy",
	AncientRobot: "robot",
	ShadowClan: "shadow",
	Debate: "elf",
	Wolfhunter: "nevermere",
	Extraplanar: "demon",
	DubiousWitch: "mage",
	Virus: "robot",
	Dollsmith: "dollsmith",
	Warden: "warden",
};
/** Tag for these factions, these also can have increased chances to appear on a map */
let KinkyDungeonFactionJailTag = {
	Bountyhunter: "bountyhunter",
	Bandit: "bandit",
	Alchemist: "alchemist",
	Nevermere: "nevermere",
	Apprentice: "apprentice",
	RopeDojo: "apprentice",
	Dressmaker: "dressmaker",
	DollShoppe: "dressmaker",
	Witch: "apprentice",
	Elemental: "elemental",
	Owners: "elemental",
	Dragon: "dragon",
	Maidforce: "maid",
	Delinquent: "maid",
	Bast: "mummy",
	Elf: "elf",
	//Mushy: "mushy",
	AncientRobot: "robot",
	ShadowClan: "shadow",
	Debate: "elf",
	Wolfhunter: "nevermere",
	Extraplanar: "demon",
	DubiousWitch: "mage",
	Virus: "robot",
	Dollsmith: "dollsmith",
	Warden: "warden",
};

let KinkyDungeonFactionRelationsBase : Record<string, Record<string, number>> = {
	"Player": {
		Enemy: -1.0,
		Jail: -1.0,
		Chase: -1,
		Prisoner: 0.1,

		// Wild factions
		KinkyConstruct: -0.9,
		Plant: -0.9,
		Slime: -1.0,
		Latex: -1.0,
		Mold: -1.0,
		Beast: -0.6,
		DragonQueen: -1,

		// Mainline factions
		Bountyhunter: -0.3,
		Bandit: -0.7,
		Alchemist: -0.2,
		Nevermere: -0.1,
		Apprentice: 0.2,
		Dressmaker: -0.4,
		Witch: -0.8,
		Elemental: -0.6,
		Dragon: 0.1,
		Maidforce: -0.1,
		Bast: -0.6,
		Elf: -0.3,
		Mushy: -0.6,
		AncientRobot: -0.2,

		// Special factions
		Angel: 0.1,
		Demon: -0.25,
	},
	"Angel": {
		Demon: -1.0,
		Ghost: -0.7,
		Elemental: 0.15,
		Dragon: 0.05,
		AncientRobot: -0.25,
		Nevermere: -0.1,
		Enemy: 0.1,
	},
	"Natural": {
		Player: -1,
		Jail: -1,
		Chase: -1,
	},
	"Barrel": {
		Jail: -1,
		Chase: -1,
	},
	"Door": {
		Player: -1,
		Jail: -1,
		Chase: -1,
	},
	"Ghost": {
		Player: -1.0,
		Jail: -0.25,
		Chase: -1,
	},
	"Observer": {
		Player: -1.0,
		Jail: -1,
		Chase: -1,
	},
	"Rock": {
		Player: -1.0,
		Jail: -0.1,
		Chase: -1,
	},
	"Rebel": {
		Jail: -0.1,
		Chase: -1,
	},
	"Adventurer": {
		Jail: -0.1,
		Chase: -1,
	},
	"Demon": {
		Elf: -1.0,
		Bast: -1.0,
		Witch: 0.25,
		Jail: -0.25,
		Chase: -1,

		Bountyhunter: -0.5,
		Bandit: -0.5,
		Alchemist: -0.5,
		Nevermere: -0.5,
		Apprentice: -0.5,
		Dressmaker: -0.5,
		Elemental: -0.1,
		Dragon: -1.0,
		Maidforce: -0.5,
		Mushy: -0.5,
		AncientRobot: -0.45,
	},
	"Enemy": {
		KinkyConstruct: .1,
		Dragon: .1,
		Bountyhunter: .1,
		Bandit: .1,
		Alchemist: .1,
		Nevermere: .1,
		Apprentice: .1,
		Dressmaker: .1,
		Witch: .1,
		Elemental: .1,
		Maidforce: .1,
		Bast: .1,
		Elf: .1,
		Mushy: .1,
		AncientRobot: .1,
	},
	dollsmith: {}, // Dummy to help peoples old saves
	"Dollsmith": {
		KinkyConstruct: .1,
		Dragon: -0.5,
		Bountyhunter: .1,
		Bandit: .1,
		Alchemist: .1,
		Nevermere: 0.3,
		Apprentice: .1,
		Dressmaker: .1,
		Witch: .1,
		Elemental: -0.1,
		Maidforce: -0.2,
		Bast: -0.1,
		Elf: -0.1,
		Mushy: -0.1,
		AncientRobot: -0.3,

		Player: -1,
	},
	"Warden": {
		KinkyConstruct: .1,
		AncientRobot: -0.3,

		Player: -1,
		Jail: 0.5,
	},
	"Virus": {
		Player: -1,
		Chase: -1,
		Jail: -0.25,
	},
	"DubiousWitch": {
		Player: -1,
		Witch: 1,
		Chase: -1,
		Jail: -0.25,
	},
	"Extraplanar": {
		Player: -1,
		Demon: 1,
		Chase: -1,
		Jail: -0.25,
	},
	"Owners": {
		Player: -1,
		Demon: -1,
		Elemental: 0.6,
		Chase: -1,
		Jail: -0.25,
	},
	"Delinquent": {
		Player: -1,
		Maidforce: -1,
		Chase: -1,
		Jail: -0.25,
	},
	"ShadowClan": {
		Player: -1,
		Demon: 1,
		Angel: -1,
		Chase: -1,
		Jail: -0.25,
	},
	"Fuuka": {
		Player: -1,
		Chase: -1,
		Jail: -0.25,
	},
	"RopeDojo": {
		Player: -1,
		Chase: -1,
		Jail: -0.25,
	},
	"DollShoppe": {
		Player: -1,
		Chase: -1,
		Dressmaker: 0.5,
		Jail: -0.25,
	},
	"Debate": {
		Player: 0,
		Chase: -1,
		Jail: -0.25,
	},
	"Wolfhunter": {
		Player: -1,
		Nevermere: -1,
		Chase: -1,
		Jail: -0.25,
	},
	"Trap": {
		Enemy: -1.0,
		Jail: -1.0,
		Prisoner: 1,
		Ambush: 1,
		Boss: -1,

		// Wild factions
		KinkyConstruct: -1,
		Plant: -1,
		Slime: -1,
		Mold: -1,
		Beast: -1,
		DragonQueen: -1,

		Bountyhunter: -1,
		Bandit: -1,
		Alchemist: -1,
		Nevermere: -1,
		Apprentice: -1,
		Dressmaker: -1,
		Witch: -1,
		Elemental: -1,
		Dragon: -1,
		Maidforce: -1,
		Bast: -1,
		Elf: -1,
		Mushy: -1,
		AncientRobot: -1,

		// Hidden Factions
		Delinquent: -1,
		"Virus": -1,
		"ShadowClan": -1,
		"DollShoppe": -1,
		RopeDojo: -1,
		Fuuka: -1,
		"DubiousWitch": -1,
		"Extraplanar": -1,
		"Owners": -1,
		"Debate": -1,
		Dollsmith: -1,
		"Wolfhunter": -1,

		Observer: 1,

		// Special factions
		Angel: -1,
		Demon: -1,


		Chase: -1,
	},
	"Boss": {
		Chase: -1,
		Enemy: 0.6,
	},
	"Chase": {
		// Dummy faction, used for deciding if a faction will make you go On The Run
	},
	"Ambush": {
		Player: -1.0,
		Jail: -0.25,

		Chase: -1,
	},
	"Training": {
		Player: -1.0,
		Jail: -0.25,

		Chase: -1,
	},
	"Curse": {
		Player: -1.0,
		Jail: -1,

		Chase: -1,
	},
	"Prisoner": {
	},
	"Jail": {
		// Dummy faction, used for deciding if a faction will attack you as a prisoner
		// -.25 means they respect you in cell but will take you if outside
		// -1 means they will ignore jail status
	},
	"Slime": {
		Jail: -1,
		Chase: -1,

		Bountyhunter: -0.5,
		Bandit: -0.6,
		Alchemist: -0.8,
		Nevermere: -0.55,
		Apprentice: -0.55,
		Dressmaker: -0.4,
		Elemental: -0.4,
		Dragon: -1.0,
		Maidforce: -1.0,
		Bast: -0.1,
		Elf: -0.1,
		Mushy: 0.1,
	},
	"Latex": {
		Jail: -1,
		Chase: -1,

		Maidforce: -1.0,
	},
	"Mold": {
		Jail: -1,
		Chase: -1,

		Enemy: -0.5,
		Bountyhunter: -0.5,
		Bandit: -0.6,
		Alchemist: -0.8,
		Nevermere: -0.55,
		Apprentice: -0.55,
		Dressmaker: -0.5,
		Witch: -0.5,
		Elemental: -0.5,
		Dragon: -1.0,
		Maidforce: -1.0,
		Bast: -0.5,
		Elf: -0.5,
		Mushy: -0.5,
		AncientRobot: -1.0,
	},
	"Beast": {
		Jail: -1,
		Chase: -1,

		Bountyhunter: -0.4,
		Bandit: -0.4,
		Alchemist: -0.4,
		Nevermere: -0.4,
		Apprentice: -0.4,
		Dressmaker: -0.4,
		Witch: -0.1,
		Elemental: -0.4,
		Dragon: -1.0,
		Maidforce: -0.4,
		Mushy: -0.4,
		AncientRobot: -1.0,
	},
	"DragonQueen": {
		Jail: -1,
		Chase: -1,

		Bountyhunter: -0.4,
		Bandit: -0.4,
		Alchemist: -0.4,
		Nevermere: -0.4,
		Apprentice: -0.4,
		Dressmaker: -0.4,
		Witch: -0.1,
		Elemental: -1,
		Dragon: -1.0,
		Maidforce: -0.4,
		Mushy: -0.4,
		AncientRobot: -1.0,
	},
	"KinkyConstruct": {
		Jail: -0.25,
		Chase: -1,

		Apprentice: -0.55,
		Dragon: -1.0,
	},
	"Plant": {
		Jail: -1,
		Chase: -1,
	},
	"Nevermere": {
		"Alchemist": 0.4,
		"Bast": -0.55,
		"Mushy": -0.4,
		"Bandit": 0.25,
		"Apprentice": 0,
		"AncientRobot": -0.51,
	},
	"Alchemist": {
		"Bandit": 0.15,
		"AncientRobot": -0.55,
		"Dressmaker": -0.25,
	},
	"Bountyhunter": {
		"Jail": 0.8,
		"Dragon": 0.5,
		"Bandit": -0.55,
		"Maidforce": -0.15,
		"Witch": -0.4,
		"Dressmaker": 0.4,
		"Nevermere": 0.4,
	},
	"Elf": {
		"Mushy": 0.4,
		"Beast": 0.2,
		"Plant": 0.2,
	},
	"Bast": {
		"Elf": -1.0,
		"Witch": -0.4,
		"Beast": 0.2,
	},
	"Bandit": {
		"Mushy": -0.6,
		"Apprentice": -0.1,
		"Witch": 0.15,
	},
	"Elemental": {
		"KinkyConstruct": 0.55,
		"Bandit": -0.15,
		"Elf": 0.5,
		"Bast": -0.35,
		"Dragon": -0.5,
		"AncientRobot": -0.15,
	},
	"AncientRobot": {
		"Bast": 0.55,
		"Elf": -0.6,
		//"Maidforce": 0.55,
		//"Dragon": 0.45,
		//"Dressmaker": 0.55,
		//"Apprentice": 0.52,
	},
	"Dragon": {
		"Jail": 1.0,
		"Apprentice": 0.4,
		"Bandit": -0.6,
		"Witch": -0.4,
		"Alchemist": -0.15,
		"Beast": -1.0,
		"Mushy": -0.15,
	},
	"Mushy": {
		"Alchemist": -0.55,
		"Elemental": 0.25,
	},
	"Witch": {
		"Elf": -1.0,
	},
	"Dressmaker": {
		"Witch": 0.15,
		"Nevermere": 0.55,
		"Bandit": -0.5,
		"Dragon": -0.5,
	},
	"Apprentice": {
		"Jail": 1.0,
		"Elf":  0.75,
	},
	"Necromancer": {
		"Jail": 0.55,
		"Witch":  0.55,
		"Apprentice":  -.2,
		"Dragon":  -.4,
		"Maidforce":  -.4,
		"Alchemist": .05,
		"Nevermere": -.2,
	},
	"Maidforce": {
		"Alchemist": 0.55,
		"Jail": 0.55,
		"Dragon": 0.55,
		"Apprentice": 0.55,
		"Bandit": -0.6,
		"Witch": -0.4,
	},
};

let KinkyDungeonFactionRelations = Object.assign({}, KinkyDungeonFactionRelationsBase);

function KDFactionRelation(a: string, b: string): number {
	if (a == "Rage" || b == "Rage") return -1.0;
	if (a == b) return 1.0;
	if (KDFactionRelations.get(a) && KDFactionRelations.get(a).get(b)) {
		return KDFactionRelations.get(a).get(b);
	}
	return 0.0;
}

let KDFactionRelations: Map<string, Map<string, number>> = new Map();

function KDInitFactions(Reset?: boolean) {
	if (Reset) {
		KinkyDungeonFactionRelations = Object.assign({}, KinkyDungeonFactionRelationsBase);
		for (let relation of Object.entries(KinkyDungeonFactionRelationsBase)) {
			KinkyDungeonFactionRelations[relation[0]] = Object.assign({}, KinkyDungeonFactionRelationsBase[relation[0]]);
		}
	}

	for (let f of Object.keys(KinkyDungeonFactionRelationsBase)) {
		if (!KinkyDungeonFactionRelations[f])
			KinkyDungeonFactionRelations[f] = Object.assign(KinkyDungeonFactionRelationsBase[f]);
	}

	KDFactionRelations = new Map();
	// For each faction in faction relations we create all the maps
	for (let f1 of Object.entries(KinkyDungeonFactionRelationsBase)) {
		let fmap = new Map();

		KDFactionRelations.set(f1[0], fmap);
	}
	// Next we create the faction relationships
	for (let f1 of Object.entries(KinkyDungeonFactionRelations)) {
		let fmap = KDFactionRelations.get(f1[0]);
		if (fmap)
			for (let f2 of Object.entries(f1[1])) {
				// Set mutual opinions
				fmap.set(f2[0], f2[1]);
				if (!KDFactionRelations.get(f2[0])) {
					console.log("Could not find faction " + f2[0]);
				} else {
					KDFactionRelations.get(f2[0]).set(f1[0], f2[1]);
				}
			}
	}
}

/**
 * Sets faction relation and refreshes the map
 * @param a
 * @param b
 * @param relation
 */
function KDSetFactionRelation(a: string, b: string, relation: number) {
	if (a == "Rage" || b == "Rage") return;
	if (KinkyDungeonFactionRelations[a])
		KinkyDungeonFactionRelations[a][b] = Math.max(-1, Math.min(1, relation));
	if (KinkyDungeonFactionRelations[b])
		KinkyDungeonFactionRelations[b][a] = Math.max(-1, Math.min(1, relation));
	KDInitFactions();
}

/**
 * Changes faction relation and refreshes the map
 * @param a
 * @param b
 * @param amount
 * @param [AffectRivals]
 */
function KDChangeFactionRelation(a: string, b: string, amount: number, AffectRivals?: boolean) {
	if (a == "Rage" || b == "Rage") return;
	if ((a != "Player" && KinkyDungeonHiddenFactions.has(a)) || (b != "Player" && KinkyDungeonHiddenFactions.has(b))) return;
	if (!KinkyDungeonFactionRelations[a]) KinkyDungeonFactionRelations[a] = KinkyDungeonFactionRelationsBase[a] || {};
	if (!KinkyDungeonFactionRelations[b]) KinkyDungeonFactionRelations[b] = KinkyDungeonFactionRelationsBase[b] || {};

	let amountSetTo = 0;
	let amountSet = false;

	if (KinkyDungeonFactionRelations[a]) {
		if (!KinkyDungeonFactionRelations[a][b] && KinkyDungeonFactionRelations[b][a])
			KinkyDungeonFactionRelations[a][b] = KinkyDungeonFactionRelations[b][a];
		else if (!KinkyDungeonFactionRelations[a][b]) KinkyDungeonFactionRelations[a][b] = 0;
		amountSetTo = Math.max(-1, Math.min(1, KinkyDungeonFactionRelations[a][b] + amount));
		KinkyDungeonFactionRelations[a][b] = amountSetTo;
		amountSet = true;
	}

	if (KinkyDungeonFactionRelations[b]) {
		if (!KinkyDungeonFactionRelations[b][a] && KinkyDungeonFactionRelations[a][b])
			KinkyDungeonFactionRelations[b][a] = KinkyDungeonFactionRelations[a][b];
		else if (!KinkyDungeonFactionRelations[b][a]) KinkyDungeonFactionRelations[b][a] = 0;
		KinkyDungeonFactionRelations[b][a] = amountSet ? amountSetTo : Math.max(-1, Math.min(1, KinkyDungeonFactionRelations[b][a] + amount));
	}

	if (AffectRivals && a == "Player") {
		for (let faction of Object.keys(KinkyDungeonFactionRelations)) {
			if (!KinkyDungeonHiddenFactions.has(faction) && faction != a && faction != b) {
				let relation = KDFactionRelation(b, faction);
				KDChangeFactionRelation("Player", faction, amount * relation);
			}
		}
	}
	KDInitFactions();
}
