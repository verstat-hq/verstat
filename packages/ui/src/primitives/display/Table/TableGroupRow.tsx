import { useTranslation } from "@verstat/i18n";
import { ChevronDown, ChevronRight } from "lucide-react";
import { memo } from "react";
import { pressable } from "../../../press/index.js";
import { cn } from "../../../utils/cn.js";
import type { RowGroup } from "../virtual/types.js";
import { ALIGN_CLASS, isPinned, type Pinning, pinStyle } from "./cell-style.js";
import { gridTrackOf } from "./column-window.js";
import type { TableColumn, TableTotals } from "./types.js";

export interface TableGroupRowProps<TRow, THeader> {
	group: RowGroup<THeader>;
	index: number;
	/** Where the header stands in the body, px; of a sticky copy, where its section does. */
	top: number;
	/** The height of the label, the first floor, px. */
	labelHeight: number;
	/** The height of the second floor, with the totals, px; 0: there is no such floor. */
	totalsHeight: number;
	collapsed: boolean;
	/** Whether the group collapses: whether the consumer has a handler. */
	toggleable: boolean;
	/** The header gets the table's tab stop: it is the current one for the keyboard. */
	focusable: boolean;
	content: React.ReactNode;
	/**
	 * A sticky copy of the header, in the stack of the current groups under the
	 * header of the table, at this offset from the top, px. The copy only shows and
	 * can be pressed: the screen reader and the keyboard get the real header.
	 */
	stickyTop?: number;
	/**
	 * The height of the section of a sticky copy, px: the copy sticks inside it, and at its end the
	 * header of the next group pushes the copy out.
	 */
	sectionHeight?: number;
	/** The label stands in the column of the group — the first in the order of showing — rather than across the whole width. */
	inColumn: boolean;
	/** The totals of the group by the key of a column; `null`: there are no totals. */
	totals: TableTotals | null;
	/** The columns in the order they are shown: the same as the rows'. */
	columns: readonly TableColumn<TRow>[];
	/** Which of them to draw: the same as the rows'. */
	positions: readonly number[];
	pinning: Pinning;
	fillerAt: number;
}

/** The indent per level of nesting, px. */
const INDENT = 16;

/**
 * The row of the header of a group.
 *
 * It lies on the same grid of columns as the rows of data: the totals of the group
 * stand under their columns. The label is in one of two places (`groupDisplay` of
 * the table):
 *
 * - **across the whole width**, as the first floor; the totals are then the second
 *   floor under it, and where the columns with totals stand doesn't get in the
 *   way of the label;
 * - **in the column of the group**, the first one, stuck to the left; the totals
 *   in the same row.
 *
 * The label sticks to the left edge and stays visible when scrolling sideways. The
 * table draws the indent by level, the arrow and the area to press; the consumer
 * gives the content.
 */
function TableGroupRowInner<TRow, THeader>({
	group,
	index,
	top,
	labelHeight,
	totalsHeight,
	collapsed,
	toggleable,
	focusable,
	content,
	stickyTop,
	sectionHeight,
	inColumn,
	totals,
	columns,
	positions,
	pinning,
	fillerAt,
}: TableGroupRowProps<TRow, THeader>): React.ReactElement {
	const { t } = useTranslation("ui");
	const Chevron = collapsed ? ChevronRight : ChevronDown;
	const sticky = stickyTop !== undefined;
	const totalsRow = inColumn ? 1 : 2;

	const cells: React.ReactNode[] = [];
	if (totals) {
		for (const position of positions) {
			if (inColumn && position === 0) continue;
			const column = columns[position]!;
			const text = totals[column.key];
			if (text === null || text === undefined || text === "") continue;
			cells.push(
				// biome-ignore lint/a11y/useSemanticElements: divs with roles, since the rows are positioned absolutely, which the layout of a table can't do
				// biome-ignore lint/a11y/useFocusableInteractive: the focus lives on the row, not on the cell
				<div
					key={column.key}
					role="gridcell"
					aria-colindex={position + 1}
					className={cn(
						"flex min-w-0 items-center overflow-hidden font-semibold text-on-surface text-sm tabular-nums",
						ALIGN_CLASS[column.align ?? "start"],
						isPinned(position, pinning) && "bg-surface-container-lowest",
					)}
					style={{
						...pinStyle(position, pinning),
						gridColumnStart: gridTrackOf(position, fillerAt),
						gridRow: totalsRow,
						paddingInline: "var(--vt-px)",
					}}
				>
					<span className="truncate">{text}</span>
				</div>,
			);
		}
	}

	const row = (
		// biome-ignore lint/a11y/useSemanticElements: divs with roles, since the rows are positioned absolutely, which the layout of a table can't do
		<div
			{...(toggleable && pressable("item"))}
			role="row"
			tabIndex={sticky ? undefined : focusable ? 0 : -1}
			aria-hidden={sticky || undefined}
			aria-rowindex={sticky ? undefined : index + 2}
			aria-level={sticky ? undefined : group.depth + 1}
			aria-expanded={!sticky && toggleable ? !collapsed : undefined}
			data-vt-index={index}
			className={cn(
				"left-0 grid focus-visible:outline-2 focus-visible:outline-primary focus-visible:-outline-offset-2",
				sticky ? "pointer-events-auto sticky" : "absolute",
				toggleable && "cursor-pointer",
			)}
			style={{
				...(sticky ? { top: stickyTop } : { top }),
				height: labelHeight + totalsHeight,
				width: "var(--vt-row-w)",
				gridTemplateColumns: "var(--vt-cols)",
				gridTemplateRows:
					totalsHeight > 0 ? `${labelHeight}px ${totalsHeight}px` : `${labelHeight}px`,
			}}
		>
			{/* The background and the bottom border: one layer for both floors. */}
			<div
				aria-hidden
				className="border-outline-variant border-b bg-surface-container-lowest"
				style={{ gridColumn: "1 / -1", gridRow: "1 / -1" }}
			/>
			{/* biome-ignore lint/a11y/useSemanticElements: divs with roles, since the rows are positioned absolutely, which the layout of a table can't do */}
			{/* biome-ignore lint/a11y/useFocusableInteractive: the focus lives on the row, not on the cell */}
			<div
				role="gridcell"
				// The label is clipped only in the column of the group: across the whole width,
				// `overflow` would make the cell a scroll area, and the label would stop
				// sticking to the edge of the table.
				className={cn(
					"flex min-w-0 items-center",
					inColumn && "overflow-hidden bg-surface-container-lowest",
				)}
				style={
					inColumn
						? { ...pinStyle(0, pinning), gridColumnStart: gridTrackOf(0, fillerAt), gridRow: 1 }
						: { gridColumn: "1 / -1", gridRow: 1 }
				}
			>
				<div
					className={cn(
						"sticky left-0 flex min-w-0 items-center gap-1 font-semibold text-on-surface text-sm",
						// The caption is what is pressed to fold the group; the totals beside it are data.
						toggleable && "select-none",
					)}
					style={{
						paddingLeft: `calc(var(--vt-px) + ${group.depth * INDENT}px)`,
						paddingRight: "var(--vt-px)",
					}}
				>
					{toggleable && (
						<span
							role="img"
							aria-label={collapsed ? t("records.expandGroup") : t("records.collapseGroup")}
							className="flex shrink-0 items-center text-on-surface-variant"
						>
							<Chevron aria-hidden className="size-4" />
						</span>
					)}
					{content}
				</div>
			</div>
			{cells}
		</div>
	);
	if (!sticky) return row;

	return (
		// The section lies over the rows of its group, and only the copy in it takes the pointer.
		<div
			className="pointer-events-none absolute left-0 z-10"
			style={{ top, height: sectionHeight, width: "var(--vt-row-w)" }}
		>
			{row}
		</div>
	);
}

export const TableGroupRow = memo(TableGroupRowInner) as typeof TableGroupRowInner;
