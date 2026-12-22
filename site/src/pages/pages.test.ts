import { readdirSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * No page of the site is pending: a release goes out with every page of its structure written. The
 * pages point to `PendingPage` while they are being written; this test fails while one does.
 */

const pages = new URL("./", import.meta.url);

function indexFiles(directory: URL): string[] {
	return readdirSync(directory).flatMap((name) => {
		const path = new URL(name, directory);
		if (statSync(path).isDirectory()) return indexFiles(new URL(`${name}/`, directory));
		return name === "index.ts" ? [path.pathname] : [];
	});
}

describe("the pages of the site", () => {
	it("are all written: no module points to the pending page", () => {
		const pending = indexFiles(pages).filter((file) =>
			readFileSync(file, "utf8").includes("PendingPage"),
		);

		expect(pending.map((file) => file.slice(file.indexOf("/pages/") + 1))).toEqual([]);
	});
});
