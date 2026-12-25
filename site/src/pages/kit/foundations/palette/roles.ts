/**
 * The roles of color of the kit's CSS, in the groups of the section of its tokens in
 * `node_modules/@verstat/ui/docs/ui.md`: 50 roles of color, 12 of the charts, the paper and the ink. Only their names are here: their values are read from the CSS of the page as it opens
 * (`theme-values.ts`), so a list of values can't drift from the styles.
 */

/** A role of color, by the name its utilities write: `on-primary` in `text-on-primary`. */
export interface ColorRole {
	readonly name: string;
	/** The variable of its value. */
	readonly variable: string;
	/** The variable of the color of text and icons on it, when the role has one. */
	readonly on?: string;
	/** The classes that paint it, for the two roles the same in both themes. */
	readonly className?: string;
}

export type ColorGroupId =
	| "page"
	| "primary"
	| "secondary"
	| "tertiary"
	| "error"
	| "success"
	| "warning"
	| "info"
	| "signal"
	| "surface"
	| "surfaceContainer"
	| "onSurface"
	| "outline"
	| "scrim"
	| "chart"
	| "chartBand"
	| "paperAndInk";

export interface ColorGroup {
	/** The key of the group in the dictionary: its title and what its roles are for. */
	readonly id: ColorGroupId;
	readonly roles: readonly ColorRole[];
}

/** A role of the palette: its value is `--md-<name>`, which the palette of a product sets. */
function role(name: string, on?: string): ColorRole {
	return { name, variable: `--md-${name}`, ...(on ? { on: `--md-${on}` } : {}) };
}

/** A role and its `on-` role, each the color of text on the other: `primary`, `on-primary`. */
function pair(name: string): ColorRole[] {
	return [role(name, `on-${name}`), role(`on-${name}`, name)];
}

/** Roles without a pair, in their order: the series of a chart, its bands. */
function series(names: readonly string[]): ColorRole[] {
	return names.map((name) => role(name));
}

export const COLOR_GROUPS: readonly ColorGroup[] = [
	{
		id: "page",
		roles: [
			"ground",
			"surface",
			"surface-hover",
			"surface-selected",
			"raised",
			"raised-hover",
			"track",
			"track-chosen",
		].map((name) => role(name, "on-surface")),
	},
	{ id: "primary", roles: [...pair("primary"), ...pair("primary-container")] },
	{ id: "secondary", roles: [...pair("secondary"), ...pair("secondary-container")] },
	{ id: "tertiary", roles: [...pair("tertiary"), ...pair("tertiary-container")] },
	{ id: "error", roles: [...pair("error"), ...pair("error-container")] },
	{ id: "success", roles: [...pair("success"), ...pair("success-container")] },
	{ id: "warning", roles: [...pair("warning"), ...pair("warning-container")] },
	{ id: "info", roles: [...pair("info"), ...pair("info-container")] },
	{ id: "signal", roles: pair("signal") },
	{
		id: "surface",
		roles: [role("surface-dim", "on-surface"), role("surface-bright", "on-surface")],
	},
	{
		id: "surfaceContainer",
		roles: [
			"surface-container-lowest",
			"surface-container-low",
			"surface-container",
			"surface-container-high",
			"surface-container-highest",
		].map((name) => role(name, "on-surface")),
	},
	{
		id: "onSurface",
		roles: [role("on-surface", "surface"), role("on-surface-variant", "surface")],
	},
	{ id: "outline", roles: series(["outline", "outline-variant"]) },
	{ id: "scrim", roles: series(["scrim"]) },
	{
		id: "chart",
		roles: series(["chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "chart-6"]),
	},
	{
		id: "chartBand",
		roles: series([
			"chart-band-critical",
			"chart-band-serious",
			"chart-band-warning",
			"chart-band-good",
			"chart-band-info",
			"chart-band-muted",
		]),
	},
	{
		id: "paperAndInk",
		// No variable of the palette: white and black in both themes, set in the theme of Tailwind.
		// Tailwind writes such a variable only for a utility in use, so these two are painted by
		// their classes, which also keeps `--color-paper` and `--color-ink` in the CSS to be read.
		roles: [
			{ name: "paper", variable: "--color-paper", className: "bg-paper text-ink" },
			{ name: "ink", variable: "--color-ink", className: "bg-ink text-paper" },
		],
	},
];

/** Every variable the stands of color read, once each. */
export const ROLE_VARIABLES: readonly string[] = COLOR_GROUPS.flatMap((group) =>
	group.roles.map((item) => item.variable),
);

/** The variable of a role by its name, for the roles a sample paints with: `surface` → `--md-surface`. */
export function variableOf(name: string): string {
	return `--md-${name}`;
}
