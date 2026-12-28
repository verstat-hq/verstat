import { AppLanguage, setupI18n } from "@verstat/i18n";
import { uiLocales } from "@verstat/ui";
import enCalendar from "./locales/en/calendar.json";
import enClients from "./locales/en/clients.json";
import enCommon from "./locales/en/common.json";
import enEntry from "./locales/en/entry.json";
import enFrame from "./locales/en/frame.json";
import enNav from "./locales/en/nav.json";
import enOrders from "./locales/en/orders.json";
import enReports from "./locales/en/reports.json";
import enSettings from "./locales/en/settings.json";
import enStock from "./locales/en/stock.json";
import ruCalendar from "./locales/ru/calendar.json";
import ruClients from "./locales/ru/clients.json";
import ruCommon from "./locales/ru/common.json";
import ruEntry from "./locales/ru/entry.json";
import ruFrame from "./locales/ru/frame.json";
import ruNav from "./locales/ru/nav.json";
import ruOrders from "./locales/ru/orders.json";
import ruReports from "./locales/ru/reports.json";
import ruSettings from "./locales/ru/settings.json";
import ruStock from "./locales/ru/stock.json";
import ukCalendar from "./locales/uk/calendar.json";
import ukClients from "./locales/uk/clients.json";
import ukCommon from "./locales/uk/common.json";
import ukEntry from "./locales/uk/entry.json";
import ukFrame from "./locales/uk/frame.json";
import ukNav from "./locales/uk/nav.json";
import ukOrders from "./locales/uk/orders.json";
import ukReports from "./locales/uk/reports.json";
import ukSettings from "./locales/uk/settings.json";
import ukStock from "./locales/uk/stock.json";

export const SUPPORTED_LANGUAGES = [AppLanguage.Ru, AppLanguage.Uk, AppLanguage.En] as const;
/** For a browser in none of the languages of the demo, as on the site of the framework. */
export const DEFAULT_LANGUAGE = AppLanguage.En;

/**
 * One key for the page and the application, which are one demo. It is written out, not made of the
 * brand by `brandStorageKey`: the build puts what both entries share into a chunk that runs before
 * either of them names its brand.
 */
const LANGUAGE_KEY = "verstat-demo_language";

/** The namespace of `t("key")` without a namespace: the keys every module shares. */
export const DEFAULT_NAMESPACE = "common";

/** The dictionaries of the demo, a namespace for each module, and the kit's own, `ui`. */
export const resources = {
	ui: uiLocales,
	calendar: { en: enCalendar, ru: ruCalendar, uk: ukCalendar },
	clients: { en: enClients, ru: ruClients, uk: ukClients },
	common: { en: enCommon, ru: ruCommon, uk: ukCommon },
	entry: { en: enEntry, ru: ruEntry, uk: ukEntry },
	frame: { en: enFrame, ru: ruFrame, uk: ukFrame },
	nav: { en: enNav, ru: ruNav, uk: ukNav },
	orders: { en: enOrders, ru: ruOrders, uk: ukOrders },
	reports: { en: enReports, ru: ruReports, uk: ukReports },
	settings: { en: enSettings, ru: ruSettings, uk: ukSettings },
	stock: { en: enStock, ru: ruStock, uk: ukStock },
} as const;

/** The form of the resources for i18next: English holds the full set of keys. */
export type AppResources = {
	[Namespace in keyof typeof resources]: (typeof resources)[Namespace]["en"];
};

const i18n = setupI18n({
	supportedLngs: [...SUPPORTED_LANGUAGES],
	defaultLng: DEFAULT_LANGUAGE,
	fallbackLng: DEFAULT_LANGUAGE,
	storageKey: LANGUAGE_KEY,
	namespaces: Object.entries(resources).map(([ns, nsResources]) => ({
		ns,
		resources: nsResources,
	})),
	defaultNS: DEFAULT_NAMESPACE,
});

export default i18n;
