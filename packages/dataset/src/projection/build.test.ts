import type { PlainDate } from "@verstat/values";
import { describe, expect, it } from "vitest";
import { anyOfFilter } from "../local-filters/types/any-of.js";
import { buildProjection } from "./build.js";
import {
	byId,
	byKey,
	byNaturalKey,
	byUniqueKey,
	defineProjection,
	queryByUniqueKey,
	SEARCH_FIELD,
} from "./define.js";
import {
	type AnyProjectionFields,
	booleanField,
	defineFields,
	referenceField,
	referenceListField,
	textField,
} from "./fields.js";
import {
	type Author,
	authorModel,
	authors,
	type Book,
	bookModel,
	books,
	type Copy,
	type Country,
	copies,
	copyModel,
	lookupByNaturalKeyOf,
	lookupOf,
	type Publisher,
	pickLatest,
	publisherModel,
	publishers,
	reviewModel,
	reviews,
	type Tag,
	tagModel,
	tags,
} from "./fixtures.js";
import {
	BOOLEAN_FALSE_SLOT,
	BOOLEAN_TRUE_SLOT,
	type Facet,
	FacetKind,
	FieldType,
	type OptionsFacet,
	ProjectionComputeError,
} from "./types.js";

/** The form of a link in the projection of the tests: the engine doesn't know it. */
interface ReferenceValue {
	id: string;
	label: string;
}

/** The projection of a book. */
const bookProjection = defineProjection(bookModel, {
	authors: byId(authorModel),
	publishers: byId(publisherModel),
	tags: byId(tagModel),
	copies: byKey(copyModel, "bookId"),
	reviews: byKey(reviewModel, "bookId"),
})({
	from: ["title", "isbn", "pages", "price", "publishedAt", "genre"],

	derived: {
		author: {
			compute: (book, { authors }): ReferenceValue | null => {
				const author = authors.get(book.authorId as string) as Author | undefined;
				return author ? { id: author.id, label: author.name } : null;
			},
		},
		// The enrichment in two steps: a book → its author → the author's country.
		authorCountry: {
			compute: (book, { authors }): Country | null => {
				const author = authors.get(book.authorId as string) as Author | undefined;
				return author?.country ?? null;
			},
		},
		publisher: {
			compute: (book, { publishers }): ReferenceValue | null => {
				const id = book.publisherId as string | null;
				const publisher = id ? (publishers.get(id) as Publisher | undefined) : undefined;
				return publisher ? { id: publisher.id, label: publisher.name } : null;
			},
		},
		tags: {
			compute: (book, { tags }): ReferenceValue[] =>
				(book.tagIds as string[])
					.map((id) => tags.get(id) as Tag | undefined)
					.filter((tag): tag is Tag => Boolean(tag))
					.map((tag) => ({ id: tag.id, label: tag.title })),
		},
		copiesCount: {
			compute: (book, { copies }): number =>
				(copies.get(book.id as string) as Copy[] | undefined)?.length ?? 0,
		},
		lastReviewAt: {
			compute: (book, { reviews }): PlainDate | null =>
				pickLatest(reviews.get(book.id as string), "createdAt")?.createdAt ?? null,
		},
		/**
		 * Whether it is translated, by the tag "in translation". A book without tags has no answer at
		 * all.
		 */
		translated: {
			compute: (book): boolean | null => {
				const ids = book.tagIds as string[];
				return ids.length === 0 ? null : ids.includes("t-4");
			},
		},
	},
});

/**
 * The description of the fields of the list of books: what is filtered, and what is searched.
 *
 * A link declares the key it is told apart by, and the engine needs no label of an option. A filter
 * is declared by the fields whose attribute has a type of filter: links, and yes or no.
 */
const bookFields = defineFields(bookProjection, {
	title: textField({ search: true }),
	isbn: textField({ search: true }),
	author: referenceField({ key: "id", filter: true, search: ["label"] }),
	publisher: referenceField({ key: "id", filter: true }),
	tags: referenceListField({ key: "id", filter: true, search: ["label"] }),
	translated: booleanField({ filter: true }),
});

function build(source: readonly unknown[] = books, fields: AnyProjectionFields = bookFields) {
	return buildProjection(
		bookProjection,
		{
			source,
			lookups: {
				authors: lookupOf(authors),
				publishers: lookupOf(publishers),
				tags: lookupOf(tags),
				copies: lookupOf(copies),
				reviews: lookupOf(reviews),
			},
		},
		fields,
	);
}

/**
 * The description with a grouping: the author has both a filter and the grouping, the publisher,
 * the title and "translated" only the grouping, and the tags only a filter.
 */
const groupedFields = defineFields(bookProjection, {
	title: textField({ group: true }),
	author: referenceField({ key: "id", label: "label", filter: true, group: true }),
	publisher: referenceField({ key: "id", group: true }),
	tags: referenceListField({ key: "id", filter: true }),
	translated: booleanField({ group: true }),
});

function optionsOf(facet: unknown): Record<string, number> {
	const entries = (facet as OptionsFacet).options.map((option) => [option.key, option.count]);
	return Object.fromEntries(entries);
}

describe("the engine of the enrichment", () => {
	describe("projections", () => {
		it("there are exactly as many items as records: the lookups don't multiply the lines", () => {
			// "Solaris" has three tags and three copies, and is one item all the same.
			expect(build().items).toHaveLength(books.length);
		});

		it("the fields of the model go over as they are, and an item has the identifier of its record", () => {
			const first = build().items[0]!;

			expect(first.id).toBe("b-1");
			expect(first.title).toBe("Sisters Richynsky");
			expect(first.pages).toBe(720);
		});

		it("a link carries its key and its label together", () => {
			expect(build().items[0]!.author).toEqual({ id: "a-1", label: "Iryna Vilde" });
		});

		it("the enrichment goes in two steps: a book → its author → the author's country", () => {
			expect(build().items[1]!.authorCountry).toBe("pl");
		});

		it("a list of links is unfolded whole", () => {
			expect(build().items[1]!.tags).toEqual([
				{ id: "t-2", label: "science fiction" },
				{ id: "t-4", label: "in translation" },
				{ id: "t-5", label: "honored" },
			]);
		});

		it("a count gives zero and not nothing: a book without copies has a value", () => {
			const withoutCopies = build().items.find((item) => item.id === "b-5");

			expect(withoutCopies?.copiesCount).toBe(0);
		});

		it("a choice of one by a rule takes the last one by its date", () => {
			// "Sisters Richynsky" has two reviews, of January and of May.
			expect(build().items[0]!.lastReviewAt).toBe("2026-05-10");
		});

		it("an optional link stays null, and nothing is put in its place", () => {
			const withoutPublisher = build().items.find((item) => item.id === "b-3");

			expect(withoutPublisher?.publisher).toBeNull();
		});

		it("three kinds of nothing in one record are told apart: null, an empty list and no reviews", () => {
			const empty = build().items.find((item) => item.id === "b-7");

			expect(empty?.publisher).toBeNull();
			expect(empty?.tags).toEqual([]);
			expect(empty?.lastReviewAt).toBeNull();
			// It does have copies: zero would be a value here, but there are two.
			expect(empty?.copiesCount).toBe(2);
		});

		it("without a description of the fields the projection is the same, with no options and an empty text for the search", () => {
			// A select or an export takes a projection like this: they need neither filters nor a search.
			const { items, facets } = buildProjection(bookProjection, {
				source: books,
				lookups: {
					authors: lookupOf(authors),
					publishers: lookupOf(publishers),
					tags: lookupOf(tags),
					copies: lookupOf(copies),
					reviews: lookupOf(reviews),
				},
			});

			expect(items[0]!.author).toEqual({ id: "a-1", label: "Iryna Vilde" });
			expect(items[0]![SEARCH_FIELD]).toBe("");
			expect(facets).toEqual({});
		});
	});

	describe("the search", () => {
		it("the text is put together from the described fields, in lower case", () => {
			expect(build().items[0]![SEARCH_FIELD]).toBe(
				"sisters richynsky 978-966-01-0001-1 iryna vilde classic",
			);
		});

		it("a link is searched by the named fields of its value, and a list of links by the fields of every element", () => {
			const search = String(build().items[1]![SEARCH_FIELD]);

			expect(search).toContain("stanislaw lem");
			expect(search).toContain("science fiction in translation honored");
		});

		it("an empty value doesn't get into the text, and leaves no separators", () => {
			expect(build().items.find((item) => item.id === "b-7")?.[SEARCH_FIELD]).toBe(
				"collected works 978-966-01-0007-3 iryna vilde",
			);
		});
	});

	describe("the options of the filters", () => {
		it("are gathered from the enriched values: a link has a key and a label, and not an identifier", () => {
			const facet = build().facets.author as OptionsFacet;

			expect(facet.kind).toBe(FacetKind.Options);
			// An option carries the value itself: the type of the filter takes the label out of it.
			expect(facet.options).toContainEqual({
				key: "a-1",
				value: { id: "a-1", label: "Iryna Vilde" },
				count: 3,
			});
		});

		it("what to gather is said by the type of the filter: a link and a list of links have the same options", () => {
			// Both have one type of filter, "any of", so what is gathered is of one kind.
			expect(build().facets.author?.kind).toBe(FacetKind.Options);
			expect(build().facets.tags?.kind).toBe(FacetKind.Options);
		});

		it("options are told apart by the key: one author is one option", () => {
			expect(build().facets.author as OptionsFacet).toMatchObject({ options: expect.any(Array) });
			expect((build().facets.author as OptionsFacet).options).toHaveLength(authors.length);
		});

		it("one record gets into several options of a list of links", () => {
			const counts = optionsOf(build().facets.tags);

			expect(counts).toEqual({ "t-1": 2, "t-2": 4, "t-3": 2, "t-4": 4, "t-5": 2 });
			// The sum of the numbers is larger than the number of books: they can't be added up.
			expect(Object.values(counts).reduce((sum, count) => sum + count, 0)).toBeGreaterThan(
				books.length,
			);
		});

		it("yes or no gives two numbers", () => {
			// Four books are translated, and two aren't.
			expect(build().facets.translated).toMatchObject({
				kind: FacetKind.Boolean,
				trueCount: 4,
				falseCount: 2,
			});
		});

		it("a field that declares no filter gives no options", () => {
			// The ISBN and the title are searched and have no filter, so no facet is gathered.
			expect(Object.keys(build().facets)).toEqual(["author", "publisher", "tags", "translated"]);
		});
	});

	describe("the index of the groups", () => {
		it("each field that is grouped by has one, and no other; the options of the filters belong to their fields", () => {
			const { facets, groupIndex } = build(books, groupedFields);

			expect(Object.keys(groupIndex)).toEqual(["title", "author", "publisher", "translated"]);
			expect(Object.keys(facets)).toEqual(["author", "tags"]);
			// Without a grouping there is no index at all.
			expect(build().groupIndex).toEqual({});
		});

		it("a field with a filter and a grouping has one and the same object, and not a copy", () => {
			const { facets, groupIndex } = build(books, groupedFields);

			expect(groupIndex.author).toBe(facets.author);
		});

		it("a link without a filter is gathered as one with a filter: the options by the key", () => {
			const { groupIndex } = build(books, groupedFields);

			expect(groupIndex.publisher!.kind).toBe(FacetKind.Options);
			expect(optionsOf(groupIndex.publisher)).toEqual(optionsOf(build().facets.publisher));
		});

		it("yes or no without a filter is two answers; no answer isn't counted", () => {
			expect(build(books, groupedFields).groupIndex.translated).toMatchObject({
				kind: FacetKind.Boolean,
				trueCount: 4,
				falseCount: 2,
			});
		});

		it("a text is its own option; an empty one and one of spaces don't become options", () => {
			const retitled = books.map((book) => ({
				...book,
				title:
					({ "b-2": "", "b-3": "   ", "b-6": "Sisters Richynsky" } as Record<string, string>)[
						book.id
					] ?? book.title,
			}));
			const { items, groupIndex } = build(retitled, groupedFields);
			const facet = groupIndex.title as OptionsFacet;
			const slotsOf = (id: string): number[] => {
				const index = items.findIndex((item) => item.id === id);
				return [
					...facet.members.slots.subarray(
						facet.members.offsets[index],
						facet.members.offsets[index + 1],
					),
				];
			};

			expect(facet.options).toEqual([
				{ key: "Sisters Richynsky", value: "Sisters Richynsky", count: 2 },
				{ key: "Wizard of Earthsea", value: "Wizard of Earthsea", count: 1 },
				{ key: "Left Hand of Darkness", value: "Left Hand of Darkness", count: 1 },
				{ key: "Collected Works", value: "Collected Works", count: 1 },
			]);
			expect(slotsOf("b-6")).toEqual(slotsOf("b-1"));
			expect(slotsOf("b-2")).toEqual([]);
			expect(slotsOf("b-3")).toEqual([]);
		});

		it("with an empty source the keys of the index are in their places", () => {
			const { groupIndex } = build([], groupedFields);

			expect(Object.keys(groupIndex)).toEqual(["title", "author", "publisher", "translated"]);
			expect([...groupIndex.title!.members.offsets]).toEqual([0]);
		});
	});

	describe("an empty value", () => {
		it("a record without a link gets into no option: there is no option with the value null", () => {
			const facet = build().facets.publisher as OptionsFacet;

			// Three books of seven have no publisher, and aren't in the numbers.
			expect(facet.options.map((option) => option.key)).toEqual(["pub-2", "pub-1"]);
			expect(optionsOf(facet)).toEqual({ "pub-2": 3, "pub-1": 1 });
		});

		it("a record with an empty list of links gets into no option", () => {
			// "Collected Works" has no tags: each number counts only the books with its tag.
			const tagged = new Set(books.filter((book) => book.tagIds.length > 0).map((book) => book.id));

			expect(tagged.has("b-7")).toBe(false);
			expect(Math.max(...Object.values(optionsOf(build().facets.tags)))).toBeLessThanOrEqual(
				tagged.size,
			);
		});

		it("a record without an answer is counted neither as yes nor as no", () => {
			const facet = build().facets.translated;
			if (facet!.kind !== FacetKind.Boolean)
				throw new Error("the numbers of the answers were expected");

			expect(facet!.trueCount + facet!.falseCount).toBe(books.length - 1);
		});
	});

	describe("an empty source", () => {
		it("the filters stay in their places: a screen doesn't depend on whether there is data", () => {
			const { items, facets } = build([]);

			expect(items).toEqual([]);
			expect(Object.keys(facets)).toEqual(["author", "publisher", "tags", "translated"]);
			expect((facets.author as OptionsFacet).options).toEqual([]);
			expect(facets.translated).toMatchObject({
				kind: FacetKind.Boolean,
				trueCount: 0,
				falseCount: 0,
			});
		});

		it("the membership is empty and in its place: a walk over it has nothing to check", () => {
			const { facets } = build([]);

			expect([...facets.author!.members.offsets]).toEqual([0]);
			expect(facets.author!.members.slots).toHaveLength(0);
			expect(facets.author!.members.slotCount).toBe(0);
			// Yes or no always has two options, with no records too.
			expect(facets.translated!.members.slotCount).toBe(2);
		});
	});

	describe("which record has which options", () => {
		/** The numbers of the options of one record, by its place in `items`. */
		function slotsAt(facet: Facet, index: number): number[] {
			const { offsets, slots } = facet.members;
			return [...slots.subarray(offsets[index], offsets[index + 1])];
		}

		const at = (id: string) => build().items.findIndex((item) => item.id === id);

		it("the index goes by places: a stretch for each record, in the order of `items`", () => {
			const { items, facets } = build();

			for (const facet of Object.values(facets)) {
				expect(facet.members.offsets).toHaveLength(items.length + 1);
				expect(facet.members.offsets[0]).toBe(0);
				expect(facet.members.offsets[items.length]).toBe(facet.members.slots.length);
			}
		});

		it("the number of an option is its place in the list of the options", () => {
			const facet = build().facets.author as OptionsFacet;

			expect(facet.members.slotCount).toBe(facet.options.length);
			expect(slotsAt(facet, at("b-2")).map((slot) => facet.options[slot]!.key)).toEqual(["a-2"]);
			expect(slotsAt(facet, at("b-7")).map((slot) => facet.options[slot]!.key)).toEqual(["a-1"]);
		});

		it("a list of links has as many options as elements", () => {
			const facet = build().facets.tags as OptionsFacet;

			for (const book of books) {
				expect(
					slotsAt(facet, at(book.id))
						.map((slot) => facet.options[slot]!.key)
						.sort(),
				).toEqual([...book.tagIds].sort());
			}
		});

		it("a link that a list has twice is one option of the record", () => {
			const [book] = books as [Book];
			const { facets } = build([{ ...book, tagIds: ["t-1", "t-2", "t-1"] }]);
			if (facets.tags?.kind !== FacetKind.Options) throw new Error("the options were expected");

			expect(facets.tags.options.map((option) => option.count)).toEqual([1, 1]);
			expect(Array.from(facets.tags.members.slots)).toEqual([0, 1]);
		});

		it("a record with an empty value has no options", () => {
			// "Collected Works": neither a publisher, nor tags, nor an answer whether it is translated.
			const { facets } = build();

			expect(slotsAt(facets.publisher!, at("b-7"))).toEqual([]);
			expect(slotsAt(facets.tags!, at("b-7"))).toEqual([]);
			expect(slotsAt(facets.translated!, at("b-7"))).toEqual([]);
		});

		it("the numbers of the two answers of yes or no never change", () => {
			const { facets } = build();

			expect(slotsAt(facets.translated!, at("b-2"))).toEqual([BOOLEAN_TRUE_SLOT]);
			expect(slotsAt(facets.translated!, at("b-1"))).toEqual([BOOLEAN_FALSE_SLOT]);
		});

		it("the number beside an option is how many times it occurs in the membership", () => {
			// The numbers and the membership are written by one movement and have nowhere to part, but
			// both the filter and the counting anew stand on them, so it is checked.
			for (const facet of Object.values(build().facets)) {
				const seen = new Array<number>(facet.members.slotCount).fill(0);
				for (const slot of facet.members.slots) seen[slot]! += 1;

				if (facet.kind === FacetKind.Options) {
					expect(seen).toEqual(facet.options.map((option) => option.count));
				} else {
					expect(seen[BOOLEAN_TRUE_SLOT]).toBe(facet.trueCount);
					expect(seen[BOOLEAN_FALSE_SLOT]).toBe(facet.falseCount);
				}
			}
		});
	});

	describe("a lookup from a query", () => {
		/**
		 * What is left in the storehouse isn't an entity: there is no model, and the server counts it
		 * as it goes.
		 */
		interface Stock {
			bookId: string;
			onHand: number;
		}

		const stockProjection = defineProjection(bookModel, {
			stock: queryByUniqueKey<Stock>("bookId"),
		})({
			from: ["title"],
			derived: {
				// The type of a record comes into `compute` from the declaration: `onHand` is a number,
				// without a cast.
				onHand: { compute: (book, { stock }): number => stock.get(book.id)?.onHand ?? 0 },
			},
		});

		it("is indexed by the key of the record, and not by the model; it takes only the records and the flags", () => {
			const { items } = buildProjection(stockProjection, {
				source: books,
				// Neither `itemsById` nor `itemsByNaturalKey`: a query has none.
				lookups: {
					stock: {
						items: [
							{ bookId: "b-1", onHand: 3 },
							{ bookId: "b-3", onHand: 0 },
						],
						isLoadedList: true,
						error: null,
					},
				},
			});

			expect(items.slice(0, 3).map((item) => [item.id, item.onHand])).toEqual([
				["b-1", 3],
				["b-2", 0],
				["b-3", 0],
			]);
		});

		it("a repeated key is an error, as with a unique key of a model", () => {
			expect(() =>
				buildProjection(stockProjection, {
					source: books,
					lookups: {
						stock: {
							items: [
								{ bookId: "b-1", onHand: 3 },
								{ bookId: "b-1", onHand: 4 },
							],
							isLoadedList: true,
							error: null,
						},
					},
				}),
			).toThrow(/declared unique by "bookId".*twice/);
		});
	});

	describe("refusals", () => {
		it("a unique key gives one record, and not a group", () => {
			// The copies are unique by their own `id`: the same lookup, with a link of one to one.
			const byUnique = defineProjection(bookModel, {
				copies: byUniqueKey(copyModel, "id"),
			})({
				from: ["title"],
				derived: {
					firstCopy: {
						compute: (_book, { copies }): string | null =>
							(copies.get("cp-1") as Copy | undefined)?.condition ?? null,
					},
				},
			});

			const { items } = buildProjection(byUnique, {
				source: books,
				lookups: { copies: lookupOf(copies) },
			});

			expect(items[0]!.firstCopy).toBe("new");
		});

		it("the natural key comes from the model, and isn't named in the projection", () => {
			// The description doesn't have the name `isbn`: the model of the book declares it. The index
			// comes ready from the hook, and the engine builds nothing for such a link.
			const byNatural = defineProjection(reviewModel, { books: byNaturalKey(bookModel) })({
				from: ["rating"],
				derived: {
					titleByIsbn: {
						compute: (_review, { books }): string | null =>
							(books.get("978-966-01-0002-8") as Book | undefined)?.title ?? null,
					},
				},
			});

			const { items } = buildProjection(byNatural, {
				source: reviews,
				lookups: { books: lookupByNaturalKeyOf(books, "isbn") },
			});

			expect(items[0]!.titleByIsbn).toBe(books[1]!.title);
		});

		it("a link by the natural key of a model without one is an error, and not empty links", () => {
			// An author declares no key, so the hook gives an empty index of a lookup that isn't empty.
			// Without a word it would look like "no book has an author".
			const missing = defineProjection(bookModel, { authors: byNaturalKey(authorModel) })({
				from: ["title"],
				derived: {},
			});

			expect(() =>
				buildProjection(missing, { source: books, lookups: { authors: lookupOf(authors) } }),
			).toThrow(/natural key, and the model .* doesn't declare one/);
		});

		it("a declared natural key that is empty in every record is no mistake: the links are just empty", () => {
			// The hook gives the same empty index as with a model without a key, so the two are told apart by
			// the model, and not by the index.
			const byNatural = defineProjection(reviewModel, { books: byNaturalKey(bookModel) })({
				from: ["rating"],
				derived: { title: { compute: (_review, { books }) => books.get("978")?.title ?? null } },
			});

			const { items } = buildProjection(byNatural, {
				source: reviews,
				lookups: { books: lookupOf(books.map((book) => ({ ...book, isbn: null }))) },
			});

			expect(items.map((item) => item.title)).toEqual(reviews.map(() => null));
		});

		it("a repeat by a unique key is an error, and not the first one that came", () => {
			const byUnique = defineProjection(bookModel, {
				copies: byUniqueKey(copyModel, "bookId"),
			})({ from: ["title"], derived: {} });

			expect(() =>
				buildProjection(byUnique, { source: books, lookups: { copies: lookupOf(copies) } }),
			).toThrow(/declared unique by "bookId".*twice/);
		});

		it("a link in a filter without a key is an error: the engine doesn't choose what tells the options apart", () => {
			// The factory doesn't compile without a key: such a description comes only past the types.
			const author = defineProjection(bookModel, { authors: byId(authorModel) })({
				from: ["title"],
				derived: {
					author: { compute: (book, { authors }) => authors.get(book.authorId as string) ?? null },
				},
			});

			expect(() =>
				buildProjection(
					author,
					{ source: books, lookups: { authors: lookupOf(authors) } },
					{
						author: {
							type: FieldType.Reference,
							key: "",
							filter: anyOfFilter(),
							search: [],
							label: null,
							sort: false,
							group: false,
							hideWhenGrouped: "never",
							layout: {},
						},
					},
				),
			).toThrow(/filter by the field "author" needs a key of the link/);
		});

		it("a grouping by an attribute the engine gathers no options of is an error, and not an empty index", () => {
			// The factory of a date takes no grouping: such a description comes only past the types.
			const untyped = {
				publishedAt: { type: FieldType.Date, filter: null, sort: false, group: true },
			} as unknown as AnyProjectionFields;

			expect(() => build(books, untyped)).toThrow(
				/grouping by the field "publishedAt" needs its options/,
			);
		});

		it("the value of an option is what the projection put there, and not fields the engine chose", () => {
			// Neither `id` nor `label`: the author has fields of its own, and the engine doesn't touch
			// them.
			const ownNames = defineProjection(bookModel, { authors: byId(authorModel) })({
				from: ["title"],
				derived: {
					writer: { compute: (book, { authors }) => authors.get(book.authorId as string) ?? null },
				},
			});

			const { facets } = buildProjection(
				ownNames,
				{ source: books, lookups: { authors: lookupOf(authors) } },
				defineFields(ownNames, {
					writer: referenceField({ key: "country", filter: true }),
				}),
			);

			// The key is the country: it tells the options apart. The value is the whole author.
			expect((facets.writer as OptionsFacet).options).toContainEqual({
				key: "ua",
				value: { id: "a-1", name: "Iryna Vilde", country: "ua" },
				count: 3,
			});
		});

		it("a declared lookup that wasn't given to the engine is an error, and not an empty column", () => {
			expect(() =>
				buildProjection(bookProjection, { source: books, lookups: { authors: lookupOf(authors) } }),
			).toThrow(/lookup "publishers"/);
		});

		it("a slip in a field of the value, in a description past the types, is an error, and not an empty search", () => {
			// A typed description with a slip doesn't compile, by the tests of the description of the
			// fields; the engine guards a description without types at the first object.
			const author = defineProjection(bookModel, { authors: byId(authorModel) })({
				from: ["title"],
				derived: {
					author: {
						compute: (book, { authors }): ReferenceValue | null => {
							const found = authors.get(book.authorId as string) as Author | undefined;
							return found ? { id: found.id, label: found.name } : null;
						},
					},
				},
			});

			expect(() =>
				buildProjection(
					author,
					{ source: books, lookups: { authors: lookupOf(authors) } },
					{
						author: {
							type: FieldType.Reference,
							key: "id",
							filter: null,
							search: ["labl"],
							label: null,
							sort: false,
							group: false,
							hideWhenGrouped: "never",
							layout: {},
						},
					},
				),
			).toThrow(/path "author\.labl".*no field "labl"/);
		});

		it("a link that is empty in every record is no error: the form is checked, and not the value", () => {
			const withoutAuthors = defineProjection(bookModel, { authors: byId(authorModel) })({
				from: ["title"],
				derived: {
					author: { compute: (): ReferenceValue | null => null },
				},
			});

			const { items } = buildProjection(
				withoutAuthors,
				{ source: books, lookups: { authors: lookupOf(authors) } },
				defineFields(withoutAuthors, {
					author: referenceField({ key: "id", search: ["label"] }),
				}),
			);

			expect(items[0]![SEARCH_FIELD]).toBe("");
		});

		it("a derived field that fails names itself and the record", () => {
			const broken = defineProjection(bookModel)({
				from: ["title"],
				derived: {
					boom: {
						compute: (): string => {
							throw new Error("broken");
						},
					},
				},
			});

			expect(() => buildProjection(broken, { source: books })).toThrow(ProjectionComputeError);
			expect(() => buildProjection(broken, { source: books })).toThrow(/field "boom".*b-1/);
		});
	});
});
