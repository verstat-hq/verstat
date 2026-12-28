import { buildProjection } from "../projection/build.js";
import { byId, defineProjection } from "../projection/define.js";
import {
	type AnyProjectionFields,
	booleanField,
	defineFields,
	numberField,
	referenceField,
	referenceListField,
	textField,
} from "../projection/fields.js";
import {
	type Author,
	authorModel,
	authors,
	bookModel,
	books,
	lookupOf,
	type Publisher,
	publisherModel,
	publishers,
	type Tag,
	tagModel,
	tags,
} from "../projection/fixtures.js";

/**
 * The list of books for the tests of the local filters, the same library as the engine has.
 *
 * It has **every type of filter there is on every type of attribute it applies to**, and each has
 * records with no value:
 *
 * - "any of" by a link: the author and the publisher ("Collected Works" has no publisher);
 * - "any of" by a list of links: the tags ("Collected Works" has none);
 * - yes or no: whether it is translated (a book without tags has no answer at all).
 *
 * A new type of filter adds a field with its attribute here: otherwise the check "the number beside
 * an option is the number of records after choosing it" won't see it.
 */

/**
 * The value of a link in the example. It is exported because the descriptions of the fields over
 * this projection refer to it.
 */
export interface ReferenceValue {
	id: string;
	label: string;
}

export const bookListProjection = defineProjection(bookModel, {
	authors: byId(authorModel),
	publishers: byId(publisherModel),
	tags: byId(tagModel),
})({
	from: ["title", "isbn", "pages", "publishedAt", "genre"],

	derived: {
		author: {
			compute: (book, { authors }): ReferenceValue | null => {
				const author = authors.get(book.authorId as string) as Author | undefined;
				return author ? { id: author.id, label: author.name } : null;
			},
		},
		publisher: {
			compute: (book, { publishers }): ReferenceValue | null => {
				const publisher = publisherOf(book.publisherId, publishers);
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

export const bookListFields = defineFields(bookListProjection, {
	title: textField({ search: true }),
	isbn: textField({ search: true }),
	author: referenceField({ key: "id", label: "label", filter: true, search: ["label"] }),
	// Without a field for the label: an option is called by its key.
	publisher: referenceField({ key: "id", filter: true }),
	tags: referenceListField({ key: "id", label: "label", filter: true, search: ["label"] }),
	translated: booleanField({ filter: true }),
	// A number, by a range: the options are the numbers that occur.
	pages: numberField({ filter: true }),
});

/** The labels of the filters of the list of books, one for each field with a filter. */
export const bookFilterLabels = {
	author: "Author",
	publisher: "Publisher",
	tags: "Tags",
	translated: "Translated",
	pages: "Pages",
};

/**
 * The base and the options, what a projection would give after a reading. The description of the
 * fields and the books are those of this example, unless others over the same projection are given.
 */
export function buildBookList(
	fields: AnyProjectionFields = bookListFields,
	source: readonly unknown[] = books,
) {
	return buildProjection(
		bookListProjection,
		{
			source,
			lookups: {
				authors: lookupOf(authors),
				publishers: lookupOf(publishers),
				tags: lookupOf(tags),
			},
		},
		fields,
	);
}

function publisherOf(id: unknown, index: ReadonlyMap<string, unknown>): Publisher | undefined {
	return typeof id === "string" ? (index.get(id) as Publisher | undefined) : undefined;
}
