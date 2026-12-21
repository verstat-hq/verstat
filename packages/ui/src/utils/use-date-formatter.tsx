import { useTranslation } from "@verstat/i18n";
import {
	type DateFormatPreset,
	formatDateInZone,
	type IsoDateTime,
	type PlainDate,
	type TimeString,
} from "@verstat/values";
import type React from "react";
import { createContext, useContext, useMemo } from "react";

export interface DateFormatterContextValue {
	timeZone: string;
	locale: string;
}

const DateFormatterContext = createContext<DateFormatterContextValue | undefined>(undefined);

export interface DateFormatterProviderProps {
	/** The IANA time zone of the active tenant, such as "Europe/Kyiv" */
	timeZone: string;
	/** The language of the interface, such as "uk" or "en". By default, the language of i18n */
	locale?: string;
	children: React.ReactNode;
}

/**
 * The context of formatting dates for the kit: gives every component under it the time zone of the
 * tenant and the language of the interface.
 *
 * The time zone is required: a moment is shown in the zone it belongs to, and the kit has no zone
 * of its own — a default would show the hours of one place to everyone. The language is the one of
 * i18n, and follows its change, unless `locale` names another.
 */
export function DateFormatterProvider({ timeZone, locale, children }: DateFormatterProviderProps) {
	const { i18n } = useTranslation();
	const activeLocale = locale ?? i18n.resolvedLanguage ?? i18n.language;
	const value = useMemo(() => ({ timeZone, locale: activeLocale }), [timeZone, activeLocale]);

	return <DateFormatterContext.Provider value={value}>{children}</DateFormatterContext.Provider>;
}

/**
 * The hook of formatting dates in the interface: the time zone of the tenant and the language of
 * the interface come from `DateFormatterProvider`.
 *
 * Outside the provider it throws: the kit has no default time zone, and a silent one would show the
 * hours of one place to everyone.
 */
export function useDateFormatter() {
	const ctx = useContext(DateFormatterContext);
	if (ctx === undefined) {
		throw new Error(
			"useDateFormatter must be used inside DateFormatterProvider: the kit has no default time zone",
		);
	}
	const effectiveTimeZone = ctx.timeZone;
	const effectiveLocale = ctx.locale;

	return useMemo(() => {
		return {
			timeZone: effectiveTimeZone,
			locale: effectiveLocale,
			/** Formats a date (PlainDate or IsoDateTime) */
			formatDate: (
				val: IsoDateTime | PlainDate | string | null | undefined,
				preset: DateFormatPreset = "mediumDate",
			) =>
				formatDateInZone(val, {
					timeZone: effectiveTimeZone,
					locale: effectiveLocale,
					preset,
				}),
			/** Formats a time (shortTime: HH:mm) */
			formatTime: (val: IsoDateTime | TimeString | string | null | undefined) =>
				formatDateInZone(val, {
					timeZone: effectiveTimeZone,
					locale: effectiveLocale,
					preset: "shortTime",
				}),
			/** Formats a date and a time (dateTime) */
			formatDateTime: (
				val: IsoDateTime | string | null | undefined,
				preset: DateFormatPreset = "dateTime",
			) =>
				formatDateInZone(val, {
					timeZone: effectiveTimeZone,
					locale: effectiveLocale,
					preset,
				}),
			/** A relative time ("2 hours ago" / "in 15 minutes") */
			formatRelative: (val: IsoDateTime | string | null | undefined) =>
				formatDateInZone(val, {
					timeZone: effectiveTimeZone,
					locale: effectiveLocale,
					preset: "relative",
				}),
		};
	}, [effectiveTimeZone, effectiveLocale]);
}
