import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Every entry of the package takes only its own side.
 *
 * There is one package for a server and for a front end, and the dependencies of both sides are
 * optional: a server doesn't need React, a front end needs neither Hono nor a database, and a project
 * with a foreign server needs none of the server side at all. It holds as long as an entry doesn't
 * reach an import of the other side, and one import from the wrong file breaks a project where that
 * package just isn't there. The compiler doesn't see it: all of them are installed here.
 */
const SRC = resolve(import.meta.dirname);

/** What an entry may take beside the package itself. */
const ALLOWED: Record<string, readonly string[]> = {
	"index.ts": ["@verstat/values", "zod"],
	"client/index.ts": [
		"@verstat/values",
		"zod",
		"@verstat/contract",
		"@verstat/api-client",
		"react",
	],
	"screens/index.ts": [
		"@verstat/values",
		"zod",
		"@verstat/contract",
		"@verstat/api-client",
		"react",
		"@verstat/i18n",
		"@verstat/ui",
	],
	"schema/index.ts": ["@verstat/values", "@verstat/server", "drizzle-orm"],
	"server/index.ts": [
		"@verstat/values",
		"zod",
		"@verstat/contract",
		"@verstat/server",
		"drizzle-orm",
		"hono",
		"node",
	],
};

/** The package of an import without its path: `@verstat/ui/icons` → `@verstat/ui`, `node:crypto` → `node`. */
function packageOf(specifier: string): string {
	if (specifier.startsWith("node:")) return "node";
	return specifier
		.split("/")
		.slice(0, specifier.startsWith("@") ? 2 : 1)
		.join("/");
}

/** The source of a relative import, which names the built file: `./user.js` is `./user.ts`. */
function resolveLocal(fromFile: string, specifier: string): string {
	const base = join(dirname(fromFile), specifier);
	const module = base.replace(/\.js$/, "");
	const found = [`${module}.ts`, `${module}.tsx`, base].find((path) => existsSync(path));
	if (!found) throw new Error(`${relative(SRC, fromFile)}: ${specifier} isn't found`);
	return found;
}

/** The packages that an entry reaches, and the file that brought each. */
function reachablePackages(entry: string): Map<string, string> {
	const found = new Map<string, string>();
	const visited = new Set<string>();
	const queue = [join(SRC, entry)];
	for (let file = queue.pop(); file !== undefined; file = queue.pop()) {
		if (visited.has(file) || file.endsWith(".json")) continue;
		visited.add(file);
		const source = readFileSync(file, "utf8")
			.replace(/\/\*[\s\S]*?\*\//g, "")
			.replace(/(^|\s)\/\/.*$/gm, "$1");
		for (const [, specifier = ""] of source.matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g)) {
			if (specifier.startsWith(".")) queue.push(resolveLocal(file, specifier));
			else if (!found.has(packageOf(specifier))) {
				found.set(packageOf(specifier), relative(SRC, file));
			}
		}
	}
	return found;
}

describe("the entries of the package", () => {
	it.each(Object.entries(ALLOWED))("%s doesn't take the other side", (entry, allowed) => {
		const packages = reachablePackages(entry);
		expect(packages.size).toBeGreaterThan(0);
		const extra = [...packages].filter(([name]) => !allowed.includes(name));
		expect(extra.map(([name, file]) => `${file} → ${name}`)).toEqual([]);
	});
});
