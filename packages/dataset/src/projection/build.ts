import { filterTypeOf } from "../local-filters/types/registry.js";
import { type AnyProjection, SEARCH_FIELD } from "./define.js";
import { isEmptyValue } from "./empty.js";
import { type AnyProjectionFields, type ProjectionField, searchPathsOf } from "./fields.js";
import {
	BOOLEAN_FALSE_SLOT,
	BOOLEAN_TRUE_SLOT,
	type Facet,
	FacetKind,
	type FacetMembers,
	type FacetOption,
	type Facets,
	FieldType,
	type LookupInput,
	ProjectionComputeError,
	type SourceInput,
} from "./types.js";

export { isEmptyValue } from "./empty.js";

/* ================================
 * The indexes of the lookups
 * ================================ */

/**
 * Groups a lookup by the key on its side, once for a building.
 *
 * This is what `byKey` is for: without the index, the answer to "how many copies has the book"
 * would cost a walk over the whole lookup at every row, 39 ms against 0.33 ms when it was measured,
 * and the difference grows as the product of the two sizes.
 */
function groupByKey(items: readonly unknown[], key: string): ReadonlyMap<string, unknown[]> {
	const index = new Map<string, unknown[]>();

	for (const item of items) {
		const parent = (item as Record<string, unknown>)[key];
		if (typeof parent !== "string") continue;

		const bucket = index.get(parent);
		if (bucket) bucket.push(item);
		else index.set(parent, [item]);
	}

	return index;
}

/**
 * An index by a unique key on the side of the lookup: one record for a key, and not a group.
 *
 * Two records with one such key are an error of the data, and it can't be passed over: "whichever
 * came first" looks right until the day it is the wrong one.
 */
function indexByUniqueKey(
	items: readonly unknown[],
	key: string,
	name: string,
): ReadonlyMap<string, unknown> {
	const index = new Map<string, unknown>();

	for (const item of items) {
		const value = (item as Record<string, unknown>)[key];
		if (typeof value !== "string") continue;

		if (index.has(value)) {
			throw new Error(
				`@verstat/dataset: the lookup "${name}" is declared unique by "${key}", and has the value "${value}" twice.`,
			);
		}
		index.set(value, item);
	}

	return index;
}

/**
 * What comes for a lookup declared by a model, with the indexes of the hook of its entity. A lookup
 * from a query comes without them, and can take the place of one with a model only past the types.
 * It is refused then by its name, instead of leaving every record without a link.
 */
function entityInput(input: SourceInput<unknown>, name: string): LookupInput<unknown> {
	if (!("itemsById" in input) || !("itemsByNaturalKey" in input)) {
		throw new Error(
			`@verstat/dataset: the lookup "${name}" is declared by a model, and came without the indexes of the hook of its entity.`,
		);
	}
	return input as LookupInput<unknown>;
}

function indexLookups(
	spec: AnyProjection,
	inputs: Record<string, SourceInput<unknown>>,
): Record<string, ReadonlyMap<string, unknown>> {
	const indexed: Record<string, ReadonlyMap<string, unknown>> = {};

	for (const [name, declaration] of Object.entries(spec.lookups)) {
		const input = inputs[name];
		if (!input)
			throw new Error(`@verstat/dataset: the lookup "${name}" is declared, and wasn't given.`);

		switch (declaration.strategy) {
			// There is nothing to build for byId and byNaturalKey: the hook of the entity keeps both
			// indexes.
			case "byId":
				indexed[name] = entityInput(input, name).itemsById;
				break;
			case "byNaturalKey": {
				const entity = entityInput(input, name);
				// A model without a natural key gives an empty index. With no word about it, that would look
				// as if no record had a link, an answer that is likely, and wrong. The model is asked, and
				// not the index: a declared key may be empty in every record, and that is no mistake.
				if (declaration.model.naturalKey === undefined) {
					throw new Error(
						`@verstat/dataset: the lookup "${name}" is linked by its natural key, and the model "${declaration.model.name}" doesn't declare one (naturalKey).`,
					);
				}
				indexed[name] = entity.itemsByNaturalKey;
				break;
			}
			case "byUniqueKey":
				indexed[name] = indexByUniqueKey(input.items, declaration.key, name);
				break;
			case "byKey":
				indexed[name] = groupByKey(input.items, declaration.key);
				break;
			// A lookup from a query has no indexes of the hook of an entity. It is built in the same way
			// as by a unique key of a model, and refuses two records with one key as well.
			case "queryByUniqueKey":
				indexed[name] = indexByUniqueKey(input.items, declaration.key, name);
				break;
		}
	}

	return indexed;
}

/* ================================
 * Gathering the options of the filters and of the groups
 * ================================ */

/*
 * What to gather is said by **the type of the filter** that the field declares, and not by the type
 * of the attribute: the engine asks the registry of types which kind it needs, `FacetKind`. There
 * are as many kinds as the types need, and a new one appears here together with a type that these
 * aren't enough for. A field that is only grouped has no filter, and there the type of the
 * attribute says the kind, in `facetKindOf`.
 */

/*
 * Together with the numbers, **the membership** is written down: which options each record has,
 * `FacetMembers`. By it the local filters check a choice and count the numbers anew, and the
 * grouping lays the records out, without reading the objects of the records. To count on every
 * action of a person as it is counted here would open anew the options that are known already.
 */

/** What the two have in common: the membership, while it is gathered. */
interface MembersDraft {
	/**
	 * Where the options of each record start. The length is known beforehand: there are as many
	 * records as came in.
	 */
	offsets: Uint32Array;
	/**
	 * The numbers of the options in a row. How many there will be for a list of links can't be known
	 * beforehand.
	 */
	slots: number[];
}

interface OptionsAccumulator extends MembersDraft {
	kind: FacetKind.Options;
	/** The options in the order they were met: the place in the list is the number of an option. */
	options: FacetOption[];
	slotByKey: Map<string, number>;
}

interface BooleanAccumulator extends MembersDraft {
	kind: FacetKind.Boolean;
	trueCount: number;
	falseCount: number;
}

type Accumulator = OptionsAccumulator | BooleanAccumulator;

function createAccumulator(kind: FacetKind, size: number): Accumulator {
	const draft: MembersDraft = { offsets: new Uint32Array(size + 1), slots: [] };

	switch (kind) {
		case FacetKind.Options:
			return { kind, ...draft, options: [], slotByKey: new Map() };
		case FacetKind.Boolean:
			return { kind, ...draft, trueCount: 0, falseCount: 0 };
	}
}

/**
 * Counts a record in an option, and writes the number of the option down for the record.
 *
 * `from` is where the options of the record begin. A record is in an option once: a list may hold one
 * link twice, and counted twice the record would make the number beside the option larger than the
 * number of records after choosing it.
 *
 * An option is unique **by its key**, and not by the reference to its object. A lookup gives one
 * and the same object, and the references would match by themselves, but that can't be relied on:
 * two authors with one identifier must never get into a filter twice.
 */
function countOption(
	accumulator: OptionsAccumulator,
	from: number,
	key: string,
	value: unknown,
): void {
	const { options, slotByKey, slots } = accumulator;
	const known = slotByKey.get(key);
	if (known === undefined) {
		slotByKey.set(key, options.length);
		slots.push(options.length);
		options.push({ key, value, count: 1 });
		return;
	}

	if (slots.indexOf(known, from) !== -1) return;
	options[known]!.count += 1;
	slots.push(known);
}

/**
 * An option of a link: what makes it unique, and what it is.
 *
 * The key is read by the path of the declaration, and the engine needs it only to tell the options
 * apart. The value goes as it is, and whoever draws the filter takes the label out of it.
 */
interface FacetEntry {
	key: string;
	value: unknown;
}

/**
 * A record with an empty value is counted nowhere, neither in an option nor in a number. It has no
 * options in the membership either, so it passes no choice, and the number beside an option is the
 * number of records after choosing it.
 *
 * `index` is the number of the record, its place in `items`.
 */
function accumulate(
	accumulator: Accumulator,
	index: number,
	value: unknown,
	entries?: FacetEntry[],
): void {
	// The start is written for an empty record too: its stretch of options is just of no length.
	const from = accumulator.slots.length;
	accumulator.offsets[index] = from;
	if (isEmptyValue(value)) return;

	switch (accumulator.kind) {
		case FacetKind.Options:
			// A link has one option, and a record with a list of links gets into several, so the sum of
			// the numbers is rightly greater than the number of records, and they can't be added up.
			for (const entry of entries ?? []) {
				countOption(accumulator, from, entry.key, entry.value);
			}
			return;

		// Everything that isn't `true` is "no".
		case FacetKind.Boolean:
			if (value === true) {
				accumulator.trueCount += 1;
				accumulator.slots.push(BOOLEAN_TRUE_SLOT);
			} else {
				accumulator.falseCount += 1;
				accumulator.slots.push(BOOLEAN_FALSE_SLOT);
			}
			return;
	}
}

/**
 * The membership in its final form: closes the last stretch, and puts the numbers into a typed
 * array.
 */
function membersOf(accumulator: Accumulator, slotCount: number): FacetMembers {
	const { offsets, slots } = accumulator;
	offsets[offsets.length - 1] = slots.length;

	return { offsets, slots: Uint32Array.from(slots), slotCount };
}

/** The engine sets no order of the options: the type of the filter chooses it. */
function toFacet(accumulator: Accumulator): Facet {
	switch (accumulator.kind) {
		case FacetKind.Options:
			return {
				kind: accumulator.kind,
				options: accumulator.options,
				members: membersOf(accumulator, accumulator.options.length),
			};
		case FacetKind.Boolean:
			return {
				kind: accumulator.kind,
				trueCount: accumulator.trueCount,
				falseCount: accumulator.falseCount,
				members: membersOf(accumulator, 2),
			};
	}
}

/* ================================
 * The paths
 * ================================ */

/**
 * Reads a path of one step: `owner.lastName`, `tags.title`, or just the name of a field.
 *
 * The path is taken apart **once for a building**, and not at every row: `split('.')` inside the
 * loop costs 0.39 ms for ten thousand rows, and a getter that is ready 0.06 ms.
 *
 * A list in the first segment is unrolled: `tags.title` gives a value for each element, and not
 * one.
 */
function compilePath(path: string): (item: Record<string, unknown>) => unknown[] {
	const dot = path.indexOf(".");
	if (dot < 0) return (item) => [item[path]];

	const head = path.slice(0, dot);
	const tail = path.slice(dot + 1);

	/**
	 * Both segments are checked by the type of the description, but the engine takes a description
	 * without its types too. So a mistake is caught here as well, at the first object without such a
	 * field. The form is checked, and not the value: a link that is empty in every record is allowed,
	 * and an object without the named field is a mistake.
	 */
	let checked = false;
	const check = (value: object): void => {
		if (checked) return;
		checked = true;
		if (tail in value) return;

		throw new Error(
			`@verstat/dataset: the path "${path}" leads nowhere: the value of "${head}" has no field "${tail}".`,
		);
	};

	return (item) => {
		const value = item[head];
		if (value === null || value === undefined) return [];

		if (Array.isArray(value)) {
			const out: unknown[] = [];
			for (const element of value) {
				if (element && typeof element === "object") check(element);
				out.push((element as Record<string, unknown>)?.[tail]);
			}
			return out;
		}

		if (typeof value === "object") check(value);
		return [(value as Record<string, unknown>)[tail]];
	};
}

/* ================================
 * The search
 * ================================ */

/**
 * What a value turns into in the text for the search.
 *
 * Yes or no gives nothing: there is no sense in searching for them as texts. Neither does an
 * object: a path leads into it, and not a guess of the engine which of its fields is the label.
 */
function searchTextOf(value: unknown): string {
	if (value === null || value === undefined) return "";
	if (typeof value === "boolean") return "";
	if (typeof value === "object") return "";
	return String(value);
}

/**
 * Reads the text for the search: the same path, with the values put into one text.
 *
 * It doesn't take the path apart by itself but uses [`compilePath`](#compilePath): two readings of
 * one syntax would be two places where it can differ.
 */
function compileSearchGetter(path: string): (item: Record<string, unknown>) => string {
	const read = compilePath(path);

	return (item) => {
		let text = "";
		for (const value of read(item)) {
			const part = searchTextOf(value);
			// Empty ones leave no separators behind: there is nothing to find by them.
			if (part) text = text ? `${text} ${part}` : part;
		}
		return text;
	};
}

/* ================================
 * The building
 * ================================ */

export interface BuildInput {
	source: readonly unknown[];
	/**
	 * The lookups. One declared by a model needs the hook of its entity, with the indexes ready,
	 * `LookupInput`; one from a query, only its records and whether they are ready, `SourceInput`.
	 */
	lookups?: Record<string, SourceInput<unknown>>;
}

export interface BuildResult {
	items: Record<string, unknown>[];
	/** The options of the filters, for the fields that declare a filter. */
	facets: Facets;
	/**
	 * The options and the membership of the records, for the fields that declare a grouping. The form
	 * is that of `facets`, and for a field with a filter it is **the same object**: a group and a
	 * filter read the same numbers of options. Every such field has its key, also when there is no
	 * data.
	 */
	groupIndex: Facets;
}

/**
 * Builds the items, the options of the filters and the index of the groups **in one walk** over the
 * main list.
 *
 * There is one walk since the options are gathered from the values that are already joined: the
 * author is put in, and right away goes into the set of options. Gathered before that, the filters
 * would hold identifiers.
 *
 * There are exactly as many items as records came in: a lookup never multiplies the rows, whatever
 * its value is.
 *
 * What is filtered, grouped and searched is taken from the description of the fields. Without one
 * the projection is built in the same way, with no options and an empty text for the search: a
 * select or a file takes it so, and needs neither.
 *
 * It is a pure function, with neither React nor input or output. So it is tested by a call, and can
 * move into a web worker when the amount of data asks for it.
 */
export function buildProjection(
	spec: AnyProjection,
	input: BuildInput,
	fields: AnyProjectionFields = {},
): BuildResult {
	const lookups = indexLookups(spec, input.lookups ?? {});
	const derived = spec.derived ?? {};
	const searchGetters = searchPathsOf(fields).map(compileSearchGetter);

	const facetPlans = compileFacets(fields, input.source.length);

	const items: Record<string, unknown>[] = new Array(input.source.length);

	for (let index = 0; index < input.source.length; index++) {
		const row = input.source[index] as Record<string, unknown>;
		const item: Record<string, unknown> = { id: row.id };

		for (const name of spec.from) item[name] = row[name];

		for (const [name, field] of Object.entries(derived)) {
			try {
				// The types are gone at the border of the engine: the exact ones come from
				// `defineProjection`, and here any projection is worked on.
				item[name] = (field.compute as (row: unknown, lookups: unknown) => unknown)(row, lookups);
			} catch (cause) {
				// Incomplete data is never shown: a `null` put in with no word about it would give a
				// collection that looks as if it works, and lies.
				throw new ProjectionComputeError(name, String(row.id), cause);
			}
		}

		// The text for the search is put together here, once: on every press of a key it would cost
		// 1.67 ms, against 0.17 ms by a field that is ready.
		let search = "";
		for (const getText of searchGetters) {
			const text = getText(item);
			if (text) search = search ? `${search} ${text}` : text;
		}
		item[SEARCH_FIELD] = search.toLowerCase();

		for (const plan of facetPlans) {
			accumulate(plan.accumulator, index, plan.read(item), plan.entriesOf?.(item));
		}

		items[index] = item;
	}

	// Every declared field has its key, also when there is no data at all: a screen doesn't depend on
	// whether there are records, and the control of a filter needn't check that its facet exists.
	const facets: Facets = {};
	const groupIndex: Facets = {};
	for (const plan of facetPlans) {
		const facet = toFacet(plan.accumulator);
		if (plan.forFilter) facets[plan.name] = facet;
		if (plan.forGroup) groupIndex[plan.name] = facet;
	}

	return { items, facets, groupIndex };
}

/**
 * How one facet is gathered: what tells that a value is empty, and what gives its options.
 *
 * `read` answers whether there is a value at all, and an empty one isn't counted. `entriesOf` is
 * there for options: the engine reads what tells them apart by the key of the description of a
 * link.
 *
 * What is gathered goes into the options of the filters, into the index of the groups, or into
 * both, and then it is one and the same object, and not two copies.
 */
interface FacetPlan {
	name: string;
	accumulator: Accumulator;
	read: (item: Record<string, unknown>) => unknown;
	entriesOf?: (item: Record<string, unknown>) => FacetEntry[];
	/** The field declares a filter: what is gathered goes into `facets`. */
	forFilter: boolean;
	/** The field declares a grouping: what is gathered goes into `groupIndex`. */
	forGroup: boolean;
}

/**
 * What to gather: for a field with a filter the type of the filter says it, and for a field that is
 * only grouped the type of the attribute, two answers for yes or no, and the options that occur for
 * the others.
 */
function facetKindOf(field: ProjectionField): FacetKind {
	if (field.filter) return filterTypeOf(field.filter.type).facet;
	return field.type === FieldType.Boolean ? FacetKind.Boolean : FacetKind.Options;
}

function compileFacets(fields: AnyProjectionFields, size: number): FacetPlan[] {
	const plans: FacetPlan[] = [];

	for (const [name, field] of Object.entries(fields)) {
		if (!field) continue;
		const forFilter = field.filter !== null;
		const forGroup = field.group;
		if (!forFilter && !forGroup) continue;

		// The name of a facet is the name of its field: the control of a filter and the grouping find
		// it by that.
		const facet = facetKindOf(field);
		const accumulator = createAccumulator(facet, size);
		const readField = (item: Record<string, unknown>) => item[name];
		const role = forFilter ? "a filter" : "a grouping";

		if (facet !== FacetKind.Options) {
			plans.push({ name, accumulator, read: readField, forFilter, forGroup });
			continue;
		}

		// A number is an option too: the numbers that occur, with how often they do. A range works on
		// them: it chooses the options from one to another, and the same common walk over the numbers
		// of options narrows the records and counts the histogram of the slider anew. The key is the
		// number as a text, and what isn't a number is no option.
		if (field.type === FieldType.Number) {
			plans.push({
				name,
				accumulator,
				read: readField,
				forFilter,
				forGroup,
				entriesOf: (item) => {
					const value = item[name];
					return typeof value === "number" && Number.isFinite(value)
						? [{ key: String(value), value }]
						: [];
				},
			});
			continue;
		}

		// A text is its own option, and so is a value of an enumeration: the key of the option is the
		// value. A text with nothing to see is no option: a group with an empty label would be
		// invisible. The component gives the label of an enumeration, and its declaration the order;
		// the engine gathers only the values that occur.
		if (field.type === FieldType.Text || field.type === FieldType.Enum) {
			plans.push({
				name,
				accumulator,
				read: readField,
				forFilter,
				forGroup,
				entriesOf: (item) => {
					const value = item[name];
					return typeof value === "string" && value.trim() !== "" ? [{ key: value, value }] : [];
				},
			});
			continue;
		}

		// What tells the options of links apart is said by the key of the description.
		if (field.type !== FieldType.Reference && field.type !== FieldType.ReferenceList) {
			throw new Error(
				`@verstat/dataset: ${role} by the field "${name}" needs its options, and an attribute of the type "${field.type}" has none.`,
			);
		}

		// Links without a key can't be gathered: what tells their options apart is the one thing the
		// engine can't find out by itself. The factory doesn't compile without a key; this is for a
		// description put together past the types.
		if (!field.key) {
			throw new Error(
				`@verstat/dataset: ${role} by the field "${name}" needs a key of the link: name in \`key\` what tells one option from another.`,
			);
		}

		const readKeys = compilePath(`${name}.${field.key}`);

		plans.push({
			name,
			accumulator,
			read: readField,
			forFilter,
			forGroup,
			entriesOf: (item) => {
				const keys = readKeys(item);
				const value = item[name];
				// A list of links: the keys are laid out by the elements, and the value is taken for each;
				// a single link has one element.
				const values = Array.isArray(value) ? value : [value];
				const entries: FacetEntry[] = [];

				for (let index = 0; index < keys.length; index++) {
					const key = keys[index];
					if (key === null || key === undefined) continue;

					entries.push({ key: String(key), value: values[index] });
				}

				return entries;
			},
		});
	}

	return plans;
}
