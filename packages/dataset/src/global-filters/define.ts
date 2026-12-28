import type { CollectionName } from "@verstat/contract";
import type { DateTimeRangeValue } from "@verstat/ui";
import {
	type IsoDateTime,
	isSemanticPeriod,
	semanticPeriodToUtc,
	zIsoDateTime,
	zSemanticPeriod,
} from "@verstat/values";
import { z } from "zod";

/**
 * The declaration of the global filters: the keys, the type of the value, the control, whether a
 * filter is required, and the values to start with. A global filter narrows what is read on the
 * server, and any component that reads with parameters uses it: a collection, a board, a map, a
 * dashboard.
 *
 * **A component declares them, and not a model.** The parameters of the API of an entity and the
 * global filters of a component are different things: the filters of one component go into the
 * requests of several entities, a period into orders and payments, and one entity may have several
 * components with different filters. Two components share one by importing the same declaration.
 *
 * A model does **limit** the declaration, though not by deriving it but by types: the values of the
 * filters come into `loadData` as one object, and the component gives them to the `getList` of its
 * hooks. Each `getList` is typed by the contract of the query of its entity: a value that the API
 * doesn't take won't compile in the call, and a required parameter won't get `undefined` from an
 * optional filter.
 */

/**
 * The value of a period, exactly what `DateTimeRangePicker` gives: the key of a semantic period, or
 * a pair of dates.
 */
export type PeriodValue = DateTimeRangeValue;

/** A period turned into moments: this is how `loadData` gets it. */
export interface PeriodRange {
	from: IsoDateTime;
	to: IsoDateTime;
}

/**
 * The type of the value of a filter: **what a person chooses**. The value while it is worked with,
 * the value in `loadData` and the data that the filter is prepared with all depend on it.
 */
export enum GlobalFilterType {
	/** A period: a meaning, "the last 7 days", or a pair of dates. */
	Period = "period",
	/** The text of a search on the server. */
	Text = "text",
	/** A record of an entity: one record of the named collection. */
	Entity = "entity",
	/** One option of a list that the loading function prepares. */
	OneOf = "oneOf",
	/** Several options of a list that the loading function prepares. */
	ManyOf = "manyOf",
}

/**
 * The control: **what the filter is shown by**. It is apart from the type of the value: one type
 * can be shown by different controls, as "one of" may be a select, segments or radio buttons. For
 * now each type has one control.
 */
export enum GlobalFilterControl {
	/** The picker of a period with the semantic periods. */
	PeriodPicker = "periodPicker",
	/** The field of a search: the icon of a magnifier and a clearing; Enter applies the changes. */
	TextField = "textField",
	/** The select of an entity, the one that the application gave to `DatasetProvider`. */
	EntitySelect = "entitySelect",
	/**
	 * The select of the kit with the options of the filter; for "many of" it chooses several. It
	 * always has a search among the options.
	 */
	Select = "select",
}

/**
 * An option of a list, what the loading function prepares for a filter "one of" or "many of". Its
 * form belongs to the filter, and not to the control: `GlobalFilterField` turns it into the form of
 * the select.
 */
export interface ChoiceOption {
	/** The identifier of the option: it is what goes into `loadData`. */
	value: string;
	/** The label, as a ready text. */
	label: string;
	/**
	 * A number beside the option, quiet, on the right. When no option has a number, the control shows
	 * none.
	 */
	count?: number;
}

/**
 * The limits of a period, the data that the loading function prepares for a period: nothing before
 * `min` and after `max` can be chosen. Without one there is no bound.
 */
export interface PeriodLimits {
	min?: IsoDateTime | null;
	max?: IsoDateTime | null;
}

/** The data of a filter by the type of its value. `never`, this type needs none. */
export interface FilterDataByType {
	[GlobalFilterType.Period]: PeriodLimits;
	[GlobalFilterType.Text]: never;
	[GlobalFilterType.Entity]: never;
	[GlobalFilterType.OneOf]: readonly ChoiceOption[];
	[GlobalFilterType.ManyOf]: readonly ChoiceOption[];
}

/**
 * A declared global filter.
 *
 * - `TValue` is the value while it is worked with: in the state, the address, the props and
 *   `initial`. For a period it is a meaning, "the last 7 days", and not dates;
 * - `TLoad` is the value in `loadData`. For a period these are moments: the reading, `useLoader`,
 *   turns it at the moment of the call, in the zone of `DateFormatterProvider`;
 * - `TRequired`, the filter is never empty: a cleared one goes back to the value it started with;
 * - `TType` is the type of the value as a literal: it says what data the loading function prepares
 *   for the filter.
 */
export interface GlobalFilter<
	TValue = unknown,
	TLoad = unknown,
	TRequired extends boolean = boolean,
	TType extends GlobalFilterType = GlobalFilterType,
> {
	/** The type of the value: what a person chooses. */
	readonly type: TType;
	/** The control: what the filter is shown by. */
	readonly control: GlobalFilterControl;
	readonly required: TRequired;
	/**
	 * The value to start with. A required one always has it: its factory doesn't compile without it.
	 */
	readonly initial: TValue | undefined;
	/** The schema of the value: what was read from the address is checked by it. */
	readonly schema: z.ZodType;
	/** Whose record is chosen, for a filter by a record of an entity. */
	readonly collection?: CollectionName;
	/**
	 * Turns the value into what `loadData` gets.
	 *
	 * It is a method and not a property with a function because of variance: TypeScript compares the
	 * parameter of a method both ways, and a filter of one kind fits where any filter is taken.
	 */
	toLoad(value: TValue, timeZone: string, now: Date): TLoad;
}

/**
 * The declaration of the filters of a component: the key is the name of the filter in `loadData`,
 * the address and the props.
 */
export type GlobalFilters = Readonly<Record<string, GlobalFilter>>;

/** A component without global filters: it reads everything without parameters. */
export type NoFilters = Record<never, never>;

interface FilterOptions<TValue> {
	required?: false;
	initial?: TValue;
}

/** A required filter doesn't compile without a value to start with: it mustn't be empty. */
interface RequiredFilterOptions<TValue> {
	required: true;
	initial: TValue;
}

/* ================================
 * The factories
 * ================================ */

const zPeriod = z.union([zSemanticPeriod, z.tuple([zIsoDateTime, zIsoDateTime])]);

/**
 * Turns a period into moments. A key goes from "today" in the zone of the screen, taken from `now`,
 * so it has to be called at the moment of the reading and not of a render: a screen that lived
 * through midnight would otherwise read yesterday.
 */
function periodToRange(value: PeriodValue, timeZone: string, now: Date): PeriodRange {
	if (isSemanticPeriod(value)) {
		const { dateFrom, dateTo } = semanticPeriodToUtc(value, timeZone, now);
		return { from: dateFrom, to: dateTo };
	}
	const [from, to] = value;
	return { from, to };
}

function asIs<T>(value: T): T {
	return value;
}

/**
 * A period. While it is worked with, a meaning or a pair of dates; in `loadData`, the moments `{
 * from, to }`.
 *
 * ```ts
 * period: periodFilter({ required: true, initial: SemanticPeriod.Last7Days })
 * ```
 */
export function periodFilter(
	options: RequiredFilterOptions<PeriodValue>,
): GlobalFilter<PeriodValue, PeriodRange, true, GlobalFilterType.Period>;
export function periodFilter(
	options?: FilterOptions<PeriodValue>,
): GlobalFilter<PeriodValue, PeriodRange, false, GlobalFilterType.Period>;
export function periodFilter(
	options: FilterOptions<PeriodValue> | RequiredFilterOptions<PeriodValue> = {},
): GlobalFilter<PeriodValue, PeriodRange, boolean, GlobalFilterType.Period> {
	return {
		type: GlobalFilterType.Period,
		control: GlobalFilterControl.PeriodPicker,
		required: options.required ?? false,
		initial: options.initial,
		schema: zPeriod,
		toLoad: periodToRange,
	};
}

/** Nobody types spaces at the edges on purpose, and there is nothing to search by in them. */
function trimmed(value: string): string {
	return value.trim();
}

/**
 * A search on the server by a text. An empty text is "not set": the control gives it as `null`, and
 * `loadData` has no filter at all.
 *
 * ```ts
 * search: textFilter()
 * // loadData: ({ search }) => [orders.getList({ search })]
 * ```
 */
export function textFilter(
	options: RequiredFilterOptions<string>,
): GlobalFilter<string, string, true, GlobalFilterType.Text>;
export function textFilter(
	options?: FilterOptions<string>,
): GlobalFilter<string, string, false, GlobalFilterType.Text>;
export function textFilter(
	options: FilterOptions<string> | RequiredFilterOptions<string> = {},
): GlobalFilter<string, string, boolean, GlobalFilterType.Text> {
	return {
		type: GlobalFilterType.Text,
		control: GlobalFilterControl.TextField,
		required: options.required ?? false,
		initial: options.initial,
		schema: z.string(),
		toLoad: trimmed,
	};
}

/**
 * A record of an entity, by its identifier. The value is a single one; to wrap it into a list for a
 * parameter that takes a list is the work of `loadData`, which knows the form of the parameter of
 * the API.
 *
 * The record is chosen by the select of this collection: the application gives it to
 * `DatasetProvider`, `selects`, one for every collection of the screen.
 *
 * ```ts
 * customer: entityFilter(CollectionName.Customers)
 * // the page of a customer: <OrderCollection customer={customer.id} />
 * ```
 */
export function entityFilter(
	collection: CollectionName,
	options: RequiredFilterOptions<string>,
): GlobalFilter<string, string, true, GlobalFilterType.Entity>;
export function entityFilter(
	collection: CollectionName,
	options?: FilterOptions<string>,
): GlobalFilter<string, string, false, GlobalFilterType.Entity>;
export function entityFilter(
	collection: CollectionName,
	options: FilterOptions<string> | RequiredFilterOptions<string> = {},
): GlobalFilter<string, string, boolean, GlobalFilterType.Entity> {
	return {
		type: GlobalFilterType.Entity,
		control: GlobalFilterControl.EntitySelect,
		required: options.required ?? false,
		initial: options.initial,
		schema: z.string(),
		collection,
		toLoad: asIs,
	};
}

/**
 * One option of a list. The value is the identifier of the option as a text, the same while it is
 * worked with and in `loadData`. The options are prepared by the function that loads the data of
 * the filters, `ChoiceOption[]` by the key of the filter.
 *
 * ```ts
 * branch: oneOfFilter()
 * // loadFilterData: () => ({ branch: branches.map((b) => ({ value: b.id, label: b.title })) })
 * ```
 */
export function oneOfFilter(
	options: RequiredFilterOptions<string>,
): GlobalFilter<string, string, true, GlobalFilterType.OneOf>;
export function oneOfFilter(
	options?: FilterOptions<string>,
): GlobalFilter<string, string, false, GlobalFilterType.OneOf>;
export function oneOfFilter(
	options: FilterOptions<string> | RequiredFilterOptions<string> = {},
): GlobalFilter<string, string, boolean, GlobalFilterType.OneOf> {
	return {
		type: GlobalFilterType.OneOf,
		control: GlobalFilterControl.Select,
		required: options.required ?? false,
		initial: options.initial,
		schema: z.string(),
		toLoad: asIs,
	};
}

/**
 * Several options of a list. The value is a list of the identifiers of the options, the same while
 * it is worked with and in `loadData`. An empty choice is "not set", and not an empty list: the
 * control gives it as `null`, and `loadData` has no filter at all.
 *
 * ```ts
 * services: manyOfFilter()
 * // loadFilterData: () => ({ services: catalogue.map((s) => ({ value: s.id, label: s.title, count:
 * usage[s.id] })) })
 * ```
 */
export function manyOfFilter(
	options: RequiredFilterOptions<readonly string[]>,
): GlobalFilter<readonly string[], readonly string[], true, GlobalFilterType.ManyOf>;
export function manyOfFilter(
	options?: FilterOptions<readonly string[]>,
): GlobalFilter<readonly string[], readonly string[], false, GlobalFilterType.ManyOf>;
export function manyOfFilter(
	options: FilterOptions<readonly string[]> | RequiredFilterOptions<readonly string[]> = {},
): GlobalFilter<readonly string[], readonly string[], boolean, GlobalFilterType.ManyOf> {
	return {
		type: GlobalFilterType.ManyOf,
		control: GlobalFilterControl.Select,
		required: options.required ?? false,
		initial: options.initial,
		schema: z.array(z.string()).min(1),
		toLoad: asIs,
	};
}

/**
 * The declaration of the global filters, a file beside the component that takes them.
 *
 * ```ts
 * export const orderFilters = defineGlobalFilters({
 * period: periodFilter({ required: true, initial: SemanticPeriod.ThisMonth }),
 * product: entityFilter(CollectionName.Products),
 * });
 * ```
 *
 * A required filter without a value to start with doesn't compile. In case the types were cast, it
 * also throws when declared: an empty required filter would give a request that the server refuses.
 */
export function defineGlobalFilters<TFilters extends GlobalFilters>(filters: TFilters): TFilters {
	for (const [key, declared] of Object.entries(filters)) {
		if (declared.required && declared.initial == null) {
			throw new Error(
				`@verstat/dataset: the global filter "${key}" is required and has no value to start with (initial): it can't be empty.`,
			);
		}
	}
	return filters;
}

/* ================================
 * The types of the values
 * ================================ */

/** The value of a filter while it is worked with. */
export type FilterValueOf<F> = F extends GlobalFilter<infer V, unknown, boolean> ? V : never;

/** The value of a filter in `loadData`. */
export type FilterLoadOf<F> = F extends GlobalFilter<unknown, infer L, boolean> ? L : never;

type IsRequired<F> = F extends GlobalFilter<unknown, unknown, true> ? true : false;

/**
 * An input without filters.
 *
 * It is `Record<string, never>` and not an empty type: an empty one, `{}`, takes an object with any
 * fields, since TypeScript doesn't check it for odd ones, and `fixed={{ customer }}` of a component
 * without filters would compile with no word about it.
 */
export type NoFilter = Record<string, never>;

/**
 * The values of the filters while they are worked with: any may be absent, and `null` means
 * "cleared", over the value to start with too.
 */
export type FilterValues<F extends GlobalFilters> = {
	[K in keyof F]?: FilterValueOf<F[K]> | null;
};

/**
 * What the place of the call gives, `fixed` and `initial`: only the declared keys and their values.
 */
export type FilterInput<F extends GlobalFilters> = [keyof F] extends [never]
	? NoFilter
	: { [K in keyof F]?: FilterValueOf<F[K]> };

type Simplify<T> = { [K in keyof T]: T[K] } & {};

/**
 * What `loadData` gets: the required filters are always there, and the optional ones when they are
 * set. So the contract is checked: `period.from` of an optional period doesn't compile without a
 * check.
 */
export type LoadValues<F extends GlobalFilters> = Simplify<
	{ [K in keyof F as IsRequired<F[K]> extends true ? K : never]: FilterLoadOf<F[K]> } & {
		[K in keyof F as IsRequired<F[K]> extends true ? never : K]?: FilterLoadOf<F[K]>;
	}
>;

/* ================================
 * The data and the labels of the filters
 * ================================ */

/** The data of one filter, by the type of its value. */
export type FilterDataOf<F> =
	F extends GlobalFilter<unknown, unknown, boolean, infer T> ? FilterDataByType[T] : never;

/**
 * What the function that loads the data of the filters gives back: the data **for the filters**, by
 * their keys. For a period these are the limits, and for a choice of a list the options. The key of
 * a filter that needs no data doesn't compile in the object.
 */
export type FilterData<F extends GlobalFilters> = {
	[K in keyof F as [FilterDataOf<F[K]>] extends [never] ? never : K]?: FilterDataOf<F[K]>;
};

/**
 * The labels of a filter, as **ready texts of a translation**, and not keys. The declaration of the
 * filters is a constant of a module and knows no translations, so the texts come from the
 * component, which has `t`.
 */
export interface FilterTexts {
	/** What the filter is called: "Period". */
	label: string;
	/** The hint in an empty control. Without it the control has its own. */
	placeholder?: string;
}

/** The labels of a filter by a record of an entity. */
export interface EntityFilterTexts extends FilterTexts {
	/**
	 * The name of the chosen record by its identifier: `(id) => customers.getById(id)?.name`.
	 *
	 * The filter knows only the identifier, and the summary of a phone and the plate of a fixed
	 * filter show what is chosen in words. While there is no record, `undefined`; without a name it
	 * says "1 selected".
	 */
	nameOf?: (id: string) => string | null | undefined;
}

/** The labels of every declared filter, by their keys. */
export type FilterTextsOf<F extends GlobalFilters> = {
	[K in keyof F]: F[K] extends GlobalFilter<unknown, unknown, boolean, infer T>
		? T extends GlobalFilterType.Entity
			? EntityFilterTexts
			: FilterTexts
		: FilterTexts;
};
