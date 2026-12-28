import type { ReferenceListField } from "@verstat/dataset";

/**
 * A way of its own to show one field, where the usual one of its type isn't enough: a sum has no
 * currency, a status wants to be a badge.
 *
 * It works wherever the value of a record stands: in a cell of the table and in the common card of
 * a phone. It doesn't touch the filters, the groups and the search: those have the labels of
 * options.
 */
export interface CellDisplay<TItem, TValue = unknown> {
	/**
	 * The value as a text: `(total) => formatMoney(total, …)`. The totals of the field are written by
	 * it too, in the line "Total" and in the groups. It isn't called for an empty value.
	 */
	format?: (value: TValue) => string;
	/**
	 * The value as markup: `(order) => <Badge … />`. There is one line for it, and nothing wraps. The
	 * text of the field stays `format`, or the usual one of the type: the hint of a cell that is cut
	 * off reads it. It isn't called for an empty value.
	 */
	render?: (item: TItem) => React.ReactNode;
}

/**
 * The ways to show the fields of a collection, by the names of the described fields. A list of
 * links has none: the height of a row is counted by its elements, and there is one way to show it.
 */
export type CellDisplays<TFields, TItem> = string extends keyof TFields
	? AnyCellDisplays
	: {
			readonly [K in keyof TFields & keyof TItem as NonNullable<
				TFields[K]
			> extends ReferenceListField
				? never
				: K]?: CellDisplay<TItem, NonNullable<TItem[K]>>;
		};

/** The same without the exact types: the columns, the card and the totals use it. */
// biome-ignore lint/suspicious/noExplicitAny: the record and the value differ from field to field, and the exact type was checked at the input of the manager
export type AnyCellDisplays = Readonly<Partial<Record<string, CellDisplay<any, any>>>>;
