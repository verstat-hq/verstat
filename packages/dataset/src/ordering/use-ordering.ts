import { useCallback, useMemo, useState } from "react";
import { collatorOf } from "../projection/collator.js";
import type { AnyProjectionFields } from "../projection/fields.js";
import type { Facets } from "../projection/types.js";
import { elementIndexOf, recordTotalsOf } from "./elements.js";
import { type GroupTexts, groupRows, variantNamesBy } from "./group.js";
import { firstDirectionOf, nextSorts, shownPositions, sortPositions } from "./sort.js";
import type { GroupLevel, GroupRange, SortKey } from "./types.js";

/**
 * What is sorted and grouped, all about one base: the places in the flags and in the index are the
 * places of its records.
 */
export interface OrderingSource<TItem> {
	/** The base: everything that was read. */
	items: readonly TItem[];
	/**
	 * The flags "passed the filters and the search" by the places of the base; `null`, everything
	 * passed, `LocalFilters.passed`.
	 */
	passed: Uint8Array | null;
	/** The index of the groups of the projection, `useProjection().groupIndex`. */
	groupIndex: Facets;
}

export interface Ordering<TItem> {
	/**
	 * The keys of the sorting by their priority. Empty, the records are in the order they came in.
	 */
	sorts: readonly SortKey[];
	setSorts: (sorts: readonly SortKey[]) => void;
	/**
	 * A press on the header of a column: the next sorting of the round "the direction the field
	 * starts with, the opposite one, none". `additive`, it was pressed with Shift.
	 */
	requestSort: (field: string, additive: boolean) => void;

	/** The levels of the grouping: the first is the top. Empty, there is no grouping. */
	levels: readonly GroupLevel[];
	/**
	 * Changes the levels. The groups of a level that was turned on are collapsed; on the other levels
	 * what was collapsed and expanded stays.
	 */
	setLevels: (levels: readonly GroupLevel[]) => void;
	/** The keys of the collapsed groups, among the present groups. */
	collapsed: ReadonlySet<string>;
	toggleGroup: (key: string) => void;
	/**
	 * Expands the named groups, to show a line inside of them. Those expanded stay so: another call
	 * changes nothing, unlike `toggleGroup`.
	 */
	expandGroups: (keys: readonly string[]) => void;
	/** "Collapse all": collapses the groups of every level. */
	collapseAll: () => void;
	/** "Expand all": expands the groups of every level. */
	expandAll: () => void;
	/**
	 * Whether at least one visible group is expanded: it says what the button is called, to collapse
	 * or to expand all.
	 */
	isAnyExpanded: boolean;

	/**
	 * The lines in the order they are shown: sorted, by groups; a record of several groups is in
	 * each.
	 */
	rows: readonly TItem[];
	/** The groups as ranges of `rows`. Without a grouping, empty. */
	groups: readonly GroupRange[];
	/**
	 * The totals of the bottom line "Total", by the name of the field: by the values of the visible
	 * records, each once, so the grouping doesn't change them. `null`, no field has a total.
	 */
	totals: Readonly<Record<string, number | null>> | null;
}

const NO_SORTS: readonly SortKey[] = [];
const NO_LEVELS: readonly GroupLevel[] = [];
const NO_FIELDS: ReadonlySet<string> = new Set();
const NO_TOGGLES: ReadonlyMap<string, string> = new Map();

/**
 * Whether at least one group is seen expanded. A group under a collapsed one isn't seen, and
 * doesn't count: otherwise the button would offer to collapse what nobody sees.
 */
function anyVisibleExpanded(
	groups: readonly GroupRange[],
	collapsed: ReadonlySet<string>,
): boolean {
	let hiddenBelow = Number.POSITIVE_INFINITY;
	for (const group of groups) {
		// A parent comes before what is nested in it: everything deeper than a collapsed one is under
		// it.
		if (group.depth > hiddenBelow) continue;
		if (!collapsed.has(group.key)) return true;
		hiddenBelow = group.depth;
	}
	return false;
}

/**
 * The keys to start with, only of fields that are sorted by: anything else is refused, as it is at
 * a press on a header.
 */
function sortableKeys(keys: readonly SortKey[], fields: AnyProjectionFields): readonly SortKey[] {
	for (const key of keys) {
		if (!fields[key.field]?.sort) {
			throw new Error(
				`@verstat/dataset: the field "${key.field}" isn't declared to be sorted by (sort: true).`,
			);
		}
	}
	return keys;
}

/**
 * The sorting and the grouping of what passed the local filters.
 *
 * It gives exactly what the table and the list of the kit take, the lines in the order they are
 * shown and the groups as ranges of them, and the state with its handlers, for the panel "Settings"
 * and for the headers of the columns.
 *
 * **It works by the places of the records, and not by the records.** The place of a record in the
 * base is the common language of three layers: the filters mark those that passed by flags at the
 * places, the sorting gives the places in its order, and the index of the groups keeps the numbers
 * of the options by the places. So neither what is visible nor the groups compare or read records,
 * only numbers.
 *
 * **The base is sorted, once,** when the keys of the sorting or the data change, and not at every
 * press of a key in the search. The filters and the search choose what is visible out of what is
 * sorted already, and the order holds by itself. The search changes with every letter and the
 * sorting with a click: to sort what is filtered at every letter would give the same order again
 * and again.
 *
 * **The state lives while the component is open:** it is kept by whoever calls the hook, the
 * component that shows the data. It isn't written into the address, and isn't remembered.
 *
 * **The sorting to start with is `initialSorts`:** the keys the component begins with, such as
 * "newest first". They are read once, when it is mounted; then the person changes them, and leaving
 * the screen brings back the first ones. A field without `sort` is refused, as at a press on a
 * header.
 *
 * **Each part is counted anew by what goes into it:** the sorting by the base and the keys, what is
 * visible by its order and the flags of the filters, the labels of the options by the index and the
 * language, the layout by what is visible and the levels. To collapse a group counts nothing anew:
 * whoever draws the lines doesn't draw those of a collapsed group.
 */
export function useOrdering<TItem extends object>(
	source: OrderingSource<TItem>,
	fields: AnyProjectionFields,
	language: string,
	texts: GroupTexts,
	initialSorts: readonly SortKey[] = NO_SORTS,
): Ordering<TItem> {
	const { items, passed, groupIndex } = source;
	const total = items.length;
	const [sorts, setSortsState] = useState<readonly SortKey[]>(() =>
		sortableKeys(initialSorts, fields),
	);
	const [levels, setLevelsState] = useState<readonly GroupLevel[]>(NO_LEVELS);
	// What is collapsed is kept not as a set of the collapsed keys, but as the default of a level and
	// the exceptions to it. The levels whose groups are expanded by default are the fields in
	// `openLevels`: a level that was turned on is collapsed, and "Expand all" expands all. The groups
	// that the person switched against the default of their level are in `toggled`, with the field of
	// the level. So new groups after a reading go by the default of their level, and what was
	// switched stays switched.
	const [openLevels, setOpenLevels] = useState<ReadonlySet<string>>(NO_FIELDS);
	const [toggled, setToggled] = useState<ReadonlyMap<string, string>>(NO_TOGGLES);

	// Texts are compared by the alphabet of the language of the interface, and numbers inside of them
	// by their size.
	const collator = collatorOf(language);

	const { yes, no, enums } = texts;
	const order = useMemo(
		() => sortPositions(items, fields, sorts, collator, enums),
		[items, fields, sorts, collator, enums],
	);
	const shown = useMemo(() => shownPositions(total, order, passed), [total, order, passed]);
	const names = useMemo(
		() => variantNamesBy(fields, groupIndex, { yes, no, enums }, collator),
		[fields, groupIndex, yes, no, enums, collator],
	);
	// The elements of the lists and the values of the totals, once for a base, and not for a press.
	const elements = useMemo(
		() => elementIndexOf(items, fields, groupIndex),
		[items, fields, groupIndex],
	);
	const { rows, groups } = useMemo(
		() => groupRows(items, shown, { fields, groupIndex, levels, sorts, names, collator, elements }),
		[items, shown, fields, groupIndex, levels, sorts, names, collator, elements],
	);
	const totals = useMemo(
		() => (elements.totals.length === 0 ? null : recordTotalsOf(elements, shown ?? rangeOf(total))),
		[elements, shown, total],
	);

	const setSorts = useCallback((next: readonly SortKey[]) => setSortsState(next), []);

	const requestSort = useCallback(
		(field: string, additive: boolean) => {
			const declared = fields[field];
			if (!declared?.sort) {
				throw new Error(
					`@verstat/dataset: the field "${field}" isn't declared to be sorted by (sort: true).`,
				);
			}
			setSortsState((current) => nextSorts(current, field, firstDirectionOf(declared), additive));
		},
		[fields],
	);

	const collapsed = useMemo(() => {
		const keys = new Set<string>();
		for (const group of groups) {
			// Collapsed, if the level is collapsed by default and the group wasn't touched, or the level
			// is expanded and the group was collapsed.
			if (openLevels.has(group.header.field) === toggled.has(group.key)) keys.add(group.key);
		}
		return keys;
	}, [groups, openLevels, toggled]);
	const isAnyExpanded = useMemo(() => anyVisibleExpanded(groups, collapsed), [groups, collapsed]);

	// A level that was turned on is collapsed: its field leaves those expanded by default, and its
	// groups that were switched once are forgotten, so a level turned on again is collapsed too. The
	// other levels aren't touched.
	const setLevels = useCallback(
		(next: readonly GroupLevel[]) => {
			const added = new Set(
				next
					.filter((level) => !levels.some((current) => current.field === level.field))
					.map((level) => level.field),
			);
			setLevelsState(next);
			if (added.size === 0) return;

			setOpenLevels((current) => new Set([...current].filter((field) => !added.has(field))));
			setToggled((current) => new Map([...current].filter(([, field]) => !added.has(field))));
		},
		[levels],
	);

	const toggleGroup = useCallback(
		(key: string) => {
			const group = groups.find((candidate) => candidate.key === key);
			if (!group) return;
			setToggled((current) => {
				const next = new Map(current);
				if (next.has(key)) next.delete(key);
				else next.set(key, group.header.field);
				return next;
			});
		},
		[groups],
	);

	// Expanded means that the default of the level and the switch differ: on a level collapsed by
	// default the group is switched, and on an expanded one it isn't.
	const expandGroups = useCallback(
		(keys: readonly string[]) => {
			setToggled((current) => {
				const next = new Map(current);
				for (const key of keys) {
					const group = groups.find((candidate) => candidate.key === key);
					if (!group) continue;
					const { field } = group.header;
					if (openLevels.has(field)) next.delete(key);
					else next.set(key, field);
				}
				return next;
			});
		},
		[groups, openLevels],
	);

	const collapseAll = useCallback(() => {
		setOpenLevels(NO_FIELDS);
		setToggled(NO_TOGGLES);
	}, []);

	const expandAll = useCallback(() => {
		setOpenLevels(new Set(levels.map((level) => level.field)));
		setToggled(NO_TOGGLES);
	}, [levels]);

	return {
		sorts,
		setSorts,
		requestSort,
		levels,
		setLevels,
		collapsed,
		toggleGroup,
		expandGroups,
		collapseAll,
		expandAll,
		isAnyExpanded,
		rows,
		groups,
		totals,
	};
}

/** Every place of the base in its order, when nothing is filtered out. */
function rangeOf(total: number): Uint32Array {
	const positions = new Uint32Array(total);
	for (let position = 0; position < total; position++) positions[position] = position;
	return positions;
}
