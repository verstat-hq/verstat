// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Checkbox } from "./Checkbox.js";

/**
 * The tests were written after defects: "partly checked" was only a picture, and a
 * disabled box got its opacity twice — its own and the label's.
 */

afterEach(cleanup);

function field(): HTMLInputElement {
	return screen.getByRole("checkbox") as HTMLInputElement;
}

describe("Checkbox", () => {
	it("indeterminate sets the property of the input itself", () => {
		render(<Checkbox label="Усі" indeterminate onChange={() => {}} />);

		expect(field().indeterminate).toBe(true);
	});

	it("the property is cleared when the partial state goes", () => {
		const { rerender } = render(<Checkbox label="Усі" indeterminate onChange={() => {}} />);
		rerender(<Checkbox label="Усі" checked onChange={() => {}} />);

		expect(field().indeterminate).toBe(false);
		expect(field().checked).toBe(true);
	});

	it("a disabled option is dimmed once, on the label, not on the box", () => {
		const { container } = render(<Checkbox label="Усі" disabled onChange={() => {}} />);

		const dimmed = [...container.querySelectorAll("*")].filter((node) =>
			node.classList.contains("opacity-40"),
		);
		expect(dimmed).toHaveLength(1);
		expect(dimmed[0]?.tagName).toBe("LABEL");
	});
});
