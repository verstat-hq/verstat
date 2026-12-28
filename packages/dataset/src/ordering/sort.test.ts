import { describe, expect, it } from "vitest";
import type { ProjectionField } from "../projection/fields.js";
import { bookOrderFields, bookRows, ukCollator } from "./fixtures.js";
import { firstDirectionOf, nextSorts, shownPositions, sortPositions } from "./sort.js";
import type { SortKey } from "./types.js";

const base = bookRows();

/** The records by their places, as identifiers; `null` is the whole base in its order. */
function idsAt(positions: Uint32Array | null): string[] {
	return positions === null
		? base.map((row) => row.id)
		: Array.from(positions, (position) => base[position]!.id);
}

function sorted(sorts: SortKey[]): string[] {
	return idsAt(sortPositions(base, bookOrderFields, sorts, ukCollator));
}

/** The flags "passed the filters", for the named books. */
function flags(...wanted: string[]): Uint8Array {
	return Uint8Array.from(base, (row) => (wanted.includes(row.id) ? 1 : 0));
}

function fieldOf(name: keyof typeof bookOrderFields): ProjectionField {
	const field = bookOrderFields[name];
	if (!field) throw new Error(`The description has no field "${name}"`);
	return field;
}

describe("sortPositions", () => {
	it("without keys, `null`: the order they came in, and nothing to rearrange", () => {
		expect(sortPositions(base, bookOrderFields, [], ukCollator)).toBeNull();
	});

	it("gives places, and the base isn't rearranged", () => {
		const rows = bookRows();
		const before = rows.map((row) => row.id);

		const order = sortPositions(
			rows,
			bookOrderFields,
			[{ field: "pages", direction: "desc" }],
			ukCollator,
		);

		expect(order).toBeInstanceOf(Uint32Array);
		expect(rows.map((row) => row.id)).toEqual(before);
	});

	it("a number goes by its size", () => {
		expect(sorted([{ field: "pages", direction: "desc" }])).toEqual([
			"b-1",
			"b-3",
			"b-5",
			"b-2",
			"b-4",
			"b-7",
			"b-6",
		]);
	});

	it("a text goes by the alphabet: Collected Works is first, and Wizard of Earthsea last", () => {
		expect(sorted([{ field: "title", direction: "asc" }])).toEqual([
			"b-7",
			"b-3",
			"b-5",
			"b-6",
			"b-1",
			"b-2",
			"b-4",
		]);
	});

	it("letters with signs of their own stand in their places of the alphabet, and not after the last one", () => {
		const titles = [
			"Ярема",
			"Йосип",
			"Ірина",
			"Їжак",
			"Іван",
			"Ґанок",
			"Галина",
			"Єва",
			"Група 10",
			"Група 9",
		];
		const rows = titles.map((title, index) => ({ id: String(index), title }));

		const order = sortPositions(
			rows,
			bookOrderFields,
			[{ field: "title", direction: "asc" }],
			ukCollator,
		);

		expect(Array.from(order ?? [], (position) => titles[position])).toEqual([
			"Галина",
			"Група 9",
			"Група 10",
			"Ґанок",
			"Єва",
			"Іван",
			"Ірина",
			"Їжак",
			"Йосип",
			"Ярема",
		]);
	});

	it("several keys: the second one decides among those equal by the first", () => {
		// Vilde: 1971, 1958, 1936 · Lem: 1965, 1961 · Le Guin: 1969, 1968.
		expect(
			sorted([
				{ field: "author", direction: "asc" },
				{ field: "publishedAt", direction: "desc" },
			]),
		).toEqual(["b-7", "b-1", "b-6", "b-3", "b-2", "b-5", "b-4"]);
	});

	it("the empty ones are last in either direction, and equal ones keep their order", () => {
		// A link without a label is compared by its key: pub-1 < pub-2.
		expect(sorted([{ field: "publisher", direction: "asc" }])).toEqual([
			"b-2",
			"b-1",
			"b-4",
			"b-6",
			"b-3",
			"b-5",
			"b-7",
		]);
		expect(sorted([{ field: "publisher", direction: "desc" }])).toEqual([
			"b-1",
			"b-4",
			"b-6",
			"b-2",
			"b-3",
			"b-5",
			"b-7",
		]);
	});

	it("a field without sorting is a mistake of the declaration, and not a key that vanished", () => {
		expect(() => sorted([{ field: "tags", direction: "asc" }])).toThrow(
			/field "tags" isn't declared to be sorted by/,
		);
	});
});

describe("shownPositions: what is visible in the order of the sorted base", () => {
	const order = sortPositions(
		base,
		bookOrderFields,
		[{ field: "pages", direction: "desc" }],
		ukCollator,
	);

	it("which records comes from the flags, and the order from the sorted base", () => {
		expect(idsAt(shownPositions(base.length, order, flags("b-2", "b-6", "b-1")))).toEqual([
			"b-1",
			"b-2",
			"b-6",
		]);
	});

	it("without a sorting, those that passed in the order of the base", () => {
		expect(idsAt(shownPositions(base.length, null, flags("b-6", "b-2")))).toEqual(["b-2", "b-6"]);
	});

	it("with nothing narrowed, the places of the sorting by the same reference; without both, `null`", () => {
		expect(shownPositions(base.length, order, null)).toBe(order);
		expect(shownPositions(base.length, null, null)).toBeNull();
	});

	it("everything is filtered out: empty", () => {
		expect(idsAt(shownPositions(base.length, order, flags()))).toEqual([]);
	});

	it("the flags of another set of records are an error: the places are right only for its own base", () => {
		expect(() => shownPositions(base.length, order, new Uint8Array(3))).toThrow(
			/made for another set of records \(3 against 7\)/,
		);
	});
});

describe("firstDirectionOf", () => {
	it("a date and a number start from the greatest, a text and a link from the beginning of the alphabet", () => {
		expect(firstDirectionOf(fieldOf("publishedAt"))).toBe("desc");
		expect(firstDirectionOf(fieldOf("pages"))).toBe("desc");
		expect(firstDirectionOf(fieldOf("title"))).toBe("asc");
		expect(firstDirectionOf(fieldOf("author"))).toBe("asc");
	});
});

describe("nextSorts: a press on the header of a column", () => {
	const date: SortKey = { field: "publishedAt", direction: "desc" };
	const pages: SortKey = { field: "pages", direction: "desc" };

	it("a new column without Shift is the only key, from its first direction", () => {
		expect(nextSorts([date], "pages", "desc", false)).toEqual([pages]);
	});

	it("a new column with Shift is added to the end", () => {
		expect(nextSorts([date], "pages", "desc", true)).toEqual([date, pages]);
	});

	it("the round: the first direction, the opposite one, none", () => {
		const second = nextSorts([pages], "pages", "desc", false);
		expect(second).toEqual([{ field: "pages", direction: "asc" }]);
		expect(nextSorts(second, "pages", "desc", false)).toEqual([]);
	});

	it("without Shift and with several keys the column stays alone", () => {
		expect(nextSorts([date, pages], "pages", "desc", false)).toEqual([pages]);
	});

	it("with Shift a column goes through its own round in its place", () => {
		expect(nextSorts([pages, date], "pages", "desc", true)).toEqual([
			{ field: "pages", direction: "asc" },
			date,
		]);
		expect(nextSorts([{ field: "pages", direction: "asc" }, date], "pages", "desc", true)).toEqual([
			date,
		]);
	});
});
