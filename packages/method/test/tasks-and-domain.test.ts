import { afterAll, describe, expect, it } from "vitest";
import { cleanup, doc, found, project, registry, run } from "./fixture.js";

afterAll(cleanup);

const TASK_HEADER = {
	type: "task",
	description: "A task.",
	branch: "main",
	snapshot: "main@abc1234 2026-01-01",
};

function task(checklist: string): string {
	return doc(
		TASK_HEADER,
		`# A task\n\n## Plan\n\n- [x] Done.\n\n<a id="before-deletion"></a>\n## Before deletion\n\n${checklist}\n`,
	);
}

describe("task directories", () => {
	it("pass while the checklist before deletion has an open item", async () => {
		const root = project({
			"work/2026-01-01-import/README.md": task(
				"- [x] Moved the reason.\n- [ ] Rewrite the references.",
			),
		});
		expect(found(await run(root), "tasks")).toEqual([]);
	});

	it("fail when every item of the checklist is closed, naming what refers to the directory", async () => {
		const root = project({
			"docs/ids.md": registry([
				"| `S` | `s` | steps | steps | [Import](../work/2026-01-01-import/README.md) | open |",
			]),
			"work/2026-01-01-import/README.md": task(
				'- [x] Moved the reason.\n\n<a id="s1"></a>**S1.** A step.',
			),
			"docs/guides/import.md": doc(
				{ type: "guide", description: "Import." },
				"# Import\n\n[The task](../../work/2026-01-01-import/README.md).\n",
			),
			"src/import.ts": "// follows S1\nexport const a = 1;\n",
		});
		expect(found(await run(root), "tasks")).toEqual([
			"work/2026-01-01-import/README.md:14 every item of the checklist before deletion is closed: delete work/2026-01-01-import/, after rewriting what refers to it — docs/guides/import.md:8, docs/ids.md:13, src/import.ts:1",
		]);
	});

	it("fail when a task has no checklist before deletion", async () => {
		const root = project({
			"work/2026-01-01-import/README.md": doc(TASK_HEADER, "# A task\n\n- [x] Done.\n"),
		});
		expect(found(await run(root), "tasks")).toEqual([
			'work/2026-01-01-import/README.md:1 the task has no checklist before deletion: a heading marked <a id="before-deletion"></a>, with an item for each reason that has to outlive the task',
		]);
	});

	it("can't lose a directory that something still refers to: the links break", async () => {
		const root = project({
			"docs/guides/import.md": doc(
				{ type: "guide", description: "Import." },
				"# Import\n\n[The task](../../work/2026-01-01-import/README.md).\n",
			),
		});
		expect(found(await run(root), "links")).toEqual([
			"docs/guides/import.md:8 the link [The task](../../work/2026-01-01-import/README.md) leads nowhere: there is no work/2026-01-01-import/README.md",
		]);
	});
});

const MODEL = [
	"# A pet",
	"",
	'<a id="attributes"></a>',
	"## Attributes",
	"",
	"| Field | Type | Required | Default | Rules | Status | Why |",
	"|---|---|---|---|---|---|---|",
	"| `name` | `text` | yes | none | — | implemented 2026-01-02 | Owners call pets by name. |",
	"| `chip` | `text` | conditional | none | when imported | rejected 2026-01-03 | Not every pet has one. |",
	"",
	'<a id="rules"></a>',
	"## Rules",
	"",
	"- A name is not empty.",
	"",
	'<a id="permissions"></a>',
	"## Permissions",
	"",
	'<a id="questions"></a>',
	"## Open questions",
	"",
	"| Number | Date | Question |",
	"|---|---|---|",
	'| **<a id="m_pet_1"></a>m_pet_1** | 2026-01-02 | Breeds? |',
	"",
	'<a id="decisions"></a>',
	"## Decisions",
	"",
	"| Number | Date | Decision | Why |",
	"|---|---|---|---|",
	'| **<a id="m_pet_2"></a>m_pet_2** | 2026-01-03 | No chip. | Rare. |',
	"",
].join("\n");

const CARD = {
	type: "domain",
	description: "A pet.",
	kind: "model",
	status: "approved",
	decided: "2026-01-02",
};

describe("domain cards", () => {
	it("pass when the header, the sections, the tables and the numbers keep their form", async () => {
		const root = project({
			"docs/domain/pet.md": doc(CARD, MODEL),
			"docs/guides/pets.md": doc(
				{ type: "guide", description: "Pets." },
				"# Pets\n\nAs m_pet_2 decided; [refines m_pet_1](../domain/pet.md#m_pet_1).\n",
			),
			"src/pet.ts": "// implements m_pet_2\nexport const pet = 1;\n",
		});
		const result = await run(root);
		expect(found(result, "domain")).toEqual([]);
		expect(found(result, "numbers")).toEqual([]);
	});

	it("fail when the header, a section or a row breaks the form", async () => {
		const broken = MODEL.replace('<a id="rules"></a>', "")
			.replace("| yes |", "| required |")
			.replace("rejected 2026-01-03", "dropped")
			.replace('<a id="m_pet_2"></a>m_pet_2', "2");
		const root = project({ "docs/domain/pet.md": doc({ ...CARD, decided: "none" }, broken) });
		expect(found(await run(root), "domain")).toEqual([
			"docs/domain/pet.md:1 a card with `status: approved` needs the date it was approved in `decided`",
			'docs/domain/pet.md:1 no section marked <a id="rules"></a>',
			"docs/domain/pet.md:16 `required` is not a key of whether a field is required: yes, no, conditional",
			"docs/domain/pet.md:17 `dropped` is not a status: one of proposed, discussing, approved, implemented, deferred, parked, rejected, and its date, YYYY-MM-DD",
			'docs/domain/pet.md:39 the row has no number: the anchor <a id="m_pet_<n>"></a> in its first cell',
		]);
	});

	it("fail when an enumeration has the section of a catalog, and on a number of another card", async () => {
		const enumeration = [
			"# Sizes",
			'<a id="values"></a>',
			"## Values",
			"",
			"| Value | Status | Why |",
			"|---|---|---|",
			"| `small` | approved 2026-01-02 | Most pets. |",
			'<a id="meanings"></a>',
			"## Meanings",
			'<a id="change-cost"></a>',
			"## Cost of a change",
			'<a id="questions"></a>',
			"## Open questions",
			"",
			"| Number | Date | Question |",
			"|---|---|---|",
			'| <a id="e_size_1"></a>e_size_1 | 2026-01-02 | Huge? |',
			'<a id="decisions"></a>',
			"## Decisions",
			"",
			"| Number | Date | Decision | Why |",
			"|---|---|---|---|",
			'| <a id="e_breed_2"></a>e_breed_2 | 2026-01-02 | Three sizes. | Enough. |',
		].join("\n");
		const root = project({
			"docs/domain/size.md": doc(
				{
					type: "domain",
					description: "Sizes.",
					kind: "enum",
					status: "proposed",
					decided: "none",
				},
				enumeration,
			),
		});
		const result = await run(root);
		expect(found(result, "domain")).toEqual([
			"docs/domain/size.md:16 only a catalog has a section of meanings: set `kind: catalog`, or remove the section",
			'docs/domain/size.md:31 the row has no number: the anchor <a id="e_size_<n>"></a> in its first cell',
		]);
		expect(found(result, "numbers")).toEqual([
			"docs/domain/size.md:31 e_breed_2 is declared outside its card: a card numbers its own items, as e_<card>_<n>",
		]);
	});

	it("fail on a number that the card doesn't have", async () => {
		const root = project({
			"docs/domain/pet.md": doc(CARD, MODEL),
			"src/pet.ts": "// implements m_pet_7\nexport const pet = 1;\n",
		});
		expect(found(await run(root), "numbers")).toEqual([
			"src/pet.ts:1 m_pet_7 is not an item of docs/domain/pet.md",
		]);
	});
});
