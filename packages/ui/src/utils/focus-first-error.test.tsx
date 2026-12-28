// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { focusFirstErrorIn } from "./focus-first-error.js";

afterEach(cleanup);

const Field = ({ name, wrong = true }: { name: string; wrong?: boolean }) => (
	<input aria-label={name} aria-invalid={wrong} />
);
const root = () => screen.getByTestId("root");
const focused = () => document.activeElement?.getAttribute("aria-label");

describe("focusFirstErrorIn", () => {
	it("goes to the first field with an error, past the right ones and those of a closed tab", () => {
		render(
			<div data-testid="root">
				<Field name="right" wrong={false} />
				<div hidden>
					<Field name="in a closed tab" />
				</div>
				<Field name="wrong" />
				<Field name="wrong too" />
			</div>,
		);
		focusFirstErrorIn(root());
		expect(focused()).toBe("wrong");
	});

	it("opens the collapsed sections around the field, or it would have the focus and not be seen", () => {
		render(
			<div data-testid="root">
				<details>
					<details>
						<Field name="deep" />
					</details>
				</details>
			</div>,
		);
		focusFirstErrorIn(root());
		for (const section of root().querySelectorAll("details")) expect(section.open).toBe(true);
		expect(focused()).toBe("deep");
	});

	it("leaves the focus in an error that stands higher on the page, that of another form", () => {
		render(
			<>
				<Field name="of the first form" />
				<div data-testid="root">
					<Field name="of the second form" />
				</div>
			</>,
		);
		screen.getByLabelText("of the first form").focus();
		focusFirstErrorIn(root());
		expect(focused()).toBe("of the first form");
	});
});
