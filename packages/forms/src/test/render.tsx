import { AppLanguage, setupI18n } from "@verstat/i18n";
import { ConfirmProvider, EnvironmentProvider, uiLocales } from "@verstat/ui";
import { FORMS_NAMESPACE, formsLocales } from "../locales/index.js";

/** The languages and the dictionaries, as an application sets them up. */
export function setupTestI18n(language: AppLanguage = AppLanguage.En) {
	return setupI18n({
		supportedLngs: [AppLanguage.En, AppLanguage.Uk, AppLanguage.Ru],
		defaultLng: language,
		fallbackLng: AppLanguage.En,
		useLanguageDetector: false,
		namespaces: [
			{ ns: "ui", resources: uiLocales },
			{ ns: FORMS_NAMESPACE, resources: formsLocales },
		],
		defaultNS: FORMS_NAMESPACE,
	});
}

/** The providers of the kit that the window of a form and the question before leaving stand on. */
export function Providers({ children }: { children: React.ReactNode }): React.ReactElement {
	return (
		<EnvironmentProvider>
			<ConfirmProvider>{children}</ConfirmProvider>
		</EnvironmentProvider>
	);
}
