import type { LucideIcon } from "lucide-react";

/**
 * An action of a preview — **data, not markup**.
 *
 * The preview declares what can be done and what will happen; where the action ends up on
 * this device, how it looks and whether a confirmation is asked is decided by the shell.
 * Otherwise every preview would lay out its bar itself, and the question "how on mobile"
 * would be decided as many times as there are entities.
 *
 * The test question when adding one: **does it come down to "pressed → happened"?** "Move
 * the record" does — an overlay opens. "Show the cancelled ones" doesn't: it is a setting
 * of the view, and its place is in the content of the preview, not here.
 */
export interface PreviewAction {
	/** A stable key: the list and the confirmation need it; it isn't shown. */
	id: string;

	/**
	 * The label. **Required**, not optional: on mobile there is no hover, and an icon
	 * without a label can't be read there. Keeping separate sets per device costs more than
	 * showing one text everywhere.
	 */
	label: string;

	icon?: LucideIcon;

	/**
	 * The kind of the action decides three things at once: the look, the place in the bar,
	 * and whether a confirmation is needed. The default is `normal`.
	 */
	kind?: "primary" | "normal" | "destructive";

	onSelect: () => void;

	/**
	 * It can't be done now, and a string says why: in a hint of the button, or under the name in the
	 * `…` menu.
	 */
	disabled?: boolean | string;

	/** In progress: the shell itself shows an indicator and blocks the button. */
	loading?: boolean;

	/**
	 * The text of the question before running. A `destructive` action asks for a
	 * confirmation — with this text if it is given, with the common one if not. `false`: it
	 * doesn't ask, as it can be undone, and offers that itself, by a toast.
	 *
	 * The text lives here, not in the shell, because only the entity knows to ask "Delete
	 * this document?".
	 */
	confirm?: string | false;
}
