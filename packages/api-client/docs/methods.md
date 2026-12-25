---
type: guide
description: How an entity gets a method beside reading, creating, changing and deleting — one change in each layer, a method of a subclass of ApiModule with its own address and its own type of an answer, its counterpart in the repository, and useReadRunner or useMutationRunner in the hook of the entity, with the same flags, cancelling and channel of errors — with a reading and a writing as examples, the reset when the owner changes, and a stub while the endpoint isn't there. Read before you add a total, a summary or an action of its own to an entity.
related: [node_modules/@verstat/api-client/docs/api-client.md, node_modules/@verstat/api-client/docs/reading-and-saving.md, node_modules/@verstat/api-client/docs/errors.md, node_modules/@verstat/api-client/docs/owner.md]
---

# A method of your own

Not every request reads, creates, changes or deletes a record. There are totals, summaries, maps from an `id` to a value; and there are actions that change a record and aren't an edit of its fields, such as sending an order, with an endpoint and a permission of their own. Such a method is one change in each layer, and it comes out of the same hook as the rest.

## 1. The request

A subclass of `ApiModule` gets the method, with its address and its type. It needs no constructor of its own.

```ts
import { ApiModule, type RequestOptions } from "@verstat/api-client";
import { orderModel } from "@acme/domain";
import type { CompanyOwner } from "../../company";

/** What each customer has ordered in all: a map from the id of a customer to an amount. */
export type OrderTotals = Record<string, string>;

export class OrdersApi extends ApiModule<typeof orderModel, CompanyOwner> {
	getTotals(owner: CompanyOwner, customerIds: string[], options?: RequestOptions) {
		return this.apiClient.query<OrderTotals>(
			`${this.buildUrl(owner)}/totals`,
			{ customerIds },
			options,
		);
	}

	send(owner: CompanyOwner, orderId: string) {
		return this.apiClient.post<{ success: true }>(
			`${this.buildUrl({ ...owner, entityId: orderId })}/send`,
			{},
		);
	}
}
```

- **Read with parameters by `query`, and not by `get`:** they go as a body of JSON, and an array stays an array. In an address it would be joined by commas.
- The type of the answer doesn't have to be a model: such data have a form of their own.
- `this.apiClient` is the client at the moment of the request. Don't keep it in a field.

## 2. The repository

It hands the method over, and opens the envelope. `mapEntity` isn't used: these aren't records.

```ts
import { ApiModule, BaseRepository, type RepositoryRequestOptions } from "@verstat/api-client";

export class OrdersRepository extends BaseRepository<typeof orderModel, CompanyOwner> {
	// the base knows its module only as an ApiModule, without the methods of OrdersApi
	private readonly api: OrdersApi;

	constructor(api: OrdersApi) {
		super(api);
		this.api = api;
	}

	async getTotals(owner: CompanyOwner, customerIds: string[], options?: RepositoryRequestOptions) {
		return (await this.api.getTotals(owner, customerIds, options)).data;
	}

	async send(owner: CompanyOwner, orderId: string) {
		return (await this.api.send(owner, orderId)).data;
	}
}

export const ordersRepository = new OrdersRepository(new OrdersApi(orderModel, companyPlace));
```

## 3. The hook

`useReadRunner` for a method that reads, `useMutationRunner` for one that writes. They give the flags, the cancelling and the channel of errors that the usual methods have, so don't keep a `useState` of loading beside them.

```ts
import { useEntity, useMutationRunner, useReadRunner, useResetOnKeyChange } from "@verstat/api-client";
import { Collection } from "@acme/domain";
import { useCallback } from "react";

const NO_TOTALS: OrderTotals = {};

export function useOrders() {
	const base = useEntity(ordersRepository);
	const companyId = companyPlace.useOwner()?.companyId;

	const totals = useReadRunner<OrderTotals>(NO_TOTALS, Collection.Orders, "custom");
	const { run: runTotals, reset: resetTotals } = totals;

	const getTotals = useCallback(
		async (customerIds: string[]) =>
			companyId
				? runTotals((signal) => ordersRepository.getTotals({ companyId }, customerIds, { signal }))
				: null,
		[companyId, runTotals],
	);

	const sending = useMutationRunner(Collection.Orders);
	const { run: runSending, reset: resetSending } = sending;

	const send = useCallback(
		async (orderId: string) =>
			companyId
				? runSending("update", () => ordersRepository.send({ companyId }, orderId))
				: null,
		[companyId, runSending],
	);

	// another company, other totals
	useResetOnKeyChange(companyId ?? null, () => {
		resetTotals();
		resetSending();
	});

	return {
		...base,
		totals: totals.data,
		isLoadingTotals: totals.isLoading,
		getTotals,
		send,
		isSending: sending.flags.isUpdating,
	};
}
```

- **`run` of a reading** gives the signal, returns the result and puts it into `data`; a newer call cancels the one before it. `null` means that it failed or was cancelled.
- **`run` of a writing** always resolves: `null` means a failure, and the reason is in `error` and in the channel. Its first argument is the flag it raises. Choose it by the meaning, and not by the method of HTTP: to send an order is an `update`.
- **Don't take `useReadRunner` for a writing.** It cancels the one before it, and tells the channel that a reading has failed.
- **Clear what you hold when the owner changes,** by `useResetOnKeyChange`: `useEntity` does it for its own records alone. It clears during the render, so the totals of one company are never drawn under another, and a reading on its way is cancelled. An effect would be a frame late. The key is a string: when the method belongs to a parent too, put both into it, such as `` `${companyId}/${orderId}` ``.
- **Wrap the method into `useCallback`,** or an effect that depends on it never stops.
- The screen puts the result together with the records by their `id`, `totals[order.customerId]`, and reads again after a writing, as after any other.

## While the endpoint isn't there

Put the stub into the class of step 1 and nowhere else. The repository, the hook and the screen are written as for the real method, and when the endpoint comes, one body changes. The stub has to obey `options.signal`, and to throw when it is cancelled, or it checks something that won't be so with a server.
