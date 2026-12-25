/**
 * The five levels of accent shared by all buttons.
 *
 * **A module of their own, not a part of `Button`, for the sake of `IconButton`.** A button
 * with an icon must stand in one row with an ordinary one — the same height, the same
 * rounding, the same set of variants; otherwise a toolbar reads as two buttons from
 * different systems. `buttonVariants` can't be reused whole: it is a finished cva
 * function, and one branch can't be pulled out of it — while copied classes drift apart,
 * as six hand-made copies of the ✕ button did before `IconButton` appeared.
 *
 * Only the accents are here (color, background, border, shadow). The geometry of the
 * buttons differs: an ordinary one is built around horizontal padding, an icon one around
 * a square, and it can't be shared.
 *
 * Under the pointer a button changes its color, never its shadow: a deeper one would say that it
 * rose to the level of a menu. A disabled one doesn't change at all: it keeps the events of the
 * pointer, so that its cursor says why nothing will happen.
 */
export const ACCENT_VARIANTS = {
	filled:
		"bg-primary text-on-primary shadow-control-filled not-disabled:not-aria-disabled:hover:bg-primary/90",
	tonal:
		"bg-secondary-container text-on-secondary-container not-disabled:not-aria-disabled:hover:bg-secondary-container/80",
	elevated:
		"bg-surface text-primary shadow-panel not-disabled:not-aria-disabled:hover:bg-surface-hover",
	outlined:
		"bg-surface text-on-surface shadow-control not-disabled:not-aria-disabled:hover:bg-surface-hover",
	text: "bg-transparent text-primary not-disabled:not-aria-disabled:hover:bg-primary/8",
} as const;
