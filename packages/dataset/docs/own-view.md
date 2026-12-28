---
type: guide
description: A way of your own to show records — a board, a map, a chart of time, a list with its own look — put together from the parts of @verstat/dataset, in one whole component with the projection, the reading, the filters, the sorting and an open record; what stands in the place of records that are read, refused or absent; the small functions that keep your own component the same as the others; and the invented library of @verstat/dataset/testing for its tests. Read before you write a component that shows records and isn't a table or a list of @verstat/collection.
related: [node_modules/@verstat/dataset/docs/dataset.md, node_modules/@verstat/dataset/docs/projection.md, node_modules/@verstat/dataset/docs/fields.md, node_modules/@verstat/dataset/docs/global-filters.md, node_modules/@verstat/dataset/docs/local-filters.md, node_modules/@verstat/dataset/docs/ordering.md, node_modules/@verstat/dataset/docs/previews.md, node_modules/@verstat/collection/docs/collection.md]
---

# A way of your own to show records

A table on a wide screen and a list on a phone are ready: `@verstat/collection`. Whatever it doesn't show, a board, a map, a chart of time, is a component of the project that stands beside it and takes the same parts. Don't bend a collection into a board: they share the data, and not the screen.

## The order of the parts

```
the hooks of the entities        @verstat/api-client
   │   useLoader reads them, by useGlobalFilters
the projection                   useProjection      → items, facets, groupIndex
   │
the filters over what was read   useLocalFilters    → visible, passed, counts
   │
the sorting and the groups       useOrdering        → rows, groups, totals
   │
your component                   draws them, and opens a record by useEntityOverlays
```

Take only what you need: a map has no sorting, and a board has its columns in place of groups. The state of each part is kept by your component, by calling its hook.

## A whole one

A board of orders by their status, with a period in the panel, a search and filters, and a preview:

```tsx
const SCOPE = "orderBoard";

export function OrderBoard({ customerId }: { customerId?: string }) {
	const { t, i18n } = useTranslation("orders");
	const orders = useOrders();
	const customers = useCustomers();

	const filters = useGlobalFilters(orderBoardFilters, {
		scope: SCOPE,
		fixed: { customer: customerId },
	});
	const { reload, isLoading } = useLoader({
		filters,
		loadData: ({ period, customer }) => [
			orders.getList({ dateFrom: period.from, dateTo: period.to, customerId: customer }),
			customers.getList(),
		],
	});
	const { items, facets, isReady, error } = useProjection(
		orderProjection,
		{ source: orders, lookups: { customers } },
		orderBoardFields,
	);
	const local = useLocalFilters(items, orderBoardFields, facets);
	const overlays = useEntityOverlays({ scope: SCOPE, collection: "orders", onChanged: reload });

	const labels = { number: t("number"), customer: t("customer"), status: t("status") };
	const options = withLocalCounts(
		useMemo(
			() =>
				localFilterOptionsOf(orderBoardFields, facets, {
					language: i18n.language,
					yes: t("common:yes"),
					no: t("common:no"),
					empty: t("notSpecified"),
				}),
			[facets, i18n.language, t],
		),
		local.counts,
	);

	if (!isReady) {
		return error ? <LoadFailed onRetry={reload} /> : <CardsSkeleton />;
	}
	return (
		<>
			<LocalFilterBar
				filters={local}
				items={localFilterItemsOf(orderBoardFields, labels)}
				options={options}
			/>
			<LocalFilterCount filters={local} />
			{items.length === 0 && !isLoading ? (
				<EmptyPanel title={t("noOrders")} />
			) : (
				<Columns
					orders={local.visible}
					openId={overlays.preview.openId}
					onOpen={overlays.preview.canOpen ? overlays.preview.open : undefined}
				/>
			)}
			{overlays.preview.node}
		</>
	);
}
```

The panel of the global filters is put in as `node_modules/@verstat/dataset/docs/global-filters.md` says.

What is easy to miss:

- **An empty list has three reasons,** and a person has to be told which: everything was filtered out, `local.isFiltered`, with a button for `local.reset`; there is nothing by what was read, so offer another period; there is nothing at all.
- **A failed reading leaves the former records:** `isReady` with an `error`. Show them, and say that they weren't read again. Not after a refusal by a permission, `isForbidden(error)`: there are no records then, and no use in "Try again".
- **The first reading and another one look different.** Before the first there is a place for the records; later they stay, under a quiet sign.

## In the place of the records

| Component | When |
|---|---|
| `CardsSkeleton` | a list of cards is read, `count` of them |
| `LinesSkeleton` | lines inside a panel or a window are read |
| `LoadFailed` | it couldn't be read: `title`, or the common words, and "Try again" with `onRetry`. `size="sm"` inside a panel |
| `EmptyPanel` | there is nothing: `icon`, `title`, `description`, `action`. Inside a card take `EmptyState` of the kit |

The first two aren't an empty list, and the third isn't either: a failure that looks like "nothing here" lies.

## The small functions

They keep a component of your own from parting with the others:

| Name | What for |
|---|---|
| `isForbidden(error)` | a refusal by a permission, and not a failure |
| `isEmptyValue(value)` | what counts as empty: no value, or a list with no elements. A zero is a value |
| `variantLabelOf(field, key, value, valueLabels)` | the label of an option, the same in a filter, a group and a cell |
| `useStableValue(value)` | the same reference while the value means the same: labels written in the markup don't rebuild anything |
| `stableKey(value)` | whether two values of a filter mean the same |

## Tests

`@verstat/dataset/testing` is an invented library, books with their authors, publishers and tags, with the projection, the fields and the records ready, so a test of your component needs none of its own:

```ts
import { bookListFields, bookListProjection, books, sourceOf } from "@verstat/dataset/testing";
```

`sourceOf(records)` and `lookupOf(records)` stand for the hooks of the entities. Import it only from tests: an application has no use for it.
