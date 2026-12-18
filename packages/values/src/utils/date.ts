import { TZDate } from "@date-fns/tz";
import { z } from "zod";
import { DomainTag } from "../enums/domain-tag.js";
import { ValidationErrorCode } from "../enums/errors.js";
import type {
	IsoDateTime,
	IsoDuration,
	IsoWeek,
	PlainDate,
	PlainMonth,
	TimeString,
} from "../types/date.js";
import { toIsoDateTime, toPlainDate, toTimeString } from "../types/date.js";

const MS_PER_DAY = 86_400_000;
const MS_PER_HOUR = 3_600_000;
const MS_PER_MINUTE = 60_000;

/** The difference between two ISO dates in days (`to - from`). Fractional: it doesn't round. */
export function diffDays(from: string, to: string): number {
	return (new Date(to).getTime() - new Date(from).getTime()) / MS_PER_DAY;
}

/**
 * The zod schema of a calendar date YYYY-MM-DD (PlainDate).
 *
 * `z.iso.date()` rather than a regex of its own, `^\d{4}-\d{2}-\d{2}$`, for two reasons. A formal
 * one: the regex let through dates that don't exist (`2026-02-31`, `2026-13-01`), so it checked the
 * form of the record and not the date. A practical one: the built-in format reaches the JSON schema
 * as `format: "date"`, and by it the choice of a control tells a date without a time from any
 * string. With a regex of its own, a date field couldn't be told from text, and it would need a
 * domain tag where the standard is enough.
 */
export const zPlainDate = z.iso.date().transform((val) => val as PlainDate);

/** The zod schema of an exact ISO 8601 date and time (IsoDateTime): UTC 'Z' or an offset. */
export const zIsoDateTime = z
	.string()
	.datetime({ offset: true })
	.transform((val) => val as IsoDateTime);

/** The zod schema of a time of day, HH:mm or HH:mm:ss (TimeString). */
export const zTimeString = z
	.string()
	.regex(/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/)
	.transform((val) => val as TimeString);

/**
 * The zod schema of an ISO 8601 duration (IsoDuration).
 *
 * It accepts widely (`PT90M`, `P1D`, fractional seconds, any case) and **gives back strictly the
 * canonical form**: `transform` sees to that. The canonical form is not cosmetic here: `PT90M` and
 * `PT1H30M` are one value with different strings, and the diff of a form and the comparison of
 * state work with the string. Without bringing the input to the canonical form, they would show a
 * change where there is none.
 *
 * The schema doesn't limit the range: "no more than 8 hours" is a property of a particular field,
 * not of the domain type. A model adds the limit with `.refine` on top of this schema.
 *
 * The tag `domain: "duration"` is required for exactly the same reason as for a price: in the JSON
 * schema a duration is `{ type: "string" }`, and without the tag the choice of a control would draw
 * a duration picker as a plain text field (`DomainTag`).
 */
export const zIsoDuration = z
	.string()
	// The message is a machine code, not a text: the issue of a `.refine` is always `custom`, and
	// whoever turns the issues of zod into the details of an error puts the message straight into
	// the code. The words for a person live in the dictionaries of the interface
	// (`validation.INVALID_DURATION`).
	.refine((val) => isoDurationToMs(val) !== null, ValidationErrorCode.InvalidDuration)
	.transform((val) => msToIsoDuration(isoDurationToMs(val) as number) as IsoDuration)
	.meta({ domain: DomainTag.Duration });

/**
 * Converts the local wall-clock time of a time zone (PlainDate + TimeString + an IANA timeZone)
 * into an exact UTC IsoDateTime. It uses TZDate of @date-fns/tz to handle the switches to and from
 * daylight saving time (DST) correctly.
 */
export function zonedWallTimeToUtc(
	plainDate: PlainDate | string,
	timeString: TimeString | string,
	timeZone: string,
): IsoDateTime {
	const [year, month, day] = plainDate.split("-").map((s) => Number.parseInt(s, 10)) as [
		number,
		number,
		number,
	];
	const timeParts = timeString.split(":").map((s) => Number.parseInt(s, 10));
	const hours = timeParts[0] ?? 0;
	const minutes = timeParts[1] ?? 0;
	const seconds = timeParts[2] ?? 0;

	const tzDate = new TZDate(year, month - 1, day, hours, minutes, seconds, timeZone);
	return toIsoDateTime(new Date(tzDate.getTime()).toISOString());
}

/** The exact UTC IsoDateTime of the start of a day (00:00:00.000) in the given time zone. */
export function startOfDayUtc(plainDate: PlainDate | string, timeZone: string): IsoDateTime {
	return zonedWallTimeToUtc(plainDate, "00:00:00", timeZone);
}

/**
 * The exact UTC IsoDateTime of the end of a day (23:59:59.999) in the given time zone. It ends at
 * `.999` milliseconds, which the end of a range in a date range picker needs.
 */
export function endOfDayUtc(plainDate: PlainDate | string, timeZone: string): IsoDateTime {
	const [year, month, day] = plainDate.split("-").map((s) => Number.parseInt(s, 10)) as [
		number,
		number,
		number,
	];
	const tzDate = new TZDate(year, month - 1, day, 23, 59, 59, 999, timeZone);
	return toIsoDateTime(new Date(tzDate.getTime()).toISOString());
}

/**
 * Today's calendar date in the given time zone.
 *
 * `new Date().toISOString().slice(0, 10)` gives the date in UTC, not in the tenant's zone: for a
 * business in Kyiv at 01:00 that is still yesterday. Screens must ask for "today" here, not the
 * user's device.
 */
export function todayInZone(timeZone: string, now: Date = new Date()): PlainDate {
	const tzDate = new TZDate(now.getTime(), timeZone);
	const month = String(tzDate.getMonth() + 1).padStart(2, "0");
	const day = String(tzDate.getDate()).padStart(2, "0");
	return toPlainDate(`${tzDate.getFullYear()}-${month}-${day}`);
}

/**
 * Shifts a calendar date by `days` days (may be negative).
 *
 * The arithmetic is in UTC on purpose: a `PlainDate` is a cell of a calendar without a time, so
 * the switches to and from daylight saving time don't touch it, and the shift is always even.
 */
export function addDaysToPlainDate(plainDate: PlainDate | string, days: number): PlainDate {
	const [year, month, day] = plainDate.split("-").map((s) => Number.parseInt(s, 10)) as [
		number,
		number,
		number,
	];
	const shifted = new Date(Date.UTC(year, month - 1, day + days));
	return toPlainDate(shifted.toISOString().slice(0, 10));
}

// ─── ISO week and calendar month ───

/** Exactly `YYYY-Www`, the week 01–53. Leading zeros are required: the order rests on them. */
const ISO_WEEK = /^(\d{4})-W(0[1-9]|[1-4]\d|5[0-3])$/;

/** Exactly `YYYY-MM`, the month 01–12. Leading zeros are required: the order rests on them. */
const PLAIN_MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

/**
 * The day of the week of a calendar date, `0` being Sunday (Sakamoto's method).
 *
 * Arithmetic on numbers, not on `Date`: a week has no hour and no zone, and there is no reason to
 * turn it into a moment.
 */
function dayOfWeek(year: number, month: number, day: number): number {
	const offsets = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4];
	const y = month < 3 ? year - 1 : year;
	return (
		(y +
			Math.floor(y / 4) -
			Math.floor(y / 100) +
			Math.floor(y / 400) +
			(offsets[month - 1] as number) +
			day) %
		7
	);
}

/**
 * How many ISO weeks a year has: 53 if the year starts on a Thursday, or if a leap year starts on a
 * Wednesday; otherwise 52. 2026 has 53, 2027 has 52.
 */
export function isoWeeksInYear(year: number): 52 | 53 {
	const jan1 = dayOfWeek(year, 1, 1);
	const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
	return jan1 === 4 || (leap && jan1 === 3) ? 53 : 52;
}

/**
 * The string is an ISO week that exists: the form `YYYY-Www`, and a 53rd week only in a year that
 * has one.
 */
export function isIsoWeek(value: string): value is IsoWeek {
	const match = ISO_WEEK.exec(value);
	return match !== null && Number(match[2]) <= isoWeeksInYear(Number(match[1]));
}

/**
 * The zod schema of an ISO week (IsoWeek).
 *
 * Two codes, as for a calendar date: a wrong form is `INVALID_FORMAT`, and a 53rd week of a year
 * that doesn't have one is `INVALID_WEEK`. They are fixed differently: in the first case the week
 * was written wrong, in the second there will be no such week.
 *
 * A refusal has exactly one code. `abort` on the pattern is required: without it zod runs the
 * check that the week exists after a wrong form too, and `2026-W5` would get both codes (found by a
 * request to an API).
 *
 * The type is written out: without it TypeScript expands the brand of the week in the type of a
 * model that uses the schema, and can't name its unique symbol in the declaration of the model
 * (TS2527).
 */
export const zIsoWeek: z.ZodPipe<z.ZodString, z.ZodTransform<IsoWeek, string>> = z
	.string()
	.regex(ISO_WEEK, { abort: true })
	.refine((val) => isIsoWeek(val), ValidationErrorCode.InvalidWeek)
	.transform((val) => val as IsoWeek);

/**
 * The Monday of an ISO week: its first day.
 *
 * The first week of a year is the one with January 4 in it (ISO 8601), so the Monday of the first
 * week may fall in December of the year before: for `2026-W01` it is 2025-12-29. The Sunday of the
 * week is `addDaysToPlainDate(isoWeekStart(week), 6)`.
 *
 * Arithmetic on numbers and `addDaysToPlainDate`, not on a `Date` in a zone: a week has no hour.
 */
export function isoWeekStart(week: IsoWeek | string): PlainDate {
	const year = Number(week.slice(0, 4));
	const number = Number(week.slice(6, 8));
	// The day of the week of January 4, counted from Monday: 1 is Monday, 7 is Sunday.
	const january4 = dayOfWeek(year, 1, 4) || 7;
	const firstMonday = addDaysToPlainDate(`${String(year).padStart(4, "0")}-01-04`, 1 - january4);
	return addDaysToPlainDate(firstMonday, (number - 1) * 7);
}

/**
 * The ISO week that a calendar day falls in.
 *
 * The year of a week is the year of its Thursday, so the last days of December may be the first
 * week of the next year, and the first days of January the last week of the year before:
 * 2025-12-29 is in `2026-W01`, and 2027-01-03 is in `2026-W53`.
 */
export function isoWeekOfPlainDate(date: PlainDate | string): IsoWeek {
	const [year, month, day] = date.split("-").map((s) => Number.parseInt(s, 10)) as [
		number,
		number,
		number,
	];
	// The day of the week counted from Monday: 1 is Monday, 7 is Sunday.
	const weekday = dayOfWeek(year, month, day) || 7;
	const thursday = addDaysToPlainDate(date, 4 - weekday);
	const [weekYear, thursdayMonth, thursdayDay] = thursday
		.split("-")
		.map((s) => Number.parseInt(s, 10)) as [number, number, number];
	const dayOfYear =
		(Date.UTC(weekYear, thursdayMonth - 1, thursdayDay) - Date.UTC(weekYear, 0, 1)) / 86_400_000;
	const number = Math.floor(dayOfYear / 7) + 1;
	return `${String(weekYear).padStart(4, "0")}-W${String(number).padStart(2, "0")}` as IsoWeek;
}

/**
 * How many weeks from `from` to `to` (`to - from`); negative if `to` is earlier.
 *
 * Counted by the Mondays of the weeks, not by their numbers: at the turn of a year the numbers
 * don't subtract — from `2026-W53` to `2027-W01` is one week, and from `2026-W01` to `2027-W01`
 * there are 53, because 2026 has 53 weeks.
 *
 * A Monday is a calendar date, and `diffDays` parses it as midnight UTC, so the difference is
 * always a multiple of seven; the rounding only guards against fractional arithmetic.
 */
export function diffIsoWeeks(from: IsoWeek | string, to: IsoWeek | string): number {
	return Math.round(diffDays(isoWeekStart(from), isoWeekStart(to)) / 7);
}

/**
 * Shifts an ISO week by a whole number of weeks; a negative number goes back.
 *
 * The shift goes by Mondays, seven days at a time, not by numbers: the calendar counts the turn of
 * a year, the 53rd week included — after `2026-W53` comes `2027-W01`.
 */
export function addIsoWeeks(week: IsoWeek | string, weeks: number): IsoWeek {
	return isoWeekOfPlainDate(addDaysToPlainDate(isoWeekStart(week), weeks * 7));
}

/** The weeks from `from` to `to` inclusive, ascending. Empty if `from` is later than `to`. */
export function isoWeeksBetween(from: IsoWeek | string, to: IsoWeek | string): IsoWeek[] {
	const count = diffIsoWeeks(from, to);
	const weeks: IsoWeek[] = [];
	for (let offset = 0; offset <= count; offset++) weeks.push(addIsoWeeks(from, offset));
	return weeks;
}

/**
 * The first day of the week is **Monday**: `1` in the count of `Date#getDay` and `date-fns`, where
 * `0` is Sunday.
 *
 * It is fixed explicitly, not derived from the language of the interface or from the locale. The
 * week is a property of a country, not of a language: in `enUS` it starts on Sunday, and switching
 * the interface to English would shift both the layout of the calendar and "this week". When
 * another first day is needed, an explicit setting will appear, and the value will come as a
 * parameter.
 *
 * One constant for everything: the calendar of `@verstat/ui` is laid out by it, and the semantic
 * periods are counted by it. An ISO week (`IsoWeek`) starts on Monday by the standard itself and
 * doesn't depend on it.
 */
export const WEEK_STARTS_ON = 1 as const;

/** The first day (`WEEK_STARTS_ON`) of the week that a calendar day falls in. */
export function weekStartOfPlainDate(date: PlainDate | string): PlainDate {
	const [year, month, day] = date.split("-").map((s) => Number.parseInt(s, 10)) as [
		number,
		number,
		number,
	];
	const offset = (dayOfWeek(year, month, day) - WEEK_STARTS_ON + 7) % 7;
	return addDaysToPlainDate(date, -offset);
}

/**
 * The zod schema of a calendar month (PlainMonth). A wrong form is `INVALID_FORMAT`: a month that
 * matches the pattern and still doesn't exist can't happen.
 *
 * No `format` appears in the JSON Schema, as there is none for a month, so the application's layer
 * of attributes sets the control of the field. The type is written out for the same reason as for
 * the week.
 */
export const zPlainMonth: z.ZodPipe<z.ZodString, z.ZodTransform<PlainMonth, string>> = z
	.string()
	.regex(PLAIN_MONTH)
	.transform((val) => val as PlainMonth);

/** The month that a calendar day falls in: a slice of the string of the date. */
export function monthOfPlainDate(date: PlainDate | string): PlainMonth {
	return date.slice(0, 7) as PlainMonth;
}

/**
 * Shifts a month by a whole number of months; a negative number goes back.
 *
 * Arithmetic on the numbers of the year and the month, not on a `Date`: a month has no hour, zone
 * or day, so there is no reason to turn it into a moment, and none to catch a shift by a day.
 */
export function addMonthsToPlainMonth(month: PlainMonth | string, months: number): PlainMonth {
	const year = Number(month.slice(0, 4));
	const index = Number(month.slice(5, 7)) - 1 + months;

	const shiftedYear = year + Math.floor(index / 12);
	// In JS the remainder of a negative number is negative: bring it into 0..11.
	const shiftedMonth = ((index % 12) + 12) % 12;

	return `${String(shiftedYear).padStart(4, "0")}-${String(shiftedMonth + 1).padStart(2, "0")}` as PlainMonth;
}

/** The months from `from` to `to` inclusive, ascending. Empty if `from` is later than `to`. */
export function plainMonthsBetween(
	from: PlainMonth | string,
	to: PlainMonth | string,
): PlainMonth[] {
	const months: PlainMonth[] = [];
	for (let month = from as PlainMonth; month <= to; month = addMonthsToPlainMonth(month, 1)) {
		months.push(month);
	}
	return months;
}

/**
 * Expands the bounds of a range of calendar dates into UTC instants for the query of a Mutable
 * entity: `from` → the start of its day (00:00:00.000), `to` → the end of its day (23:59:59.999),
 * both in the given time zone.
 *
 * It knows nothing of the limits of the window (a number of days, which differs from model to
 * model), on purpose: they are the business of the model's query schema, not of calendar
 * arithmetic.
 */
export function dayRangeToUtc(
	from: PlainDate | string,
	to: PlainDate | string,
	timeZone: string,
): { dateFrom: IsoDateTime; dateTo: IsoDateTime } {
	return {
		dateFrom: startOfDayUtc(from, timeZone),
		dateTo: endOfDayUtc(to, timeZone),
	};
}

/**
 * Unpacks an exact UTC IsoDateTime into the parts of the local wall-clock time of the given time
 * zone (PlainDate + TimeString).
 */
export function utcToZonedParts(
	isoDateTime: IsoDateTime | string | null | undefined,
	timeZone: string,
): { date: PlainDate; time: TimeString } | null {
	if (!isoDateTime) {
		return null;
	}

	const tzDate = new TZDate(isoDateTime, timeZone);
	if (Number.isNaN(tzDate.getTime())) {
		return null;
	}

	const year = tzDate.getFullYear();
	const month = String(tzDate.getMonth() + 1).padStart(2, "0");
	const day = String(tzDate.getDate()).padStart(2, "0");
	const hours = String(tzDate.getHours()).padStart(2, "0");
	const minutes = String(tzDate.getMinutes()).padStart(2, "0");
	const seconds = String(tzDate.getSeconds()).padStart(2, "0");

	const plainDateStr = `${year}-${month}-${day}`;
	const timeStr = seconds !== "00" ? `${hours}:${minutes}:${seconds}` : `${hours}:${minutes}`;

	return {
		date: toPlainDate(plainDateStr),
		time: toTimeString(timeStr),
	};
}

/** Brings a time string (HH:mm or HH:mm:ss) to the short HH:mm, for display in an interface. */
export function formatTimeHHmm(time: TimeString | string): string {
	return time.slice(0, 5);
}

/**
 * Parses an ISO 8601 duration into milliseconds: the unit that arithmetic counts in and that
 * storage keeps a duration in.
 *
 * It accepts more than the canonical form: days (`P1D`), overflowing components (`PT90M`),
 * fractional seconds down to milliseconds (`PT1.5S`), any case. A day is taken as exactly 24 hours:
 * this type has no calendar meaning ("the same hour of the next day"); that belongs to calendar
 * shifts, not to a duration.
 *
 * On an invalid form it returns `null`, not zero: quietly masking garbage with zero gives a
 * duration of 0 minutes instead of a validation error.
 */
export function isoDurationToMs(isoDuration: string | null | undefined): number | null {
	if (!isoDuration || typeof isoDuration !== "string") {
		return null;
	}

	const str = isoDuration.trim();
	const match = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)(?:\.(\d{1,3}))?S)?)?$/i.exec(str);
	if (!match || match[0].toUpperCase() === "P" || match[0].toUpperCase() === "PT") {
		return null;
	}

	const days = match[1] ? Number.parseInt(match[1], 10) : 0;
	const hours = match[2] ? Number.parseInt(match[2], 10) : 0;
	const minutes = match[3] ? Number.parseInt(match[3], 10) : 0;
	const seconds = match[4] ? Number.parseInt(match[4], 10) : 0;
	// The fraction of a second is parsed as whole milliseconds: multiplying "PT1.234S" by 1000
	// would give 1233.9999999999998 (binary floating point).
	const millis = match[5] ? Number.parseInt(match[5].padEnd(3, "0"), 10) : 0;

	return (
		days * MS_PER_DAY + hours * MS_PER_HOUR + minutes * MS_PER_MINUTE + seconds * 1000 + millis
	);
}

/**
 * Builds the **canonical** ISO 8601 duration from milliseconds: `PT[nH][nM][nS]`, zero as `PT0S`,
 * milliseconds as a fraction of a second (`PT1.5S`).
 *
 * There is one canonical form for the whole system, because the string is compared directly (the
 * diff of a form, the comparison of state): one value must have one record. Days don't go into the
 * canonical form: see `isoDurationToMs` on calendar meaning.
 *
 * Returns `null` for null, undefined, NaN and negative numbers: with the same value a control
 * clears the field (`clearable`).
 */
export function msToIsoDuration(ms: number | null | undefined): IsoDuration | null {
	if (ms === null || ms === undefined || !Number.isFinite(ms) || ms < 0) {
		return null;
	}

	const total = Math.round(ms);
	if (total === 0) {
		return "PT0S" as IsoDuration;
	}

	const hours = Math.floor(total / MS_PER_HOUR);
	const minutes = Math.floor((total % MS_PER_HOUR) / MS_PER_MINUTE);
	const seconds = Math.floor((total % MS_PER_MINUTE) / 1000);
	const millis = total % 1000;

	let out = "PT";
	if (hours > 0) out += `${hours}H`;
	if (minutes > 0) out += `${minutes}M`;
	if (seconds > 0 || millis > 0) {
		const frac = millis > 0 ? `.${String(millis).padStart(3, "0").replace(/0+$/, "")}` : "";
		out += `${seconds}${frac}S`;
	}

	return out as IsoDuration;
}

/** The short labels of the units of a duration in one language. */
export interface DurationUnitLabels {
	/** The hour within a composite duration: "hr" in "1 hr, 30 min". */
	hour: string;
	/** The hour as a label of its own, in a list of hours to choose from: "hr" in "2 hr". */
	hourOption: string;
	minute: string;
	second: string;
	/** How a zero or unreadable duration reads, as a whole text: "0 min". */
	zero: string;
}

/**
 * The code of the language of a duration: any BCP 47 code, with a region or without (`uk`,
 * `en-US`). The set is open: `Intl.DurationFormat` writes durations in every language it has data
 * for.
 */
export type DurationLocale = string;

/**
 * The short labels of the units of a duration in a language, as `Intl.DurationFormat` writes them
 * in the short style. The platform knows the units of every language, so there is no table of
 * them here.
 *
 * Each label is the part of type `unit` of one formatted duration: `hour`, `minute` and `second`
 * of "1 hr, 30 min, 30 sec", and `hourOption` of "2 hr". In a language whose short units change
 * with the number, a label is the form for that number.
 *
 * A language the platform has no data for falls back the way `Intl` falls back: to a more general
 * code, or to the default language of the runtime. A malformed code throws the `RangeError` of
 * `Intl`.
 */
export function durationUnitLabels(locale: string): DurationUnitLabels {
	const short = new Intl.DurationFormat(locale, { style: "short" });
	const composite = short.formatToParts({ hours: 1, minutes: 30, seconds: 30 });
	return {
		hour: unitLabel(composite, "hour"),
		hourOption: unitLabel(short.formatToParts({ hours: 2 }), "hour"),
		minute: unitLabel(composite, "minute"),
		second: unitLabel(composite, "second"),
		zero: zeroDuration(locale),
	};
}

/** The text of the unit `unit` in the parts of a formatted duration; empty if there is none. */
function unitLabel(
	parts: Intl.DurationFormatPart[],
	unit: Intl.DurationFormatUnitSingular,
): string {
	return parts.find((part) => part.type === "unit" && part.unit === unit)?.value ?? "";
}

/**
 * How a zero duration reads in a language: "0 min". `Intl.DurationFormat` writes a duration of
 * zeros as an empty string, so the minutes are shown always.
 */
function zeroDuration(locale: string): string {
	return new Intl.DurationFormat(locale, { style: "short", minutesDisplay: "always" }).format({
		minutes: 0,
	});
}

/**
 * A duration in words for an interface, as `Intl.DurationFormat` writes it in the short style:
 * "PT1H30M" is "1 hr, 30 min" in English and "1 год і 30 хв" in Ukrainian.
 *
 * Hours, minutes and seconds; a day counts as 24 hours. Seconds show only when there are any: most
 * durations are whole minutes. The duration is rounded to whole seconds before it is split into
 * units, so a carry goes up: "PT1M59.6S" is "2 min", not "1 min, 60 sec". A zero, invalid or
 * missing duration reads as zero, the same text as `durationUnitLabels(locale).zero`, not as an
 * empty string, and so does one under half a second.
 *
 * A language the platform has no data for falls back the way `Intl` falls back: to a more general
 * code, or to the default language of the runtime. A malformed code throws the `RangeError` of
 * `Intl`.
 */
export function formatDurationHuman(
	isoDuration: IsoDuration | string | null | undefined,
	locale: string,
): string {
	const ms = isoDurationToMs(isoDuration);
	if (ms === null || ms <= 0) {
		return zeroDuration(locale);
	}

	// Rounded as a whole, not second by second: rounding the seconds alone gave "1 min, 60 sec".
	const rounded = Math.round(ms / 1000) * 1000;
	// Less than half a second rounds to nothing to show.
	if (rounded === 0) {
		return zeroDuration(locale);
	}

	const hours = Math.floor(rounded / MS_PER_HOUR);
	const minutes = Math.floor((rounded % MS_PER_HOUR) / MS_PER_MINUTE);
	const seconds = (rounded % MS_PER_MINUTE) / 1000;
	return new Intl.DurationFormat(locale, { style: "short" }).format({ hours, minutes, seconds });
}
