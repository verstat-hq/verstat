---
type: module
description: What @verstat/dataset gives and how a project uses it — records joined with those they link to, narrowed on the server and in the browser, sorted, grouped and totalled, with the filters, the panel of the sorting, the previews and the address of a screen — everything in the memory of the browser, and what that means for a server that pages and sorts by itself; the boundary of the package, its entries, the parts and which document has each, and every public name. Read before you show records with filters, sorting or groups.
related: [node_modules/@verstat/dataset/docs/install.md, node_modules/@verstat/dataset/docs/projection.md, node_modules/@verstat/dataset/docs/fields.md, node_modules/@verstat/dataset/docs/global-filters.md, node_modules/@verstat/dataset/docs/local-filters.md, node_modules/@verstat/dataset/docs/ordering.md, node_modules/@verstat/dataset/docs/address.md, node_modules/@verstat/dataset/docs/previews.md, node_modules/@verstat/dataset/docs/own-view.md, node_modules/@verstat/collection/docs/collection.md, node_modules/@verstat/api-client/docs/reading-and-saving.md]
---

# @verstat/dataset

A project takes this package to show records: to put the name of the customer in place of an identifier, to find, filter, sort, group and total them, and to open one. It draws the filters and the panels, and not the records themselves.

**For a table or a list take `@verstat/collection`,** which is put together from these parts: `node_modules/@verstat/collection/docs/collection.md`. A project then writes a projection and the description of its fields here, and hardly touches the rest. The parts are taken directly for whatever a collection doesn't show, a board, a map, a chart of time: `node_modules/@verstat/dataset/docs/own-view.md`.

## Everything read is in the memory of the browser

The search, the filters, the sorting, the groups and the totals work over the whole set that was read, without a request. So the number beside an option is exact, and every action answers at once. It was measured on 20,000 records.

**A server that pages, sorts or filters by itself isn't supported,** and that is a decision, and not a gap. A page of 50 records out of 10,000 knows neither the numbers beside the options, nor the totals, nor the groups. The client of the data reads all the pages before a component gets them: `node_modules/@verstat/api-client/docs/server.md`.

How much is read is held back by the global filters, a period, a customer, a search on the server. Where a set can't be narrowed to some tens of thousands of records, this package doesn't fit.

## The boundary of the package

- **It knows no entity.** The records come by a projection over the models of the project; the previews and the selects are given to `DatasetProvider`.
- **It doesn't know who shows the records,** and it doesn't know the forms: a preview opens a form that the project mounts.
- **It doesn't read by itself.** `useLoader` calls the function of your component, and that calls the hooks of the entities.
- **The router is up to the project:** `node_modules/@verstat/dataset/docs/address.md`.
- **The types of filters are a closed list,** and a project can't add one: `node_modules/@verstat/dataset/docs/local-filters.md`.
- It formats no value and keeps nothing on a server: neither the choice of the person nor the settings of a table.

## The entries

| Entry | What is in it |
|---|---|
| `@verstat/dataset` | everything below |
| `@verstat/dataset/react-router` | `useReactRouterAddress`. Only a project that imports it needs `react-router` |
| `@verstat/dataset/testing` | an invented library, for the tests of a component of your own |
| `@verstat/dataset/styles.css` | one line in the CSS of the project |

## The parts

1. **A projection** says what an item is made of, once for an entity: `defineProjection`.
2. **The description of the fields** says what each of them can do, once for a component: `defineFields`.
3. **The global filters** say what is read, and `useLoader` reads it.
4. **The local filters** narrow what was read, **the sorting** puts it in order.
5. **The overlays** open a record and its forms.

```ts
export const orderProjection = defineProjection(orderModel, { customers: byId(customerModel) })({
	from: ["number", "status", "partsCount"],
	derived: {
		customer: { compute: (order, { customers }) => customers.get(order.customerId) ?? null },
	},
});

export const orderListFields = defineFields(orderProjection, {
	number: textField({ search: true }),
	customer: referenceField({ key: "id", label: "name", filter: true, sort: true, group: true }),
	status: enumField({ values: Object.values(OrderStatus), filter: true }),
	partsCount: numberField({ sort: true, total: "sum" }),
});
```

## Interface

| What | Names |
|---|---|
| **The application** | `node_modules/@verstat/dataset/docs/install.md` |
| Its provider | `DatasetProvider`, `DatasetProviderProps` |
| The words | `DATASET_NAMESPACE`, `datasetLocales` |
| **The projection** | `node_modules/@verstat/dataset/docs/projection.md` |
| Its declaration | `defineProjection`, `ProjectionSpec`, `AnyProjection`, `DerivedField`, `LookupValues`, `ProjectionItem`, `ProjectionValues` |
| The lookups | `byId`, `byNaturalKey`, `byUniqueKey`, `byKey`, `queryByUniqueKey`, `LookupDeclaration`, `ByIdLookup`, `ByNaturalKeyLookup`, `ByUniqueKeyLookup`, `ByKeyLookup`, `QueryByUniqueKeyLookup` |
| Building it | `useProjection`, `UseProjectionInput`, `UseProjectionResult`, `buildProjection`, `BuildInput`, `BuildResult`, `SourceInput`, `LookupInput`, `LookupInputOf`, `ProjectionComputeError` |
| What was gathered | `Facet`, `Facets`, `FacetKind`, `FacetOption`, `OptionsFacet`, `BooleanFacet`, `FacetMembers`, and `SEARCH_FIELD`, the field with the text of the search |
| **The fields** | `node_modules/@verstat/dataset/docs/fields.md` |
| The description | `defineFields`, `ProjectionFields`, `AnyProjectionFields`, `ProjectionField`, `FieldFor`, `FieldType` |
| The factories | `textField`, `numberField`, `dateField`, `booleanField`, `enumField`, `referenceField`, `referenceListField` |
| What they give | `TextField`, `NumberField`, `DateField`, `BooleanField`, `EnumField`, `ReferenceField`, `ReferenceListField` |
| The settings of a field | `HideWhenGrouped`, `TotalKind`, `ElementSource`, `EnumOrder`, `FieldLayout`, `FieldAlign`, `FieldPin` |
| The labels | `FieldLabels`, `SortableField`, `EnumValueLabels`, `EnumTexts`, `EnumValueTexts`, `EnumValueText`, `enumOptionOf` |
| **What is read** | `node_modules/@verstat/dataset/docs/global-filters.md` |
| The declaration | `defineGlobalFilters`, `periodFilter`, `textFilter`, `entityFilter`, `oneOfFilter`, `manyOfFilter`, `GlobalFilter`, `GlobalFilters`, `GlobalFilterType`, `GlobalFilterControl`, `NoFilter`, `NoFilters` |
| The values | `FilterValues`, `FilterValueOf`, `FilterInput`, `LoadValues`, `FilterLoadOf`, `PeriodValue`, `PeriodRange` |
| The data and the labels | `FilterData`, `FilterDataOf`, `FilterDataByType`, `ChoiceOption`, `PeriodLimits`, `FilterTexts`, `EntityFilterTexts`, `FilterTextsOf`, `EntityFilterSelectRegistry` |
| The state and the reading | `useGlobalFilters`, `UseGlobalFiltersOptions`, `GlobalFilterState`, `useLoader`, `UseLoaderOptions`, `Loader`, `LoadOutcome`, `encodeFilter` |
| Drawing | `GlobalFilterPanel`, `GlobalFilterPanelProps`, `GlobalFilterSummary`, `GlobalFilterSummaryProps`, `GlobalFilterSheet`, `GlobalFilterSheetProps`, `GlobalFilterField`, `GlobalFilterFieldProps`, `GlobalFilterItem`, `GlobalFilterEditorProps`, `useFilterSummaryText` |
| **Filters over what was read** | `node_modules/@verstat/dataset/docs/local-filters.md` |
| The declaration | `anyOfFilter`, `AnyOfFilterOptions`, `booleanFilter`, `rangeFilter`, `RangeFilterSettings`, `LocalFilterType`, `LocalFilterControl`, `LocalFilterDeclaration` |
| The state | `useLocalFilters`, `LocalFilters`, `LocalFilterCounts`, `LocalFilterValues`, `LocalFilterValue`, `AnyOfFilterValue`, `BooleanFilterValue`, `RangeFilterValue` |
| The order of the options | `LocalFilterOrder`, `LocalFilterCompare`, `LocalFilterVariant` |
| The options | `localFilterItemsOf`, `LocalFilterItem`, `localFilterOptionsOf`, `LocalFilterOptions`, `LocalFilterOption`, `LocalFilterTexts`, `withLocalCounts`, `filterOptionsFor` |
| Drawing | `LocalFilterBar`, `LocalFilterBarProps`, `LocalFilterChips`, `LocalFilterChipsProps`, `LocalFilterSheet`, `LocalFilterSheetProps`, `LocalFilterCount`, `LocalFilterCountProps`, `LocalFilterField`, `LocalFilterFieldProps` |
| **The sorting and the groups** | `node_modules/@verstat/dataset/docs/ordering.md` |
| The state | `useOrdering`, `Ordering`, `OrderingSource`, `SortKey`, `SortDirection`, `GroupLevel`, `GroupMode`, `GroupRange`, `GroupHeader`, `GroupTexts` |
| The panel | `OrderingButton`, `OrderingButtonProps`, `OrderingSheet`, `OrderingSheetProps`, `OrderingPanel`, `OrderingPanelProps`, `OrderingDensity`, `OrderingGroupDisplay` |
| What stands in it | `sortFieldItemsOf`, `SortFieldItem`, `SortWords`, `SortWordsByKind`, `groupFieldItemsOf`, `GroupFieldItem` |
| **Opening a record** | `node_modules/@verstat/dataset/docs/previews.md` |
| A preview | `EntityPreviewRegistry`, `EntityPreviewProps`, `useEntityPreview`, `UseEntityPreviewOptions`, `UseEntityPreviewResult`, `usePreviewEditForm`, `PreviewEditHost` |
| The overlays of a component | `useEntityOverlays`, `UseEntityOverlaysOptions`, `EntityOverlays`, `OverlayFormProps` |
| The address | `ScreenAddress`, `UseScreenAddress`: `node_modules/@verstat/dataset/docs/address.md` |
| **For a component of your own** | `node_modules/@verstat/dataset/docs/own-view.md` |
| In the place of the records | `CardsSkeleton`, `LinesSkeleton`, `LoadFailed`, `EmptyPanel` |
| Small functions | `isForbidden`, `isEmptyValue`, `variantLabelOf`, `useStableValue`, `stableKey` |

## Running

There is nothing to run: a project imports the package. It is installed by `node_modules/@verstat/dataset/docs/install.md`.

## The tests a project keeps

- **A projection with a `compute` of any weight:** `buildProjection` with a few records, without React.
- **Every entity that should have a preview has one** in the map of `DatasetProvider`, and every collection of an `entityFilter` its select. The compiler sees neither.
- The filters, the sorting and the groups need no tests in a project: the package has them.
