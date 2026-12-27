let TranslationLanguage = "EN";
let TranslationCache: Record<string, string[]> = {};

const KDLocaleLanguageMap: Record<string, string> = {
	en: "",
	zh: "CN",
	ja: "JP",
	ko: "KR",
	ru: "RU",
	es: "ES",
};

/**
 * Loads the previous translation language from local storage if it exists,
 * otherwise detects the user's preferred language.
 */
function TranslationLoad(): void {
	let language: string | null = null;
	if (localStorage.getItem("LanguageChange") == "1") {
		const saved = localStorage.getItem("BondageClubLanguage");
		if (saved != null && (saved === "EN" || KDLanguages.includes(saved))) {
			language = saved;
		}
	}

	if (language == null) {
		language = GetUserPreferredLanguage();
		localStorage.setItem("BondageClubLanguage", language);
	}

	TranslationLanguage = language;

	KDGameGlobals.Pronouns = [...KDGameGlobals.PronounsBase];

	if (!KDLanguagesWithTheyThem.includes(TranslationLanguage)) {
		KDGameGlobals.Pronouns = KDGameGlobals.Pronouns.filter((p) => {return p != "They";});
	}
	if (!KDLanguagesWithItIts.includes(TranslationLanguage)) {
		KDGameGlobals.Pronouns = KDGameGlobals.Pronouns.filter((p) => {return p != "It";});
	}
}

/**
 * Collects browser preferred locales in priority order.
 */
function KDGetBrowserPreferredLocales(): string[] {
	const locales: string[] = [];
	if (typeof navigator !== "undefined") {
		if (Array.isArray(navigator.languages)) {
			for (const locale of navigator.languages) {
				if (typeof locale === "string" && locale.trim()) {
					locales.push(locale);
				}
			}
		}
		if (locales.length === 0 && typeof navigator.language === "string" && navigator.language.trim()) {
			locales.push(navigator.language);
		}
	}

	if (locales.length === 0) {
		try {
			const resolved = Intl.DateTimeFormat().resolvedOptions().locale;
			if (typeof resolved === "string" && resolved.trim()) {
				locales.push(resolved);
			}
		} catch {
			// Ignore Intl fallback errors
		}
	}

	return locales;
}

/**
 * Maps a BCP 47 locale tag to a supported KDLanguages entry based on its primary language subtag.
 */
function KDResolveLanguageFromLocale(locale: string): string | null {
	if (typeof locale !== "string") return null;
	const parts = locale.trim().toLowerCase().split(/[-_]+/).filter(Boolean);
	if (parts.length === 0) return null;

	const primary = parts[0];
	const mapped = KDLocaleLanguageMap[primary];
	if (mapped === undefined) return null;

	return KDLanguages.includes(mapped) ? mapped : null;
}

/**
 * Detects the best matching game language from the user's browser preferences.
 */
function GetUserPreferredLanguage(): string {
	const locales = KDGetBrowserPreferredLocales();
	for (const locale of locales) {
		const matched = KDResolveLanguageFromLocale(locale);
		if (matched !== null) return matched;
	}
	return "";
}


/**
 * Loads an array of texts loaded from a .csv file
 * @param text1 - Primary array to load - this will probably be English
 * @param text2 - Secondary array to load - this is probably a translation - This part might not be working?
 */
function KDLoadTranslations(text1: string, text2: string = null) {
	let parsedkeys = {};
	let parsedkeystranslation = {};
	const text1array = text1.replace(/\r\n?/g, '\n').trim().split('\n');
	text1array.forEach((line: string) => {
		try {
			let keyloc = line.indexOf(",");
			const textkey = line.slice(0,keyloc);
			let val = line.slice(keyloc+1);
			// Remove quotes if the value string has commas in it.
			if ((val.startsWith('"') && (val.endsWith('"'))) || ((val.startsWith("'")) && (val.endsWith("'")))) {
				val = val.slice(1,-1);
			}
			if (textkey === null || val === undefined) {
				console.log("Error while parsing line: " + line);
			}
			else {
				parsedkeys[textkey] = val;
			}
		}
		catch (err) {
			console.log(err);
		}
	})
	if (text2 != null) {
		const text2array = text2.replace(/\r\n?/g, '\n').trim().split('\n');
		text2array.forEach((line: string) => {
			try {
				let keyloc = line.indexOf(",");
				const textkey = line.slice(0,keyloc);
				let val = line.slice(keyloc+1);
				// Remove quotes if the value string has commas in it.
				if ((val.startsWith('"') && (val.endsWith('"'))) || ((val.startsWith("'")) && (val.endsWith("'")))) {
					val = val.slice(1,-1);
				}
				if (textkey === null || val === undefined) {
					console.log("Error while parsing line: " + line);
				}
				else {
					parsedkeystranslation[textkey] = val;
				}
			}
			catch (err) {
				console.log(err);
			}
		})
	}
	const keys = Object.keys(parsedkeys)
	console.log(parsedkeys);
	console.log(parsedkeystranslation);
	keys.forEach((key: string) => {
		if (parsedkeystranslation[key] != undefined) {
			addTextKey(key, (parsedkeystranslation[key].slice('\r')));
		}
		else {
			addTextKey(key, (parsedkeys[key].slice('\r')));
		}
	})
}