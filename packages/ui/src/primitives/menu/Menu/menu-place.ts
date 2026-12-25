import { isSelectionKept, rememberSelection } from "../../../press/controls.js";
import type { MenuFocus } from "./menu-types.js";

/** Where a menu without a button of its own opens. A new one for each opening. */
export interface MenuPlace {
	/** Tells one opening from the next: the panel is made anew for each. */
	key: number;
	/** What the menu is about, or its button. Without `point`, the menu stands at its edge. */
	owner: HTMLElement;
	/** The point of a right click, in the window. */
	point?: { x: number; y: number };
	focus: MenuFocus;
	/** What had the focus before the menu, and gets it back. */
	before: Element | null;
}

let count = 0;

export function menuPlace(
	owner: HTMLElement,
	focus: MenuFocus,
	point?: MenuPlace["point"],
): MenuPlace {
	return { key: ++count, owner, point, focus, before: document.activeElement };
}

/** Where the menu of the browser has what ours doesn't: a link, a field, a picture to save. */
const BROWSER_MENU =
	'a[href], input, textarea, select, [contenteditable]:not([contenteditable="false"])';

/** To be called as the pointer goes down on what has a menu: a right click may select a word by itself. */
export { rememberSelection as beforeContextMenu };

/**
 * Takes a right click for the menu of the application, and says where to open it. `null`: the click
 * isn't ours, and the browser shows its own menu, as on a link, in a field, on selected text, which is
 * copied from there, and with `Shift`; a long press of a finger belongs to the selection of text.
 */
export function takeContextMenu(
	event: React.MouseEvent<HTMLElement>,
	owner: HTMLElement,
): MenuPlace | null {
	const target = event.target as Element;
	const { pointerType } = event.nativeEvent as PointerEvent;
	if (event.defaultPrevented || event.shiftKey || pointerType === "touch") return null;
	// An event of a menu or a window opened from here: it comes up the tree of React.
	if (!event.currentTarget.contains(target)) return null;
	if (target.closest(BROWSER_MENU) || isSelectionKept(target)) return null;

	event.preventDefault();
	// The word that the click has just selected, as on a Mac, says nothing beside our menu.
	document.getSelection()?.removeAllRanges();

	// By the key of the menu there is no pointer: the menu stands at what has the focus.
	if (pointerType === "") {
		const focused = document.activeElement;
		const at = focused instanceof HTMLElement && owner.contains(focused) ? focused : owner;
		return menuPlace(at, "first");
	}
	return menuPlace(owner, "menu", { x: event.clientX, y: event.clientY });
}
