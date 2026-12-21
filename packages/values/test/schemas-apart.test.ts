import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// A bundler keeps the calls at the top of every module it takes anything from, and a schema of zod
// is such a call. So the functions that a front end imports to count and show values live apart
// from the schemas: a bundle that formats a date doesn't carry zod.

const srcDir = fileURLToPath(new URL("../src", import.meta.url));

const SCHEMA_MODULES = [
	"utils/color.ts",
	"utils/date-schemas.ts",
	"utils/markets.ts",
	"utils/measures.ts",
	"utils/money-schemas.ts",
	"utils/phone.ts",
	"utils/semantic-period-schemas.ts",
];

function sources(): string[] {
	return readdirSync(srcDir, { recursive: true, encoding: "utf8" })
		.filter((name) => name.endsWith(".ts") && !name.endsWith(".test.ts"))
		.map((name) => name.split("\\").join("/"))
		.sort();
}

/** The modules a file imports values from: `import type` and `type` names alone are left out. */
function valueImports(file: string): string[] {
	const text = readFileSync(join(srcDir, file), "utf8");
	const found: string[] = [];
	for (const match of text.matchAll(/^import\s+(type\s+)?([^;]*?)\s+from\s+"([^"]+)";/gms)) {
		const [, typeOnly, what = "", from = ""] = match;
		if (typeOnly) continue;
		const names = what
			.replace(/[{}]/g, "")
			.split(",")
			.map((name) => name.trim());
		if (names.every((name) => name === "" || name.startsWith("type "))) continue;
		found.push(from);
	}
	return found;
}

function resolve(file: string, specifier: string): string {
	return relative(srcDir, join(srcDir, file, "..", specifier.replace(/\.js$/, ".ts")))
		.split("\\")
		.join("/");
}

describe("the schemas of zod live apart from the functions", () => {
	it("only the modules of schemas import zod", () => {
		const importers = sources().filter((file) => valueImports(file).includes("zod"));
		expect(importers).toEqual(SCHEMA_MODULES);
	});

	it("no module but the entry takes a value from a module of schemas", () => {
		const offenders = sources()
			.filter((file) => file !== "index.ts" && !SCHEMA_MODULES.includes(file))
			.flatMap((file) =>
				valueImports(file)
					.filter((specifier) => specifier.startsWith("."))
					.map((specifier) => resolve(file, specifier))
					.filter((target) => SCHEMA_MODULES.includes(target))
					.map((target) => `${file} → ${target}`),
			);
		expect(offenders).toEqual([]);
	});
});
