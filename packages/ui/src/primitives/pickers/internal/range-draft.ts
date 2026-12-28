import {
	type IsoDateTime,
	isSemanticPeriod,
	type PlainDate,
	type SemanticPeriod,
	semanticPeriodDays,
	type TimeString,
	todayInZone,
	toPlainDate,
	toTimeString,
	utcToZonedParts,
	zonedWallTimeToUtc,
} from "@verstat/values";
import { useCallback, useMemo, useState } from "react";

/** A bound of a period: the start or the end */
export type RangeEdge = "start" | "end";

/** A field of a period: what one trigger in the head of the control is responsible for */
export type RangeField = "startDate" | "startTime" | "endDate" | "endTime";

/** The pair of bounds of a period: two ISO 8601 moments */
export type DateTimeRange = [IsoDateTime, IsoDateTime];

/**
 * The value of the picker with periods: the key of a semantic period, or a pair of bounds. The key
 * keeps the meaning ("this week") and is turned into dates at the moment of showing.
 *
 * It is declared here under the name it has in `@verstat/ui`. TypeScript writes a type inferred in
 * an application by the first name the type got: with another name here and a second one at the
 * public entry, a declaration of the application named this file, which the package doesn't export
 * (TS2742, in TypeScript 7 TS2883).
 */
export type DateTimeRangeValue = DateTimeRange | SemanticPeriod;

/**
 * The draft of a period: calendar cells (JS Dates without a zone) plus times of day on the
 * wall clock of the picker. The dates and the times are kept apart, so that the calendar and the
 * TimePickers edit their parts independently, and a moment is built only on the way out
 * (zonedWallTimeToUtc).
 */
export interface RangeDraft {
	startDate?: Date;
	endDate?: Date;
	startTime: TimeString;
	endTime: TimeString;
	/**
	 * The chosen semantic period. The dates and times next to it are its bounds, for showing. Any
	 * edit by hand removes the period: a person chose particular bounds, and they must not move
	 * tomorrow.
	 */
	period?: SemanticPeriod;
}

/**
 * The default time of the bounds is whole days: the control doesn't invent "working" hours. It
 * applies only where there is nowhere to take a time from (an empty value), and the props
 * `defaultStartTime` / `defaultEndTime` override it.
 */
export const DEFAULT_START_TIME = toTimeString("00:00");
export const DEFAULT_END_TIME = toTimeString("23:59");

/** A JS Date (a calendar cell) → a PlainDate */
export function jsDateToPlainDate(date: Date): PlainDate {
	const y = date.getFullYear();
	const m = String(date.getMonth() + 1).padStart(2, "0");
	const d = String(date.getDate()).padStart(2, "0");
	return toPlainDate(`${y}-${m}-${d}`);
}

/** A PlainDate → a JS Date (midnight in the device's zone: a calendar cell, not a moment) */
export function plainDateToJsDate(plainDate: PlainDate): Date;
export function plainDateToJsDate(plainDate: PlainDate | string): Date | undefined;
export function plainDateToJsDate(plainDate: PlainDate | string): Date | undefined {
	const [y, m, d] = plainDate.split("-").map((s) => Number.parseInt(s, 10));
	if (Number.isNaN(y) || Number.isNaN(m) || Number.isNaN(d)) {
		return undefined;
	}
	// A string of fewer than three parts gives an Invalid Date, as before the move: every caller
	// passes a PlainDate.
	return new Date(y!, m! - 1, d!);
}

/**
 * An auto-swap of the dates: if the day of the end came out earlier than the day of the start,
 * **only the dates** swap places.
 *
 * The times stay in their fields: the TimePickers of the head own them, and choosing days must
 * not quietly swap "from 09:00" and "until 18:30".
 */
export function normalizeDates(draft: RangeDraft): RangeDraft {
	const { startDate, endDate } = draft;
	if (!startDate || !endDate || endDate.getTime() >= startDate.getTime()) {
		return draft;
	}

	return { ...draft, startDate: endDate, endDate: startDate };
}

/**
 * An auto-swap of the times: within one day the end can't be earlier than the start, so such
 * values swap places.
 *
 * When the days differ, the calendar holds the order: any day of the end strictly later than the
 * day of the start gives a correct period at any time, and nothing needs touching.
 */
export function normalizeTimes(draft: RangeDraft): RangeDraft {
	const { startDate, endDate } = draft;
	if (!startDate || !endDate || startDate.getTime() !== endDate.getTime()) {
		return draft;
	}
	if (draft.endTime >= draft.startTime) {
		return draft;
	}

	return { ...draft, startTime: draft.endTime, endTime: draft.startTime };
}

export interface RangeDefaultTimes {
	startTime?: TimeString;
	endTime?: TimeString;
}

/**
 * The draft of a semantic period: its days from today, and whole days — a period always consists
 * of whole days, so `defaultStartTime`/`defaultEndTime` don't apply to it.
 */
export function periodToDraft(period: SemanticPeriod, today: PlainDate | string): RangeDraft {
	const { from, to } = semanticPeriodDays(period, today);
	return {
		startDate: plainDateToJsDate(from),
		endDate: plainDateToJsDate(to),
		startTime: DEFAULT_START_TIME,
		endTime: DEFAULT_END_TIME,
		period,
	};
}

/**
 * Parses the value of the control into a draft; for an empty value, empty bounds with the default
 * time. The key of a period unfolds from `today`, by default today in the zone `timeZone` at the
 * moment of the call.
 */
export function valueToDraft(
	value: DateTimeRangeValue | null | undefined,
	timeZone: string,
	defaults: RangeDefaultTimes = {},
	today: PlainDate | string = todayInZone(timeZone),
): RangeDraft {
	const fallbackStart = defaults.startTime ?? DEFAULT_START_TIME;
	const fallbackEnd = defaults.endTime ?? DEFAULT_END_TIME;

	if (!value) {
		return { startTime: fallbackStart, endTime: fallbackEnd };
	}

	if (isSemanticPeriod(value)) {
		return periodToDraft(value, today);
	}

	const startParts = utcToZonedParts(value[0], timeZone);
	const endParts = utcToZonedParts(value[1], timeZone);

	return {
		startDate: startParts ? plainDateToJsDate(startParts.date) : undefined,
		endDate: endParts ? plainDateToJsDate(endParts.date) : undefined,
		startTime: startParts?.time ?? fallbackStart,
		endTime: endParts?.time ?? fallbackEnd,
	};
}

/**
 * Builds the draft into the value of the control: a pair of moments in the canonical UTC form
 * (`...Z`). `null` while not the whole pair is chosen.
 *
 * The time zone takes part in the computation here, not in the record: "May 10, 13:00" is a
 * different moment in different zones, and `zonedWallTimeToUtc` takes the zone of the picker. The
 * moment obtained is not rewritten into the offset of the zone afterwards: `...Z` and
 * `...+03:00` are one and the same moment, and the formatter shows it in the hours of the zone. One
 * form of the record is needed so that equal periods give equal keys of queries.
 */
export function draftToValue(
	draft: RangeDraft,
	timeZone: string,
): [IsoDateTime, IsoDateTime] | null {
	const { startDate, endDate } = draft;
	if (!startDate || !endDate) {
		return null;
	}

	return [
		zonedWallTimeToUtc(jsDateToPlainDate(startDate), draft.startTime, timeZone),
		zonedWallTimeToUtc(jsDateToPlainDate(endDate), draft.endTime, timeZone),
	];
}

/**
 * The value of the control from a draft: the key if a period is chosen, the pair of bounds
 * otherwise (`null` while not the whole pair is chosen).
 */
export function draftToRangeValue(draft: RangeDraft, timeZone: string): DateTimeRangeValue | null {
	return draft.period ?? draftToValue(draft, timeZone);
}

/** Whether two values of the control are the same: a key with a key, a pair with a pair. */
export function sameRangeValue(
	a: DateTimeRangeValue | null | undefined,
	b: DateTimeRangeValue | null | undefined,
): boolean {
	if (!a || !b) return !a && !b;
	if (typeof a === "string" || typeof b === "string") return a === b;
	return a[0] === b[0] && a[1] === b[1];
}

export interface UseRangeDraftOptions {
	value?: DateTimeRangeValue | null;
	timeZone: string;
	/** The time of the bounds for an empty value (whole days by default, 00:00 / 23:59) */
	defaultTimes?: RangeDefaultTimes;
}

export interface UseRangeDraftResult {
	draft: RangeDraft;
	/** The choice of a semantic period: its days from today in the zone of the picker */
	pickPeriod: (period: SemanticPeriod) => void;
	/** A click on a day in the calendar of the range: the first sets the start, the second the end */
	pickRangeDay: (day: Date) => void;
	/** An edit of the date of one bound: the other one stays in its place */
	pickDate: (edge: RangeEdge, day: Date) => void;
	/** An edit of the time of one bound */
	pickTime: (edge: RangeEdge, time: TimeString) => void;
	/** Returns the draft to the value the control was opened with */
	reset: () => void;
	/** Both bounds are chosen: it can be applied */
	isComplete: boolean;
}

/**
 * The state of the draft of a period, with the auto-swap: the shared engine of the range controls.
 *
 * Two different ways in: the calendar of the range leads the usual cycle "a click is the start, a
 * click is the end", while the fields of the head edit strictly their own bound. Edits of the
 * dates are normalized by the dates, edits of the time by the time, so choosing days never swaps
 * the times. The hook emits no value outwards: the control does that itself, on "Apply".
 */
export function useRangeDraft({
	value,
	timeZone,
	defaultTimes,
}: UseRangeDraftOptions): UseRangeDraftResult {
	const initialDraft = useMemo(
		() => valueToDraft(value, timeZone, defaultTimes),
		[value, timeZone, defaultTimes],
	);
	const [draft, setDraft] = useState<RangeDraft>(initialDraft);

	// Today is taken at the moment of the choice, not on mounting: a panel opened before midnight
	// would otherwise unfold the period from yesterday.
	const pickPeriod = useCallback(
		(period: SemanticPeriod) => {
			setDraft(periodToDraft(period, todayInZone(timeZone)));
		},
		[timeZone],
	);

	// The edits by hand below remove the period (`period: undefined`): from here on, the dates are
	// explicit.
	const pickRangeDay = useCallback((day: Date) => {
		setDraft((prev) => {
			// The pair is complete already, or there is no start yet: the period starts anew.
			const startsNewRange = !prev.startDate || Boolean(prev.endDate);
			return normalizeDates(
				startsNewRange
					? { ...prev, startDate: day, endDate: undefined, period: undefined }
					: { ...prev, endDate: day, period: undefined },
			);
		});
	}, []);

	const pickDate = useCallback((edge: RangeEdge, day: Date) => {
		setDraft((prev) =>
			normalizeDates(
				edge === "start"
					? { ...prev, startDate: day, period: undefined }
					: { ...prev, endDate: day, period: undefined },
			),
		);
	}, []);

	const pickTime = useCallback((edge: RangeEdge, time: TimeString) => {
		setDraft((prev) =>
			normalizeTimes(
				edge === "start"
					? { ...prev, startTime: time, period: undefined }
					: { ...prev, endTime: time, period: undefined },
			),
		);
	}, []);

	const reset = useCallback(() => {
		setDraft(valueToDraft(value, timeZone, defaultTimes));
	}, [value, timeZone, defaultTimes]);

	return {
		draft,
		pickPeriod,
		pickRangeDay,
		pickDate,
		pickTime,
		reset,
		isComplete: Boolean(draft.startDate && draft.endDate),
	};
}
