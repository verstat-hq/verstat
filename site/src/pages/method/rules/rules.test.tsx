// @vitest-environment happy-dom
import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import DIGEST from "../../../../../packages/method/AGENTS.md?raw";
import { SUPPORTED_LANGUAGES } from "../../../i18n/config";
import en from "../../../i18n/locales/en/methodRules.json";
import uk from "../../../i18n/locales/uk/methodRules.json";
import { consoleErrors, openPage } from "../../../testing/site-pages";
import { RULES } from "./rules";

/**
 * The rules on the page against the digest of the method: every section of the digest names the
 * file of its rule in its line `Full text: …`, and the page has a line for each of those files and
 * for no other. The wording is the site's own, and is not compared.
 */

vi.setConfig({ testTimeout: 30_000 });

const FULL_TEXT = /^Full text: `node_modules\/@verstat\/method\/docs\/rules\/([^`/]+)\.md`$/m;

/** The sections of a digest, `## <name>`, each with the file its line `Full text: …` names. */
function digestRules(digest: string): { heading: string; file: string | undefined }[] {
	return digest
		.split(/^## /m)
		.slice(1)
		.map((section) => ({
			heading: section.slice(0, section.indexOf("\n")),
			file: FULL_TEXT.exec(section)?.[1],
		}));
}

const sections = digestRules(DIGEST);
const digestFiles = sections.flatMap((section) => (section.file ? [section.file] : [])).sort();
const dictionaries = { en, uk };

afterEach(() => {
	cleanup();
	consoleErrors.mockClear();
});

describe("the rules of the method on the site", () => {
	it("are read from every section of the digest", () => {
		expect(sections.length).toBeGreaterThan(0);
		expect(sections.filter((section) => !section.file).map((section) => section.heading)).toEqual(
			[],
		);
	});

	it("are the rules of the digest, every one and no other", () => {
		expect(RULES.map((rule) => rule.file).sort()).toEqual(digestFiles);
	});

	it.each(Object.entries(dictionaries))("have a name and a line each in %s", (_, dictionary) => {
		const missing = RULES.filter((rule) => {
			const entry = dictionary.rules.list[rule.key];
			return !entry?.name.trim() || !entry?.line.trim();
		}).map((rule) => rule.key);

		expect(missing).toEqual([]);
	});

	it.each(SUPPORTED_LANGUAGES)(
		"are on the page in %s, each with its full text",
		async (language) => {
			await openPage("/method/rules", language);

			const shown = Array.from(
				document.querySelectorAll<HTMLAnchorElement>(
					'main a[href*="/packages/method/docs/rules/"]',
				),
			)
				.map((link) => /\/docs\/rules\/([^/]+)\.md$/.exec(link.getAttribute("href") ?? "")?.[1])
				.sort();

			expect(shown).toEqual(digestFiles);
		},
	);
});
