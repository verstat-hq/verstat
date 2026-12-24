import { describe, expect, it } from "vitest";
import { buildSequence, ItemKind, type Sequence } from "./sequence.js";
import { groupParents, groupPositions, stickySections, stickyStack } from "./sticky-groups.js";
import type { RowGroup } from "./types.js";

const group = (key: string, depth: number, start: number, count: number): RowGroup => ({
	key,
	depth,
	start,
	count,
	header: null,
});

// a(0..2): a/x(0..1), a/y(2); b(3..4): b/z(3..4)
const groups = [
	group("a", 0, 0, 3),
	group("a/x", 1, 0, 2),
	group("a/y", 1, 2, 1),
	group("b", 0, 3, 2),
	group("b/z", 1, 3, 2),
];
// g:a g:a/x r0 r1 g:a/y r2 g:b g:b/z r3 r4
const sequence = buildSequence(5, groups, undefined);
const parents = groupParents(groups);

describe("groupParents", () => {
	it("the parent is the last group of the level above", () => {
		expect([...parents]).toEqual([-1, 0, 0, -1, 3]);
	});
});

describe("groupPositions", () => {
	it("the place of the header in the sequence; inside a collapsed one, -1", () => {
		expect([...groupPositions(sequence, groups.length)]).toEqual([0, 1, 4, 6, 7]);
		const collapsed = buildSequence(5, groups, new Set(["a"]));
		expect([...groupPositions(collapsed, groups.length)]).toEqual([0, -1, -1, 1, 2]);
	});
});

const HEADER = 40;
const ROW = 50;
/** What stands before the body, px. */
const BEFORE = 10;

/** Where the items of a sequence stand, from the start of the scroll area. */
function placesOf(items: Sequence) {
	const starts: number[] = [];
	let end = BEFORE;
	for (let i = 0; i < items.length; i++) {
		starts.push(end);
		end += items.kinds[i] === ItemKind.Group ? HEADER : ROW;
	}
	return {
		body: end - BEFORE,
		indexAt: (offset: number) =>
			Math.max(
				0,
				starts.findLastIndex((start) => start <= offset),
			),
		boundsOf: (index: number) => {
			const start = starts[index];
			return start === undefined ? null : { start, size: 0 };
		},
	};
}

describe("stickyStack", () => {
	// a 0, a/x 40, r0 80, r1 130, a/y 180, r2 220, b 270, b/z 310, r3 350, r4 400, the end 450.
	const places = placesOf(sequence);
	const stackAt = (offset: number) =>
		stickyStack(
			{
				sequence,
				parents,
				indexAt: places.indexAt,
				startOf: (index) => places.boundsOf(index)?.start ?? 0,
				groupHeight: HEADER,
			},
			BEFORE + offset,
		);

	it("sticks the groups of a row, from the outer to the inner", () => {
		expect(stackAt(60)).toEqual([0, 1]);
		expect(stackAt(320)).toEqual([3, 4]);
	});

	it("a header in its place is seen there: nothing sticks at the start, before it, or right at the edge", () => {
		expect(stackAt(-500)).toEqual([]);
		expect(stackAt(0)).toEqual([]);
		expect(stackAt(270)).toEqual([]);
	});

	it("a header sticks as soon as it goes above its place, with the nested one after it", () => {
		expect(stackAt(1)).toEqual([0, 1]);
		expect(stackAt(271)).toEqual([3, 4]);
	});

	it("a header that comes to the place of the second level frees it, whatever its own level is", () => {
		// `a/y` at the place of the second level, then 1 px above it.
		expect(stackAt(140)).toEqual([0]);
		expect(stackAt(141)).toEqual([0, 2]);
		// `b` there: the first level still holds `a`, until `b` comes to the edge.
		expect(stackAt(229)).toEqual([0, 2]);
		expect(stackAt(230)).toEqual([0]);
		expect(stackAt(269)).toEqual([0]);
	});

	it("the stack doesn't depend on the one before it, nor on the way it was scrolled", () => {
		const down = Array.from({ length: 450 }, (_, offset) => stackAt(offset));
		const up = Array.from({ length: 450 }, (_, offset) => stackAt(449 - offset)).reverse();
		expect(up).toEqual(down);
	});

	it("an empty sequence has no stack", () => {
		const empty = buildSequence(0, [], undefined);
		const layout = { sequence: empty, parents, indexAt: () => -1, startOf: () => 0 };
		expect(stickyStack({ ...layout, groupHeight: HEADER }, 0)).toEqual([]);
	});
});

describe("stickySections", () => {
	const sectionsOf = (stack: number[], collapsed?: ReadonlySet<string>) => {
		const items = buildSequence(5, groups, collapsed);
		const places = placesOf(items);
		const positions = groupPositions(items, groups.length);
		return stickySections(stack, groups, positions, places.boundsOf, BEFORE, places.body);
	};

	it("a section goes from its header to the next one of its level or above, the inner one first", () => {
		expect(sectionsOf([0, 2])).toEqual([
			{ group: 2, depth: 1, index: 4, top: 180, height: 90 },
			{ group: 0, depth: 0, index: 0, top: 0, height: 270 },
		]);
	});

	it("the last section goes to the end of the body", () => {
		expect(sectionsOf([3, 4])).toEqual([
			{ group: 4, depth: 1, index: 7, top: 310, height: 140 },
			{ group: 3, depth: 0, index: 6, top: 270, height: 180 },
		]);
	});

	it("a group inside a collapsed one, left from the stack before, has none", () => {
		expect(sectionsOf([0, 1], new Set(["a"]))).toEqual([
			{ group: 0, depth: 0, index: 0, top: 0, height: 40 },
		]);
	});
});
