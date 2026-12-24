import { readFileSync } from "node:fs";
import { join, posix } from "node:path";
import { type Markdown, parseMarkdown } from "./markdown.js";
import type { Project, VerstatPackage } from "./project.js";

/**
 * What a Markdown file of the project is:
 * - `document` — a document of the project: it has a header and is on a map;
 * - `map` — a map that `verstat map` builds, at the place of a map;
 * - `instruction` — an instruction file of the agent, `AGENTS.md` or `CLAUDE.md`;
 * - `skill` — a file of a skill, a directory with a `SKILL.md`.
 * Files listed in `map.exclude` are not read at all.
 */
export type Kind = "document" | "map" | "instruction" | "skill";

export interface MarkdownFile extends Markdown {
	/** From the project root. */
	path: string;
	kind: Kind;
	/** The package of Verstat whose source holds the file: only in the repository of Verstat. */
	owner: VerstatPackage | undefined;
}

export const TYPES = [
	"rule",
	"guide",
	"decision",
	"reference",
	"module",
	"layer",
	"component",
	"domain",
	"task",
	"research",
	"registry",
	"map",
];

const INSTRUCTION_FILES = ["AGENTS.md", "CLAUDE.md"];

export function loadMarkdown(project: Project): MarkdownFile[] {
	const skills = project.files
		.filter((file) => posix.basename(file) === "SKILL.md")
		.map((file) => posix.dirname(file))
		.filter((dir) => dir !== ".");
	const sources = project.packages.filter((pkg) => pkg.source !== undefined);
	const files: MarkdownFile[] = [];
	for (const path of project.files) {
		if (!path.endsWith(".md") || isExcluded(project, path)) continue;
		const owner = sources.find((pkg) => inside(path, pkg.source ?? ""));
		const markdown = parseMarkdown(readFileSync(join(project.root, path), "utf8"));
		let kind: Kind = "document";
		if (INSTRUCTION_FILES.includes(posix.basename(path))) kind = "instruction";
		else if (skills.some((dir) => inside(path, dir))) kind = "skill";
		else if (isMapPlace(path, owner)) kind = "map";
		files.push({ ...markdown, path, kind, owner });
	}
	return files;
}

export function isExcluded(project: Project, path: string): boolean {
	return project.config.mapExclude.some((pattern) => pattern.test(path));
}

/** Whether `path` is `dir` or lies under it. */
export function inside(path: string, dir: string): boolean {
	return path === dir || path.startsWith(`${dir}/`);
}

/** The map of a Verstat package, in its source. */
export function packageMapPath(source: string): string {
	return `${source}/docs/MAP.md`;
}

/**
 * The places of maps: the root map `docs/MAP.md`, `MAP.md` in a directory directly under `docs/`,
 * `MAP.md` in a top-level directory, and, in the repository of Verstat, the map of its package.
 */
export function isMapPlace(path: string, owner: VerstatPackage | undefined): boolean {
	if (owner?.source !== undefined) return path === packageMapPath(owner.source);
	const parts = path.split("/");
	if (parts.at(-1) !== "MAP.md") return false;
	return parts.length === 2 || (parts.length === 3 && parts[0] === "docs");
}

/**
 * The section of a document: a directory directly under `docs/`, or a top-level directory other
 * than `docs/`. Files at the root and directly in `docs/` belong to no section.
 */
export function sectionOf(path: string): string | undefined {
	const parts = path.split("/");
	if (parts.length === 1) return undefined;
	if (parts[0] === "docs") return parts.length === 2 ? undefined : `docs/${parts[1]}`;
	return parts[0];
}

export function typeOf(markdown: Markdown): string | undefined {
	const type = markdown.header?.type;
	return typeof type === "string" ? type : undefined;
}

export function descriptionOf(markdown: Markdown): string | undefined {
	const description = markdown.header?.description;
	if (typeof description !== "string") return undefined;
	const text = description.replace(/\s+/g, " ").trim();
	return text === "" ? undefined : text;
}

/** Whether a document of the project or of a package has the type, and is a document at all. */
export function isDocumentOf(file: MarkdownFile, type: string): boolean {
	return file.kind === "document" && typeOf(file) === type;
}
