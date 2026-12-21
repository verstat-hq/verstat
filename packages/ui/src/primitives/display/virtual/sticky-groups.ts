import { ItemKind, type Sequence } from "./sequence.js";
import type { RowGroup } from "./types.js";

/**
 * The parent of each group: a number in `groups`, -1 for the top level.
 *
 * The groups go in the order they appear, a parent before the nested ones, so the
 * parent is the last group met of the level above.
 */
export function groupParents(groups: readonly RowGroup[]): Int32Array {
	const parents = new Int32Array(groups.length).fill(-1);
	const lastAtDepth: number[] = [];
	groups.forEach((group, index) => {
		parents[index] = group.depth > 0 ? (lastAtDepth[group.depth - 1] ?? -1) : -1;
		lastAtDepth[group.depth] = index;
		lastAtDepth.length = group.depth + 1;
	});
	return parents;
}

/** Where the header of each group stands in the sequence; -1: inside a collapsed one, not visible. */
export function groupPositions(sequence: Sequence, groupCount: number): Int32Array {
	const positions = new Int32Array(groupCount).fill(-1);
	for (let i = 0; i < sequence.length; i++) {
		if (sequence.kinds[i] === ItemKind.Group) positions[sequence.refs[i]!] = i;
	}
	return positions;
}

/**
 * Which groups stick when the item `index` stands first under the stack, from the
 * outer to the inner.
 *
 * For a row: its group of the lowest level and all above it. For a header: only
 * those above it, since the header itself is still visible in its place.
 */
export function stickyChain(sequence: Sequence, index: number, parents: Int32Array): number[] {
	if (index < 0 || index >= sequence.length) return [];
	let group =
		sequence.kinds[index] === ItemKind.Group
			? parents[sequence.refs[index]!]
			: sequence.leafGroups[index];
	const chain: number[] = [];
	while (group !== undefined && group >= 0) {
		chain.push(group);
		group = parents[group];
	}
	return chain.reverse();
}
