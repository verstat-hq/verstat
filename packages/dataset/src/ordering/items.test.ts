import { describe, expect, it } from "vitest";
import { bookOrderFields, bookOrderLabels } from "./fixtures.js";
import { groupFieldItemsOf, sortFieldItemsOf } from "./items.js";

const words = {
	date: { desc: "Newest first", asc: "Oldest first" },
	number: { desc: "Largest first", asc: "Smallest first" },
	text: { asc: "A → Z", desc: "Z → A" },
};

describe("sortFieldItemsOf", () => {
	it("the fields that are sorted by, in the order they are declared, with words by the kind of the value", () => {
		expect(sortFieldItemsOf(bookOrderFields, bookOrderLabels, words)).toEqual([
			{ field: "title", label: "Title", first: "asc", words: words.text },
			{ field: "pages", label: "Pages", first: "desc", words: words.number },
			{ field: "publishedAt", label: "Published", first: "desc", words: words.date },
			{ field: "author", label: "Author", first: "asc", words: words.text },
			{ field: "publisher", label: "Publisher", first: "asc", words: words.text },
		]);
	});

	it("a field with words of its own replaces those of the kind", () => {
		const own = { desc: "Thickest first", asc: "Thinnest first" };
		const items = sortFieldItemsOf(bookOrderFields, bookOrderLabels, words, { pages: own });

		expect(items.find((item) => item.field === "pages")?.words).toBe(own);
	});

	it("a field without a label is refused, and not called by its own name", () => {
		expect(() => sortFieldItemsOf(bookOrderFields, { title: "Title" }, words)).toThrow(
			/field "pages" has no label/,
		);
	});
});

describe("groupFieldItemsOf", () => {
	it("the fields that are grouped by; a list of links has a choice of the mode", () => {
		expect(groupFieldItemsOf(bookOrderFields, bookOrderLabels)).toEqual([
			{ field: "author", label: "Author", multi: false },
			{ field: "publisher", label: "Publisher", multi: false },
			{ field: "tags", label: "Tags", multi: true },
			{ field: "translated", label: "Translated", multi: false },
		]);
	});
});
