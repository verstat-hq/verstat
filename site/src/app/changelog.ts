/**
 * The changelogs of the packages, as this build has them. A package gets its changelog with its
 * first release, so only the packages that have one are here.
 */
const CHANGELOGS = import.meta.glob<string>("../../../packages/*/CHANGELOG.md", {
	query: "?raw",
	import: "default",
	eager: true,
});

export interface PackageChanges {
	/** The package without its scope, such as `method`. */
	readonly packageName: string;
	/** The lines of the entry of the version, each a change, without the hash of its commit. */
	readonly items: readonly string[];
}

/** The section of a changelog under `## <version>`, up to the next version. */
export function sectionOf(changelog: string, version: string): string | undefined {
	const heading = `## ${version}\n`;
	const at = changelog.startsWith(heading) ? 0 : changelog.indexOf(`\n${heading}`);
	if (at === -1) return undefined;
	const rest = changelog.slice(changelog.indexOf(heading, at) + heading.length);
	const end = rest.indexOf("\n## ");
	return end === -1 ? rest : rest.slice(0, end);
}

/** The changes of a section: its items, without the hash of the commit changesets puts before each. */
export function itemsOf(section: string): string[] {
	return section
		.split("\n")
		.filter((line) => line.startsWith("- "))
		.map((line) => line.slice(2).replace(/^[0-9a-f]{7,40}: /, ""));
}

/** The changes of a version, package by package, in the order of the names of the packages. */
export function changesOf(
	version: string,
	changelogs: Readonly<Record<string, string>> = CHANGELOGS,
): PackageChanges[] {
	return Object.entries(changelogs)
		.map(([path, text]) => ({ packageName: path.split("/").at(-2) ?? "", text }))
		.sort((a, b) => a.packageName.localeCompare(b.packageName))
		.flatMap(({ packageName, text }) => {
			const section = sectionOf(text, version);
			return section === undefined ? [] : [{ packageName, items: itemsOf(section) }];
		});
}
