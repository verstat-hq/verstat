import { useTranslation } from "@verstat/i18n";
import { cn } from "@verstat/ui";
import { ArticleLinks } from "../../../article/ArticleLinks";
import { InlineText } from "../../../article/InlineText";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { StandNotes } from "../../../showcase/StandNotes";
import {
	COLOR_GROUPS,
	type ColorGroupId,
	type ColorRole,
	ROLE_VARIABLES,
	variableOf,
} from "./palette/roles";
import { ThemePane } from "./palette/ThemePane";
import {
	type RoleValues,
	THEMES,
	type ThemeId,
	useThemeValues,
	valueIn,
} from "./palette/theme-values";
import { DocumentLink } from "./shared/DocumentLink";

/*
 * The palette here is the framework's default, and only it: the site has no palette of its own, so
 * exactly these values act on the screen. A product's overrides aren't mixed in: the framework's
 * site has no reason to show the theme of another (docs/decisions/0056-framework-site.md).
 */

// The sample is code, not translated: a role and its pair, as a component writes them.
const USAGE_SAMPLE = `// A panel, the text on it, and a status on a container of its own.
<section className="rounded-container bg-surface p-4 shadow-panel">
  <h3 className="text-on-surface">{title}</h3>
  <p className="text-on-surface-variant">{text}</p>
  <span className="rounded-pill bg-warning-container px-2 text-on-warning-container">
    {status}
  </span>
</section>`;

interface SwatchProps {
	role: ColorRole;
	/** The values of the theme the swatch stands in. */
	values: RoleValues;
	/** The text drawn on a role with a pair, in the color of the pair. */
	sample: string;
}

/**
 * The swatch of a role in one theme: its color, its name and its value. The color is the value the
 * role has in that theme, read from the CSS: a class of a role would paint in the theme of the page
 * only, and the two themes stand side by side here.
 */
function Swatch({ role, values, sample }: SwatchProps): React.ReactElement {
	const value = valueIn(values, role.variable);
	const border = valueIn(values, variableOf("outline-variant"));

	return (
		<div className="min-w-0">
			<div
				className={cn(
					"flex min-h-12 items-center justify-center rounded-control border text-sm font-semibold",
					role.className,
				)}
				style={
					role.className
						? { borderColor: border }
						: { backgroundColor: value, borderColor: border, color: valueIn(values, role.on) }
				}
			>
				{(role.on || role.className) && sample}
			</div>
			<p className="mt-1 break-words font-mono text-xs font-semibold">{role.name}</p>
			{value && <p className="truncate font-mono text-xs opacity-75">{value}</p>}
		</div>
	);
}

export default function ColorsStand(): React.ReactElement {
	const { t } = useTranslation("kitFoundations");
	const values = useThemeValues(ROLE_VARIABLES);

	const themeLabels: Record<ThemeId, string> = {
		light: t("colors.theme.light"),
		dark: t("colors.theme.dark"),
	};

	// A call for each key: a key glued from the identifier of a group would hide from a search of the
	// dictionary. The type wants the text of every group.
	const groups: Record<ColorGroupId, { title: string; lead: string }> = {
		page: { title: t("colors.groups.page.title"), lead: t("colors.groups.page.lead") },
		info: { title: t("colors.groups.info.title"), lead: t("colors.groups.info.lead") },
		signal: { title: t("colors.groups.signal.title"), lead: t("colors.groups.signal.lead") },
		primary: { title: t("colors.groups.primary.title"), lead: t("colors.groups.primary.lead") },
		secondary: {
			title: t("colors.groups.secondary.title"),
			lead: t("colors.groups.secondary.lead"),
		},
		tertiary: { title: t("colors.groups.tertiary.title"), lead: t("colors.groups.tertiary.lead") },
		error: { title: t("colors.groups.error.title"), lead: t("colors.groups.error.lead") },
		success: { title: t("colors.groups.success.title"), lead: t("colors.groups.success.lead") },
		warning: { title: t("colors.groups.warning.title"), lead: t("colors.groups.warning.lead") },
		surface: { title: t("colors.groups.surface.title"), lead: t("colors.groups.surface.lead") },
		surfaceContainer: {
			title: t("colors.groups.surfaceContainer.title"),
			lead: t("colors.groups.surfaceContainer.lead"),
		},
		onSurface: {
			title: t("colors.groups.onSurface.title"),
			lead: t("colors.groups.onSurface.lead"),
		},
		outline: { title: t("colors.groups.outline.title"), lead: t("colors.groups.outline.lead") },
		scrim: { title: t("colors.groups.scrim.title"), lead: t("colors.groups.scrim.lead") },
		chart: { title: t("colors.groups.chart.title"), lead: t("colors.groups.chart.lead") },
		chartBand: {
			title: t("colors.groups.chartBand.title"),
			lead: t("colors.groups.chartBand.lead"),
		},
		paperAndInk: {
			title: t("colors.groups.paperAndInk.title"),
			lead: t("colors.groups.paperAndInk.lead"),
		},
	};

	return (
		<div className="space-y-8">
			<div>
				<StandHeader title={t("colors.title")} lead={<InlineText text={t("colors.lead")} />} />
				<DocumentLink document="ui.md#the-tokens" />
			</div>

			{COLOR_GROUPS.map((group) => (
				<section key={group.id} className="space-y-3">
					<div>
						<h3 className="font-title text-window-title text-on-surface">
							{groups[group.id].title}
						</h3>
						<p className="text-sm text-on-surface-variant">
							<InlineText text={groups[group.id].lead} />
						</p>
					</div>
					<div className="grid grid-cols-2 gap-4">
						{THEMES.map((theme) => (
							<ThemePane key={theme} label={themeLabels[theme]} values={values[theme]}>
								<div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
									{group.roles.map((role) => (
										<Swatch
											key={role.name}
											role={role}
											values={values[theme]}
											sample={t("colors.textSample")}
										/>
									))}
								</div>
							</ThemePane>
						))}
					</div>
				</section>
			))}

			<StandNotes
				title={t("colors.usage.title")}
				notes={[
					t("colors.usage.utilities"),
					t("colors.usage.pairs"),
					t("colors.usage.opacity"),
					t("colors.usage.values"),
				]}
				code={USAGE_SAMPLE}
			/>

			<ShowcasePanel title={t("colors.links.title")}>
				<ArticleLinks
					links={[
						{ to: "/kit/foundations/theme-and-palette", label: t("colors.links.palette") },
						{ to: "/kit/display/time-series-chart", label: t("colors.links.chart") },
					]}
				/>
			</ShowcasePanel>
		</div>
	);
}
