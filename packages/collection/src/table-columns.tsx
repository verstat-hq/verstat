import {
	type AnyProjectionFields,
	type EnumTexts,
	enumOptionOf,
	FieldType,
	type GroupLevel,
	GroupMode,
	isEmptyValue,
	type ProjectionField,
	type ReferenceField,
	type ReferenceListField,
	variantLabelOf,
} from "@verstat/dataset";
import { Badge, type TableColumn } from "@verstat/ui";
import { CellLines } from "./CellLines.js";
import type { AnyCellDisplays } from "./cell-display.js";

/**
 * What the cells turn values into texts by.
 *
 * The formatters are made once, where the columns are put together: `format` is called for every
 * visible row, and an `Intl` inside of it would be the most expensive thing in a scroll.
 */
export interface CellFormats {
	/** A number, with the separators of the language of the interface. */
	number: Intl.NumberFormat;
	/** A calendar date. It is counted from noon in UTC, so the zone doesn't move the day. */
	date: Intl.DateTimeFormat;
	/** A moment, the date and the time in the zone of `DateFormatterProvider`. */
	moment: Intl.DateTimeFormat;
	/** "Yes" and "No", the same words as in the filter and in the headers of the groups. */
	yes: string;
	no: string;
	/**
	 * The labels of the values of the enumerations by the name of the field, the same as in the
	 * filter and the groups.
	 */
	enums?: EnumTexts;
	/**
	 * The last line of a list with more elements than it may show: "+7 more". Without it, a number
	 * with a "+".
	 */
	more?: (count: number) => string;
	/** The ways of its own to show a value, by the names of the fields, `CellDisplay`. */
	cells?: AnyCellDisplays;
}

/**
 * The formatters of the cells for the language of the interface and the zone of
 * `DateFormatterProvider`.
 */
export function cellFormatsOf(
	language: string,
	timeZone: string,
	texts: Pick<CellFormats, "yes" | "no" | "enums" | "more" | "cells">,
): CellFormats {
	return {
		number: new Intl.NumberFormat(language),
		date: new Intl.DateTimeFormat(language, {
			day: "2-digit",
			month: "2-digit",
			year: "numeric",
			timeZone: "UTC",
		}),
		moment: new Intl.DateTimeFormat(language, {
			day: "2-digit",
			month: "2-digit",
			year: "numeric",
			hour: "2-digit",
			minute: "2-digit",
			// Twenty-four hours in every language, as `@verstat/values` writes a time.
			hourCycle: "h23",
			timeZone,
		}),
		yes: texts.yes,
		no: texts.no,
		enums: texts.enums,
		more: texts.more,
		cells: texts.cells,
	};
}

/**
 * The markup of a value of its own, `CellDisplay.render`. It isn't called for an empty value: there
 * is nothing to show, and the cell and the card stay empty, as with any field.
 */
export function ownRenderOf<TItem extends object>(
	name: string,
	formats: CellFormats,
): ((item: TItem) => React.ReactNode) | undefined {
	const render = formats.cells?.[name]?.render;
	if (!render) return undefined;
	return (item) => (isEmptyValue((item as Record<string, unknown>)[name]) ? null : render(item));
}

/**
 * The markup of a value in a cell and in a card: the field's own, `CellDisplay.render`, or a badge for a
 * value of an enumeration whose option has a tone, `buildEnumOptions` of the kit. A field with a way of
 * its own in `cells`, even if only a text, has no badge. Without markup, the text.
 */
export function valueRenderOf<TItem extends object>(
	name: string,
	field: ProjectionField,
	formats: CellFormats,
	/** The badge of a card is as high as its line, 20 px: the height of a card is counted by lines. */
	badgeClassName?: string,
): ((item: TItem) => React.ReactNode) | undefined {
	if (formats.cells?.[name]) return ownRenderOf<TItem>(name, formats);

	const values = formats.enums?.[name];
	// The plain labels have no tones, and need no markup of every cell.
	if (field.type !== FieldType.Enum || !(values?.optionsByValue instanceof Map)) return undefined;

	return (item) => {
		const value = (item as Record<string, unknown>)[name];
		if (isEmptyValue(value)) return null;
		const label = variantLabelOf(field, String(value), value, values);
		const option = enumOptionOf(values, String(value));
		// The table and the card cut off a text of their own only: this one is markup to them.
		if (!option?.tone) return <span className="min-w-0 truncate">{label}</span>;
		return <Badge label={label} icon={option.icon} tone={option.tone} className={badgeClassName} />;
	};
}

/** "+N" without a translation, when no text was given for the line past the most. */
function plainMore(count: number): string {
	return `+${count}`;
}

/** The width of a field that the description doesn't have, in px. */
const DEFAULT_WIDTH = 150;

/** A calendar date without a time, `YYYY-MM-DD`. Any other text of a date is a moment. */
const PLAIN_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * The label of a link, by the rule of the filter and the groups. Without a key there is no link.
 */
function referenceText(field: ReferenceField | ReferenceListField, value: unknown): string {
	if (typeof value !== "object" || value === null) return "";
	const key = (value as Record<string, unknown>)[field.key];
	if (key === null || key === undefined) return "";
	return variantLabelOf(field, String(key), value);
}

/**
 * The labels of the elements of a list of links in the order of the record; an element without a
 * key is left out. By them a cell of the table and a card of the list put each element on a line of
 * its own.
 */
export function listLabelsOf(name: string, field: ReferenceListField): (item: object) => string[] {
	return (item) => {
		const list = (item as Record<string, unknown>)[name];
		if (!Array.isArray(list)) return [];

		const labels: string[] = [];
		for (const element of list) {
			const text = referenceText(field, element);
			if (text !== "") labels.push(text);
		}
		return labels;
	};
}

/**
 * The lines of a list of links with the most that the field may have, `maxLines`: with more
 * elements, the first ones, one less than that, and "+N" as the last line. Without the most, all
 * the elements. A cell of the table and a card of the list draw them; the hint of a cell and the
 * search still see all the labels.
 */
export function shownLinesOf(
	labels: readonly string[],
	maxLines: number | null,
	more: (count: number) => string,
): readonly string[] {
	if (maxLines === null || maxLines < 1 || labels.length <= maxLines) return labels;
	const kept = Math.max(0, maxLines - 1);
	return [...labels.slice(0, kept), more(labels.length - kept)];
}

/**
 * The text of a cell by the type of the field. An empty value is an empty cell: there is no dash,
 * the emptiness is seen as it is. The value stands by the same text in the card of a list, which
 * puts a dash for an empty one by itself.
 */
export function cellTextOf(
	name: string,
	field: ProjectionField,
	formats: CellFormats,
): (item: object) => string {
	const fieldValue = (item: object): unknown => (item as Record<string, unknown>)[name];

	const own = formats.cells?.[name]?.format;
	if (own) {
		return (item) => {
			const value = fieldValue(item);
			return isEmptyValue(value) ? "" : own(value);
		};
	}

	switch (field.type) {
		case FieldType.Text:
			return (item) => {
				const value = fieldValue(item);
				return isEmptyValue(value) ? "" : String(value);
			};

		// The label of a value, the same as that of an option of the filter and of a group.
		case FieldType.Enum: {
			const values = formats.enums?.[name];
			return (item) => {
				const value = fieldValue(item);
				return isEmptyValue(value) ? "" : variantLabelOf(field, String(value), value, values);
			};
		}

		case FieldType.Number:
			return (item) => {
				const value = fieldValue(item);
				return typeof value === "number" && !Number.isNaN(value)
					? formats.number.format(value)
					: "";
			};

		case FieldType.Date:
			return (item) => {
				const value = fieldValue(item);
				if (typeof value !== "string" || value === "") return "";

				const day = PLAIN_DATE.exec(value);
				if (day) {
					const [, year, month, date] = day;
					return formats.date.format(
						new Date(Date.UTC(Number(year), Number(month) - 1, Number(date), 12)),
					);
				}
				const moment = new Date(value);
				return Number.isNaN(moment.getTime()) ? "" : formats.moment.format(moment);
			};

		// As in the filter of yes or no: everything that isn't `true` is "no"; without an answer it is
		// empty.
		case FieldType.Boolean:
			return (item) => {
				const value = fieldValue(item);
				if (isEmptyValue(value)) return "";
				return value === true ? formats.yes : formats.no;
			};

		case FieldType.Reference:
			return (item) => referenceText(field, fieldValue(item));

		// As a text, separated by commas: by it the table hints at a cell that is cut off. The cell
		// itself draws the elements each on a line of its own, `CellLines`.
		case FieldType.ReferenceList: {
			const labelsOf = listLabelsOf(name, field);
			return (item) => labelsOf(item).join(", ");
		}
	}
}

/**
 * The columns of a table out of the description of the fields of a collection.
 *
 * - **The columns are all the described fields, in the order of the description.**
 * - **The header is the label of the field.** Without one it is refused, as with the filters: the
 *   name of a field in a header would look as if it worked.
 * - **The place comes from the layout of the field,** `layout`: the width, the share, the least,
 *   the alignment, the pinning. Without a width it is 150 px; a number without an alignment stands
 *   at the right edge.
 * - **The header can be pressed when the field sorts;** the consumer sorts.
 * - **The text of a cell goes by the type of the field:** a link is its label, yes or no a word, a
 *   date a day, a moment a day and a time in the zone of the screen, a number with its separators.
 * - **A value of an enumeration is a badge when its option has a tone,** `valueRenderOf`.
 * - **A list of links has each element on a line of its own:** a record has as many lines as
 *   elements, and the hint of a cell that is cut off has all the labels, separated by commas.
 */
export function tableColumnsOf<TItem extends object>(
	fields: AnyProjectionFields,
	labels: Readonly<Record<string, string>>,
	formats: CellFormats,
): TableColumn<TItem>[] {
	const columns: TableColumn<TItem>[] = [];

	for (const [name, field] of Object.entries(fields)) {
		if (!field) continue;

		const header = labels[name];
		if (header === undefined) {
			throw new Error(
				`@verstat/collection: the table has no label for the column "${name}". Add it to the labels of the fields (fieldLabels).`,
			);
		}

		const { width, grow, minWidth, align, pinned } = field.layout;
		const base = {
			key: name,
			header,
			width: width ?? DEFAULT_WIDTH,
			grow,
			minWidth,
			align: align ?? (field.type === FieldType.Number ? "end" : undefined),
			pinned,
			sortable: field.sort,
			format: cellTextOf(name, field, formats),
		};

		if (field.type === FieldType.ReferenceList) {
			const labelsOf = listLabelsOf(name, field);
			const more = formats.more ?? plainMore;
			const linesOf = (item: TItem): readonly string[] =>
				shownLinesOf(labelsOf(item), field.maxLines, more);
			columns.push({
				...base,
				lines: (item) => Math.max(1, linesOf(item).length),
				render: (item) => <CellLines lines={linesOf(item)} />,
			});
			continue;
		}

		const render = valueRenderOf<TItem>(name, field, formats);
		columns.push(render ? { ...base, render } : base);
	}

	return columns;
}

/**
 * The columns of the table as the records are grouped now. The column of a field that they are
 * grouped by is hidden as its description says, `hideWhenGrouped`: always, only in the mode of a
 * combination, or never. The manager puts the settings of the table together, and the shell keeps
 * the levels of the grouping, so the columns are narrowed here, and not in the manager. With
 * nothing to hide they are the same columns by the same reference.
 */
export function columnsWhileGrouped<TItem>(
	columns: readonly TableColumn<TItem>[],
	fields: AnyProjectionFields,
	levels: readonly GroupLevel[],
): readonly TableColumn<TItem>[] {
	const hidden = new Set<string>();
	for (const level of levels) {
		const rule = fields[level.field]?.hideWhenGrouped;
		if (rule === "always" || (rule === "combined" && level.mode === GroupMode.Combined)) {
			hidden.add(level.field);
		}
	}
	return hidden.size === 0 ? columns : columns.filter((column) => !hidden.has(column.key));
}
