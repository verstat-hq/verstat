// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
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
