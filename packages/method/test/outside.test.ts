import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { all, BASE, cleanup, doc, type Files, found, git, project, run, write } from "./fixture.js";

afterAll(cleanup);

/**
 * Paths out of the project. A worktree may lie inside the main copy, as `.claude/worktrees/<name>`
 * does, and there `../../../docs/` is the documentation of the main copy: the files are in place on
 * this machine, and in a clone of the same commit they are not.
 */

const OUT = "../../../docs/money.md";

/** A project with one path out of it in every place the check reads paths from. */
const FILES: Files = {
	".gitignore": "node_modules/\n.claude/\n",
	"AGENTS.md": `${BASE["AGENTS.md"]}@${OUT}\n\nMoney: \`${OUT}\`.\n`,
	"docs/money.md": doc({ type: "guide", description: "Money." }, "# Money\n\n## Rounding\n"),
	"docs/links.md": doc(
		{
			type: "reference",
			description: "Links.",
			related: `[${OUT}]`,
			code: "[../../../src/]",
		},
		`# Links\n\n[Money](../${OUT}), [rounding](../${OUT}#rounding), [from the root](/${OUT}).\n`,
	),
	"docs/old.md": doc(
		{
			type: "decision",
			description: "The old one.",
			status: "superseded",
			"superseded-by": OUT,
		},
		"# Old\n",
	),
	"docs/rule.md": doc({ type: "rule", description: "A rule." }, `# A rule\n\nSee \`${OUT}\`.\n`),
	".agents/skills/money/SKILL.md": `# Money\n\n[Money](../../../${OUT})\n`,
	"src/money.ts": `// The rules: ${OUT}#rounding\nexport const zero = 0;\n`,
};

const LEADS_OUT =
	"leads out of the project, to what is on this machine and not in another copy of the project. If it has a `../` too many, correct the path; if it means a neighboring repository, name the repository instead, or leave the path while this is only a warning";
const NOT_THERE = "which doesn't exist; paths in a header are written from the project root";

/** The places of these paths, where the files are there and where they are not. */
const PLACES = [
	{
		check: "links",
		there: [
			`.agents/skills/money/SKILL.md:3 the link [Money](../../../${OUT}) ${LEADS_OUT}`,
			`docs/links.md:10 the link [Money](../${OUT}) ${LEADS_OUT}`,
			`docs/links.md:10 the link [rounding](../${OUT}#rounding) ${LEADS_OUT}`,
			`docs/links.md:10 the link [from the root](/${OUT}) ${LEADS_OUT}`,
			`src/money.ts:1 ${OUT} in the comment ${LEADS_OUT}`,
		],
		apart: [
			`.agents/skills/money/SKILL.md:3 the link [Money](../../../${OUT}) leads nowhere: there is no ${OUT}`,
			`docs/links.md:10 the link [Money](../${OUT}) leads nowhere: there is no ${OUT}`,
			`docs/links.md:10 the link [rounding](../${OUT}#rounding) leads nowhere: there is no ${OUT}`,
			`docs/links.md:10 the link [from the root](/${OUT}) leads nowhere: there is no ${OUT}`,
			`src/money.ts:1 the comment names ${OUT}, which doesn't exist; a path in a comment is written from the project root`,
		],
	},
	{
		check: "headers",
		there: [
			`docs/links.md:4 ${OUT} in \`related\` ${LEADS_OUT}`,
			`docs/links.md:5 ../../../src/ in \`code\` ${LEADS_OUT}`,
			`docs/old.md:5 ${OUT} in \`superseded-by\` ${LEADS_OUT}`,
		],
		apart: [
			`docs/links.md:4 \`related\` names ${OUT}, ${NOT_THERE}`,
			`docs/links.md:5 \`code\` names ../../../src/, ${NOT_THERE}`,
			`docs/old.md:5 \`superseded-by\` names ${OUT}, ${NOT_THERE}`,
		],
	},
	{
		check: "rule-paths",
		there: [`AGENTS.md:7 \`${OUT}\` ${LEADS_OUT}`, `docs/rule.md:8 \`${OUT}\` ${LEADS_OUT}`],
		apart: [`AGENTS.md:7 \`${OUT}\` doesn't exist`, `docs/rule.md:8 \`${OUT}\` doesn't exist`],
	},
	{
		check: "imports",
		there: [`AGENTS.md:5 the import @${OUT} ${LEADS_OUT}`],
		apart: [`AGENTS.md:5 the import @${OUT} leads nowhere`],
	},
];

/** The main copy, and a worktree of it inside it, with the method installed in both. */
function nested(files: Files): string {
	const main = project(files, { git: true });
	const root = join(main, ".claude", "worktrees", "copy");
	git(main, ["worktree", "add", "--quiet", "-b", "copy", root]);
	const installed = Object.entries(BASE).filter(([path]) => path.startsWith("node_modules/"));
	write(root, Object.fromEntries(installed));
	return root;
}

describe("a path that leads out of the project", () => {
	it("is warned of where a file is there, as in a worktree inside the main copy, and the check passes", async () => {
		const result = await run(nested(FILES));
		for (const { check, there } of PLACES) {
			expect(found(result, check, "warning")).toEqual(there);
		}
		expect(result.problems.filter((problem) => problem.level !== "warning")).toEqual([]);
	});

	it("fails where nothing is there, as in a clone of the same commit", async () => {
		const result = await run(project(FILES));
		for (const { check, apart } of PLACES) {
			expect(found(result, check)).toEqual(apart);
			expect(found(result, check, "warning")).toEqual([]);
		}
	});

	it("still fails on an anchor that the file outside doesn't have", async () => {
		const root = nested({ ...FILES, "src/money.ts": `// ${OUT}#taxes\n` });
		expect(found(await run(root), "links")).toEqual([
			`src/money.ts:1 the comment names ${OUT}#taxes, and ${OUT} has no such anchor`,
		]);
	});

	it("is warned of when it comes back into the project by the name of its directory", async () => {
		const root = project();
		const name = root.split("/").at(-1);
		write(root, { "src/money.ts": `// ../${name}/docs/ids.md\n` });
		expect(all(await run(root))).toEqual([
			`warning [links] src/money.ts:1 ../${name}/docs/ids.md in the comment ${LEADS_OUT}`,
		]);
	});

	it("is not a path that goes up and stays inside, nor a name that starts with two dots", async () => {
		const root = project({
			"docs/guides/money.md": doc(
				{
					type: "guide",
					description: "Money.",
					related: "[docs/../README.md, docs/..notes/a.md]",
				},
				"# Money\n\n[Read me](../../README.md), [notes](../..notes/a.md)\n",
			),
			"docs/..notes/a.md": doc({ type: "guide", description: "Notes." }, "# Notes\n"),
			"..drafts/a.md": doc({ type: "guide", description: "A draft." }, "# A draft\n"),
			"AGENTS.md": `${BASE["AGENTS.md"]}\nSee \`docs/../README.md\` and \`..drafts/a.md\`.\n`,
			"src/money.ts": "// docs/../README.md\n",
		});
		expect(all(await run(root))).toEqual([]);
	});
});
