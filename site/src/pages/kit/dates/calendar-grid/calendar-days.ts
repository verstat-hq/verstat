import type { PlainDate } from "@verstat/values";

/** The mode of selection of the grid: the values of the prop `mode`. */
export type CalendarMode = "single" | "multiple" | "range";

/** A range of days: what the grid gives out in the mode `range`. */
export interface DayRange {
	from: Date | undefined;
	to?: Date | undefined;
}

/** The selection of the showcase by modes: each mode has a value of its own form. */
export interface CalendarSelection {
	single: Date | undefined;
	multiple: Date[] | undefined;
	range: DayRange | undefined;
}

/** The empty selection the showcase starts with. */
export const EMPTY_SELECTION: CalendarSelection = {
	single: undefined,
	multiple: undefined,
	range: undefined,
};

function pad(value: number): string {
	return String(value).padStart(2, "0");
}

/**
 * A day as `YYYY-MM-DD` by the calendar of the device, the way the grid gives out a `Date`. Not
 * through `toISOString`: it converts to UTC, and east of Greenwich gives the day before.
 */
export function toDayString(date: Date): string {
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** A month as `YYYY-MM`. */
export function toMonthString(date: Date): string {
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}

/** The first day of the month `months` months away from the given one. */
export function shiftMonth(date: Date, months: number): Date {
	return new Date(date.getFullYear(), date.getMonth() + months, 1);
}

/**
 * The first day of the month `months` months away from the month of a calendar day: of today in the
 * time zone of the page, as `todayInZone` gives it, not of the clock of the device.
 */
export function monthFrom(day: PlainDate, months: number): Date {
	const [year, month] = day.split("-").map(Number) as [number, number];
	return new Date(year, month - 1 + months, 1);
}

/** Saturday or Sunday: a matcher for the prop `disabled`. */
export function isWeekend(date: Date): boolean {
	const day = date.getDay();
	return day === 0 || day === 6;
}

/**
 * The matcher for the prop `disabled` from the settings of the showcase: the weekends, and `today`
 * with the days after it. With none of them, `undefined`, so that the grid gets "nothing is
 * disabled" rather than a function that always answers "no".
 */
export function disabledDays(
	weekends: boolean,
	pastOnly: boolean,
	today: PlainDate,
): ((date: Date) => boolean) | undefined {
	if (!weekends && !pastOnly) return undefined;
	return (date) => (weekends && isWeekend(date)) || (pastOnly && toDayString(date) >= today);
}

/** The selection of the current mode, as the block of the value shows it. */
export function selectedValue(mode: CalendarMode, selection: CalendarSelection): unknown {
	if (mode === "multiple") return selection.multiple?.map(toDayString);
	if (mode === "range") {
		const { range } = selection;
		if (!range) return undefined;
		return {
			from: range.from ? toDayString(range.from) : undefined,
			to: range.to ? toDayString(range.to) : undefined,
		};
	}
	return selection.single ? toDayString(selection.single) : undefined;
}
