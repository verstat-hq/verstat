import type { ItemBounds } from "./anchor.js";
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

/** What the stack is counted from: the sequence, and where its items stand. */
export interface StickyLayout {
	sequence: Sequence;
	parents: Int32Array;
	/** Which item stands at this offset from the start of the scroll area; -1: none. */
	indexAt: (offset: number) => number;
	/** Where an item starts: the offset from the start of the scroll area, px. */
	startOf: (index: number) => number;
	/** The height of the header of a group, px. */
	groupHeight: number;
}

/**
 * Which groups stick when `edge` is the upper edge of what is seen, an offset from
 * the start of the scroll area; from the outer to the inner.
 *
 * Each level has its own place in the stack, one under another from the edge. A
 * group sticks in the place of its level while the top of that place is inside it
 * and its header has gone above it. A header that hasn't is seen where it stands,
 * and nothing sticks over it: under a covered top it would be hidden, and at the
 * top of an area it would go away before its copy came.
 */
export function stickyStack(layout: StickyLayout, edge: number): number[] {
	const stack: number[] = [];
	for (;;) {
		const place = edge + stack.length * layout.groupHeight;
		const group = groupPast(layout, place, stack.length);
		// Another group of the level above has come to this place, while the one above still sticks.
		if (group === -1 || layout.parents[group] !== (stack.at(-1) ?? -1)) return stack;
		stack.push(group);
	}
}

/** The group of the level `depth` around this offset whose header has gone above it; -1: none. */
function groupPast(layout: StickyLayout, offset: number, depth: number): number {
	const { sequence, parents, indexAt, startOf } = layout;
	const index = indexAt(offset);
	if (index < 0 || index >= sequence.length) return -1;

	let group = sequence.leafGroups[index]!;
	if (sequence.kinds[index] === ItemKind.Group) {
		const header = sequence.refs[index]!;
		group = startOf(index) < offset ? header : parents[header]!;
	}
	const chain: number[] = [];
	for (; group >= 0; group = parents[group]!) chain.push(group);
	return chain[chain.length - 1 - depth] ?? -1;
}

/** The section of a stuck group: the part of the body its sticky header can stand in. */
export interface StickySection {
	/** The number of the group in `groups`. */
	group: number;
	/** The level of the group: which place of the stack its header sticks in. */
	depth: number;
	/** Where its header stands in the sequence. */
	index: number;
	/** The offset from the start of the body, px. */
	top: number;
	height: number;
}

/**
 * The sections of the stuck groups: each from the top of the header of its group to
 * the header that comes after the group, of its level or above, or to the end.
 *
 * What sticks doesn't leave the box it stands in, so the header that comes pushes the
 * stuck one out with its own top, and is never hidden by it. The browser does it by
 * itself, with no count at a scroll. The inner groups go first: when they are pushed,
 * they go under the outer ones, which are painted later.
 */
export function stickySections(
	stack: readonly number[],
	groups: readonly RowGroup[],
	positions: Int32Array,
	boundsOf: (index: number) => ItemBounds | null,
	/** What stands in the scroll area before the body, px. */
	startOffset: number,
	/** The height of the body, px. */
	bodyHeight: number,
): StickySection[] {
	const sections: StickySection[] = [];
	stack.forEach((group, depth) => {
		let next = group + 1;
		while (next < groups.length && groups[next]!.depth > groups[group]!.depth) next++;
		const index = positions[group] ?? -1;
		const start = boundsOf(index)?.start;
		// Inside a collapsed group, as in the render where it was collapsed: nothing to stick.
		if (start === undefined) return;
		const end = boundsOf(positions[next] ?? -1)?.start ?? startOffset + bodyHeight;
		sections.push({ group, depth, index, top: start - startOffset, height: end - start });
	});
	return sections.reverse();
}
