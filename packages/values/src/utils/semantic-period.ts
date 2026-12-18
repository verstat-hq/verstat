import { z } from "zod";
import type { IsoDateTime, PlainDate } from "../types/date.js";
import {
	addDaysToPlainDate,
	addMonthsToPlainMonth,
	dayRangeToUtc,
	monthOfPlainDate,
	todayInZone,
	weekStartOfPlainDate,
} from "./date.js";

/**
 * A semantic period: a period written by its meaning rather than by dates — "this week", "the last
 * 30 days", "the previous year".
 *
 * Dates freeze: "the last 7 days" saved as dates will show the week before a week later. The key
 * stays what it was named, and turns into dates at the moment of the call, from "today" in the
 * tenant's zone. The server knows nothing of the period: it gets dates.
 *
 * The values are keys that whoever uses the period stores, so they are stable: renaming one breaks
 * what was saved.
 */
export enum SemanticPeriod {
	Today = "today",
	Yesterday = "yesterday",
	Last2Days = "last_2_days",
	ThisWeek = "this_week",
	PreviousWeek = "previous_week",
	Last7Days = "last_7_days",
	ThisMonth = "this_month",
	PreviousMonth = "previous_month",
	Last30Days = "last_30_days",
	ThisQuarter = "this_quarter",
	PreviousQuarter = "previous_quarter",
	Last90Days = "last_90_days",
	ThisYear = "this_year",
	PreviousYear = "previous_year",
}

/**
 * The order of the periods in a list to choose from: by units — days, weeks, months, quarters,
 * years.
 */
export const SEMANTIC_PERIODS: readonly SemanticPeriod[] = [
	SemanticPeriod.Today,
	SemanticPeriod.Yesterday,
	SemanticPeriod.Last2Days,
	SemanticPeriod.ThisWeek,
	SemanticPeriod.PreviousWeek,
	SemanticPeriod.Last7Days,
	SemanticPeriod.ThisMonth,
	SemanticPeriod.PreviousMonth,
	SemanticPeriod.Last30Days,
	SemanticPeriod.ThisQuarter,
	SemanticPeriod.PreviousQuarter,
	SemanticPeriod.Last90Days,
	SemanticPeriod.ThisYear,
	SemanticPeriod.PreviousYear,
];

/** The schema of a period's key: an unknown key is refused, not quietly replaced by a default. */
export const zSemanticPeriod: z.ZodEnum<typeof SemanticPeriod> = z.enum(SemanticPeriod);

const KNOWN_PERIODS: ReadonlySet<string> = new Set(SEMANTIC_PERIODS);

/** The value is the key of a known semantic period. */
export function isSemanticPeriod(value: unknown): value is SemanticPeriod {
	return typeof value === "string" && KNOWN_PERIODS.has(value);
}

/** A period in calendar days: the first and the last day, both included. */
export interface PlainDateRange {
	from: PlainDate;
	to: PlainDate;
}

/** A whole month: from its first day to its last. */
function wholeMonth(month: string): PlainDateRange {
	const nextMonth = addMonthsToPlainMonth(month, 1);
	return {
		from: addDaysToPlainDate(`${month}-01`, 0),
		to: addDaysToPlainDate(`${nextMonth}-01`, -1),
	};
}

/** A whole quarter starting with the month `firstMonth`: three months in a row. */
function wholeQuarter(firstMonth: string): PlainDateRange {
	return {
		from: wholeMonth(firstMonth).from,
		to: wholeMonth(addMonthsToPlainMonth(firstMonth, 2)).to,
	};
}

/** The first month of a calendar quarter: January, April, July or October. */
function quarterFirstMonth(date: PlainDate): string {
	const year = date.slice(0, 4);
	const month = Number(date.slice(5, 7));
	const first = Math.floor((month - 1) / 3) * 3 + 1;
	return `${year}-${String(first).padStart(2, "0")}`;
}

/** A whole year: from January 1 to December 31. */
function wholeYear(year: number): PlainDateRange {
	const padded = String(year).padStart(4, "0");
	return {
		from: addDaysToPlainDate(`${padded}-01-01`, 0),
		to: addDaysToPlainDate(`${padded}-12-31`, 0),
	};
}

/** "The last N days": N calendar days, today included. */
function lastDays(today: PlainDate, count: number): PlainDateRange {
	return { from: addDaysToPlainDate(today, -(count - 1)), to: today };
}

/**
 * The calendar days of a period, counted from `today`: today's date in the tenant's zone.
 *
 * The rules:
 *
 * - "this …" is the **whole** period, not up to today: this week is Monday to Sunday, this month is
 *   from its first day to its last;
 * - the week starts on `WEEK_STARTS_ON`, Monday;
 * - "the last N days" is N calendar days, today included, for any N;
 * - quarters are calendar quarters: January–March, April–June, July–September, October–December.
 *
 * Days, not moments: `dayRangeToUtc` turns the pair into moments, from the start of the first day
 * to 23:59:59.999 of the last, in the tenant's zone. So a change of the clocks doesn't shift the
 * bounds.
 */
export function semanticPeriodDays(
	period: SemanticPeriod,
	today: PlainDate | string,
): PlainDateRange {
	const day = addDaysToPlainDate(today, 0);
	const year = Number(day.slice(0, 4));

	switch (period) {
		case SemanticPeriod.Today:
			return { from: day, to: day };
		case SemanticPeriod.Yesterday: {
			const yesterday = addDaysToPlainDate(day, -1);
			return { from: yesterday, to: yesterday };
		}
		case SemanticPeriod.Last2Days:
			return lastDays(day, 2);
		case SemanticPeriod.ThisWeek: {
			const monday = weekStartOfPlainDate(day);
			return { from: monday, to: addDaysToPlainDate(monday, 6) };
		}
		case SemanticPeriod.PreviousWeek: {
			const monday = addDaysToPlainDate(weekStartOfPlainDate(day), -7);
			return { from: monday, to: addDaysToPlainDate(monday, 6) };
		}
		case SemanticPeriod.Last7Days:
			return lastDays(day, 7);
		case SemanticPeriod.ThisMonth:
			return wholeMonth(monthOfPlainDate(day));
		case SemanticPeriod.PreviousMonth:
			return wholeMonth(addMonthsToPlainMonth(monthOfPlainDate(day), -1));
		case SemanticPeriod.Last30Days:
			return lastDays(day, 30);
		case SemanticPeriod.ThisQuarter:
			return wholeQuarter(quarterFirstMonth(day));
		case SemanticPeriod.PreviousQuarter:
			return wholeQuarter(addMonthsToPlainMonth(quarterFirstMonth(day), -3));
		case SemanticPeriod.Last90Days:
			return lastDays(day, 90);
		case SemanticPeriod.ThisYear:
			return wholeYear(year);
		case SemanticPeriod.PreviousYear:
			return wholeYear(year - 1);
	}
}

/**
 * A period in moments for a query: `dateFrom` is the start of the first day, `dateTo` is
 * 23:59:59.999 of the last, both in the tenant's zone.
 *
 * "Today" is taken at the moment of the call, from `now` in the zone `timeZone`. So call the
 * function where the request goes out, not in advance: otherwise a screen left open past midnight
 * would take yesterday for "today".
 *
 * @param now The point to count from: a parameter for tests, not passed in production.
 */
export function semanticPeriodToUtc(
	period: SemanticPeriod,
	timeZone: string,
	now: Date = new Date(),
): { dateFrom: IsoDateTime; dateTo: IsoDateTime } {
	const { from, to } = semanticPeriodDays(period, todayInZone(timeZone, now));
	return dayRangeToUtc(from, to, timeZone);
}
