/**
 * Branded TypeScript types for dates and times. They give strict type checking at compile time at
 * no cost at run time.
 */

/** A calendar date without a time, as YYYY-MM-DD (such as "2026-07-23"). */
export type PlainDate = string & { readonly __brand: unique symbol };

/** A full ISO 8601 moment in UTC (such as "2026-07-23T11:30:00.000Z"). */
export type IsoDateTime = string & { readonly __brand: unique symbol };

/** A time of day as HH:mm, or HH:mm:ss with optional seconds (such as "14:30" or "14:30:00"). */
export type TimeString = string & { readonly __brand: unique symbol };

/**
 * A duration as a canonical ISO 8601 duration (such as "PT1H30M").
 *
 * A string rather than a number, on purpose: the unit is written inside the value itself, so the
 * value can't be read in the wrong unit — not on the wire, not in the state of a frontend, not in a
 * log. The compact form (a whole number of milliseconds) is the private business of storage and
 * doesn't cross the boundary of an API.
 */
export type IsoDuration = string & { readonly __brand: unique symbol };

/**
 * An ISO week as the string `YYYY-Www` (such as "2026-W38"): a week by ISO 8601, from Monday to
 * Sunday.
 *
 * A string rather than the date of its Monday: written as its Monday, a week can't be told from a
 * day by its type, and a year later nothing shows that it was a week.
 */
export type IsoWeek = string & { readonly __brand: unique symbol };

/**
 * A calendar month as the string `YYYY-MM` (such as "2026-07"): a month without a day.
 *
 * A string rather than a date on the first of the month: "July" written as "July 1" can't be told
 * from a real day by its type, and the string holds no day that wasn't there.
 */
export type PlainMonth = string & { readonly __brand: unique symbol };

/** Type assertion constructors: they cast a string that has already been checked to its brand. */
export function toPlainDate(val: string): PlainDate {
	return val as PlainDate;
}

export function toIsoDateTime(val: string): IsoDateTime {
	return val as IsoDateTime;
}

export function toTimeString(val: string): TimeString {
	return val as TimeString;
}

export function toIsoDuration(val: string): IsoDuration {
	return val as IsoDuration;
}

export function toIsoWeek(val: string): IsoWeek {
	return val as IsoWeek;
}

export function toPlainMonth(val: string): PlainMonth {
	return val as PlainMonth;
}
