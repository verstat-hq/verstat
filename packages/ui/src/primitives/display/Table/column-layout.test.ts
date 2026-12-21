import { describe, expect, it } from "vitest";
import { type ColumnSizing, layoutColumns } from "./column-layout.js";

// The columns of an ordinary table of a prototype: four fixed ones (510) and two flexible ones.
const prototype: ColumnSizing[] = [
	{ width: 80 },
	{ width: 150 },
	{ width: 220, grow: 1.3, minWidth: 140 },
	{ width: 280, grow: 1.7, minWidth: 180 },
	{ width: 130 },
	{ width: 150 },
];

describe("layoutColumns", () => {
	it("a wide area: the flexible ones share the rest in the proportions of grow", () => {
		const layout = layoutColumns(prototype, 1400);
		expect(layout.scrolls).toBe(false);
		expect(layout.widths).toEqual([80, 150, 386, 504, 130, 150]);
		expect(layout.rowWidth).toBe(1400);
	});

	it("the area is narrower than the sum of the widths, but the minimums fit: they shrink, no scroll", () => {
		const layout = layoutColumns(prototype, 1000);
		expect(layout.scrolls).toBe(false);
		expect(layout.widths).toEqual([80, 150, 212, 278, 130, 150]);
	});

	it("the minimums don't fit: a sideways scroll, every column at its width", () => {
		const layout = layoutColumns(prototype, 800);
		expect(layout.scrolls).toBe(true);
		expect(layout.widths).toEqual([80, 150, 220, 280, 130, 150]);
		expect(layout.rowWidth).toBe(1010);
	});

	it("a column stopped at its minimum leaves, and the others share the rest", () => {
		const columns: ColumnSizing[] = [
			{ width: 100, grow: 1, minWidth: 100 },
			{ width: 100, grow: 9, minWidth: 0 },
		];
		const layout = layoutColumns(columns, 500);
		// The share of the first is 50, less than its minimum of 100: it gets 100, the second the rest.
		expect(layout.widths).toEqual([100, 400]);
	});

	it("no flexible columns: empty on the right, the row stretches over the whole area", () => {
		const layout = layoutColumns([{ width: 100 }, { width: 100 }], 500);
		expect(layout.widths).toEqual([100, 100]);
		expect(layout.filler).toBe(300);
		expect(layout.rowWidth).toBe(500);
	});

	it("the pinned columns go to the edges in the order of the array", () => {
		const layout = layoutColumns(
			[{ width: 50 }, { width: 60, pinned: "end" }, { width: 70, pinned: "start" }, { width: 80 }],
			1000,
		);
		expect(layout.order).toEqual([2, 0, 3, 1]);
		expect(layout.pinStart).toBe(1);
		expect(layout.pinEnd).toBe(1);
		expect(layout.stickyLeft[0]).toBe(0);
		expect(layout.stickyRight[3]).toBe(0);
	});

	it("what is pinned doesn't eat the area: the right ones are unpinned first", () => {
		const columns: ColumnSizing[] = [
			{ width: 200, pinned: "start" },
			{ width: 200, pinned: "start" },
			{ width: 300 },
			{ width: 200, pinned: "end" },
		];
		// An area of 700: 600 is pinned, the scrolling part keeps 100 < 300.
		// Without the right one, 400: 300 is left, which is enough.
		const layout = layoutColumns(columns, 700);
		expect(layout.pinEnd).toBe(0);
		expect(layout.pinStart).toBe(2);
	});

	it("if it isn't enough after the right ones, the left ones are unpinned, from the one nearest to the middle", () => {
		const columns: ColumnSizing[] = [
			{ width: 200, pinned: "start" },
			{ width: 200, pinned: "start" },
			{ width: 300 },
		];
		const layout = layoutColumns(columns, 600);
		// 400 is pinned, 200 < 300 is left: the second one on the left is unpinned.
		expect(layout.pinStart).toBe(1);
	});
});
