// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { bookOrderFields, bookOrderLabels, bookRows } from "@verstat/dataset/testing";
import { EnvironmentProvider } from "@verstat/ui";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cardFieldsOf } from "./card-fields.js";
import { ItemCard, ItemCardFrame, itemCardFrameHeight, itemCardHeight } from "./ItemCard.js";
import { cellFormatsOf } from "./table-columns.js";
import { setupTestI18n } from "./test/i18n.js";

setupTestI18n();
afterEach(cleanup);

const formats = cellFormatsOf("uk", "Europe/Kyiv", { yes: "Yes", no: "No" });
const fields = cardFieldsOf<{ id: string }>(bookOrderFields, bookOrderLabels, formats);
const rows = bookRows();
const book = (id: string) => {
	const row = rows.find((item) => item.id === id);
	if (!row) throw new Error(`The example has no book "${id}"`);
	return row;
};

/** The value of a field in a card, by its label: `dd` goes right after `dt`. */
function valueCellOf(label: string): HTMLElement {
	const term = screen.getByText(label, { selector: "dt" });
	const value = term.nextElementSibling;
	if (!(value instanceof HTMLElement) || value.tagName !== "DD") {
		throw new Error(`the label "${label}" has no value`);
	}
	return value;
}

/** The lines of a value, each a block of its own. */
function linesOf(label: string): string[] {
	return Array.from(valueCellOf(label).children, (line) => line.textContent ?? "");
}

describe("ItemCard", () => {
	it("shows the fields as pairs of a label and a value, in the order of the description", () => {
		render(<ItemCard item={book("b-2")} fields={fields} onOpen={() => {}} />);

		expect(Array.from(document.querySelectorAll("dt"), (term) => term.textContent)).toEqual([
			"Title",
			"Pages",
			"Published",
			"Author",
			"Publisher",
			"Tags",
			"Translated",
		]);
		expect(linesOf("Title")).toEqual(["Solaris"]);
		expect(linesOf("Published")).toEqual(["01.01.1961"]);
		expect(linesOf("Author")).toEqual(["Stanislaw Lem"]);
		expect(linesOf("Translated")).toEqual(["Yes"]);
	});

	it("puts each element of a list of links on a line of its own", () => {
		render(<ItemCard item={book("b-2")} fields={fields} onOpen={() => {}} />);

		expect(linesOf("Tags").sort()).toEqual(["honored", "in translation", "science fiction"]);
	});

	it("shows a dash for an empty value, and keeps the line of the field", () => {
		render(<ItemCard item={book("b-7")} fields={fields} onOpen={() => {}} />);

		expect(linesOf("Publisher")).toEqual(["—"]);
		expect(linesOf("Tags")).toEqual(["—"]);
		expect(linesOf("Translated")).toEqual(["—"]);
	});

	it("doesn't wrap a line, so the height doesn't depend on the width of the screen", () => {
		render(<ItemCard item={book("b-2")} fields={fields} onOpen={() => {}} />);

		for (const line of document.querySelectorAll("dd > span")) {
			expect(line.className).toContain("truncate");
		}
		for (const term of document.querySelectorAll("dt")) {
			expect(term.className).toContain("truncate");
		}
	});

	it("puts a field's own way to show it in the place of the text, and still a dash for an empty value", () => {
		const own = cellFormatsOf("uk", "Europe/Kyiv", {
			yes: "Yes",
			no: "No",
			cells: { publisher: { render: () => <strong>badge</strong> } },
		});
		const ownFields = cardFieldsOf<{ id: string }>(bookOrderFields, bookOrderLabels, own);

		render(<ItemCard item={book("b-2")} fields={ownFields} onOpen={() => {}} />);
		expect(valueCellOf("Publisher").querySelector("strong")?.textContent).toBe("badge");
		cleanup();

		render(<ItemCard item={book("b-3")} fields={ownFields} onOpen={() => {}} />);
		expect(linesOf("Publisher")).toEqual(["—"]);
	});

	it("opens the menu of the record by its own button, and not the preview", () => {
		const onOpen = vi.fn();
		const onSelect = vi.fn();
		render(
			<ItemCard
				item={book("b-2")}
				fields={fields}
				onOpen={onOpen}
				menu={{ label: "Solaris", items: [{ label: "Duplicate", onSelect }] }}
			/>,
			{ wrapper: EnvironmentProvider },
		);

		fireEvent.click(document.querySelector("[aria-haspopup=menu]") as HTMLElement);
		fireEvent.click(screen.getByRole("menuitem", { name: "Duplicate" }));

		expect(onSelect).toHaveBeenCalledOnce();
		expect(onOpen).not.toHaveBeenCalled();
	});

	it("is called by the name of the record, and so is its menu; without a name, by all its text", () => {
		render(
			<ItemCard
				item={book("b-2")}
				fields={fields}
				onOpen={() => {}}
				name="Solaris"
				menu={{ label: "Solaris", items: [{ label: "Duplicate", onSelect: () => {} }] }}
			/>,
			{ wrapper: EnvironmentProvider },
		);
		expect(screen.getByRole("button", { name: "Solaris" })).toBeTruthy();
		expect(screen.getByRole("button", { name: "Actions: Solaris" })).toBeTruthy();
		cleanup();

		render(<ItemCard item={book("b-2")} fields={fields} onOpen={() => {}} />);
		expect(screen.getByRole("button").getAttribute("aria-label")).toBeNull();
	});

	it("isn't called by anything when it can't be pressed: it is no control", () => {
		render(<ItemCard item={book("b-2")} fields={fields} name="Solaris" />);
		expect(document.querySelector("[aria-label]")).toBeNull();
	});

	it("opens the preview of the record by a press", () => {
		const onOpen = vi.fn();
		render(<ItemCard item={book("b-2")} fields={fields} onOpen={onOpen} />);

		fireEvent.click(screen.getByRole("button"));
		expect(onOpen).toHaveBeenCalledWith("b-2");
	});
});

describe("itemCardHeight", () => {
	it("takes 20 px for a line, 4 px between the fields, and 26 px for the padding and the edge", () => {
		// "Solaris": six fields of one line and three tags make nine lines and seven fields.
		expect(itemCardHeight(fields, book("b-2"))).toBe(9 * 20 + 6 * 4 + 26);
		// "Collected Works" has no tags: a line for each field, and the dashes take a line too.
		expect(itemCardHeight(fields, book("b-7"))).toBe(7 * 20 + 6 * 4 + 26);
	});

	it("is only the edge and the padding without fields", () => {
		expect(itemCardHeight([], book("b-2"))).toBe(26);
	});

	it("takes the height from the same numbers as the layout of the card, and not from classes", () => {
		render(<ItemCard item={book("b-2")} fields={fields} onOpen={() => {}} />);
		const px = (value: string): number => {
			if (!value.endsWith("px")) throw new Error(`pixels were expected, and not "${value}"`);
			return Number.parseFloat(value);
		};

		// The card is the block around the contents, and its button lies over it as an element of its
		// own.
		const card = screen.getByRole("button").parentElement;
		const list = card?.querySelector("dl");
		if (!card || !list) throw new Error("the card has no list of fields");
		const line = px(list.querySelector("dt")?.style.lineHeight ?? "");
		for (const cell of list.querySelectorAll("dt, dd")) {
			expect((cell as HTMLElement).style.lineHeight).toBe(`${line}px`);
		}

		// "Solaris": nine lines, seven fields.
		expect(itemCardHeight(fields, book("b-2"))).toBe(
			9 * line +
				6 * px(list.style.rowGap) +
				2 * (px(card.style.padding) + px(card.parentElement?.style.padding ?? "")),
		);
	});
});

describe("ItemCardFrame, the frame of a collection's own card", () => {
	it("draws the contents of the collection, and opens the preview by a press", () => {
		const onOpen = vi.fn();
		render(
			<ItemCardFrame id="b-2" onOpen={onOpen}>
				<span>Solaris</span>
			</ItemCardFrame>,
		);

		fireEvent.click(screen.getByRole("button", { name: "Solaris" }));
		expect(onOpen).toHaveBeenCalledWith("b-2");
	});

	it("is as high as the contents with the same padding and room for the edge as the common card", () => {
		expect(itemCardFrameHeight(38)).toBe(38 + 26);
		expect(itemCardFrameHeight(0)).toBe(itemCardHeight([], book("b-2")));
	});
});
