import type { AnyProjectionFields, TotalKind } from "../projection/fields.js";
import { FacetKind, type Facets, FieldType } from "../projection/types.js";

/**
 * The elements of the lists of an item, needed by the totals and by the grouping of elements.
 *
 * A group by a list counts its own elements, and not the records: "Anna → Painting" is the painting
 * that Anna did. For that, the option of each field gathered from the list has to be known for each
 * element, and the values of the fields with a total. It is gathered **once for a base**, and not
 * for a press: neither the records nor the description change by the choice of a person.
 */
export interface ListElements {
	/** Where the elements of each record begin; longer by one than the number of records. */
	offsets: Uint32Array;
	/**
	 * The number of the option of each element, for a list of links whose source is this list. It is
	 * the same number as in the index of the groups of the field; `-1`, the element has no value.
	 */
	slots: ReadonlyMap<string, Int32Array>;
	/**
	 * The value of each element, for a number whose source is this list; `NaN`, there is no number.
	 */
	values: ReadonlyMap<string, Float64Array>;
}

/** A number with a total: the aggregate, and where the value lies. */
export interface TotalPlan {
	field: string;
	kind: TotalKind;
	/** The list whose elements hold the value; `null`, only the record has it. */
	list: string | null;
}

export interface ElementIndex {
	/**
	 * The elements by the name of the list of an item, only for the lists that the description refers
	 * to.
	 */
	lists: ReadonlyMap<string, ListElements>;
	/** The value of each record, by a field with a total; `NaN`, there is no number. */
	recordValues: ReadonlyMap<string, Float64Array>;
	/** The fields with a total, in the order of the description. Empty, there are no totals. */
	totals: readonly TotalPlan[];
}

/** The value by a path with dots: `"worker.externalId"`. */
export function readPath(value: unknown, path: string): unknown {
	let current = value;
	for (const part of path.split(".")) {
		if (typeof current !== "object" || current === null) return undefined;
		current = (current as Record<string, unknown>)[part];
	}
	return current;
}

function numberOf(value: unknown): number {
	return typeof value === "number" && !Number.isNaN(value) ? value : Number.NaN;
}

/**
 * The number of an element. The path to it is a plain text, which the compiler checks against
 * nothing, so a value that isn't a number is refused here: money is a string, and the total of a
 * group would be empty with no word about it. An element without the value is no mistake.
 */
function elementNumberOf(
	value: unknown,
	field: string,
	source: { list: string; path: string },
): number {
	if (value !== null && value !== undefined && typeof value !== "number") {
		throw new Error(
			`@verstat/dataset: the total of the field "${field}" is counted by "${source.path}" in the elements of "${source.list}", and there is a value that isn't a number: ${JSON.stringify(value)}.`,
		);
	}
	return numberOf(value);
}

/**
 * Gathers the elements of the lists and the values of the totals by the description of the fields.
 *
 * The number of the option of an element is looked up by its key among the options of the index of
 * the groups: a group and its elements read the same numbers, so the element "Anna" gets where the
 * group "Anna" is.
 *
 * @param items the base, everything that was read, by the same places as in the index of the groups
 */
export function elementIndexOf(
	items: readonly object[],
	fields: AnyProjectionFields,
	groupIndex: Facets,
): ElementIndex {
	const totals: TotalPlan[] = [];
	const slotSources = new Map<
		string,
		{ list: string; path: string; slotOf: Map<string, number> }
	>();
	const valueSources = new Map<string, { list: string; path: string }>();
	const listNames = new Set<string>();

	for (const [name, field] of Object.entries(fields)) {
		if (!field) continue;
		if (field.type === FieldType.Number && field.total) {
			totals.push({ field: name, kind: field.total, list: field.from?.list ?? null });
			if (field.from) {
				valueSources.set(name, field.from);
				listNames.add(field.from.list);
			}
		}
		if (field.type === FieldType.ReferenceList && field.group && field.from) {
			const facet = groupIndex[name];
			if (!facet || facet.kind !== FacetKind.Options) continue;
			const slotOf = new Map<string, number>();
			for (const [slot, option] of facet.options.entries()) slotOf.set(option.key, slot);
			slotSources.set(name, { ...field.from, slotOf });
			listNames.add(field.from.list);
		}
	}

	const lists = new Map<string, ListElements>();
	for (const list of listNames) {
		const offsets = new Uint32Array(items.length + 1);
		const elements: unknown[] = [];
		items.forEach((item, position) => {
			const value = (item as Record<string, unknown>)[list];
			if (Array.isArray(value)) for (const element of value) elements.push(element);
			offsets[position + 1] = elements.length;
		});

		const slots = new Map<string, Int32Array>();
		for (const [name, source] of slotSources) {
			if (source.list !== list) continue;
			const own = new Int32Array(elements.length);
			elements.forEach((element, at) => {
				const key = readPath(element, source.path);
				own[at] = key === null || key === undefined ? -1 : (source.slotOf.get(String(key)) ?? -1);
			});
			slots.set(name, own);
		}

		const values = new Map<string, Float64Array>();
		for (const [name, source] of valueSources) {
			if (source.list !== list) continue;
			const own = new Float64Array(elements.length);
			elements.forEach((element, at) => {
				own[at] = elementNumberOf(readPath(element, source.path), name, source);
			});
			values.set(name, own);
		}

		lists.set(list, { offsets, slots, values });
	}

	const recordValues = new Map<string, Float64Array>();
	for (const plan of totals) {
		const own = new Float64Array(items.length);
		items.forEach((item, position) => {
			own[position] = numberOf((item as Record<string, unknown>)[plan.field]);
		});
		recordValues.set(plan.field, own);
	}

	return { lists, recordValues, totals };
}

/** An aggregate of numbers; `NaN` is left out. Without a single number, `null`. */
export function aggregate(values: Iterable<number>, kind: TotalKind): number | null {
	let count = 0;
	let sum = 0;
	let min = Number.POSITIVE_INFINITY;
	let max = Number.NEGATIVE_INFINITY;
	for (const value of values) {
		if (Number.isNaN(value)) continue;
		count++;
		sum += value;
		if (value < min) min = value;
		if (value > max) max = value;
	}
	if (count === 0) return null;
	switch (kind) {
		case "sum":
			return sum;
		case "avg":
			return sum / count;
		case "min":
			return min;
		case "max":
			return max;
	}
}

/** The totals by the values of the records at these places: that is how the line "Total" counts. */
export function recordTotalsOf(
	index: ElementIndex,
	positions: ArrayLike<number>,
): Readonly<Record<string, number | null>> {
	const totals: Record<string, number | null> = {};
	for (const plan of index.totals) {
		const values = index.recordValues.get(plan.field) as Float64Array;
		totals[plan.field] = aggregate(pick(values, positions), plan.kind);
	}
	return totals;
}

function* pick(values: Float64Array, positions: ArrayLike<number>): Iterable<number> {
	for (let at = 0; at < positions.length; at++) yield values[positions[at]!]!;
}
