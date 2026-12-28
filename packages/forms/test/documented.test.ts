import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { ControlKind } from "../src/index.js";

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
	"entity-form/index.ts",
	"entity-select/index.ts",
	"entity-view/index.ts",
].flatMap((file) =>
	[...source(file).matchAll(/^export (?:type )?\{([^}]*)\}/gm)]
		.flatMap(([, list = ""]) => list.split(","))
		.map((name) => name.trim().replace(/^type /, ""))
		.filter((name) => name !== ""),
);

describe("the documents name what the package gives", () => {
	it("has every value it exports among the names gathered", async () => {
		expect(names).toEqual(expect.arrayContaining(Object.keys(await import("../src/index.js"))));
	});

	it.each(names)("%s is in forms.md", (name) => {
		expect(document("forms.md")).toContain(`\`${name}\``);
	});

	it.each(Object.keys(ControlKind))("the control %s is in fields.md", (kind) => {
		expect(document("fields.md")).toContain(`\`${kind}\``);
	});

	it("lead to one another: forms.md names every other document", () => {
		const others = readdirSync(docs).filter(
			(name) => name.endsWith(".md") && !["forms.md", "MAP.md"].includes(name),
		);
		expect(others.length).toBeGreaterThan(0);
		for (const name of others) {
			expect(document("forms.md"), name).toContain(`node_modules/@verstat/forms/docs/${name}`);
		}
	});
});

describe("the documents name every option", () => {
	/** The properties of an interface, from its source: a line of one tab, a name and a colon. */
	function properties(path: string, name: string): string[] {
		const body = new RegExp(`interface ${name}\\b[\\s\\S]*?\\{\\n([\\s\\S]*?)\\n\\}`).exec(
			source(path),
		)?.[1];
		return [...(body ?? "").matchAll(/^\t(\w+)\??:/gm)].map(([, property = ""]) => property);
	}

	const options = [
		["form.md", properties("entity-form/use-entity-form.ts", "UseFormOptionsBase")],
		["form.md", properties("entity-form/use-entity-form.ts", "EntityFormApi")],
		["form.md", properties("entity-form/EntityFormShell.tsx", "EntityFormShellProps")],
		["fields.md", properties("entity-form/types.ts", "FieldAttribute")],
		["layout.md", properties("entity-form/FormTabs.tsx", "FormTabsProps")],
		["layout.md", properties("entity-form/FormTabPanel.tsx", "FormTabPanelProps")],
	] as const;

	/** What every component of React has, and needs no words. */
	const COMMON = ["children", "className"];

	it.each(
		options.flatMap(([file, list]) =>
			list.filter((name) => !COMMON.includes(name)).map((name) => [name, file] as const),
		),
	)("%s is in %s", (name, file) => {
		expect(document(file)).toMatch(new RegExp(`\`${name}\\b`));
	});

	it("finds them at all", () => {
		for (const [, list] of options) expect(list.length).toBeGreaterThan(1);
	});
});
