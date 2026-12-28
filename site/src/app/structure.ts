/**
 * The structure of the site: its workspaces, their modules and, in the kit, their tabs, by
 * identifier. It is the one source of the addresses: the navigation takes its items from here, the
 * registry of pages its keys, and the build of a version its copies of `index.html`.
 *
 * Plain data with no imports: the build of a version reads it outside the application.
 *
 * The rules, held by `nav.test.ts`: a workspace has three to five modules, since the bottom
 * navigation of a phone shows five and one or two buttons there look bare; only the modules of the
 * kit have tabs; a group of components starts with its overview.
 */

export interface ModuleShape {
	readonly id: string;
	/** The tabs of a module of the kit; a module elsewhere is a page itself. */
	readonly tabs?: readonly string[];
}

export interface WorkspaceShape {
	readonly id: string;
	/** The package the workspace describes, without its scope; the framework as a whole has none. */
	readonly package?: string;
	readonly modules: readonly ModuleShape[];
}

/** The workspace of the kit, the only one whose modules have tabs. */
export const KIT_WORKSPACE = "kit";

/** The first tab of every group of components of the kit: the grid of the group. */
export const OVERVIEW_TAB = "overview";

/** The modules of the kit that are groups of its components, each starting with its overview. */
export const COMPONENT_GROUPS = ["input", "dates", "display", "overlays"] as const;

export const STRUCTURE: readonly WorkspaceShape[] = [
	{
		id: "verstat",
		modules: [{ id: "about" }, { id: "start" }, { id: "packages" }, { id: "whats-new" }],
	},
	{
		id: "method",
		package: "method",
		modules: [{ id: "how-it-works" }, { id: "rules" }, { id: "command" }, { id: "install" }],
	},
	{
		id: "values",
		package: "values",
		modules: [{ id: "dates" }, { id: "money" }, { id: "other" }],
	},
	{
		id: "i18n",
		package: "i18n",
		modules: [{ id: "languages" }, { id: "dictionaries" }, { id: "text" }, { id: "rules" }],
	},
	{
		id: "contract",
		package: "contract",
		modules: [{ id: "model" }, { id: "sync" }, { id: "errors" }],
	},
	{
		id: "api-client",
		package: "api-client",
		modules: [{ id: "records" }, { id: "server" }, { id: "errors" }],
	},
	{
		id: "server",
		package: "server",
		modules: [{ id: "layers" }, { id: "routes" }, { id: "migrations" }],
	},
	{
		id: "auth",
		package: "auth",
		modules: [{ id: "screens" }, { id: "session" }, { id: "server" }],
	},
	{
		id: "forms",
		package: "forms",
		modules: [{ id: "form" }, { id: "fields" }, { id: "selects" }, { id: "values" }],
	},
	{
		id: "dataset",
		package: "dataset",
		modules: [
			{ id: "projection" },
			{ id: "global-filters" },
			{ id: "local-filters" },
			{ id: "ordering" },
		],
	},
	{
		id: "collection",
		package: "collection",
		modules: [{ id: "live" }, { id: "component" }, { id: "states" }],
	},
	{
		id: KIT_WORKSPACE,
		package: "ui",
		modules: [
			{
				id: "foundations",
				tabs: ["colors", "shape-and-type", "theme-and-palette", "press", "icons", "environment"],
			},
			{
				id: "input",
				tabs: [
					OVERVIEW_TAB,
					"button",
					"icon-button",
					"floating-toolbar",
					"input",
					"number-input",
					"phone-input",
					"textarea",
					"slider",
					"range-slider",
					"switch",
					"form-section",
					"form-field",
					"select",
					"segmented-control",
					"radio",
					"checkbox",
					"color-picker",
				],
			},
			{
				id: "dates",
				tabs: [
					OVERVIEW_TAB,
					"date-picker",
					"date-time-picker",
					"date-time-range-picker",
					"time-picker",
					"duration-picker",
					"calendar-grid",
					"picker-wrapper",
				],
			},
			{
				id: "display",
				tabs: [
					OVERVIEW_TAB,
					"card",
					"settings-section",
					"alert",
					"badge",
					"chip",
					"count",
					"avatar",
					"tooltip",
					"table",
					"virtual-list",
					"empty-state",
					"skeleton",
					"time-series-chart",
					"preview-section",
					"value-list",
					"logo",
					"tabs",
					"tab-view",
				],
			},
			{
				id: "overlays",
				tabs: [
					OVERVIEW_TAB,
					"popover",
					"menu",
					"bottom-sheet",
					"modal",
					"confirm",
					"toast",
					"dialog-shell",
					"form-shell",
					"side-drawer",
					"preview-shell",
					"preview-action-bar",
					"update-prompt-modal",
					"error-boundary",
					"app-shell",
					"desktop-sidebar",
					"mobile-top-header",
					"mobile-sub-tab-bar",
					"mobile-bottom-nav",
					"system-menu-sheet",
					"user-menu",
					"start-screen",
					"standalone-shell",
					"theme-toggle",
					"language-toggle",
				],
			},
		],
	},
];

/**
 * The structure of one build: the workspaces of the packages that `isShown` takes, and the framework
 * as a whole. A release shows only what it gives, so a package that waits for its first publication
 * is left out of it; `next` shows them all (docs/decisions/0056-framework-site.md, point 4).
 */
export function structureOf(isShown: (packageName: string) => boolean): readonly WorkspaceShape[] {
	return STRUCTURE.filter((workspace) => !workspace.package || isShown(workspace.package));
}

/** Where the first page of the site and every unknown address lead. */
export const DEFAULT_PATH = "/verstat/about";

/** Where a build holds the demo of the kit: an application beside the pages of the site, not one of them. */
export const DEMO_PATH = "/demo";

/** Every address of the site, such as `/verstat/about` and `/kit/input/button`. */
export function sitePaths(structure: readonly WorkspaceShape[] = STRUCTURE): string[] {
	return structure.flatMap((workspace) =>
		workspace.modules.flatMap((module) =>
			module.tabs
				? module.tabs.map((tab) => `/${workspace.id}/${module.id}/${tab}`)
				: [`/${workspace.id}/${module.id}`],
		),
	);
}

/** The components of the kit, by the tab of each in its group: `date-picker`. */
export function kitComponents(structure: readonly WorkspaceShape[] = STRUCTURE): string[] {
	const kit = structure.find((workspace) => workspace.id === KIT_WORKSPACE);
	return (kit?.modules ?? [])
		.filter((module) => (COMPONENT_GROUPS as readonly string[]).includes(module.id))
		.flatMap((module) => (module.tabs ?? []).filter((tab) => tab !== OVERVIEW_TAB));
}
