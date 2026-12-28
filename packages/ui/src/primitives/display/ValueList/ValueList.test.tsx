// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { COMPACT_VALUE_LIST, ValueList, ValueRow } from "./ValueList.js";

afterEach(cleanup);

const pairs = (
	<>
		<ValueRow label="Number">R-1024</ValueRow>
		<ValueRow label="Client">Anna</ValueRow>
	</>
);

describe("ValueList", () => {
	it("is a list of names, each with its value right after it", () => {
		render(<ValueList>{pairs}</ValueList>);
		const read = screen
			.getAllByRole("term")
			.map((term) => [term.textContent, term.nextElementSibling?.textContent]);
		expect(read).toEqual([
			["Number", "R-1024"],
			["Client", "Anna"],
		]);
	});

	it("compact has rows of a known height: a list in memory counts a card before it is drawn", () => {
		const { container } = render(<ValueList density="compact">{pairs}</ValueList>);
		expect((container.firstElementChild as HTMLElement).style.rowGap).toBe(
			`${COMPACT_VALUE_LIST.gap}px`,
		);
		for (const cell of container.querySelectorAll<HTMLElement>("dt, dd")) {
			expect(cell.style.lineHeight).toBe(`${COMPACT_VALUE_LIST.line}px`);
		}
		for (const term of screen.getAllByRole("term")) expect(term.className).toContain("truncate");
	});

	it("standard doesn't cut a name off", () => {
		render(<ValueList>{pairs}</ValueList>);
		for (const term of screen.getAllByRole("term")) {
			expect(term.className).not.toContain("truncate");
			expect(term.style.lineHeight).toBe("");
		}
	});

	it("takes the attributes of the list, its class and its ref", () => {
		const ref = createRef<HTMLDListElement>();
		render(
			<ValueList ref={ref} aria-label="Repair" className="pt-2">
				{pairs}
			</ValueList>,
		);
		expect(ref.current?.getAttribute("aria-label")).toBe("Repair");
		expect(ref.current?.className).toContain("pt-2");
	});
});
