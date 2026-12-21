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
 */
export const ACCENT_VARIANTS = {
	filled:
		"bg-primary text-on-primary shadow-elevation-1 hover:shadow-elevation-2 active:shadow-none",
	tonal:
		"bg-secondary-container text-on-secondary-container hover:shadow-elevation-1 active:shadow-none",
	elevated:
		"bg-surface-container-low text-primary shadow-elevation-1 hover:shadow-elevation-2 active:shadow-elevation-1",
	outlined:
		"border border-outline text-primary bg-transparent hover:bg-primary/8 active:bg-primary/12",
	text: "text-primary bg-transparent hover:bg-primary/8 active:bg-primary/12",
} as const;
