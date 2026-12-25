import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// A project's agent reads the package through `node_modules`, so every path its documents mention
// is written from the project root, with this prefix.
const PROJECT_PREFIX = "node_modules/@verstat/ui/";
const REPOSITORY_URL = "git+https://github.com/verstat-hq/verstat.git";

// The libraries that must be one copy in a project: the kit shares React, the instance of i18next
// and the context of react-i18next with the application, Tailwind builds the product's styles, and
// zod is a peer of `@verstat/values`, which the kit passes on.
const PEERS = ["i18next", "react", "react-dom", "react-i18next", "tailwindcss", "zod"];

const packageDir = fileURLToPath(new URL("..", import.meta.url));
const repoRoot = join(packageDir, "..", "..");

interface Manifest {
	name: string;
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
// The rules of the kit's CSS, without its comments, which show the product's own lines.
const globalsCss = read(join(packageDir, "src", "globals.css")).replace(/\/\*[\s\S]*?\*\//g, "");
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
const DIGEST_IMPORT = "@node_modules/@verstat/ui/AGENTS.md";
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

describe("the reference of the tokens in ui.md", () => {
	const ui = read(join(packageDir, "docs", "ui.md"));
	// Every role a product's palette sets, `--md-<role>` in the light theme of the kit's CSS.
	const roles = [...globalsCss.matchAll(/^\s*--md-([a-z0-9-]+):/gm)].map((match) => match[1] ?? "");

	it("reads the roles of the kit's CSS", () => {
		// The brand, 50 of color, 12 of charts, 5 shadows, 5 radii, 3 sizes of a control and the title
		// of a page.
		expect(new Set(roles).size).toBe(77);
	});

	it.each([...new Set(roles)])("names the role %s", (role) => {
		const named = role.startsWith("radius-")
			? `rounded-${role.slice("radius-".length)}`
			: role.startsWith("shadow-") || role.startsWith("text-")
				? role
				: role === "brand" || role.startsWith("control")
					? `--md-${role}`
					: `\`${role}\``;
		expect(ui).toContain(named);
	});
});

describe("package.json", () => {
	it("asks for a Tailwind that has every class of the kit", () => {
		// The variant `pointer-coarse:` of `RangeSlider` and the color of a `drop-shadow-*` of
		// `ColorPicker` came in Tailwind 4.1. An older one builds without an error, and leaves those
		// styles out without a word.
		expect(manifest.peerDependencies?.tailwindcss).toBe("^4.1.0");
	});

	it("is publishable as a public MIT package of this repository", () => {
		expect(manifest.name).toBe("@verstat/ui");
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

	it("has three entries: the root, the icons and the styles, each with its types", () => {
		expect(manifest.type).toBe("module");
		expect(manifest.exports).toEqual({
			".": { types: "./dist/index.d.ts", default: "./dist/index.js" },
			"./icons": { types: "./dist/icons/index.d.ts", default: "./dist/icons/index.js" },
			"./globals.css": {
				types: "./dist/globals.css.d.ts",
				style: "./dist/globals.css",
				default: "./dist/globals.css",
			},
		});
	});

	it("builds into dist, the CSS with its declaration too, before it is packed", () => {
		expect(manifest.scripts?.prepack).toBe(manifest.scripts?.build);
		expect(manifest.scripts?.build).toContain("tsc -p tsconfig.build.json");
		expect(manifest.scripts?.build).toContain("scripts/copy-css.ts");
		expect(existsSync(join(packageDir, "src", "globals.css.d.ts"))).toBe(true);
	});

	it("tells bundlers that only its CSS has side effects", () => {
		expect(manifest.sideEffects).toEqual(["**/*.css"]);
	});

	it("takes the libraries that must be one copy from the project", () => {
		for (const peer of PEERS) {
			expect(manifest.peerDependencies?.[peer], peer).toBeDefined();
			expect(manifest.dependencies?.[peer], peer).toBeUndefined();
		}
	});

	it("depends on the other packages of Verstat at the version of the workspace", () => {
		expect(manifest.dependencies?.["@verstat/i18n"]).toBe("workspace:*");
		expect(manifest.dependencies?.["@verstat/values"]).toBe("workspace:*");
	});

	it("doesn't declare @date-fns/tz, which the kit doesn't import", () => {
		expect(manifest.dependencies?.["@date-fns/tz"]).toBeUndefined();
	});

	it("ships the same LICENSE as the repository", () => {
		expect(read(join(packageDir, "LICENSE"))).toBe(read(join(repoRoot, "LICENSE")));
	});
});

describe("the root of the kit", () => {
	it("doesn't re-export the icons: they come from @verstat/ui/icons", () => {
		expect(read(join(packageDir, "src", "index.ts"))).not.toMatch(/from "\.\/icons/);
	});
});

describe("globals.css", () => {
	it("doesn't import Tailwind: the product's CSS does, before the kit's", () => {
		expect(globalsCss).not.toMatch(/@import\s+["']tailwindcss["']/);
	});

	it("gives Tailwind the classes of everything next to it", () => {
		expect(globalsCss.match(/^@source .*$/gm)).toEqual(['@source ".";']);
	});

	it("turns the variant dark: on by the class of the theme, not by the setting of the system", () => {
		expect(globalsCss).toContain("@custom-variant dark (&:where(.dark, .dark *));");
	});

	it("keeps the color of borders in the base layer, under the utilities border-*", () => {
		expect(globalsCss).toMatch(
			/@layer base\s*\{\s*\*,\s*\*::before,\s*\*::after\s*\{\s*border-color: var\(--md-outline-variant\);/,
		);
		const outsideLayers = globalsCss.replace(/@layer base\s*\{[\s\S]*?\n\}/g, "");
		expect(outsideLayers).not.toContain("border-color: var(--md-outline-variant)");
	});

	it("brings the animations that its classes name, from a dependency of its own", () => {
		expect(globalsCss).toContain('@import "tw-animate-css";');
		expect(manifest.dependencies?.["tw-animate-css"]).toBeDefined();
	});

	it("brings the styles of uPlot and the font", () => {
		expect(globalsCss).toContain('@import "uplot/dist/uPlot.min.css";');
		expect(globalsCss).toContain('@import "@fontsource-variable/onest";');
		expect(manifest.dependencies?.["@fontsource-variable/onest"]).toBeDefined();
	});

	it("registers every derived role as a color, so that a script reads a color, not a formula", () => {
		// A chart on a canvas takes the value of a role from the computed style, and an unregistered
		// one comes as it is written: `oklch(from var(--md-primary) ...)`, which a canvas refuses.
		const rolesCss = read(join(packageDir, "src", "roles.css"));
		const registered = [...rolesCss.matchAll(/@property --md-([a-z0-9-]+)/g)].map(
			([, name]) => name,
		);
		const derived = [...globalsCss.matchAll(/^\s*--md-([a-z0-9-]+):\s*(?:oklch|color)\(/gm)].map(
			([, name]) => name,
		);
		expect(globalsCss).toContain('@import "./roles.css";');
		expect(derived.filter((name) => !registered.includes(name))).toEqual([]);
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
		expect(rootManifest.devDependencies?.["@verstat/ui"]).toBe("workspace:*");
	});
});
