/**
 * What `Checkbox`, `Radio` and `Switch` share: a line that is pressed whole, with a mark on it.
 *
 * The native field is hidden, so the mark shows for it what the field can't: the focus, and that it is
 * disabled. The line names itself as a group, `choice`, and the mark follows the field inside it: by
 * `peer-*` it can't, since it lies in a box beside the field and isn't its sibling.
 */

/** The line in the variant `default`: 44 px high under a finger. */
export const CHOICE_LINE =
	"px-1.5 py-2.75 mouse:py-1 rounded-control not-has-disabled:hover:bg-surface-hover";

/** The line in the variant `card`, and the same line when it is chosen. Its paddings alone make it 44 px high. */
export const CHOICE_CARD =
	"p-3.5 rounded-container border border-outline-variant bg-surface not-has-disabled:hover:border-primary/60 not-has-disabled:hover:bg-surface-hover";
export const CHOICE_CARD_CHOSEN =
	"border-primary bg-primary-container/15 ring-1 ring-primary shadow-panel";

/** The mark: the outline of the focus around it, and it alone fades when the field is disabled. */
export const CHOICE_MARK =
	"group-has-focus-visible/choice:outline-2 group-has-focus-visible/choice:outline-offset-2 group-has-focus-visible/choice:outline-primary group-has-disabled/choice:opacity-disabled";

/**
 * The size of the words, and the place of the mark: as high as the first line of the words, whose
 * size it takes too, so the mark stands at the middle of that line in every size.
 */
export const CHOICE_TEXT = { sm: "text-caption", md: "text-body", lg: "text-base" } as const;
export const CHOICE_MARK_PLACE = "flex h-lh shrink-0 items-center justify-center";

/** The words beside the mark: they are read when the field is disabled too, so they only turn grey. */
export const CHOICE_LABEL =
	"font-medium text-on-surface transition-colors group-has-disabled/choice:text-on-surface-variant";
