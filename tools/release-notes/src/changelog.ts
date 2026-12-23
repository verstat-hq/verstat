/**
 * The changelog functions that changesets loads from `.changeset/config.json`. The changelog of a
 * package gets one line for each changeset: its first line, after the short commit that added it.
 * The rest of a changeset is its upgrade note, which the release lays out into the upgrade note of
 * the version instead.
 */

interface ChangesetLike {
	summary: string;
	commit?: string | undefined;
}

interface Dependency {
	name: string;
	newVersion: string;
}

const short = (commit: string | undefined) => (commit ? commit.slice(0, 7) : undefined);

async function getReleaseLine(changeset: ChangesetLike): Promise<string> {
	const first = changeset.summary.split("\n").find((line) => line.trim() !== "") ?? "";
	const commit = short(changeset.commit);
	return `- ${commit ? `${commit}: ` : ""}${first.trim()}`;
}

/**
 * As changesets writes it by default, the packages of the repository a package depends on, but with
 * a line for each commit, not for each changeset: a commit that adds changesets of several packages
 * would repeat the same line. Dependencies that no changeset names rose only with the version all
 * packages share: nothing changed in them, and with nothing here changesets writes for a package
 * without changes of its own that it has none.
 */
async function getDependencyReleaseLine(
	changesets: readonly ChangesetLike[],
	dependencies: readonly Dependency[],
): Promise<string> {
	if (changesets.length === 0) return "";
	const lines = changesets.map((changeset) => {
		const commit = short(changeset.commit);
		return `- Updated dependencies${commit ? ` [${commit}]` : ""}`;
	});
	return [
		...new Set(lines),
		...dependencies.map((dependency) => `  - ${dependency.name}@${dependency.newVersion}`),
	].join("\n");
}

export default { getReleaseLine, getDependencyReleaseLine };
