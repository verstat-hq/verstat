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

	it("a disabled option fades its box alone: the words stay readable", () => {
		const { container } = render(<Checkbox label="Усі" disabled onChange={() => {}} />);

		const faded = [...container.querySelectorAll("*")].filter((node) =>
			node.className.toString().includes("opacity-disabled"),
		);
		expect(faded).toHaveLength(1);
		expect(faded[0]?.contains(screen.getByText("Усі"))).toBe(false);
	});
});
