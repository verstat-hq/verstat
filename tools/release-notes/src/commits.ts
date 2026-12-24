import { CHANGESET_DIR, namedPackages } from "./changesets.ts";
import { commitOfVersion, git, isShallow } from "./git.ts";

/**
 * The changesets of the commits since the last release: a commit that changes what a package
 * publishes writes or updates a changeset of that package, or says in its message why it needs
 * none. The rule and the two lines of a message: docs/finishing-a-task.md.
 *
 * It goes by the history alone, not by the working tree: a push takes commits. The last release is
 * the commit that gave the packages the version they have, so the commit of a release, which uses
 * the changesets up, is the point to count from and is not asked for its own.
 */

/** A commit that changes a package, with nothing to tell the projects. */
export interface Unanswered {
	/** The commit: its short hash and its title. */
	commit: string;
	message: string;
}

interface Change {
	/** `A` for an added file, `D` for a deleted one, `M` or `T` for a changed one. */
	status: string;
	path: string;
}

interface Commit {
	hash: string;
	title: string;
	message: string;
	changes: Change[];
}

/** What a line of a message answers: the changeset that says it, or why there is none. */
type Answer = { changeset: string } | { reason: string };

/** An answer, with the commit whose message holds it and the commit it is given for. */
interface Claim {
	by: string;
	/** The beginning of the hash of the commit it is given for. */
	for: string;
	answer: Answer;
}

const MANIFEST = /^packages\/[^/]+\/package\.json$/;
const CHANGESET = new RegExp(`^\\${CHANGESET_DIR}/(?!README\\.md$)[^/]+\\.md$`);
const TESTS = /^test\/|\.test\.tsx?$/;
/** What the release and `verstat map` write by themselves. */
const WRITTEN = /^(CHANGELOG\.md|docs\/upgrades\/.*|docs\/(.*\/)?MAP\.md)$/;
/** What a project never sees of a manifest; the release sets the version. */
const NOT_SEEN = ["version", "devDependencies"];

const RECORD = "\u001e";
const FIELD = "\u001f";

/** The commits since the last release that change a package and answer nothing, the oldest first. */
export function unansweredCommits(root: string): Unanswered[] {
	if (isShallow(root)) {
		throw new Error(
			"the history of this clone is cut, so the commits since the last release can't be read: run `git fetch --unshallow`; a workflow checks out with `fetch-depth: 0`",
		);
	}
	const version = versionAtHead(root);
	// No package is public yet, so there is no project to tell anything.
	if (version === undefined) return [];
	const release = commitOfVersion(root, version, "HEAD");
	if (release === undefined) throw new Error(`no commit gives the packages the version ${version}`);

	const commits = commitsSince(root, release);
	const claims = commits.flatMap(claimsOf);
	const unanswered: Unanswered[] = [];
	for (const commit of commits) {
		const { changed, described } = packagesOf(root, commit);
		for (const name of described) changed.delete(name);
		if (changed.size === 0) continue;

		const problems: string[] = [];
		for (const claim of claims) {
			if (!commit.hash.startsWith(claim.for)) continue;
			problems.push(...settle(root, claim, changed));
		}
		if (changed.size === 0) continue;
		const places = [...changed].map(([name, files]) => `${name} (${some(files)})`);
		unanswered.push({
			commit: `${commit.hash.slice(0, 7)} ${commit.title}`,
			message: [`changes ${places.join(" and ")} without a changeset of it`, ...problems].join(
				"; ",
			),
		});
	}
	return unanswered;
}

/** Takes out of `changed` the packages the answer speaks for; returns what is wrong with it. */
function settle(root: string, claim: Claim, changed: Map<string, string[]>): string[] {
	const { answer, by } = claim;
	if ("reason" in answer) {
		if (/\p{L}/u.test(answer.reason)) {
			changed.clear();
			return [];
		}
		return ["its answer names no changeset and doesn't say why there is none"];
	}
	const file = `${CHANGESET_DIR}/${answer.changeset}.md`;
	const text = fileAt(root, by, file);
	if (text === undefined)
		return [`its answer names ${file}, which is not there in ${by.slice(0, 7)}`];
	const named = namedPackages(text);
	const missing = [...changed.keys()].filter((name) => !named.includes(name));
	for (const name of named) changed.delete(name);
	return missing.length === 0
		? []
		: [`its answer names ${file}, which doesn't name ${missing.join(", ")}`];
}

/** The answers in the message of a commit: for itself, and for the commits pushed before it. */
function claimsOf({ hash, message }: Commit): Claim[] {
	const claims: Claim[] = [];
	for (const line of message.split("\n")) {
		const own = /^Changeset:\s*(.*)$/i.exec(line);
		if (own) claims.push({ by: hash, for: hash, answer: answerOf(own[1] ?? "") });
		const earlier = /^Changeset-For:\s*([0-9a-f]{7,40})\b[\s:,—–-]*(.*)$/i.exec(line);
		if (earlier) {
			claims.push({
				by: hash,
				for: (earlier[1] ?? "").toLowerCase(),
				answer: answerOf(earlier[2] ?? ""),
			});
		}
	}
	return claims;
}

function answerOf(text: string): Answer {
	const [, name = "", rest = ""] = /^([^\s,;:()—]*)(.*)$/.exec(text.trim()) ?? [];
	if (name === "" || name.toLowerCase() === "none") return { reason: name === "" ? "" : rest };
	return { changeset: name.replace(/^\.changeset\//, "").replace(/\.md$/, "") };
}

/**
 * The public packages whose published files a commit changes, each with those files, and the packages
 * whose changesets it writes or updates. A changeset that is deleted, or no longer names a package,
 * takes its note away from the projects, so it counts as a change of that package.
 */
function packagesOf(
	root: string,
	{ hash, changes }: Commit,
): { changed: Map<string, string[]>; described: Set<string> } {
	const changed = new Map<string, string[]>();
	const described = new Set<string>();
	const add = (name: string, file: string) =>
		changed.set(name, [...(changed.get(name) ?? []), file]);

	const files = new Map<string, Change[]>();
	for (const change of changes) {
		const dir = /^packages\/[^/]+(?=\/)/.exec(change.path)?.[0];
		if (dir !== undefined) files.set(dir, [...(files.get(dir) ?? []), change]);
	}
	for (const [dir, changesOfPackage] of files) {
		const manifest = `${dir}/package.json`;
		const after = fileAt(root, hash, manifest);
		const before = fileAt(root, `${hash}^`, manifest);
		const { name, private: hidden } = parse(after ?? before);
		if (typeof name !== "string" || hidden === true) continue;
		for (const { path } of changesOfPackage) {
			const file = path.slice(dir.length + 1);
			if (TESTS.test(file) || WRITTEN.test(file)) continue;
			if (path === manifest && seen(before) === seen(after)) continue;
			add(name, path);
		}
	}

	for (const { status, path } of changes) {
		if (!CHANGESET.test(path)) continue;
		const now = status === "D" ? [] : namedPackages(fileAt(root, hash, path) ?? "");
		const was = status === "A" ? [] : namedPackages(fileAt(root, `${hash}^`, path) ?? "");
		for (const name of now) described.add(name);
		for (const name of was) if (!now.includes(name)) add(name, path);
	}
	return { changed, described };
}

/** The part of a manifest that a project sees, to be compared. */
function seen(manifest: string | undefined): string {
	const fields = Object.entries(parse(manifest)).filter(([field]) => !NOT_SEEN.includes(field));
	return JSON.stringify(fields);
}

function parse(manifest: string | undefined): Record<string, unknown> {
	return manifest === undefined ? {} : (JSON.parse(manifest) as Record<string, unknown>);
}

/** The one version of the public packages in the last commit, or `undefined` when none is public. */
function versionAtHead(root: string): string | undefined {
	const paths = git(root, "ls-tree", "-r", "--name-only", "HEAD", "--", "packages").split("\n");
	const versions = new Set<string>();
	for (const path of paths.filter((path) => MANIFEST.test(path))) {
		const manifest = parse(fileAt(root, "HEAD", path));
		if (manifest.private !== true) versions.add(String(manifest.version));
	}
	if (versions.size > 1) {
		throw new Error(`the packages share one version, and have ${[...versions].join(", ")}`);
	}
	return [...versions][0];
}

/** The commits after `release`, the oldest first, with the files each one changes. */
function commitsSince(root: string, release: string): Commit[] {
	const log = git(
		root,
		"-c",
		"core.quotePath=false",
		"log",
		"--reverse",
		"--no-merges",
		"--no-renames",
		"--name-status",
		`--format=${RECORD}%H${FIELD}%s${FIELD}%B${FIELD}`,
		`${release}..HEAD`,
	);
	return log
		.split(RECORD)
		.slice(1)
		.map((record) => {
			const [hash = "", title = "", message = "", names = ""] = record.split(FIELD);
			const changes = names
				.split("\n")
				.filter((line) => line.includes("\t"))
				.map((line) => {
					const [status = "", path = ""] = line.split("\t");
					return { status, path };
				});
			return { hash, title, message, changes };
		});
}

/** The text of a file in a commit, or `undefined` when the commit has no such file. */
function fileAt(root: string, commit: string, path: string): string | undefined {
	if (git(root, "ls-tree", "--name-only", commit, "--", path).trim() === "") return undefined;
	return git(root, "show", `${commit}:${path}`);
}

/** The files, or the first of them and how many more there are. */
function some(files: readonly string[]): string {
	const [first = "", ...more] = files;
	return more.length === 0 ? first : `${first} and ${more.length} more`;
}
