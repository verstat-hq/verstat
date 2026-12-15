import type { Bump, Changeset } from "./changesets.ts";

/**
 * The upgrade note of one version of a package, `docs/upgrades/<version>.md` in the package: a
 * document of the package, with a header, on its map. It holds a section for each changeset that
 * named the package — the changeset's first line as the heading, its note as the text — or says
 * that nothing changed, when the version rose only because all packages share one.
 */

const ORDER: Record<Bump, number> = { major: 0, minor: 1, patch: 2 };

export function upgradeNote(
	name: string,
	version: string,
	changesets: readonly Changeset[],
): string {
	const bumpOf = (changeset: Changeset) =>
		ORDER[changeset.releases.find((release) => release.name === name)?.bump ?? "patch"];
	const changes = [...changesets].sort(
		(a, b) => bumpOf(a) - bumpOf(b) || (a.file < b.file ? -1 : a.file > b.file ? 1 : 0),
	);
	const description =
		changes.length === 0
			? `How a project moves to ${name} ${version} — nothing changed in this package in this version. Read when you update Verstat to ${version} or past it.`
			: `How a project moves to ${name} ${version} — what changes, where to find it, what to do and how to check it. Read when you update Verstat to ${version} or past it.`;
	const parts = [
		"---",
		"type: guide",
		`description: ${description}`,
		"---",
		"",
		`# ${name} ${version}`,
		"",
	];
	if (changes.length === 0) {
		parts.push(
			"Nothing changed in this package in this version: its version rose with the other `@verstat` packages, which share one version. Nothing to do.",
			"",
		);
		return parts.join("\n");
	}
	parts.push(
		"A section for each change of this version. Find every place in the project that a change names, do its steps, and check each place, as the update procedure says: `node_modules/@verstat/method/docs/update.md`.",
		"",
	);
	for (const change of changes) parts.push(`## ${change.summary}`, "", change.note, "");
	return parts.join("\n");
}
