import { act, render, waitFor } from "@testing-library/react";
import type { Window as HappyWindow } from "happy-dom";
import { expect, vi } from "vitest";

// The order of the imports is that of main.tsx: the brand, then the dictionaries.
import "../app/configure";
import { App } from "../App";
import { sitePaths } from "../app/structure";
import i18n, { resources } from "../i18n/config";

/**
 * What the smoke tests of the pages share: open an address in the real frame of the application, and
 * make sure the screen shows no trace of a breakage.
 *
 * A test file that uses this must run in happy-dom (`// @vitest-environment happy-dom` as its first
 * line): the frame needs a document.
 */

/** Under the gate the tests run beside the other packages, and noticeably slower. */
export const WAIT = { timeout: 10_000 };

/** Every address of the site, from its structure: a new page gets here by itself. */
export const SITE_PATHS: readonly string[] = sitePaths();

/** The addresses of the pages of the named workspaces. */
export function pathsOf(workspaceIds: readonly string[]): string[] {
	return SITE_PATHS.filter((path) => workspaceIds.includes(path.split("/")[1] ?? ""));
}

/** The flat keys of a dictionary: `{ stand: { filter } }` → `stand.filter`. */
function keysOf(value: unknown, prefix = ""): string[] {
	if (value === null || typeof value !== "object") return [prefix];
	return Object.entries(value).flatMap(([key, nested]) =>
		keysOf(nested, prefix ? `${prefix}.${key}` : key),
	);
}

/**
 * The keys that could show raw on the screen: of all the dictionaries of the site and of the kit.
 * Only those with a dot: a key of one word would match an ordinary word.
 */
export const DICTIONARY_KEYS: readonly string[] = Object.values(resources)
	.flatMap((namespace) => keysOf(namespace.en))
	.filter((key) => key.includes("."));

/** The calls of `console.error` in a test. Clear them in the test's own `afterEach`. */
export const consoleErrors = vi.spyOn(console, "error");

/**
 * The keys a page asked for that no dictionary has, in any language: i18next shows such a key
 * itself, and a key that is in no dictionary is not among `DICTIONARY_KEYS` to be caught on the
 * screen. `openPage` clears the list.
 */
export const missingKeys: string[] = [];
i18n.options.saveMissing = true;
i18n.on("missingKey", (_languages, namespace, key) => {
	missingKeys.push(`${namespace}:${key}`);
});

/** Let the promises of reading and the re-render finish. */
export async function settle(): Promise<void> {
	await act(async () => {
		await new Promise((resolve) => setTimeout(resolve, 30));
	});
}

/** Open an address in the frame of the application, and wait for the page. */
export async function openPage(address: string, language: string, width = 1280): Promise<void> {
	missingKeys.length = 0;
	await i18n.changeLanguage(language);
	// The width of the window decides between the frame of a phone and the wide one; only happy-dom
	// itself changes it.
	(window as unknown as HappyWindow).happyDOM.setViewport({ width, height: 900 });
	window.history.pushState({}, "", address);

	const { container } = render(<App />);
	// The page loads lazily: wait for its title.
	await waitFor(() => expect(container.querySelector("main h1, main h2")).not.toBeNull(), WAIT);
	await settle();

	// The frame sends an address it doesn't have to the first page, without a word.
	expect(window.location.pathname).toBe(address.split("?")[0]);
}

/** The addresses of the inner links of the page, without parameters and anchors. The menus of the frame don't count. */
function pageLinks(): string[] {
	return Array.from(document.querySelectorAll('main a[href^="/"]')).map(
		(link) => (link.getAttribute("href") ?? "").split(/[?#]/)[0] ?? "",
	);
}

/**
 * The text of the document without code. A key of a dictionary named on a page as a name from code
 * (`sidebar.expand`), or one that got into an example, is no breakage: a raw key on the screen
 * stands as ordinary text, not in `code` or `pre`.
 */
function textOutsideCode(): string {
	const copy = document.body.cloneNode(true) as HTMLElement;
	for (const code of Array.from(copy.querySelectorAll("code, pre"))) code.remove();

	return copy.textContent ?? "";
}

/**
 * The screen has no raw keys and no traces of errors, and the links of the page lead to addresses
 * the site has: the frame sends a link to nowhere to the first page without a word. Overlays are
 * drawn outside the frame, so the text is read in the whole document.
 */
export function expectClean(): void {
	const text = textOutsideCode();

	expect(DICTIONARY_KEYS.filter((key) => text.includes(key))).toEqual([]);
	expect(missingKeys).toEqual([]);
	// A backtick on the screen is a string of a dictionary shown past `InlineText`: a name from code
	// left in its quotes instead of becoming monospace.
	expect(text).not.toContain("`");
	expect(consoleErrors.mock.calls).toEqual([]);
	expect(pageLinks().filter((href) => !SITE_PATHS.includes(href))).toEqual([]);
}
