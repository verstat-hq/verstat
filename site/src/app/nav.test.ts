import { describe, expect, it } from "vitest";
import enNav from "../i18n/locales/en/nav.json";
import { KIT_PAGES, TEXT_PAGES } from "../pages/registry";
import { buildNav, keyOf, navKeys } from "./nav";
import {
	COMPONENT_GROUPS,
	DEFAULT_PATH,
	KIT_WORKSPACE,
	OVERVIEW_TAB,
	STRUCTURE,
	sitePaths,
} from "./structure";

/**
 * The guard of the navigation of the site. Each of its rules fails silently when broken: the bottom
 * navigation of a phone drops a sixth module, and an address without a page sends the reader to the
 * first page, with no error and no trace in the console.
 */

/** The addresses of the registry of pages. */
const registryPaths = [
	...Object.entries(TEXT_PAGES).flatMap(([workspace, modules]) =>
		Object.keys(modules).map((module) => `/${workspace}/${module}`),
	),
	...Object.entries(KIT_PAGES).flatMap(([module, tabs]) =>
		Object.keys(tabs).map((tab) => `/${KIT_WORKSPACE}/${module}/${tab}`),
	),
];

/** The flat keys of a dictionary. */
function keysOf(value: unknown, prefix = ""): string[] {
	if (value === null || typeof value !== "object") return [prefix];
	return Object.entries(value).flatMap(([key, nested]) =>
		keysOf(nested, prefix ? `${prefix}.${key}` : key),
	);
}

describe("the structure of the site", () => {
	it("has three to five modules in every workspace", () => {
		const wrong = STRUCTURE.filter(
			(workspace) => workspace.modules.length < 3 || workspace.modules.length > 5,
		).map((workspace) => `${workspace.id}: ${workspace.modules.length}`);

		expect(wrong).toEqual([]);
	});

	it("gives tabs to the modules of the kit, and only to them", () => {
		const wrong = STRUCTURE.flatMap((workspace) =>
			workspace.modules
				.filter((module) =>
					workspace.id === KIT_WORKSPACE
						? (module.tabs ?? []).length === 0
						: module.tabs !== undefined,
				)
				.map((module) => `${workspace.id}/${module.id}`),
		);

		expect(wrong).toEqual([]);
	});

	it("starts every group of components with its overview", () => {
		const kit = STRUCTURE.find((workspace) => workspace.id === KIT_WORKSPACE);
		const starts = COMPONENT_GROUPS.map(
			(group) => kit?.modules.find((module) => module.id === group)?.tabs?.[0],
		);

		expect(starts).toEqual(COMPONENT_GROUPS.map(() => OVERVIEW_TAB));
	});

	it("has no address twice", () => {
		const paths = sitePaths();

		expect(new Set(paths).size).toBe(paths.length);
	});

	it("has a page for every address", () => {
		expect(sitePaths().filter((path) => !registryPaths.includes(path))).toEqual([]);
	});

	it("has an address for every page", () => {
		expect(registryPaths.filter((path) => !sitePaths().includes(path))).toEqual([]);
	});

	it("leads its default address to a page", () => {
		expect(sitePaths()).toContain(DEFAULT_PATH);
	});

	it("has the label of every item of the navigation in the dictionary", () => {
		const keys = new Set(keysOf(enNav));
		const asked: string[] = [];
		buildNav((key) => {
			asked.push(key);
			return key;
		});

		expect(asked.filter((key) => !keys.has(key))).toEqual([]);
		expect(navKeys.tab("date-time-picker")).toBe("tab.dateTimePicker");
		expect(keyOf("whats-new")).toBe("whatsNew");
	});
});
