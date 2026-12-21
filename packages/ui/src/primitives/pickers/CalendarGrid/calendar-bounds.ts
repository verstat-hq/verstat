/**
 * The bounds of the choice in the calendar: what is available, and what is beyond the edge of the
 * range.
 *
 * **A module of its own, not inside the component**, because this is plain arithmetic over pairs
 * "year, month": it is checked by a call, without a browser and without a click. While the
 * functions lived inside `CalendarGrid`, the only way to learn whether they worked was to open a
 * form and look; that is how two breakages in a row were missed — months that weren't blocked, and
 * a caption that got stuck.
 *
 * The rule of this part: **everything that comes down to a computation lives here, covered by
 * tests; the component keeps only the drawing of the result.**
 */

/**
 * A month as one number: `year × 12 + the index of the month`.
 *
 * Otherwise comparing pairs "year, month" takes two conditions, and one day the second is
 * forgotten. January 2026 is 24312, February 24313; the difference of two ordinals is the number of
 * months between them.
 */
export function monthOrdinal(date: Date): number {
	return date.getFullYear() * 12 + date.getMonth();
}

/** The bounds of the range in ordinals. A missing edge is infinity. */
export interface MonthBounds {
	min: number;
	max: number;
}

/**
 * Builds the bounds from the edges of the range. `undefined` means "no edge": a field of a date of
 * birth has no lower bound at all, and its upper bound is today.
 */
export function monthBounds(startMonth?: Date, endMonth?: Date): MonthBounds {
	return {
		min: startMonth ? monthOrdinal(startMonth) : Number.NEGATIVE_INFINITY,
		max: endMonth ? monthOrdinal(endMonth) : Number.POSITIVE_INFINITY,
	};
}

/** A whole month beyond the edge of the range: there is nothing to choose in it. */
export function isMonthDisabled(bounds: MonthBounds, year: number, monthIndex: number): boolean {
	const ordinal = year * 12 + monthIndex;
	return ordinal < bounds.min || ordinal > bounds.max;
}

/**
 * A year is blocked **only if all its months are unavailable**.
 *
 * This is not pedantry: with the maximum in August 2026, 2026 itself must stay selectable, or
 * choosing the current month becomes impossible.
 */
export function isYearDisabled(bounds: MonthBounds, year: number): boolean {
	return year * 12 + 11 < bounds.min || year * 12 > bounds.max;
}

/**
 * Brings a month within the bounds of the range.
 *
 * **Without it the calendar got stuck.** `react-day-picker` shows only the months inside the
 * range, while the active month of the component lived its own life: gone to a forbidden
 * September, it parted with what was drawn, and the caption — which counts its position as the
 * difference between the month shown and the active one — stopped being "first" and "last" at
 * once. The arrows and the button of choosing the month disappeared, and the calendar was left
 * without a single control.
 *
 * The rule: **the active month is always inside the range**, and it is held here, not in the
 * caption: the mismatch comes both from a swipe and from a month passed from outside.
 */
export function clampMonth(candidate: Date, startMonth?: Date, endMonth?: Date): Date {
	const bounds = monthBounds(startMonth, endMonth);
	const ordinal = monthOrdinal(candidate);

	if (startMonth && ordinal < bounds.min) return new Date(startMonth);
	if (endMonth && ordinal > bounds.max) return new Date(endMonth);
	return candidate;
}

/**
 * The start of a page of the grid of years: twelve years aligned to a multiple of twelve.
 *
 * Aligned, not "twelve from the current one": a page must be the same whichever year it was
 * reached from, or turning the pages back and forth shows different sets.
 */
export function yearsPageStart(year: number): number {
	return Math.floor(year / 12) * 12;
}

/** The twelve years of a page, from its aligned edge. */
export function yearsPage(year: number): number[] {
	const start = yearsPageStart(year);
	return Array.from({ length: 12 }, (_, index) => start + index);
}

/**
 * Whether a step of the overlay is available: a year back or forward in the view of months, a page
 * of twelve in the view of years.
 *
 * An arrow goes out when **not a single** available year is left beyond it: it must not lead to a
 * screen where everything is grey.
 */
export function canStepSelector(
	bounds: MonthBounds,
	currentYear: number,
	direction: "prev" | "next",
	view: "months" | "years",
): boolean {
	const step = view === "years" ? 12 : 1;
	const start = view === "years" ? yearsPageStart(currentYear) : currentYear;

	const candidates = Array.from({ length: step }, (_, index) =>
		direction === "prev" ? start - 1 - index : start + step + index,
	);

	return candidates.some((year) => !isYearDisabled(bounds, year));
}

/**
 * Whether the day itself can be chosen: its month is inside the range, and the disabled days don't
 * refuse it.
 *
 * The "Today" button needs it. It selects a day past the grid, and it used to ask neither the
 * bounds nor the disabled days: in a field with the edge "up to yesterday", today was selected and
 * went to `onSelect`, though its cell in the grid was grey.
 *
 * The disabled days come as a function, not as a matcher of `react-day-picker`: how to compute
 * them is the component's business, and only arithmetic stays here.
 */
export function isDaySelectable(
	day: Date,
	bounds: MonthBounds,
	isDayDisabled: (day: Date) => boolean,
): boolean {
	if (isMonthDisabled(bounds, day.getFullYear(), day.getMonth())) return false;
	return !isDayDisabled(day);
}
