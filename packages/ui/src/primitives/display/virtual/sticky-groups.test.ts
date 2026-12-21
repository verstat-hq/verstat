import { describe, expect, it } from "vitest";
import { buildSequence } from "./sequence.js";
import { groupParents, groupPositions, stickyChain } from "./sticky-groups.js";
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

describe("stickyChain", () => {
	it("for a row: its groups, from the outer to the inner", () => {
		expect(stickyChain(sequence, 3, parents)).toEqual([0, 1]);
		expect(stickyChain(sequence, 8, parents)).toEqual([3, 4]);
	});

	it("for a header: only the groups above it, since it is visible in its place", () => {
		expect(stickyChain(sequence, 4, parents)).toEqual([0]);
		expect(stickyChain(sequence, 6, parents)).toEqual([]);
	});

	it("out of range: empty", () => {
		expect(stickyChain(sequence, -1, parents)).toEqual([]);
		expect(stickyChain(sequence, 99, parents)).toEqual([]);
	});
});
