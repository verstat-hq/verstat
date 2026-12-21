import { describe, expect, it } from "vitest";
import { ValidationErrorCode } from "../enums/errors.js";
import {
	addDaysToPlainDate,
	addIsoWeeks,
	addMonthsToPlainMonth,
	dayRangeToUtc,
	diffDays,
	diffIsoWeeks,
	durationUnitLabels,
	endOfDayUtc,
	formatDurationHuman,
	formatTimeHHmm,
	isIsoWeek,
	isoDurationToMs,
	isoWeekOfPlainDate,
	isoWeekStart,
	isoWeeksBetween,
	isoWeeksInYear,
	monthOfPlainDate,
	msToIsoDuration,
	plainMonthsBetween,
	startOfDayUtc,
	todayInZone,
	utcToZonedParts,
	zonedWallTimeToUtc,
} from "./date.js";
import {
	zIsoDateTime,
	zIsoDuration,
	zIsoWeek,
	zPlainDate,
	zPlainMonth,
	zTimeString,
} from "./date-schemas.js";

describe("utils/date - Date Standard & Wall-Time Converters", () => {
	describe("diffDays", () => {
		it("calculates difference in days correctly", () => {
			const days = diffDays("2026-07-01T00:00:00.000Z", "2026-07-11T00:00:00.000Z");
			expect(days).toBe(10);
		});
	});

	describe("zPlainDate", () => {
		it("validates correct YYYY-MM-DD strings", () => {
			const res = zPlainDate.safeParse("2026-07-23");
			expect(res.success).toBe(true);
			if (res.success) {
				expect(res.data).toBe("2026-07-23");
			}
		});

		it("rejects invalid date formats or full ISO strings", () => {
			expect(zPlainDate.safeParse("2026-7-23").success).toBe(false);
			expect(zPlainDate.safeParse("23-07-2026").success).toBe(false);
			expect(zPlainDate.safeParse("2026-07-23T14:30:00Z").success).toBe(false);
		});

		// The form is right and the date doesn't exist: a regex let such dates through.
		it("rejects impossible calendar dates", () => {
			expect(zPlainDate.safeParse("2026-02-31").success).toBe(false);
			expect(zPlainDate.safeParse("2026-13-01").success).toBe(false);
			expect(zPlainDate.safeParse("2024-02-29").success).toBe(true); // a leap year: it exists
		});
	});

	describe("zIsoDateTime", () => {
		it("validates correct ISO 8601 UTC and offset strings", () => {
			const resUtc = zIsoDateTime.safeParse("2026-07-23T11:30:00.000Z");
			expect(resUtc.success).toBe(true);

			const resOffset = zIsoDateTime.safeParse("2026-07-23T14:30:00+03:00");
			expect(resOffset.success).toBe(true);
		});

		it("rejects plain dates or invalid ISO strings", () => {
			expect(zIsoDateTime.safeParse("2026-07-23").success).toBe(false);
			expect(zIsoDateTime.safeParse("invalid-date").success).toBe(false);
		});
	});

	describe("zTimeString", () => {
		it("validates HH:mm and HH:mm:ss strings", () => {
			expect(zTimeString.safeParse("00:00").success).toBe(true);
			expect(zTimeString.safeParse("14:30").success).toBe(true);
			expect(zTimeString.safeParse("23:59:59").success).toBe(true);
		});

		it("rejects invalid time values", () => {
			expect(zTimeString.safeParse("24:00").success).toBe(false);
			expect(zTimeString.safeParse("14:60").success).toBe(false);
			expect(zTimeString.safeParse("9:30").success).toBe(false);
		});
	});

	describe("zIsoDuration", () => {
		it("validates ISO 8601 durations", () => {
			expect(zIsoDuration.safeParse("PT1H30M").success).toBe(true);
			expect(zIsoDuration.safeParse("PT0S").success).toBe(true);
			expect(zIsoDuration.safeParse("P1D").success).toBe(true);
		});

		it("rejects numbers, empty durations and garbage", () => {
			expect(zIsoDuration.safeParse(90).success).toBe(false);
			expect(zIsoDuration.safeParse("90").success).toBe(false);
			expect(zIsoDuration.safeParse("P").success).toBe(false);
			expect(zIsoDuration.safeParse("PT").success).toBe(false);
			expect(zIsoDuration.safeParse("-PT1H").success).toBe(false);
			expect(zIsoDuration.safeParse("").success).toBe(false);
		});

		// The canonical form on input is what the diff of a form rests on: one value must have one
		// string, otherwise PT90M against PT1H30M reads as an edit.
		it("canonicalizes on parse", () => {
			expect(zIsoDuration.parse("PT90M")).toBe("PT1H30M");
			expect(zIsoDuration.parse("pt1h30m")).toBe("PT1H30M");
			expect(zIsoDuration.parse("P1D")).toBe("PT24H");
			expect(zIsoDuration.parse("PT0M")).toBe("PT0S");
		});
	});

	describe("zonedWallTimeToUtc and utcToZonedParts", () => {
		it("converts wall-clock time in Europe/Kyiv to UTC IsoDateTime", () => {
			// In July Kyiv is at UTC+3: 14:30:00 in Kyiv is 11:30:00 UTC.
			const iso = zonedWallTimeToUtc("2026-07-23", "14:30", "Europe/Kyiv");
			expect(iso).toBe("2026-07-23T11:30:00.000Z");
		});

		it("converts UTC IsoDateTime back to wall-clock date and time parts", () => {
			const parts = utcToZonedParts("2026-07-23T11:30:00.000Z", "Europe/Kyiv");
			expect(parts).toEqual({
				date: "2026-07-23",
				time: "14:30",
			});
		});

		it("returns null on null or invalid UTC string in utcToZonedParts", () => {
			expect(utcToZonedParts(null, "Europe/Kyiv")).toBeNull();
			expect(utcToZonedParts("invalid-date", "Europe/Kyiv")).toBeNull();
		});
	});

	describe("startOfDayUtc and endOfDayUtc", () => {
		it("returns 00:00:00.000 start of day in UTC for Europe/Kyiv (UTC+3 in summer)", () => {
			const startIso = startOfDayUtc("2026-07-23", "Europe/Kyiv");
			expect(startIso).toBe("2026-07-22T21:00:00.000Z");
		});

		it("returns 23:59:59.999 inclusive end of day in UTC for Europe/Kyiv (UTC+3 in summer)", () => {
			const endIso = endOfDayUtc("2026-07-23", "Europe/Kyiv");
			expect(endIso).toBe("2026-07-23T20:59:59.999Z");
		});
	});

	describe("todayInZone", () => {
		it("returns the zone's date, not the device's, when it is already tomorrow in Kyiv", () => {
			// 22:30 UTC is 01:30 of the next day in Kyiv (summer, UTC+3).
			const now = new Date("2026-07-22T22:30:00.000Z");
			expect(todayInZone("Europe/Kyiv", now)).toBe("2026-07-23");
		});

		it("for the same moment in the UTC zone returns the day before", () => {
			const now = new Date("2026-07-22T22:30:00.000Z");
			expect(todayInZone("UTC", now)).toBe("2026-07-22");
		});
	});

	describe("dayRangeToUtc", () => {
		it("expands the calendar bounds into an inclusive UTC window", () => {
			const range = dayRangeToUtc("2026-07-23", "2026-07-24", "Europe/Kyiv");
			expect(range).toEqual({
				dateFrom: "2026-07-22T21:00:00.000Z",
				dateTo: "2026-07-24T20:59:59.999Z",
			});
		});

		it("a window of one day doesn't collapse and covers exactly one day of the zone", () => {
			const { dateFrom, dateTo } = dayRangeToUtc("2026-07-23", "2026-07-23", "Europe/Kyiv");
			expect(new Date(dateTo).getTime() - new Date(dateFrom).getTime()).toBe(86_400_000 - 1);
		});

		it("a window across the switch to summer time is an hour short of two days", () => {
			// On March 29, 2026 Kyiv goes to UTC+3: the day of the switch is an hour shorter, so the
			// window of March 28–29 is shorter than two calendar days.
			const { dateFrom, dateTo } = dayRangeToUtc("2026-03-28", "2026-03-29", "Europe/Kyiv");
			const hours = (new Date(dateTo).getTime() - new Date(dateFrom).getTime()) / 3_600_000;
			expect(hours).toBeCloseTo(47, 3);
		});
	});

	describe("DST transitions in Europe/Kyiv", () => {
		it("handles spring-forward DST transition correctly (March 29, 2026 in Kyiv)", () => {
			// Before the switch (winter, UTC+2).
			const winterIso = zonedWallTimeToUtc("2026-03-28", "12:00", "Europe/Kyiv");
			expect(winterIso).toBe("2026-03-28T10:00:00.000Z");

			// After the switch (summer, UTC+3).
			const summerIso = zonedWallTimeToUtc("2026-03-30", "12:00", "Europe/Kyiv");
			expect(summerIso).toBe("2026-03-30T09:00:00.000Z");
		});

		it("handles fall-back DST transition correctly (October 25, 2026 in Kyiv)", () => {
			// Before the autumn switch (summer, UTC+3).
			const beforeFallIso = zonedWallTimeToUtc("2026-10-24", "12:00", "Europe/Kyiv");
			expect(beforeFallIso).toBe("2026-10-24T09:00:00.000Z");

			// After the autumn switch (winter, UTC+2).
			const afterFallIso = zonedWallTimeToUtc("2026-10-26", "12:00", "Europe/Kyiv");
			expect(afterFallIso).toBe("2026-10-26T10:00:00.000Z");
		});
	});

	describe("formatTimeHHmm", () => {
		it("trims seconds if present", () => {
			expect(formatTimeHHmm("14:30:45")).toBe("14:30");
			expect(formatTimeHHmm("09:15")).toBe("09:15");
		});
	});

	describe("msToIsoDuration: the canonical form", () => {
		it("builds the canonical PT[nH][nM][nS]", () => {
			expect(msToIsoDuration(0)).toBe("PT0S");
			expect(msToIsoDuration(45 * 60_000)).toBe("PT45M");
			expect(msToIsoDuration(90 * 60_000)).toBe("PT1H30M");
			expect(msToIsoDuration(120 * 60_000)).toBe("PT2H");
			expect(msToIsoDuration(30_000)).toBe("PT30S");
			expect(msToIsoDuration(1500)).toBe("PT1.5S");
			expect(msToIsoDuration(1234)).toBe("PT1.234S");
		});

		it("returns null for null, undefined and negative numbers (a cleared field)", () => {
			expect(msToIsoDuration(null)).toBeNull();
			expect(msToIsoDuration(undefined)).toBeNull();
			expect(msToIsoDuration(-10)).toBeNull();
			expect(msToIsoDuration(Number.NaN)).toBeNull();
		});
	});

	describe("isoDurationToMs", () => {
		it("parses an ISO 8601 duration, overflowing components and days included", () => {
			expect(isoDurationToMs("PT0S")).toBe(0);
			expect(isoDurationToMs("PT45M")).toBe(45 * 60_000);
			expect(isoDurationToMs("PT1H30M")).toBe(90 * 60_000);
			expect(isoDurationToMs("PT90M")).toBe(90 * 60_000);
			expect(isoDurationToMs("P1D")).toBe(86_400_000);
			expect(isoDurationToMs("pt2h")).toBe(2 * 3_600_000);
		});

		// Fractional seconds are parsed as integers: 1.234 * 1000 in binary floating point gives
		// 1233.9999999999998, and storage keeps a whole number.
		it("parses fractional seconds without a loss to floating point", () => {
			expect(isoDurationToMs("PT1.5S")).toBe(1500);
			expect(isoDurationToMs("PT1.234S")).toBe(1234);
			expect(isoDurationToMs("PT0.001S")).toBe(1);
		});

		it("returns null rather than quietly masking garbage with zero", () => {
			expect(isoDurationToMs("invalid")).toBeNull();
			expect(isoDurationToMs("")).toBeNull();
			expect(isoDurationToMs("P")).toBeNull();
			expect(isoDurationToMs("PT")).toBeNull();
			expect(isoDurationToMs(null)).toBeNull();
		});
	});

	describe("round trip ISO ↔ ms", () => {
		it("the canonical form survives both conversions unchanged", () => {
			for (const iso of ["PT0S", "PT5M", "PT1H30M", "PT8H", "PT24H", "PT1.5S"]) {
				expect(msToIsoDuration(isoDurationToMs(iso) as number)).toBe(iso);
			}
		});
	});

	describe("formatDurationHuman", () => {
		it("formats an ISO duration in uk and en", () => {
			expect(formatDurationHuman("PT45M", "uk")).toBe("45 хв");
			expect(formatDurationHuman("PT1H30M", "uk")).toBe("1 год і 30 хв");
			expect(formatDurationHuman("PT2H", "uk")).toBe("2 год");

			expect(formatDurationHuman("PT45M", "en")).toBe("45 min");
			expect(formatDurationHuman("PT1H30M", "en")).toBe("1 hr, 30 min");
			expect(formatDurationHuman("PT2H", "en")).toBe("2 hr");
		});

		it("formats in Russian, and a regional code reads as its language", () => {
			expect(formatDurationHuman("PT1H30M", "ru")).toBe("1 ч 30 мин");
			expect(formatDurationHuman("PT45M", "ru-RU")).toBe("45 мин");
			expect(formatDurationHuman(null, "ru")).toBe("0 мин");
		});

		it("a malformed language code is the RangeError of Intl", () => {
			expect(() => formatDurationHuman("PT45M", "not a locale")).toThrow(RangeError);
			expect(() => durationUnitLabels("not a locale")).toThrow(RangeError);
		});

		it("shows seconds only when there are any", () => {
			expect(formatDurationHuman("PT30S", "uk")).toBe("30 с");
			expect(formatDurationHuman("PT1M30S", "uk")).toBe("1 хв і 30 с");
		});

		it("rounds the whole duration to seconds before splitting it, so a carry goes up", () => {
			// Rounding the seconds alone gave "1 min, 60 sec" and "59 min, 60 sec".
			expect(formatDurationHuman("PT1M59.6S", "en")).toBe("2 min");
			expect(formatDurationHuman("PT59M59.6S", "en")).toBe("1 hr");
			expect(formatDurationHuman("PT1H59M59.5S", "uk")).toBe("2 год");
			expect(formatDurationHuman("PT29.5S", "en")).toBe("30 sec");
		});

		it("shows a zero or invalid duration as zero, not as an empty string", () => {
			expect(formatDurationHuman("PT0S", "uk")).toBe("0 хв");
			expect(formatDurationHuman(null, "uk")).toBe("0 хв");
			expect(formatDurationHuman("invalid", "en")).toBe("0 min");
			// Under half a second rounds to nothing to show; half a second is a second.
			expect(formatDurationHuman("PT0.4S", "en")).toBe("0 min");
			expect(formatDurationHuman("PT0.5S", "en")).toBe("1 sec");
		});

		it("writes a language beyond uk, en and ru: kk", () => {
			expect(formatDurationHuman("PT1H30M", "kk")).toBe("1 сағ 30 мин");
			expect(formatDurationHuman("PT45M", "kk")).toBe("45 мин");
			expect(formatDurationHuman(null, "kk")).toBe("0 мин");
		});
	});

	describe("durationUnitLabels", () => {
		it("gives every label as a non-empty string in uk, en, ru and kk", () => {
			for (const locale of ["uk", "en", "ru", "kk"]) {
				for (const [unit, label] of Object.entries(durationUnitLabels(locale))) {
					expect([locale, unit, label]).toEqual([locale, unit, expect.stringMatching(/\S/)]);
				}
			}
		});
	});
});

/**
 * The issues of a refusal as zod reports them. All of them, not the first: a second issue on the
 * same value is an answer too.
 */
function issuesOf(schema: typeof zIsoWeek | typeof zPlainMonth, value: string) {
	const result = schema.safeParse(value);
	return result.success ? [] : result.error.issues;
}

describe("ISO week: IsoWeek", () => {
	it.each([
		[2015, 53],
		[2020, 53],
		[2021, 52],
		[2026, 53],
		[2027, 52],
		[2032, 53],
	] as const)("%i has %i weeks", (year, weeks) => {
		// 2015 and 2026 start on a Thursday; 2020 and 2032 are leap years that start on a Wednesday.
		expect(isoWeeksInYear(year)).toBe(weeks);
	});

	it.each(["2026-W01", "2026-W38", "2026-W53", "2020-W53"])("%s is a week that exists", (value) => {
		expect(isIsoWeek(value)).toBe(true);
	});

	it.each([
		["2027-W53", "2027 has no 53rd week"],
		["2026-W00", "there is no week zero"],
		["2026-W54", "no year has more than 53 weeks"],
		["2026-W8", "the leading zero is required"],
		["2026W38", "the hyphen is required"],
		["2026-38", "the letter W is required"],
		["26-W38", "the year has four digits"],
		["2026-w38", "the W is a capital"],
	])("%s is not a week: %s", (value) => {
		expect(isIsoWeek(value)).toBe(false);
	});

	it("a wrong form is only the format issue, a missing 53rd week only INVALID_WEEK", () => {
		expect(issuesOf(zIsoWeek, "2026-W38")).toEqual([]);
		// The check that the week exists doesn't run after a wrong form: otherwise the value would
		// get both issues, and they are fixed differently.
		for (const value of ["2026W38", "2026-W5", "2026-W54"]) {
			expect([value, issuesOf(zIsoWeek, value)]).toMatchObject([
				value,
				[{ code: "invalid_format", format: "regex" }],
			]);
		}
		expect(issuesOf(zIsoWeek, "2027-W53")).toMatchObject([
			{ code: "custom", message: ValidationErrorCode.InvalidWeek },
		]);
	});

	it.each([
		["2026-W01", "2025-12-29", "the first week starts in December: January 1, 2026 is a Thursday"],
		["2026-W02", "2026-01-05", "the next one, seven days later"],
		["2026-W53", "2026-12-28", "the 53rd week of 2026"],
		["2027-W01", "2027-01-04", "January 4, 2027 is a Monday"],
		["2020-W01", "2019-12-30", "a leap year that started on a Wednesday"],
		["2021-W01", "2021-01-04", "January 1–3, 2021 are still the 53rd week of 2020"],
		["2015-W53", "2015-12-28", "the 53rd week of a year that started on a Thursday"],
	])("%s starts on %s: %s", (week, monday) => {
		expect(isoWeekStart(week)).toBe(monday);
	});

	it.each([
		["2025-12-29", "2026-W01", "the Monday of the first week is still in December"],
		["2026-01-01", "2026-W01", "the Thursday sets the year of the week"],
		["2026-01-04", "2026-W01", "Sunday is the last day of the week"],
		["2026-01-05", "2026-W02", "the next Monday"],
		["2026-09-16", "2026-W38", "the middle of the year"],
		["2026-12-28", "2026-W53", "the 53rd week of 2026"],
		["2027-01-03", "2026-W53", "the first days of January are in the year of the week before"],
		["2027-01-04", "2027-W01", "January 4 is always in the first week"],
		["2021-01-03", "2020-W53", "after a leap year that started on a Wednesday"],
		["2019-12-30", "2020-W01", "December in the first week of the next year"],
	])("the day %s is in the week %s: %s", (date, week) => {
		expect(isoWeekOfPlainDate(date)).toBe(week);
	});

	it.each([
		["2026-W38", "2026-W38", 0, "the same week"],
		["2026-W38", "2026-W39", 1, "the next one"],
		["2026-W38", "2026-W35", -3, "earlier is negative"],
		["2026-W53", "2027-W01", 1, "the turn of a year: the numbers don't subtract"],
		["2025-W52", "2026-W01", 1, "2025 has 52 weeks"],
		["2026-W01", "2027-W01", 53, "2026 has 53 weeks"],
		["2027-W01", "2028-W01", 52, "2027 has 52"],
		["2027-W02", "2026-W50", -5, "back across the 53rd week"],
	])("from %s to %s is %i weeks: %s", (from, to, weeks) => {
		expect(diffIsoWeeks(from, to)).toBe(weeks);
	});

	it.each([
		["2026-W38", 1, "2026-W39", "the next one"],
		["2026-W52", 1, "2026-W53", "2026 has a 53rd"],
		["2026-W53", 1, "2027-W01", "across the turn of the year"],
		["2027-W01", -1, "2026-W53", "back across the 53rd"],
		["2026-W40", 0, "2026-W40", "by zero, the same one"],
	])("%s shifted by %i is %s: %s", (week, weeks, expected) => {
		expect(addIsoWeeks(week, weeks)).toBe(expected);
	});

	it("the weeks of a range, ascending and inclusive, across the turn of a year", () => {
		expect(isoWeeksBetween("2026-W52", "2027-W02")).toEqual([
			"2026-W52",
			"2026-W53",
			"2027-W01",
			"2027-W02",
		]);
		expect(isoWeeksBetween("2026-W40", "2026-W40")).toEqual(["2026-W40"]);
		expect(isoWeeksBetween("2026-W41", "2026-W40")).toEqual([]);
	});

	it("the week of a day and the Monday of a week are inverse to each other", () => {
		for (const week of ["2015-W53", "2020-W01", "2026-W01", "2026-W38", "2026-W53", "2027-W52"]) {
			const monday = isoWeekStart(week);
			expect([week, isoWeekOfPlainDate(monday)]).toEqual([week, week]);
			expect([week, isoWeekOfPlainDate(addDaysToPlainDate(monday, 6))]).toEqual([week, week]);
		}
	});
});

describe("calendar month: PlainMonth", () => {
	it("the schema accepts YYYY-MM and rejects anything else with the format issue", () => {
		expect(issuesOf(zPlainMonth, "2026-07")).toEqual([]);
		for (const value of ["2026-7", "2026-13", "2026-00", "2026-07-01", "26-07"]) {
			expect([value, issuesOf(zPlainMonth, value)]).toMatchObject([
				value,
				[{ code: "invalid_format", format: "regex" }],
			]);
		}
	});

	it("the month of a day is a slice of the date", () => {
		expect(monthOfPlainDate("2026-07-28")).toBe("2026-07");
	});

	it.each([
		["2026-07", 1, "2026-08"],
		["2026-12", 1, "2027-01"],
		["2027-01", -1, "2026-12"],
		["2026-07", -19, "2024-12"],
		["2026-07", 0, "2026-07"],
		["2026-01", 24, "2028-01"],
	] as const)("%s + %i months = %s", (month, delta, expected) => {
		expect(addMonthsToPlainMonth(month, delta)).toBe(expected);
	});

	it("the months between the bounds inclusive, across a year; none if the start is later", () => {
		expect(plainMonthsBetween("2026-11", "2027-02")).toEqual([
			"2026-11",
			"2026-12",
			"2027-01",
			"2027-02",
		]);
		expect(plainMonthsBetween("2026-07", "2026-07")).toEqual(["2026-07"]);
		expect(plainMonthsBetween("2026-08", "2026-07")).toEqual([]);
	});
});
