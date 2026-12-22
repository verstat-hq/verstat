import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { kitComponents } from "./structure";

/**
 * A stand links to the document of its component, so every component of the kit has its tab, and
 * every tab of a component its document, `packages/ui/docs/components/<tab>.md`: a component without
 * a stand would be a part of the release the site doesn't show.
 */

const documents = new URL("../../../packages/ui/docs/components/", import.meta.url);
const checklists = new URL("../../../docs/kit/manual-tests/", import.meta.url);

function namesIn(directory: URL): string[] {
	return readdirSync(directory)
		.filter((name) => name.endsWith(".md"))
		.map((name) => name.slice(0, -".md".length))
		.sort();
}

describe("the stands and the documents of the kit", () => {
	it("give every component of the kit a tab, and every tab a document", () => {
		expect([...kitComponents()].sort()).toEqual(namesIn(documents));
	});

	it("find a component for every checklist of manual testing", () => {
		expect(namesIn(checklists).filter((name) => !kitComponents().includes(name))).toEqual([]);
	});
});
