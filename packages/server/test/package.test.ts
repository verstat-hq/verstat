import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// A project's agent reads the package through `node_modules`, so every path its documents mention
// is written from the project root, with this prefix.
const PROJECT_PREFIX = "node_modules/@verstat/server/";
const REPOSITORY_URL = "git+https://github.com/verstat-hq/verstat.git";

const packageDir = fileURLToPath(new URL("..", import.meta.url));
const repoRoot = join(packageDir, "..", "..");
const sourceDir = join(packageDir, "src");

interface Manifest {
	name: string;
	private?: boolean;
	type?: string;
	license?: string;
	sideEffects?: boolean;
	exports?: unknown;
	files?: string[];
	scripts?: Record<string, string>;
	repository?: { type?: string; url?: string; directory?: string };
	publishConfig?: { access?: string };
	dependencies?: Record<string, string>;
	peerDependencies?: Record<string, string>;
	peerDependenciesMeta?: Record<string, { optional?: boolean }>;
	devDependencies?: Record<string, string>;
}

function read(path: string): string {
	return readFileSync(path, "utf8");
}

function readManifest(path: string): Manifest {
	return JSON.parse(read(path)) as Manifest;
}

function filesOf(dir: string, extension: RegExp): string[] {
	return readdirSync(dir, { recursive: true, encoding: "utf8" })
		.filter((name) => extension.test(name))
		.map((name) => join(dir, name));
}

function projectPaths(markdown: string): string[] {
	const pattern = new RegExp(`\`(${PROJECT_PREFIX.replaceAll("/", "\\/")}[^\`]+)\``, "g");
	return [...markdown.matchAll(pattern)].map((match) => match[1] ?? "");
}

// A link inside a code span or a code block is an example, not a link.
function withoutCode(markdown: string): string {
	return markdown.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
}

/** A comment may hold words that look like an import. */
function withoutComments(code: string): string {
	return code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
}

function isInside(path: string, ...directory: string[]): boolean {
	return path.startsWith(join(sourceDir, ...directory) + sep);
}

/** The code that is published: the tests and what they stand on, `src/test/`, are left out. */
const published = filesOf(sourceDir, /\.ts$/).filter(
	(path) => !path.endsWith(".test.ts") && !isInside(path, "test"),
);

function specifiersOf(path: string): string[] {
	return [
		...withoutComments(read(path)).matchAll(/(?:\bfrom|^import|\bimport\()\s*["']([^"']+)["']/gm),
	].map((match) => match[1] ?? "");
}

/** The package of an import: `hono/cors` is `hono`, and every module of Node is `node`. */
function packageOf(specifier: string): string {
	if (specifier.startsWith("node:")) return "node";
	const parts = specifier.split("/");
	return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : (parts[0] ?? specifier);
}

function importedPackages(paths: string[]): string[] {
	const outside = paths.flatMap(specifiersOf).filter((specifier) => !specifier.startsWith("."));
	return [...new Set(outside.map(packageOf))].sort();
}

const manifest = readManifest(join(packageDir, "package.json"));
const documents = filesOf(join(packageDir, "docs"), /\.md$/).map((path) =>
	relative(packageDir, path),
);
const agentFacing = ["AGENTS.md", ...documents];

interface Section {
	title: string;
	lines: string[];
}

function sections(markdown: string): Section[] {
	const result: Section[] = [];
	for (const line of markdown.split("\n")) {
		if (line.startsWith("## ")) result.push({ title: line.slice(3), lines: [] });
		else result.at(-1)?.lines.push(line);
	}
	return result;
}

const FULL_TEXT = /^Full text: `([^`]+)`$/;
// The digest is read in every session of every project: a rule takes one to three lines there,
// and its reasons and examples stay in its full text.
const MAX_SHORT_LINES = 3;
const DIGEST_IMPORT = "@node_modules/@verstat/server/AGENTS.md";
const digest = read(join(packageDir, "AGENTS.md"));
const rules = sections(digest);

describe("AGENTS.md, the digest of its rules", () => {
	it("has rules", () => {
		expect(rules.length).toBeGreaterThan(0);
	});

	it.each(rules)(
		"gives the rule '$title' in one to three lines, then the path of its full text",
		({ lines }) => {
			const end = lines.findIndex((line) => FULL_TEXT.test(line));
			const short = lines.slice(0, end).filter((line) => line.trim() !== "");
			expect(end).toBeGreaterThan(0);
			expect(short.length).toBeGreaterThan(0);
			expect(short.length).toBeLessThanOrEqual(MAX_SHORT_LINES);
		},
	);

	it("says nothing of sign-in: the package has none, and gives only the place for one", () => {
		expect(digest).not.toMatch(/sign[- ]?in|signed|`auth`|`open`/i);
	});

	it("is imported by the root AGENTS.md of this repository, as a project imports it", () => {
		expect(read(join(repoRoot, "AGENTS.md")).split("\n")).toContain(DIGEST_IMPORT);
	});

	it("is imported by the step of install.md", () => {
		expect(read(join(packageDir, "docs", "install.md"))).toContain(`\`${DIGEST_IMPORT}\``);
	});
});

describe("package.json", () => {
	it("is publishable as a public MIT package of this repository", () => {
		expect(manifest.name).toBe("@verstat/server");
		expect(manifest.license).toBe("MIT");
		expect(manifest.publishConfig?.access).toBe("public");
		// npm trusted publishing rejects a package whose repository URL differs from the repository.
		expect(manifest.repository).toEqual({
			type: "git",
			url: REPOSITORY_URL,
			directory: relative(repoRoot, packageDir).replace(/\/$/, ""),
		});
	});

	it("publishes the digest, the built code, the docs, the readme, the license and the changelog", () => {
		expect(manifest.files).toEqual([
			"AGENTS.md",
			"dist",
			"docs",
			"README.md",
			"LICENSE",
			"CHANGELOG.md",
		]);
	});

	it("is ES modules with four entries and their types, built into dist before it is packed", () => {
		const entry = (path: string) => ({
			types: `./dist/${path}.d.ts`,
			default: `./dist/${path}.js`,
		});
		expect(manifest.type).toBe("module");
		expect(manifest.exports).toEqual({
			".": entry("index"),
			"./columns": entry("db/columns"),
			"./migrator": entry("db/migrator"),
			"./testing": entry("testing/index"),
		});
		expect(manifest.scripts?.prepack).toBe(manifest.scripts?.build);
	});

	it("tells bundlers that its modules have no side effects", () => {
		expect(manifest.sideEffects).toBe(false);
	});

	it("takes Hono, Drizzle, zod and pg from the project, so that it has one copy of each", () => {
		const peers = Object.keys(manifest.peerDependencies ?? {}).sort();
		expect(peers).toEqual(["drizzle-orm", "hono", "pg", "zod"]);
		for (const peer of peers) expect(manifest.devDependencies?.[peer], peer).toBeDefined();
	});

	it("takes both majors of Hono that its tests run on", () => {
		// `vitest.config.ts` runs them on each: a major added to the range has to be added there too.
		expect(manifest.peerDependencies?.hono).toBe("^4.11.2 || ^5.0.0");
		expect(manifest.devDependencies?.hono).toMatch(/^\^4\./);
		expect(manifest.devDependencies?.hono5).toMatch(/^npm:hono@\^5\./);
	});

	it("doesn't ask for pg where the stand of the tests isn't used", () => {
		expect(manifest.peerDependenciesMeta).toEqual({ pg: { optional: true } });
	});

	it("ships the same LICENSE as the repository", () => {
		expect(read(join(packageDir, "LICENSE"))).toBe(read(join(repoRoot, "LICENSE")));
	});
});

// The test of the levels, `tools/package-boundaries`, lets a package take any package below it, and
// the kit and the languages are below this one. The boundary here is narrower: the base of a server
// knows nothing of an interface, of a sign-in or of tenants, and none of them comes with it.
describe("the boundary of the package", () => {
	it("depends on the contract, the values and two libraries, and on nothing else", () => {
		expect(Object.keys(manifest.dependencies ?? {}).sort()).toEqual([
			"@hono/zod-validator",
			"@verstat/contract",
			"@verstat/values",
			"uuid",
		]);
	});

	it("has no other package of the framework, for its tests either", () => {
		const own = Object.keys(manifest.devDependencies ?? {}).filter((name) =>
			name.startsWith("@verstat/"),
		);
		expect(own).toEqual([]);
	});

	it("imports what it declares, and nothing else", () => {
		expect(importedPackages(published)).toEqual([
			"@hono/zod-validator",
			"@verstat/contract",
			"@verstat/values",
			"drizzle-orm",
			"hono",
			"node",
			"pg",
			"uuid",
			"zod",
		]);
	});

	it("takes pg in the stand of the tests alone, since a project may use another driver", () => {
		const elsewhere = published.filter((path) => !isInside(path, "testing"));
		expect(importedPackages(elsewhere)).not.toContain("pg");
		expect(elsewhere.flatMap(specifiersOf)).not.toContain("drizzle-orm/node-postgres");
	});

	it("names no address of a database, which `openSchemaStand` is given", () => {
		for (const path of published) {
			const code = withoutComments(read(path));
			expect(code, path).not.toMatch(/postgres(ql)?:\/\//);
			expect(code, path).not.toContain("process.env");
		}
	});
});

describe("documents", () => {
	it("tells to add the libraries of the project at the majors the package takes", () => {
		// Without a major, a package manager installs the newest one, which the package may not take.
		// Below 1.0 a minor stands for a major.
		const { peerDependencies = {} } = manifest;
		const commands = read(join(packageDir, "docs", "install.md")).matchAll(/`pnpm add ([^`]+)`/g);
		const added = [...commands].flatMap(([, words = ""]) => words.split(" "));
		const expected = Object.entries(peerDependencies).map(
			([name, range]) => `${name}@${/0\.\d+|\d+/.exec(range)?.[0]}`,
		);
		const libraries = added.filter(
			(word) =>
				!word.startsWith("-") && !word.startsWith("@verstat/") && !word.startsWith("@types/"),
		);
		expect(libraries.sort()).toEqual(expected.sort());
	});

	it("has documents, among them install.md", () => {
		expect(documents).toContain(join("docs", "install.md"));
	});

	it.each(agentFacing)("%s mentions only package files that exist and are published", (file) => {
		for (const path of projectPaths(read(join(packageDir, file)))) {
			const inPackage = path.slice(PROJECT_PREFIX.length);
			expect(existsSync(join(packageDir, inPackage)), path).toBe(true);
			expect(manifest.files, path).toContain(inPackage.split("/")[0]);
		}
	});

	it.each(agentFacing)(
		"%s has no relative links: they break when read through node_modules",
		(file) => {
			const relativeLinks = withoutCode(read(join(packageDir, file))).match(
				/\]\((?!https?:\/\/)[^)]*\)/g,
			);
			expect(relativeLinks).toBeNull();
		},
	);
});

describe("this repository", () => {
	it("installs the package from the workspace", () => {
		const rootManifest = readManifest(join(repoRoot, "package.json"));
		expect(rootManifest.devDependencies?.["@verstat/server"]).toBe("workspace:*");
	});
});
