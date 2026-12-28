import { type AnyProjectionFields, FieldType } from "@verstat/dataset";
import {
	type CellFormats,
	cellTextOf,
	listLabelsOf,
	shownLinesOf,
	valueRenderOf,
} from "./table-columns.js";

/**
 * A line of the card of a list, one field of a record: the label, and the value as lines of text.
 */
export interface CardField<TItem> {
	/** The name of the field in the description. */
	readonly key: string;
	/** The label of the field, the same as of a column, a filter and a group. */
	readonly label: string;
	/**
	 * The value as lines of text, the same text as in a cell of the table. A list of links has a line
	 * for each element, any other value one, and an empty one none.
	 */
	readonly text: (item: TItem) => readonly string[];
	/**
	 * How many lines the value takes, for the height of the card before it is drawn. An empty one
	 * takes one. The text isn't put together for it: the list asks the height of every record of the
	 * set, and not only of the visible ones.
	 */
	readonly lines: (item: TItem) => number;
	/**
	 * The markup of the value of its own, the same as in a cell of the table. Without it, the text.
	 */
	readonly render?: (item: TItem) => React.ReactNode;
}

const NO_TEXT: readonly string[] = [];

const ONE_LINE = (): number => 1;

/**
 * The lines of the card of a list out of the description of the fields, in the same way as the
 * columns of a table. A card needs a label and a text, and neither the widths nor the pinning.
 *
 * - **The lines are all the described fields, in the order of the description,** as the columns
 *   are.
 * - **The label is the label of the field.** Without one it is refused, as with the columns.
 * - **The text is the same as in a cell of the table,** `cellTextOf`: one value reads alike in the
 *   table of a wide screen and in the card of a phone.
 * - **A list of links has each element on a line of its own,** as in a cell.
 */
export function cardFieldsOf<TItem extends object>(
	fields: AnyProjectionFields,
	labels: Readonly<Record<string, string>>,
	formats: CellFormats,
): CardField<TItem>[] {
	const cardFields: CardField<TItem>[] = [];

	for (const [name, field] of Object.entries(fields)) {
		if (!field) continue;

		const label = labels[name];
		if (label === undefined) {
			throw new Error(
				`@verstat/collection: the card has no label for the field "${name}". Add it to the labels of the fields (fieldLabels).`,
			);
		}

		if (field.type === FieldType.ReferenceList) {
			const labelsOf = listLabelsOf(name, field);
			const more = formats.more ?? ((count: number) => `+${count}`);
			// The most lines of the field, the same as in a cell of the table.
			const linesOf = (item: TItem): string[] => [
				...shownLinesOf(labelsOf(item), field.maxLines, more),
			];
			cardFields.push({
				key: name,
				label,
				text: linesOf,
				lines: (item) => Math.max(1, linesOf(item).length),
			});
			continue;
		}

		const textOf = cellTextOf(name, field, formats);
		cardFields.push({
			key: name,
			label,
			text: (item) => {
				const text = textOf(item);
				return text === "" ? NO_TEXT : [text];
			},
			lines: ONE_LINE,
			render: valueRenderOf<TItem>(name, field, formats, "h-5"),
		});
	}

	return cardFields;
}
