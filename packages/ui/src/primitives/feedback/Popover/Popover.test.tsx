// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Popover } from "./Popover.js";

afterEach(cleanup);

describe("Popover", () => {
	it("a closed panel isn't drawn", () => {
		render(
			<Popover
				open={false}
				onOpenChange={() => {}}
				label="Додати фільтр"
				trigger={<button type="button">Фільтр</button>}
			>
				вміст
			</Popover>,
		);

		expect(screen.queryByRole("dialog")).toBeNull();
		expect(screen.getByRole("button", { name: "Фільтр" })).toBeTruthy();
	});

	it("an open one is a panel with its accessible name and its content", () => {
		render(
			<Popover
				open
				onOpenChange={() => {}}
				label="Додати фільтр"
				trigger={<button type="button">Фільтр</button>}
			>
				вміст
			</Popover>,
		);

		expect(screen.getByRole("dialog", { name: "Додати фільтр" }).textContent).toBe("вміст");
	});

	it("a press on the activator asks to open, and on the activator of an open one, to close", () => {
		const onOpenChange = vi.fn();
		const { rerender } = render(
			<Popover
				open={false}
				onOpenChange={onOpenChange}
				label="Додати фільтр"
				trigger={<button type="button">Фільтр</button>}
			>
				вміст
			</Popover>,
		);

		fireEvent.click(screen.getByRole("button", { name: "Фільтр" }));
		expect(onOpenChange).toHaveBeenLastCalledWith(true);

		rerender(
			<Popover
				open
				onOpenChange={onOpenChange}
				label="Додати фільтр"
				trigger={<button type="button">Фільтр</button>}
			>
				вміст
			</Popover>,
		);
		fireEvent.click(screen.getByRole("button", { name: "Фільтр" }));
		expect(onOpenChange).toHaveBeenLastCalledWith(false);
	});

	it("Escape asks to close", () => {
		const onOpenChange = vi.fn();
		render(
			<Popover
				open
				onOpenChange={onOpenChange}
				label="Додати фільтр"
				trigger={<button type="button">Фільтр</button>}
			>
				вміст
			</Popover>,
		);

		fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });

		expect(onOpenChange).toHaveBeenLastCalledWith(false);
	});

	it("the caller sets the size and the padding of the panel", () => {
		render(
			<Popover
				open
				onOpenChange={() => {}}
				label="Додати фільтр"
				className="h-105 w-80"
				trigger={<button type="button">Фільтр</button>}
			>
				вміст
			</Popover>,
		);

		expect(screen.getByRole("dialog").className).toContain("w-80");
	});
});
