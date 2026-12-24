import { spawnSync } from "node:child_process";

/**
 * Git gives a hook the repository it runs for in these variables, and the tests run in one, the
 * gate before a push: with them, git would work on that repository, not on the directory it is
 * called in.
 */
const OF_A_HOOK = ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE", "GIT_COMMON_DIR", "GIT_PREFIX"];

/** Above any output of git here: the default of Node is 1 MB, and a longer output fails. */
const MAX_OUTPUT = 256 * 1024 * 1024;

/** What git prints in a directory; throws when it fails. */
export function git(cwd: string, ...args: string[]): string {
	const env = { ...process.env };
	for (const name of OF_A_HOOK) delete env[name];
	const { status, stdout, stderr, error } = spawnSync("git", args, {
		cwd,
		env,
		encoding: "utf8",
		maxBuffer: MAX_OUTPUT,
	});
	if (error) throw error;
	if (status !== 0) throw new Error(`git ${args[0]} failed: ${stderr.trim()}`);
	return stdout;
}

/** Whether the history of the clone is cut, as that of a clone of one commit is. */
export function isShallow(root: string): boolean {
	return git(root, "rev-parse", "--is-shallow-repository").trim() === "true";
}

/**
 * The commit that gave the packages a version, in the history of `ref`, or `undefined`. They get it
 * together, in the commit of a release; a package added later starts at the version the others have,
 * so the commit is the oldest one that brought the version in.
 */
export function commitOfVersion(root: string, version: string, ref: string): string | undefined {
	const commits = git(
		root,
		"log",
		"--format=%H",
		`-S"version": "${version}"`,
		ref,
		"--",
		"packages/*/package.json",
	);
	return commits.trim().split("\n").at(-1) || undefined;
}
