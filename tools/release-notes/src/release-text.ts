import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Package } from "./version.ts";

/**
 * The text of the GitHub release of a version: what the changelogs say of it, package by package.
 * All packages share one version, so a line that a package takes the new version of another one says
 * nothing here, and a package with nothing else is only named, with the other unchanged ones, in the
 * last line.
 */
export function releaseText(root: string, packages: readonly Package[], version: string): string {
	const parts: string[] = [];
	const unchanged: string[] = [];
	for (const pkg of packages) {
		const file = `${pkg.dir}/CHANGELOG.md`;
		const entry = entryOf(readFileSync(join(root, file), "utf8"), version);
		if (entry === undefined) throw new Error(`${file} has no entry of ${version}`);
		const changes = changesOf(entry);
		if (changes === "") unchanged.push(`\`${pkg.name}\``);
		else parts.push(`## ${pkg.name}`, changes);
	}
	if (unchanged.length > 0) parts.push(`No changes in ${unchanged.join(", ")}.`);
	return `${parts.join("\n\n")}\n`;
}

/** What a changelog holds under `## <version>`, up to the next version. */
function entryOf(changelog: string, version: string): string[] | undefined {
	const lines = changelog.split("\n");
	const start = lines.indexOf(`## ${version}`);
	if (start === -1) return undefined;
	const rest = lines.slice(start + 1);
	const end = rest.findIndex((line) => line.startsWith("## "));
	return end === -1 ? rest : rest.slice(0, end);
}

// As src/changelog.ts writes them: a line for a commit, then a line for each package it raised.
const OF_DEPENDENCIES = /^(- Updated dependencies|\s+- @verstat\/\S+@\S+$)/;

/** The changes of an entry under their headings, such as "Patch Changes", or nothing. */
function changesOf(entry: readonly string[]): string {
	const lines = entry.filter((line) => !OF_DEPENDENCIES.test(line));
	// What changesets writes for a package that no changeset names has no list: "No changes in this
	// release."
	if (!lines.some((line) => line.startsWith("- "))) return "";
	const sections = lines.join("\n").split(/^(?=### )/m);
	return sections
		.filter((section) => /^- /m.test(section))
		.map((section) => section.trim())
		.join("\n\n");
}
