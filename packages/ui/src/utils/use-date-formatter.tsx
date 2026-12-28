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
	/**
	 * The IANA time zone the dates are in, such as "Europe/Kyiv": of whoever they belong to. By
	 * default, the one of the provider above, and without one, the zone of the device
	 */
	timeZone?: string;
	/** The language of the interface, such as "uk" or "en". By default, the language of i18n */
	locale?: string;
	children: React.ReactNode;
}

/** The time zone of the device, where nothing sets another. */
function deviceTimeZone(): string {
	return new Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/** The language of the interface, as i18n has it now. */
function useInterfaceLanguage(): string {
	const { i18n } = useTranslation();
	return i18n.resolvedLanguage ?? i18n.language;
}

/**
 * The context of formatting dates for the kit: gives every component under it the time zone the
 * dates belong to and the language of the interface.
 *
 * A zone set here is the one every date under it is shown, chosen and counted in, whatever the
 * device is. An application that sets none works in the zone of the device. The language is the one
 * of i18n, and follows its change, unless `locale` names another.
 */
export function DateFormatterProvider({ timeZone, locale, children }: DateFormatterProviderProps) {
	const interfaceLanguage = useInterfaceLanguage();
	const outer = useContext(DateFormatterContext);
	const activeLocale = locale ?? interfaceLanguage;
	// A provider placed inside another for its language must not drop the zone the application set.
	const activeTimeZone = timeZone ?? outer?.timeZone ?? deviceTimeZone();
	const value = useMemo(
		() => ({ timeZone: activeTimeZone, locale: activeLocale }),
		[activeTimeZone, activeLocale],
	);

	return <DateFormatterContext.Provider value={value}>{children}</DateFormatterContext.Provider>;
}

/**
 * The hook of formatting dates in the interface: the time zone of the dates and the language of
 * the interface come from `DateFormatterProvider`. Without the provider, the zone is the device's
 * and the language is the one of i18n.
 */
export function useDateFormatter() {
	const interfaceLanguage = useInterfaceLanguage();
	const ctx = useContext(DateFormatterContext);
	const effectiveTimeZone = ctx?.timeZone ?? deviceTimeZone();
	const effectiveLocale = ctx?.locale ?? interfaceLanguage;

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
