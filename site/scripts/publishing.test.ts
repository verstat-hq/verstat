import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { parseVersions } from "../src/app/versions/list";
import { git, missingReleases, publish } from "./publishing.ts";

/**
 * The publishing of the site against a repository of its own in a temporary directory, which stands
 * for the one on GitHub: what lands in the branch `site-builds`, and what goes out to Pages.
 */

let root: string;
let repository: string;
/**
 * By an address, not by a path: git then asks the repository for its objects, as it asks GitHub. By
 * a path it copies the files, and may do so while the repository packs them after a push.
 */
let remote: string;
let run = 0;

beforeEach(() => {
	// No signing, no hooks and no name of whoever runs the tests.
	vi.stubEnv("GIT_CONFIG_GLOBAL", "/dev/null");
	vi.stubEnv("GIT_CONFIG_NOSYSTEM", "1");
	for (const who of ["AUTHOR", "COMMITTER"]) {
		vi.stubEnv(`GIT_${who}_NAME`, "The publishing");
		vi.stubEnv(`GIT_${who}_EMAIL`, "publishing@example.com");
	}
	root = mkdtempSync(join(tmpdir(), "verstat-site-"));
	repository = join(root, "remote.git");
	git(root, "init", "--quiet", "--bare", repository);
	remote = pathToFileURL(repository).href;
});

afterEach(() => {
	vi.unstubAllEnvs();
	rmSync(root, { recursive: true, force: true });
});

/** The directory of the builds of one run: a directory for each, by its name. */
function builds(...made: { name: string; at?: string; text?: string }[]): string {
	const dir = join(root, `builds-${++run}`);
	for (const { name, at = name, text = name } of made) {
		mkdirSync(join(dir, at, "assets"), { recursive: true });
		writeFileSync(join(dir, at, "index.html"), text);
		writeFileSync(join(dir, at, "routes.json"), '["/verstat/about"]\n');
		writeFileSync(join(dir, at, "build.json"), `${JSON.stringify({ name })}\n`);
		writeFileSync(join(dir, at, "assets", "index.js"), `// ${text}`);
	}
	return dir;
}

/** Publishes the builds, and gives what went out to Pages. */
function publishBuilds(...made: Parameters<typeof builds>) {
	const from = builds(...made);
	const out = join(root, `out-${run}`);
	const done = publish({ remote, builds: from, out });
	return { ...done, read: (path: string) => readFileSync(join(out, path), "utf8"), out };
}

const branch = (...args: string[]) => git(repository, ...args).trim();
const filesOf = (path = ".") =>
	branch("ls-tree", "-r", "--name-only", "site-builds", path).split("\n");
const commits = () => Number(branch("rev-list", "--count", "site-builds"));

const NEXT = { name: "next" };

describe("the first run, with no branch of builds", () => {
	it("makes the branch with the files of the root, and sends the build of main to Pages only", () => {
		const { added, read, out } = publishBuilds(NEXT);

		expect(added).toEqual([]);
		expect(readdirSync(out).sort()).toEqual(["404.html", "index.html", "next", "versions.json"]);
		expect(filesOf()).toEqual(["404.html", "index.html", "versions.json"]);
		expect(commits()).toBe(1);
		expect(read("next/index.html")).toBe("next");
		expect(read("404.html")).toContain("versions.json");
	});

	it("leads the root to next while no release has a site", () => {
		const { read } = publishBuilds(NEXT);

		expect(read("index.html")).toContain('content="0; url=./next/"');
		const versions: unknown = JSON.parse(read("versions.json"));
		expect(versions).toEqual({ latest: null, releases: [], next: true });
		expect(parseVersions(versions)).toBeNull();
	});

	it("takes a release at once", () => {
		const { added, read } = publishBuilds(NEXT, { name: "0.1.2" });

		expect(added).toEqual(["0.1.2"]);
		expect(filesOf("0.1.2")).toEqual([
			"0.1.2/assets/index.js",
			"0.1.2/build.json",
			"0.1.2/index.html",
			"0.1.2/routes.json",
		]);
		expect(read("index.html")).toContain('content="0; url=./0.1.2/"');
		expect(parseVersions(JSON.parse(read("versions.json")))).toEqual({
			latest: "0.1.2",
			releases: ["0.1.2"],
			next: true,
		});
	});
});

describe("a release that has its site already", () => {
	it("changes nothing when the same build comes again, and still sends the site to Pages", () => {
		publishBuilds(NEXT, { name: "0.1.2" });
		const before = branch("rev-parse", "site-builds");

		const { added, read } = publishBuilds({ name: "next", text: "newer" }, { name: "0.1.2" });

		expect(added).toEqual([]);
		expect(branch("rev-parse", "site-builds")).toBe(before);
		expect(read("0.1.2/index.html")).toBe("0.1.2");
		expect(read("next/index.html")).toBe("newer");
	});

	it("refuses another build of it, and leaves the branch as it was", () => {
		publishBuilds(NEXT, { name: "0.1.2" });
		const before = branch("rev-parse", "site-builds");

		expect(() => publishBuilds(NEXT, { name: "0.1.2", text: "changed" })).toThrow(
			/0\.1\.2 has its site already/,
		);
		expect(branch("rev-parse", "site-builds")).toBe(before);
	});
});

describe("the next release", () => {
	it("stands beside the first, which stays as it was, and becomes the latest", () => {
		publishBuilds(NEXT, { name: "0.1.2" });
		const first = branch("rev-parse", "site-builds:0.1.2");
		const start = branch("rev-parse", "site-builds");

		const { added, read } = publishBuilds(NEXT, { name: "0.1.3" });

		expect(added).toEqual(["0.1.3"]);
		expect(branch("rev-parse", "site-builds:0.1.2")).toBe(first);
		expect(branch("rev-parse", "site-builds^")).toBe(start);
		expect(read("0.1.2/index.html")).toBe("0.1.2");
		expect(read("index.html")).toContain('content="0; url=./0.1.3/"');
		expect(JSON.parse(read("versions.json"))).toEqual({
			latest: "0.1.3",
			releases: ["0.1.3", "0.1.2"],
			next: true,
		});
	});

	it("is the latest by its number, not by the order it came in", () => {
		publishBuilds(NEXT, { name: "0.1.10" });
		const { read } = publishBuilds(NEXT, { name: "0.1.9" });

		expect(JSON.parse(read("versions.json"))).toMatchObject({
			latest: "0.1.10",
			releases: ["0.1.10", "0.1.9"],
		});
	});
});

describe("what isn't a build of the version it is given as", () => {
	it("is refused: a build of next under a release, for good", () => {
		expect(() => publishBuilds(NEXT, { name: "next", at: "0.1.2" })).toThrow(
			/0\.1\.2 is a build of next/,
		);
		expect(branch("branch", "--list")).toBe("");
	});

	it("is refused when the run brought no build of main", () => {
		expect(() => publishBuilds({ name: "0.1.2" })).toThrow(/no build of next/);
		expect(branch("branch", "--list")).toBe("");
	});

	it("is refused when a directory is neither next nor a version", () => {
		expect(() => publishBuilds(NEXT, { name: "assets" })).toThrow(/assets/);
	});

	it("never writes over a directory it is told to send out", () => {
		const out = join(root, "taken");
		mkdirSync(out);
		expect(() => publish({ remote, builds: builds(NEXT), out })).toThrow(/exists already/);
		expect(existsSync(out)).toBe(true);
	});
});

describe("the releases that wait for their site", () => {
	function tag(...names: string[]): void {
		const work = join(root, "work");
		git(root, "clone", "--quiet", remote, work);
		git(work, "commit", "--quiet", "--allow-empty", "--message", "a release");
		for (const name of names) git(work, "tag", "--annotate", "--message", name, name);
		git(work, "push", "--quiet", "--tags", "origin", "HEAD:refs/heads/main");
	}

	it("are those with the kit that have a tag and no directory in the branch", () => {
		tag("@verstat/method@0.1.1", "@verstat/method@0.1.2", "@verstat/ui@0.1.2", "@verstat/ui@0.1.3");
		expect(missingReleases(remote)).toEqual(["0.1.3", "0.1.2"]);

		publishBuilds(NEXT, { name: "0.1.2" });
		expect(missingReleases(remote)).toEqual(["0.1.3"]);
	});

	it("are none before the first release of the kit", () => {
		tag("@verstat/method@0.1.0", "@verstat/method@0.1.1");
		expect(missingReleases(remote)).toEqual([]);
	});

	it("are never guessed when the repository doesn't answer", () => {
		expect(() => missingReleases(`${remote}-nowhere`)).toThrow(/git ls-remote/);
	});
});
