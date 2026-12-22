import { useDateFormatter } from "@verstat/ui";
import { formatDateInZone } from "@verstat/values";
import { useMemo } from "react";

export interface ChartFormats {
	/** The label of a moment in the tooltip: in the named time zone, in the language of the site. */
	formatTime: (seconds: number) => string;
	/** The label of a value on the axis and in the tooltip: one digit after the point at most. */
	formatValue: (value: number) => string;
}

/**
 * The labels of the chart: a moment and a value in the language of the site.
 *
 * The chart doesn't format values and moments itself: the consumer brings the labels. It labels
 * the time axis itself, in the zone of its prop `timeZone`; the same zone comes here, so the
 * tooltip and the axis don't disagree.
 */
export function useChartFormats(timeZone: string): ChartFormats {
	const { locale } = useDateFormatter();

	return useMemo<ChartFormats>(() => {
		const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
		return {
			formatTime: (seconds) =>
				formatDateInZone(new Date(seconds * 1000).toISOString(), {
					timeZone,
					locale,
					preset: "dateTime",
				}),
			formatValue: (value) => number.format(value),
		};
	}, [locale, timeZone]);
}
