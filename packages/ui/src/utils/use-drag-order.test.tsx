// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDragOrder } from "./use-drag-order.js";

interface Row {
	id: string;
}

const ROWS: Row[] = [{ id: "a" }, { id: "b" }, { id: "c" }];

function List({ onCommit }: { onCommit: (ids: string[]) => void }): React.ReactElement {
	const drag = useDragOrder(ROWS, onCommit);

	return (
		<ul>
			{drag.items.map((row, index) => (
				<li key={row.id} ref={drag.rowRef(row.id)} data-top={index * 40}>
					<button type="button" aria-label={`Drag ${row.id}`} {...drag.handleProps(row.id)} />
					{row.id}
				</li>
			))}
		</ul>
	);
}

/** The rows stand one under another, 40 px each: so the search for the row under the pointer sees them. */
function placeRows(): void {
	for (const row of screen.getAllByRole("listitem")) {
		const top = Number(row.dataset.top);
		row.getBoundingClientRect = () => ({ top, bottom: top + 40 }) as DOMRect;
	}
}

beforeEach(() => {
	// happy-dom has no capture of the pointer: empty stubs are enough for the test.
	HTMLElement.prototype.setPointerCapture = vi.fn();
	HTMLElement.prototype.hasPointerCapture = vi.fn(() => true);
	HTMLElement.prototype.releasePointerCapture = vi.fn();
});

afterEach(cleanup);

describe("useDragOrder", () => {
	it("the up arrow on the handle raises the row by one place", () => {
		const onCommit = vi.fn();
		render(<List onCommit={onCommit} />);

		fireEvent.keyDown(screen.getByRole("button", { name: "Drag b" }), { key: "ArrowUp" });

		expect(onCommit).toHaveBeenCalledWith(["b", "a", "c"]);
	});

	it("a row doesn't go past the edge of the list", () => {
		const onCommit = vi.fn();
		render(<List onCommit={onCommit} />);

		fireEvent.keyDown(screen.getByRole("button", { name: "Drag c" }), { key: "ArrowDown" });

		expect(onCommit).not.toHaveBeenCalled();
	});

	it("a drag: the order changes live, and the caller learns of it once, when the row is let go", () => {
		const onCommit = vi.fn();
		render(<List onCommit={onCommit} />);
		placeRows();
		const handle = screen.getByRole("button", { name: "Drag a" });

		fireEvent.pointerDown(handle, { button: 0, pointerId: 1, clientY: 10 });
		placeRows();
		act(() => {
			fireEvent.pointerMove(handle, { pointerId: 1, clientY: 100 });
		});

		expect(screen.getAllByRole("listitem").map((row) => row.textContent)).toEqual(["b", "c", "a"]);
		expect(onCommit).not.toHaveBeenCalled();

		fireEvent.pointerUp(handle, { pointerId: 1, clientY: 100 });

		expect(onCommit).toHaveBeenCalledTimes(1);
		expect(onCommit).toHaveBeenCalledWith(["b", "c", "a"]);
	});

	it("the handle carries the mark that vaul leaves alone: in a bottom sheet it drags the row, not the sheet", () => {
		render(<List onCommit={vi.fn()} />);

		expect(screen.getByRole("button", { name: "Drag a" }).hasAttribute("data-vaul-no-drag")).toBe(
			true,
		);
	});

	it("a cancelled drag reports no order", () => {
		const onCommit = vi.fn();
		render(<List onCommit={onCommit} />);
		placeRows();
		const handle = screen.getByRole("button", { name: "Drag a" });

		fireEvent.pointerDown(handle, { button: 0, pointerId: 1, clientY: 10 });
		fireEvent.pointerMove(handle, { pointerId: 1, clientY: 100 });
		fireEvent.pointerCancel(handle, { pointerId: 1 });

		expect(onCommit).not.toHaveBeenCalled();
		expect(screen.getAllByRole("listitem").map((row) => row.textContent)).toEqual(["a", "b", "c"]);
	});
});
