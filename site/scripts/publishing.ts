import { spawnSync } from "node:child_process";
import {
	copyFileSync,
	cpSync,
	existsSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { compareVersions } from "../src/app/versions/list.ts";

/**
 * The publishing of the site, without GitHub: the branch `site-builds` holds the build of every
 * release at `/<version>/`, added once and never changed, and the files of the root; the build of
 * `main`, `next`, is not in the branch, and joins it on the way out to Pages.
 * Why so: docs/decisions/0056-framework-site.md.
 */

const BRANCH = "site-builds";
const NEXT = "next";
const RELEASE = /^\d+\.\d+\.\d+$/;

/**
 * What the tag of a release starts with. The releases before 0.1.3 have a tag for each package
 * instead: 0.1.2, the first with the kit, has its site already, and those before it have none.
 */
const RELEASE_TAG = "refs/tags/v";

/** The branch as it is on the remote, checked out into a directory, or an empty one to start it. */
interface Builds {
	readonly dir: string;
	readonly started: boolean;
}

/**
 * Git gives a hook the repository it runs for in these variables, and the tests run in one, the
 * gate before a push: with them, git would work on that repository, not on the directory it is
 * called in.
 */
const OF_A_HOOK = ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE", "GIT_COMMON_DIR", "GIT_PREFIX"];

/** Runs git in a directory, and throws when it exits with a status other than those expected. */
function runGit(cwd: string, args: readonly string[], expected: readonly number[] = [0]) {
	const env = { ...process.env };
	for (const name of OF_A_HOOK) delete env[name];
	const { status, stdout, stderr, error } = spawnSync("git", args, { cwd, env, encoding: "utf8" });
	if (error) throw error;
	if (status === null || !expected.includes(status)) {
		throw new Error(`git ${args[0]} failed: ${stderr.trim()}`);
	}
	return { status, stdout };
}

/** What git prints in a directory; throws when it fails. */
export function git(cwd: string, ...args: string[]): string {
	return runGit(cwd, args).stdout;
}

/** The releases whose site is in a directory of builds, the newest first. */
function releasesIn(dir: string): string[] {
	return readdirSync(dir)
		.filter((name) => RELEASE.test(name))
		.sort((a, b) => compareVersions(b, a));
}

/** Calls `use` with the branch of builds in a directory, which is there only for the call. */
function withBuilds<T>(remote: string, use: (builds: Builds) => T): T {
	const dir = mkdtempSync(join(tmpdir(), "site-builds-"));
	try {
		// Asked first: a branch that isn't there starts empty, and a remote that doesn't answer fails.
		const started = git(dir, "ls-remote", "--heads", remote, `refs/heads/${BRANCH}`) !== "";
		if (started) {
			git(dir, "clone", "--quiet", "--depth=1", "--single-branch", "--branch", BRANCH, remote, ".");
		} else {
			git(dir, "init", "--quiet", `--initial-branch=${BRANCH}`);
			git(dir, "remote", "add", "origin", remote);
		}
		return use({ dir, started });
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

/** The releases that have a tag and no site yet, the newest first. */
export function missingReleases(remote: string): string[] {
	const tags = git(tmpdir(), "ls-remote", "--tags", "--refs", remote, `${RELEASE_TAG}*`);
	const tagged = tags
		.split("\n")
		.map((line) => line.split(RELEASE_TAG)[1] ?? "")
		.filter((version) => RELEASE.test(version))
		.sort((a, b) => compareVersions(b, a));
	return withBuilds(remote, ({ dir }) => {
		const there = releasesIn(dir);
		return tagged.filter((version) => !there.includes(version));
	});
}

/**
 * Fails unless a directory holds a build of the version it is named by, as the build itself says in
 * `build.json`: what gets into the branch stays there for good.
 */
function checkBuild(dir: string): void {
	const name = basename(dir);
	if (name !== NEXT && !RELEASE.test(name)) {
		throw new Error(`${name} is neither ${NEXT} nor a version of a release`);
	}
	const { name: built } = JSON.parse(readFileSync(join(dir, "build.json"), "utf8"));
	if (built !== name) throw new Error(`the build given as ${name} is a build of ${built}`);
}

/** Whether two directories hold the same files. */
function sameFiles(a: string, b: string): boolean {
	return runGit(tmpdir(), ["diff", "--no-index", "--quiet", a, b], [0, 1]).status === 0;
}

/** The page of the root, which leads to a build: no script, so it works wherever it is served. */
function rootPage(build: string): string {
	return `<!doctype html>
<html lang="en">
	<head>
		<meta charset="UTF-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1.0" />
		<meta http-equiv="refresh" content="0; url=./${build}/" />
		<title>Verstat</title>
	</head>
	<body>
		<p><a href="./${build}/">Verstat ${build}</a></p>
	</body>
</html>
`;
}

/** Writes the files of the root, which are made anew at every publishing. */
function writeRoot(dir: string): void {
	const releases = releasesIn(dir);
	const latest = releases[0] ?? null;
	const versions = { latest, releases, next: true };
	writeFileSync(join(dir, "versions.json"), `${JSON.stringify(versions)}\n`);
	writeFileSync(join(dir, "index.html"), rootPage(latest ?? NEXT));
	copyFileSync(new URL("../root/404.html", import.meta.url), join(dir, "404.html"));
}

export interface Publishing {
	/** The repository that holds the branch of builds: an address or a path, as git takes it. */
	readonly remote: string;
	/** A directory with the builds of this run, each in a directory by its name; `next` is one. */
	readonly builds: string;
	/** Where to put the whole site as Pages serves it: a directory that isn't there yet. */
	readonly out: string;
}

/**
 * Adds the builds of the releases to the branch, writes the files of its root, pushes it, and lays
 * out the whole site, with `next`, for Pages. A release that is there already is never changed: the
 * same build of it passes, since a run may be started again, and another one is refused. Returns
 * the releases it added.
 */
export function publish({ remote, builds, out }: Publishing): { added: string[] } {
	if (existsSync(out)) throw new Error(`${out} exists already`);
	const names = readdirSync(builds);
	for (const name of names) checkBuild(join(builds, name));
	if (!names.includes(NEXT)) throw new Error(`there is no build of ${NEXT} in ${builds}`);

	return withBuilds(remote, ({ dir, started }) => {
		const added: string[] = [];
		for (const version of releasesIn(builds)) {
			const from = join(builds, version);
			const to = join(dir, version);
			if (!existsSync(to)) {
				cpSync(from, to, { recursive: true });
				added.push(version);
			} else if (!sameFiles(from, to)) {
				throw new Error(
					`${version} has its site already, and this build of it is another one: the site of a release never changes`,
				);
			}
		}
		writeRoot(dir);

		git(dir, "add", "--all", "--force");
		if (git(dir, "status", "--porcelain") !== "") {
			git(dir, "commit", "--quiet", "--message", messageOf(added, started));
			git(dir, "push", "--quiet", "origin", `HEAD:refs/heads/${BRANCH}`);
		}

		cpSync(dir, out, { recursive: true, filter: (path) => path !== join(dir, ".git") });
		cpSync(join(builds, NEXT), join(out, NEXT), { recursive: true });
		return { added };
	});
}

function messageOf(added: readonly string[], started: boolean): string {
	if (added.length > 0) return `build: add the site of ${added.join(", ")}`;
	return started ? "build: update the root of the site" : "build: start the branch of the site";
}
