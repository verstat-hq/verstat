import { describe, expect, it } from "vitest";
import logoLight from "../../../docs/logo/verstat-logo.svg?raw";
import logoDark from "../../../docs/logo/verstat-logo-dark.svg?raw";
import markLight from "../../../docs/logo/verstat-mark.svg?raw";
import markDark from "../../../docs/logo/verstat-mark-dark.svg?raw";

/** The paths of a drawing, in their order: the table, the V, then the other letters. */
function paths(svg: string): string[] {
	return svg.match(/<path [^>]+>/g) ?? [];
}

/** The left edge, the top edge, the width and the height of the viewBox. */
function viewBox(svg: string): number[] {
	return (svg.match(/viewBox="([^"]+)"/)?.[1] ?? "").split(" ").map(Number);
}

// The kit draws both forms at one height. With the same contours and the same viewBox, but for its
// width, the V keeps its size and its proportions when the panel collapses; another V looks stretched.
describe.each([
	["light", logoLight, markLight],
	["dark", logoDark, markDark],
])("the compact logo of the %s theme", (_theme, logo, mark) => {
	it("is the table and the V of the full one, by the same contours", () => {
		expect(paths(mark)).toHaveLength(2);
		expect(paths(mark)).toEqual(paths(logo).slice(0, 2));
	});

	it("is of the same scale: its viewBox differs only in the width", () => {
		const [left, top, , height] = viewBox(logo);
		const [markLeft, markTop, , markHeight] = viewBox(mark);

		expect([markLeft, markTop, markHeight]).toEqual([left, top, height]);
	});
});
