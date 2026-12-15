import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { readChangesets } from "./changesets.ts";
import { upgradeNote } from "./notes.ts";

/**
 * Versioning the packages for a release, which the release workflow runs to open the release pull
 * request: `changeset version` raises the versions, writes the changelogs and deletes the
 * changesets; then every published package whose version rose gets the upgrade note of its new
 * version, from the changesets that named it, or a note that nothing changed; then the maps are
 * built again, as the notes are documents of the packages.
 */

export interface Package {
	name: string;
	/** From the repository root, such as `packages/method`. */
	dir: string;
	version: string;
}

/** Runs a command at the repository root, and throws when it fails. */
export type Run = (command: string, args: readonly string[]) => void;

/** The published packages of the repository: those in `packages/` that are not private. */
export function publishedPackages(root: string): Package[] {
	const dir = join(root, "packages");
	if (!existsSync(dir)) return [];
	const packages: Package[] = [];
	for (const name of readdirSync(dir).sort()) {
		const manifest = readManifest(join(dir, name, "package.json"));
		if (manifest === undefined || manifest.private === true) continue;
		if (typeof manifest.name !== "string" || typeof manifest.version !== "string") continue;
		packages.push({ name: manifest.name, dir: `packages/${name}`, version: manifest.version });
	}
	return packages;
}

/** Versions the packages, and returns the upgrade notes it wrote, from the repository root. */
export function versionPackages(root: string, run: Run): string[] {
	const { changesets, problems } = readChangesets(root);
	if (problems.length > 0) {
		throw new Error(
			`the changesets are not ready for a release:\n${problems.map((problem) => `${problem.file}:${problem.line} — ${problem.message}`).join("\n")}`,
		);
	}
	const before = new Map(publishedPackages(root).map((pkg) => [pkg.name, pkg.version]));
	run("pnpm", ["exec", "changeset", "version"]);

	const written: string[] = [];
	for (const pkg of publishedPackages(root)) {
		if (before.get(pkg.name) === pkg.version) continue;
		const path = `${pkg.dir}/docs/upgrades/${pkg.version}.md`;
		const full = join(root, path);
		if (existsSync(full)) {
			throw new Error(
				`${path} exists already: the upgrade note of a version is written once, at its release`,
			);
		}
		const named = changesets.filter((changeset) =>
			changeset.releases.some((release) => release.name === pkg.name),
		);
		mkdirSync(dirname(full), { recursive: true });
		writeFileSync(full, upgradeNote(pkg.name, pkg.version, named));
		written.push(path);
	}

	// The command verstat runs from dist/, which is not committed.
	run("pnpm", ["--filter", "@verstat/method", "build"]);
	run("pnpm", ["exec", "verstat", "map"]);
	// New files, so that the commit of the release pull request takes them in.
	if (written.length > 0) run("git", ["add", "--", ...written]);
	return written;
}

function readManifest(path: string): Record<string, unknown> | undefined {
	try {
		const value: unknown = JSON.parse(readFileSync(path, "utf8"));
		return typeof value === "object" && value !== null && !Array.isArray(value)
			? (value as Record<string, unknown>)
			: undefined;
	} catch {
		return undefined;
	}
}
