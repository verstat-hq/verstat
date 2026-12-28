---
type: guide
description: The filters and the search over what was read, without a request — useLocalFilters, the three types of filter with their values, the attributes each applies to and the controls it is shown by, the search over many options and the order they stand in, a filter that a screen starts with, records with no value, how the number beside an option is counted, the frame of the filters for a wide screen and for a phone, and what to do when no type of filter fits. Read before you add a filter to a field, set one from the code, or put the filters into a component of your own.
related: [node_modules/@verstat/dataset/docs/dataset.md, node_modules/@verstat/dataset/docs/fields.md, node_modules/@verstat/dataset/docs/global-filters.md, node_modules/@verstat/dataset/docs/own-view.md, node_modules/@verstat/ui/docs/components/range-slider.md, node_modules/@verstat/ui/docs/components/select.md]
---

# Filters over what was read

A local filter asks the server for nothing: it narrows the records that are in the browser already, by the words of a search and by the options a person chooses. What decides how much is read is a global filter, `node_modules/@verstat/dataset/docs/global-filters.md`.

Most often there is nothing to write but a word at the field:

```ts
customer: referenceField({ key: "id", label: "name", filter: true }),
```

## The types of filter

Three things are told apart: the attribute, what lies in the record; the type of the filter, what a person chooses; and the control, what the choice is shown by. `filter: true` takes the usual type for the attribute, and the usual control for the type.

| `LocalFilterType` | A person chooses | A record passes when | Attributes | The value |
|---|---|---|---|---|
| `AnyOf` | several options | it has at least one of them | a link, a list of links, an enumeration | `{ type, keys }` |
| `Boolean` | one of two answers | that is its answer; whatever isn't `true` is "no" | yes or no | `{ type, answer }` |
| `Range` | from and to, either may be left empty | its number is between them, the ends included | a number | `{ type, from, to }` |

| `LocalFilterControl` | What it is | `AnyOf` | `Boolean` | `Range` |
|---|---|---|---|---|
| `CheckboxGroup` | every option at once, with a mark | the usual one | — | — |
| `Select` | a field with a list, a sheet on a phone | yes | yes | — |
| `SegmentedControl` | the answers in a row | — | the usual one | — |
| `RangeSlider` | two handles, two fields, a histogram, quick buttons | — | — | the usual one |

An explicit declaration is for where the usual one doesn't suit. A pair that doesn't go together doesn't compile:

```ts
status: enumField({
	values: Object.values(OrderStatus),
	filter: anyOfFilter({ control: LocalFilterControl.Select }),
}),
daysSinceVisit: numberField({ filter: rangeFilter({ scale: "compressed", presets: [30, 60] }) }),
isArchived: booleanField({ filter: booleanFilter({ initial: false }) }),
```

- `scale: "compressed"` gives the small numbers more room, for a value with a long tail. `presets` are the quick buttons "over N".
- **`initial` is only for yes or no:** its two answers are known before the data. The screen opens with it, a person takes it off like any other, and "Reset filters" takes it off too. The options of the other types come from the data, and there is nothing to choose beforehand.

**Records with no value** are chosen by the option "Not specified", the last one of `AnyOf`, which is there only when such records occur; its key is `ANY_OF_EMPTY_KEY`. The other two types don't offer it, and such a record passes neither.

**When no type fits,** there is no way to add one from a project: the list of types belongs to the package. A text and a date have none. Narrow by them on the server, by `textFilter` or `periodFilter` of the global filters; or derive a field that has a type in the projection, such as the month of a date as a link `{ id, label }`; or ask for the type in the repository of Verstat.

## Many options, and their order

A list of checkboxes with more than ten options has a search over them, by the label and the description, and a button of the order beside it: by the name or by the number of records. A person changes it, and `useLocalFilters` keeps it while the component is on the screen. By the number, equal ones stand by the name, and "Not specified" stays the last. Ten options or fewer are seen at a glance, and have neither.

`order` of `anyOfFilter` says where the order comes from:

| `order` | How the options stand | May a person change it |
|---|---|---|
| nothing | a link by the label; an enumeration by the `order` of its field, which is that of its values | yes; an enumeration in the order of its values, no |
| `"label"` | by the name to start with | yes |
| `"count"` | by the number of records to start with, the most first | yes |
| a comparison | exactly so | no, there is no button |

```ts
customer: referenceField({ key: "id", label: "name", filter: anyOfFilter({ order: "count" }) }),
floor: referenceField({
	key: "id",
	label: "name",
	filter: anyOfFilter<Floor>({ order: (a, b) => a.value.level - b.value.level }),
}),
```

A comparison gets two options, `LocalFilterVariant`: the `key`, the `label` and the `value`, which for a link is the linked object, named by the type at `anyOfFilter`. The order is that of the options alone: neither the sorting nor the groups change.

## How they work together

- **Within one field the options add up, and between the fields they narrow:** "new or paid", and "the customer Anna".
- **The number beside an option is how many records will be left after choosing it,** by the search and all the other filters. A filter doesn't change its own numbers. An option with a zero stays in its place: nothing vanishes from under the hand.
- **The choice lives while the component is on the screen.** It isn't written into the address, and a new reading doesn't drop it. An option that the new records don't have just finds nothing.
- The search looks for every word in any order. Without a field with `search` there is no field of the search at all, `canSearch`.

## The state

```tsx
const local = useLocalFilters(items, orderListFields, facets); // `items` and `facets` of one projection

local.visible; // what is left; the same array as `items` when nothing is narrowed
local.isFiltered; // whether anything is narrowed, the search included
local.setValue("isPaid", { type: LocalFilterType.Boolean, answer: true });
local.setValue("isPaid", null); // takes it off
local.setSearch("anna");
local.reset();
```

| Of `LocalFilters` | What it is |
|---|---|
| `items`, `visible` | everything, and what passed |
| `passed` | what passed as flags by the places of `items`, for `useOrdering`; `null` when nothing is narrowed |
| `counts` | the numbers of the options now, for `withLocalCounts`; `null` when nothing is narrowed |
| `values`, `setValue`, `activeCount` | the values by the fields, a change of one, and how many are on |
| `orders`, `setOrder` | the orders of the options that the person has chosen, by the fields. `reset` leaves them: they narrow nothing |
| `search`, `setSearch`, `canSearch` | the text of the search |
| `isFiltered`, `reset` | whether anything is narrowed, and taking everything off |

A value for a field that isn't described, has no filter or has one of another type throws: a filter that looks turned on and narrows nothing would lie.

## The frame

The frame draws everything around the choice, and `LocalFilterField` puts the control of the kit into it. It takes three things: the state, the list of the filters and their options.

```tsx
const { t, i18n } = useTranslation("orders");
const filterItems = useMemo(() => localFilterItemsOf(orderListFields, labels), [labels]);
const loaded = useMemo(
	() =>
		localFilterOptionsOf(
			orderListFields,
			facets,
			{ language: i18n.language, yes: t("common:yes"), no: t("common:no"), empty: t("notSpecified") },
			valueLabels,
			{ customer: t("withoutCustomer") },
		),
	[facets, i18n.language, t, valueLabels],
);
const options = withLocalCounts(loaded, local.counts);
```

- `localFilterItemsOf(fields, labels)`: which filters there are. It doesn't depend on the data. A filter without a label throws.
- `localFilterOptionsOf(fields, facets, texts, enums, empties)`: their options, with labels and in order, once for a reading. `enums` are the labels of the enumerations, `empties` a field's own words for "Not specified".
- `withLocalCounts(options, counts)`: the same options with the numbers of now. It costs little, so it is called at every render.
- `filterOptionsFor(options, field)`: the options of one filter.

| A wide screen | |
|---|---|
| `LocalFilterBar` | the search, the button "Filter" with its popover, and the chips of what is chosen: `filters`, `items`, `options`, `searchPlaceholder`, `isLoading`. It takes the width it is given and fits it: with less room the search gets narrower, and in less than 480 px the chips stand in a line of their own under it. So align what stands beside the bar by the top, `items-start` |
| **A phone** | |
| `LocalFilterChips` | the chips alone; with `onOpen` a chip only tells which one was pressed. `shape="pill"` is their form for a phone. When a chip is taken off, the keyboard goes on from its neighbour; `focusAfterLast` is the `ref` of what takes the focus after the last one |
| `LocalFilterSheet` | the sheet: the list of the filters, or one of them, by `field` and `onFieldChange` |
| **Both** | |
| `LocalFilterCount` | "Showing 12 of 340" with "Reset filters", or with "Clear the search" when only a search narrows. `countRef` is the count itself: a button of yours beside it, which goes away with its press, leaves the focus there |

```tsx
const [sheet, setSheet] = useState<{ open: boolean; field: string | null }>({ open: false, field: null });

<LocalFilterChips
	shape="pill"
	filters={local}
	items={filterItems}
	options={options}
	onOpen={(field) => setSheet({ open: true, field })}
/>
<LocalFilterSheet
	open={sheet.open}
	onClose={() => setSheet({ open: false, field: null })}
	field={sheet.field}
	onFieldChange={(field) => setSheet({ open: true, field })}
	filters={local}
	items={filterItems}
	options={options}
/>
```

A choice is applied at once: there is no "Apply" here, and "Done" only closes. So on a wide screen it is a quiet button: nothing waits for it.

A filter opened from the list takes the focus into its search, where it has one, so a person goes on typing as in the list. On a phone it doesn't: the keyboard would cover the options.

A control of one filter in a place of your own is `LocalFilterField`. Give it the order too, or the options have no button for it:

```tsx
<LocalFilterField
	item={item}
	options={filterOptionsFor(options, item.field)}
	value={local.values[item.field]}
	onChange={(value) => local.setValue(item.field, value)}
	order={local.orders[item.field]}
	onOrderChange={(order) => local.setOrder(item.field, order)}
/>
```
