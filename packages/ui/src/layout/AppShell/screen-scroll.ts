import { createContext, useContext, useEffect } from "react";

/** What a screen asks of the shell when it scrolls itself. */
export interface ScreenScrollOptions {
	/**
	 * The bottom of the screen. `"edge"` — down to the very bottom edge of `main`, without its
	 * padding: so a list on a phone goes under its floating toolbar down to the navigation. By
	 * default the padding stays.
	 */
	bottom?: "edge";
}

/** How a screen asks the shell to scroll neither the page nor `main`. */
export interface ScreenScrollClaim {
	/** The screen scrolls itself. Returns the release, called when the screen unmounts. */
	claim: (options: ScreenScrollOptions) => () => void;
}

export const ScreenScrollContext = createContext<ScreenScrollClaim | null>(null);

/**
 * The screen scrolls itself.
 *
 * While the component that called the hook is mounted, neither the page nor the `main` of the shell
 * scrolls: `main` becomes a column with the same padding and gives the screen its height. The root
 * of the screen stretches to it (`min-h-0 flex-1`) and scrolls its own areas: so a table gets an
 * area of its own that scrolls on both axes, and its header and its first column stick inside it.
 *
 * On a phone, give an area of your own `overscroll-y-contain`, so that a pull at its top doesn't
 * refresh the page. `VirtualList` and `Table` do it themselves.
 *
 * The mode is set by the screen that needs it, not by the application: the shell scrolls the screens
 * that don't call the hook. Outside the shell the hook does nothing.
 *
 * **The padding of `main` is changed by the shell, not by the screen:** a screen that needs a
 * bottom without padding asks for `{ bottom: "edge" }`, and the shell removes the padding itself.
 * The screen doesn't know what padding `main` has, and doesn't undo it by its own means.
 */
export function useScreenOwnsScroll(options: ScreenScrollOptions = {}): void {
	const context = useContext(ScreenScrollContext);
	const { bottom } = options;
	useEffect(() => context?.claim({ bottom }), [context, bottom]);
}
