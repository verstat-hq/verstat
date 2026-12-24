import { useTranslation } from "@verstat/i18n";
import { useId, useMemo } from "react";
import { cn } from "../../../utils/cn.js";
import { SegmentedControl } from "../../selectors/SegmentedControl/index.js";
import { NumberInput } from "../NumberInput/index.js";
import {
	histogramOf,
	isInRange,
	positionOf,
	type RangeScale,
	type RangeValue,
	type ScaleBounds,
	STEPS,
	ticksOf,
	valueAt,
} from "./range-scale.js";

/* ================================
 * Types
 * ================================ */

/** A quick choice: a ready range with one button — "over 60". */
export interface RangePreset {
	/** The label of the button, as a ready string. */
	label: string;
	value: RangeValue;
}

export interface RangeSliderProps {
	/** The range `[from, to]`; `null` — an edge without a bound. */
	value: RangeValue;
	onChange: (value: RangeValue) => void;
	/** The start of the scale. */
	min: number;
	/** The end of the scale. */
	max: number;
	/** The step of the value (1 by default). */
	step?: number;
	/**
	 * The kind of the scale (`"linear"` by default). `"compressed"` — the start larger, the tail
	 * smaller: for numbers with a long tail, where the small values matter.
	 */
	scale?: RangeScale;
	/** Quick buttons above the slider. None — no buttons. */
	presets?: readonly RangePreset[];
	/**
	 * The values for the histogram drawn above the slider — how many of them on each stretch of
	 * the path. None — no histogram.
	 */
	distribution?: readonly (number | null | undefined)[];
	/** The text of a value at the ticks and for a screen reader (the number by default). */
	formatValue?: (value: number) => string;
	/** The label for a screen reader: what is being chosen. */
	"aria-label"?: string;
	disabled?: boolean;
}

/** The bars of the histogram: 9–10 px a bar at the width of a popup. */
const BINS = 32;

/* ================================
 * The component
 * ================================ */

/**
 * RangeSlider — a choice of a range of numbers: two thumbs, the fields of exact input "from" and
 * "to", an empty field — an edge without a bound.
 *
 * The scale is linear or compressed, by a prop; the quick buttons and the histogram are up to
 * the place of the call. The thumbs are two native `input[type=range]` over one track: the
 * keyboard, a screen reader and touch work as with an ordinary slider. The thumb of an edge
 * without a bound stands at the end of the track, with a dashed outline.
 *
 * @example
 * <RangeSlider value={[60, null]} onChange={setRange} min={0} max={1512} scale="compressed" />
 */
export function RangeSlider({
	value,
	onChange,
	min,
	max,
	step = 1,
	scale = "linear",
	presets,
	distribution,
	formatValue,
	"aria-label": ariaLabel,
	disabled = false,
}: RangeSliderProps): React.ReactElement {
	const { t } = useTranslation("ui");
	const id = useId();
	const bounds: ScaleBounds = useMemo(() => ({ min, max, step, scale }), [min, max, step, scale]);
	const format = formatValue ?? String;
	const [from, to] = value;

	const fromPosition = from === null ? 0 : positionOf(from, bounds);
	const toPosition = to === null ? STEPS : positionOf(to, bounds);

	const ticks = useMemo(() => ticksOf(bounds), [bounds]);
	const histogram = useMemo(
		() => (distribution ? histogramOf(distribution, bounds, BINS) : null),
		[distribution, bounds],
	);
	const histogramTop = histogram ? Math.max(1, ...histogram) : 1;

	// A thumb at the edge of the scale is an edge without a bound: "from 0" and "from, no limit"
	// are one and the same.
	const fromOfPosition = (position: number): number | null =>
		position <= 0 ? null : valueAt(position, bounds);
	const toOfPosition = (position: number): number | null =>
		position >= STEPS ? null : valueAt(position, bounds);

	const setFrom = (position: number): void => {
		const next = Math.min(position, toPosition);
		onChange([fromOfPosition(next), to]);
	};
	const setTo = (position: number): void => {
		const next = Math.max(position, fromPosition);
		onChange([from, toOfPosition(next)]);
	};

	// A field of input: empty — no bound; a value that went past the other thumb pulls it along —
	// the range doesn't turn inside out.
	const typeFrom = (next: number | null): void => {
		if (next !== null && to !== null && next > to) onChange([next, next]);
		else onChange([next, to]);
	};
	const typeTo = (next: number | null): void => {
		if (next !== null && from !== null && next < from) onChange([next, next]);
		else onChange([from, next]);
	};

	const presetIndex = presets?.findIndex(
		(preset) => preset.value[0] === from && preset.value[1] === to,
	);
	const presetItems = useMemo(
		() => (presets ?? []).map((preset, index) => ({ value: index, label: preset.label })),
		[presets],
	);

	const noLimit = t("rangeSlider.noLimit");
	const thumb = cn(
		"pointer-events-none absolute inset-0 h-full w-full appearance-none bg-transparent",
		"[&::-webkit-slider-runnable-track]:appearance-none [&::-webkit-slider-runnable-track]:bg-transparent",
		"[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-pill [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-surface [&::-webkit-slider-thumb]:shadow-elevation-1",
		"[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-pill [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-surface [&::-moz-range-thumb]:shadow-elevation-1",
		"pointer-coarse:[&::-webkit-slider-thumb]:h-7 pointer-coarse:[&::-webkit-slider-thumb]:w-7 pointer-coarse:[&::-moz-range-thumb]:h-7 pointer-coarse:[&::-moz-range-thumb]:w-7",
		"focus-visible:outline-none focus-visible:[&::-webkit-slider-thumb]:ring-2 focus-visible:[&::-webkit-slider-thumb]:ring-primary focus-visible:[&::-webkit-slider-thumb]:ring-offset-2 focus-visible:[&::-moz-range-thumb]:ring-2 focus-visible:[&::-moz-range-thumb]:ring-primary",
	);
	const openEnd = "[&::-webkit-slider-thumb]:border-dashed [&::-moz-range-thumb]:border-dashed";

	return (
		// The group of fields is a `fieldset`: the thumbs and the fields "from" and "to" are one
		// choice, and its `disabled` turns them all off at once.
		<fieldset
			aria-label={ariaLabel}
			disabled={disabled}
			className={cn(
				"m-0 flex w-full min-w-0 flex-col gap-3 border-0 p-0",
				disabled && "pointer-events-none opacity-[0.38]",
			)}
		>
			{presets && presets.length > 0 && (
				<SegmentedControl
					items={presetItems}
					itemValue="value"
					itemLabel="label"
					value={presetIndex !== undefined && presetIndex >= 0 ? presetIndex : null}
					clearable
					// In a popup 320 px wide, four buttons don't fit in a row: they wrap, rather than
					// run off the edge.
					layout="wrap"
					size="sm"
					onChange={(index: string | number | null) =>
						onChange(index === null ? [null, null] : (presets[Number(index)]?.value ?? value))
					}
				/>
			)}

			<div className="flex flex-col gap-1">
				{histogram && (
					<div
						aria-hidden="true"
						className="flex h-10 items-end gap-0.5 px-2.5 pointer-coarse:px-3.5"
					>
						{histogram.map((count, bin) => {
							const middle = ((bin + 0.5) / BINS) * STEPS;
							const inside = middle >= fromPosition && middle <= toPosition;
							return (
								<span
									// biome-ignore lint/suspicious/noArrayIndexKey: a bar is a place on the scale, not a record
									key={bin}
									className={cn(
										"min-h-px flex-1 rounded-t-compact",
										inside ? "bg-primary/60" : "bg-surface-container-highest",
									)}
									style={{ height: `${Math.max(2, (count / histogramTop) * 100)}%` }}
								/>
							);
						})}
					</div>
				)}

				<div className="relative h-5 pointer-coarse:h-7">
					<div className="absolute inset-x-2.5 top-1/2 h-1 -translate-y-1/2 rounded-pill bg-surface-container-highest pointer-coarse:inset-x-3.5">
						<div
							className="absolute inset-y-0 rounded-pill bg-primary"
							style={{
								left: `${(fromPosition / STEPS) * 100}%`,
								right: `${100 - (toPosition / STEPS) * 100}%`,
							}}
						/>
					</div>
					<input
						type="range"
						min={0}
						max={STEPS}
						step={1}
						value={fromPosition}
						disabled={disabled}
						onChange={(event) => setFrom(Number(event.target.value))}
						aria-label={t("rangeSlider.from")}
						aria-valuetext={from === null ? noLimit : format(from)}
						className={cn(thumb, from === null && openEnd)}
					/>
					<input
						type="range"
						min={0}
						max={STEPS}
						step={1}
						value={toPosition}
						disabled={disabled}
						onChange={(event) => setTo(Number(event.target.value))}
						aria-label={t("rangeSlider.to")}
						aria-valuetext={to === null ? noLimit : format(to)}
						className={cn(thumb, to === null && openEnd)}
					/>
				</div>

				<div
					aria-hidden="true"
					className="relative mx-2.5 h-4 text-on-surface-variant text-xs tabular-nums pointer-coarse:mx-3.5"
				>
					{ticks.map((tick, index) => (
						<span
							key={tick}
							className={cn(
								"absolute whitespace-nowrap",
								index === 0
									? ""
									: index === ticks.length - 1
										? "-translate-x-full"
										: "-translate-x-1/2",
							)}
							style={{ left: `${(positionOf(tick, bounds) / STEPS) * 100}%` }}
						>
							{format(tick)}
						</span>
					))}
				</div>
			</div>

			<div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
				<label
					htmlFor={`${id}-from`}
					className="flex min-w-0 flex-col gap-1 text-on-surface-variant text-xs"
				>
					<span className="select-none">{t("rangeSlider.from")}</span>
					<NumberInput
						id={`${id}-from`}
						value={from}
						onChange={typeFrom}
						min={min}
						max={max}
						step={step}
						placeholder={noLimit}
						showSteppers={false}
						disabled={disabled}
					/>
				</label>
				<span aria-hidden="true" className="pb-2.5 text-on-surface-variant">
					—
				</span>
				<label
					htmlFor={`${id}-to`}
					className="flex min-w-0 flex-col gap-1 text-on-surface-variant text-xs"
				>
					<span className="select-none">{t("rangeSlider.to")}</span>
					<NumberInput
						id={`${id}-to`}
						value={to}
						onChange={typeTo}
						min={min}
						max={max}
						step={step}
						placeholder={noLimit}
						showSteppers={false}
						disabled={disabled}
					/>
				</label>
			</div>
		</fieldset>
	);
}

/** How many values of the distribution fall into the range — for a caption such as "N left". */
export function countInRange(
	distribution: readonly (number | null | undefined)[],
	value: RangeValue,
): number {
	let count = 0;
	for (const item of distribution) if (item != null && isInRange(item, value)) count += 1;
	return count;
}
