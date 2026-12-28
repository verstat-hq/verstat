import type { AnyProjectionFields, EnumTexts } from "../projection/fields.js";
import type { Facets } from "../projection/types.js";
import type { LocalFilterCounts } from "./rules.js";
import type {
	LocalFilterControl,
	LocalFilterOption,
	LocalFilterOrder,
	LocalFilterTexts,
	LocalFilterType,
} from "./types/define.js";
import {
	controlOf,
	filterTypeOf,
	type LocalFilterValue,
	type LocalFilterValues,
} from "./types/registry.js";

/*
 * What is needed to draw the local filters is two different things, and a third one beside them:
 *
 * - **the list of the filters** is static: which fields are filtered, what they are called, of what
 *   type the filter is and what it is shown by. It doesn't depend on the data;
 * - **the options** change: what occurs in the data, and how often. Which there are and their order
 *   change with every reading, and the numbers also with every choice in another filter and every
 *   word of the search;
 * - **the state**, what is chosen, is kept by `useLocalFilters`.
 *
 * So the list and the options are built by different functions, and go into the components by
 * different props: a new reading doesn't build the list anew.
 */

/* ================================
 * The list of the filters
 * ================================ */

/**
 * One local filter, as far as it doesn't depend on the data.
 *
 * The field, the type of the filter and the control come from the description of the fields, and
 * the label is a ready text from the component. There are no options here: they come apart.
 */
export interface LocalFilterItem {
	/**
	 * The name of the field: the key of the value in `useLocalFilters`, and the key of the options.
	 */
	field: string;
	/** What the filter is called, as a translated text that is ready. */
	label: string;
	/** The type of the filter: what a person chooses. */
	type: LocalFilterType;
	/** The control: the one the declaration names, or the default one of the type. */
	control: LocalFilterControl;
	/** The settings of the control from the declaration: for a range, its scale and quick buttons. */
	settings?: Readonly<Record<string, unknown>>;
	/**
	 * The order the options start in, when a person may change it. Without it the options have one order,
	 * that of the project or of the declaration.
	 */
	order?: LocalFilterOrder;
}

/**
 * The list of the local filters, in the order the fields are declared.
 *
 * The fields that declare a filter are taken. The function takes no data on purpose: the list can't
 * depend on it.
 *
 * A filter without a label is refused, and not called by the name of its field: a text that is
 * missing has to be seen at once, and not live on to the screen.
 */
export function localFilterItemsOf(
	fields: AnyProjectionFields,
	labels: Readonly<Record<string, string>>,
): LocalFilterItem[] {
	const items: LocalFilterItem[] = [];

	for (const [name, field] of Object.entries(fields)) {
		if (!field?.filter) continue;

		const label = labels[name];
		if (!label) {
			throw new Error(
				`@verstat/dataset: the filter by the field "${name}" has no label. Add it to the labels of the fields (fieldLabels).`,
			);
		}

		const order = filterTypeOf(field.filter.type).startOrderOf?.(field);
		items.push({
			field: name,
			label,
			type: field.filter.type,
			control: controlOf(field.filter),
			...(field.filter.settings ? { settings: field.filter.settings } : {}),
			...(order ? { order } : {}),
		});
	}

	return items;
}

/**
 * The values of the local filters to start with, from the declarations of the fields, `initial`, by
 * the names of the fields. Only static filters declare them.
 */
export function initialLocalFilterValuesOf(fields: AnyProjectionFields): LocalFilterValues {
	const values: Record<string, LocalFilterValue> = {};

	for (const [name, field] of Object.entries(fields)) {
		const initial = field?.filter?.initial;
		// The factory of the declaration of its type made it: it is the value of the filter.
		if (initial) values[name] = initial as LocalFilterValue;
	}

	return values;
}

/* ================================
 * The options
 * ================================ */

/**
 * The options of the local filters, by the names of the fields.
 *
 * The order they are shown in is decided by the type of the filter. A field without options isn't
 * in the object, and a component reads it as an empty list.
 */
export type LocalFilterOptions = Readonly<Record<string, readonly LocalFilterOption[]>>;

const NO_OPTIONS: readonly LocalFilterOption[] = [];

/** The options of one filter. With none, an empty list, always by one reference. */
export function filterOptionsFor(
	options: LocalFilterOptions,
	field: string,
): readonly LocalFilterOption[] {
	return options[field] ?? NO_OPTIONS;
}

/**
 * The options of the local filters out of what the projection gathered, `facets`.
 *
 * How to get options from it is known by the type of the filter: for "any of" they are the values
 * that occur, with their labels, and for yes or no the two answers.
 *
 * **They are built once for a reading:** here are the options, their labels and their order, and to
 * sort a long list costs as much as counting all the numbers anew. The numbers are put in by
 * [`withLocalCounts`](#withLocalCounts) when the records are narrowed: only they change by a choice
 * in another filter.
 */
export function localFilterOptionsOf(
	fields: AnyProjectionFields,
	facets: Facets,
	texts: LocalFilterTexts,
	/**
	 * The labels of the values of the enumerations, by the name of the field: each filter has its
	 * own.
	 */
	enums?: EnumTexts,
	/**
	 * A field's own label instead of "Not specified", by the name of the field: "Without a group".
	 * Without one it is the common label of `texts`.
	 */
	empties?: Readonly<Record<string, string>>,
): LocalFilterOptions {
	const options: Record<string, readonly LocalFilterOption[]> = {};

	for (const [name, field] of Object.entries(fields)) {
		if (!field?.filter) continue;

		const facet = facets[name];
		const empty = empties?.[name];
		const fieldTexts =
			enums?.[name] || empty
				? {
						...texts,
						...(enums?.[name] ? { values: enums[name] } : {}),
						...(empty ? { empty } : {}),
					}
				: texts;
		if (facet) options[name] = filterTypeOf(field.filter.type).optionsOf(field, facet, fieldTexts);
	}

	return options;
}

/**
 * The same options with the numbers as the records are narrowed now.
 *
 * Only the numbers change. **Which options there are, and their order, stay:** an option that no
 * record is left with by the present choice stands in its place with a zero, instead of vanishing
 * from under the hand.
 *
 * With nothing narrowed, without `counts`, the options themselves come back by the same reference.
 * An option whose number didn't change stays the same object, and a list with no changes the same
 * list.
 */
export function withLocalCounts(
	options: LocalFilterOptions,
	counts: LocalFilterCounts | null,
): LocalFilterOptions {
	if (!counts) return options;

	const counted: Record<string, readonly LocalFilterOption[]> = {};

	for (const [name, list] of Object.entries(options)) {
		const fieldCounts = counts[name];
		if (!fieldCounts) {
			counted[name] = list;
			continue;
		}

		let changed = false;
		const next = list.map((option) => {
			const count = fieldCounts[option.slot] ?? 0;
			if (count === option.count) return option;

			changed = true;
			return { ...option, count };
		});

		counted[name] = changed ? next : list;
	}

	return counted;
}
