import { useTranslation } from "@verstat/i18n";
import { TimeSeriesChart, type TimeSeriesChartProps } from "@verstat/ui";
import { useCanvasSupport } from "./hooks/use-canvas-support";

/**
 * A chart on the stand: the same `TimeSeriesChart` with the same props. Its one addition: where
 * there is nothing to draw a canvas on, a plate of the same height stands in place of the chart;
 * without it, the page would bring down an environment that has no chart.
 */
export function StandChart(props: TimeSeriesChartProps): React.ReactElement {
	const { t } = useTranslation("kitDisplay");
	const hasCanvas = useCanvasSupport();

	if (!hasCanvas) {
		return (
			<div
				className="flex w-full items-center justify-center rounded-container bg-surface-container-low px-4 text-center text-on-surface-variant text-sm"
				style={{ height: props.height ?? 200 }}
			>
				{t("timeSeriesChart.noCanvas")}
			</div>
		);
	}

	return <TimeSeriesChart {...props} />;
}
