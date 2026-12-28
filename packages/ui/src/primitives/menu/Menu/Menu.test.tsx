// @vitest-environment happy-dom
import { act, cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	detectEnvironmentState,
	EnvironmentContext,
	type LayoutMode,
} from "../../../environment/index.js";
import { uiLocales } from "../../../locales/index.js";
import { Table } from "../../display/Table/index.js";
import { ContextMenu, Menu, type MenuItems, type MenuProps } from "./index.js";

beforeEach(() => {
	vi.useFakeTimers();
	setupI18n({
		supportedLngs: [AppLanguage.En],
		defaultLng: AppLanguage.En,
		fallbackLng: AppLanguage.En,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
});

afterEach(() => {
	cleanup();
	document.getSelection()?.removeAllRanges();
	vi.useRealTimers();
	vi.restoreAllMocks();
});

const pass = (ms: number) => act(() => vi.advanceTimersByTime(ms));

/** Ends the exit animation of the sheet: happy-dom reads its name from the styles of vaul, but plays none. */
function endAnimations(): void {
	for (const element of document.querySelectorAll('[data-state="closed"]')) {
		const { animationName } = getComputedStyle(element);
		if (!animationName || animationName === "none") continue;
		const end = new Event("animationend", { bubbles: true });
		Object.defineProperty(end, "animationName", { value: animationName });
		act(() => void element.dispatchEvent(end));
	}
}

function In({ layout, children }: { layout: LayoutMode; children: React.ReactNode }) {
	const [environment] = useState(() => ({ ...detectEnvironmentState(), layoutMode: layout }));
	return <EnvironmentContext.Provider value={environment}>{children}</EnvironmentContext.Provider>;
}

const onEdit = vi.fn();
const onDelete = vi.fn();
const onMove = vi.fn();

const ITEMS: MenuItems = [
	{ label: "Edit", trailing: "E", onSelect: onEdit },
	{ label: "Move", disabled: "The work is done", onSelect: onMove },
	{ label: "Move the date", onSelect: vi.fn() },
	{ items: [{ label: "Delete", danger: true, onSelect: onDelete }] },
];

function renderMenu(props: Partial<MenuProps> = {}, layout: LayoutMode = "desktop") {
	vi.clearAllMocks();
	render(
		<In layout={layout}>
			<Menu
				label="Order 1042"
				items={ITEMS}
				trigger={<button type="button">Actions</button>}
				{...props}
			/>
		</In>,
	);
	const button = screen.getByRole("button", { name: "Actions" });
	button.focus();
	return button;
}

const row = (name: string | RegExp) => screen.getByRole("menuitem", { name });
const press = (key: string) => fireEvent.keyDown(document.activeElement as Element, { key });
const focused = () => document.activeElement?.textContent;

/** Marks and a choice, which their owner keeps. */
function Columns() {
	const [shown, setShown] = useState<readonly string[]>(["Date"]);
	const [sort, setSort] = useState("Date");
	const names = ["Date", "Sum"];
	return (
		<Menu
			label="Columns"
			trigger={<button type="button">Actions</button>}
			items={[
				{
					label: "Shown",
					choice: "many",
					items: names.map((label) => ({
						label,
						checked: shown.includes(label),
						onSelect: () =>
							setShown((now) =>
								now.includes(label) ? now.filter((name) => name !== label) : [...now, label],
							),
					})),
				},
				{
					label: "Order",
					choice: "one",
					items: names.map((label) => ({
						label,
						checked: sort === label,
						onSelect: () => setSort(label),
					})),
				},
			]}
		/>
	);
}

describe("Menu — on a desktop", () => {
	it("by a press takes the focus itself, and lights no row", () => {
		const button = renderMenu();
		fireEvent.click(button, { detail: 1 });

		const menu = screen.getByRole("menu", { name: "Order 1042" });
		expect(document.activeElement).toBe(menu);
		expect(button.getAttribute("aria-expanded")).toBe("true");
		press("ArrowDown");
		expect(document.activeElement).toBe(row(/Edit/));
	});

	it("from the keyboard goes to the first row, by the arrow up to the last one", () => {
		const button = renderMenu();
		fireEvent.click(button, { detail: 0 });
		expect(document.activeElement).toBe(row(/Edit/));
		press("Escape");
		pass(1);
		expect(document.activeElement).toBe(button);

		fireEvent.keyDown(button, { key: "ArrowUp" });
		expect(document.activeElement).toBe(row("Delete"));
	});

	it("the arrows go round, Home and End to the edges, letters to the row that starts with them", () => {
		fireEvent.click(renderMenu(), { detail: 0 });
		press("ArrowUp");
		expect(focused()).toContain("Delete");
		press("ArrowDown");
		expect(focused()).toContain("Edit");
		press("End");
		expect(focused()).toContain("Delete");
		press("Home");
		expect(focused()).toContain("Edit");

		press("m");
		expect(document.activeElement).toBe(row(/^Move The work/));
		vi.advanceTimersByTime(1000);
		press("d");
		expect(focused()).toContain("Delete");
	});

	it("a chosen item acts once the focus is back, so that a window it opens returns it there", () => {
		let focusThen: Element | null = null;
		const onOpenChange = vi.fn();
		const button = renderMenu({ onOpenChange });
		onDelete.mockImplementation(() => {
			focusThen = document.activeElement;
		});
		fireEvent.click(button, { detail: 1 });
		fireEvent.click(row("Delete"));

		expect(onDelete).toHaveBeenCalledOnce();
		expect(focusThen).toBe(button);
		expect(screen.queryByRole("menu")).toBeNull();
		expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
	});

	it("what can't be done now is reached, says why, and does nothing", () => {
		fireEvent.click(renderMenu(), { detail: 0 });
		press("ArrowDown");
		const move = row("Move The work is done");
		expect(document.activeElement).toBe(move);
		expect(move.getAttribute("aria-disabled")).toBe("true");
		fireEvent.click(move);

		expect(onMove).not.toHaveBeenCalled();
		expect(screen.getByRole("menu")).toBeTruthy();
	});

	it("Tab closes it, and the focus is back at the button", () => {
		const button = renderMenu();
		fireEvent.click(button, { detail: 0 });
		press("Tab");
		expect(screen.queryByRole("menu")).toBeNull();
		expect(document.activeElement).toBe(button);
	});

	it("a choice of one closes the menu, marks leave it open and change in it", () => {
		render(<Columns />);
		fireEvent.click(screen.getByRole("button", { name: "Actions" }));

		expect(screen.getByRole("group", { name: "Shown" })).toBeTruthy();
		const sum = screen.getByRole("menuitemcheckbox", { name: "Sum" });
		expect(sum.getAttribute("aria-checked")).toBe("false");
		fireEvent.click(sum);
		expect(sum.getAttribute("aria-checked")).toBe("true");

		fireEvent.click(screen.getByRole("menuitemradio", { name: "Sum" }));
		expect(screen.queryByRole("menu")).toBeNull();
	});

	it("a press and a key in the menu don't reach the card it was opened from", () => {
		const onCard = vi.fn();
		render(
			// biome-ignore lint/a11y/noStaticElementInteractions: it stands for a card
			<div onClick={onCard} onKeyDown={onCard}>
				<Menu
					label="Order"
					items={ITEMS}
					trigger={
						<button type="button" onClick={(event) => event.stopPropagation()}>
							Actions
						</button>
					}
				/>
			</div>,
		);
		fireEvent.click(screen.getByRole("button", { name: "Actions" }), { detail: 0 });
		press("ArrowDown");
		fireEvent.click(row(/Edit/));
		expect(onCard).not.toHaveBeenCalled();
	});
});

describe("Menu — on a phone", () => {
	it("is a sheet by the name of the record, and the item acts once the sheet has left", () => {
		renderMenu({}, "mobile");
		fireEvent.click(screen.getByRole("button", { name: "Actions" }));
		pass(50);
		expect(screen.getByRole("dialog", { name: "Order 1042" })).toBeTruthy();

		fireEvent.click(row("Delete"));
		expect(onDelete).not.toHaveBeenCalled();
		endAnimations();
		pass(300);
		expect(onDelete).toHaveBeenCalledOnce();
		expect(screen.queryByRole("dialog")).toBeNull();
	});

	it("says the name of a choice once when the whole menu is that choice", () => {
		const items: MenuItems = [
			{
				label: "Order 1042",
				choice: "one",
				items: [{ label: "By name", checked: true, onSelect: () => {} }],
			},
		];
		renderMenu({ items }, "mobile");
		fireEvent.click(screen.getByRole("button", { name: "Actions" }));
		pass(50);

		const seen = screen
			.getAllByText("Order 1042")
			.filter((element) => !element.className.includes("sr-only"));
		expect(seen).toHaveLength(1);
		// A screen reader still hears which group the items are of.
		expect(screen.getByRole("group", { name: "Order 1042" })).toBeTruthy();
	});
});

/** A right click, as the mouse of a desktop gives it. */
function rightClick(
	target: Element,
	init: MouseEventInit & { pointerType?: string } = {},
): boolean {
	const { pointerType = "mouse", ...rest } = init;
	fireEvent.pointerDown(target, { button: 2 });
	const event = createEvent.contextMenu(target, { button: 2, clientX: 40, clientY: 60, ...rest });
	Object.defineProperty(event, "pointerType", { value: pointerType });
	fireEvent(target, event);
	return event.defaultPrevented;
}

function select(node: Node): void {
	const range = document.createRange();
	range.selectNodeContents(node);
	document.getSelection()?.removeAllRanges();
	document.getSelection()?.addRange(range);
}

describe("ContextMenu", () => {
	function renderArea() {
		render(
			<In layout="desktop">
				<ContextMenu label="Client" items={ITEMS}>
					<section aria-label="Client" tabIndex={-1}>
						<p>Olena</p>
						<a href="tel:1">Call</a>
						<input aria-label="Note" />
					</section>
				</ContextMenu>
			</In>,
		);
		return screen.getByRole("region");
	}

	it("opens by a right click in place of the browser's", () => {
		renderArea();
		expect(rightClick(screen.getByText("Olena"))).toBe(true);
		expect(document.activeElement).toBe(screen.getByRole("menu", { name: "Client" }));
	});

	it("leaves the browser's on a link, in a field, with Shift and to a finger", () => {
		renderArea();
		expect(rightClick(screen.getByRole("link"))).toBe(false);
		expect(rightClick(screen.getByRole("textbox"))).toBe(false);
		expect(rightClick(screen.getByText("Olena"), { shiftKey: true })).toBe(false);
		expect(rightClick(screen.getByText("Olena"), { pointerType: "touch" })).toBe(false);
		expect(screen.queryByRole("menu")).toBeNull();
	});

	it("leaves the browser's on text a person has selected, and not on a word the click has", () => {
		renderArea();
		const text = screen.getByText("Olena");
		select(text);
		expect(rightClick(text)).toBe(false);

		document.getSelection()?.removeAllRanges();
		// A Mac selects the word under the pointer between the press and the event of the menu.
		fireEvent.pointerDown(text, { button: 2 });
		select(text);
		const event = createEvent.contextMenu(text, { button: 2 });
		fireEvent(text, event);
		expect(event.defaultPrevented).toBe(true);
		expect(document.getSelection()?.toString()).toBe("");
	});

	it("by the key of the menu goes to the first row, and gives the focus back", () => {
		const area = renderArea();
		area.focus();
		rightClick(area, { pointerType: "", button: 0 });
		expect(document.activeElement).toBe(row(/Edit/));
		press("Escape");
		pass(1);
		expect(document.activeElement).toBe(area);
	});

	it("goes away when what it stands at scrolls", () => {
		renderArea();
		rightClick(screen.getByText("Olena"));
		fireEvent.scroll(document);
		expect(screen.queryByRole("menu")).toBeNull();
	});
});

describe("Table — the menu of a row", () => {
	const onRow = vi.fn();
	const onRemove = vi.fn();
	const rows = [
		{ id: "a", name: "Pump" },
		{ id: "b", name: "Kettle" },
	];

	function renderTable() {
		vi.clearAllMocks();
		vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(400);
		vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(400);
		render(
			<In layout="desktop">
				<Table
					rows={rows}
					rowKey="id"
					columns={[{ key: "name", header: "Name", width: 200 }]}
					onRowClick={onRow}
					rowMenu={(item) => ({
						label: item.name,
						items: [{ label: "Remove", onSelect: () => onRemove(item.id) }],
					})}
				/>
			</In>,
		);
		return screen.getAllByRole("row").slice(1);
	}

	it("stands in a column of its own, and is reached by Tab from the current row alone", () => {
		renderTable();
		expect(screen.getByRole("columnheader", { name: "Actions" })).toBeTruthy();
		const buttons = screen.getAllByRole("button", { name: /^Actions: / });
		expect(buttons.map((button) => button.tabIndex)).toEqual([0, -1]);
	});

	it("is called by its row: among forty buttons named alike nobody would find the one", () => {
		renderTable();
		const names = screen
			.getAllByRole("button", { name: /^Actions/ })
			.map((button) => button.getAttribute("aria-label"));
		expect(names).toEqual(["Actions: Pump", "Actions: Kettle"]);
	});

	it("opens at the button for its row, lights it, and closes by a second press", () => {
		const [, kettle] = renderTable();
		const button = screen.getByRole("button", { name: "Actions: Kettle" });
		fireEvent.click(button, { detail: 1 });
		expect(screen.getByRole("menu", { name: "Kettle" })).toBeTruthy();
		expect(kettle?.dataset.active).toBe("true");

		fireEvent.click(button, { detail: 1 });
		expect(screen.queryByRole("menu")).toBeNull();
		expect(kettle?.dataset.active).toBe("false");
		expect(onRow).not.toHaveBeenCalled();
	});

	it("goes from one row to another by one press, though the first menu hears of it after the click", () => {
		renderTable();
		rightClick(screen.getByText("Pump"));
		pass(50);
		const button = screen.getByRole("button", { name: "Actions: Kettle" });
		fireEvent.pointerDown(button);
		fireEvent.click(button, { detail: 1 });
		pass(50);
		expect(screen.getByRole("menu", { name: "Kettle" })).toBeTruthy();
	});

	it("opens by a right click on the row, and the chosen item is about that row", () => {
		renderTable();
		expect(rightClick(screen.getByText("Kettle"))).toBe(true);
		fireEvent.click(row("Remove"));
		expect(onRemove).toHaveBeenCalledExactlyOnceWith("b");
		expect(onRow).not.toHaveBeenCalled();
	});
});
