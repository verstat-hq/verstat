import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// The agent of a project learns what the package gives from its documents, not from its code. A
// name that the documents don't have doesn't exist for it.

const docs = fileURLToPath(new URL("../docs/", import.meta.url));

function document(name: string): string {
	return readFileSync(`${docs}${name}`, "utf8");
}

function source(path: string): string {
	return readFileSync(fileURLToPath(new URL(`../src/${path}`, import.meta.url)), "utf8");
}

/** Every public name, the types included. */
const names = [...source("index.ts").matchAll(/^export (?:type )?\{([^}]*)\}/gm)]
	.flatMap(([, list = ""]) => list.split(","))
	.map((name) => name.trim().replace(/^type /, ""))
	.filter((name) => name !== "");

describe("the documents name what the package gives", () => {
	it("has every value it exports among the names gathered", async () => {
		expect(names).toEqual(expect.arrayContaining(Object.keys(await import("../src/index.js"))));
	});

	it.each(names)("%s is in collection.md", (name) => {
		expect(document("collection.md")).toContain(`\`${name}\``);
	});

	it("lead to one another: collection.md names every other document", () => {
		const others = readdirSync(docs).filter(
			(name) => name.endsWith(".md") && !["collection.md", "MAP.md"].includes(name),
		);
		expect(others.length).toBeGreaterThan(0);
		for (const name of others) {
			expect(document("collection.md"), name).toContain(
				`node_modules/@verstat/collection/docs/${name}`,
			);
		}
	});

	it("say that everything read is in the memory of the browser", () => {
		expect(document("collection.md")).toMatch(
			/a server that pages, sorts or filters by itself isn't supported/,
		);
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
		["manager.md", properties("use-collection-manager.ts", "UseCollectionManagerOptions")],
		["manager.md", properties("use-collection-manager.ts", "CollectionManager")],
		["manager.md", properties("use-collection-global-filters.ts", "CollectionGlobalFilters")],
		["screen.md", properties("CollectionShell.tsx", "CollectionShellProps")],
		["screen.md", properties("frame-types.ts", "CollectionPrimaryAction")],
		["screen.md", properties("use-shown-records.ts", "CollectionShown")],
		["values.md", properties("cell-display.ts", "CellDisplay")],
		["values.md", properties("frame-types.ts", "CollectionCard")],
	] as const;

	it.each(options.flatMap(([file, list]) => list.map((name) => [name, file] as const)))(
		"%s is in %s",
		(name, file) => {
			expect(document(file)).toMatch(new RegExp(`\\b${name}\\b`));
		},
	);

	it("finds them at all", () => {
		for (const [file, list] of options) expect(list.length, file).toBeGreaterThan(0);
	});
});
