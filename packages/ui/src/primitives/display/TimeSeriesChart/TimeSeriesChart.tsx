import { useEffect, useMemo, useRef, useState } from "react";
import uPlot from "uplot";
import { cn } from "../../../utils/cn.js";
import {
	type ChartBandTone,
	type ChartSeriesColor,
	chartData,
	lineScaleKey,
	scaleColors,
	type TimeSeriesBand,
	type TimeSeriesLine,
	type TimeSeriesScale,
	yRange,
} from "./chart-data.js";

/**
 * Whether the environment has a drawing context. A test DOM and a browser with the
 * canvas turned off have none; then the place of the chart stays empty.
 */
function canDrawOnCanvas(): boolean {
	try {
		return document.createElement("canvas").getContext("2d") !== null;
	} catch {
		return false;
	}
}

export interface TimeSeriesTooltipRow {
	value: string;
	label: string;
	/** The key of the row: the tone of a band or the color of a line; absent: no key. */
	tone?: ChartBandTone;
	color?: ChartSeriesColor;
}

export interface TimeSeriesChartProps {
	/** The moments of the points: Unix seconds, ascending. */
	time: readonly number[];
	lines: readonly TimeSeriesLine[];
	/** Background bands under the lines, such as the periods of a state or of no data. */
	bands?: readonly TimeSeriesBand[];
	/** The height of the chart's area, px. */
	height?: number;
	/**
	 * The scales of lines of different units: each has its own axis, the axes stand
	 * side by side on the left, the first one next to the chart. Absent: one scale,
	 * from `includeZero` and `range`.
	 */
	scales?: readonly TimeSeriesScale[];
	/** The label of a value on the axis and in the tooltip, for the scales without their own. */
	formatValue?: (value: number) => string;
	/** The label of a moment in the tooltip. */
	formatTime: (seconds: number) => string;
	/** The time zone of the labels of the time axis: the zone of the tenant. */
	timeZone: string;
	/** Zero is always on the scale: for a chart with one scale, without `scales`. */
	includeZero?: boolean;
	/** A fixed scale, such as 0–100 %: for a chart without `scales`. */
	range?: readonly [number, number];
	/** Charts with one key show the cursor at the same moment. */
	syncKey?: string;
	/** Extra rows of the tooltip by the number of the point; they come first. */
	tooltipRows?: (index: number) => TimeSeriesTooltipRow[];
	/** The label for a screen reader: what the chart shows. */
	ariaLabel: string;
	className?: string;
}

const TONE_VAR: Record<ChartBandTone, string> = {
	critical: "--md-chart-band-critical",
	serious: "--md-chart-band-serious",
	warning: "--md-chart-band-warning",
	good: "--md-chart-band-good",
	info: "--md-chart-band-info",
	muted: "--md-chart-band-muted",
};

const TONE_CLASS: Record<ChartBandTone, string> = {
	critical: "bg-chart-band-critical",
	serious: "bg-chart-band-serious",
	warning: "bg-chart-band-warning",
	good: "bg-chart-band-good",
	info: "bg-chart-band-info",
	muted: "bg-chart-band-muted",
};

const COLOR_CLASS: Record<ChartSeriesColor, string> = {
	1: "bg-chart-1",
	2: "bg-chart-2",
	3: "bg-chart-3",
	4: "bg-chart-4",
	5: "bg-chart-5",
	6: "bg-chart-6",
};

const TEXT_CLASS: Record<ChartSeriesColor, string> = {
	1: "text-chart-1",
	2: "text-chart-2",
	3: "text-chart-3",
	4: "text-chart-4",
	5: "text-chart-5",
	6: "text-chart-6",
};

/** The width of one axis of values, px: the axes of the scales stand side by side, and the position of each is known in advance. */
const AXIS_SIZE = 56;
/** The space above the chart for the labels of units, px. */
const UNIT_ROW = 22;
/** The scale of a chart without `scales`. */
const DEFAULT_SCALE = "y";

const pad = (n: number): string => String(n).padStart(2, "0");

/**
 * The label of a tick of the time axis in the zone of the tenant: midnight is
 * "14.11", any other time "13:05". The 24-hour format, and the day before the
 * month, as in the whole interface.
 */
function axisTime(seconds: number, timeZone: string): string {
	const d = uPlot.tzDate(new Date(seconds * 1000), timeZone);
	if (d.getHours() === 0 && d.getMinutes() === 0)
		return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}`;
	return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** The value of a token of the theme on an element: a canvas doesn't read CSS variables by itself. */
function token(el: Element, name: string): string {
	return getComputedStyle(el).getPropertyValue(name).trim();
}

/**
 * A chart of a time series, on uPlot.
 *
 * The consumer gives the moments, the lines and the background bands; the library
 * lives inside and is not visible from outside. A line may have a band from the
 * minimum to the maximum; `null` is a gap. Lines of different units go on their own
 * scales (`scales`), and the axes of the scales stand side by side on the left.
 * Dragging zooms in, a double click brings back the whole series. The cursor and
 * the tooltip are shared by the charts with one `syncKey`.
 *
 * The colors are tokens of the theme (`--md-chart-*`): the chart reads them again
 * when the theme changes, and gives them to the canvas as the palette wrote them. The
 * bands are made translucent by the transparency of the canvas (`globalAlpha`), not
 * by rewriting the color, so a token may be any color of CSS that the canvas draws.
 * The styles of uPlot come with the kit's `globals.css`.
 */
export function TimeSeriesChart({
	time,
	lines,
	bands = [],
	height = 200,
	scales,
	formatValue = (value) => String(value),
	formatTime,
	timeZone,
	includeZero = false,
	range,
	syncKey,
	tooltipRows,
	ariaLabel,
	className,
}: TimeSeriesChartProps): React.ReactElement {
	const hostRef = useRef<HTMLDivElement>(null);
	const plotRef = useRef<uPlot | null>(null);
	const [cursor, setCursor] = useState<{ index: number; left: number } | null>(null);

	const data = useMemo(() => chartData(time, lines), [time, lines]);
	const scaleList: readonly TimeSeriesScale[] =
		scales && scales.length > 0 ? scales : [{ key: DEFAULT_SCALE, includeZero, range }];
	// The color of an axis only when there are several scales: on a single axis it tells nothing apart.
	const axisColors =
		scaleList.length > 1 ? scaleColors(lines, scaleList) : scaleList.map(() => null);
	// The latest values are in refs: the hooks of uPlot live longer than one render.
	const bandsRef = useRef(bands);
	bandsRef.current = bands;
	const formatRef = useRef(formatValue);
	formatRef.current = formatValue;
	const scalesRef = useRef(scaleList);
	scalesRef.current = scaleList;
	const axisColorsRef = useRef(axisColors);
	axisColorsRef.current = axisColors;
	const dataRef = useRef(data);
	dataRef.current = data;
	// The chart is made anew only when the set of lines and scales changes, not the
	// values: otherwise every update of the data would reset the zoom.
	const shape = [
		...lines.map(
			(l) => `${l.label}|${l.color}|${l.min && l.max ? 1 : 0}|${lineScaleKey(l, scaleList)}`,
		),
		...scaleList.map(
			(s) =>
				`${s.key}|${s.includeZero ? 1 : 0}|${s.range ? s.range.join(":") : ""}|${s.unit ?? ""}`,
		),
	].join(";");
	const linesRef = useRef(lines);
	linesRef.current = lines;

	// biome-ignore lint/correctness/useExhaustiveDependencies: the set of lines and scales is in `shape`; the values come through refs and setData.
	useEffect(() => {
		const host = hostRef.current;
		// Without a canvas the chart is not built: uPlot takes the drawing context in
		// its constructor but uses it later, in its deferred drawing, and a crash from
		// there is caught neither by a `try` around the constructor nor by an error boundary.
		if (!host || !canDrawOnCanvas()) return;
		const lines = linesRef.current;
		const scaleList = scalesRef.current;
		const axisColors = axisColorsRef.current;

		const color = (n: ChartSeriesColor) => token(host, `--md-chart-${n}`);
		const series: uPlot.Series[] = [{}];
		const uBands: uPlot.Band[] = [];
		for (const line of lines) {
			const scale = lineScaleKey(line, scaleList);
			series.push({
				label: line.label,
				scale,
				stroke: () => color(line.color),
				width: 2,
				points: { show: false },
			});
			if (line.min && line.max) {
				const maxIndex = series.length;
				// uPlot fills a band while it draws the band's upper edge, at the alpha of that
				// series: the canvas makes the color translucent, whatever form of CSS it is in.
				series.push({
					scale,
					stroke: "transparent",
					width: 0,
					points: { show: false },
					alpha: 0.14,
				});
				series.push({ scale, stroke: "transparent", width: 0, points: { show: false } });
				uBands.push({
					series: [maxIndex, maxIndex + 1],
					fill: () => color(line.color),
				});
			}
		}

		const axisColor = () => token(host, "--md-on-surface-variant");
		const gridColor = () => token(host, "--md-outline-variant");

		const uScales: uPlot.Scales = { x: { time: true } };
		for (const scale of scaleList) {
			uScales[scale.key] = {
				range: (_u, min, max) =>
					yRange(min, max, { includeZero: scale.includeZero, fixed: scale.range }),
			};
		}
		// The axes of the scales stand side by side on the left, the first next to the chart; only the first draws the grid.
		const valueAxes: uPlot.Axis[] = scaleList.map((scale, i) => ({
			scale: scale.key,
			side: 3,
			stroke: () => {
				const own = axisColors[i];
				return own ? color(own) : axisColor();
			},
			grid: { show: i === 0, stroke: gridColor, width: 1 },
			ticks: { show: false },
			size: AXIS_SIZE,
			values: (_u, splits) =>
				splits.map((v) => (scalesRef.current[i]?.formatValue ?? formatRef.current)(v)),
		}));
		const hasUnits = scaleList.some((scale) => scale.unit);

		const plot = new uPlot(
			{
				width: Math.max(host.clientWidth, 100),
				height,
				padding: hasUnits ? [UNIT_ROW, null, null, null] : undefined,
				legend: { show: false },
				tzDate: (ts) => uPlot.tzDate(new Date(ts * 1000), timeZone),
				cursor: {
					sync: syncKey ? { key: syncKey } : undefined,
					drag: { x: true, y: false },
					points: { show: false },
				},
				scales: uScales,
				axes: [
					{
						stroke: axisColor,
						grid: { stroke: gridColor, width: 1 },
						ticks: { show: false },
						// Labels of our own: uPlot's defaults are "1:15pm" and "11/14/26".
						values: (_u, splits) => splits.map((s) => axisTime(s, timeZone)),
					},
					...valueAxes,
				],
				series,
				bands: uBands,
				hooks: {
					drawClear: [
						(u) => {
							const ctx = u.ctx;
							const { top, height: h } = u.bbox;
							ctx.save();
							for (const band of bandsRef.current) {
								const x0 = u.valToPos(band.from, "x", true);
								const x1 = u.valToPos(band.to, "x", true);
								if (x1 <= u.bbox.left || x0 >= u.bbox.left + u.bbox.width) continue;
								const left = Math.max(x0, u.bbox.left);
								const right = Math.min(x1, u.bbox.left + u.bbox.width);
								// The transparency is the canvas's, not written into the color: the
								// role may be any color of CSS, and the canvas parses it as it is.
								ctx.globalAlpha = band.tone === "muted" ? 0.25 : 0.18;
								ctx.fillStyle = token(host, TONE_VAR[band.tone]);
								ctx.fillRect(left, top, right - left, h);
							}
							ctx.restore();
						},
					],
					setCursor: [
						(u) => {
							const index = u.cursor.idx;
							const left = u.cursor.left ?? -1;
							setCursor(index == null || left < 0 ? null : { index, left });
						},
					],
				},
			},
			dataRef.current as uPlot.AlignedData,
			host,
		);
		plotRef.current = plot;

		const resize = new ResizeObserver(() => {
			plot.setSize({ width: Math.max(host.clientWidth, 100), height });
		});
		resize.observe(host);
		// A change of the theme: read the tokens again.
		const theme = new MutationObserver(() => plot.redraw(false));
		theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

		return () => {
			resize.disconnect();
			theme.disconnect();
			plot.destroy();
			plotRef.current = null;
		};
	}, [shape, height, timeZone, syncKey]);

	useEffect(() => {
		// New values without making the chart anew; `false`: don't reset the zoom.
		plotRef.current?.setData(data as uPlot.AlignedData, false);
	}, [data]);

	// A hook draws the bands through a ref: new bands need a redraw.
	// biome-ignore lint/correctness/useExhaustiveDependencies: the hook reads the bands from a ref; here they are only the reason to redraw.
	useEffect(() => {
		plotRef.current?.redraw(false);
	}, [bands]);

	const rows: TimeSeriesTooltipRow[] = [];
	if (cursor) {
		if (tooltipRows) rows.push(...tooltipRows(cursor.index));
		for (const line of lines) {
			const key = lineScaleKey(line, scaleList);
			const scale = scaleList.find((s) => s.key === key);
			const format = scale?.formatValue ?? formatValue;
			const unit = scale?.unit ? ` ${scale.unit}` : "";
			const value = line.values[cursor.index];
			const min = line.min?.[cursor.index];
			const max = line.max?.[cursor.index];
			const spread =
				min != null && max != null && min !== max ? ` · ${format(min)} … ${format(max)}` : "";
			rows.push({
				color: line.color,
				value: value == null ? "—" : `${format(value)}${unit}`,
				label: `${line.label}${spread}`,
			});
		}
	}
	const at = cursor ? time[cursor.index] : undefined;
	const hostWidth = hostRef.current?.clientWidth ?? 0;
	// The cursor of uPlot is counted from the area of the plot, which is shifted by the width of the axes.
	const overLeft = plotRef.current?.over.offsetLeft ?? 0;
	const flip = cursor ? cursor.left + overLeft > hostWidth * 0.55 : false;

	return (
		<div className={cn("relative w-full", className)} role="img" aria-label={ariaLabel}>
			<div ref={hostRef} className="w-full" />
			{scaleList.map((scale, i) => {
				if (!scale.unit) return null;
				const own = axisColors[i];
				// The axes stand from the left edge: the first scale is the one nearest to the plot, that is, the rightmost.
				return (
					<span
						key={scale.key}
						className={cn(
							"pointer-events-none absolute top-0 truncate pr-1.5 text-right text-xs leading-4",
							own ? TEXT_CLASS[own] : "text-on-surface-variant",
						)}
						style={{ left: (scaleList.length - 1 - i) * AXIS_SIZE, width: AXIS_SIZE }}
					>
						{scale.unit}
					</span>
				);
			})}
			{cursor && at !== undefined && (
				<div
					className="pointer-events-none absolute top-2 z-10 min-w-44 rounded-container border border-outline-variant bg-surface-container-high px-3 py-2 text-xs shadow-elevation-3"
					style={{
						left: cursor.left + overLeft,
						transform: flip ? "translateX(calc(-100% - 12px))" : "translateX(12px)",
					}}
				>
					<div className="mb-1 whitespace-nowrap text-on-surface-variant">{formatTime(at)}</div>
					{rows.map((row) => (
						<div
							key={`${row.label}-${row.value}`}
							className="flex items-center gap-2 whitespace-nowrap leading-6"
						>
							{row.color !== undefined && (
								<span className={cn("h-0.5 w-3 shrink-0 rounded-pill", COLOR_CLASS[row.color])} />
							)}
							{row.tone !== undefined && (
								<span className={cn("h-2 w-3 shrink-0 rounded-compact", TONE_CLASS[row.tone])} />
							)}
							<strong className="text-sm text-on-surface tabular-nums">{row.value}</strong>
							<span className="text-on-surface-variant">{row.label}</span>
						</div>
					))}
				</div>
			)}
		</div>
	);
}
