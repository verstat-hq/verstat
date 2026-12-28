// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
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

describe("the activator of a Popover", () => {
	// A box around it made a row of a list as narrow as its words, whatever its own classes said.
	it("stands in its place by itself, with nothing around it", () => {
		const ref = createRef<HTMLButtonElement>();
		render(
			<div data-testid="row">
				<Popover
					open={false}
					onOpenChange={() => {}}
					label="Додати фільтр"
					trigger={
						<button ref={ref} type="button" className="w-full">
							Фільтр
						</button>
					}
				>
					вміст
				</Popover>
			</div>,
		);

		const button = screen.getByRole("button", { name: "Фільтр" });
		expect(button.parentElement).toBe(screen.getByTestId("row"));
		expect(ref.current).toBe(button);
	});

	it("inside a modal, the panel goes into the modal", () => {
		render(
			<div role="dialog" aria-label="Вікно">
				<Popover
					open
					onOpenChange={() => {}}
					label="Меню"
					trigger={<button type="button">Дії</button>}
				>
					вміст
				</Popover>
			</div>,
		);

		const panel = screen.getByRole("dialog", { name: "Меню" });
		expect(screen.getByRole("dialog", { name: "Вікно" }).contains(panel)).toBe(true);
	});

	it("is no higher than the room it has, and no higher than it is told", () => {
		const popover = (maxHeight?: number) => (
			<Popover
				open
				onOpenChange={() => {}}
				label="Додати фільтр"
				maxHeight={maxHeight}
				className="flex flex-col"
				trigger={<button type="button">Фільтр</button>}
			>
				вміст
			</Popover>
		);
		const { rerender } = render(popover());
		const panel = screen.getByRole("dialog");
		expect(panel.className).toContain("max-h-(--radix-popover-content-available-height)");
		expect(panel.className).toContain("overflow-y-auto");

		rerender(popover(384));
		expect(panel.style.maxHeight).toBe("min(384px, var(--radix-popover-content-available-height))");
	});
});
