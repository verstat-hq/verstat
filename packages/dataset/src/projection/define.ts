import type { InferEntity } from "@verstat/api-client";
import type { AnyModel } from "@verstat/contract";
import type {
	ByIdLookup,
	ByKeyLookup,
	ByNaturalKeyLookup,
	ByUniqueKeyLookup,
	LookupDeclaration,
	LookupKey,
	QueryByUniqueKeyLookup,
} from "./types.js";

/**
 * A lookup whose key of the link lies **on our side**: the record has the identifier of another
 * entity. The index is `itemsById` of the hook, and there is nothing to build.
 */
export function byId<M extends AnyModel>(model: M): ByIdLookup<M> {
	return { strategy: "byId", model };
}

/**
 * A lookup whose key of the link lies **on its own side**: its records have a link to ours. The
 * engine groups it once by the field named, and after that it takes one step again.
 */
export function byKey<M extends AnyModel>(model: M, key: LookupKey<M>): ByKeyLookup<M> {
	return { strategy: "byKey", model, key };
}

/**
 * The same as [`byKey`](#byKey), but the key is **unique**, so the value is one record, and not a
 * group.
 *
 * Records that came from another system are often linked one to one by a key of that system, and
 * with `byKey` every such projection would write `.get(id)?.[0]`. "The first of" by a unique key is
 * no choice: it is silent when there is one record, and when there are two.
 *
 * Two records with one such key are an error of the data, and the engine says so instead of taking
 * whichever came first.
 */
export function byUniqueKey<M extends AnyModel>(model: M, key: LookupKey<M>): ByUniqueKeyLookup<M> {
	return { strategy: "byUniqueKey", model, key };
}

/**
 * A lookup linked by its **natural key**, the one that tells its records apart outside this
 * database. The field isn't named: the model knows it, by `naturalKey`.
 *
 * It is the main link of data that is copied from another system: there `id` doesn't outlive a new
 * copy, and every projection, select and preview would repeat the name of one field that only the
 * running code checks.
 *
 * The engine doesn't build the index: the hook of the entity keeps it, so there is one for the
 * lookup, and not one for each projection, and it changes together with the data.
 *
 * The types let a model without a natural key in. The building refuses it then, and names the
 * lookup: an empty index would leave every record without its link, with no error.
 */
export function byNaturalKey<M extends AnyModel>(model: M): ByNaturalKeyLookup<M> {
	return { strategy: "byNaturalKey", model };
}

/**
 * A lookup **from a query, and not from a model**, by a unique key: the type of its record is named
 * by the parameter, and the key is checked by it.
 *
 * ```ts
 * states: queryByUniqueKey<DeviceState>("deviceId"),
 * ```
 *
 * It is an exception, and not a second way to declare a link: only for data that isn't an entity,
 * such as a live state or what the server counts. The engine builds the index itself, as for
 * `byUniqueKey`, and refuses two records with one key in the same way.
 */
export function queryByUniqueKey<TRecord>(
	key: keyof TRecord & string,
): QueryByUniqueKeyLookup<TRecord> {
	return { strategy: "queryByUniqueKey", key };
}

/**
 * An empty set of lookups, as the default of the generic.
 *
 * Not `Record<string, never>`: such a default wins over what is inferred from the object given, and
 * the whole `derived` becomes `never`, with every `compute` in it, whose arguments become an
 * implicit `any`.
 */
type EmptyRecord = Record<never, never>;

/** What `compute` gets as its second argument: the declared lookups, already indexed. */
export type LookupValues<TLookups extends Record<string, LookupDeclaration>> = {
	[K in keyof TLookups]: TLookups[K] extends QueryByUniqueKeyLookup<infer R>
		? ReadonlyMap<string, R>
		: TLookups[K] extends ByIdLookup<infer M>
			? ReadonlyMap<string, InferEntity<M>>
			: TLookups[K] extends ByNaturalKeyLookup<infer M>
				? ReadonlyMap<string, InferEntity<M>>
				: TLookups[K] extends ByUniqueKeyLookup<infer M>
					? ReadonlyMap<string, InferEntity<M>>
					: TLookups[K] extends ByKeyLookup<infer M>
						? ReadonlyMap<string, InferEntity<M>[]>
						: never;
};

/**
 * A derived field, what the model doesn't have: a link, a count of related records, one of them
 * chosen, a text put together.
 *
 * **The engine answers for the index, and `compute` for the choice.** There is no "the last of" or
 * "how many" built in: `compute` gets a group that is ready, and the author of the projection takes
 * from it what they need by an ordinary function.
 *
 * There is no type here: the description of the fields names it, by the factory of a field. Only
 * what filters and searches needs the type, and declared in two places it would part.
 */
export interface DerivedField<TRow, TLookups, TValue> {
	compute: (row: TRow, lookups: TLookups) => TValue;
}

/**
 * The part of a description that is written by the second call: what an item is made of.
 *
 * What is filtered and searched isn't declared here: that is the description of the fields of one
 * component, `defineFields`. A projection is one for many: a select, a file and a second table take
 * the same set, and the search of one need not be the search of another.
 */
export interface ProjectionShape<
	M extends AnyModel,
	TLookups extends Record<string, LookupDeclaration>,
	TFrom extends readonly (keyof InferEntity<M> & string)[],
	TDerived extends Record<string, DerivedField<InferEntity<M>, LookupValues<TLookups>, unknown>>,
> {
	/** The fields of the model that go into the projection as they are. */
	from: TFrom;
	/**
	 * The derived fields.
	 *
	 * The key is required even when there are none: `derived: {}`. It can't be made optional: an
	 * optional property gets a default of its type, the default wins over what is inferred, and the
	 * arguments of every `compute` become `any` with no word about it. The check that the description
	 * is typed for would be gone.
	 */
	derived: TDerived;
}

export interface ProjectionSpec<
	M extends AnyModel,
	TLookups extends Record<string, LookupDeclaration>,
	TFrom extends readonly (keyof InferEntity<M> & string)[],
	TDerived extends Record<string, DerivedField<InferEntity<M>, LookupValues<TLookups>, unknown>>,
> extends ProjectionShape<M, TLookups, TFrom, TDerived> {
	model: M;
	/** The lookups. Empty means that nothing is joined, and that is allowed. */
	lookups: TLookups;
}

/** The field of the package's own with the text for the search. It is in lower case already. */
export const SEARCH_FIELD = "__search";

/**
 * An item: its identifier, the fields of the model, the derived ones and the text for the search.
 *
 * The type is inferred from the description, and not declared beside it: a second description would
 * part from the first with no error.
 */
export type ProjectionItem<
	M extends AnyModel,
	TFrom extends readonly (keyof InferEntity<M> & string)[],
	TDerived extends Record<string, DerivedField<never, never, unknown>>,
> = { id: string } & ProjectionValues<M, TFrom, TDerived> & { [SEARCH_FIELD]: string };

/**
 * What an item says: the fields of the model and the derived ones, without those of the package's
 * own.
 *
 * It stands apart from [`ProjectionItem`](#ProjectionItem) since the description of the fields
 * looks at it: there is no use in describing `id` or the text for the search, and keys that don't
 * belong would fill the hints of the editor.
 */
export type ProjectionValues<
	M extends AnyModel,
	TFrom extends readonly (keyof InferEntity<M> & string)[],
	TDerived extends Record<string, DerivedField<never, never, unknown>>,
> = Pick<InferEntity<M>, TFrom[number]> & {
	[K in keyof TDerived]: TDerived[K] extends DerivedField<never, never, infer V> ? V : never;
};

/**
 * Describes a projection: what to take from a record, and what to join it with.
 *
 * The function does nothing but keep the types; the work is in [`buildProjection`](./build.ts).
 * What it gives is the inference: `compute` gets **typed** lookups, and the type of an item comes
 * out of `from` and `derived`.
 *
 * **There are two calls, and not for beauty.** The first declares the model and the lookups, and
 * the second what an item is made of. By one call the inference doesn't work: the type of `derived`
 * depends on the type of `lookups`, and both are inferred at once, so TypeScript gives up and makes
 * the arguments of every `compute` an implicit `any`. That takes away the very check the
 * description is typed for.
 *
 * ```ts
 * export const bookProjection = defineProjection(bookModel, {
 *   authors: byId(authorModel),
 *   copies: byKey(copyModel, "bookId"),
 * })({
 *   from: ["title", "pages"],
 *   derived: {
 *     author: { compute: (book, { authors }) => … },
 *   },
 * });
 * ```
 *
 * What of it is filtered and searched is declared by the component that shows it, by
 * [`defineFields`](./fields.ts).
 */
export function defineProjection<
	M extends AnyModel,
	TLookups extends Record<string, LookupDeclaration> = EmptyRecord,
>(model: M, lookups?: TLookups) {
	return <
		const TFrom extends readonly (keyof InferEntity<M> & string)[],
		TDerived extends Record<string, DerivedField<InferEntity<M>, LookupValues<TLookups>, unknown>>,
	>(
		shape: ProjectionShape<M, TLookups, TFrom, TDerived>,
	): ProjectionSpec<M, TLookups, TFrom, TDerived> => ({
		model,
		lookups: (lookups ?? {}) as TLookups,
		...shape,
	});
}

/** Any description of a projection, for the places that need no exact types. */
export interface AnyProjection {
	model: AnyModel;
	lookups: Record<string, LookupDeclaration>;
	from: readonly string[];
	derived?: Record<string, DerivedField<never, never, unknown>>;
}
