import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { unansweredCommits } from "../src/commits.ts";
import { git } from "../src/git.ts";

/** What the commits since a release answer for, in a repository in a temporary directory. */

let dir: string;
let work: string;

beforeEach(() => {
	// No signing, no hooks and no name of whoever runs the tests.
	vi.stubEnv("GIT_CONFIG_GLOBAL", "/dev/null");
	vi.stubEnv("GIT_CONFIG_NOSYSTEM", "1");
	for (const who of ["AUTHOR", "COMMITTER"]) {
		vi.stubEnv(`GIT_${who}_NAME`, "The author");
		vi.stubEnv(`GIT_${who}_EMAIL`, "author@example.com");
	}
	dir = mkdtempSync(join(tmpdir(), "verstat-commits-"));
	work = join(dir, "work");
	git(dir, "init", "--quiet", "--initial-branch=main", work);
	commit("feat: the beginning", { "packages/ui/src/index.ts": "0", ...release("0.1.2") });
	commit("feat(ui): a change of the last release, with no changeset", {
		"packages/ui/src/index.ts": "1",
	});
	commit("chore: release packages", release("0.1.3"));
});

afterEach(() => {
	vi.unstubAllEnvs();
	rmSync(dir, { recursive: true, force: true });
});

function manifest(name: string, version: string, more: Record<string, unknown> = {}): string {
	return `${JSON.stringify({ name: `@verstat/${name}`, version, ...more }, null, "\t")}\n`;
}

/** The manifests of a release: the method and the kit, at one version. */
const release = (version: string, more: Record<string, unknown> = {}) => ({
	"packages/method/package.json": manifest("method", version),
	"packages/ui/package.json": manifest("ui", version, more),
});

const changeset = (text: string, ...names: string[]) =>
	`---\n${names.map((name) => `"@verstat/${name}": patch\n`).join("")}---\n\n${text}\n`;

/** Writes the files, `null` for one that is deleted, commits them and returns the commit. */
function commit(message: string, files: Readonly<Record<string, string | null>>): string {
	for (const [path, content] of Object.entries(files)) {
		mkdirSync(dirname(join(work, path)), { recursive: true });
		if (content === null) rmSync(join(work, path));
		else writeFileSync(join(work, path), content);
	}
	git(work, "add", "--all");
	git(work, "commit", "--quiet", "--message", message);
	return git(work, "rev-parse", "HEAD").trim();
}

/** What the check says of each commit it names, without the hash. */
const unanswered = (root = work) =>
	unansweredCommits(root).map(({ commit, message }) => `${commit.slice(8)} — ${message}`);

const BARE =
	"feat(ui): an export — changes @verstat/ui (packages/ui/src/index.ts) without a changeset of it";

describe("a commit that changes what a package publishes", () => {
	it("is named without a changeset, with the package and the files", () => {
		commit("feat(ui): an export", { "packages/ui/src/index.ts": "2" });
		commit("docs(ui): two documents", {
			"packages/ui/docs/a.md": "a",
			"packages/ui/docs/b.md": "b",
		});
		expect(unanswered()).toEqual([
			BARE,
			"docs(ui): two documents — changes @verstat/ui (packages/ui/docs/a.md and 1 more) without a changeset of it",
		]);
	});

	it("passes when it writes a changeset of the package, or updates one", () => {
		commit("feat(ui): an export", {
			"packages/ui/src/index.ts": "2",
			".changeset/export.md": changeset("An export.", "ui"),
		});
		commit("fix(ui): the export", {
			"packages/ui/src/index.ts": "3",
			".changeset/export.md": changeset("An export that works.", "ui"),
		});
		expect(unanswered()).toEqual([]);
	});

	it("isn't covered by the changeset of an earlier commit", () => {
		commit("feat(ui): the first", {
			"packages/ui/src/index.ts": "2",
			".changeset/first.md": changeset("The first.", "ui"),
		});
		commit("feat(ui): an export", { "packages/ui/src/index.ts": "3" });
		expect(unanswered()).toEqual([BARE]);
	});

	it("needs a changeset of each package it changes", () => {
		commit("feat: both", {
			"packages/ui/src/index.ts": "2",
			"packages/method/docs/rule.md": "a rule",
			".changeset/both.md": changeset("Both.", "ui"),
		});
		expect(unanswered()).toEqual([
			"feat: both — changes @verstat/method (packages/method/docs/rule.md) without a changeset of it",
		]);
	});

	it("isn't covered by a changeset that releases nothing", () => {
		commit("feat(ui): an export", {
			"packages/ui/src/index.ts": "2",
			".changeset/empty.md": "---\n---\n",
			".changeset/none.md": '---\n"@verstat/ui": none\n---\n\nNothing.\n',
		});
		expect(unanswered()).toEqual([BARE]);
	});

	it("is asked about a file the check doesn't know, rather than passed", () => {
		commit("build(ui): the build", { "packages/ui/scripts/copy.ts": "copy" });
		expect(unanswered()).toHaveLength(1);
	});
});

describe("the answer in a message", () => {
	const answered = (answer: string) => {
		commit("feat(ui): the first", {
			"packages/ui/src/index.ts": "2",
			".changeset/first.md": changeset("The first.", "ui"),
			".changeset/rule.md": changeset("A rule.", "method"),
		});
		commit(`feat(ui): an export\n\nA body.\n\n${answer}\nCo-Authored-By: A <a@example.com>`, {
			"packages/ui/src/index.ts": "3",
		});
		return unanswered();
	};

	it.each([
		"Changeset: first",
		"Changeset: first.md",
		"Changeset: .changeset/first.md, it says so already",
		"Changeset: none — a type moved to another file, its name and shape are the same",
		"Changeset: none, a typo",
		"Changeset: none—a typo",
		"changeset: None: a comment",
	])("is taken: %s", (answer) => {
		expect(answered(answer)).toEqual([]);
	});

	it.each([
		["Changeset: none", "its answer names no changeset and doesn't say why there is none"],
		["Changeset: none —", "its answer names no changeset and doesn't say why there is none"],
		["Changeset:", "its answer names no changeset and doesn't say why there is none"],
		["Changeset: rule", "its answer names .changeset/rule.md, which doesn't name @verstat/ui"],
	])("isn't taken: %s", (answer, why) => {
		expect(answered(answer)).toEqual([`${BARE}; ${why}`]);
	});

	it("isn't taken when it names a changeset that isn't there", () => {
		expect(answered("Changeset: frist")[0]).toMatch(
			/; its answer names \.changeset\/frist\.md, which is not there in [0-9a-f]{7}$/,
		);
	});

	it("may be given later, for a commit already pushed, in words or by a changeset", () => {
		const [one, two, three] = ["1", "2", "3"].map((number) =>
			commit("feat(ui): an export", { "packages/ui/src/index.ts": `pushed ${number}` }),
		);
		expect(unanswered()).toHaveLength(3);
		commit(
			`docs: answer for them\n\nChangeset-For: ${one?.slice(0, 7)} none — it was taken back\nChangeset-For: ${two} late`,
			{ ".changeset/late.md": changeset("Late.", "ui") },
		);
		expect(unansweredCommits(work).map(({ commit }) => commit.slice(0, 7))).toEqual([
			three?.slice(0, 7),
		]);
	});
});

describe("a commit that changes nothing a project gets", () => {
	it("isn't asked: tests, what the release and the map write, other directories", () => {
		commit("test(ui): cases", {
			"packages/ui/src/Button/Button.test.tsx": "a test",
			"packages/ui/test/package.test.ts": "a test",
			"packages/ui/CHANGELOG.md": "# @verstat/ui",
			"packages/ui/docs/MAP.md": "# Map",
			"packages/ui/docs/upgrades/0.1.3.md": "A note, corrected.",
			"site/src/index.ts": "the site",
			"docs/git.md": "git",
		});
		expect(unanswered()).toEqual([]);
	});

	it("isn't asked about the development dependencies of a manifest, and is about the others", () => {
		commit("build(ui): vitest", release("0.1.3", { devDependencies: { vitest: "1" } }));
		expect(unanswered()).toEqual([]);
		commit("build(ui): react", release("0.1.3", { peerDependencies: { react: "19" } }));
		expect(unanswered()).toEqual([
			"build(ui): react — changes @verstat/ui (packages/ui/package.json) without a changeset of it",
		]);
	});
});

describe("a package that waits for its first publication", () => {
	it("isn't asked until the commit that makes it public, which is", () => {
		const hidden = { private: true };
		commit("feat(contract): a package", {
			"packages/contract/package.json": manifest("contract", "0.1.3", hidden),
			"packages/contract/src/index.ts": "1",
		});
		commit("feat(contract): more", { "packages/contract/src/index.ts": "2" });
		commit("feat(contract): make it public", {
			"packages/contract/package.json": manifest("contract", "0.1.3"),
		});
		expect(unanswered()).toEqual([
			"feat(contract): make it public — changes @verstat/contract (packages/contract/package.json) without a changeset of it",
		]);
	});

	it("doesn't move the point to count from, though it came later at the same version", () => {
		commit("feat(ui): an export", { "packages/ui/src/index.ts": "2" });
		commit("feat(contract): a package\n\nChangeset: none — it is described at its release", {
			"packages/contract/package.json": manifest("contract", "0.1.3"),
		});
		expect(unanswered()).toEqual([BARE]);
	});
});

describe("a changeset that goes away", () => {
	const first = { ".changeset/first.md": changeset("The first.", "ui") };
	beforeEach(() => {
		commit("feat(ui): the first", { "packages/ui/src/index.ts": "2", ...first });
	});

	it("is asked about: its note went away with it", () => {
		commit("chore: tidy up", { ".changeset/first.md": null });
		commit("chore: a header", { ".changeset/second.md": changeset("Both.", "ui", "method") });
		commit("chore: a shorter header", { ".changeset/second.md": changeset("Both.", "method") });
		expect(unanswered()).toEqual([
			"chore: tidy up — changes @verstat/ui (.changeset/first.md) without a changeset of it",
			"chore: a shorter header — changes @verstat/ui (.changeset/second.md) without a changeset of it",
		]);
	});

	it("isn't when another one of the package takes its place", () => {
		commit("chore: one name for two notes", {
			".changeset/first.md": null,
			".changeset/whole.md": changeset("The whole.", "ui"),
		});
		expect(unanswered()).toEqual([]);
	});

	it("isn't when the change was taken back, and the message says so", () => {
		commit("revert(ui): the first\n\nChangeset: none — takes back what no release had", {
			"packages/ui/src/index.ts": "1",
			".changeset/first.md": null,
		});
		expect(unanswered()).toEqual([]);
	});
});

describe("the release", () => {
	const pending = {
		"packages/ui/src/index.ts": "2",
		".changeset/first.md": changeset("The first.", "ui"),
	};
	const released = {
		...release("0.1.4"),
		".changeset/first.md": null,
		"packages/ui/CHANGELOG.md": "# @verstat/ui",
		"packages/ui/docs/upgrades/0.1.4.md": "The first.",
	};

	it("isn't asked for the changesets it used up, and the count starts after it", () => {
		commit("feat(ui): the first", pending);
		commit("chore: release packages", released);
		expect(unanswered()).toEqual([]);
		commit("docs(ui): a word in the note", { "packages/ui/docs/upgrades/0.1.4.md": "A word." });
		expect(unanswered()).toEqual([]);
		commit("feat(ui): an export", { "packages/ui/src/index.ts": "3" });
		expect(unanswered()).toEqual([BARE]);
	});

	it("counts from the last commit, not from a version raised in the working tree alone", () => {
		commit("feat(ui): the first", pending);
		for (const [path, text] of Object.entries(release("0.1.4"))) {
			writeFileSync(join(work, path), text);
		}
		expect(unanswered()).toEqual([]);
	});
});

it("fails in a clone whose history is cut, instead of passing", () => {
	commit("feat(ui): an export", { "packages/ui/src/index.ts": "2" });
	const shallow = join(dir, "shallow");
	git(dir, "clone", "--quiet", "--depth=1", pathToFileURL(work).href, shallow);
	expect(() => unanswered(shallow)).toThrow("the history of this clone is cut");
	git(shallow, "fetch", "--quiet", "--unshallow");
	expect(unanswered(shallow)).toEqual([BARE]);
});

it("reads a pull request through its merge commit", () => {
	git(work, "switch", "--quiet", "--create", "change");
	commit("feat(ui): an export", { "packages/ui/src/index.ts": "2" });
	git(work, "switch", "--quiet", "main");
	commit("docs: a word", { "docs/git.md": "git" });
	git(work, "merge", "--quiet", "--no-ff", "--no-edit", "change");
	expect(unanswered()).toEqual([BARE]);
});
