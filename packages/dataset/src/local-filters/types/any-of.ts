import { collatorOf } from "../../projection/collator.js";
import { enumRankOf } from "../../projection/enum-rank.js";
import type { ProjectionField } from "../../projection/fields.js";
import { type Facet, FacetKind, FieldType } from "../../projection/types.js";
import { variantLabelOf } from "../../projection/variant-label.js";
import {
	LocalFilterControl,
	type LocalFilterDeclaration,
	type LocalFilterDeclarationOptions,
	type LocalFilterOption,
	type LocalFilterTexts,
	LocalFilterType,
	type LocalFilterTypeDefinition,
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

/** The explicit declaration: `filter: anyOfFilter({ control: … })`. */
export function anyOfFilter(
	options: LocalFilterDeclarationOptions<AnyOfControl> = {},
): LocalFilterDeclaration<LocalFilterType.AnyOf> {
	return { type: LocalFilterType.AnyOf, control: options.control ?? null };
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
	 * "declared"`; its values may have a description too.
	 */
	optionsOf: (
		field: ProjectionField,
		facet: Facet,
		texts: LocalFilterTexts,
	): LocalFilterOption[] => {
		if (facet.kind !== FacetKind.Options) return [];

		const options: LocalFilterOption[] = facet.options.map((option, slot) => {
			const description =
				field.type === FieldType.Enum ? texts.values?.[option.key]?.description : undefined;
			return {
				key: option.key,
				// There is one rule of a label for the filter and the grouping, `variantLabelOf`.
				label: variantLabelOf(field, option.key, option.value, texts.values),
				...(description ? { description } : {}),
				count: option.count,
				slot,
			};
		});

		if (field.type === FieldType.Enum && field.order === "declared") {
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

	/** A chosen key that the data no longer has is called by the key itself. */
	chosenLabels: (value: AnyOfFilterValue, options: readonly LocalFilterOption[]): string[] => {
		const chosen = new Set(value.keys);
		const labels = options.filter((option) => chosen.has(option.key)).map((option) => option.label);
		const known = new Set(options.map((option) => option.key));

		return [...labels, ...value.keys.filter((key) => !known.has(key))];
	},
} as const satisfies LocalFilterTypeDefinition<AnyOfFilterValue>;
