import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import {
	descriptionOf,
	type MarkdownFile,
	packageMapPath,
	sectionOf,
	typeOf,
} from "./documents.js";
import { parseMarkdown } from "./markdown.js";
import { isFile, type Project, type VerstatPackage } from "./project.js";

/**
 * The maps of the documents, built from their headers:
 * - the root map, `docs/MAP.md`: the documents outside sections, the maps of the sections, and the
 *   maps of the installed Verstat packages;
 * - the map of each section, `MAP.md` in the section's directory: every document of the section;
 * - the map of a Verstat package whose source is in this repository, `docs/MAP.md` of the package:
 *   its documents by the paths a project sees, `node_modules/@verstat/<name>/...`.
 * An entry is a path from the project root and the description from the document's header.
 */

export const ROOT_MAP = "docs/MAP.md";

const INTRO =
	"Built by `verstat map` from the headers of the documents. Don't edit it by hand: change a header and run `verstat map`.";

export interface MapFile {
	path: string;
	content: string;
}

export interface MapPlan {
	/** Every map the project should have, with its content. */
	maps: MapFile[];
	/** The maps at places where no map belongs any more, such as the map of an emptied section. */
	stale: string[];
}

export function planMaps(project: Project, files: readonly MarkdownFile[]): MapPlan {
	const documents = files.filter((file) => file.kind === "document" && typeOf(file) !== "map");
	const loose: MarkdownFile[] = [];
	const sections = new Map<string, MarkdownFile[]>();
	for (const file of documents) {
		if (file.owner !== undefined) continue;
		const section = sectionOf(file.path);
		if (section === undefined) loose.push(file);
		else sections.set(section, [...(sections.get(section) ?? []), file]);
	}

	const maps: MapFile[] = [];
	const sectionEntries: string[] = [];
	for (const [section, members] of [...sections].sort(([a], [b]) => compare(a, b))) {
		const path = `${section}/MAP.md`;
		maps.push({
			path,
			content: render(
				`Every document of ${section}/, with what it is about and when to read it. Read it to find a document of this section.`,
				`Map of ${section}/`,
				[[undefined, entries(members.map((file) => [file.path, descriptionOf(file)]))]],
			),
		});
		const readme = members.find((file) => file.path === `${section}/README.md`);
		const description = (readme && descriptionOf(readme)) ?? count(members.length);
		sectionEntries.push(entry(path, description));
	}

	const packageEntries: string[] = [];
	for (const pkg of project.packages) {
		const path = `${pkg.dir}/docs/MAP.md`;
		if (pkg.source !== undefined) {
			const members = documents.filter((file) => file.owner === pkg);
			if (members.length === 0) continue;
			const description = packageDescription(pkg);
			maps.push({
				path: packageMapPath(pkg.source),
				content: render(description, `Map of ${pkg.name}`, [
					[
						undefined,
						entries(
							members.map((file) => [
								`${pkg.dir}/${file.path.slice((pkg.source ?? "").length + 1)}`,
								descriptionOf(file),
							]),
						),
					],
				]),
			});
			packageEntries.push(entry(path, description));
		} else if (isFile(join(project.root, path))) {
			const map = parseMarkdown(readFileSync(join(project.root, path), "utf8"));
			packageEntries.push(entry(path, descriptionOf(map)));
		}
	}

	maps.push({
		path: ROOT_MAP,
		content: render(
			"The root map of the repository — the documents outside sections, the maps of the sections, and the maps of the installed Verstat packages. Read it to find a document.",
			"Map",
			[
				["Documents", entries(loose.map((file) => [file.path, descriptionOf(file)]))],
				["Sections", sectionEntries],
				["Verstat packages", packageEntries],
			],
		),
	});

	const planned = new Set(maps.map((map) => map.path));
	const stale = files
		.filter((file) => file.kind === "map" && !planned.has(file.path))
		.map((file) => file.path);
	return { maps: maps.sort((a, b) => compare(a.path, b.path)), stale };
}

export interface MapChanges {
	written: string[];
	removed: string[];
	unchanged: string[];
	/** Files at the place of a map that are not maps built by `verstat map`: left as they are. */
	kept: string[];
}

/** Writes the maps that differ, and removes the maps that belong nowhere any more. */
export function writeMaps(project: Project, plan: MapPlan): MapChanges {
	const changes: MapChanges = { written: [], removed: [], unchanged: [], kept: [] };
	for (const map of plan.maps) {
		const full = join(project.root, map.path);
		const current = existsSync(full)
			? readFileSync(full, "utf8").replace(/\r\n?/g, "\n")
			: undefined;
		if (current === map.content) {
			changes.unchanged.push(map.path);
			continue;
		}
		mkdirSync(dirname(full), { recursive: true });
		writeFileSync(full, map.content);
		changes.written.push(map.path);
	}
	for (const path of plan.stale) {
		const full = join(project.root, path);
		if (typeOf(parseMarkdown(readFileSync(full, "utf8"))) === "map") {
			rmSync(full);
			changes.removed.push(path);
		} else {
			changes.kept.push(path);
		}
	}
	return changes;
}

function packageDescription(pkg: VerstatPackage): string {
	return `Every document of ${pkg.name}, with what it is about and when to read it. Read it to find the document you need.`;
}

function entries(list: Array<[string, string | undefined]>): string[] {
	return list
		.sort(([a], [b]) => compare(a, b))
		.map(([path, description]) => entry(path, description));
}

function entry(path: string, description: string | undefined): string {
	return description === undefined ? `- \`${path}\`` : `- \`${path}\` — ${description}`;
}

function count(documents: number): string {
	return documents === 1 ? "1 document" : `${documents} documents`;
}

function render(
	description: string,
	title: string,
	blocks: Array<[string | undefined, string[]]>,
): string {
	const parts = [
		`---\ntype: map\ndescription: ${yamlText(description)}\n---\n`,
		`# ${title}\n`,
		`${INTRO}\n`,
	];
	for (const [heading, lines] of blocks) {
		if (lines.length === 0) continue;
		const list = `${lines.join("\n")}\n`;
		parts.push(heading === undefined ? list : `## ${heading}\n\n${list}`);
	}
	return parts.join("\n");
}

/** A value for a YAML header: plain when it reads back the same, quoted otherwise. */
function yamlText(text: string): string {
	return /^[\s!&*?|>'"%@`#,[\]{}-]|: |\s#|\s$/.test(text) ? JSON.stringify(text) : text;
}

function compare(a: string, b: string): number {
	if (a === b) return 0;
	return a < b ? -1 : 1;
}
