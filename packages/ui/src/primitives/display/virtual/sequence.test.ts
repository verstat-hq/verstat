import { describe, expect, it } from "vitest";
import { buildSequence, ItemKind, itemKey, locateKey, type Sequence } from "./sequence.js";
import type { RowGroup } from "./types.js";

/** The sequence in words: "g:key" is a header, "r:number" is a row. */
function describeSequence(sequence: Sequence, groups: readonly RowGroup[] = []): string[] {
	const out: string[] = [];
	for (let i = 0; i < sequence.length; i++) {
		const ref = sequence.refs[i]!;
		out.push(sequence.kinds[i] === ItemKind.Group ? `g:${groups[ref]!.key}` : `r:${ref}`);
	}
	return out;
}

const group = (key: string, depth: number, start: number, count: number): RowGroup => ({
	key,
	depth,
	start,
	count,
	header: null,
});

// Two groups of the top level; the first has two nested ones.
const twoLevels: RowGroup[] = [
	group("a", 0, 0, 3),
	group("a/x", 1, 0, 2),
	group("a/y", 1, 2, 1),
	group("b", 0, 3, 2),
	group("b/z", 1, 3, 2),
];

describe("buildSequence", () => {
	it("without groups: the rows in order", () => {
		expect(describeSequence(buildSequence(3, undefined, undefined))).toEqual(["r:0", "r:1", "r:2"]);
	});

	it("the rows are put out by the group of the lowest level, the headers by all", () => {
		const sequence = buildSequence(5, twoLevels, undefined);
		expect(describeSequence(sequence, twoLevels)).toEqual([
			"g:a",
			"g:a/x",
			"r:0",
			"r:1",
			"g:a/y",
			"r:2",
			"g:b",
			"g:b/z",
			"r:3",
			"r:4",
		]);
	});

	it("a collapsed group gives only its header, without nested groups and rows", () => {
		const sequence = buildSequence(5, twoLevels, new Set(["a"]));
		expect(describeSequence(sequence, twoLevels)).toEqual(["g:a", "g:b", "g:b/z", "r:3", "r:4"]);
	});

	it("a collapsed nested group doesn't touch its neighbors", () => {
		const sequence = buildSequence(5, twoLevels, new Set(["a/x"]));
		expect(describeSequence(sequence, twoLevels)).toEqual([
			"g:a",
			"g:a/x",
			"g:a/y",
			"r:2",
			"g:b",
			"g:b/z",
			"r:3",
			"r:4",
		]);
	});

	it("a row remembers its group of the lowest level", () => {
		const sequence = buildSequence(5, twoLevels, undefined);
		expect(sequence.leafGroups[2]).toBe(1);
		expect(sequence.leafGroups[0]).toBe(-1);
	});
});

describe("itemKey", () => {
	// One record "x" stands in two groups: the mode "a record in each of its groups".
	const rows = ["x", "y", "x"];
	const groups = [group("p", 0, 0, 2), group("q", 0, 2, 1)];
	const sequence = buildSequence(rows.length, groups, undefined);
	const keyOf = (r: number) => rows[r]!;

	it("the rows of one record in different groups get different keys", () => {
		const keys = Array.from({ length: sequence.length }, (_, i) =>
			itemKey(sequence, i, groups, keyOf),
		);
		expect(new Set(keys).size).toBe(keys.length);
	});

	it("the key of a group differs from the key of a row, even when the keys coincide", () => {
		const clash = [group("x", 0, 0, 1)];
		const seq = buildSequence(1, clash, undefined);
		expect(itemKey(seq, 0, clash, () => "x")).not.toBe(itemKey(seq, 1, clash, () => "x"));
	});
});

describe("locateKey", () => {
	const rows = ["r0", "r1", "r2", "r3", "r4"];
	const keyOf = (r: number) => rows[r]!;

	it("a visible row: its place in the sequence", () => {
		const sequence = buildSequence(5, twoLevels, undefined);
		expect(locateKey("r2", 5, keyOf, sequence, twoLevels, undefined)).toEqual({ index: 5 });
	});

	it("no such record: absent", () => {
		const sequence = buildSequence(5, twoLevels, undefined);
		expect(locateKey("nope", 5, keyOf, sequence, twoLevels, undefined)).toEqual({
			status: "absent",
		});
	});

	it("a row in collapsed groups: their keys, from the outer to the inner", () => {
		const collapsed = new Set(["a", "a/x"]);
		const sequence = buildSequence(5, twoLevels, collapsed);
		expect(locateKey("r1", 5, keyOf, sequence, twoLevels, collapsed)).toEqual({
			status: "collapsed",
			groupKeys: ["a", "a/x"],
		});
	});

	it("a record in two groups: the first visible one of its rows", () => {
		const dup = ["x", "y", "x"];
		const groups = [group("p", 0, 0, 2), group("q", 0, 2, 1)];
		const collapsed = new Set(["p"]);
		const sequence = buildSequence(3, groups, collapsed);
		// "p" is collapsed, so only the copy in "q" is visible: the headers p and q, then row 2.
		expect(locateKey("x", 3, (r) => dup[r]!, sequence, groups, collapsed)).toEqual({ index: 2 });
	});
});
