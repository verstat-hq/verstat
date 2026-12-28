import type { InferEntity } from "@verstat/api-client";
import type { AnyModel } from "@verstat/contract";
import type { EnumOptions } from "@verstat/ui";
import type { IsoDateTime, PlainDate } from "@verstat/values";
import type { LocalFilterDeclaration } from "../local-filters/types/define.js";
import { type FilterOption, resolveFilter } from "../local-filters/types/registry.js";
import type { DerivedField, LookupValues, ProjectionSpec, ProjectionValues } from "./define.js";
import { FieldType, type LookupDeclaration } from "./types.js";

/**
 * The description of the fields of an item: what a field can do, to be filtered, searched, sorted,
 * grouped.
 *
 * **One description, and not a setting for each of them.** A field is described once, by the
 * factory of the type of its value and by what it can do, and whoever shows it lays it out by
 * places: the fields with a filter into "Filter", those with a search into the text for the search,
 * those with a sorting and a grouping into "Settings". Settings apart would repeat the names of the
 * fields, and nothing would keep them from parting.
 *
 * **A description belongs to a component, and not to a projection.** A projection is one for many,
 * a collection, a board, a map, a select, a file, and the search of one need not be the search of
 * another. So a projection keeps only the form of an item, `from` and `derived`. The role of a
 * field in one component, the coordinates of a map or the column of a board, doesn't go here: the
 * settings of that component declare it.
 *
 * **A factory names the type of an attribute, and not the type of a filter.** A component writes
 * `filter: true`, and the type of the filter is the default one of the attribute; where the default
 * doesn't suit, the type is named. The types of filters are a thing of their own:
 * `local-filters/types/`.
 */

/* ================================
 * The fields
 * ================================ */

/**
 * What a field can do whose attribute has a type of filter.
 *
 * **There is no option `filter` where the attribute has no type of filter yet,** as for a text and
 * a date: `textField({ filter: true })` doesn't compile. The types are made as they are needed, and
 * the option comes with the first type that applies.
 */
interface FilterableFieldOptions<F extends FieldType> {
	/**
	 * The field is filtered by. `true` is the default filter of such an attribute: the type comes
	 * from the type of the attribute, and the control from the type of the filter. A component needs
	 * only to say whether there is a filter.
	 *
	 * An explicit declaration, `filter: anyOfFilter({ control: … })`, is for where the default
	 * doesn't suit. Only a type that applies to the attribute is taken.
	 *
	 * The engine gathers the options of the field, `facets`, in the same walk as the items; what
	 * exactly to gather is said by the type of the filter.
	 */
	filter?: FilterOption<F>;
}

/**
 * What a field can do by whose value records can be put in order.
 *
 * **There is no option `sort` where there is no order:** for a list of links, since it isn't clear
 * by which of them, and for yes or no. An enumeration is sorted by the order of its options,
 * `order`: that of the declared values, or that of the labels.
 */
interface SortableFieldOptions<TSort extends boolean = boolean> {
	/**
	 * The field is sorted by: it is in the choice of the sorting, and in a table by a press on the
	 * header. Texts and links are compared by the alphabet, a link by its label, or by its key
	 * without one; numbers by their value, dates by time.
	 *
	 * It is kept as a literal, `sort: true` has the type `true`: by it the compiler lets only the
	 * fields that sort into the first sorting and into the words of the directions.
	 */
	sort?: TSort;
}

/**
 * What a field can do by whose value records are laid out into groups.
 *
 * **There is no option `group` for a number and a date:** a group for every value is of no use for
 * them, and ranges and days are tasks of their own. An enumeration is grouped by its value, and the
 * groups stand in the order of its options.
 */
interface GroupableFieldOptions<THide extends HideWhenGrouped = "always" | "never"> {
	/**
	 * The field is grouped by: it is in the choice of the levels of grouping. A link is grouped by
	 * its key and called by its label; a list of links by each of its elements or by their
	 * combination, as the person chooses; yes or no into two groups; a text by its value. Records
	 * with no value make a group of their own.
	 */
	group?: boolean;
	/**
	 * Whether to hide the column of the field in a table while the records are grouped by it.
	 * `"always"`: a record has one value, and it is the same in the whole group, as a customer is.
	 * `"combined"`: only in the mode of a combination, where a group is exactly this set of elements,
	 * while in the mode of a group for each a record has others in its column too; only a list of
	 * links has it. `"never"`, the default.
	 */
	hideWhenGrouped?: THide;
}

/**
 * When to hide the column of a field while the records are grouped by it: always, in the mode of a
 * combination, never.
 */
export type HideWhenGrouped = "always" | "combined" | "never";

/** How the total of a column is counted: a sum, an average, the least or the greatest. */
export type TotalKind = "sum" | "avg" | "min" | "max";

/**
 * Where a field lies in the elements of a list of the item, for totals by the elements.
 *
 * A group by a field that is a list counts its elements, and not whole records: "Anna" is the sum
 * of what Anna did, and not of the orders she took part in. For that the engine has to know that
 * the worker of an order and the price of a piece of work lie in one and the same element, and that
 * is what this names.
 */
export interface ElementSource {
	/** The field of the item with the list of objects: `"items"`. */
	readonly list: string;
	/**
	 * The path inside an element, through a dot. For a number it leads to the value, `"sum"`; for a
	 * list of links, to the key of the option, the same as in `key` of the field, `"worker.id"`.
	 */
	readonly path: string;
}

/** What a field can do that the total of a column is counted by. */
interface TotalFieldOptions {
	/**
	 * The total of the column, in the line "Total" at the bottom and in the headers of the groups.
	 * How it is counted is a setting of the field, and not a choice of the person. Without the option
	 * the column has no total.
	 */
	total?: TotalKind;
	/**
	 * Where the value lies in the elements of a list of the item. A group by a field over the same
	 * list, and every level under it, counts the elements of the group, and an average is divided by
	 * their number. Without it, and outside such a group, the total is counted by the values of the
	 * records.
	 */
	from?: ElementSource;
}

/** How a value is aligned where the field has a place of its own, in a cell of a table. */
export type FieldAlign = "start" | "center" | "end";

/** The edge that a field sticks to when a table is scrolled sideways. */
export type FieldPin = "start" | "end";

/**
 * How a field takes its place where fields stand side by side, in a table.
 *
 * **It is described at the field, and not in the settings of a table:** the description of the
 * fields has everything that may be needed, and whoever shows them takes their own. What isn't
 * given is the default of whoever shows it.
 */
export interface FieldLayout {
	/**
	 * The width in px. For a field without a share it is always this; for a flexible one, when there
	 * is no room and the table is scrolled sideways.
	 */
	readonly width?: number;
	/**
	 * The share of the free room that the field divides with the other flexible ones. Without it the
	 * width doesn't change.
	 */
	readonly grow?: number;
	/** A flexible field gets no narrower than this, in px. Without it, no narrower than its width. */
	readonly minWidth?: number;
	readonly align?: FieldAlign;
	readonly pinned?: FieldPin;
}

interface TextFieldOptions<TSort extends boolean = boolean>
	extends SortableFieldOptions<TSort>,
		GroupableFieldOptions,
		FieldLayout {
	/** The field goes into the text for the search. */
	search?: boolean;
}

interface ReferenceFieldOptions<
	F extends FieldType,
	TKey extends string,
	TSearch extends readonly string[],
	TLabel extends string,
> extends FilterableFieldOptions<F>,
		FieldLayout {
	/**
	 * The field of the value that tells one option from another.
	 *
	 * It is required even without a filter: it is the one thing the engine can't find out by itself.
	 * Options can't be told apart by reference: `compute` makes a new object at every row, and there
	 * would be as many options as records.
	 */
	key: TKey;
	/**
	 * The fields of the value that are searched: `["name", "phone"]`.
	 *
	 * They are named, and not guessed: the engine would have to decide by itself what in an object is
	 * its text, and the compiler can't hold an agreement such as "a link always has a `label`".
	 */
	search?: TSearch;
	/**
	 * The field of the value that an option is called by where it is chosen: `"name"`.
	 *
	 * It is named for the same reason as the fields of the search. Without it an option is called by
	 * its key.
	 */
	label?: TLabel;
}

/*
 * `filter` of a field is the declaration of its filter or `null`; `sort` and `group` say whether it
 * can; `hideWhenGrouped` is when to hide its column while the records are grouped by it; `layout`
 * is how it takes its place. A field of any type has all of them, so that everybody asks in one
 * way; where an attribute can't do a thing, the filter is always `null`, `sort` and `group` are
 * `false`, and the column is `"never"`.
 */

/** A text. */
export interface TextField<TSort extends boolean = boolean> {
	readonly type: FieldType.Text;
	readonly filter: null;
	readonly search: boolean;
	readonly sort: TSort;
	readonly group: boolean;
	readonly hideWhenGrouped: "always" | "never";
	readonly layout: FieldLayout;
}

export interface NumberField<TSort extends boolean = boolean> {
	readonly type: FieldType.Number;
	/** The filter is a range of numbers, `rangeFilter`; `null` is no filter. */
	readonly filter: LocalFilterDeclaration | null;
	readonly sort: TSort;
	readonly group: false;
	readonly hideWhenGrouped: "never";
	readonly layout: FieldLayout;
	/** How the total of the column is counted; `null` is no total. */
	readonly total: TotalKind | null;
	/** Where the value lies in the elements of a list of the item; `null` is only at the record. */
	readonly from: ElementSource | null;
}

/**
 * A calendar date or a moment, as an ISO string: for them the order of texts is the order of time.
 */
export interface DateField<TSort extends boolean = boolean> {
	readonly type: FieldType.Date;
	readonly filter: null;
	readonly sort: TSort;
	readonly group: false;
	readonly hideWhenGrouped: "never";
	readonly layout: FieldLayout;
}

export interface BooleanField {
	readonly type: FieldType.Boolean;
	readonly filter: LocalFilterDeclaration | null;
	readonly sort: false;
	readonly group: boolean;
	readonly hideWhenGrouped: "always" | "never";
	readonly layout: FieldLayout;
}

/**
 * The order of the options of an enumeration wherever they are listed: in a filter, in the groups,
 * and when a column is sorted. `"declared"` is the order of the declared values, such as the stages
 * of a deal from the first to the last; `"label"` is the alphabet of the labels. Whoever declares
 * the field decides.
 */
export type EnumOrder = "declared" | "label";

/**
 * The label of a value of an enumeration, as a translated text that is ready, and a description
 * where one is needed: in a filter it stands under the label. The description of the fields knows
 * no translations, so the component gives the texts.
 */
export interface EnumValueText {
	readonly label: string;
	readonly description?: string;
}

/**
 * The labels of the values of one enumeration: by the value, or as `buildEnumOptions` of the kit gives
 * them, one dictionary for a form, a badge and a list of records.
 */
export type EnumValueTexts = Readonly<Record<string, EnumValueText>> | EnumOptions<string>;

/** The labels of the values of every enumeration of a description, by the name of the field. */
export type EnumTexts = Readonly<Record<string, EnumValueTexts>>;

/**
 * A value of an enumeration. The values are in the declaration of the field: they have an order of
 * their own, and the component gives a label to each. A value that isn't declared is an option
 * called by its key, at the end of the order: the data may have got a new value before the
 * declaration did.
 */
export interface EnumField<
	TValues extends readonly string[] = readonly string[],
	TSort extends boolean = boolean,
> {
	readonly type: FieldType.Enum;
	readonly values: TValues;
	readonly order: EnumOrder;
	readonly filter: LocalFilterDeclaration | null;
	readonly sort: TSort;
	readonly group: boolean;
	readonly hideWhenGrouped: "always" | "never";
	readonly layout: FieldLayout;
}

/** A link: the object that the projection put there. */
export interface ReferenceField<
	TKey extends string = string,
	TSearch extends readonly string[] = readonly string[],
	TLabel extends string = string,
	TSort extends boolean = boolean,
> {
	readonly type: FieldType.Reference;
	readonly key: TKey;
	readonly filter: LocalFilterDeclaration | null;
	readonly search: TSearch;
	/** The field with the label of an option. `null`, not named: an option is called by its key. */
	readonly label: TLabel | null;
	readonly sort: TSort;
	readonly group: boolean;
	readonly hideWhenGrouped: "always" | "never";
	readonly layout: FieldLayout;
}

/** A list of links: one record gets into several options. */
export interface ReferenceListField<
	TKey extends string = string,
	TSearch extends readonly string[] = readonly string[],
	TLabel extends string = string,
> {
	readonly type: FieldType.ReferenceList;
	readonly key: TKey;
	readonly filter: LocalFilterDeclaration | null;
	readonly search: TSearch;
	/** The field with the label of an option. `null`, not named: an option is called by its key. */
	readonly label: TLabel | null;
	readonly sort: false;
	readonly group: boolean;
	readonly hideWhenGrouped: HideWhenGrouped;
	readonly layout: FieldLayout;
	/**
	 * The elements of which list of the item the links were gathered from; `null`, the list stands by
	 * itself. With it, a group by the field lays out the elements, and not the records.
	 */
	readonly from: ElementSource | null;
	/**
	 * The most lines in a cell of a table and in a card: with more elements, the first ones are
	 * shown, one less than that, and "+N" as the last line. `null` is no limit, a line for every
	 * element.
	 */
	readonly maxLines: number | null;
}

export type ProjectionField =
	| TextField
	| NumberField
	| DateField
	| BooleanField
	| EnumField
	| ReferenceField
	| ReferenceListField;

/* ================================
 * The factories
 * ================================
 *
 * What a field can do is one object. Links add a key: without it the options can't be told apart.
 * `filter` becomes the declaration of a filter right here, and everybody after reads that. The layout
 * is the same options as for any field, and is put together into `layout`. */

/** The layout of a field out of its options: only what is named, without the other options. */
function layoutOf(options: FieldLayout): FieldLayout {
	const layout: { -readonly [K in keyof FieldLayout]: FieldLayout[K] } = {};
	if (options.width !== undefined) layout.width = options.width;
	if (options.grow !== undefined) layout.grow = options.grow;
	if (options.minWidth !== undefined) layout.minWidth = options.minWidth;
	if (options.align !== undefined) layout.align = options.align;
	if (options.pinned !== undefined) layout.pinned = options.pinned;
	return layout;
}

/** Whether it sorts, out of the options: no option is `false`, and a literal stays a literal. */
function sortOf<TSort extends boolean>(options: SortableFieldOptions<TSort>): TSort {
	return (options.sort ?? false) as TSort;
}

export function textField<const TSort extends boolean = false>(
	options: TextFieldOptions<TSort> = {},
): TextField<TSort> {
	return {
		type: FieldType.Text,
		filter: null,
		search: options.search ?? false,
		sort: sortOf(options),
		group: options.group ?? false,
		hideWhenGrouped: options.hideWhenGrouped ?? "never",
		layout: layoutOf(options),
	};
}

export function numberField<const TSort extends boolean = false>(
	options: FilterableFieldOptions<FieldType.Number> &
		SortableFieldOptions<TSort> &
		FieldLayout &
		TotalFieldOptions = {},
): NumberField<TSort> {
	return {
		type: FieldType.Number,
		filter: resolveFilter(FieldType.Number, options.filter),
		sort: sortOf(options),
		group: false,
		hideWhenGrouped: "never",
		layout: layoutOf(options),
		total: options.total ?? null,
		from: options.from ?? null,
	};
}

export function dateField<const TSort extends boolean = false>(
	options: SortableFieldOptions<TSort> & FieldLayout = {},
): DateField<TSort> {
	return {
		type: FieldType.Date,
		filter: null,
		sort: sortOf(options),
		group: false,
		hideWhenGrouped: "never",
		layout: layoutOf(options),
	};
}

export function booleanField(
	options: FilterableFieldOptions<FieldType.Boolean> & GroupableFieldOptions & FieldLayout = {},
): BooleanField {
	return {
		type: FieldType.Boolean,
		filter: resolveFilter(FieldType.Boolean, options.filter),
		sort: false,
		group: options.group ?? false,
		hideWhenGrouped: options.hideWhenGrouped ?? "never",
		layout: layoutOf(options),
	};
}

/**
 * An enumeration. Its values are listed, since neither their order nor their set follows from the
 * data:
 *
 * ```ts
 * status: enumField({ values: Object.values(OrderStatus), filter: true, sort: true, group: true })
 * ```
 *
 * The component gives the labels of the values, `valueLabels`, by the name of the field and the
 * value.
 */
export function enumField<
	const TValues extends readonly string[],
	const TSort extends boolean = false,
>(
	options: {
		values: TValues;
		/** The order of the options; that of the values by default. */
		order?: EnumOrder;
	} & FilterableFieldOptions<FieldType.Enum> &
		SortableFieldOptions<TSort> &
		GroupableFieldOptions &
		FieldLayout,
): EnumField<TValues, TSort> {
	return {
		type: FieldType.Enum,
		values: options.values,
		order: options.order ?? "declared",
		filter: resolveFilter(FieldType.Enum, options.filter),
		sort: sortOf(options),
		group: options.group ?? false,
		hideWhenGrouped: options.hideWhenGrouped ?? "never",
		layout: layoutOf(options),
	};
}

/**
 * A link. The names in `key`, `search` and `label` are kept as literals: by them the description is
 * checked against the form of the value, and a mistake doesn't compile.
 */
export function referenceField<
	const TKey extends string,
	const TSearch extends readonly string[] = readonly [],
	const TLabel extends string = never,
	const TSort extends boolean = false,
>(
	options: ReferenceFieldOptions<FieldType.Reference, TKey, TSearch, TLabel> &
		SortableFieldOptions<TSort> &
		GroupableFieldOptions,
): ReferenceField<TKey, TSearch, TLabel, TSort> {
	return {
		type: FieldType.Reference,
		key: options.key,
		filter: resolveFilter(FieldType.Reference, options.filter),
		search: (options.search ?? []) as TSearch,
		label: options.label ?? null,
		sort: sortOf(options),
		group: options.group ?? false,
		hideWhenGrouped: options.hideWhenGrouped ?? "never",
		layout: layoutOf(options),
	};
}

export function referenceListField<
	const TKey extends string,
	const TSearch extends readonly string[] = readonly [],
	const TLabel extends string = never,
>(
	options: ReferenceFieldOptions<FieldType.ReferenceList, TKey, TSearch, TLabel> &
		GroupableFieldOptions<HideWhenGrouped> & {
			/**
			 * The elements of which list of the item the links were gathered from: `{ list: "items",
			 * path: "worker.id" }`, the workers of an order out of its pieces of work. A group by such a
			 * field lays out the elements: an order gets into "Anna → Painting" only when Anna did the
			 * painting, and the totals of the group are counted by its elements.
			 */
			from?: ElementSource;
			/**
			 * No more lines than this in a cell and in a card: with more elements, the first ones, one
			 * less than that, and "+N" as the last line. Without the option there is no limit: every
			 * element has a line of its own.
			 */
			maxLines?: number;
		},
): ReferenceListField<TKey, TSearch, TLabel> {
	return {
		type: FieldType.ReferenceList,
		key: options.key,
		filter: resolveFilter(FieldType.ReferenceList, options.filter),
		search: (options.search ?? []) as TSearch,
		label: options.label ?? null,
		sort: false,
		group: options.group ?? false,
		hideWhenGrouped: options.hideWhenGrouped ?? "never",
		layout: layoutOf(options),
		from: options.from ?? null,
		maxLines: options.maxLines ?? null,
	};
}

/* ================================
 * The description
 * ================================ */

type Present<V> = Exclude<V, null | undefined>;

/**
 * Which factories suit a string: a date for the branded dates of `@verstat/values`, an enumeration
 * for a set of literals, a text for any.
 */
type StringFieldFor<S extends string> = [S] extends [PlainDate | IsoDateTime]
	? DateField | TextField
	: string extends S
		? TextField
		: // The set of literals as a whole, and not one by one: the values of an enumeration are of the whole set.
			EnumField<readonly S[]> | TextField;

/**
 * The field of a description that suits a value of such a type.
 *
 * A factory is checked against the type of the value: `numberField()` for a string doesn't compile.
 * For a link the names are checked too: `key`, `search` and `label` have to be fields of the value.
 */
export type FieldFor<V> = [Present<V>] extends [never]
	? never
	: Present<V> extends readonly (infer E)[]
		? E extends object
			? ReferenceListField<keyof E & string, readonly (keyof E & string)[], keyof E & string>
			: never
		: Present<V> extends boolean
			? BooleanField
			: Present<V> extends number
				? NumberField
				: Present<V> extends string
					? StringFieldFor<Present<V>>
					: Present<V> extends object
						? ReferenceField<
								keyof Present<V> & string,
								readonly (keyof Present<V> & string)[],
								keyof Present<V> & string
							>
						: never;

/**
 * The description of the fields of an item: a key is a field of the item, and a value the factory
 * of its type.
 */
export type ProjectionFields<TValues> = {
	readonly [K in keyof TValues & string]?: FieldFor<TValues[K]>;
};

/** Any description, for the engine, which needs no exact types. */
export type AnyProjectionFields = Readonly<Record<string, ProjectionField | undefined>>;

/**
 * The keys of a description that the item doesn't have are `never`, so such a field doesn't
 * compile.
 */
type NoExtraFields<TFields, TValues> = {
	readonly [K in Exclude<keyof TFields, keyof TValues>]: never;
};

/**
 * The labels of the fields, one for each described. A field without a label stands neither as a
 * column, nor as a line of a card, nor as a filter, so to forget one is an error of the compiler,
 * and not a refusal at the first render. A description without its exact type,
 * `AnyProjectionFields`, takes any labels.
 */
export type FieldLabels<TFields> = string extends keyof TFields
	? Readonly<Record<string, string>>
	: { readonly [K in keyof TFields & string]: string };

/**
 * The labels of the values of the enumerations: for every such field of a description, by its
 * values. To forget a field or a value is an error of the compiler: otherwise a cell, an option and
 * the header of a group would show the raw key. The list of `buildEnumOptions` isn't checked so: only
 * its values are, and one that was left out of it is called by its key. A description without its
 * exact type takes any labels.
 */
export type EnumValueLabels<TFields> = string extends keyof TFields
	? EnumTexts
	: {
			readonly [K in keyof TFields as NonNullable<TFields[K]> extends EnumField
				? K
				: never]: NonNullable<TFields[K]> extends EnumField<infer V>
				? { readonly [Value in V[number]]: EnumValueText } | EnumOptions<V[number]>
				: never;
		};

/**
 * The fields of a description that sort, those with `sort: true`. A description without its exact
 * type, `AnyProjectionFields`, lets any name through, and whether it sorts is checked at the first
 * render.
 */
export type SortableField<TFields> = string extends keyof TFields
	? string
	: {
			[K in keyof TFields]-?: NonNullable<TFields[K]> extends { readonly sort: true } ? K : never;
		}[keyof TFields] &
			string;

/**
 * Describes the fields over a projection, in a file beside the component that takes it.
 *
 * The projection is given for the sake of the check: the keys of the description are fields of its
 * item, `from` and `derived`; the factory suits the type of the value; the names inside a link are
 * fields of that value. A mistake has to go against the compiler; for a type that was cast, the
 * keys are checked at the declaration too.
 *
 * **It gives the description with its exact type:** which fields are described, and what each can
 * do. By it a label is asked for every field, and the first sorting and the words of the directions
 * take only the fields that sort.
 *
 * ```ts
 * export const orderFields = defineFields(orderProjection, {
 *   customer: referenceField({ key: "id", filter: true, search: ["name"] }),
 *   price: numberField({ filter: true }),
 *   note: textField({ search: true }),
 * });
 * ```
 */
export function defineFields<
	M extends AnyModel,
	TLookups extends Record<string, LookupDeclaration>,
	const TFrom extends readonly (keyof InferEntity<M> & string)[],
	TDerived extends Record<string, DerivedField<InferEntity<M>, LookupValues<TLookups>, unknown>>,
	TFields extends ProjectionFields<ProjectionValues<M, TFrom, TDerived>>,
>(
	projection: ProjectionSpec<M, TLookups, TFrom, TDerived>,
	fields: TFields & NoExtraFields<TFields, NoInfer<ProjectionValues<M, TFrom, TDerived>>>,
): TFields {
	const from = projection.from as readonly string[];
	const inUnit = (name: string): boolean => from.includes(name) || name in projection.derived;
	for (const [name, field] of Object.entries(fields as AnyProjectionFields)) {
		if (!inUnit(name)) {
			throw new Error(
				`@verstat/dataset: the item of the projection "${projection.model.name}" has no field "${name}", and the description of the fields names it.`,
			);
		}
		// The list of the elements is a field of the same item: a mistake in it would count totals of
		// nothing.
		const source = field && "from" in field ? field.from : null;
		if (source && !inUnit(source.list)) {
			throw new Error(
				`@verstat/dataset: the field "${name}" is taken from the elements of "${source.list}", and the item of the projection "${projection.model.name}" has no such field.`,
			);
		}
	}
	return fields;
}

/* ================================
 * The search
 * ================================ */

/**
 * What the text for the search is put together from: for a text the field itself, for a link the
 * named fields of its value, `customer.name` and `customer.phone`.
 *
 * What is searched is written down once: by it the engine puts the text together, and the shell
 * decides whether to show the field of the search at all.
 */
export function searchPathsOf(fields: AnyProjectionFields): string[] {
	const paths: string[] = [];

	for (const [name, field] of Object.entries(fields)) {
		if (!field) continue;
		if (field.type === FieldType.Text) {
			if (field.search) paths.push(name);
		} else if (field.type === FieldType.Reference || field.type === FieldType.ReferenceList) {
			for (const part of field.search) paths.push(`${name}.${part}`);
		}
	}

	return paths;
}

/**
 * Whether there is anything to search: at least one field declares it. Without that the text for
 * the search is empty for every item.
 */
export function isSearchable(fields: AnyProjectionFields): boolean {
	return searchPathsOf(fields).length > 0;
}
