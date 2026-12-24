import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * The changesets waiting for a release, in `.changeset/`: what each one releases, the line it gives
 * the changelog, and the upgrade note that a project follows to move to the version that releases
 * it. The format is described in docs/releasing.md.
 *
 * A changeset is the file `pnpm changeset` writes: a header that names each package and the size of
 * its change, then the text. The first line of the text goes into the changelog. The rest is the
 * upgrade note, in four parts, each starting a line with its label, in this order.
 */

export const CHANGESET_DIR = ".changeset";

export const PARTS = [
	{ label: "**What changes.**", holds: "what changes for a project" },
	{
		label: "**Where to find it.**",
		holds:
			"which projects it concerns, and how to find each place in a project: an import, a component, a setting",
	},
	{
		label: "**What to do.**",
		holds: "the steps in order, a script for an edit across many files, or Nothing.",
	},
	{
		label: "**How to check.**",
		holds: "what to check at each place, and with what: a test, a screen in the browser",
	},
] as const;

export type Bump = "major" | "minor" | "patch";

export interface Release {
	name: string;
	bump: Bump;
}

export interface Changeset {
	/** The file, from the repository root. */
	file: string;
	releases: Release[];
	/** The first line of the text: the line of the changelog. */
	summary: string;
	/** The text after the first line: the upgrade note. */
	note: string;
}

export interface Problem {
	file: string;
	line: number;
	message: string;
}

const RELEASE = /^\s*(["']?)(@?[^"'\s:]+)\1\s*:\s*([a-z]+)\s*$/;
const BUMPS: readonly string[] = ["major", "minor", "patch"];
// A relative link breaks when the note is read through node_modules: paths go from the project root.
const RELATIVE_LINK = /\]\((?!https?:\/\/)[^)]*\)/;

export function readChangesets(root: string): { changesets: Changeset[]; problems: Problem[] } {
	const dir = join(root, CHANGESET_DIR);
	const names = existsSync(dir)
		? readdirSync(dir)
				.filter((name) => name.endsWith(".md") && name !== "README.md")
				.sort()
		: [];
	const changesets: Changeset[] = [];
	const problems: Problem[] = [];
	for (const name of names) {
		const file = `${CHANGESET_DIR}/${name}`;
		const parsed = parseChangeset(file, readFileSync(join(dir, name), "utf8"));
		problems.push(...parsed.problems);
		if (parsed.changeset !== undefined) changesets.push(parsed.changeset);
	}
	return { changesets, problems };
}

/** The packages a changeset releases, by its header alone: its note may not be ready yet. */
export function namedPackages(text: string): string[] {
	const header = parseHeader(linesOf(text), () => {});
	return header === undefined ? [] : header.releases.map((release) => release.name);
}

function linesOf(text: string): string[] {
	return text.replace(/\r\n?/g, "\n").split("\n");
}

/** The releases of a header and the line that closes it, or `undefined` when it is wrong. */
function parseHeader(
	lines: readonly string[],
	fail: (index: number, message: string) => void,
): { releases: Release[]; end: number } | undefined {
	if (lines[0]?.trim() !== "---") {
		fail(0, "a changeset starts with a header between two `---` lines: run `pnpm changeset`");
		return undefined;
	}
	const end = lines.findIndex((line, index) => index > 0 && line.trim() === "---");
	if (end === -1) {
		fail(0, "the header has no closing `---` line");
		return undefined;
	}
	const releases: Release[] = [];
	let wrong = false;
	for (let index = 1; index < end; index++) {
		const line = lines[index] ?? "";
		if (line.trim() === "") continue;
		const [, , name, bump] = RELEASE.exec(line) ?? [];
		if (name === undefined || bump === undefined) {
			wrong = true;
			fail(
				index,
				'a line of the header names a package and the size of its change: "@verstat/method": patch',
			);
		} else if (bump !== "none" && !BUMPS.includes(bump)) {
			wrong = true;
			fail(index, `\`${bump}\` is not the size of a change: patch, minor or major`);
		} else if (bump !== "none") {
			releases.push({ name, bump: bump as Bump });
		}
	}
	return wrong ? undefined : { releases, end };
}

export function parseChangeset(
	file: string,
	text: string,
): { changeset: Changeset | undefined; problems: Problem[] } {
	const lines = linesOf(text);
	const problems: Problem[] = [];
	const fail = (index: number, message: string) => {
		problems.push({ file, line: index + 1, message });
	};
	const none = () => ({ changeset: undefined, problems });

	const header = parseHeader(lines, fail);
	if (header === undefined) return none();
	const { releases, end } = header;

	const first = lines.findIndex((line, index) => index > end && line.trim() !== "");
	// An empty changeset releases nothing, so it has no note to give.
	if (releases.length === 0) {
		return { changeset: { file, releases, summary: "", note: "" }, problems };
	}
	if (first === -1) {
		fail(
			end,
			"the changeset has no text: its first line goes into the changelog, and the upgrade note follows it",
		);
		return none();
	}
	const summary = (lines[first] ?? "").trim();
	if (summary.startsWith("**") || summary.startsWith("#")) {
		fail(
			first,
			"the first line of the text goes into the changelog: say in one line what changes, and write the upgrade note under it",
		);
		return none();
	}

	const found: Array<{ part: (typeof PARTS)[number]; index: number }> = [];
	for (let index = first + 1; index < lines.length; index++) {
		const line = (lines[index] ?? "").trimStart();
		const part = PARTS.find((candidate) => line.startsWith(candidate.label));
		if (part !== undefined) found.push({ part, index });
	}
	for (const part of PARTS) {
		const places = found.filter((place) => place.part === part);
		if (places.length === 0) {
			fail(first, `the upgrade note has no ${part.label}: ${part.holds}`);
		} else if (places.length > 1) {
			fail(places[1]?.index ?? first, `${part.label} is given twice`);
		}
	}
	const outOfOrder = found.find(
		(place, position) =>
			position > 0 &&
			PARTS.indexOf(place.part) < PARTS.indexOf(found[position - 1]?.part ?? place.part),
	);
	if (outOfOrder !== undefined) {
		fail(
			outOfOrder.index,
			`the parts of the note go in this order: ${PARTS.map((part) => part.label).join(", ")}`,
		);
	}
	const start = found[0]?.index ?? lines.length;
	const between = lines.slice(first + 1, start).findIndex((line) => line.trim() !== "");
	if (between !== -1) {
		fail(
			first + 1 + between,
			`only the first line goes into the changelog: the note starts right under it, with ${PARTS[0].label}`,
		);
	}
	for (const [position, place] of found.entries()) {
		const stop = found[position + 1]?.index ?? lines.length;
		const content = [
			(lines[place.index] ?? "").trimStart().slice(place.part.label.length),
			...lines.slice(place.index + 1, stop),
		]
			.join("\n")
			.trim();
		if (content === "") {
			fail(
				place.index,
				`${place.part.label} is empty: write it, or "Nothing." where there is nothing to do or to check`,
			);
		}
	}
	for (let index = first + 1; index < lines.length; index++) {
		if (RELATIVE_LINK.test(lines[index] ?? "")) {
			fail(
				index,
				"a relative link breaks when the note is read through node_modules: write the path from the project root, such as `node_modules/@verstat/method/docs/update.md`",
			);
		}
	}

	if (problems.length > 0) return none();
	const note = lines
		.slice(first + 1)
		.join("\n")
		.trim();
	return { changeset: { file, releases, summary, note }, problems };
}
