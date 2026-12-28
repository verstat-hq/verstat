import { describe, expect, it } from "vitest";
import { bookListProjection, buildBookList } from "../local-filters/fixtures.js";
import { type AnyProjectionFields, defineFields, textField } from "../projection/fields.js";
import { books } from "../projection/fixtures.js";
import { type Facet, FacetKind, type Facets, type OptionsFacet } from "../projection/types.js";
import {
	type BookRow,
	bookOrderBuild,
	bookOrderFields,
	groupTexts,
	ukCollator,
} from "./fixtures.js";
import { groupRows, variantNamesBy, variantNamesOf } from "./group.js";
import { shownPositions, sortPositions } from "./sort.js";
import { type GroupLevel, GroupMode, type GroupRange, type SortKey } from "./types.js";

const ids = (rows: readonly { id: string }[]): string[] => rows.map((row) => row.id);

interface Library {
	items: BookRow[];
	groupIndex: Facets;
}

const library = bookOrderBuild();

/** The same library built apart: other books, or another description of the fields. */
function libraryOf(
	source: readonly unknown[],
	fields: AnyProjectionFields = bookOrderFields,
): Library {
	const { items, groupIndex } = buildBookList(fields, source);
	return { items: items as BookRow[], groupIndex };
}

interface LayoutOptions {
	sorts?: SortKey[];
	/** The flags "passed the filters" by the places of the base. */
	passed?: Uint8Array | null;
	fields?: AnyProjectionFields;
}

/**
 * The whole chain as in the hook: the places by the sorting, what is visible by the flags, the
 * layout by the index.
 */
function layout(built: Library, levels: GroupLevel[], options: LayoutOptions = {}) {
	const { sorts = [], passed = null, fields = bookOrderFields } = options;
	const order = sortPositions(built.items, fields, sorts, ukCollator);

	return groupRows(built.items, shownPositions(built.items.length, order, passed), {
		fields,
		groupIndex: built.groupIndex,
		levels,
		sorts,
		names: variantNamesBy(fields, built.groupIndex, groupTexts, ukCollator),
		collator: ukCollator,
	});
}

function grouped(levels: GroupLevel[], sorts: SortKey[] = [], passed: Uint8Array | null = null) {
	return layout(library, levels, { sorts, passed });
}

/** The flags "passed the filters", for the named books. */
function flags(...wanted: string[]): Uint8Array {
	return Uint8Array.from(library.items, (row) => (wanted.includes(row.id) ? 1 : 0));
}

/** A group in short: the level, the label, how many records, and which lines it covers. */
function brief(group: GroupRange, rows: readonly { id: string }[]) {
	return {
		depth: group.depth,
		label: group.header.label,
		records: group.header.count,
		rows: ids(rows.slice(group.start, group.start + group.count)),
	};
}

const each = (field: string): GroupLevel => ({ field, mode: GroupMode.Each });

/** An empty membership, for options put together by hand. */
const noMembers = (slotCount: number) => ({
	offsets: new Uint32Array(1),
	slots: new Uint32Array(0),
	slotCount,
});

describe("groupRows", () => {
	it("without levels, a sorting and a narrowing: the base itself, and not a single group", () => {
		const result = layout(library, []);

		expect(result.rows).toBe(library.items);
		expect(result.groups).toEqual([]);
	});

	it("without levels: what is visible, in the order it is shown", () => {
		const { rows, groups } = grouped(
			[],
			[{ field: "pages", direction: "desc" }],
			flags("b-2", "b-6", "b-1"),
		);

		expect(ids(rows)).toEqual(["b-1", "b-2", "b-6"]);
		expect(groups).toEqual([]);
	});

	it("a link: a group for a value, and inside it the order the records came in", () => {
		const { rows, groups } = grouped([each("author")]);

		expect(groups.map((group) => brief(group, rows))).toEqual([
			{ depth: 0, label: "Iryna Vilde", records: 3, rows: ["b-1", "b-6", "b-7"] },
			{ depth: 0, label: "Stanislaw Lem", records: 2, rows: ["b-2", "b-3"] },
			{ depth: 0, label: "Ursula Le Guin", records: 2, rows: ["b-4", "b-5"] },
		]);
	});

	it("the layout reads the index, and not the records: records without fields give the same groups", () => {
		const stripped = library.items.map((row) => ({ id: row.id }));
		const bare = layout({ items: stripped, groupIndex: library.groupIndex }, [each("author")]);
		const full = grouped([each("author")]);

		expect(bare.groups.map((group) => brief(group, bare.rows))).toEqual(
			full.groups.map((group) => brief(group, full.rows)),
		);
	});

	it("narrowed: the groups are only of what passed, and the number in the header is the records of the group", () => {
		const { rows, groups } = grouped([each("author")], [], flags("b-1", "b-2", "b-4", "b-5"));

		expect(groups.map((group) => brief(group, rows))).toEqual([
			{ depth: 0, label: "Iryna Vilde", records: 1, rows: ["b-1"] },
			{ depth: 0, label: "Stanislaw Lem", records: 1, rows: ["b-2"] },
			{ depth: 0, label: "Ursula Le Guin", records: 2, rows: ["b-4", "b-5"] },
		]);
	});

	it("the groups stand in the direction of the field in the sorting, and inside a group by the sorting", () => {
		const { rows, groups } = grouped(
			[each("author")],
			[
				{ field: "author", direction: "desc" },
				{ field: "pages", direction: "asc" },
			],
		);

		expect(groups.map((group) => group.header.label)).toEqual([
			"Ursula Le Guin",
			"Stanislaw Lem",
			"Iryna Vilde",
		]);
		expect(ids(rows)).toEqual(["b-4", "b-5", "b-2", "b-3", "b-6", "b-7", "b-1"]);
	});

	it("a link without a label is called by its key; the records with no value are the last group", () => {
		const { rows, groups } = grouped([each("publisher")]);

		expect(groups.map((group) => brief(group, rows))).toEqual([
			{ depth: 0, label: "pub-1", records: 1, rows: ["b-2"] },
			{ depth: 0, label: "pub-2", records: 3, rows: ["b-1", "b-4", "b-6"] },
			{ depth: 0, label: null, records: 3, rows: ["b-3", "b-5", "b-7"] },
		]);
	});

	it("the group with no value stays last in the opposite order too", () => {
		const { groups } = grouped([each("publisher")], [{ field: "publisher", direction: "desc" }]);

		expect(groups.map((group) => group.header.label)).toEqual(["pub-2", "pub-1", null]);
	});

	it("a list of links, each in its own group: a record is in the group of each value, by the same reference", () => {
		const { rows, groups } = grouped([each("tags")]);

		expect(groups.map((group) => brief(group, rows))).toEqual([
			{ depth: 0, label: "classic", records: 2, rows: ["b-1", "b-6"] },
			{ depth: 0, label: "honored", records: 2, rows: ["b-2", "b-5"] },
			{ depth: 0, label: "in translation", records: 4, rows: ["b-2", "b-3", "b-4", "b-5"] },
			{ depth: 0, label: "juvenile", records: 2, rows: ["b-4", "b-6"] },
			{ depth: 0, label: "science fiction", records: 4, rows: ["b-2", "b-3", "b-4", "b-5"] },
			{ depth: 0, label: null, records: 1, rows: ["b-7"] },
		]);
		expect(rows).toHaveLength(15);

		const solaris = rows.filter((row) => row.id === "b-2");
		expect(solaris).toHaveLength(3);
		expect(new Set(solaris).size).toBe(1);
	});

	it("a list of links as a combination: one group for a set, and A, B and B, A are the same", () => {
		const { rows, groups } = grouped([{ field: "tags", mode: GroupMode.Combined }]);

		expect(groups.map((group) => brief(group, rows))).toEqual([
			{ depth: 0, label: "classic", records: 1, rows: ["b-1"] },
			{ depth: 0, label: "classic, juvenile", records: 1, rows: ["b-6"] },
			{
				depth: 0,
				label: "honored, in translation, science fiction",
				records: 2,
				rows: ["b-2", "b-5"],
			},
			{ depth: 0, label: "in translation, juvenile, science fiction", records: 1, rows: ["b-4"] },
			{ depth: 0, label: "in translation, science fiction", records: 1, rows: ["b-3"] },
			{ depth: 0, label: null, records: 1, rows: ["b-7"] },
		]);
		expect(rows).toHaveLength(7);
	});

	it("an element twice in a list: one group, and the record is in it once", () => {
		const doubled = libraryOf(
			books.map((book) => (book.id === "b-1" ? { ...book, tagIds: ["t-1", "t-1"] } : book)),
		);

		const eachTag = layout(doubled, [each("tags")]);
		expect(brief(eachTag.groups[0]!, eachTag.rows)).toEqual({
			depth: 0,
			label: "classic",
			records: 2,
			rows: ["b-1", "b-6"],
		});

		const combined = layout(doubled, [{ field: "tags", mode: GroupMode.Combined }]);
		expect(brief(combined.groups[0]!, combined.rows)).toEqual({
			depth: 0,
			label: "classic",
			records: 1,
			rows: ["b-1"],
		});
	});

	it("yes or no is two groups by their labels, and no answer is the last one", () => {
		const { rows, groups } = grouped([each("translated")]);

		expect(groups.map((group) => brief(group, rows))).toEqual([
			{ depth: 0, label: "No", records: 2, rows: ["b-1", "b-6"] },
			{ depth: 0, label: "Yes", records: 4, rows: ["b-2", "b-3", "b-4", "b-5"] },
			{ depth: 0, label: null, records: 1, rows: ["b-7"] },
		]);
	});

	it("a text: a group for a value; an empty one and one of spaces are in the group with no value", () => {
		const titleFields = defineFields(bookListProjection, { title: textField({ group: true }) });
		const shelf: Record<string, string> = {
			"b-1": "Classic",
			"b-2": "",
			"b-3": "   ",
			"b-4": "Fantasy",
			"b-5": "Classic",
			"b-6": "Fantasy",
			"b-7": "Classic",
		};
		const retitled = libraryOf(
			books.map((book) => ({ ...book, title: shelf[book.id] })),
			titleFields,
		);

		const { rows, groups } = layout(retitled, [each("title")], { fields: titleFields });

		expect(groups.map((group) => brief(group, rows))).toEqual([
			{ depth: 0, label: "Classic", records: 3, rows: ["b-1", "b-5", "b-7"] },
			{ depth: 0, label: "Fantasy", records: 2, rows: ["b-4", "b-6"] },
			{ depth: 0, label: null, records: 2, rows: ["b-2", "b-3"] },
		]);
	});

	it("two levels: the repeats multiply, and a group covers lines but counts records", () => {
		const { rows, groups } = grouped([each("author"), each("tags")]);

		expect(groups.map((group) => brief(group, rows))).toEqual([
			{ depth: 0, label: "Iryna Vilde", records: 3, rows: ["b-1", "b-6", "b-6", "b-7"] },
			{ depth: 1, label: "classic", records: 2, rows: ["b-1", "b-6"] },
			{ depth: 1, label: "juvenile", records: 1, rows: ["b-6"] },
			{ depth: 1, label: null, records: 1, rows: ["b-7"] },
			{ depth: 0, label: "Stanislaw Lem", records: 2, rows: ["b-2", "b-2", "b-3", "b-2", "b-3"] },
			{ depth: 1, label: "honored", records: 1, rows: ["b-2"] },
			{ depth: 1, label: "in translation", records: 2, rows: ["b-2", "b-3"] },
			{ depth: 1, label: "science fiction", records: 2, rows: ["b-2", "b-3"] },
			{
				depth: 0,
				label: "Ursula Le Guin",
				records: 2,
				rows: ["b-5", "b-4", "b-5", "b-4", "b-4", "b-5"],
			},
			{ depth: 1, label: "honored", records: 1, rows: ["b-5"] },
			{ depth: 1, label: "in translation", records: 2, rows: ["b-4", "b-5"] },
			{ depth: 1, label: "juvenile", records: 1, rows: ["b-4"] },
			{ depth: 1, label: "science fiction", records: 2, rows: ["b-4", "b-5"] },
		]);
	});

	it("the key of a group is a path from the top level: equal labels of different branches don't meet", () => {
		const { groups } = grouped([each("author"), each("tags")]);
		const keys = groups.map((group) => group.key);

		expect(new Set(keys).size).toBe(keys.length);
		expect(groups.filter((group) => group.header.label === "in translation")).toHaveLength(2);
	});

	it("the key of a group is made of the key of the option, and not of its number: with another order of the data it is the same", () => {
		const reversed = libraryOf([...books].reverse());
		const keyOf = (built: Library) =>
			new Map(
				layout(built, [each("author"), each("tags")]).groups.map((group) => [
					`${group.depth} ${group.header.label}`,
					group.key,
				]),
			);
		const authorKeys = (built: Library) =>
			(built.groupIndex.author as OptionsFacet).options.map((option) => option.key);

		// The numbers of the options differ in the two buildings, or there would be nothing to check.
		expect(authorKeys(reversed)).not.toEqual(authorKeys(library));
		expect(keyOf(reversed)).toEqual(keyOf(library));
	});

	it("the groups of the lowest level cover every line one after another, without gaps", () => {
		const { rows, groups } = grouped([each("tags"), each("author")]);
		const leaves = groups.filter((group, index) => (groups[index + 1]?.depth ?? 0) <= group.depth);

		let next = 0;
		for (const leaf of leaves) {
			expect(leaf.start).toBe(next);
			next = leaf.start + leaf.count;
		}
		expect(next).toBe(rows.length);
	});

	it("a field without grouping is a mistake of the declaration", () => {
		expect(() => grouped([each("pages")])).toThrow(/field "pages" isn't declared to be grouped by/);
	});

	it("a field without an index is an error: it was built by another description of the fields", () => {
		expect(() => layout({ items: library.items, groupIndex: {} }, [each("author")])).toThrow(
			/field "author" has no index of groups/,
		);
	});

	it("the index of another set of records is an error: the places are right only for its own base", () => {
		expect(() =>
			layout({ items: library.items.slice(0, 3), groupIndex: library.groupIndex }, [
				each("author"),
			]),
		).toThrow(/built for another set of records \(7 against 3\)/);
	});
});

describe("variantNamesOf", () => {
	it("the labels are those of the filter, the places go by the alphabet, and equal labels have one place", () => {
		const facet: Facet = {
			kind: FacetKind.Options,
			options: [
				{ key: "a-3", value: { id: "a-3", label: "Ursula Le Guin" }, count: 1 },
				{ key: "a-1", value: { id: "a-1", label: "Iryna Vilde" }, count: 1 },
				{ key: "a-9", value: { id: "a-9", label: "Iryna Vilde" }, count: 1 },
			],
			members: noMembers(3),
		};
		const author = bookOrderFields.author;
		if (!author) throw new Error("the description has no author");

		expect(variantNamesOf(author, facet, groupTexts, ukCollator)).toEqual({
			labels: ["Ursula Le Guin", "Iryna Vilde", "Iryna Vilde"],
			keys: ["a-3", "a-1", "a-9"],
			rank: Uint32Array.from([2, 0, 0]),
		});
	});

	it("yes or no is on the numbers of the engine that never change, with the labels of the interface", () => {
		const facet: Facet = {
			kind: FacetKind.Boolean,
			trueCount: 0,
			falseCount: 0,
			members: noMembers(2),
		};
		const translated = bookOrderFields.translated;
		if (!translated) throw new Error("the description has no translated");

		// "No" comes before "Yes" by the alphabet.
		expect(variantNamesOf(translated, facet, groupTexts, ukCollator)).toEqual({
			labels: ["Yes", "No"],
			keys: ["true", "false"],
			rank: Uint32Array.from([1, 0]),
		});
	});
});
