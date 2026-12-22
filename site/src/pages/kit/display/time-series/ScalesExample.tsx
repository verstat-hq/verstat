import { useTranslation } from "@verstat/i18n";
import type { TimeSeriesLine, TimeSeriesScale } from "@verstat/ui";
import { useMemo } from "react";
import { ChartLegend } from "./ChartLegend";
import { useChartFormats } from "./hooks/use-chart-formats";
import { StandChart } from "./StandChart";
import { WORKSHOP_DAY } from "./workshop-day";

const TIME_ZONE = "UTC";

/** The units aren't labels of the interface: they are written the same in both languages. */
const SCALES: readonly TimeSeriesScale[] = [
	{ key: "temperature", unit: "°C" },
	{ key: "humidity", unit: "%", range: [0, 100] },
];

/**
 * Series of different units on one chart: each unit has its own scale and its own axis. The chart
 * picks the scale of the temperature itself; that of the humidity is fixed, by `range`.
 */
export function ScalesExample(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");
	const { formatTime, formatValue } = useChartFormats(TIME_ZONE);

	const lines = useMemo<TimeSeriesLine[]>(
		() => [
			{
				label: t("timeSeriesChart.lines.temperature"),
				color: 1,
				values: WORKSHOP_DAY.workshop,
				scale: "temperature",
			},
			{
				label: t("timeSeriesChart.lines.humidity"),
				color: 3,
				values: WORKSHOP_DAY.humidity,
				scale: "humidity",
			},
		],
		[t],
	);

	return (
		<div className="flex flex-col gap-3">
			<StandChart
				ariaLabel={t("timeSeriesChart.scales.ariaLabel")}
				time={WORKSHOP_DAY.time}
				lines={lines}
				scales={SCALES}
				timeZone={TIME_ZONE}
				formatTime={formatTime}
				formatValue={formatValue}
			/>
			<ChartLegend
				items={[
					{ label: t("timeSeriesChart.lines.temperature"), color: 1 },
					{ label: t("timeSeriesChart.lines.humidity"), color: 3 },
				]}
			/>
		</div>
	);
}
