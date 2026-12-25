---
type: guide
description: The way of a record from a screen to the server and back with useEntity — who starts a reading and with which parameters, what the hook gives and which state of a screen each flag means, nested collections, going on with what a method returned, saving and who reads again after it, why the answer of a writing isn't put into the list, the fields counted in the browser, the maps by id and by the key of another system, and useDataKey for components that serve any owner. Read before you write a screen or a form that reads or saves records.
related: [node_modules/@verstat/api-client/docs/api-client.md, node_modules/@verstat/api-client/docs/errors.md, node_modules/@verstat/api-client/docs/owner.md, node_modules/@verstat/api-client/docs/methods.md, node_modules/@verstat/contract/docs/models.md]
---

# Reading and saving records

## Reading a list

```tsx
import { useEffect } from "react";
import { useOrders } from "../entities/orders/data";

export function OrdersScreen({ dateFrom, dateTo }: { dateFrom: string; dateTo: string }) {
	const { items, isLoadedList, error, getList } = useOrders();

	useEffect(() => {
		void getList({ dateFrom, dateTo });
	}, [getList, dateFrom, dateTo]);

	if (error) return <LoadingFailed code={error.code} onRetry={() => void getList({ dateFrom, dateTo })} />;
	if (!isLoadedList) return <Skeleton />;
	if (items.length === 0) return <NothingYet />;
	return <OrdersTable orders={items} />;
}
```

What happens on the way:

1. **The screen calls `getList`.** Nothing is read by itself, not even a catalog without parameters: a screen may have to find the defaults of its filters first. The hook doesn't keep the parameters.
2. **The hook** asks the place of the collection for the owner of the data. When the owner isn't known yet, `getList` returns `null` and sends nothing: an application that is still starting, and not an error.
3. It cancels the reading that is still on its way, and raises `isLoadingList`.
4. **The API module** puts the address together, `/api/companies/7/orders`, and takes the method from the model: `GET` for a catalog and for a child, `QUERY` with the parameters as a body of JSON for the others.
5. **The client** sends the request and gives the answer, `{ data, meta }`, or throws.
6. **The repository** puts every record through `mapEntity`, when there is one.
7. **The hook** puts the records into `items` and returns them.

`getList` is called again when a parameter changes. It is called again too when the owner or the parent changes: the methods of the hook keep their references, so they may stand among the dependencies of an effect, and get new ones exactly when the address does.

In the strict mode of React, in development, an effect runs twice: the first reading is cancelled, and the second is the one that counts.

## What the hook gives

| | |
|---|---|
| The records | `items`, `itemsById`, `itemsByNaturalKey`, `item` |
| Reading | `getList(params?)`, `getItem(id)` |
| Saving | `create(data)`, `update(id, data)`, `remove(id)` |
| The flags of reading | `isLoadingList`, `isLoadedList`, `isLoadingItem`, `isLoadedItem`, and `isLoading`, either of the two |
| The flags of saving | `isCreating`, `isUpdating`, `isDeleting`, and `isMutating`, any of the three |
| Errors | `error`, `fieldErrors` of a reading; `mutationError`, `mutationFieldErrors`, `resetMutation` of a saving |

The state of a screen comes from them:

| The state | What to show |
|---|---|
| `!isLoadedList && !error` | a skeleton: nothing has been read yet |
| `error` | the reason, and a button to try again |
| `isLoadedList && items.length === 0` | there is nothing |
| otherwise | the list; while `isLoadingList` is up, the former one is still there |

A reading that fails leaves the former records in `items`, so a screen may show them beside the error.

`getItem` always asks the server, and gives the whole record. There is no reading for a preview and another for a card: which fields are shown is a matter of the screen.

## Go on with what was returned

A new state isn't seen until the next render, so right after `await getList()` the variable `items` still holds the former list. Go on with the value:

```ts
const orders = await getList({ dateFrom, dateTo });
if (orders) await getTotals(orders.map((order) => order.customerId));
```

`null` means that there is nothing to go on with: the reading failed, was cancelled by a newer one, or the owner isn't known yet.

## A nested collection

The parent is a part of the address, so it is an option of the hook, and not a parameter of a method:

```ts
export const useOrderLines = (orderId: string) =>
	useEntity(orderLinesRepository, { parentEntityId: orderId });
```

Mount the component that uses it when the parent is known. The compiler doesn't ask for `parentEntityId` in the options of the hook: a nested collection read without it gives the error `INTERNAL_ERROR`, "`parentEntityId` is required", and sends nothing.

## Saving

```tsx
const { create, update, isCreating, mutationFieldErrors } = useOrders();

async function submit(values: NewOrder) {
	const saved = await create(values);
	if (saved) onSaved();
}
```

- **Nothing is thrown.** `create` and `update` give the record or `null`, `remove` gives `true` or `false`, and the reason of a failure is in `mutationError` and in the channel of errors. So a screen needs no `try`, and has to look at what came back: a form that is cleared without the check loses what a person typed.
- **An error of a field** is in `mutationFieldErrors`, by the name of the field: `node_modules/@verstat/api-client/docs/errors.md`.
- **Each kind has its own flag,** so a deletion doesn't switch the button of saving off.
- **A body holds what a form gave.** The fields of `mapEntity` are taken out of it, so a record may be spread into it.
- **A read-only model,** `readonly: true`, refuses every writing before a request, with the error `INTERNAL_ERROR`.

## Whoever shows the data reads again

**After a saving the hook reads nothing by itself.** A screen that changed its own list calls `getList` again; a form or a preview tells the screen above that something was saved, and that one reads. `remove` clears `item` when it held the deleted record, and leaves `items` alone.

Don't put the answer of a saving into the list by hand, and don't change the list before the server has answered. The answer tells of one record and nothing of the rest: while a person had the form open, a colleague may have changed the next record, deleted a third, or added one that fits the filter; and the record itself may fit the filter no longer. One more request removes all of that.

A preview, a card and a form take an identifier and read the record themselves. Then the same one opens from a list, from a search and from a link.

## Fields counted in the browser

What several screens count from a record, such as a title for a choice, is counted once, in the repository:

```ts
import { ApiModule, BaseRepository, COMPUTED_KEY, type Computed, type InferEntity } from "@verstat/api-client";

type Customer = InferEntity<typeof customerModel>;
type CustomerView = Customer & Computed<{ title: string }>;

const withTitle = (customer: Customer): CustomerView => ({
	...customer,
	[COMPUTED_KEY]: { title: [customer.firstName, customer.lastName].filter(Boolean).join(" ") },
});

const customersRepository = new CustomersRepository(new ApiModule(customerModel, companyPlace), {
	mapEntity: withTitle,
});
```

- Every record that leaves the repository goes through `mapEntity`, read or just saved.
- All that is counted lies under one key, `COMPUTED_KEY`, and the repository takes it out of every body.
- The type of `items` stays that of the model. Give the counted fields out with their type in the hook of the entity, such as `items as CustomerView[]`.
- What belongs to the wire isn't done here: a date is converted, if at all, in the client, the same way in a body and in an answer.

## Putting entities together

An answer holds the identifiers of other records, and not the records. A screen reads both collections, and finds one by the other:

```ts
const customer = customers.itemsById.get(order.customerId);
```

`itemsByNaturalKey` is the same map by the key that the model declares in `naturalKey`, the one by which a record is known in another system. Without a declared key it is empty.

## A component that serves any owner

A hook of an entity follows the owner by itself. A common component that is given a loader, and doesn't know whose the data are, takes `useDataKey` among its dependencies: the string changes when the owner does.

```tsx
<DataKeyProvider value={companyId}>{children}</DataKeyProvider>
```

```ts
const dataKey = useDataKey();
// biome-ignore lint/correctness/useExhaustiveDependencies: dataKey is the reason to load again
useEffect(() => void load(), [dataKey, load]);
```

Whoever knows an owner wraps the tree into `DataKeyProvider`. The keys of nested providers add up, so each one needs to know nothing of the others. The key is compared, and never parsed.
