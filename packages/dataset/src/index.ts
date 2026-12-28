// The data that is shown: records joined with their lookups, narrowed on the server and in the
// browser, sorted and grouped. The common parts of any way to show data, such as a collection, a
// board, a map or a chart of time; the package doesn't know who puts them together.
//
// It knows no entity either: the application gives the previews and the address of the page to
// `DatasetProvider`.

export * from "./address/index.js";
export { DatasetProvider, type DatasetProviderProps } from "./DatasetProvider.js";
export * from "./entity-preview/index.js";
export * from "./global-filters/index.js";
export * from "./local-filters/index.js";
export { DATASET_NAMESPACE, datasetLocales } from "./locales/index.js";
export * from "./ordering/index.js";
export * from "./projection/index.js";
export * from "./screen-state/index.js";
export { useStableValue } from "./use-stable-value.js";
