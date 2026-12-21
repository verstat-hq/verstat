import { describe, expect, it } from "vitest";
import {
	histogramOf,
	isInRange,
	isOpenRange,
	positionOf,
	type ScaleBounds,
	STEPS,
	ticksOf,
	valueAt,
} from "./range-scale.js";

const days: ScaleBounds = { min: 0, max: 1500, step: 1, scale: "compressed" };
const linear: ScaleBounds = { ...days, scale: "linear" };

describe("the scale of the slider", () => {
	it("the edges are the edges of the path on both scales", () => {
		for (const bounds of [days, linear]) {
			expect(positionOf(0, bounds)).toBe(0);
			expect(positionOf(1500, bounds)).toBe(STEPS);
			expect(valueAt(0, bounds)).toBe(0);
			expect(valueAt(STEPS, bounds)).toBe(1500);
		}
	});

	it("the compressed scale gives the start more of the path: 60 of 1500 is a fifth, not a twenty-fifth", () => {
		expect(positionOf(60, days)).toBe(200);
		expect(positionOf(60, linear)).toBe(40);
	});

	it("a value there and back returns to itself, within the step", () => {
		for (const value of [1, 7, 30, 60, 61, 365, 730, 1499]) {
			expect(valueAt(positionOf(value, days), days)).toBeCloseTo(value, -1);
		}
		expect(valueAt(positionOf(60, days), days)).toBe(60);
	});

	it("a value is a multiple of the step and stays within the bounds", () => {
		const bounds: ScaleBounds = { min: 10, max: 100, step: 5, scale: "linear" };
		expect(valueAt(333, bounds) % 5).toBe(0);
		expect(valueAt(-50, bounds)).toBe(10);
		expect(valueAt(STEPS * 2, bounds)).toBe(100);
	});

	it("the ticks are the edges and round numbers; on the compressed scale there are more at the start", () => {
		expect(ticksOf(linear)).toEqual([0, 500, 1000, 1500]);
		const compressed = ticksOf(days);
		expect(compressed[0]).toBe(0);
		expect(compressed.at(-1)).toBe(1500);
		expect(compressed[1]).toBeLessThan(200);
	});

	it("the histogram lays the values out over the stretches of the same scale; empty ones are not counted", () => {
		const counts = histogramOf([0, 1, 59, 60, 1500, null, undefined], days, 10);
		expect(counts.reduce((a, b) => a + b, 0)).toBe(5);
		// 0, 1 and 59 are in the first two tenths of the path, 60 is exactly at the 200th place.
		expect(counts[0]! + counts[1]!).toBe(3);
		expect(counts[2]).toBe(1);
		expect(counts[9]).toBe(1);
	});

	it("a range: the edges included, an empty edge without a bound", () => {
		expect(isInRange(60, [60, null])).toBe(true);
		expect(isInRange(59, [60, null])).toBe(false);
		expect(isInRange(5, [null, 5])).toBe(true);
		expect(isOpenRange([null, null])).toBe(true);
		expect(isOpenRange([0, null])).toBe(false);
	});
});
