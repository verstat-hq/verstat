import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import changelog from "../src/changelog.ts";
import type { Changeset } from "../src/changesets.ts";
import { upgradeNote } from "../src/notes.ts";
import { versionPackages } from "../src/version.ts";

const roots: string[] = [];
afterAll(() => {
	for (const root of roots) rmSync(root, { recursive: true, force: true });
});

function write(root: string, files: Record<string, string>): void {
	for (const [path, content] of Object.entries(files)) {
		mkdirSync(dirname(join(root, path)), { recursive: true });
		writeFileSync(join(root, path), content);
	}
}

const manifest = (name: string, version: string, extra: object = {}) =>
	`${JSON.stringify({ name, version, ...extra })}\n`;

const NOTE =
	"**What changes.** The check fails on a document without a description.\n\n**Where to find it.** Every project.\n\n**What to do.** Give each document `verstat check` names a description.\n\n**How to check.** `verstat check` passes.";

function change(file: string, summary: string, bump: "minor" | "patch"): Changeset {
	return { file, releases: [{ name: "@verstat/method", bump }], summary, note: NOTE };
}

describe("the upgrade note of a version", () => {
	it("gives each change a section, the breaking ones first, under a header of the package's documents", () => {
		const note = upgradeNote("@verstat/method", "0.2.0", [
			change(".changeset/a.md", "Fix a message.", "patch"),
			change(".changeset/b.md", "Fail on a document without a description.", "minor"),
		]);
		expect(note).toBe(
			[
				"---",
				"type: guide",
				"description: How a project moves to @verstat/method 0.2.0 — what changes, where to find it, what to do and how to check it. Read when you update Verstat to 0.2.0 or past it.",
				"---",
				"",
				"# @verstat/method 0.2.0",
				"",
				"A section for each change of this version. Find every place in the project that a change names, do its steps, and check each place, as the update procedure says: `node_modules/@verstat/method/docs/update.md`.",
				"",
				"## Fail on a document without a description.",
				"",
				NOTE,
				"",
				"## Fix a message.",
				"",
				NOTE,
				"",
			].join("\n"),
		);
	});

	it("says that nothing changed, when the version rose only with the other packages", () => {
		const note = upgradeNote("@verstat/ui", "0.2.0", []);
		expect(note).toContain(
			"description: How a project moves to @verstat/ui 0.2.0 — nothing changed in this package in this version.",
		);
		expect(note).toContain(
			"\n# @verstat/ui 0.2.0\n\nNothing changed in this package in this version",
		);
		expect(note).toContain("Nothing to do.\n");
	});
});

describe("the changelog", () => {
	it("gets only the first line of a changeset, after its commit", async () => {
		const summary = `Fail on a document without a description.\n\n${NOTE}`;
		expect(await changelog.getReleaseLine({ summary, commit: "0123456789abcdef" })).toBe(
			"- 0123456: Fail on a document without a description.",
		);
		expect(await changelog.getReleaseLine({ summary })).toBe(
			"- Fail on a document without a description.",
		);
	});

	it("names a commit of the updated dependencies once, though it added several changesets", async () => {
		const dependencies = [
			{ name: "@verstat/i18n", newVersion: "0.1.2" },
			{ name: "@verstat/values", newVersion: "0.1.2" },
		];
		const line = await changelog.getDependencyReleaseLine(
			[
				{ summary: "The first release of i18n.", commit: "0123456789abcdef" },
				{ summary: "The first release of values.", commit: "0123456789abcdef" },
				{ summary: "A fix of values.", commit: "fedcba9876543210" },
			],
			dependencies,
		);
		expect(line).toBe(
			[
				"- Updated dependencies [0123456]",
				"- Updated dependencies [fedcba9]",
				"  - @verstat/i18n@0.1.2",
				"  - @verstat/values@0.1.2",
			].join("\n"),
		);
	});
});

describe("versioning the packages", () => {
	function repository(): string {
		const root = mkdtempSync(join(tmpdir(), "release-notes-"));
		roots.push(root);
		write(root, {
			"packages/method/package.json": manifest("@verstat/method", "0.1.0"),
			"packages/ui/package.json": manifest("@verstat/ui", "0.1.0"),
			"packages/local/package.json": manifest("@verstat/local", "0.1.0", { private: true }),
			".changeset/README.md": "# Changesets\n",
			".changeset/a.md": `---\n"@verstat/method": minor\n---\n\nFail on a document without a description.\n\n${NOTE}\n`,
		});
		return root;
	}

	/** Stands for the commands: `changeset version` raises the fixed group and deletes the changesets. */
	function recorder(root: string) {
		const commands: string[] = [];
		const run = (command: string, args: readonly string[]) => {
			commands.push([command, ...args].join(" "));
			if (args.join(" ") === "exec changeset version") {
				write(root, {
					"packages/method/package.json": manifest("@verstat/method", "0.2.0"),
					"packages/ui/package.json": manifest("@verstat/ui", "0.2.0"),
				});
				rmSync(join(root, ".changeset/a.md"));
			}
		};
		return { commands, run };
	}

	it("writes the upgrade note of each new version, builds the maps again, and stages the notes", () => {
		const root = repository();
		const { commands, run } = recorder(root);
		expect(versionPackages(root, run)).toEqual([
			"packages/method/docs/upgrades/0.2.0.md",
			"packages/ui/docs/upgrades/0.2.0.md",
		]);
		expect(readFileSync(join(root, "packages/method/docs/upgrades/0.2.0.md"), "utf8")).toContain(
			`## Fail on a document without a description.\n\n${NOTE}\n`,
		);
		expect(readFileSync(join(root, "packages/ui/docs/upgrades/0.2.0.md"), "utf8")).toContain(
			"Nothing changed in this package in this version",
		);
		expect(existsSync(join(root, "packages/local/docs"))).toBe(false);
		expect(commands).toEqual([
			"pnpm exec changeset version",
			"pnpm --filter @verstat/method build",
			"pnpm exec verstat map",
			"git add -- packages/method/docs/upgrades/0.2.0.md packages/ui/docs/upgrades/0.2.0.md",
		]);
	});

	it("versions nothing while a changeset has no note", () => {
		const root = repository();
		write(root, { ".changeset/b.md": '---\n"@verstat/ui": patch\n---\n\nFix a button.\n' });
		const { commands, run } = recorder(root);
		expect(() => versionPackages(root, run)).toThrow(
			/the changesets are not ready for a release:\n\.changeset\/b\.md:5 — the upgrade note has no \*\*What changes\.\*\*/,
		);
		expect(commands).toEqual([]);
	});

	it("doesn't write over an upgrade note that exists", () => {
		const root = repository();
		write(root, { "packages/ui/docs/upgrades/0.2.0.md": "# Written by hand\n" });
		const { run } = recorder(root);
		expect(() => versionPackages(root, run)).toThrow(
			"packages/ui/docs/upgrades/0.2.0.md exists already: the upgrade note of a version is written once, at its release",
		);
	});
});
