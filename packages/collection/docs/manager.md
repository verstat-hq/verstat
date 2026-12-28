---
type: guide
description: useCollectionManager, the hook that reads the records of a collection and keeps what its screen needs — every option of it, the readings in loadData, the global filters with their labels and their data, a value fixed by the place of the call, the sorting to start with, the labels of fields, enumerations and empty values, two collections of one entity on a screen, the form of creating, what the hook gives back, changing a filter from the code, and one component of an entity used in several places. Read when you write the component of a collection.
related: [node_modules/@verstat/collection/docs/collection.md, node_modules/@verstat/collection/docs/screen.md, node_modules/@verstat/collection/docs/values.md, node_modules/@verstat/dataset/docs/global-filters.md, node_modules/@verstat/dataset/docs/fields.md, node_modules/@verstat/dataset/docs/previews.md, node_modules/@verstat/api-client/docs/reading-and-saving.md]
---

# The manager of a collection

`useCollectionManager` is everything that repeats from one collection to another: the global filters with their address, the reading, the projection, the columns and the cards, the preview and the form of creating. It decides nothing by itself, and connects the parts of `@verstat/dataset`.

## A whole one

```tsx
const newestFirst = [{ field: "acceptedAt", direction: "desc" }] as const;

export interface OrderCollectionProps {
	/** The orders of one customer, on their page: the person can't change it. */
	customerId?: string;
}

export function OrderCollection({ customerId }: OrderCollectionProps) {
	const { t } = useTranslation("orders");
	const orders = useOrders();
	const customers = useCustomers();

	const collection = useCollectionManager({
		projection: orderProjection,
		fields: orderListFields,
		fieldLabels: {
			number: t("number"),
			customer: t("customer"),
			status: t("status"),
			acceptedAt: t("acceptedAt"),
		},
		valueLabels: { status: { new: { label: t("new") }, done: { label: t("done") } } },
		emptyLabels: { customer: t("noCustomer") },
		initialSort: newestFirst,
		filters: orderListFilters,
		filterTexts: {
			period: { label: t("period") },
			customer: { label: t("customer"), nameOf: (id) => customers.items.find((one) => one.id === id)?.name },
		},
		fixed: { customer: customerId },
		source: orders,
		lookups: { customers },
		loadData: ({ period, customer }) => [
			orders.getList({ dateFrom: period.from, dateTo: period.to, customerId: customer }),
			customers.getList(),
		],
	});

	return (
		<>
			<CollectionShell
				collection={collection}
				title={t("orders")}
				primaryAction={{ label: t("newOrder"), onClick: collection.create.open }}
			/>
			{collection.create.canRender && <OrderForm {...collection.create.formProps} />}
		</>
	);
}
```

The page only calls the component. The projection, the description of the fields and the global filters stand beside it in files of their own, as constants of a module.

## The options

| Option | What it is |
|---|---|
| `projection` | what an item is made of |
| `fields` | what its fields can do: the columns, the filters, the search, the sorting and the groups come from it |
| `fieldLabels` | the label of every described field. One left out doesn't compile |
| `valueLabels` | the labels of the values of enumerations, `{ status: { new: { label, description } } }`: one for a cell, an option, a group and the sorting |
| `emptyLabels` | what the records with no value are called in a filter and a group, by the fields: "Without a customer". By default "Not specified" |
| `cells` | a field shown in its own way: `node_modules/@verstat/collection/docs/values.md` |
| `initialSort` | the sorting to start with, the keys in their order. Only of a field with `sort: true`; without it the records stand as they came |
| `source`, `lookups` | what the hooks of the entities gave, the main one and one for each lookup of the projection |
| `loadData` | every reading |
| `filters`, `filterTexts`, `loadFilterData` | the global filters, their labels and their data |
| `fixed`, `initial` | the values of filters that the place of the call sets |
| `scope` | the area in the address |
| `preview` | whose preview opens by a row, when it isn't that of the model of the projection |

**The labels need no `useMemo`:** they are compared by what they say. The functions of `cells` can't be compared, so they are a constant of a module, or are kept by `useMemo`.

## The readings

`loadData` is the only place where a collection goes to the network. It is called at the start, when a global filter changes, after something was saved inside of the preview or the form of creating, by "Try again", and when the owner of the data changes. It gets the values of the global filters as one object, a period as moments already, and gives back the promises.

**Name every reading there, the lookups too.** A customer that was added on the way comes with the next reading, and without it the order would be shown without a name.

A saving outside of the collection tells it nothing: call `collection.reload()`.

## The global filters

They are declared by `defineGlobalFilters`, and the manager does the rest: the panel, the summary of a phone, the draft with "Apply", the address. `node_modules/@verstat/dataset/docs/global-filters.md` has the types of filters and who is older, a prop, the address or a start.

- **`filterTexts` has a label for every filter,** and may have a `placeholder`. A filter without a label throws at the first render. A filter by a record takes `nameOf(id)` too, by which the chosen one is called in the summary.
- **`loadFilterData` gives what the controls need,** the limits of a period, the options of a choice: an object or a promise. Until it has come nothing is read. It is called again for another owner of the data and for another language, since the labels of options are ready texts.
- **`fixed` is what the place has decided,** such as the customer on their own page. It always goes into the reading, and the person sees it and can't change it. `undefined` fixes nothing.
- **`initial` is a start of the place,** over the one in the declaration, and the person may change it.

### Changing a filter from the code

The way is the same as a person's, through the draft:

```tsx
const { globalFilters } = collection;

<Button
	onClick={() => {
		globalFilters.change("period", SemanticPeriod.PreviousYear);
		globalFilters.apply();
	}}
>
	{t("lastYear")}
</Button>
```

`apply` does nothing when nothing has changed, while the filters aren't ready, or when a required one is empty: `globalFilters.canApply` says it. `globalFilters` also has `items`, `applied`, `draft`, `changedKeys`, `changeCount`, `isReady`, `error`, `reset` and `retry`.

## The address, and two collections of one entity

The period and an open record live in the address, under the name of the model: `orders.q`, `orders.preview`, `orders.edit`, `orders.create`. When two components of one entity stand on one screen, give the second a `scope` of its own, or they share both.

The names of the areas are a part of the links that people send one another. Don't change them without a reason.

## What it gives

| Field | What it is |
|---|---|
| `items` | the items of the projection, everything read. What the person sees now comes from `onShownChange` of the shell |
| `isReady`, `isLoading`, `error` | there is something to show; it is being read; it couldn't be read. With `isReady` an `error` means that the former records are shown |
| `outcome` | how the last reading ended, and by which filters |
| `reload()` | reads everything again, and ends together with it |
| `globalFilters` | above |
| `preview` | `open(id)`, `openId`, `canOpen`, `node`. The shell renders `node` |
| `create` | `open()`, `canRender`, `formProps`. The form is mounted by your component, since only it knows which one it is |

The rest is for the shell: `facets`, `groupIndex`, `fields`, `fieldLabels`, `valueLabels`, `emptyLabels`, `cells`, `initialSort`, and what the table and the cards are made of, `tableColumns` and `cardFields`.

`formProps` are those that `useEntityForm` and `EntityFormShell` of `@verstat/forms` take. The collection doesn't know them, and a form of any other making takes the same four: `open`, `onExited`, `onSaved`, `onClose(changed)`.

## One component of an entity, several places

`OrderCollection` stands on the page of the orders and on the page of a customer, and the difference comes by its props: what is fixed, what it starts with. Don't pass the options of the manager through: `filters` and `loadData` belong to the component.
