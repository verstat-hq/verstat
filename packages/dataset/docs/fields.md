---
type: guide
description: The description of the fields of a projection, defineFields — what a field of an item can do, to be searched, filtered, sorted, grouped and totalled. The seven factories by the type of a value, every option of each and which type has it, enumerations with their order and labels, totals and the elements of a list that they are counted by, the place of a field in a table, and what the compiler checks. Read before you describe the fields of a table, a list, a board or a map.
related: [node_modules/@verstat/dataset/docs/dataset.md, node_modules/@verstat/dataset/docs/projection.md, node_modules/@verstat/dataset/docs/local-filters.md, node_modules/@verstat/dataset/docs/ordering.md]
---

# The description of the fields

A projection says what an item is made of, and the description what its fields can do. Each field is described once, by the factory of the type of its value, and everything after reads that: the search, the filters, the sorting, the groups, the columns.

```ts
// orders/order-list.fields.ts
import {
	dateField,
	defineFields,
	enumField,
	numberField,
	referenceField,
	textField,
} from "@verstat/dataset";
import { OrderStatus } from "@acme/domain";
import { orderProjection } from "../entities/order/order.projection";

export const orderListFields = defineFields(orderProjection, {
	number: textField({ search: true, width: 120 }),
	customer: referenceField({
		key: "id",
		label: "name",
		search: ["name", "phone"],
		filter: true,
		sort: true,
		group: true,
		grow: 1,
	}),
	status: enumField({ values: Object.values(OrderStatus), filter: true, group: true }),
	acceptedAt: dateField({ sort: true, width: 190 }),
	price: numberField({ sort: true, total: "sum", align: "end", width: 120 }),
});
```

**The description belongs to whoever shows the records, and not to the projection:** the search of a table need not be the search of a board. Keep it in a file beside the component, as a constant of a module.

It holds no labels: it is a constant, and knows no translations. They come from the component, as texts that are ready.

## The factories

| Factory | The value | `search` | `filter` | `sort` | `group` |
|---|---|---|---|---|---|
| `textField` | a string | `true` | — | by the alphabet | by the value |
| `numberField` | a number; money and a duration, see below | — | a range | by the size | — |
| `dateField` | `PlainDate` or `IsoDateTime` of `@verstat/values` | — | — | by time | — |
| `booleanField` | yes or no | — | one of two answers | — | "yes" and "no" |
| `enumField` | one of a set of literals | — | any of the options | by the order of the options | by the value |
| `referenceField` | an object, what the projection put there | the fields of the value | any of the options | by the label | by the key |
| `referenceListField` | a list of objects | the fields of an element | any of the options | — | each apart, or as a combination |

A dash means that there is no such option, and it doesn't compile. A number and a date aren't grouped, and a text and a date have no filter: `node_modules/@verstat/dataset/docs/local-filters.md` says what to do when you need one.

## The options

| Option | Where | What it does |
|---|---|---|
| `search` | a text; a link | `true`, or the names of the fields of the value. They go into the text that the search looks in |
| `filter` | by the table above | `true`, the usual filter of such a value, or an explicit one: `anyOfFilter({ control: LocalFilterControl.Select })`, `anyOfFilter({ order: "count" })` |
| `sort` | by the table above | `true`: the field can be sorted by |
| `group` | by the table above | `true`: the field can be grouped by |
| `hideWhenGrouped` | whatever is grouped | Hides the column while the records are grouped by it: `"always"`, `"never"`, the default, and for a list of links `"combined"`, only when it is grouped as a combination |
| `key` | a link, required | The field of the value that tells one option from another, such as `"id"` |
| `label` | a link | The field of the value that the option is called by. Without it a person sees the key |
| `values` | an enumeration, required | The values, in their own order |
| `order` | an enumeration | `"declared"`, the default, the order of `values`; `"label"`, the alphabet of the labels |
| `total` | a number | `"sum"`, `"avg"`, `"min"` or `"max"`: the column has a total |
| `from` | a number; a list of links | Where the value lies in the elements of a list of the item, for totals: below |
| `maxLines` | a list of links | The most lines in a cell; the rest is "+N" |
| `width`, `grow`, `minWidth`, `align`, `pinned` | any | The place of the field in a table: below |

**What is searched is named, and not guessed.** A search finds the words in any order, each of them somewhere in the text of the item: "anna 067" finds Anna by her name and her phone at once.

**Money and a duration are strings,** `Money` and `IsoDuration` of `@verstat/values`, and have no factory of their own: `numberField` for them doesn't compile. Make a number in the projection, by `moneyToMinor` or `isoDurationToMs`, and it can be sorted, filtered and totalled: `node_modules/@verstat/dataset/docs/projection.md` has such a price. The exact value stays in the record.

## Enumerations

The values are listed, since neither their order nor the whole set follows from the data. Their labels are given by the component, by the name of the field and the value:

```tsx
const valueLabels: EnumValueLabels<typeof orderListFields> = {
	status: {
		accepted: { label: t("status.accepted") },
		done: { label: t("status.done"), description: t("status.doneHint") },
	},
};
```

A forgotten field or value doesn't compile.

**One dictionary for the whole product.** Where the statuses are described for the forms and the badges already, by `buildEnumOptions` of the kit, give that in place of the labels:

```tsx
const statuses = buildEnumOptions<OrderStatus>([
	{ value: OrderStatus.Accepted, title: t("status.accepted"), tone: "info" },
	{ value: OrderStatus.Done, title: t("status.done"), caption: t("status.doneHint"), tone: "success" },
]);
const valueLabels: EnumValueLabels<typeof orderListFields> = { status: statuses };
```

`title` is the label and `caption` the description. A value with a `tone` is a badge in a table and in a card of `@verstat/collection`; in a component of your own `enumOptionOf(valueLabels.status, key)` gives the option with its tone and its icon. The compiler doesn't see a value that was left out of the list: it is called by its key.

A value that came in the data and isn't declared is an option too, called by its key, at the end of the order.

## Totals

`total` gives a column its total: over everything that is seen, and in the header of every group. How it is counted belongs to the field, and isn't a choice of the person.

**When the value lies in the elements of a list,** say where, or a group counts whole records. An order has pieces of work, each with a worker and a price. Grouped by the worker, "Anna" has to be the sum of what Anna did, and not of the orders she took part in:

```ts
workers: referenceListField({
	key: "id",
	label: "name",
	group: true,
	from: { list: "items", path: "worker.id" },
}),
price: numberField({ total: "sum", from: { list: "items", path: "price" } }),
```

`list` is a field of the item, so the projection has to take it, and `path` leads to the value inside an element: for a list of links, to the same key as `key`. A `list` that the item doesn't have is refused at once, and so is a total by a value that isn't a number. How the groups count: `node_modules/@verstat/dataset/docs/ordering.md`.

## The place in a table

| Option | What it is |
|---|---|
| `width` | The width in px |
| `grow` | The share of the free room; without it the width doesn't change |
| `minWidth` | A field with `grow` gets no narrower than this |
| `align` | `"start"`, `"center"` or `"end"` |
| `pinned` | `"start"` or `"end"`: the edge it sticks to when the table is scrolled sideways |

They are at the field so that everything about it is in one place. Whoever shows the records takes what they need: a map takes none of this.

## What the compiler checks

- A key that the item doesn't have, a factory that doesn't suit the value, a name in `key`, `search` or `label` that the value of the link doesn't have.
- `FieldLabels<typeof fields>` asks for a label of every field that is described, `EnumValueLabels` for one of every value of its enumerations, unless they come from `buildEnumOptions`, and `SortableField` lets through only the fields with `sort: true`.

For that the description keeps its exact type: don't write `AnyProjectionFields` at its declaration. Give the result of `compute` a type, or there is nothing to check against.
