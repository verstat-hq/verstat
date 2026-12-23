import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// A project's agent reads the package through `node_modules`, so every path its documents mention
// is written from the project root, with this prefix.
const PROJECT_PREFIX = "node_modules/@verstat/i18n/";
const REPOSITORY_URL = "git+https://github.com/verstat-hq/verstat.git";
// One instance of i18next and one React context of react-i18next per application: two copies
// would split them, and the components of the packages would not see the product's dictionaries.
const SINGLETONS = ["i18next", "react", "react-i18next"];

const packageDir = fileURLToPath(new URL("..", import.meta.url));
const repoRoot = join(packageDir, "..", "..");

interface Manifest {
	name: string;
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

function markdownFiles(dir: string): string[] {
	return readdirSync(dir, { recursive: true, encoding: "utf8" })
		.filter((name) => name.endsWith(".md"))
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

const manifest = readManifest(join(packageDir, "package.json"));
const documents = markdownFiles(join(packageDir, "docs")).map((path) => relative(packageDir, path));
// What the agent of a project reads: the digest at the start of every session, the documents when
// it needs them.
const agentFacing = ["AGENTS.md", ...documents];

/** A rule of the digest: its heading, and its lines up to the next heading. */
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
const DIGEST_IMPORT = "@node_modules/@verstat/i18n/AGENTS.md";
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
		expect(manifest.name).toBe("@verstat/i18n");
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

	it("is an ES module with one entry and its types, built into dist before it is packed", () => {
		expect(manifest.type).toBe("module");
		expect(manifest.exports).toEqual({
			".": { types: "./dist/index.d.ts", default: "./dist/index.js" },
		});
		expect(manifest.scripts?.prepack).toBe(manifest.scripts?.build);
	});

	it("tells bundlers that its modules have no side effects", () => {
		expect(manifest.sideEffects).toBe(false);
	});

	it.each(SINGLETONS)(
		"takes %s from the project, so that the project has one copy of it",
		(name) => {
			expect(manifest.peerDependencies?.[name]).toBeDefined();
			expect(manifest.dependencies?.[name]).toBeUndefined();
			expect(manifest.devDependencies?.[name]).toBeDefined();
		},
	);

	it("brings the language detector itself: only setupI18n uses it", () => {
		expect(manifest.dependencies?.["i18next-browser-languagedetector"]).toBeDefined();
		expect(manifest.peerDependencies?.["i18next-browser-languagedetector"]).toBeUndefined();
	});

	it("ships the same LICENSE as the repository", () => {
		expect(read(join(packageDir, "LICENSE"))).toBe(read(join(repoRoot, "LICENSE")));
	});
});

describe("documents", () => {
	it("tells to add the libraries of the project at the majors the package takes", () => {
		// Without a major, a package manager installs the newest one. i18next 27 came out while the
		// package took 26: npm and pnpm only warn, and pnpm installs a second copy of the library.
		const { peerDependencies = {} } = readManifest(join(packageDir, "package.json"));
		const commands = read(join(packageDir, "docs", "install.md")).matchAll(/`pnpm add ([^`]+)`/g);
		const added = [...commands].flatMap(([, words = ""]) => words.split(" "));
		const expected = Object.entries(peerDependencies).map(
			([name, range]) => [name, `${name}@${/\d+/.exec(range)?.[0]}`] as const,
		);
		const wrong = added.filter((word) =>
			expected.some(([name, right]) => word.replace(/(?<=.)@.*$/, "") === name && word !== right),
		);
		expect(wrong).toEqual([]);
		expect(added.filter((word) => expected.some(([, right]) => word === right))).not.toEqual([]);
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
		expect(rootManifest.devDependencies?.["@verstat/i18n"]).toBe("workspace:*");
	});
});
