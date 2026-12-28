/**
 * The box of a field, one for everything that is filled in or chosen in a line of a form: `Input`,
 * `Textarea`, the triggers of `Select` and `ColorPicker`. They stand in one form, and four copies of
 * these classes had begun to drift apart.
 *
 * What isn't here, on purpose:
 *
 * - **the focus,** one outline for the whole kit, from its CSS;
 * - **the error of a field** needs no class of its own: the field says it by `aria-invalid`, for a
 *   screen reader and for its look alike.
 *
 * A disabled field keeps its value readable: a grey text on a grey ground without a border, and no
 * fading, which would take the value with it.
 */
export const FIELD_BOX =
	"w-full text-on-surface font-sans transition-colors aria-invalid:border-error disabled:bg-track disabled:border-transparent disabled:text-on-surface-variant";

export const FIELD_VARIANTS = {
	outlined: "bg-surface border border-outline rounded-control",
	filled: "bg-surface-container-highest border-b-2 border-on-surface-variant/40 rounded-t-control",
} as const;

/** The height of a control and the text of a field in one line. */
export const FIELD_SIZES = {
	sm: "h-control-sm px-3 text-caption",
	md: "h-control px-3.5 text-body",
	lg: "h-control-lg px-4 text-base",
} as const;

/**
 * A hint in an empty field is read, so it is as strong as a caption: by a transparency it fell to
 * 2.8:1. A value is told from it by its color, twice as dark. One longer than the field ends with an
 * ellipsis, and not in the middle of a letter.
 */
export const FIELD_PLACEHOLDER = "placeholder:text-on-surface-variant text-ellipsis";
