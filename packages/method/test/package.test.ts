import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// The package is read by agents of other projects through `node_modules`, so every path an
// agent-facing file mentions is written from the project root, with this prefix.
const PROJECT_PREFIX = "node_modules/@verstat/method/";
const REPOSITORY_URL = "git+https://github.com/verstat-hq/verstat.git";
const DIGEST_IMPORT = "@node_modules/@verstat/method/AGENTS.md";
const MAX_SHORT_LINES = 3;

const packageDir = fileURLToPath(new URL("..", import.meta.url));
const repoRoot = join(packageDir, "..", "..");

interface Manifest {
	name: string;
	license?: string;
	files?: string[];
	bin?: Record<string, string>;
	scripts?: Record<string, string>;
	repository?: { type?: string; url?: string; directory?: string };
	publishConfig?: { access?: string };
	devDependencies?: Record<string, string>;
}

interface Section {
	title: string;
	lines: string[];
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

function sections(markdown: string): Section[] {
	const result: Section[] = [];
	for (const line of markdown.split("\n")) {
		if (line.startsWith("## ")) {
			result.push({ title: line.slice(3), lines: [] });
		} else {
			result.at(-1)?.lines.push(line);
		}
	}
	return result;
}

function projectPaths(markdown: string): string[] {
	return [...markdown.matchAll(/`(node_modules\/@verstat\/method\/[^`]+)`/g)].map(
		(match) => match[1] ?? "",
	);
}

// A link inside a code span or a code block is an example, not a link.
function withoutCode(markdown: string): string {
	return markdown.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
}

const manifest = readManifest(join(packageDir, "package.json"));
const digest = read(join(packageDir, "AGENTS.md"));
const agentFacingFiles = [
	join(packageDir, "AGENTS.md"),
	...markdownFiles(join(packageDir, "docs")),
];
const templateFiles = markdownFiles(join(packageDir, "templates"));
const FULL_TEXT = /^Full text: `([^`]+)`$/;
const rules = sections(digest).filter((section) =>
	section.lines.some((line) => FULL_TEXT.test(line)),
);

describe("AGENTS.md, the digest of the method", () => {
	it("has rules", () => {
		expect(rules.length).toBeGreaterThan(0);
	});

	it.each(rules)("gives the rule '$title' in one to three lines", ({ lines }) => {
		const short = lines.slice(
			0,
			lines.findIndex((line) => FULL_TEXT.test(line)),
		);
		const filled = short.filter((line) => line.trim() !== "");
		expect(filled.length).toBeGreaterThan(0);
		expect(filled.length).toBeLessThanOrEqual(MAX_SHORT_LINES);
	});

	it("links every full text in docs/rules, and only those", () => {
		const linked = rules
			.flatMap(({ lines }) => lines.map((line) => FULL_TEXT.exec(line)?.[1]))
			.filter((path) => path !== undefined)
			.sort();
		const existing = markdownFiles(join(packageDir, "docs", "rules"))
			.map((path) => PROJECT_PREFIX + relative(packageDir, path))
			.sort();
		expect(linked).toEqual(existing);
	});
});

describe("agent-facing files", () => {
	it.each([...agentFacingFiles, ...templateFiles].map((path) => relative(packageDir, path)))(
		"%s mentions only package files that exist and are published",
		(file) => {
			for (const path of projectPaths(read(join(packageDir, file)))) {
				const inPackage = path.slice(PROJECT_PREFIX.length);
				expect(existsSync(join(packageDir, inPackage)), path).toBe(true);
				const topLevel = inPackage.split("/")[0];
				expect(manifest.files, path).toContain(topLevel);
			}
		},
	);

	it.each(agentFacingFiles.map((path) => relative(packageDir, path)))(
		"%s has no relative links: they break when read through node_modules",
		(file) => {
			const markdown = withoutCode(read(join(packageDir, file)));
			const relativeLinks = markdown.match(/\]\((?!https?:\/\/)[^)]*\)/g);
			expect(relativeLinks).toBeNull();
		},
	);

	it("the template of a project's AGENTS.md imports the digest", () => {
		const template = read(join(packageDir, "templates", "AGENTS.md")).split("\n");
		expect(template).toContain(DIGEST_IMPORT);
	});
});

describe("package.json", () => {
	it("is publishable as a public MIT package of this repository", () => {
		expect(manifest.name).toBe("@verstat/method");
		expect(manifest.license).toBe("MIT");
		expect(manifest.publishConfig?.access).toBe("public");
		// npm trusted publishing rejects a package whose repository URL differs from the repository.
		expect(manifest.repository).toEqual({
			type: "git",
			url: REPOSITORY_URL,
			directory: relative(repoRoot, packageDir).replace(/\/$/, ""),
		});
	});

	it("publishes the digest, the command, the docs, the templates, the readme, the license and the changelog", () => {
		expect(manifest.files).toEqual([
			"AGENTS.md",
			"bin",
			"dist",
			"docs",
			"templates",
			"README.md",
			"LICENSE",
			"CHANGELOG.md",
		]);
	});

	it("gives the command verstat, built into dist before it is packed", () => {
		expect(manifest.bin).toEqual({ verstat: "bin/verstat.js" });
		expect(read(join(packageDir, "bin", "verstat.js"))).toBe(
			'#!/usr/bin/env node\nimport "../dist/cli.js";\n',
		);
		expect(manifest.scripts?.prepack).toBe(manifest.scripts?.build);
	});

	it("ships the same LICENSE as the repository", () => {
		expect(read(join(packageDir, "LICENSE"))).toBe(read(join(repoRoot, "LICENSE")));
	});
});

describe("this repository as the first consumer of the method", () => {
	it("depends on the method from the workspace", () => {
		const rootManifest = readManifest(join(repoRoot, "package.json"));
		expect(rootManifest.devDependencies?.["@verstat/method"]).toBe("workspace:*");
	});

	it("loads AGENTS.md from CLAUDE.md, and nothing else", () => {
		expect(read(join(repoRoot, "CLAUDE.md"))).toBe("@AGENTS.md\n");
	});

	it("imports the digest in AGENTS.md, the way projects on Verstat do", () => {
		const agents = read(join(repoRoot, "AGENTS.md")).split("\n");
		expect(agents).toContain(DIGEST_IMPORT);
	});
});
