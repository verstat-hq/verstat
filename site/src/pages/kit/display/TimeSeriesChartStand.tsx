import { useTranslation } from "@verstat/i18n";
import { useMemo } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { ClimateChart } from "./time-series/ClimateChart";
import { ScalesExample } from "./time-series/ScalesExample";
import { SyncedChartsExample } from "./time-series/SyncedChartsExample";

/** The time zones of the time axis: the moments of the series stay, only the labels change. */
const TIME_ZONES = ["UTC", "Europe/Kyiv", "America/New_York", "Asia/Tokyo"];

/** The limits of the height on the showcase, px: the field takes any number, and the chart a sensible one. */
const MIN_HEIGHT = 120;
const MAX_HEIGHT = 480;
const DEFAULT_HEIGHT = 220;

export default function TimeSeriesChartStand(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{ name: "height", type: "number", label: "height", defaultValue: DEFAULT_HEIGHT },
			{
				name: "timeZone",
				type: "select",
				label: "timeZone",
				options: TIME_ZONES,
				defaultValue: "UTC",
			},
			{
				name: "spread",
				type: "switch",
				label: t("timeSeriesChart.controls.spread"),
				defaultValue: true,
			},
			{
				name: "gaps",
				type: "switch",
				label: t("timeSeriesChart.controls.gaps"),
				defaultValue: false,
			},
			{ name: "bands", type: "switch", label: "bands", defaultValue: true },
			{ name: "includeZero", type: "switch", label: "includeZero", defaultValue: false },
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader
				title="TimeSeriesChart"
				lead={t("timeSeriesChart.lead")}
				component="time-series-chart"
			/>

			<ComponentShowcase
				title="TimeSeriesChart"
				description={t("timeSeriesChart.description")}
				controls={controls}
				renderPreview={(props) => (
					<ClimateChart
						height={Math.min(
							MAX_HEIGHT,
							Math.max(MIN_HEIGHT, Number(props.height) || DEFAULT_HEIGHT),
						)}
						timeZone={String(props.timeZone)}
						spread={Boolean(props.spread)}
						gaps={Boolean(props.gaps)}
						bands={Boolean(props.bands)}
						includeZero={Boolean(props.includeZero)}
					/>
				)}
			/>

			<ShowcasePanel
				title={t("timeSeriesChart.scales.title")}
				lead={t("timeSeriesChart.scales.lead")}
			>
				<ScalesExample />
			</ShowcasePanel>

			<ShowcasePanel title={t("timeSeriesChart.sync.title")} lead={t("timeSeriesChart.sync.lead")}>
				<SyncedChartsExample />
			</ShowcasePanel>
		</div>
	);
}
