import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { git } from "../src/git.ts";
import { releaseText } from "../src/release-text.ts";
import { type Outside, tagRelease } from "../src/tag.ts";
import { publishedPackages } from "../src/version.ts";

/**
 * The tag and the GitHub release of a version, against a repository in a temporary directory that
 * stands for the one on GitHub. npm and the releases of GitHub are lists in memory.
 */

let dir: string;
let remote: string;
/** The working copy a run of the workflow checks out. */
let work: string;

beforeEach(() => {
	// No signing, no hooks and no name of whoever runs the tests.
	vi.stubEnv("GIT_CONFIG_GLOBAL", "/dev/null");
	vi.stubEnv("GIT_CONFIG_NOSYSTEM", "1");
	for (const who of ["AUTHOR", "COMMITTER"]) {
		vi.stubEnv(`GIT_${who}_NAME`, "The release");
		vi.stubEnv(`GIT_${who}_EMAIL`, "release@example.com");
	}
	dir = mkdtempSync(join(tmpdir(), "verstat-tag-"));
	const repository = join(dir, "remote.git");
	git(dir, "init", "--quiet", "--bare", "--initial-branch=main", repository);
	// By an address, not by a path: git then gives a shallow clone, as GitHub does.
	remote = pathToFileURL(repository).href;
	work = join(dir, "work");
	git(dir, "init", "--quiet", "--initial-branch=main", work);
	git(work, "remote", "add", "origin", remote);
	version("0.1.2", { method: "- a0a0a0a: A change of 0.1.2.", ui: "No changes in this release." });
	commit("chore: release packages");
});

afterEach(() => {
	vi.unstubAllEnvs();
	rmSync(dir, { recursive: true, force: true });
});

function write(path: string, content: string): void {
	mkdirSync(dirname(join(work, path)), { recursive: true });
	writeFileSync(join(work, path), content);
}

/** Gives the packages a version, each with its entry in the changelog. */
function version(number: string, entries: Readonly<Record<string, string>>): void {
	for (const [name, entry] of Object.entries(entries)) {
		const manifest = { name: `@verstat/${name}`, version: number };
		write(`packages/${name}/package.json`, `${JSON.stringify(manifest, null, "\t")}\n`);
		const text = entry.startsWith("- ") ? `### Patch Changes\n\n${entry}` : entry;
		write(
			`packages/${name}/CHANGELOG.md`,
			`# @verstat/${name}\n\n## ${number}\n\n${text}\n\n## 0.1.0\n\n### Patch Changes\n\n- An old change.\n`,
		);
	}
}

/** Commits what is in the working copy and pushes it to `main`; returns the commit. */
function commit(message: string): string {
	git(work, "add", "--all");
	git(work, "commit", "--quiet", "--allow-empty", "--message", message);
	git(work, "push", "--quiet", "origin", "HEAD:refs/heads/main");
	return git(work, "rev-parse", "HEAD").trim();
}

const release = (): string => {
	version("0.1.3", { method: "- b1b1b1b: A change of 0.1.3.", ui: "No changes in this release." });
	return commit("chore: release packages");
};

/** The tags on the remote, with the commit of each. */
function tags(): Record<string, string> {
	const lines = git(work, "ls-remote", "--tags", "origin").trim().split("\n").filter(Boolean);
	return Object.fromEntries(
		lines.map((line) => {
			const [hash = "", name = ""] = line.split("\t");
			return [name.replace("refs/tags/", ""), hash];
		}),
	);
}

/** npm and GitHub: what npm has, by `<name>@<version>`, and the releases by their tags. */
function world(...onNpm: string[]) {
	const npm = new Set(onNpm);
	const releases = new Map<string, string>();
	let pauses = 0;
	/** What happens while the release waits for npm. */
	let meanwhile = () => {};
	const outside: Outside = {
		npmHas: async (name, number) => npm.has(`${name}@${number}`),
		hasRelease: (tag) => releases.has(tag),
		createRelease: (tag, text) => {
			if (tags()[tag] === undefined) throw new Error(`${tag} has no tag`);
			releases.set(tag, text);
		},
		pause: async () => {
			pauses++;
			meanwhile();
		},
	};
	return {
		npm,
		releases,
		outside,
		pauses: () => pauses,
		during: (happens: () => void) => {
			meanwhile = happens;
		},
	};
}

const ALL = ["@verstat/method@0.1.3", "@verstat/ui@0.1.3"];

describe("a release that the workflow published", () => {
	it("gets one tag, on the commit it was published from, and one GitHub release", async () => {
		const released = release();
		const { outside, releases } = world(...ALL);

		expect(await tagRelease(work, { published: true, outside })).toBe(
			"v0.1.3 got its tag and its GitHub release",
		);
		expect(tags()).toEqual({ "v0.1.3": released });
		expect([...releases.keys()]).toEqual(["v0.1.3"]);
	});

	it("is waited for until npm shows every package", async () => {
		release();
		const { outside, npm, during, pauses } = world("@verstat/method@0.1.3");
		during(() => {
			expect(tags()).toEqual({});
			if (pauses() === 2) npm.add("@verstat/ui@0.1.3");
		});

		await tagRelease(work, { published: true, outside });
		expect(pauses()).toBe(2);
		expect(Object.keys(tags())).toEqual(["v0.1.3"]);
	});

	it("gets nothing, and fails, while npm doesn't show a package at all", async () => {
		release();
		const { outside, releases } = world("@verstat/method@0.1.3");

		await expect(tagRelease(work, { published: true, outside })).rejects.toThrow(
			"npm doesn't have @verstat/ui@0.1.3, though it was published: run the job again later",
		);
		expect(tags()).toEqual({});
		expect(releases.size).toBe(0);
	});

	it("has its tag on a later commit, when a fix came before the publication passed", async () => {
		release();
		const fix = commit("fix: the publication");
		const { outside } = world(...ALL);

		await tagRelease(work, { published: true, outside });
		expect(tags()).toEqual({ "v0.1.3": fix });
	});
});

describe("a run that published nothing", () => {
	it("makes the tag of a version published by hand", async () => {
		const released = release();
		const { outside, releases } = world(...ALL);

		await tagRelease(work, { published: false, outside });
		expect(tags()).toEqual({ "v0.1.3": released });
		expect([...releases.keys()]).toEqual(["v0.1.3"]);
	});

	it("puts the tag on the commit of the version, though main moved on, from one commit checked out", async () => {
		const released = release();
		commit("docs: a word");
		commit("docs: another word");
		const shallow = join(dir, "shallow");
		git(dir, "clone", "--quiet", "--depth=1", remote, shallow);
		expect(git(shallow, "rev-list", "--count", "HEAD").trim()).toBe("1");
		const { outside } = world(...ALL);

		await tagRelease(shallow, { published: false, outside });
		expect(tags()).toEqual({ "v0.1.3": released });
	});

	it("waits for the next run while npm lacks a package, and doesn't ask it again and again", async () => {
		release();
		const { outside, pauses } = world("@verstat/method@0.1.3");

		expect(await tagRelease(work, { published: false, outside })).toBe(
			"npm doesn't have @verstat/ui@0.1.3: v0.1.3 waits until it has every package",
		);
		expect(pauses()).toBe(0);
		expect(tags()).toEqual({});
	});

	it("changes nothing in a version that has both", async () => {
		release();
		const { outside, releases } = world(...ALL);
		await tagRelease(work, { published: true, outside });
		const before = tags();
		const text = releases.get("v0.1.3");
		commit("docs: a word");

		expect(await tagRelease(work, { published: false, outside })).toBe(
			"v0.1.3 has its tag and its GitHub release",
		);
		expect(tags()).toEqual(before);
		expect(releases.get("v0.1.3")).toBe(text);
	});

	it("gives no common tag to a version released with a tag for each package", async () => {
		git(work, "tag", "@verstat/ui@0.1.2");
		git(work, "push", "--quiet", "origin", "@verstat/ui@0.1.2");
		const { outside, releases } = world("@verstat/method@0.1.2", "@verstat/ui@0.1.2");

		expect(await tagRelease(work, { published: false, outside })).toBe(
			"0.1.2 was released with a tag for each package, and gets no common one",
		);
		expect(Object.keys(tags())).toEqual(["@verstat/ui@0.1.2"]);
		expect(releases.size).toBe(0);
	});
});

describe("a run after one that stopped halfway", () => {
	it("makes the GitHub release of a tag that is there, and leaves the tag", async () => {
		const released = release();
		const { outside, releases } = world(...ALL);
		const failing: Outside = {
			...outside,
			createRelease: () => {
				throw new Error("GitHub doesn't answer");
			},
		};
		await expect(tagRelease(work, { published: true, outside: failing })).rejects.toThrow(
			"GitHub doesn't answer",
		);
		expect(tags()).toEqual({ "v0.1.3": released });
		commit("docs: a word");

		expect(await tagRelease(work, { published: true, outside })).toBe(
			"v0.1.3 got its GitHub release",
		);
		expect(tags()).toEqual({ "v0.1.3": released });
		expect([...releases.keys()]).toEqual(["v0.1.3"]);
	});

	it("guesses nothing when the repository doesn't answer", async () => {
		release();
		git(work, "remote", "set-url", "origin", `${remote}-nowhere`);
		const { outside } = world(...ALL);
		await expect(tagRelease(work, { published: true, outside })).rejects.toThrow(/git ls-remote/);
	});
});

describe("what can't be released", () => {
	it("is refused before the tag: packages at different versions", async () => {
		version("0.1.3", { method: "- b1b1b1b: A change of 0.1.3." });
		commit("chore: half a release");
		const { outside } = world(...ALL);
		await expect(tagRelease(work, { published: true, outside })).rejects.toThrow(
			"the packages share one version, and have 0.1.3, 0.1.2",
		);
	});

	it("is refused before the tag: a package whose changelog doesn't know the version", async () => {
		release();
		write("packages/ui/CHANGELOG.md", "# @verstat/ui\n");
		const { outside } = world(...ALL);
		await expect(tagRelease(work, { published: true, outside })).rejects.toThrow(
			"packages/ui/CHANGELOG.md has no entry of 0.1.3",
		);
		expect(tags()).toEqual({});
	});
});

describe("the text of the GitHub release", () => {
	const text = () => releaseText(work, publishedPackages(work), "0.2.0");

	it("holds the changes package by package, and names the unchanged packages in one line", () => {
		version("0.2.0", {
			i18n: "No changes in this release.",
			method: "- c2c2c2c: A change.\n- d3d3d3d: Another one.",
			ui: "- e4e4e4e: A change of the kit.\n- Updated dependencies [c2c2c2c]\n  - @verstat/i18n@0.2.0\n  - @verstat/values@0.2.0",
			values: "- Updated dependencies [c2c2c2c]\n  - @verstat/i18n@0.2.0",
		});
		expect(text()).toBe(
			[
				"## @verstat/method",
				"",
				"### Patch Changes",
				"",
				"- c2c2c2c: A change.",
				"- d3d3d3d: Another one.",
				"",
				"## @verstat/ui",
				"",
				"### Patch Changes",
				"",
				"- e4e4e4e: A change of the kit.",
				"",
				"No changes in `@verstat/i18n`, `@verstat/values`.",
				"",
			].join("\n"),
		);
	});

	it("keeps the headings by the size of the changes, without those left empty", () => {
		version("0.2.0", { method: "- c2c2c2c: A change.", ui: "- e4e4e4e: A change of the kit." });
		write(
			"packages/ui/CHANGELOG.md",
			"# @verstat/ui\n\n## 0.2.0\n\n### Minor Changes\n\n- f5f5f5f: A breaking change.\n\n### Patch Changes\n\n- Updated dependencies [c2c2c2c]\n  - @verstat/method@0.2.0\n",
		);
		expect(text()).toContain(
			"## @verstat/ui\n\n### Minor Changes\n\n- f5f5f5f: A breaking change.\n",
		);
		expect(text().match(/### Patch Changes/g)).toHaveLength(1);
	});
});
