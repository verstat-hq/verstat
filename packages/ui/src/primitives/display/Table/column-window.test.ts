import { describe, expect, it } from "vitest";
import { gridTrackOf, shownPositions } from "./column-window.js";

describe("shownPositions", () => {
	it("pinned on both sides, and the window between them", () => {
		// 10 columns: 2 on the left, 1 on the right; 4…6 are visible.
		expect(shownPositions({ pinStart: 2, pinEnd: 1, count: 10 }, 4, 6)).toEqual([0, 1, 4, 5, 6, 9]);
	});

	it("the window doesn't go over the pinned ones", () => {
		expect(shownPositions({ pinStart: 2, pinEnd: 1, count: 10 }, 0, 12)).toEqual([
			0, 1, 2, 3, 4, 5, 6, 7, 8, 9,
		]);
	});

	it("an empty window: only the pinned ones", () => {
		expect(shownPositions({ pinStart: 1, pinEnd: 1, count: 5 }, 1, 0)).toEqual([0, 4]);
	});

	it("without pinned ones: only the window", () => {
		expect(shownPositions({ pinStart: 0, pinEnd: 0, count: 80 }, 30, 33)).toEqual([30, 31, 32, 33]);
	});

	it("all are pinned: all", () => {
		expect(shownPositions({ pinStart: 2, pinEnd: 1, count: 3 }, 0, -1)).toEqual([0, 1, 2]);
	});
});

describe("gridTrackOf", () => {
	it("before the empty space, in order; after it, shifted by its track", () => {
		// 6 columns, the empty space before the last: tracks 1–5, 6 is the empty space, 7.
		expect([0, 1, 4, 5].map((position) => gridTrackOf(position, 5))).toEqual([1, 2, 5, 7]);
	});

	it("without columns pinned to the right, the empty space is at the end", () => {
		expect(gridTrackOf(79, 80)).toBe(80);
	});
});
