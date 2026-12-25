import { memo } from "react";
import { cn } from "../../../utils/cn.js";
import { ALIGN_CLASS, isPinned, type Pinning, pinStyle } from "./cell-style.js";
import { gridTrackOf } from "./column-window.js";
import type { TableColumn, TableTotals } from "./types.js";

export interface TableTotalsRowProps<TRow> {
	totals: TableTotals;
	/** The label of the row, such as "Total". */
	label: string;
	/** At which position the label stands; `null`: there is no label, a total stands in its place. */
	labelAt: number | null;
	/** The columns in the order they are shown: the same as the rows'. */
	columns: readonly TableColumn<TRow>[];
	/** Which of them to draw: the same as the rows'. */
	positions: readonly number[];
	pinning: Pinning;
	fillerAt: number;
	height: number;
	/** The number of the row for the screen reader, from one. */
	rowIndex: number;
	/** How much of the area under the row is covered by what lies on top, px: the ground of the row fills it. */
	coveredBelow: number;
}

/**
 * The bottom row of totals, "Total": on the same grid of columns, stuck to the
 * bottom of the area.
 *
 * It stands after the body in the flow and is pressed to the bottom even when
 * there are few rows: the table always takes the whole height, and the totals
 * don't jump. The consumer counts the totals; the row puts the ready text under
 * their columns.
 *
 * Where something lies on top of the bottom of the area, such as a toolbar, the
 * totals stand above it, and the ground of the row goes on under it to the edge:
 * otherwise the rows would show again below their totals.
 */
function TableTotalsRowInner<TRow>({
	totals,
	label,
	labelAt,
	columns,
	positions,
	pinning,
	fillerAt,
	height,
	rowIndex,
	coveredBelow,
}: TableTotalsRowProps<TRow>): React.ReactElement {
	const cells: React.ReactNode[] = [];
	for (const position of positions) {
		const column = columns[position]!;
		const isLabel = position === labelAt;
		const text = isLabel ? label : totals[column.key];
		if (text === null || text === undefined || text === "") continue;
		cells.push(
			// biome-ignore lint/a11y/useSemanticElements: divs with roles, since the rows are positioned absolutely, which the layout of a table can't do
			// biome-ignore lint/a11y/useFocusableInteractive: the row of totals is not selected
			<div
				key={column.key}
				role="gridcell"
				aria-colindex={position + 1}
				className={cn(
					"flex min-w-0 items-center overflow-hidden font-semibold text-body tabular-nums",
					isLabel ? "justify-start text-on-surface-variant" : "text-on-surface",
					!isLabel && ALIGN_CLASS[column.align ?? "start"],
					// It covers the ground of the row, so it draws the line of the row over itself.
					isPinned(position, pinning) && "border-outline-variant border-t bg-surface-container-low",
				)}
				style={{
					...pinStyle(position, pinning),
					gridColumnStart: gridTrackOf(position, fillerAt),
					gridRow: 1,
					paddingInline: "var(--vt-px)",
				}}
			>
				<span className="truncate">{text}</span>
			</div>,
		);
	}

	return (
		// biome-ignore lint/a11y/useSemanticElements: divs with roles, since the rows are positioned absolutely, which the layout of a table can't do
		// biome-ignore lint/a11y/useFocusableInteractive: the row of totals is not selected
		<div
			role="row"
			aria-rowindex={rowIndex}
			className="sticky z-20 mt-auto grid"
			style={{
				bottom: 0,
				height: height + coveredBelow,
				width: "var(--vt-row-w)",
				gridTemplateColumns: "var(--vt-cols)",
				gridTemplateRows: `${height}px`,
			}}
		>
			<div
				aria-hidden
				className="border-outline-variant border-t bg-surface-container-low"
				style={{ gridColumn: "1 / -1", gridRow: 1, height: height + coveredBelow }}
			/>
			{cells}
		</div>
	);
}

export const TableTotalsRow = memo(TableTotalsRowInner) as typeof TableTotalsRowInner;
