import { toPlainDate } from "@verstat/values";
import { describe, expect, it } from "vitest";
import { disabledDays, monthFrom, toMonthString } from "./calendar-days";

/**
 * The days and the months of the stand of `CalendarGrid`, counted from the today they are given.
 *
 * Written after a defect: the stand took today from the clock of the device, while the grid counts
 * it in the zone of `DateFormatterProvider`, and near midnight "today and later closed" left the
 * grid's today open.
 */
describe("the stand of CalendarGrid", () => {
	const today = toPlainDate("2026-07-31");

	it("“today and later closed” closes the day it is given and the days after it", () => {
		const isDisabled = disabledDays(false, true, today);

		expect(isDisabled?.(new Date(2026, 6, 30))).toBe(false);
		expect(isDisabled?.(new Date(2026, 6, 31))).toBe(true);
		expect(isDisabled?.(new Date(2026, 7, 1))).toBe(true);
	});

	it("nothing is disabled with both settings off", () => {
		expect(disabledDays(false, false, today)).toBeUndefined();
	});

	it("the months are counted from the month of that day, over the end of a year too", () => {
		expect(toMonthString(monthFrom(today, 0))).toBe("2026-07");
		expect(toMonthString(monthFrom(today, -2))).toBe("2026-05");
		expect(toMonthString(monthFrom(today, 6))).toBe("2027-01");
	});
});
