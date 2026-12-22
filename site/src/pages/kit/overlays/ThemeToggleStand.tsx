import { useTranslation } from "@verstat/i18n";
import { ThemeToggle, useTheme } from "@verstat/ui";
import { useMemo } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { StandNotes } from "../../../showcase/StandNotes";
import { ThemeChoiceExample } from "./theme-toggle/ThemeChoiceExample";

// One sample for both languages: code is not translated.
const SETUP_CODE = `import { ThemeProvider, ThemeToggle } from "@verstat/ui";

export function App() {
  return (
    <ThemeProvider>
      {/* anywhere below the provider */}
      <ThemeToggle variant="full" />
    </ThemeProvider>
  );
}`;

export default function ThemeToggleStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	// The component gives nothing out through props: its value lies in the context of the theme.
	const { theme, isDark } = useTheme();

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
				label: t("themeToggle.controls.collapsed"),
				defaultValue: false,
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="ThemeToggle" lead={t("themeToggle.lead")} component="theme-toggle" />

			<ComponentShowcase
				title="ThemeToggle"
				description={t("themeToggle.description")}
				controls={controls}
				renderPreview={(props) => (
					<ThemeToggle
						variant={props.variant as "button" | "icon" | "full"}
						collapsed={Boolean(props.collapsed)}
					/>
				)}
				renderValue={() => ({
					theme,
					isDark,
				})}
			/>

			<ShowcasePanel title={t("themeToggle.own.title")} lead={t("themeToggle.own.lead")}>
				<ThemeChoiceExample />
			</ShowcasePanel>

			<StandNotes
				title={t("themeToggle.notes.title")}
				notes={[
					t("themeToggle.notes.provider"),
					t("themeToggle.notes.initial"),
					t("themeToggle.notes.apply"),
					t("themeToggle.notes.tabs"),
					t("themeToggle.notes.shell"),
				]}
				code={SETUP_CODE}
			/>
		</div>
	);
}
