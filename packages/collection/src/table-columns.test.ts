import {
	type AnyProjectionFields,
	dateField,
	defineFields,
	GroupMode,
	numberField,
	referenceField,
	referenceListField,
	textField,
} from "@verstat/dataset";
import {
	bookListProjection,
	bookOrderFields,
	bookOrderLabels,
	bookRows,
} from "@verstat/dataset/testing";
import type { TableColumn } from "@verstat/ui";
import { describe, expect, it } from "vitest";
import {
	cellFormatsOf,
	columnsWhileGrouped,
	shownLinesOf,
	tableColumnsOf,
} from "./table-columns.js";

const formats = cellFormatsOf("uk", "Europe/Kyiv", { yes: "Yes", no: "No" });
const rows = bookRows();
const book = (id: string) => {
	const row = rows.find((item) => item.id === id);
	if (!row) throw new Error(`The example has no book "${id}"`);
	return row;
};

/** The text of a cell of a column, by the same `format` that the table puts it by. */
function textOf(column: TableColumn<object> | undefined, row: object): string {
	if (!column?.format) throw new Error("the column has no text of a cell");
	return column.format(row);
}

const columns = tableColumnsOf<object>(bookOrderFields, bookOrderLabels, formats);
const column = (key: string) => columns.find((item) => item.key === key);

describe("tableColumnsOf", () => {
	it("has a column for every described field, in the order of the description, with their labels as headers", () => {
		expect(columns.map((item) => [item.key, item.header])).toEqual([
			["title", "Title"],
			["pages", "Pages"],
			["publishedAt", "Published"],
			["author", "Author"],
			["publisher", "Publisher"],
			["tags", "Tags"],
			["translated", "Translated"],
		]);
	});

	it("lets the header be pressed for a field that sorts", () => {
		expect(columns.filter((item) => item.sortable).map((item) => item.key)).toEqual([
			"title",
			"pages",
			"publishedAt",
			"author",
			"publisher",
		]);
	});

	it("takes the place from the layout of the field; without a width it is 150 px, and a number without an alignment stands at the right edge", () => {
		const fields = defineFields(bookListProjection, {
			title: textField({ width: 220, grow: 1.3, minWidth: 140, pinned: "start" }),
			pages: numberField(),
			isbn: textField({ align: "center" }),
		});
		const laid = tableColumnsOf<object>(
			fields,
			{ title: "Title", pages: "Pages", isbn: "ISBN" },
			formats,
		);

		expect(laid[0]).toMatchObject({ width: 220, grow: 1.3, minWidth: 140, pinned: "start" });
		expect(laid[0]!.align).toBeUndefined();
		expect(laid[1]).toMatchObject({ width: 150, align: "end" });
		expect(laid[1]!.grow).toBeUndefined();
		expect(laid[2]).toMatchObject({ width: 150, align: "center" });
	});

	it("writes the text of a cell by the type of the field", () => {
		const solaris = book("b-2");

		expect(textOf(column("title"), solaris)).toBe("Solaris");
		expect(textOf(column("pages"), book("b-1"))).toBe(new Intl.NumberFormat("uk").format(720));
		// A calendar date is a day, without a zone.
		expect(textOf(column("publishedAt"), solaris)).toBe("01.01.1961");
		// A link is its label, and without a field of the label its key.
		expect(textOf(column("author"), solaris)).toBe("Stanislaw Lem");
		expect(textOf(column("publisher"), solaris)).toBe("pub-1");
		// A list of links is its labels separated by commas, in the order of the record.
		expect(textOf(column("tags"), solaris).split(", ").sort()).toEqual([
			"honored",
			"in translation",
			"science fiction",
		]);
		expect(textOf(column("translated"), solaris)).toBe("Yes");
		expect(textOf(column("translated"), book("b-1"))).toBe("No");
	});

	it("puts each element of a list of links on a line of its own: as many lines as elements", () => {
		const tags = column("tags");
		if (!tags?.render || !tags.lines)
			throw new Error("markup of its own and a number of lines were expected for the tags");
		const solaris = book("b-2");

		// There is no limit: "Solaris" has three tags, so three lines; without tags there is one, an
		// empty one.
		expect(tags.lines(solaris)).toBe(3);
		expect(tags.lines(book("b-7"))).toBe(1);

		const cell = tags.render(solaris) as React.ReactElement<{ lines: readonly string[] }>;
		expect([...cell.props.lines].sort()).toEqual(["honored", "in translation", "science fiction"]);
		// A single link has no markup of its own, a text on one line.
		expect(column("author")?.render).toBeUndefined();
	});

	it("leaves the cell of an empty value empty, without a dash", () => {
		// "Collected Works" has neither a publisher, nor tags, nor an answer about the translation.
		const selected = book("b-7");

		expect(textOf(column("publisher"), selected)).toBe("");
		expect(textOf(column("tags"), selected)).toBe("");
		expect(textOf(column("translated"), selected)).toBe("");
	});

	it("writes a moment as a day and a time in the zone of the provider", () => {
		const fields = { at: dateField() } as AnyProjectionFields;
		const [at] = tableColumnsOf<object>(fields, { at: "When" }, formats);

		// 07:00 UTC is 10:00 in Kyiv in summer.
		expect(textOf(at, { at: "2026-09-16T07:00:00.000Z" })).toBe("16.09.2026, 10:00");
		expect(textOf(at, { at: "not a date" })).toBe("");
	});

	it("writes the time by twenty-four hours in every language, as the fields of a form do", () => {
		const fields = { at: dateField() } as AnyProjectionFields;
		const english = cellFormatsOf("en", "Europe/Kyiv", { yes: "Yes", no: "No" });
		const [at] = tableColumnsOf<object>(fields, { at: "When" }, english);

		expect(textOf(at, { at: "2026-09-16T12:30:00.000Z" })).toMatch(/15:30$/);
		expect(textOf(at, { at: "2026-09-15T21:05:00.000Z" })).toMatch(/00:05$/);
	});

	it("refuses a described field without a label, and doesn't put the name of the field into the header", () => {
		expect(() => tableColumnsOf<object>(bookOrderFields, { title: "Title" }, formats)).toThrow(
			/no label for the column "pages"/,
		);
	});
});

describe("columnsWhileGrouped", () => {
	const fields = defineFields(bookListProjection, {
		title: textField(),
		author: referenceField({ key: "id", label: "label", group: true, hideWhenGrouped: "always" }),
		publisher: referenceField({ key: "id", group: true }),
		tags: referenceListField({
			key: "id",
			label: "label",
			group: true,
			hideWhenGrouped: "combined",
		}),
	});
	const all = tableColumnsOf<object>(
		fields,
		{ title: "Title", author: "Author", publisher: "Publisher", tags: "Tags" },
		formats,
	);
	const keysOf = (columns: readonly TableColumn<object>[]) => columns.map((column) => column.key);

	it("gives the same columns by the same reference without a grouping", () => {
		expect(columnsWhileGrouped(all, fields, [])).toBe(all);
	});

	it('hides the column of a field with "always" in any mode: a record has one value', () => {
		for (const mode of [GroupMode.Each, GroupMode.Combined]) {
			expect(keysOf(columnsWhileGrouped(all, fields, [{ field: "author", mode }]))).toEqual([
				"title",
				"publisher",
				"tags",
			]);
		}
	});

	it('hides the column with "combined" only in the mode of a combination', () => {
		const each = columnsWhileGrouped(all, fields, [{ field: "tags", mode: GroupMode.Each }]);
		expect(each).toBe(all);

		const combined = columnsWhileGrouped(all, fields, [
			{ field: "tags", mode: GroupMode.Combined },
		]);
		expect(keysOf(combined)).toEqual(["title", "author", "publisher"]);
	});

	it('keeps the column with "never"; each level hides its own', () => {
		expect(columnsWhileGrouped(all, fields, [{ field: "publisher", mode: GroupMode.Each }])).toBe(
			all,
		);
		expect(
			keysOf(
				columnsWhileGrouped(all, fields, [
					{ field: "author", mode: GroupMode.Each },
					{ field: "tags", mode: GroupMode.Combined },
				]),
			),
		).toEqual(["title", "publisher"]);
	});
});

describe("the most lines of a list of links", () => {
	const more = (count: number): string => `+${count} more`;

	it("shows all the elements as they are when there are no more than the most", () => {
		expect(shownLinesOf(["a", "b", "c", "d"], 4, more)).toEqual(["a", "b", "c", "d"]);
	});

	it('shows one less than the most, and "+N" as the last line, when there are more', () => {
		const labels = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"];
		expect(shownLinesOf(labels, 4, more)).toEqual(["a", "b", "c", "+7 more"]);
	});

	it("shows all the elements without the most, each on a line of its own", () => {
		const labels = ["a", "b", "c", "d", "e", "f"];
		expect(shownLinesOf(labels, null, more)).toEqual(labels);
	});

	it("makes the row of a column with the most as high as the lines that are shown", () => {
		const fields = defineFields(bookListProjection, {
			tags: referenceListField({ key: "id", label: "label", maxLines: 2 }),
		});
		const [column] = tableColumnsOf<Record<string, unknown>>(
			fields,
			{ tags: "Tags" },
			{
				...cellFormatsOf("uk", "Europe/Kyiv", { yes: "Yes", no: "No", more }),
			},
		);
		const item = {
			tags: [
				{ id: "1", label: "a" },
				{ id: "2", label: "b" },
				{ id: "3", label: "c" },
			],
		};
		expect(column!.lines?.(item)).toBe(2);
	});
});
