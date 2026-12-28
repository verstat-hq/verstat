import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
	FieldType,
	GlobalFilterControl,
	GlobalFilterType,
	LocalFilterControl,
	LocalFilterType,
} from "../src/index.js";

// The agent of a project learns what the package gives from its documents, not from its code. A
// name that the documents don't have doesn't exist for it.

const docs = fileURLToPath(new URL("../docs/", import.meta.url));

function document(name: string): string {
	return readFileSync(`${docs}${name}`, "utf8");
}

function source(path: string): string {
	return readFileSync(fileURLToPath(new URL(`../src/${path}`, import.meta.url)), "utf8");
}

/** Every public name, the types included: each goes out by a list of the `index.ts` of its folder. */
const names = [
	"index.ts",
	...[...source("index.ts").matchAll(/^export \* from "\.\/([^"]+)\.js";/gm)].map(
		([, path = ""]) => `${path}.ts`,
	),
	"react-router/index.ts",
].flatMap((file) =>
	[...source(file).matchAll(/^export (?:type )?\{([^}]*)\}/gm)]
		.flatMap(([, list = ""]) => list.split(","))
		.map((name) => name.trim().replace(/^type /, ""))
		.filter((name) => name !== ""),
);

describe("the documents name what the package gives", () => {
	it("has every value it exports among the names gathered", async () => {
		expect(names).toEqual(expect.arrayContaining(Object.keys(await import("../src/index.js"))));
		expect(names).toEqual(
			expect.arrayContaining(Object.keys(await import("../src/react-router/index.js"))),
		);
	});

	it.each(names)("%s is in dataset.md", (name) => {
		expect(document("dataset.md")).toContain(`\`${name}\``);
	});

	it("lead to one another: dataset.md names every other document", () => {
		const others = readdirSync(docs).filter(
			(name) => name.endsWith(".md") && !["dataset.md", "MAP.md"].includes(name),
		);
		expect(others.length).toBeGreaterThan(0);
		for (const name of others) {
			expect(document("dataset.md"), name).toContain(`node_modules/@verstat/dataset/docs/${name}`);
		}
	});

	it("say that everything read is in the memory of the browser", () => {
		expect(document("dataset.md")).toMatch(/A server that pages, sorts or filters by itself isn't/);
	});
});

describe("the documents name every choice", () => {
	/** `anyOf` of a value is `AnyOf` of its enumeration: the documents write the member. */
	it.each(Object.keys(LocalFilterType))("the type of filter %s is in local-filters.md", (type) => {
		expect(document("local-filters.md")).toContain(`\`${type}\``);
	});

	it.each(Object.keys(LocalFilterControl))("the control %s is in local-filters.md", (control) => {
		expect(document("local-filters.md")).toContain(`\`${control}\``);
	});

	it.each(Object.keys(GlobalFilterType))(
		"the filter %s has its factory in global-filters.md",
		(type) => {
			const factory = `${type.charAt(0).toLowerCase()}${type.slice(1)}Filter`;
			expect(document("global-filters.md")).toContain(`\`${factory}`);
		},
	);

	it.each(Object.keys(FieldType))("the field %s has its factory in fields.md", (type) => {
		const factory = `${type.charAt(0).toLowerCase()}${type.slice(1)}Field`;
		expect(document("fields.md")).toContain(`\`${factory}\``);
	});

	it("finds them at all", () => {
		expect(Object.keys(GlobalFilterControl).length).toBeGreaterThan(1);
	});
});

describe("the documents name every option", () => {
	/** The properties of an interface, from its source: a line of one tab, a name and a colon. */
	function properties(path: string, name: string): string[] {
		const body = new RegExp(`interface ${name}\\b[\\s\\S]*?\\{\\n([\\s\\S]*?)\\n\\}`).exec(
			source(path),
		)?.[1];
		return [...(body ?? "").matchAll(/^\t(?:readonly )?(\w+)\??:/gm)].map(
			([, property = ""]) => property,
		);
	}

	const options = [
		["install.md", properties("DatasetProvider.tsx", "DatasetProviderProps")],
		["fields.md", properties("projection/fields.ts", "FieldLayout")],
		["fields.md", properties("projection/fields.ts", "FilterableFieldOptions")],
		["fields.md", properties("projection/fields.ts", "GroupableFieldOptions")],
		["fields.md", properties("projection/fields.ts", "ReferenceFieldOptions")],
		["fields.md", properties("projection/fields.ts", "TotalFieldOptions")],
		[
			"global-filters.md",
			properties("global-filters/use-global-filters.ts", "UseGlobalFiltersOptions"),
		],
		["global-filters.md", properties("global-filters/use-global-filters.ts", "GlobalFilterState")],
		["global-filters.md", properties("global-filters/use-loader.ts", "UseLoaderOptions")],
		["global-filters.md", properties("global-filters/use-loader.ts", "Loader")],
		["global-filters.md", properties("global-filters/view-types.ts", "GlobalFilterItem")],
		["global-filters.md", properties("global-filters/view-types.ts", "GlobalFilterEditorProps")],
		["local-filters.md", properties("local-filters/use-local-filters.ts", "LocalFilters")],
		["ordering.md", properties("ordering/use-ordering.ts", "Ordering")],
		["address.md", properties("address/address.ts", "ScreenAddress")],
		["previews.md", properties("entity-preview/entity-previews.ts", "EntityPreviewProps")],
		["previews.md", properties("entity-preview/use-entity-overlays.ts", "OverlayFormProps")],
	] as const;

	/** What every component of React has, and needs no words. */
	const COMMON = ["children", "className", "placeholder"];

	it.each(
		options.flatMap(([file, list]) =>
			list.filter((name) => !COMMON.includes(name)).map((name) => [name, file] as const),
		),
	)("%s is in %s", (name, file) => {
		expect(document(file)).toMatch(new RegExp(`\\b${name}\\b`));
	});

	it("finds them at all", () => {
		for (const [file, list] of options) expect(list.length, file).toBeGreaterThan(0);
	});
});
