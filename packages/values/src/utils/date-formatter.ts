import type { IsoDateTime, PlainDate, TimeString } from "../types/date.js";

export type DateFormatPreset =
	| "shortDate" // "07/15/2026"
	| "mediumDate" // "Jul 15, 2026"
	| "fullDate" // "July 15, 2026"
	| "shortTime" // "15:30"
	| "dateTime" // "Jul 15, 2026, 15:30"
	| "dayTime" // "Wed 15:30"
	| "relative"; // "in 2 hours" / "2 hours ago"

export interface FormatDateOptions {
	/** The IANA time zone, such as "Europe/Kyiv". */
	timeZone: string;
	/** The language of the formatting, a BCP 47 code such as "uk" or "en". */
	locale: string;
	/** The preset of the formatting. "dateTime" by default. */
	preset?: DateFormatPreset;
}

/**
 * An isomorphic pure function that formats dates in a given time zone and language. It works the
 * same on a backend (Node) and on a frontend.
 */
export function formatDateInZone(
	dateVal: IsoDateTime | PlainDate | TimeString | string | null | undefined,
	options: FormatDateOptions,
): string {
	if (!dateVal) {
		return "";
	}

	const { timeZone, locale, preset = "dateTime" } = options;

	// A plain date, YYYY-MM-DD.
	if (/^\d{4}-\d{2}-\d{2}$/.test(dateVal)) {
		const [year, month, day] = dateVal.split("-").map((s) => Number.parseInt(s, 10)) as [
			number,
			number,
			number,
		];
		const dateObj = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));

		const fmtOptions: Intl.DateTimeFormatOptions =
			preset === "shortDate"
				? { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" }
				: preset === "fullDate"
					? { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }
					: { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" };

		return new Intl.DateTimeFormat(locale, fmtOptions).format(dateObj);
	}

	// A plain time, HH:mm or HH:mm:ss.
	if (/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(dateVal)) {
		return dateVal.slice(0, 5);
	}

	// Otherwise an ISO date and time, or any string that `Date` can parse.
	const dateObj = new Date(dateVal);
	if (Number.isNaN(dateObj.getTime())) {
		return "";
	}

	if (preset === "relative") {
		return formatRelativeTime(dateObj, locale);
	}

	const intlOptions = getIntlOptionsForPreset(preset, timeZone);
	return new Intl.DateTimeFormat(locale, intlOptions).format(dateObj);
}

function getIntlOptionsForPreset(
	preset: DateFormatPreset,
	timeZone: string,
): Intl.DateTimeFormatOptions {
	switch (preset) {
		case "shortDate":
			return { day: "2-digit", month: "2-digit", year: "numeric", timeZone };
		case "mediumDate":
			return { day: "numeric", month: "short", year: "numeric", timeZone };
		case "fullDate":
			return { day: "numeric", month: "long", year: "numeric", timeZone };
		case "shortTime":
			return { hour: "2-digit", minute: "2-digit", hour12: false, timeZone };
		case "dayTime":
			return { weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone };
		default:
			return {
				day: "numeric",
				month: "short",
				year: "numeric",
				hour: "2-digit",
				minute: "2-digit",
				hour12: false,
				timeZone,
			};
	}
}

function formatRelativeTime(dateObj: Date, locale: string): string {
	const now = Date.now();
	const diffMs = dateObj.getTime() - now;
	const diffSec = Math.round(diffMs / 1000);
	const diffMin = Math.round(diffSec / 60);
	const diffHour = Math.round(diffMin / 60);
	const diffDay = Math.round(diffHour / 24);

	const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });

	if (Math.abs(diffMin) < 60) {
		return rtf.format(diffMin, "minute");
	}
	if (Math.abs(diffHour) < 24) {
		return rtf.format(diffHour, "hour");
	}
	return rtf.format(diffDay, "day");
}
