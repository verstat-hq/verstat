/**
 * The upgrade notes of the packages that this build has, by their paths. Only the paths are read,
 * to link the note of a version where the repository has one; the glob is lazy, so the page
 * doesn't carry their text.
 */
const UPGRADE_NOTES: readonly string[] = Object.keys(
	import.meta.glob("../../../../../packages/*/docs/upgrades/*.md", {
		query: "?raw",
		import: "default",
	}),
);

/** The upgrade note of a package for a version, from the repository root, if the build has it. */
export function upgradeNoteOf(
	packageName: string,
	version: string,
	notes: readonly string[] = UPGRADE_NOTES,
): string | undefined {
	const path = `packages/${packageName}/docs/upgrades/${version}.md`;
	return notes.some((note) => note.endsWith(`/${path}`)) ? path : undefined;
}
