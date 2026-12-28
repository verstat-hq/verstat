---
type: module
description: What @verstat/collection gives and how a project uses it — the records of an entity as a table on a wide screen and a list of cards on a phone, with the filters, the search, the sorting, the groups, the totals and an open record of @verstat/dataset put together already; the boundary of the package, when to take the parts instead, everything read being in the memory of the browser, the least a project writes, and every public name. Read before you show the records of an entity in a table or a list.
related: [node_modules/@verstat/collection/docs/install.md, node_modules/@verstat/collection/docs/manager.md, node_modules/@verstat/collection/docs/screen.md, node_modules/@verstat/collection/docs/values.md, node_modules/@verstat/dataset/docs/dataset.md, node_modules/@verstat/dataset/docs/projection.md, node_modules/@verstat/dataset/docs/fields.md, node_modules/@verstat/dataset/docs/own-view.md]
---

# @verstat/collection

A project takes this package to show the records of an entity: a table on a wide screen, a list of cards on a phone. The search, the filters, the sorting, the groups, the totals, a record that opens and what is said when there is nothing are in it already. A component of a collection says only what is its own: what an item is made of, what its fields can do, and what to read.

It is put together from the parts of `@verstat/dataset`, and an application installs both.

## The boundary of the package

- **It is a table and a list, and nothing else.** A board, a map, a planner or a chart of time isn't a view of a collection: it is a component of the project beside it, out of the same parts, `node_modules/@verstat/dataset/docs/own-view.md`.
- **Everything read is in the memory of the browser.** The filters and the groups work over the whole set without a request, and a server that pages, sorts or filters by itself isn't supported: `node_modules/@verstat/dataset/docs/dataset.md`. What holds a set back is a global filter, such as a period.
- **It knows no entity and no server.** The records come by the hooks of the entities, whatever server stands behind them, and it knows nothing of tenants either.
- **It doesn't edit.** It opens a preview and the form of creating, which the project writes. There are no fields to edit in a table, and no rows to mark for an action over several.
- **It keeps no settings of a table.** The sorting, the groups, the density and the local filters live while the screen does, and which columns there are and in what order is said by the code.
- **A table is a wide screen, and a list is a phone.** The layout of the application decides, and there is no switch between them.

## The least a project writes

What an item is made of, and what its fields can do, beside the component: `node_modules/@verstat/dataset/docs/projection.md`, `node_modules/@verstat/dataset/docs/fields.md`. Then the component:

```tsx
import { CollectionShell, useCollectionManager } from "@verstat/collection";

export function OrderCollection() {
	const { t } = useTranslation("orders");
	const orders = useOrders();
	const customers = useCustomers();

	const collection = useCollectionManager({
		projection: orderProjection,
		fields: orderListFields,
		fieldLabels: { number: t("number"), customer: t("customer"), acceptedAt: t("acceptedAt") },
		source: orders,
		lookups: { customers },
		loadData: () => [orders.getList(), customers.getList()],
	});

	return <CollectionShell collection={collection} title={t("orders")} />;
}
```

**The manager and the shell.** `useCollectionManager` reads, joins, opens records and keeps the address; `CollectionShell` draws what it gives, and keeps the local choice of the person. `collection` goes from one to the other as it is.

## Interface

| What | Names |
|---|---|
| **The application** | `node_modules/@verstat/collection/docs/install.md` |
| The words | `COLLECTION_NAMESPACE`, `collectionLocales` |
| A failure that the collection tells of itself | `isCollectionRead` |
| **The manager** | `node_modules/@verstat/collection/docs/manager.md` |
| The hook | `useCollectionManager`, `UseCollectionManagerOptions`, `CollectionManager` |
| The global filters in it | `CollectionGlobalFilters`, `LoadFilterData` |
| **The screen** | `node_modules/@verstat/collection/docs/screen.md` |
| The component | `CollectionShell`, `CollectionShellProps` |
| Its properties | `CollectionPrimaryAction`, `CollectionEmpty`, `CollectionShown` |
| **How a value is shown** | `node_modules/@verstat/collection/docs/values.md` |
| A field shown in its own way | `CellDisplay`, `CellDisplays`, `AnyCellDisplays` |
| The card of a phone | `CollectionCard`, `CardField` |

`@verstat/collection/styles.css` is one line in the CSS of the project.

## Running

There is nothing to run: a project imports the package. It is installed by `node_modules/@verstat/collection/docs/install.md`.

## The tests a project keeps

- **`loadData` names every reading** that the projection joins with: a test that the hook of each lookup was called, or a customer added on the way is shown without a name.
- **A `render` or a card of your own,** where there is something to get wrong in it.
- The table, the filters, the sorting and the messages need no tests in a project: the packages have them.
