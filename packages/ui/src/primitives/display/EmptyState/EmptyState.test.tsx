// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EmptyState } from "./EmptyState.js";

afterEach(cleanup);

describe("EmptyState — what isn't here and what to do", () => {
	it("draws only what it is given", () => {
		const { container } = render(<EmptyState title="No orders yet" />);

		expect(container.textContent).toBe("No orders yet");
		expect(container.querySelector("svg")).toBeNull();
		expect(screen.queryByRole("button")).toBeNull();
	});

	it("calls the action that is pressed, and not one that goes on", () => {
		const create = vi.fn();
		const load = vi.fn();
		render(
			<EmptyState
				title="No orders yet"
				action={{ label: "New order", onClick: create }}
				secondaryAction={{ label: "Import", onClick: load, loading: true }}
			/>,
		);

		fireEvent.click(screen.getByRole("button", { name: "New order" }));
		fireEvent.click(screen.getByRole("button", { name: "Import" }));

		expect(create).toHaveBeenCalledOnce();
		expect(load).not.toHaveBeenCalled();
	});

	it("says a failure at once, with an icon of its own", () => {
		const { container } = render(<EmptyState tone="error" title="Couldn't load the orders" />);

		expect(screen.getByRole("alert").textContent).toBe("Couldn't load the orders");
		expect(container.querySelector("svg")).not.toBeNull();
	});
});

describe("EmptyState — the focus when it goes", () => {
	const retry = <EmptyState title="Failed" action={{ label: "Try again", onClick: () => {} }} />;

	it("goes to what held it, which has no tab stop once the focus moves on", async () => {
		const { rerender } = render(<section aria-label="Orders">{retry}</section>);
		screen.getByRole("button").focus();

		rerender(<section aria-label="Orders">Rows</section>);
		const section = screen.getByRole("region");
		await waitFor(() => expect(document.activeElement).toBe(section));

		section.blur();
		expect(section.hasAttribute("tabindex")).toBe(false);
	});

	it("goes to the nearest box that stays, when the one around it goes too", async () => {
		const { rerender } = render(
			<section aria-label="Orders">
				<div>{retry}</div>
			</section>,
		);
		screen.getByRole("button").focus();

		rerender(<section aria-label="Orders" />);

		await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("region")));
	});

	it("goes to the marked area rather than to a box inside it", async () => {
		const { rerender } = render(
			<section aria-label="Orders" data-focus-home="">
				<div>{retry}</div>
			</section>,
		);
		screen.getByRole("button").focus();

		rerender(
			<section aria-label="Orders" data-focus-home="">
				<div>Rows</div>
			</section>,
		);

		await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("region")));
	});

	it("isn't lost while the pressed button is loading, and goes on from there", async () => {
		const failed = (loading: boolean) => (
			<section aria-label="Orders">
				<EmptyState
					data-testid="empty"
					title="Failed"
					action={{ label: "Try again", onClick: () => {}, loading }}
				/>
			</section>
		);
		const { rerender } = render(failed(false));
		screen.getByRole("button").focus();

		rerender(failed(true));
		expect(document.activeElement).toBe(screen.getByTestId("empty"));

		rerender(<section aria-label="Orders">Rows</section>);
		await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("region")));
	});

	it("stays where it is when it was elsewhere", async () => {
		const { rerender } = render(
			<section aria-label="Orders">
				<input />
				{retry}
			</section>,
		);
		screen.getByRole("textbox").focus();

		rerender(
			<section aria-label="Orders">
				<input />
			</section>,
		);
		await Promise.resolve();

		expect(document.activeElement).toBe(screen.getByRole("textbox"));
	});
});
