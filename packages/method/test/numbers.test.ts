import { afterAll, describe, expect, it } from "vitest";
import { cleanup, doc, found, project, RELATIONS, registry, run } from "./fixture.js";

afterAll(cleanup);

const REQUIREMENTS = registry([
	"| `R` | `r` | requirements | requirements | [Requirements](requirements.md) | open |",
]);
const LIST = doc(
	{ type: "reference", description: "Requirements.", code: "[src/]" },
	'# Requirements\n\n<a id="r1"></a>**R1.** Import files.\n\n<a id="r2"></a>**R2.** Export them.\n',
);

describe("numbers and relations", () => {
	it("pass when every number is declared by its list and every relation is in the registry", async () => {
		const root = project({
			"docs/ids.md": REQUIREMENTS,
			"docs/requirements.md": LIST,
			"docs/guides/import.md": doc(
				{ type: "guide", description: "Import." },
				"# Import\n\n[implements R1](../requirements.md#r1), [R2](../requirements.md#r2), and R2 again; `R9` is an example.\n",
			),
			"src/import.ts":
				"// implements R1: files are imported.\nexport const r9 = 'R9 is not a comment';\n",
		});
		expect(found(await run(root), "numbers")).toEqual([]);
	});

	it("fail when a number points to an item that doesn't exist", async () => {
		const root = project({
			"docs/ids.md": REQUIREMENTS,
			"docs/requirements.md": LIST,
			"docs/guides/import.md": doc(
				{ type: "guide", description: "Import." },
				"# Import\n\nSee R3.\n",
			),
			"src/import.ts": "export const a = 1; // verifies R4\n",
		});
		expect(found(await run(root), "numbers")).toEqual([
			"docs/guides/import.md:8 R3 is not an item of docs/requirements.md",
			"src/import.ts:1 R4 is not an item of docs/requirements.md",
		]);
	});

	it("fail on an anchor of an item whose prefix is not in the registry, or outside its list", async () => {
		const root = project({
			"docs/ids.md": REQUIREMENTS,
			"docs/requirements.md": LIST,
			"docs/guides/import.md": doc(
				{ type: "guide", description: "Import." },
				'# Import\n\n<a id="q1"></a>A question.\n\n<a id="r5"></a>A requirement out of place.\n',
			),
		});
		expect(found(await run(root), "numbers")).toEqual([
			'docs/guides/import.md:8 <a id="q1"> has the form of an item\'s anchor, but `q` is not the anchor form of a prefix in the registry',
			"docs/guides/import.md:10 R5 is declared outside its list: the owner of R is docs/requirements.md",
		]);
	});

	it("fail on a word of a relation that is not in the registry", async () => {
		const root = project({
			"docs/ids.md": REQUIREMENTS,
			"docs/requirements.md": LIST,
			"docs/guides/import.md": doc(
				{ type: "guide", description: "Import." },
				"# Import\n\n[covers R1](../requirements.md#r1)\n",
			),
		});
		expect(found(await run(root), "numbers")).toEqual([
			'docs/guides/import.md:8 "covers" is not a relation in the registry; the relations: implements, verifies, follows from, source, refines, supersedes, contradicts, illustrates, blocks',
		]);
	});

	it("read the relations in the language of the documentation", async () => {
		const words = RELATIONS.map((row) => row.replace("| implements |", "| реализует |"));
		const root = project({
			"docs/ids.md": registry(
				["| `Тр` | `tr` | требования | требования | [Требования](requirements.md) | open |"],
				words,
			),
			"docs/requirements.md": doc(
				{ type: "guide", description: "Требования." },
				'# Требования\n\n<a id="tr1"></a>**Тр1.** Импорт.\n',
			),
			"docs/guides/import.md": doc(
				{ type: "guide", description: "Импорт." },
				"# Импорт\n\n[реализует Тр1](../requirements.md#tr1), Тр1; Тр2 нет.\n",
			),
		});
		expect(found(await run(root), "numbers")).toEqual([
			"docs/guides/import.md:8 Тр2 is not an item of docs/requirements.md",
		]);
	});

	it("fail on a new item of a retired list", async () => {
		const root = project({
			"docs/ids.md": registry(["| `T` | `t` | tasks | steps | the task was closed | retired |"]),
			"docs/guides/a.md": doc(
				{ type: "guide", description: "A." },
				'# A\n\n<a id="t1"></a>A step. T7 is an old number.\n',
			),
		});
		expect(found(await run(root), "numbers")).toEqual([
			"docs/guides/a.md:8 the list of T is retired: its prefix is not given out again",
		]);
	});

	it("fail without a registry, or with a registry that misses a relation", async () => {
		expect(found(await run(project({ "docs/ids.md": null })), "numbers")).toEqual([
			" the project has no registry of item numbers: a document with `type: registry`, by default docs/ids.md",
		]);
		const root = project({ "docs/ids.md": registry([], RELATIONS.slice(1)) });
		expect(found(await run(root), "numbers")).toEqual([
			"docs/ids.md:14 the relation `implements` has no row in the registry",
		]);
	});

	it("fail on a row of prefixes that can't be read", async () => {
		const root = project({
			"docs/ids.md": registry([
				"| `r` | `R1` | requirements | requirements | none | maybe |",
				"| `S` | `s` |",
			]),
		});
		expect(found(await run(root), "numbers")).toEqual([
			"docs/ids.md:13 `r` is not a prefix: a capital letter, optionally followed by one lowercase letter",
			"docs/ids.md:13 `R1` is not an anchor form: one to three lowercase ASCII letters",
			"docs/ids.md:13 the status of r is `maybe`; a status is `open` or `retired`",
			"docs/ids.md:14 a row of prefixes has 2 cells; it needs 6: the prefix, its anchor form, the subject, the kind, the owner, the status",
		]);
	});
});
