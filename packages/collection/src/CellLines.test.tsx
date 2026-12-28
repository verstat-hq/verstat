// @vitest-environment happy-dom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CellLines } from "./CellLines.js";

afterEach(cleanup);

describe("CellLines", () => {
	it("puts each element on a line of its own, with no wrapping inside of a line", () => {
		const { container } = render(<CellLines lines={["Anna Dark", "Iryna Vilde"]} />);
		const block = container.firstElementChild as HTMLElement;

		expect(block.textContent).toBe("Anna Dark\nIryna Vilde");
		// The line break holds, and a long element isn't wrapped onto somebody else's line, but cut off
		// with an ellipsis on its own.
		expect(block.className).toContain("whitespace-pre");
		expect(block.className).toContain("text-ellipsis");
		expect(block.style.lineHeight).toBe("var(--vt-line)");
	});

	it("leaves the cell empty when there are no elements", () => {
		const { container } = render(<CellLines lines={[]} />);

		expect(container.innerHTML).toBe("");
	});
});
