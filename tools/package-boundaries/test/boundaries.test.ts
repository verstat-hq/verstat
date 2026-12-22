import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
	type PackageSources,
	type Place,
	readPackages,
	readPlaces,
	specifiersOf,
	violations,
} from "../src/boundaries.ts";

const root = join(import.meta.dirname, "..", "..", "..");
const places = readPlaces(readFileSync(join(root, "docs", "package-boundaries.md"), "utf8"));
const packages = readPackages(root);

describe("the packages of this repository", () => {
	it("are read, and so is the table of levels", () => {
		// Without this, an empty table or a moved directory would leave nothing to check, and the
		// test below would pass.
		expect(places.size).toBeGreaterThan(0);
		expect(packages.map((pkg) => pkg.name)).toContain("@verstat/ui");
		expect(packages.find((pkg) => pkg.name === "@verstat/ui")?.files.length).toBeGreaterThan(0);
	});

	it("keep their boundaries: nothing goes up, sideways, or out of a package", () => {
		expect(violations(packages, places)).toEqual([]);
	});
});

const levels = new Map<string, Place>([
	["@verstat/low", 1],
	["@verstat/beside", 1],
	["@verstat/high", 2],
	["@verstat/apart", "apart"],
]);

function pkg(
	name: string,
	declared: string[] = [],
	files: Record<string, string> = {},
): PackageSources {
	const dir = `packages/${name.slice("@verstat/".length)}`;
	return {
		name,
		dir,
		declared,
		files: Object.entries(files).map(([path, text]) => ({ path: `${dir}/${path}`, text })),
	};
}

/** The fixture as a whole repository: the packages of the table that the case leaves alone. */
function check(...cases: PackageSources[]): string[] {
	const named = new Set(cases.map((one) => one.name));
	const rest = [...levels.keys()].filter((name) => !named.has(name)).map((name) => pkg(name));
	return violations([...cases, ...rest], levels);
}

describe("what the test finds", () => {
	it("lets a package declare and import the packages below it, and itself", () => {
		const high = pkg("@verstat/high", ["@verstat/low", "react"], {
			"src/a.ts": 'import { low } from "@verstat/low";\nimport { a } from "@verstat/high/a";',
			"src/b.css": '@import "@verstat/low/globals.css";\n@source ".";',
		});

		expect(check(high)).toEqual([]);
	});

	it.each([
		["a neighbor of its level", "@verstat/low", "@verstat/beside"],
		["a package above it", "@verstat/low", "@verstat/high"],
		["the method, apart from the levels", "@verstat/high", "@verstat/apart"],
		["a package that the table doesn't place", "@verstat/high", "@verstat/unknown"],
	])("finds a declared dependency on %s", (_case, from, to) => {
		const found = check(pkg(from, [to]));

		expect(found).toHaveLength(1);
		expect(found[0]).toMatch(new RegExp(`/package\\.json: ${from} \\(.+\\) declares ${to} \\(`));
	});

	it("finds a dependency of the method, apart from the levels, on any package", () => {
		expect(check(pkg("@verstat/apart", ["@verstat/low"]))).toHaveLength(1);
	});

	it.each([
		["an import of an entry", 'import { x } from "@verstat/high/icons";'],
		["an import of several lines", 'import {\n\tx,\n} from "@verstat/high";'],
		["an export from it", 'export * from "@verstat/high";'],
		["an import for its effect", 'import "@verstat/high/globals.css";'],
		["a dynamic import", 'const x = await import("@verstat/high");'],
		["a require", 'const x = require("@verstat/high");'],
		["an import of CSS", '@import "@verstat/high/globals.css";'],
	])("finds %s of a package above, though nothing declares it", (_case, code) => {
		expect(check(pkg("@verstat/low", [], { "src/a.ts": code }))).toEqual([
			"packages/low/src/a.ts: @verstat/low (level 1) imports @verstat/high (level 2)",
		]);
	});

	it("finds a relative path out of the package, in code and in CSS", () => {
		const low = pkg("@verstat/low", [], {
			"src/a.ts": 'import { x } from "../../beside/src/x.js";',
			"src/b.css": '@source "../../high/src";',
		});

		expect(check(low)).toEqual([
			"packages/low/src/a.ts: reaches ../../beside/src/x.js, outside packages/low",
			"packages/low/src/b.css: reaches ../../high/src, outside packages/low",
		]);
	});

	it("finds a package without a place, and a place without a package", () => {
		expect(violations([pkg("@verstat/new")], new Map([["@verstat/gone", 1]]))).toEqual([
			"the table of levels places @verstat/gone, which is not in packages/",
			"@verstat/new has no place in the table of levels",
		]);
	});

	it("skips the lines of comments, which name a path where they explain why it is not taken", () => {
		const low = pkg("@verstat/low", [], {
			"src/a.ts": '// import { x } from "@verstat/high";\n/**\n * import "@verstat/high";\n */',
			"src/b.css": '/*\n * @import "@verstat/high/globals.css";\n */',
		});

		expect(check(low)).toEqual([]);
	});
});

describe("specifiersOf", () => {
	it("reads every form of an import, in the order of the lines", () => {
		const code = [
			'import a from "a";',
			'import type { B } from "b";',
			"import {",
			"\tc,",
			'} from "c";',
			'export { d } from "d";',
			'import "e";',
			'const f = await import("f"), g = require("g");',
			'@import url("h");',
			'@plugin "i";',
		].join("\n");

		expect(specifiersOf(code)).toEqual(["a", "b", "c", "d", "e", "f", "g", "h", "i"]);
	});
});

describe("readPlaces", () => {
	it("reads the rows of the table of levels, and nothing else", () => {
		const markdown = [
			"| Package | Level |",
			"|---|---|",
			"| `@verstat/low` | 1 |",
			"| `@verstat/high` | 2 |",
			"| `@verstat/apart` | apart |",
			"",
			"- `@verstat/low` is a value of 1",
		].join("\n");

		expect([...readPlaces(markdown)]).toEqual([
			["@verstat/low", 1],
			["@verstat/high", 2],
			["@verstat/apart", "apart"],
		]);
	});

	it("refuses a package placed twice", () => {
		expect(() => readPlaces("| `@verstat/low` | 1 |\n| `@verstat/low` | 2 |")).toThrow(
			"places @verstat/low twice",
		);
	});
});
