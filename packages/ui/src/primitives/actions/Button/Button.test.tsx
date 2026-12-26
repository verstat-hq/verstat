// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Plus } from "lucide-react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "./Button.js";

afterEach(cleanup);

describe("Button — a link in its place, by asChild", () => {
	it("is the link itself, with the look of the button and its icon", () => {
		render(
			<Button asChild icon={<Plus data-testid="icon" />}>
				<a href="/orders/new">New order</a>
			</Button>,
		);

		const link = screen.getByRole("link", { name: "New order" });
		expect(link.getAttribute("href")).toBe("/orders/new");
		expect(link.classList.contains("bg-primary")).toBe(true);
		expect(link.contains(screen.getByTestId("icon"))).toBe(true);
		expect(screen.queryByRole("button")).toBeNull();
	});

	it("leads nowhere while it is disabled or loading", () => {
		const press = vi.fn();
		const { rerender } = render(
			<Button asChild disabled>
				<a href="/orders/new" onClick={press}>
					New order
				</a>
			</Button>,
		);
		const isHeld = () => !fireEvent.click(screen.getByRole("link"));
		expect(isHeld()).toBe(true);

		rerender(
			<Button asChild loading>
				<a href="/orders/new" onClick={press}>
					New order
				</a>
			</Button>,
		);
		expect(isHeld()).toBe(true);
		expect(screen.getByRole("link").getAttribute("aria-disabled")).toBe("true");
		expect(press).not.toHaveBeenCalled();
	});
});
