import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// A project's agent reads the package through `node_modules`, so every path its documents mention
// is written from the project root, with this prefix.
const PROJECT_PREFIX = "node_modules/@verstat/auth/";
const REPOSITORY_URL = "git+https://github.com/verstat-hq/verstat.git";

const packageDir = fileURLToPath(new URL("..", import.meta.url));
const repoRoot = join(packageDir, "..", "..");
const sourceDir = join(packageDir, "src");

interface Manifest {
	name: string;
	private?: boolean;
	type?: string;
	license?: string;
	sideEffects?: boolean | string[];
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

/** The code that is published: the tests and what they stand on, `src/test/`, are left out. */
const published = filesOf(sourceDir, /\.tsx?$/).filter(
	(path) => !/\.test\.tsx?$/.test(path) && !path.startsWith(join(sourceDir, "test") + sep),
);

/** The package of an import: `hono/cookie` is `hono`, and every module of Node is `node`. */
function packageOf(specifier: string): string {
	if (specifier.startsWith("node:")) return "node";
	const parts = specifier.split("/");
	return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : (parts[0] ?? specifier);
}

function importedPackages(paths: string[]): string[] {
	const specifiers = paths.flatMap((path) =>
		[
			...withoutComments(read(path)).matchAll(/(?:\bfrom|^import|\bimport\()\s*["']([^"']+)["']/gm),
		].map((match) => match[1] ?? ""),
	);
	const outside = specifiers.filter((specifier) => !specifier.startsWith("."));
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
const DIGEST_IMPORT = "@node_modules/@verstat/auth/AGENTS.md";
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

	it("names what the package has: the names in its rules are in the full text they lead to", () => {
		for (const { title, lines } of rules) {
			const path = lines.map((line) => FULL_TEXT.exec(line)?.[1]).find(Boolean) ?? "";
			const fullText = read(join(packageDir, path.slice(PROJECT_PREFIX.length)));
			const short = lines.filter((line) => !FULL_TEXT.test(line)).join("\n");
			for (const [, name = ""] of short.matchAll(/`([^`]+)`/g)) {
				expect(fullText, `${title}: ${name}`).toContain(name);
			}
		}
	});

	it("is imported by the root AGENTS.md of this repository, as a project imports it", () => {
		expect(read(join(repoRoot, "AGENTS.md")).split("\n")).toContain(DIGEST_IMPORT);
	});

	it("is imported by the step of install.md", () => {
		expect(read(join(packageDir, "docs", "install.md"))).toContain(`\`${DIGEST_IMPORT}\``);
	});
});

describe("package.json", () => {
	it("is publishable as an MIT package of this repository", () => {
		expect(manifest.name).toBe("@verstat/auth");
		expect(manifest.license).toBe("MIT");
		expect(manifest.publishConfig?.access).toBe("public");
		// npm trusted publishing rejects a package whose repository URL differs from the repository.
		expect(manifest.repository).toEqual({
			type: "git",
			url: REPOSITORY_URL,
			directory: relative(repoRoot, packageDir).replace(/\/$/, ""),
		});
	});

	it("publishes the digest, the code, the docs, the pattern of the migration and the styles", () => {
		expect(manifest.files).toEqual([
			"AGENTS.md",
			"dist",
			"docs",
			"migrations",
			"styles",
			"README.md",
			"LICENSE",
			"CHANGELOG.md",
		]);
	});

	it("is ES modules, an entry for each side, and the styles of the screens", () => {
		const entry = (path: string) => ({
			types: `./dist/${path}.d.ts`,
			default: `./dist/${path}.js`,
		});
		expect(manifest.type).toBe("module");
		expect(manifest.exports).toEqual({
			".": entry("index"),
			"./server": entry("server/index"),
			"./schema": entry("schema/index"),
			"./client": entry("client/index"),
			"./screens": entry("screens/index"),
			"./screens.css": {
				types: "./styles/screens.css.d.ts",
				style: "./styles/screens.css",
				default: "./styles/screens.css",
			},
		});
		expect(manifest.scripts?.prepack).toBe(manifest.scripts?.build);
	});

	it("tells bundlers that only its CSS has side effects", () => {
		expect(manifest.sideEffects).toEqual(["**/*.css"]);
	});

	it("asks for zod alone, and each side for its own: a project has one side, or both", () => {
		// What `src/entries.test.ts` holds for the code, this holds for the installation: a front end
		// without a server of its own isn't told to add Hono, nor a server React.
		const optional = Object.entries(manifest.peerDependenciesMeta ?? {})
			.filter(([, meta]) => meta.optional)
			.map(([name]) => name);
		const required = Object.keys(manifest.peerDependencies ?? {}).filter(
			(name) => !optional.includes(name),
		);
		expect(required).toEqual(["zod"]);
		expect(optional.sort()).toEqual([
			"@verstat/api-client",
			"@verstat/i18n",
			"@verstat/server",
			"@verstat/ui",
			"drizzle-orm",
			"hono",
			"react",
		]);
		for (const peer of [...required, ...optional]) {
			expect(manifest.devDependencies?.[peer], peer).toBeDefined();
		}
	});

	it("takes the libraries of the server at the versions that @verstat/server takes", () => {
		const server = readManifest(join(repoRoot, "packages", "server", "package.json"));
		for (const library of ["hono", "drizzle-orm", "zod"]) {
			expect(manifest.peerDependencies?.[library], library).toBe(
				server.peerDependencies?.[library],
			);
		}
	});

	it("takes both majors of Hono that its tests run on", () => {
		// `vitest.config.ts` runs them on each: a major added to the range has to be added there too.
		expect(manifest.peerDependencies?.hono).toBe("^4.11.2 || ^5.0.0");
		expect(manifest.devDependencies?.hono).toMatch(/^\^4\./);
		expect(manifest.devDependencies?.hono5).toMatch(/^npm:hono@\^5\./);
	});

	it("ships the same LICENSE as the repository", () => {
		expect(read(join(packageDir, "LICENSE"))).toBe(read(join(repoRoot, "LICENSE")));
	});
});

describe("the boundary of the package", () => {
	it("depends on the contract and the values, and on nothing else", () => {
		expect(manifest.dependencies).toEqual({
			"@verstat/contract": "workspace:*",
			"@verstat/values": "workspace:*",
		});
	});

	it("imports what it declares, and nothing else", () => {
		expect(importedPackages(published)).toEqual(
			[
				...Object.keys(manifest.dependencies ?? {}),
				...Object.keys(manifest.peerDependencies ?? {}),
				"node",
			].sort(),
		);
	});

	it("knows nothing of tenants, and names none", () => {
		for (const path of published) {
			expect(withoutComments(read(path)), path).not.toMatch(/tenant/i);
		}
	});
});

describe("the styles of the screens", () => {
	const css = read(join(packageDir, "styles", "screens.css")).replace(/\/\*[\s\S]*?\*\//g, "");

	it("tell Tailwind where the built screens are, and hold no style of their own", () => {
		const sources = [...css.matchAll(/@source "([^"]+)";/g)].map((match) => match[1] ?? "");
		expect(sources.map((source) => resolve(packageDir, "styles", source))).toEqual([
			join(packageDir, "dist", "screens"),
		]);
		expect(css.replace(/@source "[^"]+";/g, "").trim()).toBe("");
	});

	it("reach every file that has a class: only the screens draw", () => {
		const drawing = published.filter((path) => withoutComments(read(path)).includes("className"));
		expect(drawing.length).toBeGreaterThan(0);
		for (const path of drawing) expect(path).toContain(join(sourceDir, "screens") + sep);
	});
});

describe("documents", () => {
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
		expect(rootManifest.devDependencies?.["@verstat/auth"]).toBe("workspace:*");
	});
});
