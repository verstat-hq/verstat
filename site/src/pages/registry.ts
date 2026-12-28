import { page as apiClientErrors } from "./api-client/errors";
import { page as apiClientRecords } from "./api-client/records";
import { page as apiClientServer } from "./api-client/server";
import { page as authScreens } from "./auth/screens";
import { page as authServer } from "./auth/server";
import { page as authSession } from "./auth/session";
import { page as collectionComponent } from "./collection/component";
import { page as collectionLive } from "./collection/live";
import { page as collectionStates } from "./collection/states";
import { page as contractErrors } from "./contract/errors";
import { page as contractModel } from "./contract/model";
import { page as contractSync } from "./contract/sync";
import { page as datasetGlobalFilters } from "./dataset/global-filters";
import { page as datasetLocalFilters } from "./dataset/local-filters";
import { page as datasetOrdering } from "./dataset/ordering";
import { page as datasetProjection } from "./dataset/projection";
import { page as formsFields } from "./forms/fields";
import { page as formsForm } from "./forms/form";
import { page as formsSelects } from "./forms/selects";
import { page as formsValues } from "./forms/values";
import { page as i18nDictionaries } from "./i18n/dictionaries";
import { page as i18nLanguages } from "./i18n/languages";
import { page as i18nRules } from "./i18n/rules";
import { page as i18nText } from "./i18n/text";
import { tabs as kitDates } from "./kit/dates";
import { tabs as kitDisplay } from "./kit/display";
import { tabs as kitFoundations } from "./kit/foundations";
import { tabs as kitInput } from "./kit/input";
import { tabs as kitOverlays } from "./kit/overlays";
import { page as methodCommand } from "./method/command";
import { page as methodHowItWorks } from "./method/how-it-works";
import { page as methodInstall } from "./method/install";
import { page as methodRules } from "./method/rules";
import { page as serverLayers } from "./server/layers";
import { page as serverMigrations } from "./server/migrations";
import { page as serverRoutes } from "./server/routes";
import type { Page, TabPages } from "./types";
import { page as valuesDates } from "./values/dates";
import { page as valuesMoney } from "./values/money";
import { page as valuesOther } from "./values/other";
import { page as verstatAbout } from "./verstat/about";
import { page as verstatPackages } from "./verstat/packages";
import { page as verstatStart } from "./verstat/start";
import { page as verstatWhatsNew } from "./verstat/whats-new";

/**
 * The pages of the workspaces of text: workspace → module → its page. The identifiers are those of
 * the structure (`app/structure.ts`); `app/nav.test.ts` holds that the two match both ways.
 */
export const TEXT_PAGES: Readonly<Record<string, Readonly<Record<string, Page>>>> = {
	verstat: {
		about: verstatAbout,
		start: verstatStart,
		packages: verstatPackages,
		"whats-new": verstatWhatsNew,
	},
	method: {
		"how-it-works": methodHowItWorks,
		rules: methodRules,
		command: methodCommand,
		install: methodInstall,
	},
	values: {
		dates: valuesDates,
		money: valuesMoney,
		other: valuesOther,
	},
	i18n: {
		languages: i18nLanguages,
		dictionaries: i18nDictionaries,
		text: i18nText,
		rules: i18nRules,
	},
	contract: {
		model: contractModel,
		sync: contractSync,
		errors: contractErrors,
	},
	"api-client": {
		records: apiClientRecords,
		server: apiClientServer,
		errors: apiClientErrors,
	},
	server: {
		layers: serverLayers,
		routes: serverRoutes,
		migrations: serverMigrations,
	},
	auth: {
		screens: authScreens,
		session: authSession,
		server: authServer,
	},
	forms: {
		form: formsForm,
		fields: formsFields,
		selects: formsSelects,
		values: formsValues,
	},
	dataset: {
		projection: datasetProjection,
		"global-filters": datasetGlobalFilters,
		"local-filters": datasetLocalFilters,
		ordering: datasetOrdering,
	},
	collection: {
		live: collectionLive,
		component: collectionComponent,
		states: collectionStates,
	},
};

/** The pages of the kit: module → tab → its page. */
export const KIT_PAGES: Readonly<Record<string, TabPages>> = {
	foundations: kitFoundations,
	input: kitInput,
	dates: kitDates,
	display: kitDisplay,
	overlays: kitOverlays,
};
