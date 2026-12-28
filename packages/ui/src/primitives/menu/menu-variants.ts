/**
 * What opens over a panel: a menu, the list of `Select`, the panel of a picker, `Popover`. One ground,
 * one shadow, one way to appear; what is inside, and how much room it takes, each of them decides itself.
 */

/** From the side of the button in 160 ms, and away in 100. */
const MENU_MOTION =
	"data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-97 data-[side=bottom]:slide-in-from-top-1.5 data-[side=top]:slide-in-from-bottom-1.5 duration-near ease-enter data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:duration-quick data-[state=closed]:ease-exit";

export const MENU_PANEL = `rounded-menu bg-raised text-on-surface shadow-menu outline-none ${MENU_MOTION}`;

/**
 * No higher than the room between the button and the edge of the window: Radix measures it. Without this
 * the bottom of a panel, with its buttons, goes past the edge of a low window, where nothing reaches it.
 */
export const PANEL_FITS = "max-h-(--radix-popover-content-available-height)";

/** The room around the rows: with it, the corners of a row follow those of the panel. */
export const MENU_ROWS = "p-1";
