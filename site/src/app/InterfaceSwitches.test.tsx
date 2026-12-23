// @vitest-environment happy-dom
import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { openPage } from "../testing/site-pages";

/**
 * The switches in the navigation of the site, in its real frame: the language by its name and the
 * theme as an icon where there is room for a name, and both as icons in the rail.
 */

vi.setConfig({ testTimeout: 30_000 });

afterEach(() => {
	cleanup();
	// The side panel keeps there whether it is collapsed.
	localStorage.clear();
});

const PAGE = "/verstat/about";

/** What the switches in a panel show, from the first to the last. */
function switchesOf(panel: HTMLElement): (string | null)[] {
	return within(panel)
		.getAllByTitle(/^(Change language|Switch to (light|dark) theme)$/)
		.map((button) => button.textContent);
}

describe("the switches in the navigation of the site", () => {
	it("name the language in the side panel, and leave the theme an icon after it", async () => {
		await openPage(PAGE, "en");

		expect(switchesOf(screen.getByRole("complementary"))).toEqual(["English", ""]);
	});

	it("are icons alone in the rail of a collapsed panel", async () => {
		await openPage(PAGE, "en");
		fireEvent.click(screen.getByRole("button", { name: "Collapse" }));

		expect(switchesOf(screen.getByRole("complementary"))).toEqual(["", ""]);
	});

	it("name the language in the system menu of a phone", async () => {
		await openPage(PAGE, "en", 375);
		fireEvent.click(screen.getByRole("button", { name: "Open system menu" }));

		expect(switchesOf(screen.getByRole("dialog"))).toEqual(["English", ""]);
	});
});
