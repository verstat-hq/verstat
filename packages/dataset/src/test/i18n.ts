import { AppLanguage, setupI18n } from "@verstat/i18n";
import { uiLocales } from "@verstat/ui";
import { DATASET_NAMESPACE, datasetLocales } from "../locales/index.js";

/** The languages and the dictionaries, as an application sets them up. */
export function setupTestI18n(language: AppLanguage = AppLanguage.En) {
	return setupI18n({
		supportedLngs: [AppLanguage.En, AppLanguage.Uk, AppLanguage.Ru],
		defaultLng: language,
		fallbackLng: AppLanguage.En,
		useLanguageDetector: false,
		namespaces: [
			{ ns: "ui", resources: uiLocales },
			{ ns: DATASET_NAMESPACE, resources: datasetLocales },
		],
		defaultNS: DATASET_NAMESPACE,
	});
}
