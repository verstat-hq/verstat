import { z } from "zod";
import type { CollectionName } from "./collection-name.js";
import { SyncKind } from "./sync-kind.js";
import { softDeleteField, systemFields } from "./system-fields.js";

/**
 * The synchronization of an entity: how its collection is read and kept, and nothing else.
 * Where its address stands is said by an independent field of the model, `parent`: a child entity
 * may travel inside its parent (`Child`), or be read only by its own address (`None` with a
 * `parent`). The two are decided apart.
 */
export type SyncConfig =
	| { kind: SyncKind.Catalog }
	| { kind: SyncKind.Mutable }
	| { kind: SyncKind.None }
	| { kind: SyncKind.Child };

type NonMutableSync = Exclude<SyncConfig, { kind: SyncKind.Mutable }>;
/** `Child` means that the records lie in the answer of the parent, and only that. */
type ChildSync = Extract<SyncConfig, { kind: SyncKind.Child }>;
/** A catalog or `None`: a cache of its own, or none; either may be nested too. */
type SelfCachedSync = Exclude<NonMutableSync, ChildSync>;

/**
 * A column a filter may refer to: any column of the row, a business field or a managed one.
 *
 * The restriction is there for misspellings: a name the entity doesn't have must not compile.
 * `managed` is no exception to it: it is a column of the same table, only its value is set by the
 * server and not by a form.
 *
 * A period is often cut by such a column. When the records come from another system, their own
 * dates may be kept as the text the system gave, and the moment fit for a comparison is computed
 * by the import: it is a managed field, and can't be anything else.
 */
type Filterable<TFields extends z.ZodRawShape, TManaged extends z.ZodRawShape> = (
	| keyof TFields
	| keyof TManaged
) &
	string;

/**
 * How the checked parameters of a request become conditions of a query to the database, for
 * `Mutable` entities alone. The references to columns are checked by the types: a misspelled one
 * doesn't compile. A server doesn't sort.
 * `dateRange`, a plain slice, and `overlap`, an intersection of periods, exclude each other.
 */
export type FilterConfig<
	TFields extends z.ZodRawShape,
	TManaged extends z.ZodRawShape,
	TQuery extends z.ZodObject<z.ZodRawShape>,
> = (
	| { dateRange: Filterable<TFields, TManaged>; overlap?: never }
	| {
			overlap: [Filterable<TFields, TManaged>, Filterable<TFields, TManaged>];
			dateRange?: never;
	  }
) & {
	/** An exact match: a key of the query → a column of the model; an array matches any of its values. */
	exact?: Partial<Record<keyof z.infer<TQuery>, Filterable<TFields, TManaged>>>;
	/** An optional search on the server, in the fields listed. */
	search?: Filterable<TFields, TManaged>[];
};

/** An empty shape: the model has no managed fields. A named type, as the linter forbids `{}`. */
type EmptyShape = Record<never, never>;

/**
 * A map from a field to the permission without which its value is not given.
 *
 * The keys are limited to `keyof TFields`: a permission declared for a field that doesn't exist
 * doesn't compile. The value is a string: the product declares its permissions, and what to do
 * with one is decided by whoever checks them. This package knows neither.
 *
 * `NoInfer` is required. Without it `TFields` is inferred from `fields` and from here too, and the
 * second source, the keys of this map, narrows it to one field: the overload for `Child` stops
 * matching, and the model falls into the overload of a catalog, with an obscure error about
 * `SyncKind`. The type here is only checked; it is inferred from `fields` alone.
 */
type RestrictedFields<TFields extends z.ZodRawShape> = Partial<
	Record<keyof NoInfer<TFields> & string, string>
>;

/**
 * The fields of a description that every kind of entity shares.
 * `parent` nests the address, as in `/orders/:orderId/lines`, whatever `sync.kind` is. It is
 * required for `Child` alone: see the overloads of `defineModel`.
 */
interface BaseModelConfig<
	TFields extends z.ZodRawShape,
	TManaged extends z.ZodRawShape,
	TSoftDelete extends boolean,
	TName extends CollectionName = CollectionName,
	TParent extends CollectionName | undefined = undefined,
> {
	name: TName;
	/** The business fields alone; `defineModel` adds the system ones. */
	fields: TFields;
	/**
	 * The fields that **no form** owns: their value is set by the server, or by an endpoint of its
	 * own. They come in an answer (`schema`), and neither `create` nor `patch` takes them.
	 *
	 * The question that tells them apart: when the field is sent in a PATCH, what should happen?
	 * If it is applied, and a form just doesn't ask for it, that is a decision of the interface, and
	 * the field belongs to `fields`. If it is never applied, that is a decision of the contract, and
	 * the field belongs here.
	 *
	 * They are an object of their own and not a flag inside `fields`, for two reasons. First,
	 * `createSchema` is exactly `z.object(fields)`, and with a flag inside, the list of fields would
	 * no longer answer what a creation takes. Second, whoever describes the fields of a form by
	 * `keyof fields` can require a label for each, so that a field without one doesn't compile; a
	 * managed field needs no label, and a stub for it would silence that very check.
	 */
	managed?: TManaged;
	/**
	 * The fields that take a permission of their own to be read: without it, the value goes out
	 * masked and not as it is.
	 *
	 * The declaration stands **here**, and not in the code of the routes, because two sides read it
	 * and must not drift apart: a server applies the mask in one layer on the way out, for every
	 * endpoint at once, those not written yet included; and an interface knows by the same record
	 * that the field is masked, and lets nobody edit it or filter by it.
	 *
	 * It is a block of its own, neither a flag inside `fields` nor `.meta()` on a schema: `fields`
	 * already has its work, to say what a creation takes, and `.meta()` hides the record inside a
	 * schema of zod, where a reader of the model doesn't see it and nothing gets it out without
	 * taking the schema of the field apart.
	 *
	 * It says nothing of the permission to **write**: a change is guarded by the permission of its
	 * route.
	 */
	restricted?: RestrictedFields<TFields>;
	softDelete?: TSoftDelete;
	/**
	 * The field that identifies the entity **outside the product's own database**: the identifier of
	 * a row in another system, an article number, the number of a document. An entity that lives only
	 * in the product has none: it is identified by its `id`, and there is nothing to declare.
	 *
	 * ## Why it stands in the model
	 *
	 * Records brought from another system are most often joined by such a key: the product's own `id`
	 * doesn't outlive the next import. Without the declaration, every place that looks a record up
	 * would repeat the name of the field, a string checked only at run time. Declared here, it is
	 * named once, and a layer of data can give a ready index by it, as it does by `id`.
	 *
	 * ## The storage has to hold its uniqueness
	 *
	 * An index by the key is built in silence, and the first record wins: nothing checks for a
	 * duplicate. So the table itself has to forbid one, by a `UNIQUE` constraint on the column. Don't
	 * declare `naturalKey` on a field without such a constraint: "the first of two" would give the
	 * wrong record and say nothing.
	 *
	 * `NoInfer` is required for the same reason as in `restricted`: the name of the key must take no
	 * part in the inference of `TFields`, or it narrows the fields to itself.
	 */
	naturalKey?: keyof NoInfer<TFields> & string;
	/** The collection of the parent, for a nested address. A flat entity has none. */
	parent?: TParent;
	/**
	 * The entity is **read-only**: its records are made neither by a person nor by a form, but by a
	 * mechanism, such as an import from another system or a computation.
	 *
	 * Such an entity has everything that makes an entity — its fields, their labels, lists, filters —
	 * but for one thing, the right to change it. Without the flag it would have to do without a
	 * model, and lose all the rest too.
	 *
	 * ## What the flag does, and what it does NOT do
	 *
	 * It declares the intent in one place, where the layers of transport read it: routes of writing
	 * are not mounted, a repository refuses a change, a form doesn't take such a model.
	 *
	 * **It doesn't remove `createSchema` and `patchSchema`.** They stay derived, and this is a price
	 * paid on purpose. Everything that works with any model, `AnyModel`, reads these schemas; a model
	 * without them would need one more generic parameter with conditional types, or a type of its own
	 * in the union, and would touch every such place for the sake of a few entities.
	 *
	 * So the ban is held by **checks in the transport, and not by a missing type**.
	 */
	readonly?: boolean;
}

/** A `Mutable` entity: the contract of its request, `query`, with its bounds, and `filters`. */
interface MutableModelConfig<
	TFields extends z.ZodRawShape,
	TManaged extends z.ZodRawShape,
	TSoftDelete extends boolean,
	TName extends CollectionName,
	TSync extends { kind: SyncKind.Mutable },
	TParent extends CollectionName | undefined,
	TQuery extends z.ZodObject<z.ZodRawShape>,
	TFilters extends FilterConfig<TFields, TManaged, TQuery>,
> extends BaseModelConfig<TFields, TManaged, TSoftDelete, TName, TParent> {
	sync: TSync;
	query: TQuery;
	filters: TFilters;
}

/** A catalog, `None` or `Child`: no parameters of a request, and no filters. */
interface CatalogModelConfig<
	TFields extends z.ZodRawShape,
	TManaged extends z.ZodRawShape,
	TSoftDelete extends boolean,
	TName extends CollectionName,
	TSync extends NonMutableSync,
	TParent extends CollectionName | undefined,
> extends BaseModelConfig<TFields, TManaged, TSoftDelete, TName, TParent> {
	sync: TSync;
	query?: never;
	filters?: never;
}

/** `Child`: its records lie in the answer of the parent, so `parent` is REQUIRED. */
interface ChildModelConfig<
	TFields extends z.ZodRawShape,
	TManaged extends z.ZodRawShape,
	TSoftDelete extends boolean,
	TName extends CollectionName,
	TParent extends CollectionName,
> extends CatalogModelConfig<TFields, TManaged, TSoftDelete, TName, ChildSync, TParent> {
	parent: TParent;
}

/** Flattens an intersection of shapes into one object type: `ZodRawShape` isn't inferred otherwise. */
type Flatten<T> = { [K in keyof T]: T[K] };

/** The whole entity: business fields + managed + system ones (+ `deletedAt` with `softDelete`). */
type EntityShape<
	TFields extends z.ZodRawShape,
	TManaged extends z.ZodRawShape,
	TSoftDelete extends boolean,
> = TSoftDelete extends true
	? Flatten<TFields & TManaged & typeof systemFields.shape & typeof softDeleteField.shape>
	: Flatten<TFields & TManaged & typeof systemFields.shape>;

/** The schema of a PATCH: the same business fields, all of them optional (a PATCH, not a PUT). */
type PatchShape<TFields extends z.ZodRawShape> = {
	[K in keyof TFields]: z.ZodOptional<TFields[K]>;
};

/**
 * Takes `.default()` off a field before the field is made optional.
 *
 * `createSchema.partial()` doesn't: for a missing value `ZodOptional<ZodDefault<T>>` gives the
 * **default** and not `undefined`. In a PATCH this corrupts data in silence: a request that doesn't
 * mention a field would return it to its default, and a hidden record whose price is changed would
 * become visible again.
 *
 * A default is a rule of a **creation** ("not sent, so we fill it in") and not of a change ("not
 * sent, so we leave it alone"), so it stays in `createSchema`.
 */
function withoutDefault(schema: z.ZodType): z.ZodType {
	return schema instanceof z.ZodDefault ? (schema.def.innerType as z.ZodType) : schema;
}

/** The optional field `search`, added to the query when `filters.search` is there. */
type SearchQueryShape = { search: z.ZodOptional<z.ZodString> };

/**
 * The type of the schema of the query of a `Mutable` model. When the model declares a search on the
 * server, a `filters.search` that isn't empty, the contract takes an optional `search` by itself:
 * the contract can't be narrower than what the server does, or the check would drop the parameter.
 * Otherwise the query is as it was declared.
 */
type QueryWithSearch<TQuery extends z.ZodObject<z.ZodRawShape>, TFilters> = TFilters extends {
	search: readonly string[];
}
	? z.ZodObject<Flatten<TQuery["shape"] & SearchQueryShape>>
	: TQuery;

/** What is derived for every kind of entity. */
interface BaseModel<
	TFields extends z.ZodRawShape,
	TManaged extends z.ZodRawShape,
	TSoftDelete extends boolean,
	TName extends CollectionName = CollectionName,
	TSync extends SyncConfig = SyncConfig,
	TParent extends CollectionName | undefined = CollectionName | undefined,
> {
	name: TName;
	fields: TFields;
	/**
	 * The fields no form owns. The key is always there, an empty object in a model without them: a
	 * reader doesn't have to tell "no managed fields" from "no such property", and
	 * `Object.keys(model.managed)` works for any model.
	 */
	managed: TManaged;
	/**
	 * The fields under a permission. The key is always there, an empty object in a model without
	 * restrictions: a layer that masks goes over the entries without checking for the property.
	 */
	restricted: RestrictedFields<TFields>;
	sync: TSync;
	/**
	 * The collection of the parent of a nested address: a literal, or `undefined`.
	 * NOT optional: `parent?: "orders"` would have the type `"orders" | undefined`, the condition
	 * `M["parent"] extends CollectionName` would come to `false` for every model, and a nested
	 * model would no longer be told from a flat one, in silence.
	 */
	parent: TParent;
	softDelete: TSoftDelete;
	/**
	 * The name of the field that identifies a record outside the product's database, or `undefined`.
	 *
	 * The key is there in **any** model: a reader asks for `model.naturalKey` and doesn't check for
	 * the property. Its type is `string` and not a literal of `keyof TFields`: a literal would need
	 * one more generic parameter in all three overloads of `defineModel`, only to know that this model
	 * has a key at all, which is checked at run time, in one place and with a clear message.
	 */
	naturalKey: string | undefined;
	/**
	 * The entity is read-only: a mechanism makes its records, and not a form.
	 *
	 * The key is there in **any** model, `false` in an ordinary one: a reader asks for
	 * `model.readonly` and doesn't check for the property.
	 *
	 * `createSchema` and `patchSchema` of such a model **stay derived**: see the field of the same
	 * name of the description. The ban is held by the routes and the repository, not by a missing
	 * type.
	 */
	readonly: boolean;
	/** `z.object(fields)`: exactly the business fields, for a POST. No managed fields here. */
	createSchema: z.ZodObject<TFields>;
	/** The whole entity, business + managed + system fields: the type of the entity, by `z.infer`. */
	schema: z.ZodObject<EntityShape<TFields, TManaged, TSoftDelete>>;
	/** The fields of `createSchema`, all optional: a PATCH, not a PUT. No managed fields here either. */
	patchSchema: z.ZodObject<PatchShape<TFields>>;
}

/** The model of a `Mutable` entity: it has `querySchema`, the contract of the bounds, and `filters`. */
export interface MutableModel<
	TFields extends z.ZodRawShape,
	TManaged extends z.ZodRawShape,
	TSoftDelete extends boolean,
	TName extends CollectionName = CollectionName,
	TSync extends { kind: SyncKind.Mutable } = { kind: SyncKind.Mutable },
	TParent extends CollectionName | undefined = CollectionName | undefined,
	TQuery extends z.ZodObject<z.ZodRawShape> = z.ZodObject<z.ZodRawShape>,
	TFilters extends FilterConfig<TFields, TManaged, TQuery> = FilterConfig<
		TFields,
		TManaged,
		TQuery
	>,
> extends BaseModel<TFields, TManaged, TSoftDelete, TName, TSync, TParent> {
	filters: TFilters;
	querySchema: QueryWithSearch<TQuery, TFilters>;
}

/** The model of a catalog, `None` or `Child`: its request takes no parameters. */
export interface CatalogModel<
	TFields extends z.ZodRawShape,
	TManaged extends z.ZodRawShape,
	TSoftDelete extends boolean,
	TName extends CollectionName = CollectionName,
	TSync extends NonMutableSync = NonMutableSync,
	TParent extends CollectionName | undefined = CollectionName | undefined,
> extends BaseModel<TFields, TManaged, TSoftDelete, TName, TSync, TParent> {
	querySchema: undefined;
}

/** Any model there is, a `CatalogModel` or a `MutableModel`. */
export type AnyModel =
	| CatalogModel<z.ZodRawShape, z.ZodRawShape, boolean>
	| MutableModel<z.ZodRawShape, z.ZodRawShape, boolean>;

/**
 * The description of an entity. It takes the business fields, `fields`, and what the entity does
 * besides them, adds the system fields, and derives the schemas `create`, `schema`, `patch` and,
 * for `Mutable`, `query`. A pure function with no side effects.
 *
 * Only a `Mutable` entity has a `querySchema`, made of `query`. The others take no parameters: they
 * are filtered, searched and sorted by whoever has read them.
 */
export function defineModel<
	TFields extends z.ZodRawShape,
	TName extends CollectionName,
	TSync extends { kind: SyncKind.Mutable },
	TManaged extends z.ZodRawShape = EmptyShape,
	const TSoftDelete extends boolean = false,
	TParent extends CollectionName | undefined = undefined,
	TQuery extends z.ZodObject<z.ZodRawShape> = z.ZodObject<z.ZodRawShape>,
	TFilters extends FilterConfig<TFields, TManaged, TQuery> = FilterConfig<
		TFields,
		TManaged,
		TQuery
	>,
>(
	cfg: MutableModelConfig<TFields, TManaged, TSoftDelete, TName, TSync, TParent, TQuery, TFilters>,
): MutableModel<TFields, TManaged, TSoftDelete, TName, TSync, TParent, TQuery, TFilters>;
// `Child` has an overload of its OWN, above the common one: only so is `parent` required. Otherwise
// a `Child` without a parent would fall through to the common overload, and pass.
export function defineModel<
	TFields extends z.ZodRawShape,
	TName extends CollectionName,
	TParent extends CollectionName,
	TManaged extends z.ZodRawShape = EmptyShape,
	const TSoftDelete extends boolean = false,
>(
	cfg: ChildModelConfig<TFields, TManaged, TSoftDelete, TName, TParent>,
): CatalogModel<TFields, TManaged, TSoftDelete, TName, ChildSync, TParent>;
// A catalog or `None`: `parent` is optional, as an entity read only by its own address may be
// nested too.
export function defineModel<
	TFields extends z.ZodRawShape,
	TName extends CollectionName,
	TSync extends SelfCachedSync,
	TManaged extends z.ZodRawShape = EmptyShape,
	const TSoftDelete extends boolean = false,
	TParent extends CollectionName | undefined = undefined,
>(
	cfg: CatalogModelConfig<TFields, TManaged, TSoftDelete, TName, TSync, TParent>,
): CatalogModel<TFields, TManaged, TSoftDelete, TName, TSync, TParent>;

// The implementation: `any` in its signature is the only way to cover overloads that disagree, as
// `Mutable` requires a `query` and a catalog forbids it. The public overloads above stay strict, and
// a caller doesn't see this one.
// biome-ignore lint/suspicious/noExplicitAny: overload implementation signature
export function defineModel(rawCfg: any): any {
	const cfg = rawCfg as {
		name: CollectionName;
		fields: z.ZodRawShape;
		managed?: z.ZodRawShape;
		restricted?: Record<string, string>;
		sync: SyncConfig;
		naturalKey?: string;
		parent?: CollectionName;
		softDelete?: boolean;
		query?: z.ZodObject<z.ZodRawShape>;
		filters?: { search?: string[] };
		readonly?: boolean;
	};
	const managed = cfg.managed ?? {};
	const restricted = cfg.restricted ?? {};

	// A permission for a field that is neither a business field nor a managed one is almost surely a
	// misspelled name, and in silence it would mean "the field isn't guarded". The types catch it
	// first, but a model is also made in places without types, such as a test, and the price of a
	// miss here is a value shown to whoever must not see it.
	for (const name of Object.keys(restricted)) {
		if (!(name in cfg.fields) && !(name in managed)) {
			throw new Error(
				`Model "${cfg.name}": a permission is declared for the unknown field "${name}". ` +
					`Only a field of the model can be restricted.`,
			);
		}
	}

	// A natural key on a field that doesn't exist is the same misspelling with another price: the
	// index by it would come out empty, and no record would ever be found by it, in silence. Only
	// `fields` are checked: the key identifies a record in another system, so it comes from there and
	// isn't set by the product's server.
	if (cfg.naturalKey !== undefined && !(cfg.naturalKey in cfg.fields)) {
		throw new Error(
			`Model "${cfg.name}": the natural key is declared on the unknown field "${cfg.naturalKey}". ` +
				`A record can be identified only by its own field.`,
		);
	}

	// A name in both lists is an error of the description, not a choice of the winner. In silence the
	// managed one would win, as it is spread second, and the business field would vanish from create
	// and patch: a form would stop taking it without a word.
	for (const name of Object.keys(managed)) {
		if (name in cfg.fields) {
			throw new Error(
				`Model "${cfg.name}": the field "${name}" is declared both in fields and in managed. ` +
					`A field is either accepted from the form or set outside it.`,
			);
		}
	}

	const createSchema = z.object(cfg.fields);
	// The managed fields are in the whole schema alone: the entity gives them, create and patch don't
	// take them.
	const schema = z.object({
		...cfg.fields,
		...managed,
		...systemFields.shape,
		...(cfg.softDelete ? softDeleteField.shape : {}),
	});
	// Made by hand and not by `createSchema.partial()`: the defaults have to come off, or a PATCH
	// without a field returns it to its default (see `withoutDefault`). The types are held by the
	// public overloads above; here, in the implementation, the generic parameter is gone, as for the
	// other schemas of this function.
	const patchSchema = z.object(
		Object.fromEntries(
			Object.entries(cfg.fields).map(([name, fieldSchema]) => [
				name,
				withoutDefault(fieldSchema as z.ZodType).optional(),
			]),
		),
	);
	// Only `Mutable` has a querySchema. When the model declares a search on the server,
	// `filters.search`, the contract takes an optional `search`: otherwise the check would drop the
	// parameter, and the search could never be reached.
	const querySchema =
		cfg.sync.kind !== SyncKind.Mutable
			? undefined
			: cfg.filters?.search?.length
				? cfg.query?.extend({ search: z.string().trim().min(1).optional() })
				: cfg.query;

	return {
		name: cfg.name,
		fields: cfg.fields,
		// An empty object and not `undefined` in a model without managed fields: a reader goes over
		// the keys without checking for the property.
		managed,
		// For the same reason: a layer that masks asks any model for `model.restricted`, and doesn't
		// check whether it declared any.
		restricted,
		sync: cfg.sync,
		// Like `parent`, the key is always there, even with no natural key: a layer of data asks any
		// model for it, to decide whether to build the index.
		naturalKey: cfg.naturalKey,
		// The key is always there, if only with `undefined`: otherwise `parent` would be optional in
		// the inferred model, and a nested model couldn't be told from a flat one.
		parent: cfg.parent,
		softDelete: cfg.softDelete ?? false,
		readonly: cfg.readonly ?? false,
		filters: cfg.filters,
		createSchema,
		schema,
		patchSchema,
		querySchema,
	};
}
