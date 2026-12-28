import type { AnyProjectionFields, ProjectionField } from "../projection/fields.js";
import { FieldType } from "../projection/types.js";
import { firstDirectionOf } from "./sort.js";
import type { SortDirection } from "./types.js";

/**
 * The words of the two directions of a sorting, as ready texts of the language of the interface.
 */
export interface SortWords {
	asc: string;
	desc: string;
}

/**
 * The words of the directions by the kind of the value: a date is "newest first", a number "largest
 * first", a text and a link "A → Z". A field with words of its own, such as "most expensive first"
 * for a price, replaces them.
 */
export interface SortWordsByKind {
	date: SortWords;
	number: SortWords;
	text: SortWords;
}

/** A field in the choice of the sorting, as far as it doesn't depend on the data. */
export interface SortFieldItem {
	field: string;
	/** What the field is called, as a translated text that is ready. */
	label: string;
	/** Which direction the field starts with: it stands first in the choice of the direction. */
	first: SortDirection;
	words: SortWords;
}

/** A field in the choice of the levels of the grouping. */
export interface GroupFieldItem {
	field: string;
	label: string;
	/**
	 * A list of links: for a level by it a person chooses the mode, each in its own group or as a
	 * combination.
	 */
	multi: boolean;
}

function wordsOf(field: ProjectionField, words: SortWordsByKind): SortWords {
	if (field.type === FieldType.Date) return words.date;
	if (field.type === FieldType.Number) return words.number;
	return words.text;
}

/**
 * The label of a field, a ready text from the component. A field without a label is refused, and
 * not called by its own name: a text that is missing has to be seen at once.
 */
function labelOf(name: string, labels: Readonly<Record<string, string>>, role: string): string {
	const label = labels[name];
	if (!label) {
		throw new Error(
			`@verstat/dataset: ${role} by the field "${name}" has no label. Add it to the labels of the fields (fieldLabels).`,
		);
	}
	return label;
}

/**
 * The fields that are sorted by, in the order they are declared. The function takes no data on
 * purpose: the choice doesn't depend on it.
 *
 * `overrides` are the words of the fields that the words by the kind of the value don't suit.
 */
export function sortFieldItemsOf(
	fields: AnyProjectionFields,
	labels: Readonly<Record<string, string>>,
	words: SortWordsByKind,
	overrides: Readonly<Partial<Record<string, SortWords>>> = {},
): SortFieldItem[] {
	const items: SortFieldItem[] = [];

	for (const [name, field] of Object.entries(fields)) {
		if (!field?.sort) continue;
		items.push({
			field: name,
			label: labelOf(name, labels, "the sorting"),
			first: firstDirectionOf(field),
			words: overrides[name] ?? wordsOf(field, words),
		});
	}

	return items;
}

/** The fields that are grouped by, in the order they are declared. */
export function groupFieldItemsOf(
	fields: AnyProjectionFields,
	labels: Readonly<Record<string, string>>,
): GroupFieldItem[] {
	const items: GroupFieldItem[] = [];

	for (const [name, field] of Object.entries(fields)) {
		if (!field?.group) continue;
		items.push({
			field: name,
			label: labelOf(name, labels, "the grouping"),
			multi: field.type === FieldType.ReferenceList,
		});
	}

	return items;
}
