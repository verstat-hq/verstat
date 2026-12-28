// @vitest-environment happy-dom
import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KIT_WORKSPACE, STRUCTURE } from "../app/structure";
import { SUPPORTED_LANGUAGES } from "../i18n/config";
import { consoleErrors, expectClean, openPage, pathsOf } from "../testing/site-pages";

/**
 * The smoke test of the workspaces of text: every page opens in both languages in the real frame of
 * the application — with no exception, no `console.error`, no raw key of a dictionary — and its
 * links lead to pages the site has.
 *
 * It doesn't check that the text is true, and can't: what a page says is checked against the code
 * of the packages when the page is written.
 */

vi.setConfig({ testTimeout: 30_000 });

const TEXT_WORKSPACES = STRUCTURE.map((workspace) => workspace.id).filter(
	(id) => id !== KIT_WORKSPACE,
);
const paths = pathsOf(TEXT_WORKSPACES);

afterEach(() => {
	cleanup();
	consoleErrors.mockClear();
});

describe("the pages of text open", () => {
	it("are there in every workspace of text", () => {
		for (const workspaceId of TEXT_WORKSPACES) {
			expect(pathsOf([workspaceId]).length).toBeGreaterThan(0);
		}
	});

	describe.each(SUPPORTED_LANGUAGES)("in %s", (language) => {
		it.each(paths)("%s", async (path) => {
			await openPage(path, language);

			expectClean();
			// A page of text is an article of sections, not a lone title; a live screen is no article.
			if (!document.querySelector("[data-pending], [data-live]")) {
				expect(document.querySelectorAll("main article section").length).toBeGreaterThanOrEqual(2);
			}
		});

		it("reads on a phone", async () => {
			await openPage("/verstat/about", language, 390);

			expectClean();
		});
	});
});
