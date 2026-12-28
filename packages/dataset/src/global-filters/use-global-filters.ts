import { useCallback, useMemo } from "react";
import { useAddress, writeAddress, writtenSearch } from "../address/address.js";
import { useStableValue } from "../use-stable-value.js";
import type { FilterInput, FilterValues, GlobalFilters } from "./define.js";
import {
	decodeFilter,
	definedOnly,
	encodeFilter,
	filterDiff,
	filterRulesOf,
	resolveFilter,
	stableKey,
} from "./rules.js";

export interface UseGlobalFiltersOptions<F extends GlobalFilters> {
	/**
	 * The area of the component in the address: the choice of the person is written into `<area>.q`.
	 *
	 * The component names it, and not the model: a collection of tasks and a board of tasks on one
	 * screen would otherwise share one key.
	 */
	scope: string;
	/**
	 * What the props of the component fix: it always goes into the reading, and the person can't
	 * change it. A field with the value `undefined` fixes nothing: that is how an optional prop that
	 * wasn't given goes through.
	 *
	 * The type of the filters is derived only from the declaration: if it came from here too, an
	 * unknown key would widen it to any declaration, and the check of the input would be gone with no
	 * word about it.
	 */
	fixed?: NoInfer<FilterInput<F>>;
	/**
	 * The value to start with of the place of the call, over the one of the declaration. The person
	 * can change it; it isn't written into the address.
	 */
	initial?: NoInfer<FilterInput<F>>;
}

/** The state of the global filters: the declaration, the present value, and what changes it. */
export interface GlobalFilterState<F extends GlobalFilters> {
	/** The declaration: by it the panel draws the controls, and the reading translates the values. */
	filters: F;
	/** The present value, with a period by its meaning and not by dates. */
	filter: FilterValues<F>;
	/**
	 * The meaning of the present value in one line: when it changes, it is time to read again. The
	 * dates aren't a part of it: they are counted at the moment of the reading.
	 */
	key: string;
	/** Changes the choice of the person. What the props fix doesn't change. */
	setFilter: (patch: FilterValues<F>) => void;
	/** Brings the filters back to the value they started with. */
	resetFilter: () => void;
	/** The filters fixed by the props: their controls are shown disabled. */
	fixedKeys: ReadonlySet<string>;
}

/**
 * The state of the global filters of a component.
 *
 * - **The value** goes by the order "prop → address → `initial` → declaration".
 * - **A required filter** is never empty: a cleared one goes back to the start.
 * - **The address** holds only the difference from the start, `<area>.q`, as one object, JSON →
 *   UTF-8 → base64url. A broken text in the address gives the value to start with, and not a
 *   failure.
 *
 * The reading isn't here: `useLoader` leads it. They are apart because several readings may have
 * one state of the filters: the widgets of a dashboard, a map and a list on one screen.
 */
export function useGlobalFilters<F extends GlobalFilters>(
	filters: F,
	options: UseGlobalFiltersOptions<F>,
): GlobalFilterState<F> {
	const queryKey = `${options.scope}.q`;
	const rules = useMemo(() => filterRulesOf(filters), [filters]);
	const address = useAddress();

	const fixed = useStableValue(definedOnly(options.fixed));
	const initial = useStableValue(definedOnly(options.initial));
	const addressText = address.search.get(queryKey);
	const fromAddress = useMemo(() => decodeFilter(addressText, rules) ?? {}, [addressText, rules]);

	const start = useMemo(
		() => resolveFilter({ initial, address: {}, fixed }, rules),
		[initial, fixed, rules],
	);
	const filter = useMemo(
		() => resolveFilter({ initial, address: fromAddress, fixed }, rules),
		[initial, fromAddress, fixed, rules],
	);
	const fixedKeys = useMemo(() => new Set(Object.keys(fixed)), [fixed]);

	const setFilter = useCallback(
		(patch: FilterValues<F>) => {
			if (!rules.schema) return;
			// Another change of the same handler may be written already, and this one goes over it.
			const text = writtenSearch(address).get(queryKey);
			const next =
				text === addressText
					? { ...filter }
					: resolveFilter({ initial, address: decodeFilter(text, rules) ?? {}, fixed }, rules);
			for (const [key, value] of Object.entries(patch)) {
				if (!fixedKeys.has(key)) next[key] = value ?? null;
			}
			const diff = filterDiff(next, start, rules);
			writeAddress(
				address,
				{ [queryKey]: Object.keys(diff).length > 0 ? encodeFilter(diff) : null },
				null,
			);
		},
		[filter, fixedKeys, start, rules, address, addressText, initial, fixed, queryKey],
	);

	const resetFilter = useCallback(
		() => writeAddress(address, { [queryKey]: null }, null),
		[address, queryKey],
	);

	return {
		filters,
		filter: filter as FilterValues<F>,
		key: stableKey(filter),
		setFilter,
		resetFilter,
		fixedKeys,
	};
}
