import type { InferEntity } from "@verstat/api-client";
import type { AnyModel } from "@verstat/contract";

/**
 * The type of a value in a projection.
 *
 * **A list of its own, and not the kinds of controls of a form.** The two look alike, and nothing
 * makes them stay so: what shows records has tasks of its own, such as a list of links in one
 * field. Tied together, they would have to change together.
 *
 * The type is named by the description of the fields, by the factory of a field such as `textField`
 * or `referenceField`, and not by the projection. It is **the type of an attribute, what lies in a
 * record**, and not the type of a filter: one attribute may have several filters, and the registry
 * of the types of filters, `local-filters/types/`, says which apply. How to show the value is
 * decided by whoever shows it.
 */
export enum FieldType {
	/** A text. It can be searched. */
	Text = "text",
	/** A number. */
	Number = "number",
	/** A calendar date or a moment, as an ISO string. */
	Date = "date",
	/** Yes or no. */
	Boolean = "boolean",
	/** A value of an enumeration. */
	Enum = "enum",
	/** A link: the object that the projection put there. */
	Reference = "reference",
	/** A list of links, many to many. */
	ReferenceList = "referenceList",
}

/* ================================
 * Facets
 * ================================ */

/**
 * An option of a filter: what makes it unique, what it is, and how many records have it.
 *
 * **There is no label here.** `value` carries the value itself; for a link it is the whole object
 * that the projection put there, with all of its fields. What to show a person and what to give
 * when it is chosen is decided by whoever draws the filter. The engine doesn't need to know it.
 *
 * `key` isn't the identifier of an entity but **what makes the option unique**: that by which the
 * engine told one option from another.
 */
export interface FacetOption {
	key: string;
	value: unknown;
	count: number;
}

/**
 * What the engine can gather for a filter from what was read.
 *
 * Which kind is needed is said by **the type of the filter**, and not by the type of the attribute:
 * the engine asks the registry of types. There are as many kinds as the types need, and a new one
 * comes together with a type that these aren't enough for.
 */
export enum FacetKind {
	/** The options that occur, with their numbers. */
	Options = "options",
	/** Two numbers: how many "yes", and how many "no". */
	Boolean = "boolean",
}

/**
 * Which record has which options of one field: an index, made when the projection is built.
 *
 * The record number `i`, by its place in `items`, has its options in `slots[offsets[i] .. offsets[i
 * + 1])`: one or none for a link and for yes or no, as many as there are elements for a list of
 * links.
 *
 * **What it is for.** The numbers beside the options are counted anew on every action of a person.
 * To read the objects of the records for that, take their keys and look them up in a `Map` costs
 * several times more than a walk over numbers that are ready. The choice in a filter is checked by
 * the same index: "the record passes" and "the record has this option" read the same numbers, so
 * the number beside an option and the result of choosing it can't part.
 *
 * The index goes by places, so it is right only for the `items` it was built with. They never
 * change, and everything after the projection starts from them.
 *
 * **A record with no value** has no options here. For a filter, the local filters keep such records
 * under the number `slotCount`, next after the last option, so "Not specified" is chosen and
 * counted in the same walk as the other options. Neither the building nor the grouping needs that
 * number: a group of the records with no value is made there separately.
 */
export interface FacetMembers {
	/**
	 * Where the options of each record start in `slots`; longer by one than the number of records.
	 */
	offsets: Uint32Array;
	/** The numbers of the options in a row, record after record. */
	slots: Uint32Array;
	/**
	 * How many options the field has: the length of the array of numbers when they are counted anew.
	 */
	slotCount: number;
}

/**
 * A record with an empty value gets into no option.
 *
 * The number of an option in `members` is its place in `options`.
 */
export interface OptionsFacet {
	kind: FacetKind.Options;
	options: FacetOption[];
	members: FacetMembers;
}

/** The numbers of the two options of yes or no in `members`. */
export const BOOLEAN_TRUE_SLOT = 0;
export const BOOLEAN_FALSE_SLOT = 1;

/** A record with an empty value is counted neither as "yes" nor as "no". */
export interface BooleanFacet {
	kind: FacetKind.Boolean;
	trueCount: number;
	falseCount: number;
	members: FacetMembers;
}

export type Facet = OptionsFacet | BooleanFacet;

/**
 * The options of the filters, by every field declared. A key is always there, also when there is no
 * data.
 */
export type Facets = Record<string, Facet>;

/* ================================
 * What goes in
 * ================================ */

/**
 * What the engine needs from the hook of an entity: the data, and whether it is ready.
 *
 * The form is that of `useEntity`, so the hook itself is given to the engine, without laying it out
 * by fields at every call.
 */
export interface SourceInput<T> {
	items: readonly T[];
	isLoadedList: boolean;
	error: unknown;
}

/**
 * The same with the indexes ready: `useEntity` already keeps them.
 *
 * The engine doesn't build them: an index that lives beside the data goes stale together with it,
 * and serves not only a projection but a select and a preview too.
 */
export interface LookupInput<T> extends SourceInput<T> {
	itemsById: ReadonlyMap<string, T>;
	itemsByNaturalKey: ReadonlyMap<string, T>;
}

/**
 * The declaration of a lookup, a set of records that others are joined with.
 *
 * There is **one kind** of lookups, and only the way they are indexed differs. It isn't about which
 * one is the parent: the difference is where the key of the link lies. A book has `tagIds`, so its
 * tags are taken by `id`. A book knows nothing of its copies: it is a copy that has `bookId`, so
 * that set is indexed by its own field, or the answer to "how many copies has the book" would cost
 * a walk over all of them at every row.
 */
export interface ByIdLookup<M extends AnyModel = AnyModel> {
	strategy: "byId";
	model: M;
}

export interface ByKeyLookup<M extends AnyModel = AnyModel> {
	strategy: "byKey";
	model: M;
	/**
	 * The field of the lookup that holds the link to our record.
	 *
	 * It is checked by the model of the lookup: a mistake in the name would give empty groups with no
	 * error, and every record would have "no copies".
	 */
	key: LookupKey<M>;
}

/**
 * The name of a field of the lookup that it can be grouped by: only one that its model declares.
 */
export type LookupKey<M extends AnyModel> = keyof InferEntity<M> & string;

/**
 * A lookup whose key of the link lies on its own side, and is **unique**.
 *
 * It stands apart from [`ByKeyLookup`](#ByKeyLookup) for a reason: there it is one to many, and the
 * value is a group; here it is one record. Without this kind every such link would take `[0]` of a
 * group, and "the first of" by a unique key isn't a choice, but a way around a kind that is
 * missing.
 */
export interface ByUniqueKeyLookup<M extends AnyModel = AnyModel> {
	strategy: "byUniqueKey";
	model: M;
	/** A field of the lookup that is unique within it. */
	key: LookupKey<M>;
}

/**
 * An index by **the natural key of the lookup**, the one declared in its model.
 *
 * It differs from [`ByUniqueKeyLookup`](#ByUniqueKeyLookup) in that the field isn't named here: the
 * model knows it. Where the records come from another system, nearly everything is linked by its
 * key of that system, and to name the field in every projection would repeat one string that only
 * the running code checks.
 *
 * `byUniqueKey` stays for any other unique field.
 */
export interface ByNaturalKeyLookup<M extends AnyModel = AnyModel> {
	strategy: "byNaturalKey";
	model: M;
}

/**
 * A lookup **from a query, and not from a model**, by a unique key.
 *
 * It is for data that isn't an entity: a live state, or what the server counts on the way. It has
 * no model, neither `id` nor a version, and one would have to be made up. The author of the
 * projection names the type of its record, and the key is checked by it, as `byUniqueKey` checks it
 * by the model.
 *
 * Data that has a model isn't given here: an entity is declared by its model, and read by its hook.
 */
export interface QueryByUniqueKeyLookup<TRecord = unknown> {
	strategy: "queryByUniqueKey";
	/** A field of the record that is unique within the lookup. The factory narrows its type. */
	key: string;
	/**
	 * For the types alone: it carries the type of the record to `compute`. The field never has a
	 * value, and the factory doesn't set it.
	 */
	readonly record?: TRecord;
}

export type LookupDeclaration<M extends AnyModel = AnyModel> =
	| ByIdLookup<M>
	| ByKeyLookup<M>
	| ByNaturalKeyLookup<M>
	| ByUniqueKeyLookup<M>
	| QueryByUniqueKeyLookup;

/**
 * What the engine expects in the place of a declared lookup. One from a query needs no indexes of
 * the hook of an entity, since a query has none: its records and whether they are ready are enough.
 * The others take the whole hook.
 */
export type LookupInputOf<TDeclaration> = TDeclaration extends QueryByUniqueKeyLookup
	? SourceInput<unknown>
	: LookupInput<unknown>;

/* ================================
 * Errors
 * ================================ */

/**
 * Incomplete data is never shown: a collection that lost a column without a word looks as if it
 * works, and lies. So an exception inside `compute` isn't swallowed: it is wrapped with the name of
 * the field, and goes up, where the refusal can be read.
 */
export class ProjectionComputeError extends Error {
	constructor(
		readonly field: string,
		readonly rowId: string,
		override readonly cause: unknown,
	) {
		super(`@verstat/dataset: the field "${field}" of the projection failed at the record ${rowId}`);
		this.name = "ProjectionComputeError";
	}
}
