import { spawnSync } from "node:child_process";
import { releaseText } from "./release-text.ts";
import { type Package, publishedPackages } from "./version.ts";

/**
 * The tag and the GitHub release of a version, one of each for all packages, which the release
 * workflow makes: docs/releasing.md. It goes by what is there — the tags, the GitHub release, the
 * packages on npm — so it may run at any time, and again after a failure: it makes only what is
 * missing, and nothing until npm has every package, whoever published it.
 */

/** What the release asks of the world outside the repository. */
export interface Outside {
	npmHas(name: string, version: string): Promise<boolean>;
	hasRelease(tag: string): boolean;
	/** Makes the GitHub release of a tag that exists. */
	createRelease(tag: string, text: string): void;
	/** Waits before npm is asked again. */
	pause(): Promise<void>;
}

/** How many times npm is asked for what was just published: it reviews a version for some minutes. */
const ATTEMPTS = 40;

/**
 * Makes the tag and the GitHub release of the version the packages have now, and returns what it
 * did. `published` says that the packages were published just now, from the commit checked out: the
 * tag then goes on that commit, and npm is waited for. Without it the tag goes on the commit of
 * `main` that raised the version, as `main` may have moved on since.
 */
export async function tagRelease(
	root: string,
	{ published, outside }: { published: boolean; outside: Outside },
): Promise<string> {
	const packages = publishedPackages(root);
	const version = sharedVersion(packages);
	const tag = `v${version}`;
	const tags = remoteTags(root);
	if (packages.some((pkg) => tags.has(`${pkg.name}@${version}`))) {
		return `${version} was released with a tag for each package, and gets no common one`;
	}
	const tagged = tags.has(tag);
	const released = outside.hasRelease(tag);
	if (tagged && released) return `${tag} has its tag and its GitHub release`;

	const missing = await missingFromNpm(packages, version, published, outside);
	if (missing.length > 0) {
		const said = `npm doesn't have ${missing.join(", ")}`;
		if (published) throw new Error(`${said}, though it was published: run the job again later`);
		return `${said}: ${tag} waits until it has every package`;
	}

	// Before the tag, which can't be taken back.
	const text = releaseText(root, packages, version);
	const made: string[] = [];
	if (!tagged) {
		const commit = published ? "HEAD" : commitOfVersion(root, packages, version);
		git(root, "push", "--quiet", "origin", `${commit}:refs/tags/${tag}`);
		made.push("its tag");
	}
	if (!released) {
		outside.createRelease(tag, text);
		made.push("its GitHub release");
	}
	return `${tag} got ${made.join(" and ")}`;
}

function sharedVersion(packages: readonly Package[]): string {
	const versions = new Set(packages.map((pkg) => pkg.version));
	const [version] = versions;
	if (version === undefined) throw new Error("the repository has no package to release");
	if (versions.size > 1) {
		throw new Error(`the packages share one version, and have ${[...versions].join(", ")}`);
	}
	return version;
}

async function missingFromNpm(
	packages: readonly Package[],
	version: string,
	published: boolean,
	outside: Outside,
): Promise<string[]> {
	for (let attempt = 1; ; attempt++) {
		const missing: string[] = [];
		for (const { name } of packages) {
			if (!(await outside.npmHas(name, version))) missing.push(`${name}@${version}`);
		}
		if (missing.length === 0 || !published || attempt === ATTEMPTS) return missing;
		await outside.pause();
	}
}

function remoteTags(root: string): Set<string> {
	const lines = git(root, "ls-remote", "--tags", "--refs", "origin").split("\n");
	return new Set(lines.map((line) => line.split("refs/tags/")[1] ?? ""));
}

/** The commit of `main` that gave the packages a version: they get it together, in one commit. */
function commitOfVersion(root: string, packages: readonly Package[], version: string): string {
	// The workflow checks out one commit, and the version may have been raised before it.
	const shallow = git(root, "rev-parse", "--is-shallow-repository").trim() === "true";
	git(root, "fetch", "--quiet", ...(shallow ? ["--unshallow"] : []), "origin", "refs/heads/main");
	// The commits that brought the version in or took it out, the newest first.
	const commits = git(
		root,
		"log",
		"--format=%H",
		`-S"version": "${version}"`,
		"FETCH_HEAD",
		"--",
		`${packages[0]?.dir}/package.json`,
	);
	const commit = commits.trim().split("\n").at(-1);
	if (!commit) throw new Error(`no commit of main gives the packages the version ${version}`);
	return commit;
}

/**
 * Git gives a hook the repository it runs for in these variables, and the tests run in one, the
 * gate before a push: with them, git would work on that repository, not on the directory it is
 * called in.
 */
const OF_A_HOOK = ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE", "GIT_COMMON_DIR", "GIT_PREFIX"];

/** What git prints in a directory; throws when it fails. */
export function git(cwd: string, ...args: string[]): string {
	const env = { ...process.env };
	for (const name of OF_A_HOOK) delete env[name];
	const { status, stdout, stderr, error } = spawnSync("git", args, { cwd, env, encoding: "utf8" });
	if (error) throw error;
	if (status !== 0) throw new Error(`git ${args[0]} failed: ${stderr.trim()}`);
	return stdout;
}
