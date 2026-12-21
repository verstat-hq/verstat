import { describe, expect, it } from "vitest";
import { WEEK_STARTS_ON, weekStartOfPlainDate } from "./date.js";
import {
	isSemanticPeriod,
	SEMANTIC_PERIODS,
	SemanticPeriod,
	semanticPeriodDays,
	semanticPeriodToUtc,
} from "./semantic-period.js";
import { zSemanticPeriod } from "./semantic-period-schemas.js";

/** The pair of days as a string, so that the expectations read as a table of rules. */
function days(period: SemanticPeriod, today: string): string {
	const { from, to } = semanticPeriodDays(period, today);
	return `${from}…${to}`;
}

describe("the first day of the week", () => {
	it("is fixed to Monday", () => {
		expect(WEEK_STARTS_ON).toBe(1);
	});

	it("the week of a day starts on Monday, from a Sunday too, and across the turn of a year", () => {
		expect(weekStartOfPlainDate("2026-10-05")).toBe("2026-10-05"); // Monday
		expect(weekStartOfPlainDate("2026-10-07")).toBe("2026-10-05"); // Wednesday
		expect(weekStartOfPlainDate("2026-10-11")).toBe("2026-10-05"); // Sunday
		expect(weekStartOfPlainDate("2027-01-02")).toBe("2026-12-28"); // Saturday
	});
});

describe("semanticPeriodDays: every period on Wednesday, 2026-10-07", () => {
	const today = "2026-10-07";
	const expected: Record<SemanticPeriod, string> = {
		[SemanticPeriod.Today]: "2026-10-07…2026-10-07",
		[SemanticPeriod.Yesterday]: "2026-10-06…2026-10-06",
		[SemanticPeriod.Last2Days]: "2026-10-06…2026-10-07",
		[SemanticPeriod.ThisWeek]: "2026-10-05…2026-10-11",
		[SemanticPeriod.PreviousWeek]: "2026-09-28…2026-10-04",
		[SemanticPeriod.Last7Days]: "2026-10-01…2026-10-07",
		[SemanticPeriod.ThisMonth]: "2026-10-01…2026-10-31",
		[SemanticPeriod.PreviousMonth]: "2026-09-01…2026-09-30",
		[SemanticPeriod.Last30Days]: "2026-09-08…2026-10-07",
		[SemanticPeriod.ThisQuarter]: "2026-10-01…2026-12-31",
		[SemanticPeriod.PreviousQuarter]: "2026-07-01…2026-09-30",
		[SemanticPeriod.Last90Days]: "2026-07-10…2026-10-07",
		[SemanticPeriod.ThisYear]: "2026-01-01…2026-12-31",
		[SemanticPeriod.PreviousYear]: "2025-01-01…2025-12-31",
	};

	for (const period of SEMANTIC_PERIODS) {
		it(period, () => {
			expect(days(period, today)).toBe(expected[period]);
		});
	}

	it("the list has every period, each once", () => {
		expect(new Set(SEMANTIC_PERIODS).size).toBe(Object.values(SemanticPeriod).length);
	});
});

describe('"the last N days" is N calendar days, today included', () => {
	it.each([
		[SemanticPeriod.Last2Days, 2],
		[SemanticPeriod.Last7Days, 7],
		[SemanticPeriod.Last30Days, 30],
		[SemanticPeriod.Last90Days, 90],
	])("%s is exactly %i days", (period, count) => {
		const { from, to } = semanticPeriodDays(period, "2026-10-07");
		const length = (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
		expect(to).toBe("2026-10-07");
		expect(length).toBe(count);
	});
});

describe("across the New Year: on Saturday, 2027-01-02", () => {
	const today = "2027-01-02";

	it("this week starts in the year before", () => {
		expect(days(SemanticPeriod.ThisWeek, today)).toBe("2026-12-28…2027-01-03");
	});

	it("the previous week, month and quarter are in the year before", () => {
		expect(days(SemanticPeriod.PreviousWeek, today)).toBe("2026-12-21…2026-12-27");
		expect(days(SemanticPeriod.PreviousMonth, today)).toBe("2026-12-01…2026-12-31");
		expect(days(SemanticPeriod.PreviousQuarter, today)).toBe("2026-10-01…2026-12-31");
	});

	it("the last 7 days step across the year", () => {
		expect(days(SemanticPeriod.Last7Days, today)).toBe("2026-12-27…2027-01-02");
	});

	it("this year and the previous one", () => {
		expect(days(SemanticPeriod.ThisYear, today)).toBe("2027-01-01…2027-12-31");
		expect(days(SemanticPeriod.PreviousYear, today)).toBe("2026-01-01…2026-12-31");
	});
});

describe("months and quarters of different lengths", () => {
	it("February of a leap year has 29 days", () => {
		expect(days(SemanticPeriod.ThisMonth, "2028-02-10")).toBe("2028-02-01…2028-02-29");
	});

	it("quarters are calendar quarters", () => {
		expect(days(SemanticPeriod.ThisQuarter, "2026-02-15")).toBe("2026-01-01…2026-03-31");
		expect(days(SemanticPeriod.ThisQuarter, "2026-05-15")).toBe("2026-04-01…2026-06-30");
		expect(days(SemanticPeriod.ThisQuarter, "2026-08-15")).toBe("2026-07-01…2026-09-30");
		expect(days(SemanticPeriod.PreviousQuarter, "2026-02-15")).toBe("2025-10-01…2025-12-31");
	});

	it("a week across the turn of a month", () => {
		expect(days(SemanticPeriod.ThisWeek, "2026-10-01")).toBe("2026-09-28…2026-10-04");
	});
});

describe("semanticPeriodToUtc: moments in the tenant's zone", () => {
	it("this week is from Monday 00:00:00.000 to Sunday 23:59:59.999, Kyiv time", () => {
		const now = new Date("2026-10-07T12:00:00.000Z");
		expect(semanticPeriodToUtc(SemanticPeriod.ThisWeek, "Europe/Kyiv", now)).toEqual({
			dateFrom: "2026-10-04T21:00:00.000Z",
			dateTo: "2026-10-11T20:59:59.999Z",
		});
	});

	it('"today" is in the tenant\'s zone: at 00:30 in Kyiv it is still yesterday in UTC', () => {
		// 2026-10-04 21:30Z is 2026-10-05 00:30 in Kyiv.
		const now = new Date("2026-10-04T21:30:00.000Z");
		expect(semanticPeriodToUtc(SemanticPeriod.Today, "Europe/Kyiv", now)).toEqual({
			dateFrom: "2026-10-04T21:00:00.000Z",
			dateTo: "2026-10-05T20:59:59.999Z",
		});
	});

	it('the same minute in different zones is a different "today"', () => {
		const now = new Date("2026-10-04T23:30:00.000Z");
		// In Kyiv it is already October 5, 02:30; in New York still October 4, 19:30.
		expect(semanticPeriodToUtc(SemanticPeriod.Today, "America/New_York", now).dateFrom).toBe(
			"2026-10-04T04:00:00.000Z",
		);
		expect(semanticPeriodToUtc(SemanticPeriod.Today, "Europe/Kyiv", now).dateFrom).toBe(
			"2026-10-04T21:00:00.000Z",
		);
	});

	it("a change of the clocks doesn't shift the bounds: a week with a 25-hour Sunday", () => {
		// On 2026-10-25 Kyiv goes from UTC+3 to UTC+2.
		const now = new Date("2026-10-21T12:00:00.000Z");
		expect(semanticPeriodToUtc(SemanticPeriod.ThisWeek, "Europe/Kyiv", now)).toEqual({
			dateFrom: "2026-10-18T21:00:00.000Z",
			dateTo: "2026-10-25T21:59:59.999Z",
		});
	});
});

describe("keys", () => {
	it("are stable snake_case strings", () => {
		expect(SemanticPeriod.ThisWeek).toBe("this_week");
		expect(SemanticPeriod.Last30Days).toBe("last_30_days");
		expect(SemanticPeriod.PreviousYear).toBe("previous_year");
	});

	it("the schema accepts a known key and rejects an unknown one", () => {
		expect(zSemanticPeriod.parse("this_week")).toBe(SemanticPeriod.ThisWeek);
		expect(zSemanticPeriod.safeParse("thisWeek").success).toBe(false);
		expect(zSemanticPeriod.safeParse("next_week").success).toBe(false);
	});

	it("isSemanticPeriod tells a key from a pair of dates and from garbage", () => {
		expect(isSemanticPeriod("last_7_days")).toBe(true);
		expect(isSemanticPeriod(["2026-10-01T00:00:00.000Z", "2026-10-02T00:00:00.000Z"])).toBe(false);
		expect(isSemanticPeriod("lastSevenDays")).toBe(false);
		expect(isSemanticPeriod(null)).toBe(false);
	});
});
