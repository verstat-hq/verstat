import { useEffect, useState } from "react";
import { BUILD_NAME, SITE_CHANNEL, SITE_VERSION, siteRoot } from "../site";

/**
 * The list of the versions of the site, `versions.json` at its root. The publishing writes it at
 * every release; the build of every version reads it when it starts, so an old build learns of the
 * newer ones without being built again. Its form is kept for good, since old builds read it.
 */
export interface SiteVersions {
	/** The latest release. */
	readonly latest: string;
	/** Every release that has a site, the newest first. */
	readonly releases: readonly string[];
	/** Whether the site has the build of `main`, `next`. */
	readonly next: boolean;
}

/** The list, if what was read is one. */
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

/** The names a switcher of versions offers: `next` first, if there is one, then the releases. */
export function switcherNames(versions: SiteVersions | null, current = BUILD_NAME): string[] {
	const names = versions ? [...(versions.next ? ["next"] : []), ...versions.releases] : [];
	return names.includes(current) ? names : [current, ...names];
}

/** The newer release a build of an older one points to, or `null` when it is the latest. */
export function newerRelease(
	versions: SiteVersions | null,
	channel = SITE_CHANNEL,
	version = SITE_VERSION,
): string | null {
	if (channel !== "release" || !versions) return null;
	return compareVersions(versions.latest, version) > 0 ? versions.latest : null;
}

let reading: Promise<SiteVersions | null> | undefined;

/** Reads the list once per page load; the site in development has none. */
function readVersions(): Promise<SiteVersions | null> {
	if (import.meta.env.DEV) return Promise.resolve(null);
	reading ??= fetch(`${siteRoot()}versions.json`)
		.then((response) => (response.ok ? response.json() : null))
		.then(parseVersions)
		.catch(() => null);
	return reading;
}

/** The list of the versions of the site, `null` until it is read or where there is none. */
export function useVersions(): SiteVersions | null {
	const [versions, setVersions] = useState<SiteVersions | null>(null);

	useEffect(() => {
		let alive = true;
		void readVersions().then((read) => {
			if (alive) setVersions(read);
		});
		return () => {
			alive = false;
		};
	}, []);

	return versions;
}

/**
 * The address of the same page in another build, if that build has it, or of its first page. The
 * build of every version lists its pages in `routes.json`.
 */
export async function addressIn(build: string, path: string): Promise<string> {
	const start = `${siteRoot()}${build}/`;
	const page = pageOf(path);
	try {
		const response = await fetch(`${start}routes.json`);
		const routes: unknown = response.ok ? await response.json() : null;
		return Array.isArray(routes) && routes.includes(page) ? `${siteRoot()}${build}${page}` : start;
	} catch {
		return start;
	}
}

/**
 * The address of a page as `routes.json` lists it. A static host answers the address of a directory
 * with a redirect that adds a slash, `/kit/dates/date-picker/`; the list has none.
 */
export function pageOf(path: string): string {
	return path.replace(/\/+$/, "") || "/";
}
