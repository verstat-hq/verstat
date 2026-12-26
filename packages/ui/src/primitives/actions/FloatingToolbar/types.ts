import type { LucideIcon } from "lucide-react";

/**
 * An action of the toolbar. The toolbar knows only how to draw it and what to call on a
 * press; what happens is decided by whoever plugged the toolbar in.
 */
export interface ToolbarAction {
	/**
	 * The label. **Always required**, even when the panel shows only the icon: the
	 * accessible name of the button and its hint come from it.
	 */
	label: string;
	/** The icon as a component: the button sets its size, as in `IconButton`. */
	icon?: LucideIcon;
	onClick: () => void;
	/** A number on the button — for example, how many filters are on. Zero isn't shown. */
	badge?: number;
	/**
	 * It can't be done now, and a string says why: in a hint of the button, or under the name in the
	 * ⋯ menu. Such a button can still be reached by the arrows, to read the reason.
	 */
	disabled?: boolean | string;
}

/**
 * An action the panel draws as an icon alone — `leadingAction` and `actions`. Without an
 * icon such a button would be empty, so the type requires the icon.
 */
export interface ToolbarIconAction extends ToolbarAction {
	icon: LucideIcon;
}

/**
 * The primary action. Its label is visible on the button by default; `iconOnly` hides it,
 * if the caller decided so, and the label stays the accessible name and the hint. Without
 * an icon such a button would be empty, so with `iconOnly` the type requires the icon. A
 * union, not an interface: an interface can't say "the icon is required only with
 * `iconOnly`".
 */
export type ToolbarPrimaryAction =
	(ToolbarAction & { iconOnly?: false }) | (ToolbarIconAction & { iconOnly: true });
