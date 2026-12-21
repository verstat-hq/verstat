import { describe, expect, it } from "vitest";
import { chartData, lineScaleKey, scaleColors, yRange } from "./chart-data.js";

describe("TimeSeriesChart: the data for uPlot", () => {
	it("the moments first; a line with a band is followed by its maximum and minimum", () => {
		const data = chartData(
			[1, 2],
			[
				{ label: "А", color: 1, values: [10, null], min: [5, null], max: [15, null] },
				{ label: "Б", color: 2, values: [1, 2] },
			],
		);
		expect(data).toEqual([
			[1, 2],
			[10, null],
			[15, null],
			[5, null],
			[1, 2],
		]);
	});
});

describe("TimeSeriesChart: the scale of values", () => {
	it("a fixed scale is taken as it is", () => {
		expect(yRange(20, 30, { fixed: [0, 100] })).toEqual([0, 100]);
	});

	it("zero on the scale when asked for, and no margin below it", () => {
		const [lo, hi] = yRange(100, 200, { includeZero: true });
		expect(lo).toBe(0);
		expect(hi).toBeCloseTo(210);
	});

	it("negative values with zero: a margin on both sides", () => {
		const [lo, hi] = yRange(-100, 100, { includeZero: true });
		expect(lo).toBeCloseTo(-110);
		expect(hi).toBeCloseTo(110);
	});

	it("a flat line doesn't collapse", () => {
		const [lo, hi] = yRange(0, 0, {});
		expect(hi - lo).toBeGreaterThan(1);
	});

	it("no data: the default scale", () => {
		const [lo, hi] = yRange(null, null, {});
		expect(hi).toBeGreaterThan(lo);
	});
});

describe("TimeSeriesChart: several scales", () => {
	const scales = [{ key: "power" }, { key: "soc" }];

	it("a line takes its own scale; without a key, or with an unknown one, the first", () => {
		expect(lineScaleKey({ label: "А", color: 1, values: [], scale: "soc" }, scales)).toBe("soc");
		expect(lineScaleKey({ label: "Б", color: 2, values: [] }, scales)).toBe("power");
		expect(lineScaleKey({ label: "В", color: 3, values: [], scale: "temp" }, scales)).toBe("power");
	});

	it("the axis takes the color of a line only when the line is alone on its scale", () => {
		const colors = scaleColors(
			[
				{ label: "Навантаження", color: 1, values: [], scale: "power" },
				{ label: "Батарея", color: 2, values: [], scale: "power" },
				{ label: "Заряд", color: 3, values: [], scale: "soc" },
			],
			scales,
		);
		expect(colors).toEqual([null, 3]);
	});

	it("a scale without lines: a neutral axis", () => {
		expect(scaleColors([{ label: "А", color: 1, values: [] }], scales)).toEqual([1, null]);
	});
});
