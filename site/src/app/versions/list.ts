/**
 * The list of the versions of the site, `versions.json` at its root. The publishing writes it, from
 * `site/scripts/`; the build of every version reads it when it starts, so an old build learns of
 * the newer ones without being built again. Its form is kept for good, since old builds read it.
 *
 * Nothing is imported here: Node runs this file as it is, for the publishing.
 */
export interface SiteVersions {
	/** The latest release. */
	readonly latest: string;
	/** Every release that has a site, the newest first. */
	readonly releases: readonly string[];
	/** Whether the site has the build of `main`, `next`. */
	readonly next: boolean;
}

/**
 * The list, if what was read is one. Before the first release with a site `latest` is `null`: there
 * is nothing to choose from, and a build takes it for no list.
 */
export function parseVersions(data: unknown): SiteVersions | null {
	if (data === null || typeof data !== "object") return null;
	const { latest, releases, next } = data as Record<string, unknown>;
	if (typeof latest !== "string" || !Array.isArray(releases)) return null;
	if (!releases.every((release) => typeof release === "string")) return null;
	return { latest, releases, next: next === true };
}

/** Compares two versions `x.y.z`: negative when the first is older. */
export function compareVersions(a: string, b: string): number {
	const pa = a.split(".").map(Number);
	const pb = b.split(".").map(Number);
	for (let i = 0; i < 3; i++) {
		const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
		if (diff !== 0) return diff;
	}
	return 0;
}
