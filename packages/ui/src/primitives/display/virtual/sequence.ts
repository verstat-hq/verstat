import type { RowGroup, ScrollToKeyResult } from "./types.js";

/** The kind of an item of the sequence. */
export const ItemKind = {
	Row: 0,
	Group: 1,
} as const;

/**
 * What the component draws, in order: the headers of groups mixed with rows.
 *
 * It is kept in typed arrays, not in objects: for 20,000 rows that is 20,000
 * items, and it is rebuilt on every change of the rows, the groups and what is
 * collapsed. No object is made per item.
 */
export interface Sequence {
	/** How many items. */
	length: number;
	/** The kind of each item: `ItemKind`. */
	kinds: Uint8Array;
	/** The number of the row in `rows`, or the number of the group in `groups`. */
	refs: Int32Array;
	/** The number of the lowest-level group the row stands in; -1 for a header, and without groups. */
	leafGroups: Int32Array;
}

/**
 * Build the sequence from the rows, the groups and what is collapsed.
 *
 * The groups go in the order they appear: a parent before the nested ones. A
 * collapsed group gives only its header — neither nested groups nor rows. The rows
 * are put out by the group of the lowest level, that is, the one not followed by a
 * nested group.
 */
export function buildSequence(
	rowCount: number,
	groups: readonly RowGroup[] | undefined,
	collapsed: ReadonlySet<string> | undefined,
): Sequence {
	if (!groups || groups.length === 0) {
		const refs = new Int32Array(rowCount);
		for (let i = 0; i < rowCount; i++) refs[i] = i;
		return {
			length: rowCount,
			kinds: new Uint8Array(rowCount),
			refs,
			leafGroups: new Int32Array(rowCount).fill(-1),
		};
	}

	const capacity = rowCount + groups.length;
	const kinds = new Uint8Array(capacity);
	const refs = new Int32Array(capacity);
	const leafGroups = new Int32Array(capacity);
	let length = 0;

	// While inside a collapsed group: up to which row, and from which level, the
	// nested groups are skipped. -1: nothing is collapsed.
	let hiddenEnd = -1;
	let hiddenDepth = -1;

	for (let g = 0; g < groups.length; g++) {
		const group = groups[g];
		if (group === undefined) continue;
		if (hiddenEnd >= 0) {
			if (group.start < hiddenEnd && group.depth > hiddenDepth) continue;
			hiddenEnd = -1;
		}

		kinds[length] = ItemKind.Group;
		refs[length] = g;
		leafGroups[length] = -1;
		length++;

		if (collapsed?.has(group.key)) {
			hiddenEnd = group.start + group.count;
			hiddenDepth = group.depth;
			continue;
		}

		const next = groups[g + 1];
		const isLeaf = next === undefined || next.depth <= group.depth;
		if (!isLeaf) continue;

		const end = group.start + group.count;
		for (let r = group.start; r < end; r++) {
			kinds[length] = ItemKind.Row;
			refs[length] = r;
			leafGroups[length] = g;
			length++;
		}
	}

	return {
		length,
		kinds: kinds.subarray(0, length),
		refs: refs.subarray(0, length),
		leafGroups: leafGroups.subarray(0, length),
	};
}

/** The separator of the parts of a key: the keys of records and groups never contain it. */
const SEP = "\u0000";

/**
 * The key of an item for React and the virtualizer.
 *
 * The keys of groups and of rows are kept apart by a prefix, so the consumer
 * needn't make sure they don't coincide. The key of a row includes its group: one
 * record may stand in several groups.
 */
export function itemKey(
	sequence: Sequence,
	index: number,
	groups: readonly RowGroup[] | undefined,
	rowKeyOf: (rowIndex: number) => string,
): string {
	const ref = sequence.refs[index]!;
	if (sequence.kinds[index] === ItemKind.Group) {
		return `g${SEP}${(groups as readonly RowGroup[])[ref]!.key}`;
	}
	const leaf = sequence.leafGroups[index]!;
	const groupKey = leaf >= 0 && groups ? groups[leaf]!.key : "";
	return `r${SEP}${groupKey}${SEP}${rowKeyOf(ref)}`;
}

/**
 * Find the row of a record to go to it.
 *
 * Looks for the first row with this key, in order. If the row is not in the
 * sequence, it is inside a collapsed group: then the collapsed groups above it are
 * given, from the outer to the inner, so that the consumer expands them and calls
 * the method again.
 */
export function locateKey(
	key: string,
	rowCount: number,
	rowKeyOf: (rowIndex: number) => string,
	sequence: Sequence,
	groups: readonly RowGroup[] | undefined,
	collapsed: ReadonlySet<string> | undefined,
): { index: number } | Exclude<ScrollToKeyResult, { status: "shown" }> {
	// A record may stand in several groups: then it has several rows.
	const rowIndexes = new Set<number>();
	for (let r = 0; r < rowCount; r++) {
		if (rowKeyOf(r) === key) rowIndexes.add(r);
	}
	if (rowIndexes.size === 0) return { status: "absent" };

	// The first visible one of its rows, in the order of the sequence.
	for (let i = 0; i < sequence.length; i++) {
		if (sequence.kinds[i] === ItemKind.Row && rowIndexes.has(sequence.refs[i]!))
			return { index: i };
	}

	// None is visible: all the rows of the record are in collapsed groups. The path
	// to the first of them is offered for expanding.
	const first = Math.min(...rowIndexes);
	const groupKeys: string[] = [];
	for (const group of groups ?? []) {
		const inside = first >= group.start && first < group.start + group.count;
		if (inside && collapsed?.has(group.key)) groupKeys.push(group.key);
	}
	return { status: "collapsed", groupKeys };
}
