import { useCallback, useMemo, useState } from "react";
import { type AnyProjectionFields, isSearchable } from "../projection/fields.js";
import type { Facets } from "../projection/types.js";
import { initialLocalFilterValuesOf } from "./items.js";
import { isActiveValue, type LocalFilterCounts, narrowLocally, searchWords } from "./rules.js";
import type { LocalFilterOrder } from "./types/define.js";
import type { LocalFilterValue, LocalFilterValues } from "./types/registry.js";

export interface LocalFilters<TItem> {
	/** The base: everything the projection gave. */
	items: readonly TItem[];
	/** What passed the search and the filters. With no conditions, the same reference as `items`. */
	visible: readonly TItem[];
	/**
	 * The same as flags by the places in `items`: `1` passed. `null`, nothing is narrowed. It goes
	 * into the sorting and the grouping, which keep places in the base, and not records.
	 */
	passed: Uint8Array | null;
	/**
	 * The numbers beside the options as the records are narrowed now, by the names of the fields; the
	 * place in the list is the number of an option. `null`, nothing is narrowed, and the numbers are
	 * those the projection counted.
	 */
	counts: LocalFilterCounts | null;

	/** The text of the search as the person typed it. */
	search: string;
	setSearch: (text: string) => void;
	/** Whether there is anything to search: at least one field declares it. */
	canSearch: boolean;

	/** The values of the filters by their fields. Those that are off aren't here. */
	values: LocalFilterValues;
	/** Sets the value of a field. `null` and a value with nothing chosen take the filter off. */
	setValue: (field: string, value: LocalFilterValue | null) => void;
	/**
	 * The orders of the options that the person has chosen, by the fields. A field that isn't here
	 * stands in the order it starts with, `LocalFilterItem.order`. "Reset" doesn't touch them: they
	 * narrow nothing.
	 */
	orders: Readonly<Record<string, LocalFilterOrder>>;
	setOrder: (field: string, order: LocalFilterOrder) => void;
	/** How many fields are filtered, the search not counted. */
	activeCount: number;

	/** Whether anything is narrowed: a search narrows too. */
	isFiltered: boolean;
	/** Takes off the search and every filter. */
	reset: () => void;
}

const NO_VALUES: LocalFilterValues = {};
const NO_ORDERS: LocalFilters<unknown>["orders"] = {};

/**
 * Local filters and the search over the base of a projection.
 *
 * The base is what the projection gave: the records, and the options of the filters, `facets`, with
 * the membership of the records. They come together and only together: the membership is right for
 * the list of records it was built with.
 *
 * **The state is kept by whoever calls it, the component that shows the data.** The mechanism is
 * common to a collection, a board and a map, and a choice lives while the person is on the screen:
 * leaving it unmounts the component and drops the choice. It isn't written into the address, and a
 * link brings back only the global filters.
 *
 * **The base isn't touched.** Another choice in the global filters brings a new base, and the
 * choice here stays: the options that the new base doesn't have just find nothing.
 *
 * **The values to start with** are those of the static filters that declare `initial`. They are set
 * once, when the component appears, and "Reset" takes them off too: it means "narrow nothing", and
 * not "as it was".
 *
 * **What is visible and the numbers beside the options are counted in one walk,** at every change
 * of what goes in: the base, the description, the values, the words of the search. One more space
 * in the search changes no words, and counts nothing anew.
 */
export function useLocalFilters<TItem extends object>(
	items: readonly TItem[],
	fields: AnyProjectionFields,
	facets: Facets,
): LocalFilters<TItem> {
	const [search, setSearch] = useState("");
	// The values to start with of the static filters, once, when the component appears.
	const [values, setValues] = useState<LocalFilterValues>(() => {
		const initial = initialLocalFilterValuesOf(fields);
		return Object.keys(initial).length > 0 ? initial : NO_VALUES;
	});

	const [orders, setOrders] = useState(NO_ORDERS);

	// The words, and not the text: "anna " and "anna" are one search.
	const needle = searchWords(search).join(" ");

	const { visible, passed, counts } = useMemo(
		() => narrowLocally(items, fields, facets, { search: needle, values }),
		[items, fields, facets, needle, values],
	);
	const canSearch = useMemo(() => isSearchable(fields), [fields]);

	const setValue = useCallback((field: string, value: LocalFilterValue | null) => {
		setValues((current) => {
			if (value && isActiveValue(value)) return { ...current, [field]: value };
			if (!(field in current)) return current;

			const { [field]: _removed, ...rest } = current;
			return rest;
		});
	}, []);

	const setOrder = useCallback((field: string, order: LocalFilterOrder) => {
		setOrders((current) => ({ ...current, [field]: order }));
	}, []);

	const reset = useCallback(() => {
		setSearch("");
		setValues(NO_VALUES);
	}, []);

	const activeCount = Object.keys(values).length;

	return {
		items,
		visible,
		passed,
		counts,
		search,
		setSearch,
		canSearch,
		values,
		setValue,
		orders,
		setOrder,
		activeCount,
		isFiltered: needle !== "" || activeCount > 0,
		reset,
	};
}
