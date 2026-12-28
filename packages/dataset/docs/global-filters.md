---
type: guide
description: The filters that decide what is read from the server — their declaration by defineGlobalFilters with the five factories, their state by useGlobalFilters with the order of its sources and what of it is written into the address, the reading by useLoader with loadData, the reasons it reads again and how it ended, and the panel, the summary and the sheet that draw them, with the draft that the component keeps itself. Read before you add a period, a search on the server or a choice of a record to a screen, or write a component that reads with parameters.
related: [node_modules/@verstat/dataset/docs/dataset.md, node_modules/@verstat/dataset/docs/local-filters.md, node_modules/@verstat/dataset/docs/address.md, node_modules/@verstat/dataset/docs/own-view.md, node_modules/@verstat/api-client/docs/reading-and-saving.md, node_modules/@verstat/contract/docs/models.md]
---

# Filters of what is read

Everything that was read stays in the browser, so somebody has to say how much to read: the orders of this month, and not of ten years. That is a global filter. It goes into the request, and the local filters narrow what came, `node_modules/@verstat/dataset/docs/local-filters.md`.

## The declaration

```ts
// orders/order-list.filters.ts
import { defineGlobalFilters, entityFilter, periodFilter, textFilter } from "@verstat/dataset";
import { SemanticPeriod } from "@verstat/values";

export const orderListFilters = defineGlobalFilters({
	period: periodFilter({ required: true, initial: SemanticPeriod.ThisMonth }),
	customer: entityFilter("customers"),
	search: textFilter(),
});
```

| Factory | The value | In `loadData` | The control |
|---|---|---|---|
| `periodFilter` | a semantic period or a pair of dates | `{ from, to }`, moments in the time zone of `DateFormatterProvider` | the picker of a period |
| `textFilter` | the text of a search on the server | the text without spaces at its ends | a field with a magnifier |
| `entityFilter(collection)` | the identifier of a record | the same | the select of that collection, from `selects` of `DatasetProvider` |
| `oneOfFilter` | an option of a list | the same | `Select` of the kit |
| `manyOfFilter` | several options | the same list | `Select` of the kit |

- **A component declares them, and not a model.** One period may go into the readings of orders and of payments, and one collection may be shown by two components with different filters.
- **A required filter is never empty,** so it doesn't compile without `initial`. Cleared, it goes back to it.
- **An optional one that isn't set isn't in `loadData` at all,** and the compiler asks to check it. An empty text and an empty choice are "not set" too.
- An entity whose select wasn't given to `DatasetProvider` throws when the filter is drawn. It is the same select that a form takes, `EntitySelectRegistry` of `@verstat/forms`.

## The state

```tsx
const filters = useGlobalFilters(orderListFilters, {
	scope: "orders",
	fixed: { customer: customerId },
	initial: { period: SemanticPeriod.Last7Days },
});
```

- **`scope`** is the area of the component in the address. Two components on one screen take two of them, or they share a key.
- **`fixed`** is what the place gives: the page of a customer shows the orders of that customer. The filter is shown, and can't be changed, `fixedKeys`. An `undefined` in it fixes nothing.
- **`initial`** is where this place begins, over the declaration.
- The order is `fixed` → the address → `initial` → the declaration.
- **What a person changed is written into the address,** `orders.q`, and only that: a link opens the same choice, and a value to start with that you change later reaches those who changed nothing. A broken text there is the values to start with, and not a failure. Without an address of the application it lives in memory, `node_modules/@verstat/dataset/docs/address.md`.
- `setFilter(patch)` changes and `null` in it clears; `resetFilter()` goes back to the start. Both write at once: a draft is below.

`encodeFilter(value)` writes a link to a screen with a choice made: `/orders?orders.q=${encodeFilter({ customer: id })}`.

## The reading

```tsx
const { reload, isLoading, outcome } = useLoader({
	filters,
	loadData: ({ period, customer, search }) => [
		orders.getList({ dateFrom: period.from, dateTo: period.to, customerId: customer, search }),
		customers.getList(),
	],
});
```

**`loadData` is the only way of the component to the network.** It has to name everything the projection is joined with: after a change the lookups are read again too, or a new order stands there without its new customer. Don't read a lookup by an effect of your own, such as `useEffect(() => void customers.getList(), [customers.getList])`: it reads when the component appears, and neither a change of a filter nor a saving repeats it. A component without filters has a `loadData` too: leave `filters` out. Which filter goes into which reading is written here, and the compiler checks it: `getList` takes only what the contract of its entity allows.

It reads by itself:

- at the start, or as soon as `ready` is `true`: give `ready: false` while something is being prepared;
- when the meaning of a filter changes. "Today" is a meaning, and its dates are counted at every reading, so a screen that was open at midnight reads the new day;
- when the owner of the data changes, such as the company a person works with. It learns of that by the key of `DataKeyProvider` of `@verstat/api-client`, `node_modules/@verstat/api-client/docs/reading-and-saving.md`. Without the provider the hooks of the entities drop the former records, and nobody reads the new ones: the screen waits for ever.

`reload()` reads again with the values of now: after a saving, or by a button. Call it, and not `getList` of one entity: that one knows neither the filters nor the lookups.

**`isLoading`** goes out with the last of the readings, and not with the first answer. **`outcome`** says how the last one ended: `filterKey`, by which values it read, and `error`, a failure of `loadData` itself. An answer that an entity was refused is kept by the hook of that entity, and comes by `error` of the projection.

Several readings may have one state: the widgets of a dashboard under one panel each call `useLoader` with the same `filters`.

## Drawing them

`@verstat/collection` draws them by itself. In a component of your own there are three parts, which only draw: what to show and whether it can be applied comes by the props.

| | Where | What it is |
|---|---|---|
| `GlobalFilterPanel` | a wide screen | a strip with the controls in a row, "Apply" and "Cancel" once something is changed, and the state of the reading. The room for the buttons is always kept, so a change moves nothing under the strip; where all of it doesn't fit into one row, the buttons stand by the title, over the controls |
| `GlobalFilterSummary` | a phone, over the records | one line with what is applied; a press opens the sheet |
| `GlobalFilterSheet` | a phone | the filters with the two buttons |

They take a list of `GlobalFilterItem`, a description of each filter: the type and the control out of the declaration, the label, the data of the filter, and whether it is fixed.

```tsx
const items: GlobalFilterItem[] = Object.entries(orderListFilters).map(([key, filter]) => ({
	key,
	type: filter.type,
	control: filter.control,
	required: filter.required,
	collection: filter.collection,
	fixed: filters.fixedKeys.has(key),
	label: labels[key],
	data: undefined,
}));

// A change makes a draft, and "Apply" makes one request of all of it.
const [draft, setDraft] = useState<Record<string, unknown>>({});
const applied: Record<string, unknown> = filters.filter;
const values = { ...applied, ...draft };
const changedKeys = new Set(
	Object.keys(draft).filter((key) => stableKey(draft[key]) !== stableKey(applied[key])),
);

<GlobalFilterPanel
	items={items}
	values={values}
	isReady
	isLoading={isLoading}
	changedKeys={changedKeys}
	changeCount={changedKeys.size}
	canApply={items.every((item) => !item.required || values[item.key] != null)}
	onChange={(key, value) => setDraft((current) => ({ ...current, [key]: value }))}
	onApply={() => {
		filters.setFilter(draft);
		setDraft({});
	}}
	onReset={() => setDraft({})}
/>;
```

- **`data` is what a filter is prepared with:** the limits of a period, `PeriodLimits`; the options of a choice, `ChoiceOption[]`, `{ value, label, count }`. Read them before the filters are drawn, give `isReady={false}` until they come, and `isFailed` when they didn't.
- `nameOf` of an item gives the name of the chosen record: the summary and a fixed filter know only its identifier.
- Clear the draft when the sheet is closed without "Apply": what is changed and not applied would be invisible.
- `useFilterSummaryText()` gives the line of the summary, for an empty list that says what it was read by. `GlobalFilterField` is the control of one filter alone.
