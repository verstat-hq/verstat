import { type AnyModel, ErrorCode, type ValidationErrorDetail } from "@verstat/contract";
import { useCallback, useMemo } from "react";
import {
	ApiError,
	type InferCreate,
	type InferEntity,
	type InferPatch,
	type InferQuery,
	type ListIds,
} from "../api/index.js";
import type { BaseRepository } from "../repositories/index.js";
import { useMutationRunner, useReadRunner, useResetOnKeyChange } from "./lifecycle.js";

export interface UseEntityOptions<TOwner extends object> {
	/**
	 * The parent of a nested collection; a flat one doesn't need it. It is a part of the **address**,
	 * and not a filter: it says which collection is read, and not what is picked from it. So it is an
	 * option of the hook, and not a parameter of a method.
	 */
	parentEntityId?: string;
	/** Another owner of the data instead of the one at this moment (`PlaceOf.useOwner`). */
	owner?: TOwner;
}

export interface UseEntityResult<M extends AnyModel> {
	// ─── what is held ───────────────────────────────────────────────────────────
	/** The last list that was read. Before the first `getList` it is empty. */
	items: InferEntity<M>[];
	/** The same list by `id`, to put entities together without a search. */
	itemsById: Map<string, InferEntity<M>>;
	/**
	 * The same list by its **natural key**, the field by which a record is known in another system
	 * (`naturalKey` of the model). Without such a key in the model, the map is empty.
	 *
	 * Records brought from another system are put together by it, since an `id` of ours doesn't
	 * outlive a new import. The name of the key is written once, in the model, and everybody who
	 * reads the list gets the map.
	 */
	itemsByNaturalKey: Map<string, InferEntity<M>>;
	/** The last record that was read. Before the first `getItem` it is `null`. */
	item: InferEntity<M> | null;

	// ─── reading: a screen chooses the moment and the parameters ────────────────
	/**
	 * Reads the list. The screen gathers the parameters and gives them here: the hook doesn't keep
	 * them, and never reads again because of them.
	 *
	 * The result is **returned**, and put into `items` as well: a new state isn't seen until the next
	 * render, so go on with what is returned. `null` means that the reading failed, was cancelled, or
	 * the owner of the data isn't known yet.
	 */
	getList: (params?: InferQuery<M>) => Promise<InferEntity<M>[] | null>;
	/** Reads one record by its `id`. It always asks the server, and gives the whole record. */
	getItem: (id: string) => Promise<InferEntity<M> | null>;

	// ─── writing ────────────────────────────────────────────────────────────────
	/** Creates. Nothing is read again after it: the screen does that. */
	create: (data: InferCreate<M>) => Promise<InferEntity<M> | null>;
	/** Changes a record by its `id`. Nothing is read again after it: the screen does that. */
	update: (id: string, data: InferPatch<M>) => Promise<InferEntity<M> | null>;
	/** Deletes by `id`, and clears `item` when it held this record. `false` means a failure. */
	remove: (id: string) => Promise<boolean>;

	// ─── flags ──────────────────────────────────────────────────────────────────
	/** `getList` is on its way. */
	isLoadingList: boolean;
	/** `getList` has succeeded at least once: it tells "there is nothing" from "not read yet". */
	isLoadedList: boolean;
	/** `getItem` is on its way. */
	isLoadingItem: boolean;
	/** `getItem` has succeeded at least once. */
	isLoadedItem: boolean;
	/** Either of the readings is on its way. */
	isLoading: boolean;
	/** A `create` called here is on its way. */
	isCreating: boolean;
	/** An `update` called here is on its way. */
	isUpdating: boolean;
	/** A `remove` called here is on its way. */
	isDeleting: boolean;
	/** Any writing is on its way. */
	isMutating: boolean;

	// ─── errors ─────────────────────────────────────────────────────────────────
	/**
	 * The error of the last reading. There is one for both of them: a screen has one place for "it
	 * couldn't be loaded", and when both fail, the second is in the channel all the same.
	 */
	error: ApiError | null;
	/** The same `error` by its fields, for the controls of a filter. */
	fieldErrors: ReadonlyMap<string, ValidationErrorDetail>;
	/** The error of the last writing. */
	mutationError: ApiError | null;
	/** The same `mutationError` by its fields, for the controls of a form. */
	mutationFieldErrors: ReadonlyMap<string, ValidationErrorDetail>;
	/** Clears the error of the writing. */
	resetMutation: () => void;
}

/** One empty list for every reset, so that a reset doesn't make a new one. */
const NO_ITEMS: never[] = [];

/**
 * The one door of an application to the data of a collection: it holds the records, and has the
 * methods to read and to save them. Nothing more: it doesn't know on which screen it is called.
 *
 * **It reads nothing by itself.** The screen chooses the moment: it sets its filters up, finds their
 * defaults, sometimes not at once, and only then calls `getList`.
 *
 * **The methods keep their references,** so they may stand among the dependencies of an effect. They
 * change exactly when the address does, that is the owner or the parent, and that is the signal to
 * read again: the effect of the screen runs by itself.
 *
 * **It reads nothing again after a writing.** The truth is on the server, so somebody has to; and it
 * is whoever shows the data: a screen that changed its own list calls `getList`, and a form tells
 * the screen above that something was saved. The hook doesn't remember the parameters of the last
 * reading.
 *
 * The hook of an entity on top of it is one line: `useOrders = () => useEntity(ordersRepository)`.
 */
export function useEntity<M extends AnyModel, TOwner extends object>(
	repository: BaseRepository<M, TOwner>,
	options: UseEntityOptions<TOwner> = {},
): UseEntityResult<M> {
	const current = repository.place.useOwner();
	const owner = options.owner ?? current;
	const { parentEntityId } = options;

	// The address: the owner and the parent. The parameters of a list aren't a part of it.
	const addressKey = owner ? JSON.stringify({ ...owner, parentEntityId }) : null;

	const listRead = useReadRunner<InferEntity<M>[]>(NO_ITEMS, repository.collection, "list");
	const itemRead = useReadRunner<InferEntity<M> | null>(null, repository.collection, "item");
	const mutation = useMutationRunner(repository.collection);
	const { run: runList, reset: resetList } = listRead;
	const { run: runItem, reset: resetItem, setData: setItem } = itemRead;
	const { run: runMutation, reset: resetMutation } = mutation;

	// The address has changed, and what was read doesn't belong to it. Nothing has to be read again
	// here: the methods get new references, and the effect of the screen runs by itself.
	useResetOnKeyChange(addressKey, () => {
		resetList();
		resetItem();
		resetMutation();
	});

	// The owner comes as a new object on every render, and means the same as `addressKey`. So the key
	// is the dependency, or the methods would get new references on every render.
	// biome-ignore lint/correctness/useExhaustiveDependencies: addressKey is the address as a string
	const address = useMemo(
		() =>
			owner
				? ({ ...owner, ...(parentEntityId ? { parentEntityId } : {}) } as ListIds<M, TOwner>)
				: null,
		[addressKey],
	);

	const getList = useCallback(
		async (params?: InferQuery<M>): Promise<InferEntity<M>[] | null> => {
			// The owner isn't known yet: an application that is still starting, and not an error.
			if (!address) return null;
			return runList(async (signal) => (await repository.getAll(address, params, { signal })).data);
		},
		[repository, address, runList],
	);

	const getItem = useCallback(
		async (id: string): Promise<InferEntity<M> | null> => {
			if (!address) return null;
			const ids = { ...address, entityId: id };
			return runItem(async (signal) => (await repository.getById(ids, { signal })).data);
		},
		[repository, address, runItem],
	);

	// It throws INSIDE a writing. A hook used where the owner isn't known is a mistake in the code of
	// the application, but it comes out the same way as a failure of the network, by the state and the
	// channel, and not as an exception that no screen expects.
	const requireAddress = useCallback((): ListIds<M, TOwner> => {
		if (!address) {
			throw new ApiError(
				ErrorCode.Internal,
				`The owner of "${repository.collection}" is not known here`,
			);
		}
		return address;
	}, [address, repository]);

	const create = useCallback(
		(data: InferCreate<M>): Promise<InferEntity<M> | null> =>
			runMutation("create", async () => {
				return (await repository.create(requireAddress(), data)).data;
			}),
		[repository, requireAddress, runMutation],
	);

	const update = useCallback(
		(id: string, data: InferPatch<M>): Promise<InferEntity<M> | null> =>
			runMutation("update", async () => {
				const ids = { ...requireAddress(), entityId: id };
				// The answer isn't put into the state: one record says nothing of the others, which the
				// change may have touched, nor whether it still fits the filter of the list.
				return (await repository.update(ids, data)).data;
			}),
		[repository, requireAddress, runMutation],
	);

	const remove = useCallback(
		async (id: string): Promise<boolean> => {
			const done = await runMutation("delete", async () => {
				await repository.delete({ ...requireAddress(), entityId: id });
				// A deleted record can't be read again, so it is cleared here, if it is the one that is
				// held. The state itself is asked, and not a memory of what was read: the hook has no
				// such memory, and the reference of `remove` has to stay the same.
				setItem((current) =>
					current !== null && (current as { id: string }).id === id ? null : current,
				);
				return true as const;
			});
			return done === true;
		},
		[repository, requireAddress, setItem, runMutation],
	);

	// The map comes from the list: it is no state of its own.
	const itemsById = useMemo(() => {
		const map = new Map<string, InferEntity<M>>();
		for (const entity of listRead.data) {
			map.set((entity as { id: string }).id, entity);
		}
		return map;
	}, [listRead.data]);

	// The second map, by the natural key, only when the model declares one.
	//
	// Two records with one key aren't looked for, on purpose: such a key is declared only on a field
	// whose uniqueness the database holds. A check in a render would bring down a whole screen for
	// one link.
	const naturalKey = repository.naturalKey;
	const itemsByNaturalKey = useMemo(() => {
		const map = new Map<string, InferEntity<M>>();
		if (naturalKey === undefined) return map;

		for (const entity of listRead.data) {
			const value = (entity as Record<string, unknown>)[naturalKey];
			// A record with an empty key can't be found by it, and would only take a place in the map.
			if (typeof value === "string" && value !== "") map.set(value, entity);
		}
		return map;
	}, [listRead.data, naturalKey]);

	return {
		items: listRead.data,
		itemsById,
		itemsByNaturalKey,
		item: itemRead.data,
		getList,
		getItem,
		create,
		update,
		remove,
		isLoadingList: listRead.isLoading,
		isLoadedList: listRead.isLoaded,
		isLoadingItem: itemRead.isLoading,
		isLoadedItem: itemRead.isLoaded,
		isLoading: listRead.isLoading || itemRead.isLoading,
		...mutation.flags,
		error: itemRead.error ?? listRead.error,
		fieldErrors: itemRead.error ? itemRead.fieldErrors : listRead.fieldErrors,
		mutationError: mutation.error,
		mutationFieldErrors: mutation.fieldErrors,
		resetMutation,
	};
}
