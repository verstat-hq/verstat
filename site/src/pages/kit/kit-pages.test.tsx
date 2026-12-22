// @vitest-environment happy-dom
import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KIT_WORKSPACE } from "../../app/structure";
import { SUPPORTED_LANGUAGES } from "../../i18n/config";
import { consoleErrors, expectClean, openPage, pathsOf } from "../../testing/site-pages";

/**
 * The smoke test of the kit: every page of a stand opens in both languages in the real frame of the
 * application — with no exception, no `console.error` and no raw key of a dictionary.
 *
 * It doesn't check how a component behaves: that is for the tests of the kit and for its checklists
 * of manual testing. It catches something else: a page that falls when it opens, and a label left
 * out of one of the languages.
 */

vi.setConfig({ testTimeout: 30_000 });

const paths = pathsOf([KIT_WORKSPACE]);

afterEach(() => {
	cleanup();
	consoleErrors.mockClear();
});

describe("the pages of the kit open", () => {
	it("are there", () => {
		expect(paths.length).toBeGreaterThan(0);
	});

	describe.each(SUPPORTED_LANGUAGES)("in %s", (language) => {
		it.each(paths)("%s", async (path) => {
			await openPage(path, language);

			expectClean();
		});

		it("the header of a phone holds the switcher of versions", async () => {
			await openPage("/kit/input/button", language, 390);

			expectClean();
			expect(document.querySelector("header button[aria-label]")).not.toBeNull();
		});
	});
});
