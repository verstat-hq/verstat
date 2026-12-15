import { afterAll, describe, expect, it } from "vitest";
import { all, cleanup, doc, found, project, run, write } from "./fixture.js";

afterAll(cleanup);

describe("a project connected to Verstat", () => {
	it("passes every check", async () => {
		expect(all(await run(project()))).toEqual([]);
	});
});

describe("headers", () => {
	it("pass when every document has its type, its description and the fields of its type", async () => {
		const root = project({
			"docs/decisions/0001-money.md": doc({
				type: "decision",
				description: "Money.",
				status: "accepted",
				date: "2026-01-02",
			}),
			"docs/architecture/money.md": doc({
				type: "reference",
				description: "Money.",
				code: "[src/money.ts]",
			}),
			"src/money.ts": "export const money = 1;\n",
			"docs/research/interviews.md": doc({
				type: "research",
				description: "Interviews.",
				date: "2026-01-03",
			}),
			"docs/guides/old.md": doc(
				{ type: "guide", description: "Old.", status: "outdated" },
				"# Old\n",
			),
			"work/2026-01-01-task/README.md": doc(
				{
					type: "task",
					description: "A task.",
					branch: "main",
					snapshot: "main@abc1234 2026-01-01",
				},
				'# A task\n\n<a id="before-deletion"></a>\n## Before deletion\n\n- [ ] Move the reasons.\n',
			),
		});
		expect(found(await run(root), "headers")).toEqual([]);
	});

	it("fail when a document has no header, no type or no description", async () => {
		const root = project({
			"docs/none.md": "# No header\n",
			"docs/no-type.md": doc({ description: "No type." }),
			"docs/no-description.md": doc({ type: "guide" }),
			"docs/wrong-type.md": doc({ type: "note", description: "A note." }),
			"docs/broken.md": "---\ntype: guide\ndescription: Two: colons.\n---\n",
		});
		expect(found(await run(root), "headers")).toEqual([
			"docs/broken.md:1 the header is not valid YAML: Nested mappings are not allowed in compact mappings at line 2, column 14:",
			"docs/no-description.md:1 the header has no `description`: what the document is about and when to read it",
			"docs/no-type.md:1 the header has no `type`",
			"docs/none.md:1 no header: a document starts with a header between two `---` lines, with `type` and `description`",
			"docs/wrong-type.md:2 `type: note` is not a type of document; the types: rule, guide, decision, reference, module, layer, component, domain, task, research, registry, map",
		]);
	});

	it("fail when a document lacks a field its type requires", async () => {
		const root = project({
			"docs/decision.md": doc({ type: "decision", description: "No status." }),
			"docs/superseded.md": doc({
				type: "decision",
				description: "Replaced.",
				status: "superseded",
			}),
			"docs/reference.md": doc({ type: "reference", description: "No code." }),
			"docs/research.md": doc({ type: "research", description: "No date." }),
			"docs/guide.md": doc({ type: "guide", description: "A status.", status: "accepted" }),
			"work/2026-01-01-task/README.md": doc(
				{ type: "task", description: "No branch.", snapshot: "main" },
				'<a id="before-deletion"></a>\n## Before deletion\n',
			),
		});
		expect(found(await run(root), "headers")).toEqual([
			"docs/decision.md:1 a decision needs `status`: proposed, accepted, rejected, superseded, outdated",
			"docs/guide.md:4 `status: accepted`: outside a decision and a domain card, the only status is `outdated`",
			"docs/reference.md:1 a reference needs `code`: the files and directories of code it describes",
			"docs/research.md:1 a research needs `date`: when it was done, YYYY-MM-DD",
			"docs/superseded.md:4 a superseded decision needs `superseded-by`: the decision that replaced it",
			"work/2026-01-01-task/README.md:1 a task needs `branch`: the branch it works in",
			"work/2026-01-01-task/README.md:4 a task needs `snapshot`: the state it started from, `<branch>@<commit> <YYYY-MM-DD>`",
		]);
	});

	it("fail when a path in a header doesn't exist", async () => {
		const root = project({
			"docs/a.md": doc({
				type: "guide",
				description: "A.",
				related: "[docs/b.md, docs/missing.md]",
				prerequisites: "[src/]",
			}),
			"docs/b.md": doc({ type: "guide", description: "B.", related: "[docs/a.md]" }),
		});
		expect(found(await run(root), "headers")).toEqual([
			"docs/a.md:4 `related` names docs/missing.md, which doesn't exist; paths in a header are written from the project root",
			"docs/a.md:5 `prerequisites` names src/, which doesn't exist; paths in a header are written from the project root",
		]);
	});
});

describe("the map", () => {
	it("passes when it was built from the current headers", async () => {
		expect(
			found(
				await run(project({ "docs/guides/a.md": doc({ type: "guide", description: "A." }) })),
				"map",
			),
		).toEqual([]);
	});

	it("fails when a description changed after the map was built", async () => {
		const root = project({ "docs/guides/a.md": doc({ type: "guide", description: "A." }) });
		write(root, { "docs/guides/a.md": doc({ type: "guide", description: "A, reworded." }) });
		expect(found(await run(root), "map")).toEqual([
			"docs/guides/MAP.md the map is behind the headers, or was edited by hand: run `verstat map`, and commit the result with your change",
		]);
	});

	it("fails when a document is not on it, or when a map is missing", async () => {
		const root = project();
		write(root, {
			"docs/a.md": doc({ type: "guide", description: "A." }),
			"work/2026-01-01-x/notes.md": doc({
				type: "research",
				description: "Notes.",
				date: "2026-01-01",
			}),
		});
		expect(found(await run(root), "map")).toEqual([
			"docs/MAP.md the map is behind the headers, or was edited by hand: run `verstat map`, and commit the result with your change",
			"work/MAP.md the map doesn't exist: run `verstat map`",
		]);
	});

	it("fails on the map of a section that has no documents left", async () => {
		const root = project({ "docs/guides/a.md": doc({ type: "guide", description: "A." }) });
		write(root, { "docs/guides/a.md": null });
		const result = await run(root);
		expect(found(result, "map")).toContain(
			"docs/guides/MAP.md a map at a place where no map belongs any more: its section has no documents; `verstat map` removes it",
		);
	});

	it("fails on a document of the type map that verstat map doesn't build", async () => {
		const root = project({
			"docs/guides/index.md": doc({ type: "map", description: "A map by hand." }),
		});
		expect(found(await run(root), "map")).toContain(
			"docs/guides/index.md:1 `type: map` is only for the maps that `verstat map` builds: the root map, and `MAP.md` of a section",
		);
	});

	it("leaves out instruction files, skills and the files of map.exclude", async () => {
		const root = project({
			"verstat.config.json": JSON.stringify({ map: { exclude: ["CHANGELOG.md", "notes/**"] } }),
			"CHANGELOG.md": "# Changelog\n",
			"notes/draft.md": "# A draft\n",
			"packages/app/AGENTS.md": "# Rules of the app\n",
			".claude/skills/deploy/SKILL.md": "---\nname: deploy\ndescription: Deploys.\n---\n",
			".claude/skills/deploy/reference.md": "# How\n",
		});
		const result = await run(root);
		expect(all(result)).toEqual([]);
		expect(result.counts).toMatchObject({ documents: 2, instructions: 3, skills: 2 });
	});

	it("leaves out node_modules, also where git doesn't ignore it", async () => {
		const root = project(
			{ ".gitignore": "", "node_modules/x/README.md": "# A dependency\n" },
			{ git: true },
		);
		expect(all(await run(root))).toEqual([]);
	});

	it("leaves out the files that git ignores", async () => {
		const root = project(
			{ ".gitignore": "node_modules/\ncoverage/\n", "coverage/report.md": "# Coverage\n" },
			{ git: true },
		);
		expect(all(await run(root))).toEqual([]);
	});
});

describe("links", () => {
	it("pass when every link and anchor resolves", async () => {
		const root = project({
			"docs/a.md": doc(
				{ type: "guide", description: "A." },
				[
					"# A",
					"",
					"## How it works",
					"",
					'<a id="r1"></a>A place.',
					"",
					"[B](b.md), [its part](b.md#the-part), [here](#how-it-works), [the place](#r1),",
					"[the root](../README.md), [a directory](../docs), [a site](https://example.com/x.md).",
					"",
					"[ref]: b.md#the-part",
				].join("\n"),
			),
			"docs/b.md": doc({ type: "guide", description: "B." }, "# B\n\n## The part\n"),
		});
		const result = await run(root);
		expect(found(result, "links")).toEqual([]);
	});

	it("fail when a link leads nowhere, or to a missing anchor", async () => {
		const root = project({
			"docs/a.md": doc(
				{ type: "guide", description: "A." },
				"# A\n\n[gone](gone.md) and [renamed](b.md#old-heading) and [self](#nowhere)\n",
			),
			"docs/b.md": doc({ type: "guide", description: "B." }, "# B\n\n## New heading\n"),
		});
		expect(found(await run(root), "links")).toEqual([
			"docs/a.md:8 the link [gone](gone.md) leads nowhere: there is no docs/gone.md",
			"docs/a.md:8 the link [renamed](b.md#old-heading) leads to docs/b.md, which has no anchor #old-heading",
			"docs/a.md:8 the link [self](#nowhere) leads to docs/a.md, which has no anchor #nowhere",
		]);
	});

	it("skip examples: links in backticks, in code blocks and in HTML comments", async () => {
		const root = project({
			"docs/a.md": doc(
				{ type: "guide", description: "A." },
				"# A\n\n`[x](gone.md)`\n\n```markdown\n[x](gone.md)\n```\n\n<!-- [x](gone.md) -->\n",
			),
		});
		expect(found(await run(root), "links")).toEqual([]);
	});

	it("check paths to documents in comments of code", async () => {
		const root = project({
			"docs/a.md": doc({ type: "guide", description: "A." }, "# A\n\n## Rounding\n"),
			"src/a.ts": [
				"// docs/a.md#rounding explains this.",
				'const url = "https://example.com/docs/gone.md"; // see https://example.com/docs/gone.md',
				'const path = "docs/gone.md";',
				"/* docs/gone.md */",
				"// docs/a.md#gone",
			].join("\n"),
			"scripts/run.py": "# docs/missing.md\nprint('docs/missing.md')\n",
		});
		expect(found(await run(root), "links")).toEqual([
			"scripts/run.py:1 the comment names docs/missing.md, which doesn't exist; a path in a comment is written from the project root",
			"src/a.ts:4 the comment names docs/gone.md, which doesn't exist; a path in a comment is written from the project root",
			"src/a.ts:5 the comment names docs/a.md#gone, and docs/a.md has no such anchor",
		]);
	});
});

describe("marks of outdated content", () => {
	const marked = [
		"# Old",
		"",
		"## First",
		"",
		"> [!OUTDATED] 2026-01-01, replaced.",
		"",
		"### Inner",
		"> [!OUTDATED] 2026-01-01, replaced.",
	];

	it("pass when every section of an outdated document has a marker", async () => {
		const root = project({
			"docs/guides/old.md": doc(
				{ type: "guide", description: "Old.", status: "outdated" },
				marked.join("\n"),
			),
		});
		expect(found(await run(root), "outdated")).toEqual([]);
	});

	it("fail when a section of an outdated or superseded document has none", async () => {
		const root = project({
			"docs/guides/old.md": doc(
				{ type: "guide", description: "Old.", status: "outdated" },
				[...marked, "", "## Last", "", "Text."].join("\n"),
			),
			"docs/decisions/0001-old.md": doc(
				{
					type: "decision",
					description: "Old.",
					status: "superseded",
					"superseded-by": "docs/decisions/0002-new.md",
				},
				"# Old\n\n## Context\n\nText.\n",
			),
			"docs/decisions/0002-new.md": doc({
				type: "decision",
				description: "New.",
				status: "accepted",
			}),
		});
		expect(found(await run(root), "outdated")).toEqual([
			"docs/decisions/0001-old.md:10 the document is `superseded`, and this section has no `> [!OUTDATED]` marker right under its heading",
			"docs/guides/old.md:16 the document is `outdated`, and this section has no `> [!OUTDATED]` marker right under its heading",
		]);
	});
});
