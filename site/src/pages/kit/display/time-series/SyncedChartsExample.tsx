import { useTranslation } from "@verstat/i18n";
import type { TimeSeriesBand, TimeSeriesLine, TimeSeriesTooltipRow } from "@verstat/ui";
import { useCallback, useMemo } from "react";
import { ChartLegend } from "./ChartLegend";
import { useChartFormats } from "./hooks/use-chart-formats";
import { StandChart } from "./StandChart";
import { momentAt, OPEN_HOURS, WORKSHOP_DAY } from "./workshop-day";

const TIME_ZONE = "UTC";
/** One key for both charts: one cursor for the two. */
const SYNC_KEY = "workshop-day";

const OPEN_BAND: readonly TimeSeriesBand[] = [
	{ from: momentAt(OPEN_HOURS.from), to: momentAt(OPEN_HOURS.to), tone: "info" },
];

/**
 * Two charts with one `syncKey`: the power and the temperature over the same day. The chart of the
 * power has a band of the working hours and a row of its own in the tooltip (`tooltipRows`).
 */
export function SyncedChartsExample(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");
	const { formatTime, formatValue } = useChartFormats(TIME_ZONE);

	const power = useMemo<TimeSeriesLine[]>(
		() => [{ label: t("timeSeriesChart.lines.power"), color: 4, values: WORKSHOP_DAY.power }],
		[t],
	);
	const temperature = useMemo<TimeSeriesLine[]>(
		() => [
			{
				label: t("timeSeriesChart.lines.workshop"),
				color: 1,
				values: WORKSHOP_DAY.workshop,
				min: WORKSHOP_DAY.workshopMin,
				max: WORKSHOP_DAY.workshopMax,
			},
		],
		[t],
	);

	// The consumer's row by the number of the point: whether the workshop is open at that moment.
	const tooltipRows = useCallback(
		(index: number): TimeSeriesTooltipRow[] => {
			const open = index >= OPEN_HOURS.from && index < OPEN_HOURS.to;
			return [
				{
					value: open ? t("timeSeriesChart.sync.open") : t("timeSeriesChart.sync.closed"),
					label: t("timeSeriesChart.sync.state"),
					tone: open ? "info" : "muted",
				},
			];
		},
		[t],
	);

	return (
		<div className="flex flex-col gap-6">
			<div className="flex flex-col gap-3">
				<StandChart
					ariaLabel={t("timeSeriesChart.sync.powerLabel")}
					time={WORKSHOP_DAY.time}
					lines={power}
					bands={OPEN_BAND}
					height={160}
					includeZero
					syncKey={SYNC_KEY}
					tooltipRows={tooltipRows}
					timeZone={TIME_ZONE}
					formatTime={formatTime}
					formatValue={formatValue}
				/>
				<ChartLegend
					items={[
						{ label: t("timeSeriesChart.lines.power"), color: 4 },
						{ label: t("timeSeriesChart.bands.open"), tone: "info" },
					]}
				/>
			</div>
			<div className="flex flex-col gap-3">
				<StandChart
					ariaLabel={t("timeSeriesChart.sync.temperatureLabel")}
					time={WORKSHOP_DAY.time}
					lines={temperature}
					height={160}
					syncKey={SYNC_KEY}
					timeZone={TIME_ZONE}
					formatTime={formatTime}
					formatValue={formatValue}
				/>
				<ChartLegend items={[{ label: t("timeSeriesChart.lines.workshop"), color: 1 }]} />
			</div>
		</div>
	);
}
