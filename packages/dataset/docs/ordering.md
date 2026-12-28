---
type: guide
description: The sorting, the groups and the totals over what passed the filters — useOrdering with its rows, groups and totals in the form that Table and VirtualList of the kit take, how a press on a header changes the sorting, in which order the groups stand and which are collapsed, a record that stands in several groups, what a total of a group counts, and the panel "Settings" for a wide screen and for a phone. Read before you change the order of the lines or the groups, or put the sorting into a component of your own.
related: [node_modules/@verstat/dataset/docs/dataset.md, node_modules/@verstat/dataset/docs/fields.md, node_modules/@verstat/dataset/docs/local-filters.md, node_modules/@verstat/dataset/docs/own-view.md, node_modules/@verstat/ui/docs/components/table.md, node_modules/@verstat/ui/docs/components/virtual-list.md]
---

# Sorting, groups and totals

`useOrdering` takes the base, the flags of the filters and the index of the groups, and gives the lines in the order they are shown. What can be sorted and grouped by is said by the description of the fields, `sort`, `group` and `total`: `node_modules/@verstat/dataset/docs/fields.md`.

```tsx
const ordering = useOrdering(
	{ items, passed: local.passed, groupIndex }, // all three of one projection
	orderListFields,
	i18n.language,
	{ yes: t("common:yes"), no: t("common:no"), enums: valueLabels },
	INITIAL_SORTS, // [{ field: "acceptedAt", direction: "desc" }]; without it, as the records came
);
```

| Of `Ordering` | What it is |
|---|---|
| `rows` | the records in the order they are shown |
| `groups` | the groups as ranges of `rows`: `key`, `depth`, `start`, `count`, `header`. Empty without a grouping |
| `totals` | the totals of everything that is seen, by the fields with `total`; `null` when there are none |
| `sorts`, `setSorts`, `requestSort(field, additive)` | the keys of the sorting by their priority, their change, and a press on a header, `additive` with Shift |
| `levels`, `setLevels` | the levels of the grouping, the first is the top: `{ field, mode }` |
| `collapsed`, `toggleGroup`, `expandGroups` | the keys of the collapsed groups, a press on one, and showing a line inside of some |
| `collapseAll`, `expandAll`, `isAnyExpanded` | all of them at once, and which of the two the button offers |

`rows`, `groups` and `collapsed` go to `Table` and `VirtualList` of the kit as they are:

```tsx
<Table
	rows={ordering.rows}
	rowKey="id"
	columns={columns}
	groups={ordering.groups}
	renderGroupHeader={({ header }) => `${header.label ?? t("notSpecified")} · ${header.count}`}
	collapsedGroupKeys={ordering.collapsed}
	onGroupToggle={ordering.toggleGroup}
	sort={ordering.sorts.map(({ field, direction }) => ({ column: field, direction }))}
	onSortRequest={(column, { additive }) => ordering.requestSort(column, additive)}
/>
```

## The sorting

- **A press on a header goes round:** the direction the field starts with, the opposite one, none. A date and a number start with the greatest, a text and a link with the beginning of the alphabet. With Shift the column is added to the others.
- Texts are compared by the alphabet of the language, and numbers inside of them by their size: "Order 2" before "Order 10".
- **Records with no value are last in either direction.**
- A sorting by a field without `sort: true` throws.

## The groups

- **The order of the groups is that of their field in the sorting;** without one, the direction the field starts with, or the alphabet of the labels. Records with no value are a group of their own, the last one, with `label: null`.
- **A level that was turned on is collapsed:** one sees the groups, and opens what is needed. New records don't change what was opened.
- **A list of links has two modes,** and a person chooses. `GroupMode.Each`: an order with two workers stands under both, twice in `rows` and by the same reference. `GroupMode.Combined`: a group for each set of workers.
- So `count` of a header is how many **records** the group has, and `count` of the group how many lines it covers.

**The state lives while the component is on the screen.** Neither the sorting nor the groups are written into the address, and nothing is remembered.

## The totals

`header.totals` of a group and `totals` of everything are counted together with the lines, by the fields with `total`. `null` means that there was nothing to count.

- **The total of everything counts each record once,** and a grouping doesn't change it.
- A group by a field of the record counts its records.
- **A group by a list of links with `from` counts the elements:** under "Anna" is the sum of what Anna did, and an average is divided by the number of those pieces. Without `from` it counts the whole records, and the groups add up to more than there is.

## The panel

`OrderingButton` is the button "Table settings" with a popover, for a wide screen; `OrderingSheet` the same as a sheet of a phone, and `OrderingPanel` the contents of both. A change is applied at once.

```tsx
const words: SortWordsByKind = {
	date: { desc: t("newestFirst"), asc: t("oldestFirst") },
	number: { desc: t("largestFirst"), asc: t("smallestFirst") },
	text: { asc: "A → Z", desc: "Z → A" },
};

<OrderingButton
	ordering={ordering}
	sortItems={sortFieldItemsOf(orderListFields, labels, words, {
		price: { desc: t("mostExpensiveFirst"), asc: t("cheapestFirst") },
	})}
	groupItems={groupFieldItemsOf(orderListFields, labels)}
	density={{ value: density, onChange: setDensity }}
/>
```

- `density` and `groupDisplay` add their sections for a table. `groupDisplay` asks where the name of a group stands, on a line of its own or in a column on the left, and is seen only while the records are grouped.
- "Done" only closes the popover, and is a quiet button: everything above it is applied already.

Without anything to sort, to group or to set there is no button.
