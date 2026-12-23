// @vitest-environment happy-dom
// The pages of the palette compute the values of both themes in a frame, which happy-dom doesn't
// load unless told to: it guards against addresses in untrusted HTML, and here there is none.
// @vitest-environment-options { "settings": { "enableIframePageLoading": true } }
import { cleanup, fireEvent, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BUILD_NAME } from "../../app/site";
import { KIT_WORKSPACE } from "../../app/structure";
import i18n, { SUPPORTED_LANGUAGES } from "../../i18n/config";
import { consoleErrors, expectClean, openPage, pathsOf, settle } from "../../testing/site-pages";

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

/** The name of the switcher of versions for a screen reader, in the language of the page. */
function versionSwitcherName(): string {
	const name = BUILD_NAME === "next" ? i18n.t("shell:next") : BUILD_NAME;
	return i18n.t("shell:versionOf", { name });
}

/** The switch of the theme, by its name in either theme. */
function themeSwitchName(): RegExp {
	return new RegExp(`^(${i18n.t("ui:theme.toggleDark")}|${i18n.t("ui:theme.toggleLight")})$`);
}

/** The switch of the language, an icon: its name goes on with the current language. */
function languageSwitchName(): RegExp {
	return new RegExp(`^${i18n.t("ui:language.toggle")}`);
}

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

		it("the top of the side panel holds the switcher of versions, its bottom the theme and the language", async () => {
			await openPage("/kit/input/button", language);
			const panel = document.querySelector<HTMLElement>("aside");
			if (panel === null) throw new Error("A wide screen draws no side panel");

			expectClean();
			expect(within(panel).getByRole("button", { name: versionSwitcherName() })).toBeTruthy();
			expect(within(panel).getByRole("button", { name: themeSwitchName() })).toBeTruthy();
			expect(within(panel).getByRole("button", { name: languageSwitchName() })).toBeTruthy();
		});

		it("the header of a phone holds the switcher of versions, and its menu the theme and the language", async () => {
			await openPage("/kit/input/button", language, 390);
			const header = document.querySelector<HTMLElement>("header");
			if (header === null) throw new Error("A phone draws no header");
			expect(within(header).getByRole("button", { name: versionSwitcherName() })).toBeTruthy();

			fireEvent.click(
				within(header).getByRole("button", { name: i18n.t("ui:nav.openSystemMenu") }),
			);
			await settle();
			const menu = document.querySelector<HTMLElement>("[data-vaul-drawer]");
			if (menu === null) throw new Error("The system menu didn't open");

			expectClean();
			expect(within(menu).getByRole("button", { name: themeSwitchName() })).toBeTruthy();
			expect(within(menu).getByRole("button", { name: languageSwitchName() })).toBeTruthy();
			// The header already shows the version: the menu doesn't repeat it.
			expect(within(menu).queryByRole("button", { name: versionSwitcherName() })).toBeNull();
		});
	});
});
