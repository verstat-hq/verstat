import { afterAll, describe, expect, it } from "vitest";
import { cleanup, commit, doc, found, project, run, write } from "./fixture.js";

afterAll(cleanup);

const REFERENCE = doc({
	type: "reference",
	description: "Money.",
	code: "[src/money.ts, src/rounding/]",
});
const FILES = {
	"docs/architecture/money.md": REFERENCE,
	"src/money.ts": "export const money = 1;\n",
	"src/rounding/half-up.ts": "export const halfUp = 1;\n",
};

describe("freshness", () => {
	it("is quiet when the document changed after its code", async () => {
		const root = project(FILES, { git: true });
		write(root, { "src/money.ts": "export const money = 2;\n" });
		commit(root, "2026-02-01T00:00:00Z");
		write(root, { "docs/architecture/money.md": `${REFERENCE}\nUpdated.\n` });
		commit(root, "2026-03-01T00:00:00Z");
		expect(found(await run(root), "freshness", "warning")).toEqual([]);
	});

	it("warns, without failing, when the code changed after the document", async () => {
		const root = project(FILES, { git: true });
		write(root, {
			"src/money.ts": "export const money = 2;\n",
			"src/rounding/half-up.ts": "export const halfUp = 2;\n",
		});
		commit(root, "2026-02-01T00:00:00Z");
		const result = await run(root);
		expect(found(result, "freshness", "warning")).toEqual([
			"docs/architecture/money.md src/money.ts changed after the document: its last commit is of 2026-02-01, the document's of 2026-01-01",
			"docs/architecture/money.md src/rounding/ changed after the document: its last commit is of 2026-02-01, the document's of 2026-01-01",
		]);
		expect(result.problems.filter((problem) => problem.level === "error")).toEqual([]);
	});

	it("doesn't count changes that are not committed", async () => {
		const root = project(FILES, { git: true });
		write(root, { "src/money.ts": "export const money = 3;\n" });
		expect(found(await run(root), "freshness", "warning")).toEqual([]);
	});
});
