import i18n, { type i18n as I18nInstance, type Resource } from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";
import type { LanguageCode, SetupI18nOptions } from "./types.js";

/**
 * The resources for i18next: only the languages of the product's set.
 *
 * **A missing dictionary is a refusal, not the fallback language on the screen:** otherwise a
 * forgotten dictionary shows only to the eye, and only in a language none of the developers works
 * in. This function checks only that a dictionary exists, not the keys in it.
 *
 * **A declared code is a language alone.** A code with a region or a script, such as `pt-BR`,
 * `en_US` or `sr-Latn`, is refused in the set, as the default or the fallback language, and as the
 * language of a dictionary: `setupI18n` has i18next load dictionaries by the language alone, so a
 * dictionary under such a code would never be loaded, and the fallback language would show instead.
 *
 * Languages outside the set are dropped: the dictionaries of a package come in every language it
 * ships, and only the declared ones go into the product's build.
 */
export function buildResources({
	supportedLngs,
	defaultLng,
	fallbackLng,
	namespaces,
}: Pick<
	SetupI18nOptions,
	"supportedLngs" | "defaultLng" | "fallbackLng" | "namespaces"
>): Resource {
	if (supportedLngs.length === 0) {
		throw new Error("setupI18n: the set of languages is empty");
	}
	for (const lng of supportedLngs) refuseSubtags(lng, "in supportedLngs");
	refuseSubtags(defaultLng, "of defaultLng");
	refuseSubtags(fallbackLng, "of fallbackLng");
	for (const { ns, resources: dictionaries } of namespaces) {
		for (const lng of Object.keys(dictionaries)) {
			refuseSubtags(lng, `of a dictionary of the namespace "${ns}"`);
		}
	}
	for (const [option, lng] of Object.entries({ defaultLng, fallbackLng })) {
		if (!supportedLngs.includes(lng)) {
			throw new Error(`setupI18n: ${option} "${lng}" is not in the product's set of languages`);
		}
	}

	const resources: Resource = {};
	for (const lng of supportedLngs) {
		resources[lng] = {};
		for (const { ns, resources: dictionaries } of namespaces) {
			const dictionary = dictionaries[lng];
			if (!dictionary) {
				throw new Error(
					`setupI18n: the namespace "${ns}" has no dictionary for the language "${lng}"`,
				);
			}
			resources[lng][ns] = dictionary;
		}
	}
	return resources;
}

/**
 * Refuses a declared code with a region or a script after its language. i18next reads a code up to
 * its first `-` or `_`, and with `load: "languageOnly"` asks for that language alone.
 */
function refuseSubtags(code: LanguageCode, where: string): void {
	const [language, ...subtags] = code.split(/[-_]/);
	if (subtags.length === 0) return;
	throw new Error(
		`setupI18n: the code "${code}" ${where} has a region or a script after the language. ` +
			`i18next loads dictionaries by the language alone (load: "languageOnly"), ` +
			`so a dictionary of "${code}" is never loaded. Write "${language?.toLowerCase()}" instead.`,
	);
}

/**
 * The product's set of languages, as declared in `setupI18n`.
 *
 * The only source of the set for the framework's components: there is no second declaration that
 * could drift apart from the first.
 */
export function getSupportedLanguages(instance: I18nInstance): LanguageCode[] {
	const { supportedLngs } = instance.options;
	if (!Array.isArray(supportedLngs)) return [];
	// i18next adds its service code `cimode` to the set itself.
	return supportedLngs.filter((lng) => lng !== "cimode");
}

/**
 * The language of a code, in lower case: `ru-RU` → `ru`, `kk-KZ` → `kk`, `kk` → `kk`. `undefined`
 * for no code, an empty one, a string that is not a language tag, and i18next's service code
 * `cimode`.
 *
 * The language is taken as the code writes it, so that it matches the product's set: `iw` stays
 * `iw`, where `Intl` would give the current code of the language, `he`.
 */
export function toAppLanguage(code: string | undefined): LanguageCode | undefined {
	if (!code) return undefined;
	try {
		// Throws a `RangeError` on a malformed tag.
		Intl.getCanonicalLocales(code);
	} catch {
		return undefined;
	}
	const language = code.split("-")[0]?.toLowerCase();
	// A language of ISO 639 has two or three letters; this leaves out `cimode`.
	return language !== undefined && /^[a-z]{2,3}$/.test(language) ? language : undefined;
}

export const setupI18n = ({
	supportedLngs,
	defaultLng,
	fallbackLng,
	namespaces,
	defaultNS,
	storageKey = "app.language",
	useLanguageDetector = true,
}: SetupI18nOptions) => {
	const resources = buildResources({ supportedLngs, defaultLng, fallbackLng, namespaces });
	if (!namespaces.some(({ ns }) => ns === defaultNS)) {
		throw new Error(`setupI18n: the default namespace "${defaultNS}" is not registered`);
	}

	const instance = i18n;

	if (useLanguageDetector) {
		instance.use(LanguageDetector);
	}

	// `<html lang>` must follow the language of the interface: screen readers choose the
	// pronunciation by it. The subscription comes before `init`, to catch the first language too.
	instance.on("languageChanged", (lng) => {
		if (typeof document === "undefined") return;
		document.documentElement.lang = toAppLanguage(lng) ?? lng;
	});

	instance.use(initReactI18next).init({
		resources,
		supportedLngs: [...supportedLngs],
		...(useLanguageDetector ? {} : { lng: defaultLng }),
		fallbackLng,

		load: "languageOnly",
		ns: namespaces.map((n) => n.ns),
		defaultNS,
		...(useLanguageDetector
			? {
					detection: {
						order: ["localStorage", "navigator"],
						caches: ["localStorage"],
						lookupLocalStorage: storageKey,
					},
				}
			: {}),
		interpolation: {
			escapeValue: false,
		},
	});

	return instance;
};
