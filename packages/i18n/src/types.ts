/**
 * The languages whose dictionaries the framework's packages ship: every namespace of a package
 * has a dictionary for each of them.
 *
 * Not the list of the languages a product may use: a product declares any language in
 * `setupI18n`, and for a language outside this list brings the dictionaries of the packages'
 * namespaces itself. A language joins this list together with its dictionaries in every package.
 */
export enum AppLanguage {
	Uk = "uk",
	En = "en",
	Ru = "ru",
}

/**
 * A language code as the product writes it, by BCP 47: `"uk"`, `"kk"`. Open: any language, not
 * only those of `AppLanguage`.
 *
 * Write a language without its region: `setupI18n` has i18next load languages only, so a regional
 * code such as `"pt-BR"` in the set never gets its dictionary, and the fallback language shows
 * instead.
 */
export type LanguageCode = string;

/**
 * The dictionaries of one namespace: language → dictionary. A product gives only the languages of
 * its set.
 */
export type LanguageResources = Partial<Record<LanguageCode, Record<string, unknown>>>;

export interface NamespaceResource {
	ns: string;
	resources: LanguageResources;
}

export interface SetupI18nOptions {
	/** The product's set of languages. No default on purpose: the set is the product's decision. */
	supportedLngs: readonly LanguageCode[];
	/** The language the application starts with when there is no detector. Must be in the set. */
	defaultLng: LanguageCode;
	/** The fallback language, which the application chooses. Must be in the set. */
	fallbackLng: LanguageCode;
	namespaces: NamespaceResource[];
	/**
	 * The namespace of `t("key")` without a namespace name. Must be among `namespaces`.
	 *
	 * No default on purpose. Before, the first namespace of the list silently became the default:
	 * in every application it was `ui`, while the application's types (`i18next.d.ts`) declared
	 * `common`, so `useTranslation()` and `t("loading")` compiled, and the screen showed the key
	 * itself.
	 */
	defaultNS: string;
	storageKey?: string;
	useLanguageDetector?: boolean;
}
