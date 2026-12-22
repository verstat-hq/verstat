import { getSupportedLanguages, type LanguageCode, useTranslation } from "@verstat/i18n";
import { LanguageToggle } from "@verstat/ui";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { StandHeader } from "../../../showcase/StandHeader";
import { StandNotes } from "../../../showcase/StandNotes";

// One sample for both languages: code is not translated.
const SETUP_CODE = `import { AppLanguage, setupI18n } from "@verstat/i18n";
import { configureLanguageToggle } from "@verstat/ui";

setupI18n({
  // the set LanguageToggle offers
  supportedLngs: [AppLanguage.En, AppLanguage.Uk],
  defaultLng: AppLanguage.En,
  fallbackLng: AppLanguage.En,
  // where the language detector remembers the choice
  storageKey: "workshop_language",
  namespaces,
  defaultNS: "common",
});

// the short labels of the button, once, at the start
configureLanguageToggle({ shortLabels: { uk: "UA" } });`;

export default function LanguageToggleStand(): React.ReactElement {
	// The language of the site is changed from outside the page too, by the switch of the shell. So
	// the current language is read from the instance of i18next on every render, not kept in the
	// state of the page.
	const { t, i18n } = useTranslation("kitOverlays");
	const [lastChange, setLastChange] = useState<LanguageCode | null>(null);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "variant",
				type: "select",
				label: "variant",
				options: ["button", "icon", "full"],
				defaultValue: "button",
			},
			{
				name: "collapsed",
				type: "switch",
				label: t("languageToggle.controls.collapsed"),
				defaultValue: false,
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader
				title="LanguageToggle"
				lead={t("languageToggle.lead")}
				component="language-toggle"
			/>

			<ComponentShowcase
				title="LanguageToggle"
				description={t("languageToggle.description")}
				controls={controls}
				renderPreview={(props) => (
					<LanguageToggle
						variant={props.variant as "button" | "icon" | "full"}
						collapsed={Boolean(props.collapsed)}
						onChangeLanguage={setLastChange}
					/>
				)}
				renderValue={() => ({
					language: i18n.resolvedLanguage,
					supportedLngs: getSupportedLanguages(i18n),
					onChangeLanguage: lastChange,
				})}
			/>

			<StandNotes
				title={t("languageToggle.notes.title")}
				notes={[
					t("languageToggle.notes.set"),
					t("languageToggle.notes.names"),
					t("languageToggle.notes.shortLabels"),
					t("languageToggle.notes.change"),
					t("languageToggle.notes.storage"),
					t("languageToggle.notes.shell"),
				]}
				code={SETUP_CODE}
			/>
		</div>
	);
}
