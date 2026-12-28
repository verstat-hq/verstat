import type { ProjectionField } from "../../projection/fields.js";
import { type Facet, FacetKind, FieldType } from "../../projection/types.js";
import {
	LocalFilterControl,
	type LocalFilterDeclaration,
	type LocalFilterDeclarationOptions,
	type LocalFilterOption,
	LocalFilterType,
	type LocalFilterTypeDefinition,
} from "./define.js";

/** The value of a range: the edges are included; `null` is an edge without a bound. */
export interface RangeFilterValue {
	readonly type: LocalFilterType.Range;
	readonly from: number | null;
	readonly to: number | null;
}

/** The controls that draw a range, from the definition of the type below. */
type RangeControl = (typeof rangeFilterType)["controls"][number];

/** The settings of a range, which the slider reads. */
export interface RangeFilterSettings {
	/**
	 * The scale of the slider: even, or compressed, with the beginning larger and the tail smaller.
	 * The compressed one is for numbers with a long tail where the small ones matter: "over 60 days"
	 * on a scale up to a thousand and a half.
	 */
	scale?: "linear" | "compressed";
	/**
	 * The quick buttons "over N": the lower bounds. The label of a button is in the dictionary of the
	 * package.
	 */
	presets?: readonly number[];
}

/**
 * The explicit declaration: `filter: rangeFilter({ scale: "compressed", presets: [30, 60] })`. The
 * settings are for the control, and the mechanism doesn't read them.
 */
export function rangeFilter(
	options: LocalFilterDeclarationOptions<RangeControl> & RangeFilterSettings = {},
): LocalFilterDeclaration<LocalFilterType.Range> {
	const { control, ...settings } = options;
	return { type: LocalFilterType.Range, control: control ?? null, settings };
}

/** The key of an option is a number as a text, and this turns it back. */
function numberOf(key: string): number {
	return Number(key);
}

/** How a bound is shown in a chip: by signs, the same in every language. */
function boundText(value: RangeFilterValue): string {
	const { from, to } = value;
	if (from !== null && to !== null) return from === to ? String(from) : `${from}–${to}`;
	if (from !== null) return `≥ ${from}`;
	return `≤ ${to}`;
}

/**
 * A range of numbers: a record passes when its number is from `from` to `to`, the edges included.
 *
 * **The options are the numbers that occur.** The engine gathers them as it does the values of a
 * text or an enumeration: each number is an option with its count, and a record has the number of
 * its option. A range chooses every option from one to another, and then the common mechanism
 * works: the records are narrowed by the numbers of options, and counted anew without being read.
 * The slider takes its histogram from the same place, the counts of the options, and "N left" is
 * their sum inside the range.
 *
 * A field that counts something has few different numbers: days since a visit are no more than a
 * couple of thousand, however many records there are. A choice walks over the options, and not over
 * the records.
 */
export const rangeFilterType = {
	type: LocalFilterType.Range,
	fieldTypes: [FieldType.Number],
	facet: FacetKind.Options,
	defaultControl: LocalFilterControl.RangeSlider,
	controls: [LocalFilterControl.RangeSlider],

	isActive: (value: RangeFilterValue): boolean => value.from !== null || value.to !== null,

	/** The numbers of the options whose number is in the range. One walk over the options. */
	slotsOf: (value: RangeFilterValue, facet: Facet): number[] => {
		if (facet.kind !== FacetKind.Options) return [];

		const slots: number[] = [];
		for (let slot = 0; slot < facet.options.length; slot++) {
			const number = numberOf(facet.options[slot]!.key);
			if (value.from !== null && number < value.from) continue;
			if (value.to !== null && number > value.to) continue;
			slots.push(slot);
		}
		return slots;
	},

	/**
	 * The options go up by their number: the slider needs them as a distribution, and not as a list.
	 */
	optionsOf: (_field: ProjectionField, facet: Facet): LocalFilterOption[] => {
		if (facet.kind !== FacetKind.Options) return [];

		return facet.options
			.map((option, slot) => ({ key: option.key, label: option.key, count: option.count, slot }))
			.sort((a, b) => numberOf(a.key) - numberOf(b.key));
	},

	chosenLabels: (value: RangeFilterValue): string[] => [boundText(value)],
} as const satisfies LocalFilterTypeDefinition<RangeFilterValue>;
