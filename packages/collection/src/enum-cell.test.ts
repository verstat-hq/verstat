import { defineFields, enumField } from "@verstat/dataset";
import { bookListProjection, Genre } from "@verstat/dataset/testing";
import { describe, expect, it } from "vitest";
import { cellFormatsOf, cellTextOf } from "./table-columns.js";

/** How an enumeration is declared and sorted is checked by `@verstat/dataset`; here it is shown. */
const fields = defineFields(bookListProjection, {
	genre: enumField({ values: [Genre.Fiction, Genre.Poetry] }),
});

describe("an enumeration in a cell", () => {
	it("shows the label of a value, and an empty one as empty", () => {
		const formats = cellFormatsOf("uk", "Europe/Kyiv", {
			yes: "Yes",
			no: "No",
			enums: { genre: { [Genre.Poetry]: { label: "Poetry" } } },
		});
		const field = fields.genre;
		if (!field) throw new Error("the field of the genre was expected");

		const text = cellTextOf("genre", field, formats);
		expect(text({ genre: Genre.Poetry })).toBe("Poetry");
		expect(text({ genre: null })).toBe("");
	});
});
