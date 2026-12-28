import { collatorOf } from "../../projection/collator.js";
import { enumTextOf } from "../../projection/enum-option.js";
import { enumRankOf } from "../../projection/enum-rank.js";
import type { EnumField, ProjectionField } from "../../projection/fields.js";
import { type Facet, FacetKind, FieldType } from "../../projection/types.js";
import { variantLabelOf } from "../../projection/variant-label.js";
import {
	type LocalFilterCompare,
	LocalFilterControl,
	type LocalFilterDeclaration,
	type LocalFilterDeclarationOptions,
	type LocalFilterOption,
	type LocalFilterOrder,
	type LocalFilterTexts,
	LocalFilterType,
	type LocalFilterTypeDefinition,
	type LocalFilterVariant,
} from "./define.js";

/** The value of "any of": the keys of the chosen options. */
export interface AnyOfFilterValue {
	readonly type: LocalFilterType.AnyOf;
	/** The keys of the chosen options, the same as `LocalFilterOption.key`. */
	readonly keys: readonly string[];
}

/**
 * The key of the option for the records with no value. Real keys, the identifiers of links and the
 * values of enumerations, never look like it.
 */
export const ANY_OF_EMPTY_KEY = "__empty__";

/** The controls that draw "any of", from the definition of the type below. */
type AnyOfControl = (typeof anyOfFilterType)["controls"][number];

/** How many records have no value: those with no option at all in the membership. */
function emptyCountOf(facet: Facet): number {
	const { offsets } = facet.members;
	let empty = 0;
	for (let index = 0; index < offsets.length - 1; index++) {
		if (offsets[index] === offsets[index + 1]) empty += 1;
	}
	return empty;
}

/** What can be made exact for "any of". `TValue` is the linked object, for a comparison by its fields. */
export interface AnyOfFilterOptions<TValue = unknown>
	extends LocalFilterDeclarationOptions<AnyOfControl> {
	/**
	 * The order of the options.
	 *
	 * - `"label"`, the default, and `"count"`, by the number of records, are where the filter starts: a
	 *   person changes between the two, by a button that a filter with more than ten options has;
	 * - a comparison is the project's own order, and there is no button.
	 *
	 * An enumeration has an order of its own, `order: "declared"`, which is kept while nothing is said
	 * here.
	 */
	order?: LocalFilterOrder | LocalFilterCompare<TValue>;
}

/** The explicit declaration: `filter: anyOfFilter({ control: … })`. */
export function anyOfFilter<TValue = unknown>(
	options: AnyOfFilterOptions<TValue> = {},
): LocalFilterDeclaration<LocalFilterType.AnyOf> {
	return {
		type: LocalFilterType.AnyOf,
		control: options.control ?? null,
		...(options.order ? { order: options.order as LocalFilterOrder | LocalFilterCompare } : {}),
	};
}

/** The options stand as the enumeration declares its values: neither the filter nor the field asks for another order. */
function isDeclaredOrder(field: ProjectionField): field is EnumField {
	return field.type === FieldType.Enum && field.order === "declared" && !field.filter?.order;
}

/**
 * "Any of": a person chooses several options, and a record passes when at least one matches.
 *
 * **There is one filter for a link and for a list of links:** the customer of an order is an
 * object, its workers are a list, and a person chooses them in the same way. What lies in the
 * attribute matters only to the engine, when it writes down the options of a record. The type
 * itself doesn't look at the attribute.
 *
 * **"Not specified" is an option of its own:** the records with no value, without a link, with an
 * empty list, without a value of an enumeration, are chosen by it as by any other. It stands last,
 * and is there only when such records occur: the options of a filter are the values that occur.
 */
export const anyOfFilterType = {
	type: LocalFilterType.AnyOf,
	fieldTypes: [FieldType.Reference, FieldType.ReferenceList, FieldType.Enum],
	facet: FacetKind.Options,
	defaultControl: LocalFilterControl.CheckboxGroup,
	controls: [LocalFilterControl.CheckboxGroup, LocalFilterControl.Select],

	isActive: (value: AnyOfFilterValue): boolean => value.keys.length > 0,

	/**
	 * The number of an option is its place in the list of the engine. One walk over the options, and
	 * not over the records.
	 */
	slotsOf: (value: AnyOfFilterValue, facet: Facet): number[] => {
		if (facet.kind !== FacetKind.Options) return [];

		const chosen = new Set(value.keys);
		const slots: number[] = [];
		for (let slot = 0; slot < facet.options.length; slot++) {
			if (chosen.has(facet.options[slot]!.key)) slots.push(slot);
		}
		// The records with no value are under the number after the last option, `FacetMembers`.
		if (chosen.has(ANY_OF_EMPTY_KEY)) slots.push(facet.members.slotCount);
		return slots;
	},

	/**
	 * By the alphabet of the labels: the order they were met in the data says nothing to a person. An
	 * enumeration stands in the order of its own options where the declaration says so, `order:
	 * "declared"`, and a comparison of the filter comes before both. The order by the number isn't made
	 * here: the numbers change at every narrowing, and the open filter alone needs it,
	 * `orderedOptionsOf`.
	 */
	optionsOf: (
		field: ProjectionField,
		facet: Facet,
		texts: LocalFilterTexts,
	): LocalFilterOption[] => {
		if (facet.kind !== FacetKind.Options) return [];

		const options: LocalFilterOption[] = facet.options.map((option, slot) => {
			const description =
				field.type === FieldType.Enum
					? enumTextOf(texts.values, option.key)?.description
					: undefined;
			return {
				key: option.key,
				// There is one rule of a label for the filter and the grouping, `variantLabelOf`.
				label: variantLabelOf(field, option.key, option.value, texts.values),
				...(description ? { description } : {}),
				count: option.count,
				slot,
			};
		});

		const own = field.filter?.order;
		if (typeof own === "function") {
			const variantOf = ({ key, label, slot }: LocalFilterOption): LocalFilterVariant => ({
				key,
				label,
				value: facet.options[slot]!.value,
			});
			options.sort((a, b) => own(variantOf(a), variantOf(b)));
		} else if (isDeclaredOrder(field)) {
			options.sort((a, b) => enumRankOf(field, a.key) - enumRankOf(field, b.key));
		} else {
			const collator = collatorOf(texts.language);
			options.sort((a, b) => collator.compare(a.label, b.label));
		}

		// "Not specified" is last, as the group of the records with no value is.
		const empty = emptyCountOf(facet);
		if (empty > 0) {
			options.push({
				key: ANY_OF_EMPTY_KEY,
				label: texts.empty,
				count: empty,
				slot: facet.members.slotCount,
			});
		}
		return options;
	},

	startOrderOf: (field: ProjectionField): LocalFilterOrder | null => {
		const order = field.filter?.order;
		if (typeof order === "function" || isDeclaredOrder(field)) return null;
		return order ?? "label";
	},

	/** A chosen key that the data no longer has is called by the key itself. */
	chosenLabels: (value: AnyOfFilterValue, options: readonly LocalFilterOption[]): string[] => {
		const chosen = new Set(value.keys);
		const labels = options.filter((option) => chosen.has(option.key)).map((option) => option.label);
		const known = new Set(options.map((option) => option.key));

		return [...labels, ...value.keys.filter((key) => !known.has(key))];
	},
} as const satisfies LocalFilterTypeDefinition<AnyOfFilterValue>;
