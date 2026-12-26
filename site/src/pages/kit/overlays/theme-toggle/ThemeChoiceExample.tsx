import { useTranslation } from "@verstat/i18n";
import { SegmentedControl, useTheme } from "@verstat/ui";
import { useMemo } from "react";
import { ExampleValue } from "../../../../showcase/ExampleValue";

/**
 * A control of one's own on the same context: `useTheme` reads the theme, and the choice goes to
 * `setTheme`. The `ThemeToggle` next to it on the page changes with it: the two share one state, in
 * `ThemeProvider`.
 */
export function ThemeChoiceExample(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const { theme, setTheme } = useTheme();

	const items = useMemo(
		() => [
			{ value: "light", label: t("themeToggle.own.light") },
			{ value: "dark", label: t("themeToggle.own.dark") },
		],
		[t],
	);

	return (
		<div className="w-full max-w-xs space-y-2">
			<SegmentedControl
				aria-label={t("themeToggle.own.theme")}
				items={items}
				value={theme}
				onChange={(next) => {
					if (next === "light" || next === "dark") setTheme(next);
				}}
				fullWidthItems
			/>
			<ExampleValue name="theme" value={theme} />
		</div>
	);
}
