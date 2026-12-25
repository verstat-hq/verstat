// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TimeSeriesChart } from "./TimeSeriesChart.js";

/**
 * The chart in an environment without a canvas.
 *
 * The test was written after a defect: uPlot takes the drawing context in its
 * constructor but uses it in its deferred drawing — where there is no context, the
 * chart crashed after mounting, past the error boundary. The test DOM gives no
 * context, so running this file without an unhandled error is the check itself.
 */

afterEach(cleanup);

describe("TimeSeriesChart without a canvas", () => {
	it("mounts, keeps its label and doesn't crash after drawing", async () => {
		render(
			<TimeSeriesChart
				time={[1_700_000_000, 1_700_000_060, 1_700_000_120]}
				lines={[{ label: "Навантаження", color: 1, values: [120, null, 340] }]}
				formatTime={(seconds) => String(seconds)}
				timeZone="Europe/Kyiv"
				ariaLabel="Навантаження за годину"
			/>,
		);

		// The deferred drawing of uPlot goes to a microtask and a frame: let them pass.
		await new Promise((resolve) => setTimeout(resolve, 50));

		expect(screen.getByRole("img", { name: "Навантаження за годину" })).toBeTruthy();
	});
});

/**
 * The colors of the bands on a canvas.
 *
 * The test was written after a defect: the bands were made translucent by rewriting their
 * color, which was understood only as six hexadecimal digits — a role of the palette in any
 * other form of CSS was drawn opaque.
 */

/** A fill drawn on the canvas: its color, and the transparency of the canvas at that moment. */
interface Fill {
	fillStyle: string;
	globalAlpha: number;
}

/**
 * A 2D context that draws nothing and records every fill, with the state that `save` and
 * `restore` keep. happy-dom has no canvas: with this one, uPlot builds the chart and draws
 * it, and the test sees what each fill was drawn with.
 */
function recordingContext(fills: Fill[], texts: string[] = []): CanvasRenderingContext2D {
	let state: Fill = { fillStyle: "#000000", globalAlpha: 1 };
	const saved: Fill[] = [];
	const own: Record<PropertyKey, unknown> = {
		save: () => saved.push({ ...state }),
		restore: () => {
			state = saved.pop() ?? state;
		},
		fill: () => fills.push({ ...state }),
		fillRect: () => fills.push({ ...state }),
		fillText: () => texts.push(state.fillStyle),
	};
	return new Proxy(own, {
		get: (target, key) => {
			if (key === "fillStyle" || key === "globalAlpha") return state[key];
			// Any other method draws nothing.
			return key in target ? target[key] : () => {};
		},
		set: (target, key, value) => {
			if (key === "fillStyle" || key === "globalAlpha") state = { ...state, [key]: value };
			else target[key] = value;
			return true;
		},
	}) as unknown as CanvasRenderingContext2D;
}

const noop = (): void => {};

/** A path that keeps nothing: uPlot builds its paths and hands them to the context. */
class SilentPath2D {
	moveTo = noop;
	lineTo = noop;
	rect = noop;
	arc = noop;
	arcTo = noop;
	bezierCurveTo = noop;
	closePath = noop;
}

describe("TimeSeriesChart on a canvas", () => {
	const fills: Fill[] = [];
	/** The color of every word drawn on the canvas. */
	const texts: string[] = [];
	let paletteStyle: HTMLStyleElement | null = null;

	/**
	 * Sets the roles of a palette. On every element, not on `:root`: happy-dom doesn't pass a
	 * custom property down to the children, and the chart reads the roles on an element of its own.
	 */
	function setPalette(palette: Record<string, string>): void {
		paletteStyle = document.createElement("style");
		const roles = Object.entries(palette).map(([role, value]) => `${role}: ${value};`);
		paletteStyle.textContent = `* { ${roles.join(" ")} }`;
		document.head.append(paletteStyle);
	}

	beforeEach(() => {
		fills.length = 0;
		texts.length = 0;
		vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() =>
			recordingContext(fills, texts),
		);
		vi.stubGlobal("Path2D", SilentPath2D);
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		paletteStyle?.remove();
		paletteStyle = null;
	});

	it("draws the bands translucent in any color of CSS the palette sets, not only in #rrggbb", async () => {
		// The roles of the product's palette, in forms other than six hexadecimal digits.
		const palette = {
			"--md-chart-1": "hsl(213 67% 50%)",
			"--md-chart-band-critical": "oklch(0.63 0.21 25)",
			"--md-chart-band-muted": "#999",
		};
		setPalette(palette);

		render(
			<TimeSeriesChart
				time={[1_700_000_000, 1_700_000_060, 1_700_000_120]}
				lines={[
					{
						label: "Навантаження",
						color: 1,
						values: [120, 200, 340],
						min: [100, 150, 300],
						max: [140, 260, 380],
					},
				]}
				bands={[
					{ from: 1_700_000_000, to: 1_700_000_060, tone: "critical" },
					{ from: 1_700_000_060, to: 1_700_000_120, tone: "muted" },
				]}
				formatTime={(seconds) => String(seconds)}
				timeZone="Europe/Kyiv"
				ariaLabel="Навантаження за годину"
			/>,
		);

		// The deferred drawing of uPlot goes to a microtask and a frame: let them pass.
		await new Promise((resolve) => setTimeout(resolve, 50));

		// The background bands, and the band from the minimum to the maximum of the line: each in
		// its color as the palette wrote it, made translucent by the canvas.
		expect(fills).toContainEqual({ fillStyle: "oklch(0.63 0.21 25)", globalAlpha: 0.18 });
		expect(fills).toContainEqual({ fillStyle: "#999", globalAlpha: 0.25 });
		expect(fills).toContainEqual({ fillStyle: "hsl(213 67% 50%)", globalAlpha: 0.14 });
		// And nothing is filled opaque in a color of the palette.
		const opaque = fills.filter(
			(fill) => Object.values(palette).includes(fill.fillStyle) && fill.globalAlpha === 1,
		);
		expect(opaque).toEqual([]);
	});

	// The colors of lines are told apart as lines: as a text, some of them are 2.8:1 on a panel.
	it("writes no number and no unit in the color of a line, and marks whose axis it is", async () => {
		setPalette({
			"--md-chart-1": "#c98500",
			"--md-chart-2": "#1baf7a",
			"--md-on-surface-variant": "#444746",
		});

		render(
			<TimeSeriesChart
				time={[1_700_000_000, 1_700_000_060, 1_700_000_120]}
				lines={[
					{ label: "Requests", color: 1, values: [120, 200, 340], scale: "rate" },
					{ label: "Processor", color: 2, values: [10, 40, 80], scale: "cpu" },
				]}
				scales={[{ key: "rate", unit: "req/s" }, { key: "cpu" }]}
				formatTime={(seconds) => String(seconds)}
				timeZone="Europe/Kyiv"
				ariaLabel="Load"
			/>,
		);
		await new Promise((resolve) => setTimeout(resolve, 50));

		expect(texts.length).toBeGreaterThan(0);
		expect([...new Set(texts)]).toEqual(["#444746"]);

		const chart = screen.getByRole("img", { name: "Load" });
		expect(screen.getByText("req/s").closest("[class*='text-chart']")).toBeNull();
		// A mark by each axis, that of the scale without a unit too.
		expect(chart.querySelectorAll(".bg-chart-1")).toHaveLength(1);
		expect(chart.querySelectorAll(".bg-chart-2")).toHaveLength(1);
	});
});
