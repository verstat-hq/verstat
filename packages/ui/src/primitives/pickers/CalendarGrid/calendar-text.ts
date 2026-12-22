import type { DateLibOptions, Formatters, Labels } from "react-day-picker";

/**
 * The words of the calendar grid in one language: the names of the months and the weekdays, the
 * caption of a month and the labels for screen readers, written by `Intl.DateTimeFormat`.
 *
 * **`Intl`, not a locale of date-fns.** `react-day-picker` writes them with a locale of date-fns,
 * and date-fns has a locale only for the languages it ships, imported one by one: the grid had a
 * table of three languages, and any other code was a refusal. `Intl` writes every language the
 * platform has data for, so the grid takes any language code and keeps no table. A malformed code
 * throws the `RangeError` of `Intl`.
 *
 * **In the time zone the grid counts in.** A cell of the grid is a calendar day, not a moment: a
 * `Date` at midnight in the time zone of the device, or in the `timeZone` of `DayPicker` when one
 * is given. Its name is written in the same zone; written in another, a day near midnight would be
 * named by its neighbor.
 *
 * **The words around the date of a day are not `Intl`'s.** "Today" and "selected" in the label of
 * a day are words of the kit, from its dictionary `ui`, which the grid gives as `DayLabelWords`:
 * the library writes its own in English in every language.
 */

/** The words of the kit around the full date in the label of a day, from its dictionary `ui`. */
export interface DayLabelWords {
	/** The label of today around its date: "Today, Monday, December 21, 2026". */
	today: (date: string) => string;
	/** The label of a selected day around its date: "Monday, December 21, 2026, selected". */
	selected: (date: string) => string;
}

/** The styles of the text, as options of `Intl.DateTimeFormat`. */
const STYLES = {
	monthYear: { month: "long", year: "numeric" },
	monthLong: { month: "long" },
	monthShort: { month: "short" },
	weekdayShort: { weekday: "short" },
	weekdayLong: { weekday: "long" },
	fullDate: { dateStyle: "full" },
} as const satisfies Record<string, Intl.DateTimeFormatOptions>;

type Style = keyof typeof STYLES;

/** The words of the grid in one language. */
export interface CalendarText {
	/** The formatters of `DayPicker` that depend on the language. */
	formatters: Pick<Formatters, "formatCaption" | "formatMonthDropdown" | "formatWeekdayName">;
	/** The labels of `DayPicker` that depend on the language. */
	labels: Pick<Labels, "labelDayButton" | "labelGridcell" | "labelGrid" | "labelWeekday">;
	/**
	 * The month and the year of the caption, as `Intl` writes them: "December 2026",
	 * "грудень 2026 р.". `timeZone` is the zone of the date: the `timeZone` of `DayPicker`, or none
	 * for the device's.
	 */
	monthYear: (month: Date, timeZone?: string) => string;
	/** The short name of a month in the selector of months: "Dec", "груд.". */
	monthShort: (month: Date) => string;
}

/**
 * The words of the grid in the language `locale`, with the words of the kit around the date of a
 * day.
 *
 * The formatters and the labels take the time zone and the numerals from the options `DayPicker`
 * passes them, as its own formatters do. Each style is built once per time zone and kept: the label
 * of a day is asked for every cell on every render.
 */
export function calendarText(locale: string, words: DayLabelWords): CalendarText {
	const formats = new Map<string, Intl.DateTimeFormat>();

	function write(date: Date, style: Style, options?: DateLibOptions): string {
		const timeZone = options?.timeZone;
		const numberingSystem = options?.numerals;
		const key = `${style} ${timeZone ?? ""} ${numberingSystem ?? ""}`;
		let format = formats.get(key);
		if (format === undefined) {
			format = new Intl.DateTimeFormat(locale, { ...STYLES[style], timeZone, numberingSystem });
			formats.set(key, format);
		}
		return format.format(date);
	}

	return {
		formatters: {
			formatCaption: (month, options) => write(month, "monthYear", options),
			formatMonthDropdown: (month, dateLib) => write(month, "monthLong", dateLib?.options),
			formatWeekdayName: (weekday, options) => write(weekday, "weekdayShort", options),
		},
		labels: {
			labelGrid: (month, options) => write(month, "monthYear", options),
			labelWeekday: (weekday, options) => write(weekday, "weekdayLong", options),
			// The date by `Intl`, and "today" and "selected" around it by the words of the kit, in the
			// order the library's own label has them.
			labelDayButton: (date, modifiers, options) => {
				let label = write(date, "fullDate", options);
				if (modifiers.today) label = words.today(label);
				if (modifiers.selected) label = words.selected(label);
				return label;
			},
			labelGridcell: (date, modifiers, options) => {
				const label = write(date, "fullDate", options);
				return modifiers?.today ? words.today(label) : label;
			},
		},
		monthYear: (month, timeZone) => write(month, "monthYear", { timeZone }),
		monthShort: (month) => write(month, "monthShort"),
	};
}
