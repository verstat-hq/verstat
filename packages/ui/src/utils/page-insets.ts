import { createContext, useContext } from "react";

/** What lies over the edges of the page at this moment, px. */
export interface PageInsets {
	top: number;
	bottom: number;
}

/**
 * The heights of the fixed panels of `AppShell` on a phone, as numbers: the same that it gives in
 * `--app-shell-top` and `--app-shell-bottom`. Zero without a shell, and wherever the panels cover
 * nothing.
 */
export const PageInsetsContext = createContext<PageInsets>({ top: 0, bottom: 0 });

/**
 * What the shell covers of the page, for code that counts places in the page itself; styles take the
 * variables.
 *
 * It is about the page only. A sheet or a dialog opened from a screen gets the same numbers, and so
 * does an area of the screen that scrolls itself, though nothing covers them: ask
 * `isInScrollContainer` first.
 */
export function usePageInsets(): PageInsets {
	return useContext(PageInsetsContext);
}
