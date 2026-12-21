import { describe, expect, it } from "vitest";
import {
	canStepSelector,
	clampMonth,
	isDaySelectable,
	isMonthDisabled,
	isYearDisabled,
	monthBounds,
	monthOrdinal,
	yearsPage,
	yearsPageStart,
} from "./calendar-bounds.js";

/**
 * The bounds of the calendar. The tests were written **after three breakages** found by hand in a
 * field of a date of birth with `maxDate` today: months that weren't blocked, a caption stuck after
 * a click on a forbidden month, and arrows that led into emptiness. All three came down to
 * arithmetic, and all three are caught here in milliseconds; by hand they were missed twice.
 *
 * The reference is the same in every case: the upper bound is **August 16, 2026**, and there is no
 * lower one. That is how a field of a date of birth is set up.
 */

// August 2026: the months of JS count from zero, hence 7.
const MAX_DATE = new Date(2026, 7, 16);
const BIRTH_DATE_BOUNDS = monthBounds(undefined, MAX_DATE);

describe("monthOrdinal", () => {
	it("counts the months in a row across the border of a year", () => {
		const december = monthOrdinal(new Date(2025, 11, 1));
		const january = monthOrdinal(new Date(2026, 0, 1));

		// December and January are neighbors: the difference is exactly a month, not eleven.
		expect(january - december).toBe(1);
	});

	it("doesn't depend on the day within the month", () => {
		expect(monthOrdinal(new Date(2026, 7, 1))).toBe(monthOrdinal(new Date(2026, 7, 31)));
	});
});

describe("isMonthDisabled — the upper bound in August 2026", () => {
	it("the months before the bound are available", () => {
		expect(isMonthDisabled(BIRTH_DATE_BOUNDS, 2026, 0)).toBe(false);
		expect(isMonthDisabled(BIRTH_DATE_BOUNDS, 2026, 6)).toBe(false);
	});

	it("the month of the bound itself is available", () => {
		// The bound is August 16, but August as a whole can be chosen: the grid of days limits the
		// day within the month, not the overlay.
		expect(isMonthDisabled(BIRTH_DATE_BOUNDS, 2026, 7)).toBe(false);
	});

	it("the months after the bound are blocked", () => {
		// Exactly the case that was missed by hand: September looked muted, but it took a click and
		// led the calendar to a month it doesn't draw.
		expect(isMonthDisabled(BIRTH_DATE_BOUNDS, 2026, 8)).toBe(true);
		expect(isMonthDisabled(BIRTH_DATE_BOUNDS, 2026, 11)).toBe(true);
	});

	it("any month of the next year is blocked", () => {
		expect(isMonthDisabled(BIRTH_DATE_BOUNDS, 2027, 0)).toBe(true);
	});

	it("without bounds nothing is blocked", () => {
		const free = monthBounds();
		expect(isMonthDisabled(free, 1990, 0)).toBe(false);
		expect(isMonthDisabled(free, 2200, 11)).toBe(false);
	});
});

describe("isYearDisabled", () => {
	it("the year of the bound is available, because not all its months are blocked", () => {
		// Block the whole of 2026, and the current month becomes unreachable.
		expect(isYearDisabled(BIRTH_DATE_BOUNDS, 2026)).toBe(false);
	});

	it("the next year is blocked as a whole", () => {
		expect(isYearDisabled(BIRTH_DATE_BOUNDS, 2027)).toBe(true);
	});

	it("the past years are available", () => {
		expect(isYearDisabled(BIRTH_DATE_BOUNDS, 1993)).toBe(false);
	});

	it("a lower bound cuts off the years before it", () => {
		const bounds = monthBounds(new Date(2026, 0, 1), undefined);
		expect(isYearDisabled(bounds, 2025)).toBe(true);
		expect(isYearDisabled(bounds, 2026)).toBe(false);
	});
});

describe("clampMonth — the active month is always inside the range", () => {
	it("a month inside the range is left as it is", () => {
		const july = new Date(2026, 6, 1);
		expect(clampMonth(july, undefined, MAX_DATE)).toBe(july);
	});

	it("a month beyond the upper bound is brought to it", () => {
		// That very breakage: a click on the forbidden September led the active month where the grid
		// draws nothing, and the caption lost its arrows.
		const clamped = clampMonth(new Date(2026, 8, 1), undefined, MAX_DATE);
		expect(monthOrdinal(clamped)).toBe(monthOrdinal(MAX_DATE));
	});

	it("a month before the lower bound is brought to it", () => {
		const min = new Date(2026, 0, 1);
		const clamped = clampMonth(new Date(2025, 5, 1), min, undefined);
		expect(monthOrdinal(clamped)).toBe(monthOrdinal(min));
	});

	it("without bounds it returns the same value", () => {
		const any = new Date(1993, 6, 16);
		expect(clampMonth(any)).toBe(any);
	});
});

describe("the page of the grid of years", () => {
	it("is aligned to a multiple of twelve", () => {
		// Coming to 2026 from either side, the same page is seen.
		expect(yearsPageStart(2026)).toBe(yearsPageStart(2020));
		expect(yearsPage(2026)).toHaveLength(12);
		expect(yearsPage(2026)[0]).toBe(2016);
		expect(yearsPage(2026).at(-1)).toBe(2027);
	});

	it("the page of 1993 starts with 1992", () => {
		expect(yearsPage(1993)[0]).toBe(1992);
	});
});

describe("isDaySelectable — the day of the “Today” button", () => {
	const nothingForbidden = (): boolean => false;

	it("a day inside the range, not disabled, can be chosen", () => {
		expect(isDaySelectable(new Date(2026, 7, 16), BIRTH_DATE_BOUNDS, nothingForbidden)).toBe(true);
	});

	it("a day in a month beyond the edge of the range can't be chosen, even if the disabled days say nothing of it", () => {
		expect(isDaySelectable(new Date(2026, 8, 1), BIRTH_DATE_BOUNDS, nothingForbidden)).toBe(false);
	});

	it("a day refused by the disabled days can't be chosen, though its month is in the range", () => {
		// The same August, but later than the upper bound: the month is available, the day is not.
		const afterMax = (day: Date): boolean => day > MAX_DATE;
		expect(isDaySelectable(new Date(2026, 7, 17), BIRTH_DATE_BOUNDS, afterMax)).toBe(false);
		expect(isDaySelectable(new Date(2026, 7, 16), BIRTH_DATE_BOUNDS, afterMax)).toBe(true);
	});
});

describe("canStepSelector — the arrows of the overlay", () => {
	it("back by years is always possible when there is no lower bound", () => {
		expect(canStepSelector(BIRTH_DATE_BOUNDS, 2026, "prev", "months")).toBe(true);
	});

	it("forward from the year of the bound is not possible", () => {
		expect(canStepSelector(BIRTH_DATE_BOUNDS, 2026, "next", "months")).toBe(false);
	});

	it("forward from the past is possible", () => {
		expect(canStepSelector(BIRTH_DATE_BOUNDS, 1993, "next", "months")).toBe(true);
	});

	it("the page of years forward from 2016–2027 is unavailable", () => {
		// Beyond the page are only 2028 and later, all blocked.
		expect(canStepSelector(BIRTH_DATE_BOUNDS, 2026, "next", "years")).toBe(false);
	});

	it("the page of years back is available", () => {
		expect(canStepSelector(BIRTH_DATE_BOUNDS, 2026, "prev", "years")).toBe(true);
	});

	it("in the view of years the step is counted over the whole page, not over one year", () => {
		// From 2004–2015 forward is possible: the next page has available years, though its last
		// year (2027) is already beyond the bound.
		expect(canStepSelector(BIRTH_DATE_BOUNDS, 2010, "next", "years")).toBe(true);
	});
});
