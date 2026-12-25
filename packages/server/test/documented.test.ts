import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import * as columns from "../src/db/columns.js";
import * as migrator from "../src/db/migrator.js";
import * as server from "../src/index.js";
import * as testing from "../src/testing/index.js";

// The agent of a project learns what the package gives from its documents, not from its code. A
// function that the documents don't name doesn't exist for it.

const docs = fileURLToPath(new URL("../docs/", import.meta.url));

function document(name: string): string {
	return readFileSync(`${docs}${name}`, "utf8");
}

/** The types that an entry gives, and which no import at run time shows. */
function typesOf(entry: string): string[] {
	const source = readFileSync(fileURLToPath(new URL(`../src/${entry}`, import.meta.url)), "utf8");
	const named = [...source.matchAll(/export \{([^}]*)\}|export type \{([^}]*)\}/g)].flatMap(
		([statement, mixed = "", types = ""]) =>
			statement.startsWith("export type")
				? types.split(",")
				: mixed.split(",").filter((name) => name.trim().startsWith("type ")),
	);
	const declared = [...source.matchAll(/^export (?:interface|type) (\w+)/gm)].map(
		([, name = ""]) => name,
	);
	return [...named.map((name) => name.replace("type ", "").trim()), ...declared].filter(Boolean);
}

describe("the documents name what the package gives", () => {
	it.each([...Object.keys(server), ...typesOf("index.ts"), ...typesOf("base/index.ts")])(
		"%s is in server.md",
		(name) => {
			expect(document("server.md")).toContain(`\`${name}\``);
		},
	);

	it.each(Object.keys(columns))("the column %s is in columns.md", (name) => {
		expect(document("columns.md")).toContain(`\`${name}`);
	});

	it.each([...Object.keys(migrator), ...typesOf("db/migrator.ts")])(
		"%s is in migrations.md",
		(name) => {
			// A function is named with its arguments there.
			expect(document("migrations.md")).toMatch(new RegExp(`\`${name}[\`(]`));
		},
	);

	it.each([...Object.keys(testing), ...typesOf("testing/index.ts")])(
		"%s is in testing.md",
		(name) => {
			expect(document("testing.md")).toContain(`\`${name}\``);
		},
	);

	it("lead to one another: server.md names every other document", () => {
		const others = readdirSync(docs).filter(
			(name) => name.endsWith(".md") && !["server.md", "MAP.md"].includes(name),
		);
		for (const name of others) {
			expect(document("server.md"), name).toContain(`node_modules/@verstat/server/docs/${name}`);
		}
	});
});
