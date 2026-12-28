import type { ProjectionField } from "../../projection/fields.js";
import {
	BOOLEAN_FALSE_SLOT,
	BOOLEAN_TRUE_SLOT,
	type Facet,
	FacetKind,
	FieldType,
} from "../../projection/types.js";
import {
	LocalFilterControl,
	type LocalFilterDeclaration,
	type LocalFilterDeclarationOptions,
	type LocalFilterOption,
	type LocalFilterTexts,
	LocalFilterType,
	type LocalFilterTypeDefinition,
} from "./define.js";

/** The value of yes or no: one answer. */
export interface BooleanFilterValue {
	readonly type: LocalFilterType.Boolean;
	/** `true` leaves "yes", and `false` leaves "no". */
	readonly answer: boolean;
}

/** The controls that draw yes or no, from the definition of the type below. */
type BooleanControl = (typeof booleanFilterType)["controls"][number];

/**
 * The explicit declaration: `filter: booleanFilter({ control: …, initial: false })`.
 *
 * `initial` is the answer to start with: yes or no is a static filter, its options are known before
 * the data, so there is something to choose beforehand. `initial: false` for a field "Archived"
 * hides the archived records.
 */
export function booleanFilter(
	options: LocalFilterDeclarationOptions<BooleanControl> & { initial?: boolean } = {},
): LocalFilterDeclaration<LocalFilterType.Boolean> {
	const initial: BooleanFilterValue | undefined =
		options.initial === undefined
			? undefined
			: { type: LocalFilterType.Boolean, answer: options.initial };
	return {
		type: LocalFilterType.Boolean,
		control: options.control ?? null,
		...(initial ? { initial } : {}),
	};
}

/**
 * The keys of the two options of yes or no: by them an answer goes through a control with a list.
 */
export const BOOLEAN_YES = "yes";
export const BOOLEAN_NO = "no";

/**
 * Yes or no: a person chooses one answer, and a record passes when it is its answer.
 *
 * Everything that isn't `true` is "no": that is how the engine puts a record into one of the two
 * options. A record with no value is neither: it has no options, is counted in neither of the
 * numbers, and passes neither answer.
 */
export const booleanFilterType = {
	type: LocalFilterType.Boolean,
	fieldTypes: [FieldType.Boolean],
	facet: FacetKind.Boolean,
	defaultControl: LocalFilterControl.SegmentedControl,
	controls: [LocalFilterControl.SegmentedControl, LocalFilterControl.Select],

	/** A value with an answer is always on; to take the filter off is to take the value away. */
	isActive: (_value: BooleanFilterValue): boolean => true,

	/** There are two options, and their numbers never change: the engine gives them. */
	slotsOf: (value: BooleanFilterValue, _facet: Facet): number[] => [
		value.answer ? BOOLEAN_TRUE_SLOT : BOOLEAN_FALSE_SLOT,
	],

	optionsOf: (
		_field: ProjectionField,
		facet: Facet,
		texts: LocalFilterTexts,
	): LocalFilterOption[] => {
		if (facet.kind !== FacetKind.Boolean) return [];

		return [
			{ key: BOOLEAN_YES, label: texts.yes, count: facet.trueCount, slot: BOOLEAN_TRUE_SLOT },
			{ key: BOOLEAN_NO, label: texts.no, count: facet.falseCount, slot: BOOLEAN_FALSE_SLOT },
		];
	},

	chosenLabels: (value: BooleanFilterValue, options: readonly LocalFilterOption[]): string[] => {
		const key = value.answer ? BOOLEAN_YES : BOOLEAN_NO;
		return [options.find((option) => option.key === key)?.label ?? key];
	},
} as const satisfies LocalFilterTypeDefinition<BooleanFilterValue>;
