// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SUPPORTED_LANGUAGES } from "../../../i18n/config";
import { consoleErrors, expectClean, openPage } from "../../../testing/site-pages";

/**
 * The page of the rules of text has a line for every rule of `@verstat/i18n`, and none for a rule
 * the package doesn't have. The rules are read from their section of the document of the package,
 * by their names in bold, so a rule added to the document or taken out of it fails here until the
 * page follows. The wording of a line is the site's own, and is not compared.
 */

vi.setConfig({ testTimeout: 30_000 });

// A path, not `new URL(…, import.meta.url)`: in a test of the DOM, Vite turns that into an address
// of its server.
const DOCUMENT = resolve(import.meta.dirname, "../../../../../packages/i18n/docs/i18n.md");
const SECTION = "The rules of text";

/** A name as the page shows it: a name from code without its backticks, and no period at the end. */
function normalize(name: string): string {
	return name.replaceAll("`", "").replace(/\.$/, "").trim();
}

/** The names of the rules: the bold start of each item of their section of the document. */
function documentRules(): string[] {
	const text = readFileSync(DOCUMENT, "utf8");
	const section = text.split(/^## /m).find((part) => part.startsWith(`${SECTION}\n`));
	if (!section) throw new Error(`The document has no section "${SECTION}"`);

	return [...section.matchAll(/^- \*\*(.+?)\*\*/gm)].map((match) => normalize(match[1] ?? ""));
}

/** The rules the page shows: the name of each, and its line. */
function pageRules(): { names: string[]; lines: string[] } {
	const rules = Array.from(document.querySelectorAll("main article dl > div"));

	return {
		names: rules.map((rule) => normalize(rule.querySelector("dt")?.textContent ?? "")),
		lines: rules.map((rule) => rule.querySelector("dd")?.textContent?.trim() ?? ""),
	};
}

afterEach(() => {
	cleanup();
	consoleErrors.mockClear();
});

describe("the page of the rules of text", () => {
	it("finds the rules in the document of the package", () => {
		expect(documentRules().length).toBeGreaterThan(0);
	});

	it("has a rule for every rule of the document, and none the document lacks", async () => {
		await openPage("/i18n/rules", "en");

		expect(pageRules().names.sort()).toEqual(documentRules().sort());
	});

	it.each(SUPPORTED_LANGUAGES)("gives every rule its line in %s", async (language) => {
		await openPage("/i18n/rules", language);
		const { names, lines } = pageRules();

		expect(names).toHaveLength(documentRules().length);
		expect(lines.filter((line) => line === "")).toEqual([]);
		expectClean();
	});
});
