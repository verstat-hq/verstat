// @vitest-environment happy-dom
import { cleanup, render } from "@testing-library/react";
import { defineFields, type EnumValueLabels, enumField } from "@verstat/dataset";
import { bookListProjection, Genre } from "@verstat/dataset/testing";
import { buildEnumOptions } from "@verstat/ui";
import { afterEach, describe, expect, it } from "vitest";
import { cardFieldsOf } from "./card-fields.js";
import { type CellFormats, cellFormatsOf, tableColumnsOf } from "./table-columns.js";

afterEach(cleanup);

/** A status is told by its color before it is read: a value whose option has a tone is a badge. */
const fields = defineFields(bookListProjection, {
	genre: enumField({ values: Object.values(Genre) }),
});
const labels = { genre: "Genre" };

const options = buildEnumOptions<Genre>([
	{ value: Genre.Fiction, title: "Prose", tone: "info" },
	{ value: Genre.Science, title: "Nonfiction" },
]);

const formatsOf = (patch: Partial<CellFormats> = {}): CellFormats => ({
	...cellFormatsOf("en", "Europe/Kyiv", { yes: "Yes", no: "No", enums: { genre: options } }),
	...patch,
});

/** What a cell of the table draws; `null`, the table writes the text itself. */
function cellOf(genre: Genre | null, formats = formatsOf()) {
	const [column] = tableColumnsOf<object>(fields, labels, formats);
	if (!column?.render) return null;
	return render(<div>{column.render({ genre })}</div>).container.firstElementChild;
}

describe("a value of an enumeration with a tone", () => {
	it("is a badge in a cell, in the color of its option", () => {
		const cell = cellOf(Genre.Fiction);
		expect(cell?.textContent).toBe("Prose");
		expect(cell?.querySelector("[class*=bg-info]")).toBeTruthy();
	});

	it("is a badge in a card too, as high as a line of it: the height of a card is counted by lines", () => {
		const [field] = cardFieldsOf<object>(fields, labels, formatsOf());
		const { container } = render(<div>{field?.render?.({ genre: Genre.Fiction })}</div>);
		expect(container.textContent).toBe("Prose");
		expect(container.querySelector(".h-5")).toBeTruthy();
		expect(field?.lines({ genre: Genre.Fiction })).toBe(1);
	});

	it("stays a text without a tone, and the key of a value that the list has left out", () => {
		expect(cellOf(Genre.Science)?.textContent).toBe("Nonfiction");
		expect(cellOf(Genre.Science)?.querySelector("[class*=bg-]")).toBeNull();
		expect(cellOf(Genre.Poetry)?.textContent).toBe(Genre.Poetry);
		expect(cellOf(null)?.innerHTML).toBe("");
	});

	it("is cut off by an ellipsis without a tone too: a cell and a line of a card are of one line", () => {
		expect(cellOf(Genre.Science)?.querySelector(".truncate")?.textContent).toBe("Nonfiction");
		const [field] = cardFieldsOf<object>(fields, labels, formatsOf());
		const { container } = render(<div>{field?.render?.({ genre: Genre.Science })}</div>);
		expect(container.querySelector(".truncate")?.textContent).toBe("Nonfiction");
	});

	it("has the same words in a badge and in the text of a cell, which is copied and exported", () => {
		const [column] = tableColumnsOf<object>(fields, labels, formatsOf());
		expect(column?.format?.({ genre: Genre.Fiction })).toBe("Prose");
	});

	it("needs no markup when the labels are plain: there are no tones in them", () => {
		const plain = cellFormatsOf("en", "Europe/Kyiv", {
			yes: "Yes",
			no: "No",
			enums: { genre: { [Genre.Fiction]: { label: "Prose" } } },
		});
		expect(cellOf(Genre.Fiction, plain)).toBeNull();
	});

	it("gives way to what the project says of the field, even if it is only a text", () => {
		const text = formatsOf({ cells: { genre: { format: () => "own" } } });
		expect(cellOf(Genre.Fiction, text)).toBeNull();

		const drawn = formatsOf({ cells: { genre: { render: () => <strong>own</strong> } } });
		expect(cellOf(Genre.Fiction, drawn)?.innerHTML).toBe("<strong>own</strong>");
	});

	it("takes the list of the kit as the labels by their type", () => {
		const values: EnumValueLabels<typeof fields> = { genre: options };
		expect(values.genre).toBe(options);
	});
});
