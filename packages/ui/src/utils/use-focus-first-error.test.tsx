// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { Input } from "../primitives/controls/Input/index.js";
import { useFocusFirstError } from "./use-focus-first-error.js";

afterEach(cleanup);

function Form({ delay }: { delay?: number }): React.ReactElement {
	const { formRef, focusFirstError } = useFocusFirstError<HTMLDivElement>();
	const [isChecked, setIsChecked] = useState(false);
	function check(): void {
		setIsChecked(true);
		focusFirstError();
	}
	return (
		<div ref={formRef}>
			<Input aria-label="Right" />
			<Input aria-label="Wrong" errorMessage={isChecked ? "Enter it" : undefined} />
			<Input aria-label="Wrong too" errorMessage={isChecked ? "Enter it" : undefined} />
			<button type="button" onClick={() => (delay ? setTimeout(check, delay) : check())}>
				Save
			</button>
		</div>
	);
}

describe("useFocusFirstError", () => {
	it("moves the focus once the errors it is called with are drawn, and again at the next call", () => {
		render(<Form />);
		const save = screen.getByRole("button", { name: "Save" });
		fireEvent.click(save);
		expect(document.activeElement).toBe(screen.getByLabelText("Wrong"));
		save.focus();
		fireEvent.click(save);
		expect(document.activeElement).toBe(screen.getByLabelText("Wrong"));
	});

	it("works after an answer of a server", async () => {
		render(<Form delay={5} />);
		fireEvent.click(screen.getByRole("button", { name: "Save" }));
		await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
		expect(document.activeElement).toBe(screen.getByLabelText("Wrong"));
	});
});
