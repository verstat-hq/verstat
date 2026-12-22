/**
 * The tone of a confirmation: what happens if the person agrees.
 *
 * It affects only the look of the agree button: red for a destructive action, ordinary for
 * an ordinary one. There is no separate "warning" tone, on purpose: a person can't tell
 * three degrees of danger apart by eye, and every author of an action would choose between
 * them in their own way.
 */
export type ConfirmTone = "danger" | "neutral";

/**
 * The surface on which the question is asked.
 *
 * The caller **doesn't choose** it — it doesn't even know how it will be answered: that is
 * the point of taking the confirmation out of the calling code. The choice belongs to the
 * provider, that is, to the application, and changes in one place for the whole application.
 *
 * - `modal` — a dialog in the center. The default.
 * - `sheet` — a sheet from the bottom, for mobile: on a phone the center of the screen is
 *   out of the thumb's reach, and a sheet comes to where the hand is.
 * - `auto` — `sheet` in the layout of a phone, `modal` in that of a desktop, by the layout mode
 *   of the environment, as the shell of the application goes.
 *
 * **What isn't here:** a popover at the element the action started from. It looks like the
 * closest candidate, but it needs what this API doesn't have and shouldn't — an anchor
 * node: a confirmation is asked **from a handler**, where the DOM node of the button is no
 * longer at hand. It appears when an optional anchor is added to `ConfirmOptions`, and that
 * will be an extension, not a rework: calls without an anchor keep working.
 */
export type ConfirmSurface = "modal" | "sheet" | "auto";

/** What is asked. The texts come from outside: the primitive doesn't make them up. */
export interface ConfirmOptions {
	/**
	 * The question itself. Required: a confirmation without a question is an extra click,
	 * not a protection from a mistake.
	 */
	title: string;
	/** A detail under the question: a consequence that isn't obvious from the title. */
	description?: string;
	/**
	 * The label of the agree button. By default `confirm.agree` of the `ui` dictionary
	 * ("Confirm").
	 *
	 * A meaningful verb here is worth more than it seems: "Delete" answers the question of
	 * the title, while "OK" makes one read it again.
	 */
	confirmLabel?: string;
	/** The label of the refuse button. By default `cancel` of the `ui` dictionary ("Cancel"). */
	cancelLabel?: string;
	/** The tone of the agreement. By default `danger`: what is confirmed is usually irreversible. */
	tone?: ConfirmTone;
}

/**
 * The function that `useConfirm` returns.
 *
 * Returns `true` if the person agreed, and `false` in every other case — a refusal, `Esc`,
 * a click outside. The caller has no reason to tell them apart: any outcome but the
 * agreement means "don't do it".
 */
export type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;
