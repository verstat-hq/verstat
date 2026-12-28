// Local filters and the search: they narrow what was already read, without a request. The mechanism
// without markup over the base of a projection, the types of filters, `types/`, and the frame of
// the filters: a line with the button "Filter" and chips on a wide screen, a sheet on a phone. The
// frame draws everything around a choice; the choice itself is a ready component of the kit in the
// place of the contents of one filter. The state is kept by the component that shows the data, and
// the mechanism is common to all of them.

export {
	filterOptionsFor,
	type LocalFilterItem,
	type LocalFilterOptions,
	localFilterItemsOf,
	localFilterOptionsOf,
	withLocalCounts,
} from "./items.js";
export { LocalFilterBar, type LocalFilterBarProps } from "./LocalFilterBar.js";
export { LocalFilterChips, type LocalFilterChipsProps } from "./LocalFilterChips.js";
export { LocalFilterCount, type LocalFilterCountProps } from "./LocalFilterCount.js";
export { LocalFilterField, type LocalFilterFieldProps } from "./LocalFilterField.js";
export { LocalFilterSheet, type LocalFilterSheetProps } from "./LocalFilterSheet.js";
export type { LocalFilterCounts } from "./rules.js";
export {
	type AnyOfFilterOptions,
	type AnyOfFilterValue,
	anyOfFilter,
	type BooleanFilterValue,
	booleanFilter,
	type LocalFilterCompare,
	LocalFilterControl,
	type LocalFilterDeclaration,
	type LocalFilterOption,
	type LocalFilterOrder,
	type LocalFilterTexts,
	LocalFilterType,
	type LocalFilterValue,
	type LocalFilterValues,
	type LocalFilterVariant,
	type RangeFilterSettings,
	type RangeFilterValue,
	rangeFilter,
} from "./types/index.js";
export { type LocalFilters, useLocalFilters } from "./use-local-filters.js";
