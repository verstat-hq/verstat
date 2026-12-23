import { utcToZonedParts } from "@verstat/values";

/** The color of a line: a place in the categorical palette of charts (`--md-chart-1…6`). */
export type ChartSeriesColor = 1 | 2 | 3 | 4 | 5 | 6;

/** The tone of a background band: a scale of quality (`--md-chart-band-*`). */
export type ChartBandTone = "critical" | "serious" | "warning" | "good" | "info" | "muted";

export interface TimeSeriesLine {
	label: string;
	color: ChartSeriesColor;
	/** The values by moment; `null` is a gap. */
	values: readonly (number | null)[];
	/** The band from the minimum to the maximum of an interval: both arrays together. */
	min?: readonly (number | null)[];
	max?: readonly (number | null)[];
	/** The key of a scale from the chart's `scales`; absent or unknown: the first scale. */
	scale?: string;
}

/**
 * A scale of values. The lines of one unit share a scale; each scale has its own
 * axis, the axes stand side by side on the left, the first one next to the chart
 * itself.
 */
export interface TimeSeriesScale {
	/** The key the lines refer to (`TimeSeriesLine.scale`). */
	key: string;
	/** The unit: the label above the axis, and after the value in the tooltip. */
	unit?: string;
	/** The label of a value on the axis and in the tooltip; absent: the chart's common `formatValue`. */
	formatValue?: (value: number) => string;
	/** Zero is always on the scale: for signed values, such as a power or a current. */
	includeZero?: boolean;
	/** A fixed scale, such as 0–100 %. */
	range?: readonly [number, number];
}

/** The scale of a line: its key, if such a scale is declared, otherwise the first. */
export function lineScaleKey(line: TimeSeriesLine, scales: readonly TimeSeriesScale[]): string {
	const key = line.scale;
	if (key !== undefined && scales.some((scale) => scale.key === key)) return key;
	return scales[0]?.key ?? "y";
}

/**
 * The color of the axis of each scale: the color of its line, if the line is the
 * only one — then the axis reads as "the scale of this line". A scale with several
 * lines has a neutral axis (`null`).
 */
export function scaleColors(
	lines: readonly TimeSeriesLine[],
	scales: readonly TimeSeriesScale[],
): (ChartSeriesColor | null)[] {
	return scales.map((scale) => {
		const own = lines.filter((line) => lineScaleKey(line, scales) === scale.key);
		return own.length === 1 && own[0] ? own[0].color : null;
	});
}

/** A background band from `from` to `to`, in Unix seconds. */
export interface TimeSeriesBand {
	from: number;
	to: number;
	tone: ChartBandTone;
}

/**
 * The data in the shape of uPlot: the moments, then the lines; a line with a band
 * is followed by its maximum and minimum — in this order the fill between series
 * expects them.
 */
export function chartData(
	time: readonly number[],
	lines: readonly TimeSeriesLine[],
): (readonly (number | null)[])[] {
	const data: (readonly (number | null)[])[] = [time];
	for (const line of lines) {
		data.push(line.values);
		if (line.min && line.max) data.push(line.max, line.min);
	}
	return data;
}

/**
 * The label of a tick of the time axis, a moment in Unix seconds, in the zone of the tenant:
 * midnight is "14.11", any other time "13:05". The 24-hour format, and the day before the month,
 * as in the whole interface.
 *
 * Not by `uPlot.tzDate`, which gives the wall clock as a `Date` of the device: an hour the clocks
 * of the device skip has no such `Date`, and its label named the hour next to it.
 */
export function axisTime(seconds: number, timeZone: string): string {
	const parts = utcToZonedParts(new Date(seconds * 1000).toISOString(), timeZone);
	if (!parts) return "";
	const time = parts.time.slice(0, 5);
	if (time !== "00:00") return time;
	const [, month, day] = parts.date.split("-");
	return `${day}.${month}`;
}

/**
 * The scale of values: fixed, if it is set; otherwise from the data with a margin
 * of 5 %, with zero if it was asked for. A flat line gets a scale of ±1 around its
 * value rather than collapsing into a point.
 */
export function yRange(
	min: number | null,
	max: number | null,
	options: { includeZero?: boolean; fixed?: readonly [number, number] | undefined },
): [number, number] {
	if (options.fixed) return [options.fixed[0], options.fixed[1]];
	let lo = min ?? 0;
	let hi = max ?? 1;
	if (options.includeZero) {
		lo = Math.min(lo, 0);
		hi = Math.max(hi, 0);
	}
	if (hi - lo < 1e-9) {
		lo -= 1;
		hi += 1;
	}
	const pad = (hi - lo) * 0.05;
	return [options.includeZero && lo === 0 ? 0 : lo - pad, hi + pad];
}
