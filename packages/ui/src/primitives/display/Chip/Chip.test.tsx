// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Chip } from "./Chip.js";
import { ChipRow } from "./ChipRow.js";

afterEach(cleanup);

describe("Chip", () => {
	it("shows the label with a colon, and the value", () => {
		render(<Chip label="Статус" value="Новий, Оплачено" />);

		expect(screen.getByRole("button").textContent).toBe("Статус:Новий, Оплачено");
	});

	it("a press on the value calls onClick; without onRemove there is no cross", () => {
		const onClick = vi.fn();
		render(<Chip label="Статус" value="Новий" onClick={onClick} />);

		fireEvent.click(screen.getByRole("button"));

		expect(onClick).toHaveBeenCalledTimes(1);
		expect(screen.getAllByRole("button")).toHaveLength(1);
	});

	it("the cross is a separate button with its own name: it removes, and doesn't open the value", () => {
		const onClick = vi.fn();
		const onRemove = vi.fn();
		render(
			<Chip
				label="Статус"
				value="Новий"
				onClick={onClick}
				onRemove={onRemove}
				removeLabel="Прибрати фільтр «Статус»"
			/>,
		);

		fireEvent.click(screen.getByRole("button", { name: "Прибрати фільтр «Статус»" }));

		expect(onRemove).toHaveBeenCalledTimes(1);
		expect(onClick).not.toHaveBeenCalled();
	});

	it("ref and the native props go to the button with the value, not to the root", () => {
		const ref = createRef<HTMLButtonElement>();
		render(
			<Chip
				ref={ref}
				label="Статус"
				value="Новий"
				aria-expanded="true"
				onRemove={() => {}}
				removeLabel="Прибрати"
			/>,
		);

		expect(ref.current?.tagName).toBe("BUTTON");
		expect(ref.current?.textContent).toBe("Статус:Новий");
		expect(ref.current?.getAttribute("aria-expanded")).toBe("true");
	});

	it("a cross without an accessible name doesn't compile", () => {
		const probe = (): React.ReactElement => (
			// @ts-expect-error: with onRemove, the name of the cross is required
			<Chip label="Статус" value="Новий" onRemove={() => {}} />
		);

		expect(probe).toBeTypeOf("function");
	});

	it("the label gives way too: a short value isn't squeezed out of a narrow chip", () => {
		render(<Chip label="В архіві" value="Ні" />);

		const [label, value] = Array.from(screen.getByRole("button").children);
		expect(label?.className).toContain("truncate");
		expect(value?.className).toContain("truncate");
		expect(screen.getByRole("button").className).toContain("inline-grid");
	});

	it("the shape: a plate by default, a pill on request", () => {
		const { rerender } = render(<Chip label="Статус" value="Новий" />);
		expect(screen.getByRole("button").parentElement?.className).toContain("rounded-compact");

		rerender(<Chip label="Статус" value="Новий" shape="pill" />);
		expect(screen.getByRole("button").parentElement?.className).toContain("rounded-pill");
	});
});

describe("ChipRow", () => {
	it("draws the chips in one line and gives the native props to the root", () => {
		render(
			<ChipRow aria-label="Обрані фільтри" data-testid="row">
				<Chip label="Статус" value="Новий" />
				<Chip label="Клієнт" value="Олена" />
			</ChipRow>,
		);

		const row = screen.getByTestId("row");
		expect(row.getAttribute("aria-label")).toBe("Обрані фільтри");
		expect(row.className).toContain("whitespace-nowrap");
		expect(screen.getAllByRole("button")).toHaveLength(2);
	});

	it("nothing is hidden: no fade", () => {
		render(
			<ChipRow data-testid="row">
				<Chip label="Статус" value="Новий" />
			</ChipRow>,
		);

		expect(screen.getByTestId("row").style.maskImage).toBe("");
	});
});
