import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// A project's agent reads the package through `node_modules`, so every path its documents mention
// is written from the project root, with this prefix.
const PROJECT_PREFIX = "node_modules/@verstat/api-client/";
const REPOSITORY_URL = "git+https://github.com/verstat-hq/verstat.git";

const packageDir = fileURLToPath(new URL("..", import.meta.url));
const repoRoot = join(packageDir, "..", "..");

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

/** The packages that the published code imports; its own files are left out. */
function importedPackages(): string[] {
	// With the separator: without it a directory such as `src/testing` would be left out too.
	const testHelpers = join(packageDir, "src", "test") + sep;
	const published = filesOf(join(packageDir, "src"), /\.tsx?$/).filter(
		(path) => !/\.test\.tsx?$/.test(path) && !path.startsWith(testHelpers),
	);
	const specifiers = published.flatMap((path) =>
		[
			...withoutComments(read(path)).matchAll(/(?:\bfrom|^import|\bimport\()\s*["']([^"']+)["']/gm),
		].map((match) => match[1] ?? ""),
	);
	return [...new Set(specifiers.filter((specifier) => !specifier.startsWith(".")))].sort();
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
const DIGEST_IMPORT = "@node_modules/@verstat/api-client/AGENTS.md";
const rules = sections(read(join(packageDir, "AGENTS.md")));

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

	it("is imported by the root AGENTS.md of this repository, as a project imports it", () => {
		expect(read(join(repoRoot, "AGENTS.md")).split("\n")).toContain(DIGEST_IMPORT);
	});

	it("is imported by the step of install.md", () => {
		expect(read(join(packageDir, "docs", "install.md"))).toContain(`\`${DIGEST_IMPORT}\``);
	});
});

describe("package.json", () => {
	it("is publishable as a public MIT package of this repository", () => {
		expect(manifest.name).toBe("@verstat/api-client");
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

	it("is ES modules with one entry and its types, built into dist before it is packed", () => {
		expect(manifest.type).toBe("module");
		expect(manifest.exports).toEqual({
			".": { types: "./dist/index.d.ts", default: "./dist/index.js" },
		});
		expect(manifest.scripts?.prepack).toBe(manifest.scripts?.build);
	});

	it("tells bundlers that its modules have no side effects", () => {
		expect(manifest.sideEffects).toBe(false);
	});

	it("takes React and zod from the project, so that the project has one copy of each", () => {
		expect(Object.keys(manifest.peerDependencies ?? {}).sort()).toEqual(["react", "zod"]);
		expect(manifest.devDependencies?.react).toBeDefined();
		expect(manifest.devDependencies?.zod).toBeDefined();
	});

	it("ships the same LICENSE as the repository", () => {
		expect(read(join(packageDir, "LICENSE"))).toBe(read(join(repoRoot, "LICENSE")));
	});
});

// The test of the levels, `tools/package-boundaries`, lets a package take any package below it, and
// the kit is below this one. The boundary here is narrower: the data know nothing of an interface,
// and no kit, sign-in or tenant comes to a project with them.
describe("the boundary of the package", () => {
	it("depends on the contract, and on nothing else", () => {
		expect(manifest.dependencies).toEqual({ "@verstat/contract": "workspace:*" });
	});

	it("has no other package of the framework but the values, for one test", () => {
		const own = Object.keys(manifest.devDependencies ?? {}).filter((name) =>
			name.startsWith("@verstat/"),
		);
		expect(own).toEqual(["@verstat/values"]);
	});

	it("imports the contract, React and zod in its code, and nothing else", () => {
		expect(importedPackages()).toEqual(["@verstat/contract", "react", "zod"]);
	});
});

describe("documents", () => {
	it("tells to add the libraries of the project at the majors the package takes", () => {
		// Without a major, a package manager installs the newest one, which the package may not take.
		const { peerDependencies = {} } = manifest;
		const commands = read(join(packageDir, "docs", "install.md")).matchAll(/`pnpm add ([^`]+)`/g);
		const added = [...commands].flatMap(([, words = ""]) => words.split(" "));
		const expected = Object.entries(peerDependencies).map(
			([name, range]) => `${name}@${/\d+/.exec(range)?.[0]}`,
		);
		const libraries = added.filter(
			(word) => !word.startsWith("-") && !word.startsWith("@verstat/"),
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
		expect(rootManifest.devDependencies?.["@verstat/api-client"]).toBe("workspace:*");
	});
});
