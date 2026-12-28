import { bookListProjection, buildBookList } from "../local-filters/fixtures.js";
import {
	booleanField,
	dateField,
	defineFields,
	numberField,
	referenceField,
	referenceListField,
	textField,
} from "../projection/fields.js";
import type { Facets } from "../projection/types.js";

/**
 * The list of books for the tests of the sorting and the grouping, the same library as the local filters
 * have, with a description of its own: it has **every kind of value that can be sorted and grouped by**,
 * and each has records with no value.
 *
 * - the sorting: a text (the title), a number (the pages), a date (published), a link with a label (the
 *   author) and without one (the publisher, which three books don't have);
 * - the grouping: a link with a label and without one, a list of links (the tags, which "Collected
 *   Works" doesn't have), yes or no (translated, where "Collected Works" has no answer).
 *
 * | book | pages | published | author | publisher | tags |
 * |---|---|---|---|---|---|
 * | b-1 Sisters Richynsky | 720 | 1958 | Iryna Vilde | Old Lion Press | classic |
 * | b-2 Solaris | 320 | 1961 | Stanislaw Lem | Sunrise | science fiction, in translation, honored |
 * | b-3 Cyberiad | 400 | 1965 | Stanislaw Lem | — | science fiction, in translation |
 * | b-4 Wizard of Earthsea | 280 | 1968 | Ursula Le Guin | Old Lion Press | science fiction, juvenile, in translation |
 * | b-5 Left Hand of Darkness | 350 | 1969 | Ursula Le Guin | — | science fiction, in translation, honored |
 * | b-6 Moths on Pins | 180 | 1936 | Iryna Vilde | Old Lion Press | classic, juvenile |
 * | b-7 Collected Works | 260 | 1971 | Iryna Vilde | — | — |
 */
export const bookOrderFields = defineFields(bookListProjection, {
	title: textField({ sort: true }),
	pages: numberField({ sort: true }),
	publishedAt: dateField({ sort: true }),
	// A book has one author, and in the group of the author the column would repeat one name, so it
	// always hides.
	author: referenceField({
		key: "id",
		label: "label",
		sort: true,
		group: true,
		hideWhenGrouped: "always",
	}),
	// Without a field for the label: it is sorted by the key, and called by it. The column stays when
	// grouped by.
	publisher: referenceField({ key: "id", sort: true, group: true }),
	// A book has several tags: the column hides only in a group of a combination.
	tags: referenceListField({ key: "id", label: "label", group: true, hideWhenGrouped: "combined" }),
	translated: booleanField({ group: true }),
});

export const bookOrderLabels = {
	title: "Title",
	pages: "Pages",
	publishedAt: "Published",
	author: "Author",
	publisher: "Publisher",
	tags: "Tags",
	translated: "Translated",
};

export type BookRow = Record<string, unknown> & { id: string };

/**
 * What is built by this description: the base, and the index of the groups of each field that is
 * grouped by.
 */
export function bookOrderBuild(): { items: BookRow[]; groupIndex: Facets } {
	const { items, groupIndex } = buildBookList(bookOrderFields);
	return { items: items as BookRow[], groupIndex };
}

/** The books in the order they came in: b-1 … b-7. */
export function bookRows(): BookRow[] {
	return bookOrderBuild().items;
}

export const ukCollator = new Intl.Collator("uk", { numeric: true });

export const groupTexts = { yes: "Yes", no: "No" };
