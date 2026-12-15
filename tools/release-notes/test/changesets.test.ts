import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { parseChangeset, readChangesets } from "../src/changesets.ts";

const NOTE = [
	"**What changes.** `verstat check` fails on a document without a description.",
	"",
	"**Where to find it.** Every project: `verstat check` names each such document.",
	"",
	"**What to do.**",
	"",
	"1. Run `verstat check`.",
	"2. Give each document it names a description.",
	"",
	"**How to check.** `verstat check` passes.",
].join("\n");

function changeset(body: string, header = '"@verstat/method": minor'): string {
	return `---\n${header}\n---\n\n${body}\n`;
}

const problems = (text: string) =>
	parseChangeset(".changeset/a.md", text).problems.map(
		(problem) => `${problem.line} ${problem.message}`,
	);

describe("a changeset", () => {
	it("passes with a first line for the changelog and the four parts of its note", () => {
		const { changeset: parsed, problems: found } = parseChangeset(
			".changeset/a.md",
			changeset(
				`Fail on a document without a description.\n\n${NOTE}`,
				'"@verstat/method": minor\n"@verstat/ui": patch',
			),
		);
		expect(found).toEqual([]);
		expect(parsed?.releases).toEqual([
			{ name: "@verstat/method", bump: "minor" },
			{ name: "@verstat/ui", bump: "patch" },
		]);
		expect(parsed?.summary).toBe("Fail on a document without a description.");
		expect(parsed?.note).toBe(NOTE);
	});

	it("passes when there is nothing to do or to check, said so", () => {
		const note =
			"**What changes.** A wrong word in a message.\n**Where to find it.** Nowhere in a project.\n**What to do.** Nothing.\n**How to check.** Nothing.";
		expect(problems(changeset(`Fix a message.\n\n${note}`))).toEqual([]);
	});

	it("fails without a note, naming each missing part", () => {
		expect(problems(changeset("Fail on a document without a description."))).toEqual([
			"5 the upgrade note has no **What changes.**: what changes for a project",
			"5 the upgrade note has no **Where to find it.**: which projects it concerns, and how to find each place in a project: an import, a component, a setting",
			"5 the upgrade note has no **What to do.**: the steps in order, a script for an edit across many files, or Nothing.",
			"5 the upgrade note has no **How to check.**: what to check at each place, and with what: a test, a screen in the browser",
		]);
	});

	it("fails on an empty part, a part given twice, parts out of order, and text under the first line", () => {
		const note = [
			"More of the first line.",
			"**What changes.** Something.",
			"**What to do.**",
			"**Where to find it.** Everywhere.",
			"**How to check.** Run the tests.",
			"**How to check.** Again.",
		].join("\n");
		expect(problems(changeset(`Change something.\n${note}`))).toEqual([
			"11 **How to check.** is given twice",
			"9 the parts of the note go in this order: **What changes.**, **Where to find it.**, **What to do.**, **How to check.**",
			"6 only the first line goes into the changelog: the note starts right under it, with **What changes.**",
			'8 **What to do.** is empty: write it, or "Nothing." where there is nothing to do or to check',
		]);
	});

	it("fails on a relative link, which breaks when the note is read through node_modules", () => {
		const note = NOTE.replace(
			"Every project:",
			"Every project, as [the rule](../rules/gate.md) says:",
		);
		expect(problems(changeset(`Change something.\n\n${note}`))).toEqual([
			"9 a relative link breaks when the note is read through node_modules: write the path from the project root, such as `node_modules/@verstat/method/docs/update.md`",
		]);
	});

	it("fails on a header it can't read, and on a first line that is a part of the note", () => {
		expect(problems(changeset(`Change.\n\n${NOTE}`, '"@verstat/method": huge'))).toEqual([
			"2 `huge` is not the size of a change: patch, minor or major",
		]);
		expect(problems(changeset(`Change.\n\n${NOTE}`, "@verstat/method minor"))).toEqual([
			'2 a line of the header names a package and the size of its change: "@verstat/method": patch',
		]);
		expect(problems("Change.\n")).toEqual([
			"1 a changeset starts with a header between two `---` lines: run `pnpm changeset`",
		]);
		expect(problems(changeset(NOTE))).toEqual([
			"5 the first line of the text goes into the changelog: say in one line what changes, and write the upgrade note under it",
		]);
	});

	it("needs no note when it releases nothing", () => {
		expect(problems("---\n---\n")).toEqual([]);
	});
});

describe("the changesets of a repository", () => {
	const root = mkdtempSync(join(tmpdir(), "release-notes-"));
	afterAll(() => rmSync(root, { recursive: true, force: true }));

	it("are the Markdown files of .changeset, but its README", () => {
		mkdirSync(join(root, ".changeset"));
		writeFileSync(join(root, ".changeset", "README.md"), "# Changesets\n");
		writeFileSync(join(root, ".changeset", "config.json"), "{}\n");
		writeFileSync(join(root, ".changeset", "b.md"), changeset("Change b."));
		writeFileSync(join(root, ".changeset", "a.md"), changeset(`Change a.\n\n${NOTE}`));
		const { changesets, problems: found } = readChangesets(root);
		expect(changesets.map((parsed) => parsed.file)).toEqual([".changeset/a.md"]);
		expect(found.map((problem) => problem.file)).toEqual([
			".changeset/b.md",
			".changeset/b.md",
			".changeset/b.md",
			".changeset/b.md",
		]);
	});
});
