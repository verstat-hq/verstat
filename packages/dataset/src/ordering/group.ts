import { enumRankOf } from "../projection/enum-rank.js";
import type {
	AnyProjectionFields,
	EnumTexts,
	EnumValueTexts,
	ProjectionField,
} from "../projection/fields.js";
import {
	BOOLEAN_FALSE_SLOT,
	BOOLEAN_TRUE_SLOT,
	type Facet,
	FacetKind,
	type FacetMembers,
	type Facets,
	FieldType,
} from "../projection/types.js";
import { variantLabelOf } from "../projection/variant-label.js";
import { aggregate, type ElementIndex, type ListElements } from "./elements.js";
import { firstDirectionOf } from "./sort.js";
import {
	type GroupHeader,
	type GroupLevel,
	GroupMode,
	type GroupRange,
	type SortDirection,
	type SortKey,
} from "./types.js";

/** The labels of the groups of yes or no, as ready texts of the language of the interface. */
export interface GroupTexts {
	yes: string;
	no: string;
	/** The labels of the values of the enumerations, by the name of the field. */
	enums?: EnumTexts;
}

/**
 * The options of a field for the headers of the groups, by the number of the option in the index of
 * the groups.
 *
 * They are counted once for a building and a language, and not at every press: neither the labels
 * nor their alphabet depend on the choice of a person. The layout then compares the places as
 * numbers, instead of texts by `Intl.Collator`.
 */
export interface VariantNames {
	/** The label of the option, the same it has in a filter, `variantLabelOf`. */
	labels: readonly string[];
	/**
	 * The key of the option: the key of the group is put together from it. The number of the option
	 * won't do for that: it depends on the order of the data, and after a new reading another group
	 * would turn out collapsed.
	 */
	keys: readonly string[];
	/** The place of the label by the alphabet of the language; equal labels have one place. */
	rank: Uint32Array;
}

/**
 * The options of a field: labels, keys and places by the alphabet. The numbers of yes or no never
 * change, `BOOLEAN_TRUE_SLOT` and `BOOLEAN_FALSE_SLOT`.
 */
export function variantNamesOf(
	field: ProjectionField,
	facet: Facet,
	texts: GroupTexts,
	collator: Intl.Collator,
	/** The labels of the values of this field, if it is an enumeration. */
	values?: EnumValueTexts,
): VariantNames {
	let labels: string[];
	let keys: string[];

	switch (facet.kind) {
		case FacetKind.Boolean:
			labels = [];
			keys = [];
			labels[BOOLEAN_TRUE_SLOT] = texts.yes;
			keys[BOOLEAN_TRUE_SLOT] = "true";
			labels[BOOLEAN_FALSE_SLOT] = texts.no;
			keys[BOOLEAN_FALSE_SLOT] = "false";
			break;
		case FacetKind.Options:
			labels = facet.options.map((option) =>
				variantLabelOf(field, option.key, option.value, values),
			);
			keys = facet.options.map((option) => option.key);
			break;
	}

	// An enumeration in the order it is declared: the place is the number of the value, and not the
	// alphabet.
	if (field.type === FieldType.Enum && field.order === "declared") {
		return { labels, keys, rank: Uint32Array.from(keys, (key) => enumRankOf(field, key)) };
	}

	const alphabetical = labels
		.map((_, slot) => slot)
		.sort((a, b) => collator.compare(labels[a]!, labels[b]!));
	const rank = new Uint32Array(labels.length);
	for (let at = 1; at < alphabetical.length; at++) {
		const previous = alphabetical[at - 1]!;
		const slot = alphabetical[at]!;
		rank[slot] = collator.compare(labels[previous]!, labels[slot]!) === 0 ? rank[previous]! : at;
	}

	return { labels, keys, rank };
}

/**
 * The field of a level and its index. A field without grouping or without an index is a mistake of
 * the declaration.
 */
function groupedFieldOf(
	name: string,
	fields: AnyProjectionFields,
	groupIndex: Facets,
): { field: ProjectionField; facet: Facet } {
	const field = fields[name];
	if (!field?.group) {
		throw new Error(
			`@verstat/dataset: the field "${name}" isn't declared to be grouped by (group: true).`,
		);
	}

	const facet = groupIndex[name];
	if (!facet) {
		throw new Error(
			`@verstat/dataset: the field "${name}" has no index of groups: it was built by another description of the fields.`,
		);
	}

	return { field, facet };
}

/**
 * The options by the name of the field. They are counted when first asked for, and live as long as
 * the index: the grouping isn't always on, and there is no need to count the labels of every field
 * beforehand.
 */
export function variantNamesBy(
	fields: AnyProjectionFields,
	groupIndex: Facets,
	texts: GroupTexts,
	collator: Intl.Collator,
): (name: string) => VariantNames {
	const known = new Map<string, VariantNames>();

	return (name) => {
		const cached = known.get(name);
		if (cached) return cached;

		const { field, facet } = groupedFieldOf(name, fields, groupIndex);
		const names = variantNamesOf(field, facet, texts, collator, texts.enums?.[name]);
		known.set(name, names);
		return names;
	};
}

/**
 * In which direction the groups of a level stand: as their field does in the sorting. When the
 * field is among the keys, it is its direction, and otherwise the one the field starts to be sorted
 * with; a field that isn't sorted goes by the alphabet.
 */
export function groupDirectionOf(
	name: string,
	fields: AnyProjectionFields,
	sorts: readonly SortKey[],
): SortDirection {
	const sorted = sorts.find((key) => key.field === name);
	if (sorted) return sorted.direction;

	const field = fields[name];
	return field?.sort ? firstDirectionOf(field) : "asc";
}

export interface GroupedRows<T> {
	/**
	 * The lines in the order they are shown. A record of several groups stands in each of them, by
	 * the same reference and not as a copy. With no levels, sorting or narrowing it is the base
	 * itself.
	 */
	rows: readonly T[];
	/** The groups in the order they appear: a parent before its children. With no levels, empty. */
	groups: readonly GroupRange[];
}

/**
 * What the layout reads: the description of the fields, the index of the groups, and what each
 * option is called.
 */
export interface GroupingInput {
	fields: AnyProjectionFields;
	/** The index of the groups of the projection, built for the same base as the records. */
	groupIndex: Facets;
	/** The levels of the grouping: the first is the top. */
	levels: readonly GroupLevel[];
	/** The keys of the sorting: they give the direction of the groups. */
	sorts: readonly SortKey[];
	/** The options of a field by its name, `variantNamesBy` over the same index. */
	names: (field: string) => VariantNames;
	collator: Intl.Collator;
	/**
	 * The elements of the lists and the values of the totals, `elementIndexOf` over the same base.
	 * Without them the layout goes by the records, and the groups have no totals.
	 */
	elements?: ElementIndex;
}

/** A level as the layout reads it, once for a layout. */
interface LevelPlan {
	field: string;
	members: FacetMembers;
	names: VariantNames;
	/**
	 * One group for a combination of the options of a record; otherwise the record is in the group of
	 * each.
	 */
	combined: boolean;
	sign: 1 | -1;
	/**
	 * The field is gathered from the elements of a list, so elements are laid out, and not records.
	 * `null`, the level goes by records.
	 */
	byElements: { list: string; elements: ListElements; slots: Int32Array } | null;
}

/**
 * A record in the layout: its place in the base, and the elements that passed the levels above.
 *
 * The elements are kept by the name of the list. A list that isn't in `picks` had no level above,
 * and the record has all of its elements.
 */
interface Member {
	position: number;
	picks: ReadonlyMap<string, readonly number[]> | null;
}

/**
 * A bucket of a level: an option or a combination of them, and the records under it in the order
 * they came.
 */
interface Bucket {
	/** The numbers of the options: one is an option, several are a combination. */
	slots: readonly number[];
	label: string;
	members: Member[];
}

/** The same record, of whose list `list` only these elements passed. */
function withPicks(member: Member, list: string, picks: readonly number[]): Member {
	const next = new Map(member.picks ?? []);
	next.set(list, picks);
	return { position: member.position, picks: next };
}

/** The elements of a record in a list: those that passed the levels above, or all of them. */
function picksOf(member: Member, list: string, elements: ListElements): readonly number[] {
	const picked = member.picks?.get(list);
	if (picked) return picked;
	const out: number[] = [];
	for (
		let at = elements.offsets[member.position]!;
		at < elements.offsets[member.position + 1]!;
		at++
	) {
		out.push(at);
	}
	return out;
}

/**
 * The totals of a group:
 *
 * - a field whose value lies in the elements of a list, under a level from the same list, goes by
 *   the elements of the group that passed: an average is divided by their number;
 * - any other goes by the values of the records of the group, each once, as the line "Total" does.
 */
function groupTotalsOf(
	members: readonly Member[],
	index: ElementIndex,
	narrowed: ReadonlySet<string>,
): Readonly<Record<string, number | null>> {
	const totals: Record<string, number | null> = {};
	for (const plan of index.totals) {
		if (plan.list !== null && narrowed.has(plan.list)) {
			const elements = index.lists.get(plan.list) as ListElements;
			const values = elements.values.get(plan.field) as Float64Array;
			const picked: number[] = [];
			for (const member of members) {
				for (const at of member.picks?.get(plan.list) ?? []) picked.push(values[at]!);
			}
			totals[plan.field] = aggregate(picked, plan.kind);
			continue;
		}
		const values = index.recordValues.get(plan.field) as Float64Array;
		totals[plan.field] = aggregate(
			members.map((member) => values[member.position]!),
			plan.kind,
		);
	}
	return totals;
}

const NO_TOTALS: Readonly<Record<string, number | null>> = {};

/** A group while the layout doesn't know yet how many lines it covers. */
type GroupDraft = { -readonly [K in keyof GroupRange]: GroupRange[K] };

/**
 * The numbers of the options of a record without repeats: a link that stands in a list twice is one
 * group, and the record is in it once. A record has a few options, so to walk over those gathered
 * is cheaper than a set.
 */
function distinctSlots(slots: Uint32Array, start: number, end: number): number[] {
	const out: number[] = [];
	for (let at = start; at < end; at++) {
		if (!out.includes(slots[at]!)) out.push(slots[at]!);
	}
	return out;
}

/**
 * A group's own part of its key: the field and the key of the option; for a combination, the set of
 * the keys; for the group with no value, `null`. The key of an option goes through
 * `JSON.stringify`, so that no value sticks to the separator or looks like "no value".
 */
function ownKeyOf(field: string, bucket: Bucket | null, names: VariantNames): string {
	if (bucket === null) return `${field}:null`;
	if (bucket.slots.length === 1) return `${field}:${JSON.stringify(names.keys[bucket.slots[0]!])}`;

	const keys = bucket.slots.map((slot) => names.keys[slot]).sort();
	return `${field}:${JSON.stringify(keys)}`;
}

/**
 * Lays out what is visible by the levels of the grouping, and draws it out into one list of lines
 * with the ranges of the groups, which is what the table and the list of the kit take.
 *
 * - **The records aren't read:** which options a record has was written down when the projection
 *   was built, in the index of the groups, in the same way as for the filters. The layout goes by
 *   the numbers of the options, and the groups are compared by the place of their label in the
 *   alphabet.
 * - **The records are laid out in the order they are shown,** so they stay sorted inside a group,
 *   with no second sorting.
 * - **A list of links** in the mode "each in its own group" puts a record into the group of each of
 *   its values, which is how a line repeats; in the mode of a combination, into one group for the
 *   whole combination. The repeats multiply by the levels.
 * - **A record with no value** is in the group with no value, which stands last in either
 *   direction. The groups of the lowest level cover every line.
 * - **The groups of a level** stand by their label in the direction of {@link groupDirectionOf}.
 * - **The key of a group is a path** of the fields and the keys of the options from the top level:
 *   it is unique, and doesn't depend on the numbers of the options in this building.
 *
 * @param items the base, everything that was read, by the same places as in the index of the groups
 * @param shown the places of the visible records in the order they are shown; `null`, all of them
 * in the order of the base
 */
export function groupRows<T>(
	items: readonly T[],
	shown: Uint32Array | null,
	input: GroupingInput,
): GroupedRows<T> {
	if (input.levels.length === 0) {
		if (shown === null) return { rows: items, groups: [] };

		const rows = new Array<T>(shown.length);
		for (let at = 0; at < shown.length; at++) rows[at] = items[shown[at]!] as T;
		return { rows, groups: [] };
	}

	const plans: LevelPlan[] = input.levels.map((level) => {
		const { field, facet } = groupedFieldOf(level.field, input.fields, input.groupIndex);
		// The index goes by places, and is right only for the list it was built with.
		if (facet.members.offsets.length !== items.length + 1) {
			throw new Error(
				`@verstat/dataset: the index of groups of the field "${level.field}" was built for another set of records (${facet.members.offsets.length - 1} against ${items.length}).`,
			);
		}

		// A field gathered from the elements of a list lays out elements, if they were gathered.
		const source = field.type === FieldType.ReferenceList ? field.from : null;
		const elements = source ? input.elements?.lists.get(source.list) : undefined;
		const elementSlots = elements?.slots.get(level.field);
		const byElements =
			source && elements && elementSlots
				? { list: source.list, elements, slots: elementSlots }
				: null;

		return {
			field: level.field,
			members: facet.members,
			names: input.names(level.field),
			combined: level.mode === GroupMode.Combined && field.type === FieldType.ReferenceList,
			sign: groupDirectionOf(level.field, input.fields, input.sorts) === "asc" ? 1 : -1,
			byElements,
		};
	});

	const { collator } = input;
	const last = plans.length - 1;
	const rows: T[] = [];
	const groups: GroupRange[] = [];

	const place = (
		placed: readonly Member[],
		depth: number,
		parentKey: string,
		narrowed: ReadonlySet<string>,
	): void => {
		const plan = plans[depth]!;
		const { offsets, slots } = plan.members;
		const { names } = plan;
		const bySlot = new Map<number, Bucket>();
		const byCombo = new Map<string, Bucket>();
		const buckets: Bucket[] = [];
		const empty: Member[] = [];

		const bucketOf = (slot: number): Bucket => {
			let bucket = bySlot.get(slot);
			if (!bucket) {
				bucket = { slots: [slot], label: names.labels[slot]!, members: [] };
				bySlot.set(slot, bucket);
				buckets.push(bucket);
			}
			return bucket;
		};

		// A combination is known by the set of its options, and not by their order in a record: "A, B"
		// and "B, A" are one group. The labels go by the alphabet, as a person reads them.
		const comboOf = (distinct: number[]): Bucket => {
			const id = [...distinct].sort((a, b) => a - b).join(",");
			let bucket = byCombo.get(id);
			if (!bucket) {
				const ordered = [...distinct].sort((a, b) => names.rank[a]! - names.rank[b]! || a - b);
				bucket = {
					slots: ordered,
					label: ordered.map((slot) => names.labels[slot]).join(", "),
					members: [],
				};
				byCombo.set(id, bucket);
				buckets.push(bucket);
			}
			return bucket;
		};

		// A level by elements: a record comes into a group with those of its elements that belong
		// there, and the levels below divide just them.
		const placeByElements = (member: Member, by: NonNullable<LevelPlan["byElements"]>): void => {
			const own = picksOf(member, by.list, by.elements);
			if (own.length === 0) {
				empty.push(withPicks(member, by.list, own));
				return;
			}

			if (plan.combined) {
				// The combination is made of the elements that passed the levels above.
				const distinct: number[] = [];
				for (const at of own) {
					const slot = by.slots[at]!;
					if (slot >= 0 && !distinct.includes(slot)) distinct.push(slot);
				}
				const target =
					distinct.length === 0
						? null
						: distinct.length === 1
							? bucketOf(distinct[0]!)
							: comboOf(distinct);
				if (target) target.members.push(withPicks(member, by.list, own));
				else empty.push(withPicks(member, by.list, own));
				return;
			}

			// Each in its own group: the elements are divided by the options, and an element with no
			// value goes into the group with no value, even when the record has other values.
			const bySlotPicks = new Map<number, number[]>();
			const noValue: number[] = [];
			for (const at of own) {
				const slot = by.slots[at]!;
				if (slot < 0) {
					noValue.push(at);
					continue;
				}
				let picks = bySlotPicks.get(slot);
				if (!picks) {
					picks = [];
					bySlotPicks.set(slot, picks);
				}
				picks.push(at);
			}
			for (const [slot, picks] of bySlotPicks)
				bucketOf(slot).members.push(withPicks(member, by.list, picks));
			if (noValue.length > 0) empty.push(withPicks(member, by.list, noValue));
		};

		for (const member of placed) {
			if (plan.byElements) {
				placeByElements(member, plan.byElements);
				continue;
			}

			const { position } = member;
			const start = offsets[position]!;
			const end = offsets[position + 1]!;

			if (start === end) {
				empty.push(member);
				continue;
			}
			if (end - start === 1) {
				bucketOf(slots[start]!).members.push(member);
				continue;
			}

			const distinct = distinctSlots(slots, start, end);
			if (distinct.length === 1) bucketOf(distinct[0]!).members.push(member);
			else if (plan.combined) comboOf(distinct).members.push(member);
			else for (const slot of distinct) bucketOf(slot).members.push(member);
		}

		// Two options are compared by their place in the alphabet, as numbers; a combination, by its
		// label. The order is the same: the place is the label by the alphabet.
		buckets.sort(
			(a, b) =>
				(a.slots.length === 1 && b.slots.length === 1
					? names.rank[a.slots[0]!]! - names.rank[b.slots[0]!]!
					: collator.compare(a.label, b.label)) * plan.sign,
		);

		// `null` is the group of the records with no value: last in either direction.
		const ordered: (Bucket | null)[] = empty.length > 0 ? [...buckets, null] : buckets;
		const nextNarrowed = plan.byElements ? new Set([...narrowed, plan.byElements.list]) : narrowed;

		for (const bucket of ordered) {
			const own = ownKeyOf(plan.field, bucket, names);
			const key = parentKey === "" ? own : `${parentKey}\u0000${own}`;
			const members = bucket === null ? empty : bucket.members;
			const header: GroupHeader = {
				field: plan.field,
				label: bucket === null ? null : bucket.label,
				count: members.length,
				totals: input.elements ? groupTotalsOf(members, input.elements, nextNarrowed) : NO_TOTALS,
			};
			const group: GroupDraft = { key, depth, start: rows.length, count: 0, header };
			groups.push(group);

			if (depth === last) {
				for (const member of members) rows.push(items[member.position]!);
			} else {
				place(members, depth + 1, key, nextNarrowed);
			}

			group.count = rows.length - group.start;
		}
	};

	const start = shown ?? allPositions(items.length);
	const members: Member[] = new Array(start.length);
	for (let at = 0; at < start.length; at++) members[at] = { position: start[at]!, picks: null };
	place(members, 0, "", NO_LISTS);
	return { rows, groups };
}

const NO_LISTS: ReadonlySet<string> = new Set();

/** Every place of the base in its order, when there is neither a sorting nor a narrowing. */
function allPositions(total: number): Uint32Array {
	const positions = new Uint32Array(total);
	for (let position = 0; position < total; position++) positions[position] = position;
	return positions;
}
