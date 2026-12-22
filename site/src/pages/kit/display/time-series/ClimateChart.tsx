import { useTranslation } from "@verstat/i18n";
import type { TimeSeriesBand, TimeSeriesLine } from "@verstat/ui";
import { useMemo } from "react";
import { ChartLegend, type ChartLegendItem } from "./ChartLegend";
import { useChartFormats } from "./hooks/use-chart-formats";
import { StandChart } from "./StandChart";
import { HOT_HOURS, momentAt, OFFLINE, WORKSHOP_DAY, withGap } from "./workshop-day";

export interface ClimateChartProps {
	height: number;
	timeZone: string;
	/** Whether the series of the workshop gets `min` and `max`: a band of its spread. */
	spread: boolean;
	/** Whether the values have `null`: a gap in the line. */
	gaps: boolean;
	/** Whether `bands` is passed: the bands of the background. */
	bands: boolean;
	includeZero: boolean;
}

/** Without bands the chart gets one and the same reference: a new one is a reason to draw again. */
const NO_BANDS: readonly TimeSeriesBand[] = [];

/**
 * The chart of the showcase: the temperature over a day in the workshop and in the storage, two
 * series of one unit on one scale. The series and the bands are made from the settings of the
 * showcase; the legend is drawn by the stand, not by the chart.
 */
export function ClimateChart({
	height,
	timeZone,
	spread,
	gaps,
	bands,
	includeZero,
}: ClimateChartProps): React.ReactElement {
	const { t } = useTranslation("kitDisplay");
	const { formatTime, formatValue } = useChartFormats(timeZone);

	const lines = useMemo<TimeSeriesLine[]>(() => {
		const cut = (values: readonly number[]): readonly (number | null)[] =>
			gaps ? withGap(values) : values;
		return [
			{
				label: t("timeSeriesChart.lines.workshop"),
				color: 1,
				values: cut(WORKSHOP_DAY.workshop),
				...(spread
					? { min: cut(WORKSHOP_DAY.workshopMin), max: cut(WORKSHOP_DAY.workshopMax) }
					: {}),
			},
			{ label: t("timeSeriesChart.lines.storage"), color: 2, values: WORKSHOP_DAY.storage },
		];
	}, [t, spread, gaps]);

	const chartBands = useMemo<readonly TimeSeriesBand[]>(() => {
		if (!bands) return NO_BANDS;
		const hot: TimeSeriesBand = {
			from: momentAt(HOT_HOURS.from),
			to: momentAt(HOT_HOURS.to),
			tone: "warning",
		};
		// The band "no data" stands where the line has its gap.
		return gaps
			? [{ from: momentAt(OFFLINE.from), to: momentAt(OFFLINE.to), tone: "muted" }, hot]
			: [hot];
	}, [bands, gaps]);

	const legend: ChartLegendItem[] = [
		{ label: t("timeSeriesChart.lines.workshop"), color: 1 },
		{ label: t("timeSeriesChart.lines.storage"), color: 2 },
		...(bands ? [{ label: t("timeSeriesChart.bands.hot"), tone: "warning" as const }] : []),
		...(bands && gaps
			? [{ label: t("timeSeriesChart.bands.offline"), tone: "muted" as const }]
			: []),
	];

	return (
		<div className="flex w-full flex-col gap-3">
			<StandChart
				ariaLabel={t("timeSeriesChart.ariaLabel")}
				time={WORKSHOP_DAY.time}
				lines={lines}
				bands={chartBands}
				height={height}
				timeZone={timeZone}
				includeZero={includeZero}
				formatTime={formatTime}
				formatValue={formatValue}
			/>
			<ChartLegend items={legend} />
		</div>
	);
}
