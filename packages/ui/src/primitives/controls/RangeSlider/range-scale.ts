/**
 * The scale of the range slider — the translation between a value and the place of a thumb, the
 * ticks and the histogram. Without React: tested apart from the drawing.
 *
 * The place of a thumb is a whole number from 0 to `STEPS`: the native `input[type=range]` moves
 * along it, and the value comes through the scale. So one and the same thumb works on a linear
 * scale and on a compressed one.
 */

/** How many places a thumb has. A thousand is a step finer than a pixel at any width of a popup. */
export const STEPS = 1000;

/**
 * The kind of the scale. `"linear"` — even: equal stretches of values are equal stretches of the
 * path. `"compressed"` — the start larger, the tail smaller (a square root) — for values with a
 * long tail, where the small numbers matter: "over 60" on a scale up to fifteen hundred.
 */
export type RangeScale = "linear" | "compressed";

/** The value of a range: `[from, to]`; `null` — an edge without a bound. */
export type RangeValue = readonly [number | null, number | null];

export interface ScaleBounds {
	min: number;
	max: number;
	step: number;
	scale: RangeScale;
}

/** A value → the place of a thumb. */
export function positionOf(value: number, { min, max, scale }: ScaleBounds): number {
	if (max <= min) return 0;
	const share = Math.min(1, Math.max(0, (value - min) / (max - min)));
	return Math.round(STEPS * (scale === "compressed" ? Math.sqrt(share) : share));
}

/** The place of a thumb → a value, a multiple of the step and within the bounds. */
export function valueAt(position: number, { min, max, step, scale }: ScaleBounds): number {
	const share = Math.min(1, Math.max(0, position / STEPS));
	const raw = min + (max - min) * (scale === "compressed" ? share * share : share);
	const stepped = min + Math.round((raw - min) / step) * step;
	return Math.min(max, Math.max(min, stepped));
}

/** A "round" number nearby: 1, 2 or 5 times a power of ten. */
function niceNumber(value: number): number {
	if (value <= 0) return 0;
	const power = 10 ** Math.floor(Math.log10(value));
	const base = value / power;
	const nice = base < 1.5 ? 1 : base < 3.5 ? 2 : base < 7.5 ? 5 : 10;
	return nice * power;
}

/**
 * The ticks under the slider: the edges as they are, and between them three round numbers at the
 * quarters of the path. On a compressed scale they stand denser at the start, therefore.
 */
export function ticksOf(bounds: ScaleBounds): number[] {
	const { min, max } = bounds;
	if (max <= min) return [min];
	const inner = [0.25, 0.5, 0.75].map(
		(share) => niceNumber(valueAt(Math.round(STEPS * share), bounds) - min) + min,
	);
	const ticks = [min, ...inner, max].filter((tick) => tick >= min && tick <= max);
	return [...new Set(ticks)].sort((a, b) => a - b);
}

/**
 * The histogram: how many values on each stretch of the path — in the same scale as the thumbs,
 * so a bar stands right under its stretch. Empty values are not counted.
 */
export function histogramOf(
	values: readonly (number | null | undefined)[],
	bounds: ScaleBounds,
	bins: number,
): number[] {
	const counts = new Array<number>(bins).fill(0);
	for (const value of values) {
		if (value == null || Number.isNaN(value)) continue;
		// `at` is within `counts` by construction: a place of the thumb is from 0 to `STEPS`.
		const at = Math.min(bins - 1, Math.floor((positionOf(value, bounds) / STEPS) * bins));
		counts[at]! += 1;
	}
	return counts;
}

/** Whether a value is in the range: the edges included, an empty edge without a bound. */
export function isInRange(value: number, [from, to]: RangeValue): boolean {
	return (from === null || value >= from) && (to === null || value <= to);
}

/** A range without bounds on both sides — no filter. */
export function isOpenRange([from, to]: RangeValue): boolean {
	return from === null && to === null;
}
