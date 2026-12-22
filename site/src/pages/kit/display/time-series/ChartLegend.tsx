import { type ChartBandTone, type ChartSeriesColor, cn } from "@verstat/ui";

export interface ChartLegendItem {
	label: string;
	/** The key of a series: its place in the palette of the charts. */
	color?: ChartSeriesColor;
	/** The key of a band of the background: its tone. */
	tone?: ChartBandTone;
}

// The classes are written whole: Tailwind doesn't generate a class assembled at runtime.
const COLOR_CLASS: Record<ChartSeriesColor, string> = {
	1: "bg-chart-1",
	2: "bg-chart-2",
	3: "bg-chart-3",
	4: "bg-chart-4",
	5: "bg-chart-5",
	6: "bg-chart-6",
};

const TONE_CLASS: Record<ChartBandTone, string> = {
	critical: "bg-chart-band-critical",
	serious: "bg-chart-band-serious",
	warning: "bg-chart-band-warning",
	good: "bg-chart-band-good",
	info: "bg-chart-band-info",
	muted: "bg-chart-band-muted",
};

/**
 * The legend of a chart. `TimeSeriesChart` doesn't draw one: that is the consumer's business. The
 * keys take the same roles as the lines and the bands of the chart.
 */
export function ChartLegend({ items }: { items: readonly ChartLegendItem[] }): React.ReactElement {
	return (
		<ul className="flex flex-wrap gap-x-4 gap-y-1 text-on-surface-variant text-sm">
			{items.map((item) => (
				<li key={item.label} className="flex items-center gap-1.5">
					{item.color !== undefined && (
						<span aria-hidden className={cn("h-0.5 w-3.5 rounded-pill", COLOR_CLASS[item.color])} />
					)}
					{item.tone !== undefined && (
						<span
							aria-hidden
							className={cn("h-2.5 w-3.5 rounded-compact opacity-40", TONE_CLASS[item.tone])}
						/>
					)}
					<span>{item.label}</span>
				</li>
			))}
		</ul>
	);
}
