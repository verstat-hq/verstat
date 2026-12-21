// @vitest-environment happy-dom
import { act, renderHook } from "@testing-library/react";
import {
	SemanticPeriod,
	semanticPeriodDays,
	todayInZone,
	toIsoDateTime,
	toTimeString,
} from "@verstat/values";
import { describe, expect, it } from "vitest";
import {
	type DateTimeRange,
	draftToRangeValue,
	draftToValue,
	jsDateToPlainDate,
	normalizeDates,
	normalizeTimes,
	periodToDraft,
	type RangeDraft,
	sameRangeValue,
	useRangeDraft,
	valueToDraft,
} from "./range-draft.js";

const KYIV = "Europe/Kyiv";

/** A calendar cell (a JS Date without a zone), as the grid of the calendar gives it */
function cell(year: number, month: number, day: number): Date {
	return new Date(year, month - 1, day);
}

describe("valueToDraft / draftToValue", () => {
	it("parses a pair into the tenant's wall clock and builds it back without loss", () => {
		// The input is in the tenant's offset: the control takes ANY form of the record of a moment.
		const value: [ReturnType<typeof toIsoDateTime>, ReturnType<typeof toIsoDateTime>] = [
			toIsoDateTime("2026-07-15T09:00:00.000+03:00"),
			toIsoDateTime("2026-07-18T18:30:00.000+03:00"),
		];

		const draft = valueToDraft(value, KYIV);
		expect(draft.startTime).toBe("09:00");
		expect(draft.endTime).toBe("18:30");
		expect(draft.startDate?.getDate()).toBe(15);
		expect(draft.endDate?.getDate()).toBe(18);

		// And it gives the canonical form: the same moment, another record.
		const round = draftToValue(draft, KYIV);
		expect(round?.map((iso) => new Date(iso).getTime())).toEqual(
			value.map((iso) => new Date(iso).getTime()),
		);
		expect(round?.[0]).toBe("2026-07-15T06:00:00.000Z");
	});

	it("gives the bounds in the canonical UTC form; the zone sets the tenant's wall clock", () => {
		const draft: RangeDraft = {
			startDate: cell(2026, 7, 15),
			endDate: cell(2026, 7, 15),
			startTime: toTimeString("09:00"),
			endTime: toTimeString("18:00"),
		};

		const value = draftToValue(draft, KYIV);
		// 09:00 in Kyiv in summer (UTC+3) is 06:00Z: the same moment, in the canonical record.
		expect(value?.[0]).toBe("2026-07-15T06:00:00.000Z");
		expect(value?.[1]).toBe("2026-07-15T15:00:00.000Z");
	});

	it("takes the winter offset +02:00 on the other side of the switch", () => {
		const draft: RangeDraft = {
			startDate: cell(2026, 12, 20),
			endDate: cell(2026, 12, 21),
			startTime: toTimeString("09:00"),
			endTime: toTimeString("18:00"),
		};

		const value = draftToValue(draft, KYIV);
		// In winter Kyiv is at UTC+2, so the tenant's 09:00 is 07:00Z, not 06:00Z.
		expect(value?.[0]).toBe("2026-12-20T07:00:00.000Z");
		expect(value?.[1]).toBe("2026-12-21T16:00:00.000Z");
	});

	it("returns null while not the whole pair is chosen", () => {
		const draft: RangeDraft = {
			startDate: cell(2026, 7, 15),
			startTime: toTimeString("09:00"),
			endTime: toTimeString("18:00"),
		};

		expect(draftToValue(draft, KYIV)).toBeNull();
	});

	it("an empty value gives empty bounds and whole days by default", () => {
		const draft = valueToDraft(null, KYIV);
		expect(draft.startDate).toBeUndefined();
		expect(draft.endDate).toBeUndefined();
		expect(draft.startTime).toBe("00:00");
		expect(draft.endTime).toBe("23:59");
	});

	it("respects the default times given", () => {
		const draft = valueToDraft(null, KYIV, {
			startTime: toTimeString("10:00"),
			endTime: toTimeString("19:30"),
		});
		expect(draft.startTime).toBe("10:00");
		expect(draft.endTime).toBe("19:30");
	});
});

describe("normalizeDates (an auto-swap of the dates)", () => {
	it("swaps the dates when the day of the end is earlier than the day of the start", () => {
		const draft: RangeDraft = {
			startDate: cell(2026, 7, 24),
			endDate: cell(2026, 7, 21),
			startTime: toTimeString("09:00"),
			endTime: toTimeString("18:30"),
		};

		const normalized = normalizeDates(draft);
		expect(normalized.startDate?.getDate()).toBe(21);
		expect(normalized.endDate?.getDate()).toBe(24);
	});

	it("doesn't swap the times together with the dates", () => {
		const draft: RangeDraft = {
			startDate: cell(2026, 7, 24),
			endDate: cell(2026, 7, 21),
			startTime: toTimeString("09:00"),
			endTime: toTimeString("18:30"),
		};

		const normalized = normalizeDates(draft);
		expect(normalized.startTime).toBe("09:00");
		expect(normalized.endTime).toBe("18:30");
	});

	it("leaves a correct order and an incomplete pair as they are", () => {
		const ordered: RangeDraft = {
			startDate: cell(2026, 7, 15),
			endDate: cell(2026, 7, 18),
			startTime: toTimeString("09:00"),
			endTime: toTimeString("18:00"),
		};
		expect(normalizeDates(ordered)).toEqual(ordered);

		const partial: RangeDraft = {
			startDate: cell(2026, 7, 15),
			startTime: toTimeString("18:00"),
			endTime: toTimeString("09:00"),
		};
		expect(normalizeDates(partial)).toEqual(partial);
	});
});

describe("normalizeTimes (an auto-swap of the times)", () => {
	it("turns the times round within one day", () => {
		const draft: RangeDraft = {
			startDate: cell(2026, 7, 15),
			endDate: cell(2026, 7, 15),
			startTime: toTimeString("18:00"),
			endTime: toTimeString("09:00"),
		};

		const normalized = normalizeTimes(draft);
		expect(normalized.startTime).toBe("09:00");
		expect(normalized.endTime).toBe("18:00");
	});

	it("leaves the times when the days differ: the calendar holds the order", () => {
		const draft: RangeDraft = {
			startDate: cell(2026, 7, 15),
			endDate: cell(2026, 7, 18),
			startTime: toTimeString("23:00"),
			endTime: toTimeString("01:00"),
		};

		expect(normalizeTimes(draft)).toEqual(draft);
	});
});

describe("a semantic period in the draft", () => {
	it("a key unfolds into the days of the period from today, and whole days", () => {
		const draft = valueToDraft(SemanticPeriod.ThisWeek, KYIV, {}, "2026-10-07");

		expect(draft.period).toBe(SemanticPeriod.ThisWeek);
		expect(draft.startDate && jsDateToPlainDate(draft.startDate)).toBe("2026-10-05");
		expect(draft.endDate && jsDateToPlainDate(draft.endDate)).toBe("2026-10-11");
		expect(draft.startTime).toBe("00:00");
		expect(draft.endTime).toBe("23:59");
	});

	it("the default times of the props don't apply to a period: it consists of whole days", () => {
		const defaults = { startTime: toTimeString("09:00"), endTime: toTimeString("18:00") };
		const draft = valueToDraft(SemanticPeriod.Today, KYIV, defaults, "2026-10-07");

		expect(draft.startTime).toBe("00:00");
		expect(draft.endTime).toBe("23:59");
	});

	it("a draft with a period gives the key, one without a period gives a pair", () => {
		expect(draftToRangeValue(periodToDraft(SemanticPeriod.Last7Days, "2026-10-07"), KYIV)).toBe(
			SemanticPeriod.Last7Days,
		);

		const pair = draftToRangeValue(
			{
				startDate: cell(2026, 10, 1),
				endDate: cell(2026, 10, 2),
				startTime: toTimeString("00:00"),
				endTime: toTimeString("23:59"),
			},
			KYIV,
		);
		expect(Array.isArray(pair)).toBe(true);
	});

	it("sameRangeValue compares a key with a key and a pair with a pair", () => {
		const pair: DateTimeRange = [
			toIsoDateTime("2026-10-01T00:00:00.000Z"),
			toIsoDateTime("2026-10-02T00:00:00.000Z"),
		];

		expect(sameRangeValue(SemanticPeriod.ThisWeek, SemanticPeriod.ThisWeek)).toBe(true);
		expect(sameRangeValue(SemanticPeriod.ThisWeek, SemanticPeriod.PreviousWeek)).toBe(false);
		expect(sameRangeValue(pair, [pair[0], pair[1]])).toBe(true);
		expect(sameRangeValue(SemanticPeriod.ThisWeek, pair)).toBe(false);
		expect(sameRangeValue(null, undefined)).toBe(true);
		expect(sameRangeValue(null, SemanticPeriod.Today)).toBe(false);
	});
});

describe("useRangeDraft — the choice of a period and an edit by hand", () => {
	const today = todayInZone(KYIV);
	const thisMonth = semanticPeriodDays(SemanticPeriod.ThisMonth, today);

	it("choosing a period sets the key and its days from the tenant's today", () => {
		const { result } = renderHook(() => useRangeDraft({ value: null, timeZone: KYIV }));

		act(() => result.current.pickPeriod(SemanticPeriod.ThisMonth));

		const { draft } = result.current;
		expect(draft.period).toBe(SemanticPeriod.ThisMonth);
		expect(draft.startDate && jsDateToPlainDate(draft.startDate)).toBe(thisMonth.from);
		expect(draft.endDate && jsDateToPlainDate(draft.endDate)).toBe(thisMonth.to);
		expect(result.current.isComplete).toBe(true);
	});

	it.each([
		[
			"a click on a day",
			(r: ReturnType<typeof useRangeDraft>) => r.pickRangeDay(cell(2026, 1, 10)),
		],
		[
			"an edit of the date of a bound",
			(r: ReturnType<typeof useRangeDraft>) => r.pickDate("end", cell(2026, 12, 31)),
		],
		[
			"an edit of the time",
			(r: ReturnType<typeof useRangeDraft>) => r.pickTime("start", toTimeString("09:00")),
		],
	])("%s removes the period: from there on, the dates are explicit", (_, edit) => {
		const { result } = renderHook(() =>
			useRangeDraft({ value: SemanticPeriod.ThisMonth, timeZone: KYIV }),
		);
		expect(result.current.draft.period).toBe(SemanticPeriod.ThisMonth);

		act(() => edit(result.current));

		expect(result.current.draft.period).toBeUndefined();
	});

	it("an edit of the time keeps the days of the period, but a pair goes out", () => {
		const { result } = renderHook(() =>
			useRangeDraft({ value: SemanticPeriod.ThisMonth, timeZone: KYIV }),
		);

		act(() => result.current.pickTime("start", toTimeString("09:00")));

		const value = draftToRangeValue(result.current.draft, KYIV);
		expect(Array.isArray(value)).toBe(true);
		expect(
			result.current.draft.startDate && jsDateToPlainDate(result.current.draft.startDate),
		).toBe(thisMonth.from);
	});

	it("reset brings back the period the control was opened with", () => {
		const { result } = renderHook(() =>
			useRangeDraft({ value: SemanticPeriod.ThisMonth, timeZone: KYIV }),
		);

		act(() => result.current.pickRangeDay(cell(2026, 1, 10)));
		act(() => result.current.reset());

		expect(result.current.draft.period).toBe(SemanticPeriod.ThisMonth);
	});
});
