// Global filters: what is read is narrowed on the server. The declaration, factories by the type of
// the value; the state, the order of the sources and the address; the reading, `loadData` on every
// occasion; and three components that draw, the panel, the summary and the sheet. Any component
// that reads with parameters uses them: a collection, a board, a map, a dashboard.

export {
	type ChoiceOption,
	defineGlobalFilters,
	type EntityFilterTexts,
	entityFilter,
	type FilterData,
	type FilterDataByType,
	type FilterDataOf,
	type FilterInput,
	type FilterLoadOf,
	type FilterTexts,
	type FilterTextsOf,
	type FilterValueOf,
	type FilterValues,
	type GlobalFilter,
	GlobalFilterControl,
	type GlobalFilters,
	GlobalFilterType,
	type LoadValues,
	manyOfFilter,
	type NoFilter,
	type NoFilters,
	oneOfFilter,
	type PeriodLimits,
	type PeriodRange,
	type PeriodValue,
	periodFilter,
	textFilter,
} from "./define.js";
export type { EntityFilterSelectRegistry } from "./entity-filter-selects.js";
export { GlobalFilterField, type GlobalFilterFieldProps } from "./GlobalFilterField.js";
export { GlobalFilterPanel, type GlobalFilterPanelProps } from "./GlobalFilterPanel.js";
export { GlobalFilterSheet, type GlobalFilterSheetProps } from "./GlobalFilterSheet.js";
export { GlobalFilterSummary, type GlobalFilterSummaryProps } from "./GlobalFilterSummary.js";
export { encodeFilter, stableKey } from "./rules.js";
export { useFilterSummaryText } from "./use-filter-value-text.js";
export {
	type GlobalFilterState,
	type UseGlobalFiltersOptions,
	useGlobalFilters,
} from "./use-global-filters.js";
export { type Loader, type LoadOutcome, type UseLoaderOptions, useLoader } from "./use-loader.js";
export type { GlobalFilterEditorProps, GlobalFilterItem } from "./view-types.js";
