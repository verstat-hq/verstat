import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import * as client from "../src/client/index.js";
import * as root from "../src/index.js";
import * as schema from "../src/schema/index.js";
import * as screens from "../src/screens/index.js";
import * as server from "../src/server/index.js";

// The agent of a project learns what the package gives from its documents, not from its code. A
// name that the documents don't have doesn't exist for it.

const docs = fileURLToPath(new URL("../docs/", import.meta.url));

function document(name: string): string {
	return readFileSync(`${docs}${name}`, "utf8");
}

function source(path: string): string {
	return readFileSync(fileURLToPath(new URL(`../src/${path}`, import.meta.url)), "utf8");
}

/** Every public name of an entry, the types included: each goes out by a list of its `index.ts`. */
function listedNames(entry: string): string[] {
	return [...source(entry).matchAll(/^export (?:type )?\{([^}]*)\}/gm)]
		.flatMap(([, names = ""]) => names.split(","))
		.map((name) => name.trim().replace(/^type /, ""))
		.filter((name) => name !== "");
}

/** The tables go out whole, `export *`, so their names are read where they are declared. */
const schemaNames = ["sessions", "user-identities", "users"].flatMap((file) =>
	[...source(`schema/${file}.schema.ts`).matchAll(/^export (?:const|type) (\w+)/gm)].map(
		([, name = ""]) => name,
	),
);

const entries = [
	["@verstat/auth", root, listedNames("index.ts")],
	["@verstat/auth/server", server, listedNames("server/index.ts")],
	["@verstat/auth/schema", schema, schemaNames],
	["@verstat/auth/client", client, listedNames("client/index.ts")],
	["@verstat/auth/screens", screens, listedNames("screens/index.ts")],
] as const;

describe("the documents name what the package gives", () => {
	it.each(entries)("%s: every value it exports is among the names gathered", (_, values, names) => {
		expect(names).toEqual(expect.arrayContaining(Object.keys(values)));
	});

	it.each(entries.flatMap(([entry, , names]) => names.map((name) => [name, entry] as const)))(
		"%s of %s is in auth.md",
		(name) => {
			expect(document("auth.md")).toContain(`\`${name}\``);
		},
	);

	it("lead to one another: auth.md names every other document", () => {
		const others = readdirSync(docs).filter(
			(name) => name.endsWith(".md") && !["auth.md", "MAP.md"].includes(name),
		);
		expect(others.length).toBeGreaterThan(0);
		for (const name of others) {
			expect(document("auth.md"), name).toContain(`node_modules/@verstat/auth/docs/${name}`);
		}
	});
});
