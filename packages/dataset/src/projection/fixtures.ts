import { defineModel, SyncKind } from "@verstat/contract";
import { zPlainDate } from "@verstat/values";
import { z } from "zod";
import type { LookupInput, SourceInput } from "./types.js";

/**
 * The example that goes through all the tests of the engine: an invented library.
 *
 * It has a number, a date, an enumeration, a link, a list of links, a count, a choice of one by a
 * rule, an enrichment in two steps, an optional link, and three different kinds of nothing: `null`,
 * an empty list, and zero as a value.
 */

/* ================================
 * The models
 * ================================ */

const AUTHORS = "authors" as const;
const PUBLISHERS = "publishers" as const;
const TAGS = "tags" as const;
const BOOKS = "books" as const;
const COPIES = "copies" as const;
const REVIEWS = "reviews" as const;

export enum Genre {
	Fiction = "fiction",
	Science = "science",
	Children = "children",
	Poetry = "poetry",
}

export enum Country {
	Ua = "ua",
	Pl = "pl",
	Us = "us",
}

export const authorModel = defineModel({
	name: AUTHORS,
	fields: { name: z.string(), country: z.enum(Country) },
	sync: { kind: SyncKind.Catalog },
});

export const publisherModel = defineModel({
	name: PUBLISHERS,
	fields: { name: z.string() },
	sync: { kind: SyncKind.Catalog },
});

export const tagModel = defineModel({
	name: TAGS,
	fields: { title: z.string() },
	sync: { kind: SyncKind.Catalog },
});

export const bookModel = defineModel({
	name: BOOKS,
	fields: {
		title: z.string(),
		isbn: z.string(),
		pages: z.number(),
		price: z.number(),
		publishedAt: zPlainDate,
		genre: z.enum(Genre),
		authorId: z.uuid(),
		publisherId: z.uuid().nullish(),
		tagIds: z.array(z.uuid()),
	},
	sync: { kind: SyncKind.Catalog },
	// A book is known outside of this database by its ISBN, which is its natural key.
	naturalKey: "isbn",
});

export const copyModel = defineModel({
	name: COPIES,
	fields: { bookId: z.uuid(), condition: z.string() },
	sync: { kind: SyncKind.Catalog },
});

export const reviewModel = defineModel({
	name: REVIEWS,
	fields: { bookId: z.uuid(), rating: z.number(), createdAt: zPlainDate },
	sync: { kind: SyncKind.Catalog },
});

/* ================================
 * The data
 * ================================ */

export interface Author {
	id: string;
	name: string;
	country: Country;
}
export interface Publisher {
	id: string;
	name: string;
}
export interface Tag {
	id: string;
	title: string;
}
export interface Book {
	id: string;
	title: string;
	isbn: string;
	pages: number;
	price: number;
	publishedAt: string;
	genre: Genre;
	authorId: string;
	publisherId: string | null;
	tagIds: string[];
}
export interface Copy {
	id: string;
	bookId: string;
	condition: string;
}
export interface Review {
	id: string;
	bookId: string;
	rating: number;
	createdAt: string;
}

export const authors: Author[] = [
	{ id: "a-1", name: "Iryna Vilde", country: Country.Ua },
	{ id: "a-2", name: "Stanislaw Lem", country: Country.Pl },
	{ id: "a-3", name: "Ursula Le Guin", country: Country.Us },
];

export const publishers: Publisher[] = [
	{ id: "pub-1", name: "Sunrise" },
	{ id: "pub-2", name: "Old Lion Press" },
];

export const tags: Tag[] = [
	{ id: "t-1", title: "classic" },
	{ id: "t-2", title: "science fiction" },
	{ id: "t-3", title: "juvenile" },
	{ id: "t-4", title: "in translation" },
	{ id: "t-5", title: "honored" },
];

export const books: Book[] = [
	{
		id: "b-1",
		title: "Sisters Richynsky",
		isbn: "978-966-01-0001-1",
		pages: 720,
		price: 480,
		publishedAt: "1958-01-01",
		genre: Genre.Fiction,
		authorId: "a-1",
		publisherId: "pub-2",
		tagIds: ["t-1"],
	},
	{
		id: "b-2",
		title: "Solaris",
		isbn: "978-966-01-0002-8",
		pages: 320,
		price: 350,
		publishedAt: "1961-01-01",
		genre: Genre.Science,
		authorId: "a-2",
		publisherId: "pub-1",
		tagIds: ["t-2", "t-4", "t-5"],
	},
	{
		id: "b-3",
		title: "Cyberiad",
		isbn: "978-966-01-0003-5",
		pages: 400,
		price: 390,
		publishedAt: "1965-01-01",
		genre: Genre.Science,
		authorId: "a-2",
		publisherId: null,
		tagIds: ["t-2", "t-4"],
	},
	{
		id: "b-4",
		title: "Wizard of Earthsea",
		isbn: "978-966-01-0004-2",
		pages: 280,
		price: 320,
		publishedAt: "1968-01-01",
		genre: Genre.Children,
		authorId: "a-3",
		publisherId: "pub-2",
		tagIds: ["t-2", "t-3", "t-4"],
	},
	{
		id: "b-5",
		title: "Left Hand of Darkness",
		isbn: "978-966-01-0005-9",
		pages: 350,
		price: 410,
		publishedAt: "1969-01-01",
		genre: Genre.Science,
		authorId: "a-3",
		publisherId: null,
		tagIds: ["t-2", "t-4", "t-5"],
	},
	{
		id: "b-6",
		title: "Moths on Pins",
		isbn: "978-966-01-0006-6",
		pages: 180,
		price: 210,
		publishedAt: "1936-01-01",
		genre: Genre.Fiction,
		authorId: "a-1",
		publisherId: "pub-2",
		tagIds: ["t-1", "t-3"],
	},
	{
		// Neither tags, nor a publisher, nor reviews: three kinds of nothing in one record.
		id: "b-7",
		title: "Collected Works",
		isbn: "978-966-01-0007-3",
		pages: 260,
		price: 250,
		publishedAt: "1971-01-01",
		genre: Genre.Fiction,
		authorId: "a-1",
		publisherId: null,
		tagIds: [],
	},
];

/** The copies on the shelf: `b-5` has none at all, zero as a value. */
export const copies: Copy[] = [
	{ id: "cp-1", bookId: "b-1", condition: "new" },
	{ id: "cp-2", bookId: "b-1", condition: "good" },
	{ id: "cp-3", bookId: "b-2", condition: "good" },
	{ id: "cp-4", bookId: "b-2", condition: "good" },
	{ id: "cp-5", bookId: "b-2", condition: "worn" },
	{ id: "cp-6", bookId: "b-3", condition: "new" },
	{ id: "cp-7", bookId: "b-4", condition: "new" },
	{ id: "cp-8", bookId: "b-4", condition: "new" },
	{ id: "cp-9", bookId: "b-4", condition: "good" },
	{ id: "cp-10", bookId: "b-4", condition: "worn" },
	{ id: "cp-11", bookId: "b-6", condition: "good" },
	{ id: "cp-12", bookId: "b-7", condition: "new" },
	{ id: "cp-13", bookId: "b-7", condition: "good" },
];

/** The reviews: `b-3`, `b-5` and `b-7` have none, `null` in the choice of one by a rule. */
export const reviews: Review[] = [
	{ id: "r-1", bookId: "b-1", rating: 4, createdAt: "2026-01-12" },
	{ id: "r-2", bookId: "b-1", rating: 5, createdAt: "2026-05-10" },
	{ id: "r-3", bookId: "b-2", rating: 5, createdAt: "2026-08-01" },
	{ id: "r-4", bookId: "b-2", rating: 3, createdAt: "2026-03-04" },
	{ id: "r-5", bookId: "b-4", rating: 4, createdAt: "2026-07-15" },
	{ id: "r-6", bookId: "b-6", rating: 3, createdAt: "2026-02-20" },
];

/* ================================
 * What the engine takes
 * ================================ */

/** A source that is ready, what the hook of an entity would give after a reading that went well. */
export function sourceOf<T>(items: readonly T[]): SourceInput<T> {
	return { items, isLoadedList: true, error: null };
}

/**
 * A lookup that is ready: the hook keeps the index by the identifier already.
 *
 * The index by the natural key is empty here, as with a model that declares none. A lookup linked
 * by it is put together by [`lookupByNaturalKeyOf`](#lookupByNaturalKeyOf).
 */
export function lookupOf<T extends { id: string }>(items: readonly T[]): LookupInput<T> {
	return {
		items,
		itemsById: new Map(items.map((item) => [item.id, item])),
		itemsByNaturalKey: new Map(),
		isLoadedList: true,
		error: null,
	};
}

/**
 * A lookup whose model declares a natural key: the hook gave both maps.
 *
 * The key is given explicitly, because the fixtures are simple objects without a model; in a
 * product its name comes from the model. In the library the natural key is a real one, `isbn`.
 */
export function lookupByNaturalKeyOf<T extends { id: string }>(
	items: readonly T[],
	key: keyof T & string,
): LookupInput<T> {
	return {
		...lookupOf(items),
		itemsByNaturalKey: new Map(items.map((item) => [String(item[key]), item])),
	};
}

/** The last one by a date, a usual choice of one out of several. */
export function pickLatest<T>(items: readonly T[] | undefined, field: keyof T): T | null {
	if (!items?.length) return null;

	let latest = items[0] as T;
	for (const item of items) {
		if (String(item[field]) > String(latest[field])) latest = item;
	}
	return latest;
}
