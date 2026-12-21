import { describe, expect, it } from "vitest";
import { type ItemBounds, offsetForAnchor, takeAnchor } from "./anchor.js";

/** A layout: what stands before the body (the inset and the header) and the heights of the items. */
function layout(
	before: number,
	sizes: number[],
): {
	indexAt: (offset: number) => number;
	boundsOf: (index: number) => ItemBounds | null;
} {
	const starts: number[] = [];
	let at = before;
	for (const size of sizes) {
		starts.push(at);
		at += size;
	}
	return {
		indexAt: (offset) => {
			for (let i = sizes.length - 1; i >= 0; i--) if (starts[i]! <= offset) return i;
			return -1;
		},
		boundsOf: (index) =>
			index < sizes.length ? { start: starts[index]!, size: sizes[index]! } : null,
	};
}

describe("takeAnchor", () => {
	it("at the very start of the list there is no anchor", () => {
		const { indexAt, boundsOf } = layout(44, [48, 48, 48]);
		expect(takeAnchor(0, 44, indexAt, boundsOf)).toBeNull();
	});

	it("the first item under the edge, and the share that has gone under it", () => {
		// Items of 48 after a header of 44: the second starts at 92, the edge is 100 + 44.
		const { indexAt, boundsOf } = layout(44, [48, 48, 48, 48]);
		expect(takeAnchor(100, 44, indexAt, boundsOf)).toEqual({ index: 2, hidden: 4 / 48 });
	});

	it("nothing under the edge: no anchor", () => {
		const { indexAt, boundsOf } = layout(44, []);
		expect(takeAnchor(10, 44, indexAt, boundsOf)).toBeNull();
	});
});

describe("offsetForAnchor", () => {
	it("a change of density keeps the same record with the same share under the edge", () => {
		const standard = layout(44, [48, 48, 48, 48, 48]);
		const anchor = takeAnchor(130, 44, standard.indexAt, standard.boundsOf);
		expect(anchor).toEqual({ index: 2, hidden: 34 / 48 });

		// The compact one: rows of 36, a header of 36.
		const compact = layout(36, [36, 36, 36, 36, 36]);
		const offset = offsetForAnchor(anchor as NonNullable<typeof anchor>, 36, compact.boundsOf);
		const back = takeAnchor(offset as number, 36, compact.indexAt, compact.boundsOf);
		expect(back?.index).toBe(2);
		expect(back?.hidden).toBeCloseTo(34 / 48, 1);
	});

	it("there and back comes to the same place", () => {
		const standard = layout(44, [48, 96, 48, 48, 48]);
		const compact = layout(36, [36, 72, 36, 36, 36]);
		const there = takeAnchor(150, 44, standard.indexAt, standard.boundsOf);
		const offset = offsetForAnchor(there as NonNullable<typeof there>, 36, compact.boundsOf);
		const back = takeAnchor(offset as number, 36, compact.indexAt, compact.boundsOf);
		expect(offsetForAnchor(back as NonNullable<typeof back>, 44, standard.boundsOf)).toBeCloseTo(
			150,
			6,
		);
	});

	it("doesn't go above the start", () => {
		const { boundsOf } = layout(0, [48]);
		expect(offsetForAnchor({ index: 0, hidden: 0 }, 44, boundsOf)).toBe(0);
	});

	it("the item is gone: null", () => {
		const { boundsOf } = layout(44, [48]);
		expect(offsetForAnchor({ index: 5, hidden: 0.5 }, 44, boundsOf)).toBeNull();
	});
});
