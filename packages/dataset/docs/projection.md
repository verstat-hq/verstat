---
type: guide
description: The projection — records joined with those they link to. How it is declared by defineProjection in two calls, the five kinds of lookups and which one a link asks for, derived fields and what to put into them, useProjection with the hooks of the entities and how its error is read together with isReady, when it is built anew, buildProjection without React, and what facets and the index of the groups hold. Read before you declare a projection, or when a link, an option or a count comes out empty.
related: [node_modules/@verstat/dataset/docs/dataset.md, node_modules/@verstat/dataset/docs/fields.md, node_modules/@verstat/dataset/docs/own-view.md, node_modules/@verstat/contract/docs/models.md, node_modules/@verstat/api-client/docs/reading-and-saving.md]
---

# The projection

A record knows the identifier of its customer, and a person wants the name. A projection says once what an item of the screen is made of: which fields it takes from the model, and what it adds to them out of other collections. A table, a board, a select and a file take the same one.

```ts
// entities/order/order.projection.ts
import { byId, byKey, defineProjection } from "@verstat/dataset";
import { moneyToMinor } from "@verstat/values";
import { customerModel, orderModel, paymentModel } from "@acme/domain";

export const orderProjection = defineProjection(orderModel, {
	customers: byId(customerModel),
	payments: byKey(paymentModel, "orderId"),
})({
	from: ["number", "status", "acceptedAt"],
	derived: {
		customer: {
			compute: (order, { customers }) => customers.get(order.customerId) ?? null,
		},
		paymentsCount: {
			compute: (order, { payments }) => payments.get(order.id)?.length ?? 0,
		},
		// Money is a string: as a number it can be sorted and totalled.
		price: {
			compute: (order): number | null => {
				const minor = moneyToMinor(order.price);
				return minor === null ? null : minor / 100;
			},
		},
	},
});
```

There are as many items as records, whatever is joined to them: a list of payments, their number and the last of them are all values of one item. An item always has `id`.

**There are two calls, and `derived` is required,** `derived: {}` when there is nothing to add. In one call, or with an optional `derived`, TypeScript gives up on the types of `compute` and makes its arguments `any`, without an error.

## The lookups

A lookup is a collection that records are joined with. The kind says where the key of the link lies:

| The link | Declaration | What `compute` gets |
|---|---|---|
| The record holds the `id` of the other one | `byId(model)` | `Map<id, record>` |
| The record holds the key that the other one has in another system, `naturalKey` of its model | `byNaturalKey(model)` | `Map<key, record>` |
| The record holds another unique field of the other one | `byUniqueKey(model, "code")` | `Map<code, record>` |
| The other ones hold the `id` of the record, several for one | `byKey(model, "orderId")` | `Map<id, record[]>` |
| The other set isn't an entity: a live state, a count made by the server | `queryByUniqueKey<DeviceState>("deviceId")` | `Map<deviceId, DeviceState>` |

- **The names are checked by the compiler:** a field renamed in a model breaks the projections that use it.
- **A key is a string.** A record of a lookup whose key is anything else is left out of the index.
- Two records with one unique key are refused, with the name of the lookup and the value: "whichever came first" is right only until the day it is the wrong one. `byNaturalKey` of a model that declares no `naturalKey` is refused as well.
- Data that has a model doesn't come by `queryByUniqueKey`: it is read by the hook of its entity.

## The derived fields

`compute` is an ordinary function, and the choice is made in it: the last review, the number of payments, a name put together.

- **Name the type of the result** when it isn't clear from the code. A value of the type `unknown` can't be described as a field.
- **Put into a link what the screen needs, and not the whole record.** The value of a link goes whole into the options of its filter, so forty fields of a customer make each option forty times heavier: `{ id, name, phone }`.
- **Leave a value raw,** a number and not a text with a currency. The lines that are seen are formatted when they are drawn; ten thousand formatted beforehand are slower, and can't be sorted.
- **Empty is `null`,** `undefined` or a list with no elements. A zero is a value.
- A failure inside `compute` isn't swallowed. It becomes a `ProjectionComputeError` with the name of the field and the identifier of the record, and nothing is shown.

## In a component

```tsx
const orders = useOrders();
const customers = useCustomers();
const payments = usePayments();

const { items, facets, groupIndex, isReady, error } = useProjection(
	orderProjection,
	{ source: orders, lookups: { customers, payments } },
	orderListFields,
);
```

The hooks themselves are given, without taking them apart. The projection reads nothing by itself: whoever shows it names `getList` of each in `loadData`, that of `useLoader`, `node_modules/@verstat/dataset/docs/global-filters.md`, or that of a collection. The third argument is the description of the fields, `node_modules/@verstat/dataset/docs/fields.md`; without it there are items, but no options and nothing to search.

**Read `error` together with `isReady`:**

| `isReady` | `error` | What to show |
|---|---|---|
| `false` | `null` | It is read: a place for the records, and not "nothing here" |
| `false` | is there | It couldn't be read: `LoadFailed` |
| `true` | `null` | The records |
| `true` | is there | The former records, all of them, and that they couldn't be read again |

Until every lookup has come `isReady` is `false`: a half-built list can't be told from one with no links. A refusal by a permission, a 403, takes the former records away too, `isForbidden(error)`: the person may not see them any more.

**It is built anew when a reference changes:** the lists of the hooks, the projection or the description of the fields. So call `defineProjection` and `defineFields` outside of a component, and keep what they give as constants of a module. Called inside of one, they give something new at every render, and all the items are built every time. With the few records of a developer it isn't seen.

`buildProjection(projection, { source, lookups }, fields)` does the same without React: for a test, or for a file on a server.

## What is gathered for the filters

`facets` holds the options of every field with a filter, `groupIndex` those of every field with a grouping. A key is always there, with no data too.

```js
facets.customer;
// {
//   kind: "options",
//   options: [{ key: "c-1", value: { id: "c-1", name: "Anna" }, count: 6 }, …],
//   members: { offsets, slots, slotCount },
// }
```

- `options` are the values that occur, in the order they were met. The value is the whole of what the projection put there; the label is found by `variantLabelOf`.
- `count` is how many records have the option. A record with an empty value is counted in none, and one with a list of links in several, so the counts don't add up to the number of records.
- `members` says which options each record has, by its place in `items`. The filters and the groups read these numbers, and not the records, so a count and the result of choosing the option can't differ. They are right only for the `items` they came with.
