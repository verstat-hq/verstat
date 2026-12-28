import { AUTH_NAMESPACE, authLocales } from "@verstat/auth/screens";
import { COLLECTION_NAMESPACE, collectionLocales } from "@verstat/collection";
import { DATASET_NAMESPACE, datasetLocales } from "@verstat/dataset";
import { FORMS_NAMESPACE, formsLocales } from "@verstat/forms";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { brandStorageKey, uiLocales } from "@verstat/ui";
import enApiClientFailures from "./locales/en/apiClientFailures.json";
import enApiClientRecords from "./locales/en/apiClientRecords.json";
import enApiClientServer from "./locales/en/apiClientServer.json";
import enAuthScreens from "./locales/en/authScreens.json";
import enAuthServer from "./locales/en/authServer.json";
import enAuthSession from "./locales/en/authSession.json";
import enCollectionComponent from "./locales/en/collectionComponent.json";
import enCollectionLive from "./locales/en/collectionLive.json";
import enCollectionStates from "./locales/en/collectionStates.json";
import enCommon from "./locales/en/common.json";
import enContractErrors from "./locales/en/contractErrors.json";
import enContractModel from "./locales/en/contractModel.json";
import enContractSync from "./locales/en/contractSync.json";
import enDatasetGlobal from "./locales/en/datasetGlobal.json";
import enDatasetLocal from "./locales/en/datasetLocal.json";
import enDatasetOrdering from "./locales/en/datasetOrdering.json";
import enDatasetProjection from "./locales/en/datasetProjection.json";
import enDatasetRepairs from "./locales/en/datasetRepairs.json";
import enFormsFields from "./locales/en/formsFields.json";
import enFormsForm from "./locales/en/formsForm.json";
import enFormsSelects from "./locales/en/formsSelects.json";
import enFormsValues from "./locales/en/formsValues.json";
import enI18nDictionaries from "./locales/en/i18nDictionaries.json";
import enI18nLanguages from "./locales/en/i18nLanguages.json";
import enI18nRules from "./locales/en/i18nRules.json";
import enI18nText from "./locales/en/i18nText.json";
import enKitDates from "./locales/en/kitDates.json";
import enKitDisplay from "./locales/en/kitDisplay.json";
import enKitFoundations from "./locales/en/kitFoundations.json";
import enKitInput from "./locales/en/kitInput.json";
import enKitOverlays from "./locales/en/kitOverlays.json";
import enMethodCommand from "./locales/en/methodCommand.json";
import enMethodHowItWorks from "./locales/en/methodHowItWorks.json";
import enMethodInstall from "./locales/en/methodInstall.json";
import enMethodRules from "./locales/en/methodRules.json";
import enNav from "./locales/en/nav.json";
import enServerLayers from "./locales/en/serverLayers.json";
import enServerMigrations from "./locales/en/serverMigrations.json";
import enServerRoutes from "./locales/en/serverRoutes.json";
import enShell from "./locales/en/shell.json";
import enShowcase from "./locales/en/showcase.json";
import enValuesDates from "./locales/en/valuesDates.json";
import enValuesMoney from "./locales/en/valuesMoney.json";
import enValuesOther from "./locales/en/valuesOther.json";
import enVerstatAbout from "./locales/en/verstatAbout.json";
import enVerstatPackages from "./locales/en/verstatPackages.json";
import enVerstatStart from "./locales/en/verstatStart.json";
import enVerstatWhatsNew from "./locales/en/verstatWhatsNew.json";
import ukApiClientFailures from "./locales/uk/apiClientFailures.json";
import ukApiClientRecords from "./locales/uk/apiClientRecords.json";
import ukApiClientServer from "./locales/uk/apiClientServer.json";
import ukAuthScreens from "./locales/uk/authScreens.json";
import ukAuthServer from "./locales/uk/authServer.json";
import ukAuthSession from "./locales/uk/authSession.json";
import ukCollectionComponent from "./locales/uk/collectionComponent.json";
import ukCollectionLive from "./locales/uk/collectionLive.json";
import ukCollectionStates from "./locales/uk/collectionStates.json";
import ukCommon from "./locales/uk/common.json";
import ukContractErrors from "./locales/uk/contractErrors.json";
import ukContractModel from "./locales/uk/contractModel.json";
import ukContractSync from "./locales/uk/contractSync.json";
import ukDatasetGlobal from "./locales/uk/datasetGlobal.json";
import ukDatasetLocal from "./locales/uk/datasetLocal.json";
import ukDatasetOrdering from "./locales/uk/datasetOrdering.json";
import ukDatasetProjection from "./locales/uk/datasetProjection.json";
import ukDatasetRepairs from "./locales/uk/datasetRepairs.json";
import ukFormsFields from "./locales/uk/formsFields.json";
import ukFormsForm from "./locales/uk/formsForm.json";
import ukFormsSelects from "./locales/uk/formsSelects.json";
import ukFormsValues from "./locales/uk/formsValues.json";
import ukI18nDictionaries from "./locales/uk/i18nDictionaries.json";
import ukI18nLanguages from "./locales/uk/i18nLanguages.json";
import ukI18nRules from "./locales/uk/i18nRules.json";
import ukI18nText from "./locales/uk/i18nText.json";
import ukKitDates from "./locales/uk/kitDates.json";
import ukKitDisplay from "./locales/uk/kitDisplay.json";
import ukKitFoundations from "./locales/uk/kitFoundations.json";
import ukKitInput from "./locales/uk/kitInput.json";
import ukKitOverlays from "./locales/uk/kitOverlays.json";
import ukMethodCommand from "./locales/uk/methodCommand.json";
import ukMethodHowItWorks from "./locales/uk/methodHowItWorks.json";
import ukMethodInstall from "./locales/uk/methodInstall.json";
import ukMethodRules from "./locales/uk/methodRules.json";
import ukNav from "./locales/uk/nav.json";
import ukServerLayers from "./locales/uk/serverLayers.json";
import ukServerMigrations from "./locales/uk/serverMigrations.json";
import ukServerRoutes from "./locales/uk/serverRoutes.json";
import ukShell from "./locales/uk/shell.json";
import ukShowcase from "./locales/uk/showcase.json";
import ukValuesDates from "./locales/uk/valuesDates.json";
import ukValuesMoney from "./locales/uk/valuesMoney.json";
import ukValuesOther from "./locales/uk/valuesOther.json";
import ukVerstatAbout from "./locales/uk/verstatAbout.json";
import ukVerstatPackages from "./locales/uk/verstatPackages.json";
import ukVerstatStart from "./locales/uk/verstatStart.json";
import ukVerstatWhatsNew from "./locales/uk/verstatWhatsNew.json";

/**
 * English is the default and the fallback language, Ukrainian the second: the site is for
 * developers, whatever the languages of the products (docs/decisions/0056-framework-site.md).
 */
export const SUPPORTED_LANGUAGES = [AppLanguage.En, AppLanguage.Uk] as const;
export const DEFAULT_LANGUAGE = AppLanguage.En;

/** The namespace of `t("key")` without a namespace: the keys every module shares. */
export const DEFAULT_NAMESPACE = "common";

/**
 * The dictionaries of the site, a namespace for each module, the keys of a page under its name:
 * `kitInput` → `button.lead`. And the dictionaries of the packages: the kit's own, `ui`, that of
 * the screens of sign-in and that of the forms. An object, not an array: it serves the setup below
 * and the types of `i18next.d.ts`.
 */
export const resources = {
	ui: uiLocales,
	[AUTH_NAMESPACE]: authLocales,
	[FORMS_NAMESPACE]: formsLocales,
	[DATASET_NAMESPACE]: datasetLocales,
	[COLLECTION_NAMESPACE]: collectionLocales,
	common: { en: enCommon, uk: ukCommon },
	nav: { en: enNav, uk: ukNav },
	shell: { en: enShell, uk: ukShell },
	showcase: { en: enShowcase, uk: ukShowcase },
	verstatAbout: { en: enVerstatAbout, uk: ukVerstatAbout },
	verstatStart: { en: enVerstatStart, uk: ukVerstatStart },
	verstatPackages: { en: enVerstatPackages, uk: ukVerstatPackages },
	verstatWhatsNew: { en: enVerstatWhatsNew, uk: ukVerstatWhatsNew },
	methodHowItWorks: { en: enMethodHowItWorks, uk: ukMethodHowItWorks },
	methodRules: { en: enMethodRules, uk: ukMethodRules },
	methodCommand: { en: enMethodCommand, uk: ukMethodCommand },
	methodInstall: { en: enMethodInstall, uk: ukMethodInstall },
	valuesDates: { en: enValuesDates, uk: ukValuesDates },
	valuesMoney: { en: enValuesMoney, uk: ukValuesMoney },
	valuesOther: { en: enValuesOther, uk: ukValuesOther },
	i18nLanguages: { en: enI18nLanguages, uk: ukI18nLanguages },
	i18nDictionaries: { en: enI18nDictionaries, uk: ukI18nDictionaries },
	i18nText: { en: enI18nText, uk: ukI18nText },
	i18nRules: { en: enI18nRules, uk: ukI18nRules },
	contractModel: { en: enContractModel, uk: ukContractModel },
	contractSync: { en: enContractSync, uk: ukContractSync },
	contractErrors: { en: enContractErrors, uk: ukContractErrors },
	apiClientRecords: { en: enApiClientRecords, uk: ukApiClientRecords },
	apiClientServer: { en: enApiClientServer, uk: ukApiClientServer },
	apiClientFailures: { en: enApiClientFailures, uk: ukApiClientFailures },
	serverLayers: { en: enServerLayers, uk: ukServerLayers },
	serverRoutes: { en: enServerRoutes, uk: ukServerRoutes },
	serverMigrations: { en: enServerMigrations, uk: ukServerMigrations },
	authScreens: { en: enAuthScreens, uk: ukAuthScreens },
	authSession: { en: enAuthSession, uk: ukAuthSession },
	authServer: { en: enAuthServer, uk: ukAuthServer },
	formsForm: { en: enFormsForm, uk: ukFormsForm },
	formsFields: { en: enFormsFields, uk: ukFormsFields },
	formsSelects: { en: enFormsSelects, uk: ukFormsSelects },
	formsValues: { en: enFormsValues, uk: ukFormsValues },
	datasetRepairs: { en: enDatasetRepairs, uk: ukDatasetRepairs },
	datasetProjection: { en: enDatasetProjection, uk: ukDatasetProjection },
	datasetGlobal: { en: enDatasetGlobal, uk: ukDatasetGlobal },
	datasetLocal: { en: enDatasetLocal, uk: ukDatasetLocal },
	datasetOrdering: { en: enDatasetOrdering, uk: ukDatasetOrdering },
	collectionLive: { en: enCollectionLive, uk: ukCollectionLive },
	collectionComponent: { en: enCollectionComponent, uk: ukCollectionComponent },
	collectionStates: { en: enCollectionStates, uk: ukCollectionStates },
	kitFoundations: { en: enKitFoundations, uk: ukKitFoundations },
	kitInput: { en: enKitInput, uk: ukKitInput },
	kitDates: { en: enKitDates, uk: ukKitDates },
	kitDisplay: { en: enKitDisplay, uk: ukKitDisplay },
	kitOverlays: { en: enKitOverlays, uk: ukKitOverlays },
} as const;

/** The form of the resources for i18next: English, the default language, holds the full set of keys. */
export type AppResources = {
	[Namespace in keyof typeof resources]: (typeof resources)[Namespace]["en"];
};

const i18n = setupI18n({
	supportedLngs: [...SUPPORTED_LANGUAGES],
	defaultLng: DEFAULT_LANGUAGE,
	fallbackLng: DEFAULT_LANGUAGE,
	// Made of the prefix of the brand, so `app/configure` is imported before this module.
	storageKey: brandStorageKey("language"),
	namespaces: Object.entries(resources).map(([ns, nsResources]) => ({
		ns,
		resources: nsResources,
	})),
	defaultNS: DEFAULT_NAMESPACE,
});

export default i18n;
