import { SEARCH_FIELD } from "../projection/define.js";
import type { AnyProjectionFields } from "../projection/fields.js";
import type { Facets } from "../projection/types.js";
import { filterTypeOf, type LocalFilterValue, type LocalFilterValues } from "./types/registry.js";

/* ================================
 * The state
 * ================================
 *
 * The value of a filter names its type, and carries what the person chose for it. Which values there
 * are, and which options are chosen in them, is known by the type, `types/`; here is only what is
 * common to all: the search, and one walk over the base that gives both what is visible and the
 * numbers beside the options.
 *
 * Inside a field the choices are joined, and between the fields they have to hold together: "the
 * status is new or paid" and "the customer is Anna". */

/**
 * What narrows the base: the text of the search as the person typed it, and the values of the
 * filters.
 */
export interface LocalFilterState {
	search: string;
	values: LocalFilterValues;
}

/**
 * Whether anything is chosen in a value. A value with nothing chosen is the same as a filter that
 * is off: it isn't kept in the state, or the filter would count as on without a condition. What
 * counts as a choice is answered by the type.
 */
export function isActiveValue(value: LocalFilterValue): boolean {
	return filterTypeOf(value.type).isActive(value);
}

/* ================================
 * The search
 * ================================ */

/**
 * The words of the search: in lower case, without empty ones. A record passes when its text for the
 * search has **every** word: "anna 067" finds Anna by her name and her phone at once, instead of
 * looking for the whole phrase.
 */
export function searchWords(text: string): string[] {
	return text.trim().toLowerCase().split(/\s+/).filter(Boolean);
}

/* ================================
 * Narrowing: what is visible and the numbers in one walk
 * ================================ */

/**
 * The numbers beside the options, by the names of the fields: the place in the list is the number
 * of the option in the engine, `LocalFilterOption.slot`. The last place, `slotCount`, is the
 * records with no value.
 */
export type LocalFilterCounts = Readonly<Record<string, Uint32Array>>;

export interface LocalNarrowing<T> {
	/**
	 * What passed the search and the filters. With no conditions, the base itself by the same
	 * reference.
	 */
	visible: readonly T[];
	/**
	 * The same as flags by the places in the base: `1`, the record passed. By them the sorting and
	 * the grouping take what is visible out of their places in the base, without comparing records.
	 * `null`, nothing is narrowed, and everything passed.
	 */
	passed: Uint8Array | null;
	/**
	 * The numbers beside the options as the records are narrowed now. `null`, nothing is narrowed:
	 * the numbers are those of the building, and there is nothing to count.
	 */
	counts: LocalFilterCounts | null;
}

/** One field with a filter in the walk: its membership, its choice and its counts. */
interface FieldPass {
	offsets: Uint32Array;
	slots: Uint32Array;
	/** The number for the records with no value, next after the last option of the field. */
	emptySlot: number;
	/** Longer by one than the number of options: the last place is for the records with no value. */
	counts: Uint32Array;
	/** Flags of the chosen options by their numbers. `null`, nothing is chosen in the filter. */
	selected: Uint8Array | null;
}

/** Counts a record in all of its options of the field, or under the number of the empty ones. */
function count(pass: FieldPass, index: number): void {
	const { offsets, slots, counts } = pass;
	const start = offsets[index];
	const end = offsets[index + 1]!;
	if (start === end) {
		counts[pass.emptySlot]! += 1;
		return;
	}
	for (let at = start; at! < end; at!++) counts[slots[at!]!]! += 1;
}

/**
 * The values of the filters belong only to fields that declare a filter, and only of its type.
 * Anything else is a mistake of the author, and not of the data, and is told at once: otherwise the
 * filter would narrow nothing, with no word about it.
 */
function assertValues(fields: AnyProjectionFields, values: LocalFilterValues): void {
	for (const [name, value] of Object.entries(values)) {
		const field = fields[name];
		if (!field)
			throw new Error(
				`@verstat/dataset: a filter is set by the field "${name}", and the description of the fields has no such field.`,
			);
		if (!field.filter) {
			throw new Error(
				`@verstat/dataset: a filter is set by the field "${name}", and it declares none (filter: true).`,
			);
		}
		if (value.type !== field.filter.type) {
			throw new Error(
				`@verstat/dataset: the field "${name}" has a filter of the type "${field.filter.type}", and was given a value of the type "${value.type}".`,
			);
		}
	}
}

/**
 * Narrows the base by the search and the filters, and counts the numbers beside the options anew,
 * **in one walk**, and always from the base: otherwise one condition of five couldn't be taken off.
 *
 * **The number beside an option is how many records will be left when it is chosen.** So a filter
 * doesn't count in the numbers of its own field: those of "Status" are counted by the records that
 * pass the search and every filter but "Status". This gives the rule of the walk:
 *
 * - a record that passed everything is visible, and is counted for every field;
 * - one that failed exactly one filter is counted only for the field of that filter: take that
 *   choice off, and it comes back;
 * - one that failed the search or two filters is counted nowhere.
 *
 * **The records aren't read for that,** but for the text of the search. Which options a record has
 * was written down when the projection was built, `FacetMembers`, and the walk goes over the
 * numbers in typed arrays, with no links, no keys and no `Map`. The filter with the counting costs
 * less than the filter alone cost by objects.
 *
 * **The check and the count read the same numbers,** so the number beside an option and the result
 * of choosing it can't part: a record is in an option when, and only when, its choice lets the
 * record through.
 *
 * With no conditions there is no walk at all: the base itself is given back by the same reference,
 * with no copy and no flags, and the numbers stay those of the building.
 *
 * It is a pure function outside of React, so the walk can move into a web worker when the amount of
 * data asks for it.
 */
export function narrowLocally<T>(
	items: readonly T[],
	fields: AnyProjectionFields,
	facets: Facets,
	state: LocalFilterState,
): LocalNarrowing<T> {
	assertValues(fields, state.values);

	const words = searchWords(state.search);
	const chosen = Object.entries(state.values).filter(([, value]) => isActiveValue(value));

	if (words.length === 0 && chosen.length === 0) {
		return { visible: items, passed: null, counts: null };
	}

	const total = items.length;
	const counts: Record<string, Uint32Array> = {};
	/** Every field with a filter: the numbers are counted for them. */
	const passes: FieldPass[] = [];
	/** Those of them where something is chosen: a record is checked by them. */
	const active: FieldPass[] = [];

	for (const [name, field] of Object.entries(fields)) {
		if (!field?.filter) continue;

		const facet = facets[name];
		if (!facet) {
			throw new Error(
				`@verstat/dataset: the field "${name}" has a filter and no options: they were gathered by another description of the fields.`,
			);
		}

		const { offsets, slots, slotCount } = facet.members;
		// The index goes by places, and is right only for the list it was built with.
		if (total > 0 && offsets.length !== total + 1) {
			throw new Error(
				`@verstat/dataset: the options of the field "${name}" were gathered for another set of records (${offsets.length - 1} against ${total}).`,
			);
		}

		// The place for the records with no value is after the last option, `FacetMembers`.
		const pass: FieldPass = {
			offsets,
			slots,
			emptySlot: slotCount,
			counts: new Uint32Array(slotCount + 1),
			selected: null,
		};
		counts[name] = pass.counts;
		passes.push(pass);

		const value = state.values[name];
		if (value && isActiveValue(value)) {
			pass.selected = new Uint8Array(slotCount + 1);
			for (const slot of filterTypeOf(value.type).slotsOf(value, facet)) pass.selected[slot] = 1;
			active.push(pass);
		}
	}

	const visible: T[] = [];
	const passed = new Uint8Array(total);
	const wordCount = words.length;
	const activeCount = active.length;
	const passCount = passes.length;

	// Loops by an index, and not `for…of`: the body runs for every record at every press of a key.
	rows: for (let index = 0; index < total; index++) {
		const item = items[index]!;

		if (wordCount > 0) {
			const haystack = (item as Record<string, unknown>)[SEARCH_FIELD];
			if (typeof haystack !== "string") continue;
			for (let w = 0; w < wordCount; w++) {
				if (!haystack.includes(words[w]!)) continue rows;
			}
		}

		// Which filter the record failed. A second one, and nobody needs it.
		let failed: FieldPass | null = null;

		for (let a = 0; a < activeCount; a++) {
			const pass = active[a]!;
			const selected = pass.selected as Uint8Array;
			const { offsets, slots } = pass;
			const start = offsets[index];
			const end = offsets[index + 1]!;
			// A record with no value passes only when the option of the empty ones is chosen.
			let matches = start === end && selected[pass.emptySlot] === 1;

			for (let at = start; at! < end; at!++) {
				if (selected[slots[at!]!] === 1) {
					matches = true;
					break;
				}
			}

			if (!matches) {
				if (failed !== null) continue rows;
				failed = pass;
			}
		}

		if (failed === null) {
			visible.push(item);
			passed[index] = 1;
			for (let p = 0; p < passCount; p++) count(passes[p]!, index);
		} else {
			count(failed, index);
		}
	}

	return { visible, passed, counts };
}
