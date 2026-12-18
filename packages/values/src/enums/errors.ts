/**
 * The codes of the checks of values: what a schema of this package reports when a value is written
 * in the right form and still is not a value of its type.
 *
 * A code, not a text. The issue of a `.refine` is always of the kind `custom`, so its message is
 * what carries the code to whoever turns the issues of zod into the details of an error; the words
 * for a person come from the dictionaries of the interface, such as `validation.INVALID_MONEY`.
 *
 * A value in the wrong form has no code here: a pattern catches it, and it is `INVALID_FORMAT`, like
 * any string that doesn't match its pattern.
 */
export enum ValidationErrorCode {
	/** The string is not an ISO 8601 duration (`zIsoDuration`). */
	InvalidDuration = "INVALID_DURATION",
	/**
	 * The ISO week is written right, and its year has no such week: not every year has a 53rd week
	 * (`zIsoWeek`). A week in the wrong form is `INVALID_FORMAT`, like any string against a pattern.
	 */
	InvalidWeek = "INVALID_WEEK",
	/** The amount is not a non-negative decimal string (`zPrice`). */
	InvalidMoney = "INVALID_MONEY",
}
