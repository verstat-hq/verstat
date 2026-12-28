import { DATASET_NAMESPACE, datasetLocales } from "@verstat/dataset";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { uiLocales } from "@verstat/ui";
import { COLLECTION_NAMESPACE, collectionLocales } from "../locales/index.js";

/** The languages and the dictionaries, as an application sets them up. */
export function setupTestI18n(language: AppLanguage = AppLanguage.En) {
	return setupI18n({
		supportedLngs: [AppLanguage.En, AppLanguage.Uk, AppLanguage.Ru],
		defaultLng: language,
		fallbackLng: AppLanguage.En,
		useLanguageDetector: false,
		namespaces: [
			// The picker of a period and the toolbar take their texts from the dictionary `ui`, and the
			// filters, the sorting and a failed reading from that of the common parts.
			{ ns: "ui", resources: uiLocales },
			{ ns: DATASET_NAMESPACE, resources: datasetLocales },
			{ ns: COLLECTION_NAMESPACE, resources: collectionLocales },
		],
		defaultNS: COLLECTION_NAMESPACE,
	});
}
