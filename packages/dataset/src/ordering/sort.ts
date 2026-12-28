import { isEmptyValue } from "../projection/empty.js";
import { enumRankOf } from "../projection/enum-rank.js";
import type { AnyProjectionFields, EnumTexts, ProjectionField } from "../projection/fields.js";
import { FieldType } from "../projection/types.js";
import { variantLabelOf } from "../projection/variant-label.js";
import type { SortDirection, SortKey } from "./types.js";

/**
 * Which direction a field starts to be sorted with: a date and a number from the greatest, a text
 * and a link from the beginning of the alphabet. The same direction stands first in the choice, and
 * starts the round of presses on the header of a column.
 */
export function firstDirectionOf(field: ProjectionField): SortDirection {
	return field.type === FieldType.Date || field.type === FieldType.Number ? "desc" : "asc";
}

export function oppositeOf(direction: SortDirection): SortDirection {
	return direction === "asc" ? "desc" : "asc";
}

/** A value to compare: a number is compared by its size, a text as a text. */
type SortValue = string | number;

/**
 * An empty text is the same for a person as no value: in a list it would stand as an empty line.
 * The rule of the engine, `isEmptyValue`, is widened by it only for a text.
 */
function textOf(value: unknown): string | null {
	if (isEmptyValue(value)) return null;
	const text = String(value);
	return text.trim() === "" ? null : text;
}

/**
 * Reads the value of a field to compare. It is made once for a sorting, and not for each
 * comparison. A field that can't be sorted is a mistake of the declaration.
 */
function readerOf(
	name: string,
	field: ProjectionField,
	enums: EnumTexts | undefined,
): (item: object) => SortValue | null {
	switch (field.type) {
		case FieldType.Enum: {
			// An enumeration goes in the order of its options: by the number of the value, or by the
			// label.
			const byLabel = field.order === "label";
			const values = enums?.[name];
			return (item) => {
				const value = textOf((item as Record<string, unknown>)[name]);
				if (value === null) return null;
				return byLabel ? variantLabelOf(field, value, value, values) : enumRankOf(field, value);
			};
		}
		case FieldType.Text:
		case FieldType.Date:
			return (item) => textOf((item as Record<string, unknown>)[name]);
		case FieldType.Number:
			return (item) => {
				const value = (item as Record<string, unknown>)[name];
				return typeof value === "number" && !Number.isNaN(value) ? value : null;
			};
		case FieldType.Reference: {
			// A link is compared by what the person sees, its label; without one, by the key.
			const path = field.label ?? field.key;
			return (item) => {
				const value = (item as Record<string, unknown>)[name];
				if (isEmptyValue(value) || typeof value !== "object") return null;
				return textOf((value as Record<string, unknown>)[path]);
			};
		}
		default:
			throw new Error(
				`@verstat/dataset: the field "${name}" of the type "${field.type}" can't be sorted by.`,
			);
	}
}

/**
 * The places of the records of the base in the order of the keys of the sorting. The base isn't
 * rearranged: it never changes, and its places are the common language with the flags of the
 * filters and the index of the groups.
 *
 * - **No keys give `null`:** the order stays as it came, and there is nothing to rearrange.
 * - **The values are read once for a record and a key,** before the sorting, and not in each
 *   comparison: there are `log n` times more comparisons than records.
 * - **Texts are compared by the `Intl.Collator`** of the language of the interface, so a letter
 *   with a sign stands in its place of the alphabet, and not after the last one. A date is an ISO
 *   text, whose order is that of time.
 * - **Empty values stand last in either direction:** "without a customer" mustn't come first just
 *   because the direction was changed.
 * - **Equal ones keep the order** they came in.
 */
export function sortPositions(
	items: readonly object[],
	fields: AnyProjectionFields,
	sorts: readonly SortKey[],
	collator: Intl.Collator,
	/**
	 * The labels of the values of the enumerations, for an enumeration in the order of the labels.
	 */
	enums?: EnumTexts,
): Uint32Array | null {
	if (sorts.length === 0) return null;

	const keys = sorts.map((key) => {
		const field = fields[key.field];
		if (!field?.sort) {
			throw new Error(
				`@verstat/dataset: the field "${key.field}" isn't declared to be sorted by (sort: true).`,
			);
		}

		const read = readerOf(key.field, field, enums);
		const values = new Array<SortValue | null>(items.length);
		for (let index = 0; index < items.length; index++) values[index] = read(items[index]!);

		const isText =
			field.type === FieldType.Text ||
			field.type === FieldType.Reference ||
			(field.type === FieldType.Enum && field.order === "label");
		return { values, sign: key.direction === "asc" ? 1 : -1, isText };
	});

	const order = Array.from({ length: items.length }, (_, index) => index);
	order.sort((a, b) => {
		for (const key of keys) {
			const left = key.values[a] as SortValue | null;
			const right = key.values[b] as SortValue | null;

			if (left === null || right === null) {
				if (left === right) continue;
				return left === null ? 1 : -1;
			}

			const compared = key.isText
				? collator.compare(left as string, right as string)
				: left < right
					? -1
					: left > right
						? 1
						: 0;
			if (compared !== 0) return compared * key.sign;
		}
		return a - b;
	});

	return Uint32Array.from(order);
}

/**
 * The places of the visible records in the order they are shown: the order comes from the sorted
 * base, and which of them from the flags of the filters.
 *
 * The base is sorted once for a change of the keys or of the data, and this is called at every
 * press of a key in the search. The walk is linear, without comparisons of values or of records: a
 * flag is read by its place, which takes a fraction of a millisecond for 10,000 records.
 *
 * `null`, show everything in the order of the base: there is neither a sorting nor a narrowing.
 *
 * @param total how many records the base has
 * @param order the places of the base by the sorting; `null`, the order they came in
 * @param passed the flags "passed the filters" by the places of the base; `null`, everything passed
 */
export function shownPositions(
	total: number,
	order: Uint32Array | null,
	passed: Uint8Array | null,
): Uint32Array | null {
	if (passed === null) return order;
	if (passed.length !== total) {
		throw new Error(
			`@verstat/dataset: the flags of the filters were made for another set of records (${passed.length} against ${total}).`,
		);
	}

	const out = new Uint32Array(total);
	let length = 0;

	if (order === null) {
		for (let position = 0; position < total; position++) {
			if (passed[position] === 1) out[length++] = position;
		}
	} else {
		for (let at = 0; at < order.length; at++) {
			const position = order[at]!;
			if (passed[position] === 1) out[length++]! = position;
		}
	}

	return out.subarray(0, length);
}

/**
 * The next sorting after a press on the header of a column.
 *
 * The round of the presses is the direction the field starts with, the opposite one, and none. It
 * is counted here, and not by the table, so there is one rule for the headers and the panel.
 * Without Shift the column becomes the only key; with Shift it is added after the others, or goes
 * through its own round in its place.
 */
export function nextSorts(
	sorts: readonly SortKey[],
	field: string,
	first: SortDirection,
	additive: boolean,
): SortKey[] {
	const at = sorts.findIndex((key) => key.field === field);
	const only: SortKey[] = [{ field, direction: first }];

	if (at === -1) return additive ? [...sorts, { field, direction: first }] : only;
	if (!additive && sorts.length > 1) return only;

	if (sorts[at]!.direction === first) {
		return sorts.map((key, index) =>
			index === at ? { field, direction: oppositeOf(first) } : key,
		);
	}
	return sorts.filter((_, index) => index !== at);
}
