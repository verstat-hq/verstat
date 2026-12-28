import type { PlainDate } from "@verstat/values";
import { describe, expect, it } from "vitest";
import { byId, byKey, defineProjection } from "./define.js";
import {
	booleanField,
	dateField,
	defineFields,
	enumField,
	numberField,
	referenceField,
	referenceListField,
	type SortableField,
	textField,
} from "./fields.js";
import {
	type Author,
	authorModel,
	bookModel,
	type Copy,
	copyModel,
	Genre,
	type Tag,
	tagModel,
} from "./fixtures.js";
import { FieldType } from "./types.js";

interface AuthorValue {
	id: string;
	name: string;
}

/**
 * A projection with every kind of value: a text, an enumeration, a date, a number, yes or no, a
 * link and a list of links.
 */
const projection = defineProjection(bookModel, {
	authors: byId(authorModel),
	tags: byId(tagModel),
	copies: byKey(copyModel, "bookId"),
})({
	from: ["title", "genre", "publishedAt", "pages"],
	derived: {
		author: {
			compute: (book, { authors }): AuthorValue | null => {
				const author = authors.get(book.authorId as string) as Author | undefined;
				return author ? { id: author.id, name: author.name } : null;
			},
		},
		tags: {
			compute: (book, { tags }): Tag[] =>
				(book.tagIds as string[])
					.map((id) => tags.get(id) as Tag | undefined)
					.filter((tag): tag is Tag => Boolean(tag)),
		},
		isAvailable: {
			compute: (book, { copies }): boolean =>
				((copies.get(book.id as string) as Copy[] | undefined)?.length ?? 0) > 0,
		},
		note: { compute: (): string | null => null },
		lastSeenAt: { compute: (): PlainDate | null => null },
	},
});

describe("the description of the fields", () => {
	it("a factory by the type of the value sets the options it wasn't given to none", () => {
		expect(textField()).toEqual({
			type: FieldType.Text,
			filter: null,
			search: false,
			sort: false,
			group: false,
			hideWhenGrouped: "never",
			layout: {},
		});
		expect(numberField()).toEqual({
			type: FieldType.Number,
			filter: null,
			sort: false,
			group: false,
			hideWhenGrouped: "never",
			layout: {},
			total: null,
			from: null,
		});
		expect(referenceField({ key: "id" })).toEqual({
			type: FieldType.Reference,
			key: "id",
			filter: null,
			search: [],
			label: null,
			sort: false,
			group: false,
			hideWhenGrouped: "never",
			layout: {},
		});
	});

	it("the column of a field that is grouped by hides always, in the mode of a combination, or never", () => {
		expect(
			referenceField({ key: "id", group: true, hideWhenGrouped: "always" }).hideWhenGrouped,
		).toBe("always");
		expect(
			referenceListField({ key: "id", group: true, hideWhenGrouped: "combined" }).hideWhenGrouped,
		).toBe("combined");
		expect(booleanField({ group: true }).hideWhenGrouped).toBe("never");

		// Only the types: the function isn't called.
		const probe = () => {
			// @ts-expect-error — only a list of links has a combination
			referenceField({ key: "id", group: true, hideWhenGrouped: "combined" });
			// @ts-expect-error — a number isn't grouped by, so there is nothing to hide
			numberField({ hideWhenGrouped: "always" });
		};
		expect(probe).toBeTypeOf("function");
	});

	it("a number has a total, and with a list of links a source in elements; by default there are none", () => {
		expect(numberField({ total: "avg", from: { list: "items", path: "sum" } })).toMatchObject({
			total: "avg",
			from: { list: "items", path: "sum" },
		});
		expect(referenceListField({ key: "id" }).from).toBeNull();
		expect(
			referenceListField({ key: "id", group: true, from: { list: "items", path: "worker.id" } })
				.from,
		).toEqual({ list: "items", path: "worker.id" });

		// Only the types: the function isn't called.
		const probe = () => {
			// @ts-expect-error — only a number has a total
			textField({ total: "sum" });
		};
		expect(probe).toBeTypeOf("function");
	});

	it("a source in elements is a field of the same item: a slip in it is refused by the declaration", () => {
		expect(() =>
			defineFields(projection, {
				pages: numberField({ total: "sum", from: { list: "itemz", path: "sum" } }),
			}),
		).toThrow(/elements of "itemz"/);
	});

	it("a layout may be given to a field of any type, and holds only what was named: other options don't get into it", () => {
		expect(
			textField({ search: true, width: 220, grow: 1.3, minWidth: 140, pinned: "start" }).layout,
		).toEqual({ width: 220, grow: 1.3, minWidth: 140, pinned: "start" });
		expect(numberField({ sort: true, width: 130, align: "end" }).layout).toEqual({
			width: 130,
			align: "end",
		});
		expect(referenceListField({ key: "id", group: true, width: 160 }).layout).toEqual({
			width: 160,
		});
		expect(enumField({ values: ["a"], width: 120 }).layout).toEqual({ width: 120 });
		expect(booleanField().layout).toEqual({});
	});

	it("the sorting and the grouping are options of the field they belong to", () => {
		expect(textField({ sort: true, group: true })).toMatchObject({ sort: true, group: true });
		expect(numberField({ sort: true }).sort).toBe(true);
		expect(dateField({ sort: true }).sort).toBe(true);
		expect(booleanField({ group: true })).toMatchObject({ sort: false, group: true });
		expect(referenceField({ key: "id", sort: true, group: true })).toMatchObject({
			sort: true,
			group: true,
		});
		expect(referenceListField({ key: "id", group: true })).toMatchObject({
			sort: false,
			group: true,
		});
		expect(enumField({ values: ["a"] })).toMatchObject({ sort: false, group: false });
		expect(enumField({ values: ["a"], sort: true, group: true })).toMatchObject({
			sort: true,
			group: true,
		});
	});

	it("an enumeration: the values in their order, the order of the options as a parameter, and the filter any of", () => {
		const declared = enumField({ values: [Genre.Poetry, Genre.Fiction], filter: true });
		expect(declared).toMatchObject({
			type: FieldType.Enum,
			values: [Genre.Poetry, Genre.Fiction],
			order: "declared",
			filter: { type: "anyOf", control: null },
		});
		expect(enumField({ values: [Genre.Poetry], order: "label" }).order).toBe("label");
	});

	it("a link names the field of the label of an option; not named, there is no label", () => {
		expect(referenceField({ key: "id", label: "name" }).label).toBe("name");
		expect(referenceListField({ key: "id", label: "title" }).label).toBe("title");
		expect(referenceListField({ key: "id" }).label).toBeNull();
	});

	it("the description comes back as it is: the engine reads it by its keys", () => {
		const fields = defineFields(projection, {
			title: textField({ search: true }),
			author: referenceField({ key: "id", filter: true, search: ["name"] }),
		});

		expect(Object.keys(fields)).toEqual(["title", "author"]);
		expect(fields.author).toMatchObject({ key: "id", search: ["name"] });
	});

	it("a field that the item doesn't have is a mistake of the declaration, and not a filter that vanished", () => {
		// The compiler doesn't let it through; this is for a description cast past the types.
		expect(() => defineFields(projection, { missing: textField() } as never)).toThrow(
			/projection "books" has no field "missing"/,
		);
	});

	describe("the compiler checks", () => {
		it("a factory against the type of the value, the keys against the fields of the item, the names of a link against its value", () => {
			// The function isn't called: the check is that this file compiles.
			const probe = () => {
				defineFields(projection, {
					title: textField({ search: true }),
					genre: enumField({ values: Object.values(Genre) }),
					publishedAt: dateField(),
					pages: numberField(),
					isAvailable: booleanField({ filter: true }),
					author: referenceField({ key: "id", filter: true, search: ["name"] }),
					tags: referenceListField({ key: "id", filter: true, search: ["title"] }),
					lastSeenAt: dateField(),
					note: textField({ search: true }),
				});

				// An enumeration can be described as a text too, to search by it.
				defineFields(projection, { genre: textField({ search: true }) });

				// @ts-expect-error — a text has no type of filter, so there is no option `filter`
				textField({ filter: true });
				// @ts-expect-error — a text over an enumeration has no type of filter
				enumField({ filter: true });
				// @ts-expect-error — a date has no type of filter
				dateField({ filter: true });

				// @ts-expect-error — a number for a text
				defineFields(projection, { title: numberField() });
				// @ts-expect-error — an enumeration for any text: it has no literals as options
				defineFields(projection, { note: enumField() });
				// @ts-expect-error — a date for a text without the brand of a date
				defineFields(projection, { genre: dateField() });
				// @ts-expect-error — a link for a number
				defineFields(projection, { pages: referenceField({ key: "id" }) });
				// @ts-expect-error — a list of links for a single link
				defineFields(projection, { author: referenceListField({ key: "id" }) });

				// @ts-expect-error — the value of an author has no field "nmae": the second part is checked
				// too
				defineFields(projection, { author: referenceField({ key: "nmae" }) });
				defineFields(projection, {
					// @ts-expect-error — only the fields of the value can be searched by
					author: referenceField({ key: "id", search: ["label"] }),
				});
				defineFields(projection, {
					// @ts-expect-error — only a field of the value can be the label of an option
					author: referenceField({ key: "id", label: "label" }),
				});
				// @ts-expect-error — a tag has no field "label"
				defineFields(projection, { tags: referenceListField({ key: "label" }) });

				// @ts-expect-error — a link can't be described without a key: nothing would tell its
				// options apart
				referenceField({ filter: true });

				// @ts-expect-error — a group for each number is of no use: a number has no option `group`
				numberField({ group: true });
				// @ts-expect-error — there is no grouping by a date
				dateField({ group: true });
				// @ts-expect-error — a list of links can't be sorted by: by which of its elements?
				referenceListField({ key: "id", sort: true });
				// @ts-expect-error — yes or no can't be sorted by
				booleanField({ sort: true });
				// @ts-expect-error — a text over an enumeration has no grouping by its values
				enumField({ sort: true });

				// @ts-expect-error — the item has no such field
				defineFields(projection, { isbn: textField({ search: true }) });

				// A description keeps its exact type: `sort: true` is a literal. By it a manager takes a
				// sorting to start with, and the words of the directions, only of these fields.
				const described = defineFields(projection, {
					title: textField({ sort: true }),
					note: textField({ search: true }),
					author: referenceField({ key: "id", sort: true }),
				});
				const sortable: SortableField<typeof described>[] = ["title", "author"];
				// @ts-expect-error — "note" is described without `sort: true`
				const unsortable: SortableField<typeof described> = "note";
				return [sortable, unsortable];
			};
			expect(probe).toBeTypeOf("function");
		});
	});
});
