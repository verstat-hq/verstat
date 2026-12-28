import { memo } from "react";
import { pressable } from "../../../press/index.js";
import { cn } from "../../../utils/cn.js";
import { RowHighlightLayer } from "../virtual/row-highlight.js";
import { ALIGN_CLASS, linesOf, type Pinning, pinStyle } from "./cell-style.js";
import { gridTrackOf } from "./column-window.js";
import { MENU_COLUMN_KEY, RowMenuButton } from "./menu-column.js";
import type { TableColumn } from "./types.js";

export interface TableRowProps<TRow> {
	row: TRow;
	/** The place in the sequence: for the delegated click and the screen reader. */
	index: number;
	top: number;
	height: number;
	/** The columns in the order they are shown. */
	columns: readonly TableColumn<TRow>[];
	/** Which of them to draw: the pinned ones and the window of columns; a new array when the window moves. */
	positions: readonly number[];
	pinning: Pinning;
	fillerAt: number;
	isActive: boolean;
	/** A press on the row does something: the row answers it. */
	isClickable: boolean;
	/** The number of the row's highlight, when it was gone to (`scrollToKey` with `highlight`); `null`: not highlighted. */
	highlightRun: number | null;
	onHighlightDone: (run: number) => void;
	/** The level of the row in the tree of groups, for the screen reader: 1 without groups. */
	level: number;
	/** The row gets the table's tab stop: it is the current one for the keyboard. */
	focusable: boolean;
	/** What the button of the row's menu is called: whose menu it is. The function has to stay the same. */
	menuNameOf: (row: TRow) => string;
}

/**
 * A row of the table.
 *
 * It is rerendered only when something it depends on changed: the object of the
 * record, the columns, the window of columns, the pinning, the position or the
 * highlight. The widths and the paddings are CSS variables on the root: changing
 * them doesn't touch the row.
 *
 * Only the columns from `positions` are drawn; each cell stands in its column of
 * the grid explicitly, so the tracks of the invisible columns are empty but keep
 * their place. The line of the grid is given too: the filler comes last in the
 * markup, and before a column pinned to the end the browser would put it a line below.
 */
function TableRowInner<TRow>({
	row,
	index,
	top,
	height,
	columns,
	positions,
	pinning,
	fillerAt,
	isActive,
	isClickable,
	highlightRun,
	onHighlightDone,
	level,
	focusable,
	menuNameOf,
}: TableRowProps<TRow>): React.ReactElement {
	const cells: React.ReactNode[] = positions.map((position) => {
		const column = columns[position]!;
		const isMenu = column.key === MENU_COLUMN_KEY;
		return (
			// biome-ignore lint/a11y/useSemanticElements: divs with roles, since the rows are positioned absolutely, which the layout of a table can't do
			// biome-ignore lint/a11y/useFocusableInteractive: the focus lives on the row, not on the cell: the keyboard goes by rows
			<div
				key={column.key}
				role="gridcell"
				aria-colindex={position + 1}
				data-vt-col={position}
				className={cn(
					"flex min-w-0 items-center overflow-hidden border-outline-variant border-b bg-surface text-on-surface text-body",
					"group-hover/row:bg-surface-hover group-data-[active=true]/row:bg-surface-selected",
					ALIGN_CLASS[column.align ?? "start"],
					// A column of sums is compared digit under digit, with its totals.
					column.align === "end" && "tabular-nums",
				)}
				style={{
					...pinStyle(position, pinning),
					gridColumnStart: gridTrackOf(position, fillerAt),
					gridRowStart: 1,
					paddingInline: isMenu ? undefined : "var(--vt-px)",
				}}
			>
				{isMenu ? (
					<RowMenuButton label={menuNameOf(row)} focusable={focusable} />
				) : (
					cellContent(column, row)
				)}
			</div>
		);
	});
	cells.push(
		<div
			key="filler"
			aria-hidden
			className="border-outline-variant border-b bg-surface group-hover/row:bg-surface-hover group-data-[active=true]/row:bg-surface-selected"
			style={{ gridColumnStart: fillerAt + 1, gridRowStart: 1 }}
		/>,
	);

	return (
		// biome-ignore lint/a11y/useSemanticElements: divs with roles, since the rows are positioned absolutely, which the layout of a table can't do
		<div
			{...(isClickable && pressable("item"))}
			role="row"
			tabIndex={focusable ? 0 : -1}
			aria-rowindex={index + 2}
			aria-level={level}
			data-vt-index={index}
			data-active={isActive}
			className="group/row absolute left-0 grid"
			style={{ top, height, width: "var(--vt-row-w)", gridTemplateColumns: "var(--vt-cols)" }}
		>
			{cells}
			{highlightRun !== null && (
				<RowHighlightLayer key={highlightRun} run={highlightRun} onDone={onHighlightDone} />
			)}
		</div>
	);
}

export const TableRow = memo(TableRowInner) as typeof TableRowInner;

/**
 * The content of a cell: its own markup, the text from the consumer, or the field
 * of the record as it is.
 *
 * Text is put as a text node without a component and clipped to the lines it is
 * given: one line with an ellipsis in the line, several by the number of lines.
 */
function cellContent<TRow>(column: TableColumn<TRow>, row: TRow): React.ReactNode {
	if (column.render) return column.render(row);

	const value = column.format ? column.format(row) : (row as Record<string, unknown>)[column.key];
	if (value === null || value === undefined || value === "") return null;

	const lines = linesOf(column, row);
	if (lines === 1) {
		return (
			<span className="truncate" style={{ lineHeight: "var(--vt-line)" }}>
				{String(value)}
			</span>
		);
	}
	return (
		<span
			className="overflow-hidden break-words"
			style={{
				display: "-webkit-box",
				WebkitBoxOrient: "vertical",
				WebkitLineClamp: lines,
				lineHeight: "var(--vt-line)",
			}}
		>
			{String(value)}
		</span>
	);
}
