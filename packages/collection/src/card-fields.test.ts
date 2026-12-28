import { bookOrderFields, bookOrderLabels, bookRows } from "@verstat/dataset/testing";
import { describe, expect, it } from "vitest";
import { cardFieldsOf } from "./card-fields.js";
import { cellFormatsOf, tableColumnsOf } from "./table-columns.js";

const formats = cellFormatsOf("uk", "Europe/Kyiv", { yes: "Yes", no: "No" });
const rows = bookRows();
const book = (id: string) => {
	const row = rows.find((item) => item.id === id);
	if (!row) throw new Error(`The example has no book "${id}"`);
	return row;
};

const cardFields = cardFieldsOf<object>(bookOrderFields, bookOrderLabels, formats);
const cardField = (key: string) => {
	const found = cardFields.find((item) => item.key === key);
	if (!found) throw new Error(`The card has no field "${key}"`);
	return found;
};

describe("cardFieldsOf", () => {
	it("has a line for every described field, in the order of the description, with their labels", () => {
		expect(cardFields.map((item) => [item.key, item.label])).toEqual([
			["title", "Title"],
			["pages", "Pages"],
			["publishedAt", "Published"],
			["author", "Author"],
			["publisher", "Publisher"],
			["tags", "Tags"],
			["translated", "Translated"],
		]);
	});

	it("has the same text of a value as a cell of the table", () => {
		const columns = tableColumnsOf<object>(bookOrderFields, bookOrderLabels, formats);

		for (const row of rows) {
			for (const column of columns) {
				if (!column.format) throw new Error(`the column "${column.key}" has no text of a cell`);
				// A cell of a list of links has the labels separated by commas, and the card the same ones
				// by lines.
				expect(cardField(column.key).text(row).join(", ")).toBe(column.format(row));
			}
		}
	});

	it("puts each element of a list of links on a line of its own, as many lines as elements", () => {
		const tags = cardField("tags");
		const solaris = book("b-2");

		expect([...tags.text(solaris)].sort()).toEqual([
			"honored",
			"in translation",
			"science fiction",
		]);
		expect(tags.lines(solaris)).toBe(3);
	});

	it("has no line of text for an empty value, but keeps the room for one", () => {
		// "Collected Works" has neither a publisher, nor tags, nor an answer about the translation.
		const selected = book("b-7");

		for (const key of ["publisher", "tags", "translated"]) {
			expect(cardField(key).text(selected)).toEqual([]);
			expect(cardField(key).lines(selected)).toBe(1);
		}
	});

	it("has one line for a single value, however long the text is", () => {
		const solaris = book("b-2");

		for (const key of ["title", "pages", "publishedAt", "author", "publisher", "translated"]) {
			expect(cardField(key).text(solaris)).toHaveLength(1);
			expect(cardField(key).lines(solaris)).toBe(1);
		}
	});

	it("refuses a described field without a label, and doesn't put the name of the field into the card", () => {
		expect(() => cardFieldsOf<object>(bookOrderFields, { title: "Title" }, formats)).toThrow(
			/no label for the field "pages"/,
		);
	});
});
