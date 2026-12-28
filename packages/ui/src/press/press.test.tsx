// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COVER_ATTRIBUTE } from "./controls.js";
import { configurePress, pressable } from "./index.js";

/**
 * The answer to a press: when it comes, how long it stays and which element gives it. How it looks
 * is seen in a browser: the stand of a press on the site, and its checklist.
 */

const layerOf = (element: Element) =>
	element.querySelector<HTMLElement>(":scope > [data-press-layer]");
const inkOf = (element: Element) => layerOf(element)?.firstElementChild as HTMLElement;
const layers = () => document.querySelectorAll("[data-press-layer]").length;

const Item = () => (
	<div data-testid="list">
		{/* biome-ignore lint/a11y/useSemanticElements: a row of a list, as those of the table */}
		<div role="button" tabIndex={0} {...pressable("item")}>
			Row
		</div>
	</div>
);

const Card = ({ children }: { children: React.ReactNode }) => (
	<div data-testid="card" {...pressable("card")}>
		<button type="button" aria-label="Open" {...{ [COVER_ATTRIBUTE]: "" }} />
		<p>Text</p>
		{children}
	</div>
);

const touch = { button: 0, pointerType: "touch", bubbles: true };
const mouse = { button: 0, pointerType: "mouse", bubbles: true };

beforeEach(() => {
	vi.useFakeTimers({
		toFake: ["setTimeout", "clearTimeout", "performance"],
	});
});

afterEach(() => {
	fireEvent.pointerUp(document.body);
	vi.runAllTimers();
	vi.useRealTimers();
	configurePress({});
	cleanup();
});

describe("a button", () => {
	it("answers with the finger down, and stays its time however short the touch", () => {
		render(
			<button type="button" {...pressable("button")}>
				Save
			</button>,
		);
		const button = screen.getByRole("button");

		fireEvent.pointerDown(button, touch);
		expect(layerOf(button)).not.toBeNull();
		vi.advanceTimersByTime(40);
		fireEvent.pointerUp(button, touch);
		vi.advanceTimersByTime(270);
		expect(layerOf(button)).not.toBeNull();
		vi.advanceTimersByTime(340);
		expect(layerOf(button)).toBeNull();
	});

	it("keeps the answer while it is held", () => {
		render(
			<button type="button" {...pressable("button")}>
				Save
			</button>,
		);
		const button = screen.getByRole("button");

		fireEvent.pointerDown(button, mouse);
		vi.advanceTimersByTime(5000);
		expect(layerOf(button)).not.toBeNull();
		fireEvent.pointerUp(button, mouse);
		vi.advanceTimersByTime(320);
		expect(layerOf(button)).toBeNull();
	});

	it("goes in peace when the window is gone before it, as after the last test of a product", () => {
		render(
			<button type="button" {...pressable("button")}>
				Save
			</button>,
		);
		const button = screen.getByRole("button");

		fireEvent.pointerDown(button, mouse);
		fireEvent.pointerUp(button, mouse);
		vi.stubGlobal("window", undefined);
		try {
			expect(() => vi.runAllTimers()).not.toThrow();
		} finally {
			vi.unstubAllGlobals();
		}
		expect(layerOf(button)).toBeNull();
	});

	it("adds nothing to its accessible name", () => {
		render(
			<button type="button" {...pressable("button")}>
				Save
			</button>,
		);

		fireEvent.pointerDown(screen.getByRole("button"), touch);
		expect(screen.getByRole("button", { name: "Save" }).textContent).toBe("Save");
	});

	it("doesn't answer the right button of a mouse, or when it is disabled", () => {
		render(
			<>
				<button type="button" {...pressable("button")}>
					Save
				</button>
				<button type="button" disabled {...pressable("button")}>
					Closed
				</button>
				<a href="/" aria-disabled="true" {...pressable("button")}>
					Records
				</a>
			</>,
		);

		fireEvent.pointerDown(screen.getByText("Save"), { ...mouse, button: 2 });
		fireEvent.pointerDown(screen.getByText("Closed"), mouse);
		fireEvent.pointerDown(screen.getByText("Records"), mouse);
		expect(layers()).toBe(0);
	});

	it("answers Enter and Space from the keyboard, once for a key that is held", () => {
		render(
			<button type="button" {...pressable("button")}>
				Save
			</button>,
		);
		const button = screen.getByRole("button");

		for (const key of ["Enter", " "]) {
			fireEvent.keyDown(button, { key });
			fireEvent.keyDown(button, { key, repeat: true });
			expect(layers()).toBe(1);
			fireEvent.keyUp(button, { key });
			vi.advanceTimersByTime(700);
			expect(layers()).toBe(0);
		}

		fireEvent.keyDown(button, { key: "Tab" });
		expect(layers()).toBe(0);
	});

	it("doesn't mind the mouse and the scrolling while the keyboard presses it", () => {
		render(
			<button type="button" {...pressable("button")}>
				Save
			</button>,
		);
		const button = screen.getByRole("button");

		fireEvent.keyDown(button, { key: "Enter" });
		fireEvent.pointerMove(document.body, { ...mouse, clientX: 500, clientY: 500 });
		fireEvent.scroll(document);
		vi.advanceTimersByTime(250);
		expect(layerOf(button)).not.toBeNull();
	});

	it("lets the answer go when the pointer leaves it", () => {
		render(
			<button type="button" {...pressable("button")}>
				Save
			</button>,
		);
		const button = screen.getByRole("button");

		fireEvent.pointerDown(button, { ...mouse, clientX: 0, clientY: 0 });
		fireEvent.pointerMove(button, { ...mouse, clientX: 5, clientY: 5 });
		vi.advanceTimersByTime(200);
		expect(layerOf(button)).not.toBeNull();
		fireEvent.pointerMove(button, { ...mouse, clientX: 60, clientY: 5 });
		vi.advanceTimersByTime(120);
		expect(layerOf(button)).toBeNull();
	});
});

describe("an item of what scrolls", () => {
	it("lights nothing when the touch turns out to be a scroll", () => {
		render(<Item />);
		const row = screen.getByRole("button");

		fireEvent.pointerDown(row, touch);
		vi.advanceTimersByTime(60);
		fireEvent.pointerCancel(row, touch);
		vi.advanceTimersByTime(1000);
		expect(layers()).toBe(0);

		fireEvent.pointerDown(row, touch);
		fireEvent.scroll(screen.getByTestId("list"));
		vi.advanceTimersByTime(1000);
		expect(layers()).toBe(0);
	});

	it("answers a held touch after the wait, and a mouse at once", () => {
		render(<Item />);
		const row = screen.getByRole("button");

		fireEvent.pointerDown(row, touch);
		expect(layers()).toBe(0);
		vi.advanceTimersByTime(80);
		expect(layers()).toBe(1);
		fireEvent.pointerUp(row, touch);
		vi.advanceTimersByTime(1000);

		fireEvent.pointerDown(row, mouse);
		expect(layers()).toBe(1);
	});

	it("answers a touch shorter than the wait when the finger leaves", () => {
		render(<Item />);
		const row = screen.getByRole("button");

		fireEvent.pointerDown(row, touch);
		vi.advanceTimersByTime(30);
		fireEvent.pointerUp(row, touch);
		expect(layers()).toBe(1);
	});

	it("answers a press whose list moved a little, once its click comes", () => {
		render(<Item />);
		const row = screen.getByRole("button");

		fireEvent.pointerDown(row, touch);
		fireEvent.scroll(screen.getByTestId("list"));
		fireEvent.pointerUp(row, touch);
		expect(layers()).toBe(0);
		fireEvent.click(row);
		expect(layers()).toBe(1);
		vi.advanceTimersByTime(1000);
		expect(layers()).toBe(0);
	});

	it("doesn't mind a scroll of something else", () => {
		render(
			<>
				<Item />
				<div data-testid="other" />
			</>,
		);
		const row = screen.getByRole("button");

		fireEvent.pointerDown(row, touch);
		fireEvent.scroll(screen.getByTestId("other"));
		vi.advanceTimersByTime(80);
		expect(layerOf(row)).not.toBeNull();
	});

	it("lets the answer go when the mouse drags over it, as when text is selected", () => {
		render(<Item />);
		const row = screen.getByRole("button");

		fireEvent.pointerDown(row, { ...mouse, clientX: 0, clientY: 0 });
		fireEvent.pointerMove(row, { ...mouse, clientX: 9, clientY: 6 });
		vi.advanceTimersByTime(120);
		expect(layers()).toBe(0);
	});
});

/**
 * Written after a defect: the layer stood in the row itself, where a browser puts a cell around it,
 * and the columns moved at every press. The tests hold where the layer goes; that the columns stay is
 * seen in a browser only, by case 18 of the checklist.
 */
describe("a row of a table", () => {
	const CELLS = ["Name", "Price", "Stock"];
	const setup = (style: (index: number) => React.CSSProperties = () => ({})) => {
		render(
			<table>
				<tbody>
					<tr data-testid="row" style={{ color: "rgb(1, 2, 3)" }} {...pressable("item")}>
						{CELLS.map((cell, index) => (
							<td key={cell} style={style(index)}>
								{cell}
							</td>
						))}
					</tr>
				</tbody>
			</table>,
		);
		return screen.getByTestId("row");
	};
	const cellOfLayer = () => document.querySelector("[data-press-layer]")?.parentElement;
	const rect = (left: number, top: number, width: number, height: number) =>
		new DOMRect(left, top, width, height);

	it("takes the layer into the cell that was pressed, in the color of the row", () => {
		const row = setup((index) => (index === 1 ? { color: "red" } : {}));

		fireEvent.pointerDown(screen.getByText("Price"), mouse);
		expect(layerOf(row)).toBeNull();
		expect(cellOfLayer()).toBe(screen.getByText("Price"));
		expect(layerOf(screen.getByText("Price"))?.style.color).toBe("rgb(1, 2, 3)");
		expect(row.children).toHaveLength(CELLS.length);

		fireEvent.pointerUp(row, mouse);
		vi.advanceTimersByTime(1000);
		expect(layers()).toBe(0);
	});

	it("takes it into a cell that is seen and isn't positioned, from the keyboard too", () => {
		// The last one by its word: happy-dom doesn't know that a cell is `static` without it.
		const styles: React.CSSProperties[] = [
			{ display: "none" },
			{ position: "sticky" },
			{ position: "static" },
		];
		const row = setup((index) => styles[index] ?? {});

		fireEvent.pointerDown(screen.getByText("Price"), mouse);
		expect(cellOfLayer()).toBe(screen.getByText("Stock"));
		fireEvent.pointerUp(row, mouse);
		vi.advanceTimersByTime(1000);

		fireEvent.keyDown(row, { key: "Enter" });
		expect(cellOfLayer()).toBe(screen.getByText("Stock"));
	});

	it("covers the row by a cell that cuts nothing where the row doesn't hold the layer, as in Safari before 27", () => {
		const row = setup((index) => ({ overflowX: index === 1 ? "visible" : "hidden" }));
		const rects = vi.spyOn(Element.prototype, "getBoundingClientRect");
		rects.mockImplementation(function (this: Element) {
			if (this === row) return rect(20, 100, 300, 40);
			const layer = this as HTMLElement;
			if (layer.dataset.pressLayer === undefined) return rect(0, 0, 0, 0);
			// Around the table until the cell holds it, then over the cell.
			return layer.dataset.pressInCell === undefined
				? rect(0, 0, 400, 600)
				: rect(120, 100, 100, 40);
		});

		fireEvent.pointerDown(screen.getByText("Name"), mouse);
		const layer = layerOf(screen.getByText("Price"));
		expect(layer?.dataset.pressInCell).toBe("");
		expect(layer?.style.inset).toBe("0px -100px 0px -100px");
		rects.mockRestore();
	});

	it("leaves the layer to the row that holds it from inside its borders, as in Safari 27", () => {
		const row = setup();
		row.style.borderTopWidth = row.style.borderBottomWidth = "1px";
		const rects = vi.spyOn(Element.prototype, "getBoundingClientRect");
		rects.mockImplementation(function (this: Element) {
			return this === row ? rect(20, 100, 300, 40) : rect(20, 101, 300, 38);
		});

		fireEvent.pointerDown(screen.getByText("Price"), mouse);
		const layer = layerOf(screen.getByText("Price"));
		expect(layer?.dataset.pressInCell).toBeUndefined();
		expect(layer?.style.inset).toBe("-1px 0px -1px 0px");
		rects.mockRestore();
	});
});

describe("the innermost element", () => {
	it("answers alone: a button on a card, and not the card", () => {
		render(
			<Card>
				<button type="button" {...pressable("button")}>
					Save
				</button>
			</Card>,
		);

		fireEvent.pointerDown(screen.getByText("Save"), mouse);
		expect(layerOf(screen.getByText("Save"))).not.toBeNull();
		expect(layerOf(screen.getByTestId("card"))).toBeNull();
	});

	it("keeps the card dark under a control that doesn't answer itself", () => {
		render(
			<Card>
				<button type="button">Own</button>
				<a href="/">Records</a>
				<input aria-label="Field" />
			</Card>,
		);

		for (const control of ["Own", "Records"]) {
			fireEvent.pointerDown(screen.getByText(control), mouse);
		}
		fireEvent.pointerDown(screen.getByLabelText("Field"), mouse);
		expect(layers()).toBe(0);

		fireEvent.pointerDown(screen.getByText("Text"), mouse);
		expect(layerOf(screen.getByTestId("card"))).not.toBeNull();
	});

	it("is the card when its cover is pressed from the keyboard", () => {
		render(<Card>{null}</Card>);

		fireEvent.keyDown(screen.getByLabelText("Open"), { key: "Enter" });
		expect(layerOf(screen.getByTestId("card"))).not.toBeNull();
	});

	it("is a label when its field is pressed, by Space and not by Enter", () => {
		render(
			<label data-testid="label" {...pressable("item")}>
				<input type="checkbox" />
				Remind
			</label>,
		);
		const field = screen.getByRole("checkbox");

		fireEvent.pointerDown(field, mouse);
		expect(layerOf(screen.getByTestId("label"))).not.toBeNull();
		fireEvent.pointerUp(field, mouse);
		vi.advanceTimersByTime(1000);

		fireEvent.keyDown(field, { key: "Enter" });
		expect(layers()).toBe(0);
		fireEvent.keyDown(field, { key: " " });
		expect(layers()).toBe(1);
	});
});

describe("configurePress", () => {
	const press = () => {
		const button = screen.getByRole("button");
		fireEvent.pointerDown(button, mouse);
		return button;
	};
	const show = () =>
		render(
			<button type="button" {...pressable("button")}>
				Save
			</button>,
		);

	it("is a wave of medium strength without a call", () => {
		show();
		const button = press();

		expect(layerOf(button)?.dataset.pressLayer).toBe("wave");
		expect(inkOf(button).style.opacity).toBe("0.17");
	});

	it.each([
		["wave", "soft", "wave", "0.1"],
		["fill", "medium", "fill", "0.17"],
		["squeeze", "strong", "fill", "0.25"],
	] as const)("draws %s of %s strength", (effect, strength, layer, opacity) => {
		configurePress({ effect, strength });
		show();
		const button = press();

		expect(layerOf(button)?.dataset.pressLayer).toBe(layer);
		expect(inkOf(button).style.opacity).toBe(opacity);
	});

	it("replaces the setting, and returns what it leaves out to the default", () => {
		configurePress({ effect: "fill", strength: "strong" });
		configurePress({ strength: "soft" });
		show();
		const button = press();

		expect(layerOf(button)?.dataset.pressLayer).toBe("wave");
		expect(inkOf(button).style.opacity).toBe("0.1");
	});

	it("shrinks a button and a card, and neither a cell nor an item", () => {
		configurePress({ effect: "squeeze" });
		const kinds = ["button", "card", "cell", "item"] as const;
		const shrunk: string[] = [];
		render(
			kinds.map((kind) => (
				<div key={kind} data-testid={kind} {...pressable(kind)}>
					{kind}
				</div>
			)),
		);
		for (const kind of kinds) {
			const element = screen.getByTestId(kind);
			element.animate = ((frames: Keyframe[]) => {
				if (frames.some((frame) => "scale" in frame)) shrunk.push(kind);
				return { cancel: () => {} };
			}) as unknown as typeof element.animate;
			fireEvent.pointerDown(element, mouse);
		}

		// The release of a button plays the shrink back, so it may be there twice.
		expect([...new Set(shrunk)]).toEqual(["button", "card"]);
	});

	it("spreads and shrinks nothing with the setting of reduced motion", () => {
		const matchMedia = vi
			.spyOn(window, "matchMedia")
			.mockReturnValue({ matches: true } as MediaQueryList);
		for (const effect of ["wave", "squeeze"] as const) {
			configurePress({ effect });
			const { unmount } = show();
			const animate = vi.fn(() => ({ cancel: () => {} }));
			const button = screen.getByRole("button");
			button.animate = animate as unknown as typeof button.animate;
			press();
			expect(layerOf(button)?.dataset.pressLayer).toBe("fill");
			expect(animate).not.toHaveBeenCalled();
			unmount();
		}
		matchMedia.mockRestore();
	});
});
