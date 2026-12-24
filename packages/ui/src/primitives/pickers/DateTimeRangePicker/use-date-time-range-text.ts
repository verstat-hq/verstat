import { useTranslation } from "@verstat/i18n";
import {
	formatDateInZone,
	type IsoDateTime,
	isSemanticPeriod,
	semanticPeriodDays,
	todayInZone,
} from "@verstat/values";
import { useCallback } from "react";
import { useDateFormatter } from "../../../utils/use-date-formatter.js";
import type { DateTimeRangeValue } from "../internal/range-draft.js";
import { formatPeriodDays, SEMANTIC_PERIOD_LABEL_KEYS } from "./semantic-period-labels.js";

export interface DateTimeRangeTextOptions {
	/**
	 * The time zone of the tenant (by default, the one of DateFormatterProvider): the bounds of a
	 * pair are written in it, and a key unfolds from today in it.
	 */
	timeZone?: string;
	/** The separator of the bounds of a pair of dates. */
	separator?: string;
}

/** The text of the value of a period in parts: the name and the dates apart. */
export interface DateTimeRangeParts {
	/** The name of a semantic period: "This week". A pair of dates has no name: empty. */
	name: string;
	/** The dates: short, without the time, for a key ("05.10 – 11.10"); both bounds for a pair. */
	dates: string;
}

/**
 * The text of the value of a period in parts, for places where the name and the dates stand apart:
 * the name large, the dates next to it, quieter.
 *
 * Today is taken at the moment of the call: a key unfolds into its dates anew on every render, so a
 * screen that lives past midnight shows the new day.
 */
export function useDateTimeRangeParts(
	options: DateTimeRangeTextOptions = {},
): (value: DateTimeRangeValue | null | undefined) => DateTimeRangeParts {
	const { locale, timeZone: providerTimeZone } = useDateFormatter();
	const { t } = useTranslation("ui");
	const timeZone = options.timeZone ?? providerTimeZone;
	const separator = options.separator ?? " — ";

	return useCallback(
		(value) => {
			if (!value) return { name: "", dates: "" };
			if (isSemanticPeriod(value)) {
				const today = todayInZone(timeZone);
				const { from, to } = semanticPeriodDays(value, today);
				return {
					name: t(SEMANTIC_PERIOD_LABEL_KEYS[value]),
					dates: formatPeriodDays(from, to, today),
				};
			}
			// The bounds in the zone of the options, as the picker shows them in its panel: the
			// formatter of the provider would write them in the provider's zone.
			const bound = (moment: IsoDateTime) =>
				formatDateInZone(moment, { timeZone, locale, preset: "dateTime" });
			return { name: "", dates: `${bound(value[0])}${separator}${bound(value[1])}` };
		},
		[timeZone, locale, separator, t],
	);
}

/**
 * The text of the value of a period in one line, the same that the picker writes in its field: the
 * name and the dates for a key ("This week · 05.10 – 11.10"), both bounds for a pair.
 *
 * A hook of its own, not a string inside the picker: the same text is needed where the value is
 * only shown. Glued by each place itself, the field and a label next to it would part at the first
 * change of the format.
 */
export function useDateTimeRangeText(
	options: DateTimeRangeTextOptions = {},
): (value: DateTimeRangeValue | null | undefined) => string {
	const parts = useDateTimeRangeParts(options);

	return useCallback(
		(value) => {
			const { name, dates } = parts(value);
			return name ? `${name} · ${dates}` : dates;
		},
		[parts],
	);
}
