// A collection: a component that shows the records of an entity as a table on a wide screen and as
// a list on a phone. The manager puts it together from the parts of `@verstat/dataset`, the
// projection, the global filters, the reading and the overlays; the shell draws it and keeps the
// local choice.

export { CollectionShell, type CollectionShellProps } from "./CollectionShell.js";
export type { CardField } from "./card-fields.js";
export type { AnyCellDisplays, CellDisplay, CellDisplays } from "./cell-display.js";
export { isCollectionRead } from "./collection-reads.js";
export type { CollectionCard, CollectionPrimaryAction } from "./frame-types.js";
export { COLLECTION_NAMESPACE, collectionLocales } from "./locales/index.js";
export type { CollectionEmpty } from "./RecordsEmpty.js";
export type { CollectionGlobalFilters, LoadFilterData } from "./use-collection-global-filters.js";
export {
	type CollectionManager,
	type UseCollectionManagerOptions,
	useCollectionManager,
} from "./use-collection-manager.js";
export type { CollectionShown } from "./use-shown-records.js";
