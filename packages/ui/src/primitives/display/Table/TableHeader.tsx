import { ArrowDown, ArrowUp } from "lucide-react";
import { memo } from "react";
import { pressable } from "../../../press/index.js";
import { cn } from "../../../utils/cn.js";
import { ALIGN_CLASS, type Pinning, pinStyle } from "./cell-style.js";
import { gridTrackOf } from "./column-window.js";
import { MENU_COLUMN_KEY } from "./menu-column.js";
import type { TableColumn, TableSort } from "./types.js";

export interface TableHeaderProps<TRow> {
	/** The columns in the order they are shown. */
	columns: readonly TableColumn<TRow>[];
	/** Which of them to draw: the same as in the rows. */
	positions: readonly number[];
	pinning: Pinning;
	/** Where the empty space stands: before the columns pinned to the right. */
	fillerAt: number;
	sort: readonly TableSort[] | undefined;
	onSortRequest: ((column: string, options: { additive: boolean }) => void) | undefined;
	/** The offset from the top the header sticks to, px: under what lies on top. */
	stickyTop: number;
}

/**
 * The header of the table: a row on the same grid of columns, stuck to the top of
 * the area.
 *
 * The consumer sorts: the header shows what it was given — the arrow of the
 * direction and, when there is more than one key, the place of the column in the
 * sort — and reports a press, together with whether it was with Shift.
 */
function TableHeaderInner<TRow>({
	columns,
	positions,
	pinning,
	fillerAt,
	sort,
	onSortRequest,
	stickyTop,
}: TableHeaderProps<TRow>): React.ReactElement {
	const showPriority = (sort?.length ?? 0) > 1;

	const cells: React.ReactNode[] = positions.map((position) => {
		const column = columns[position]!;
		const sortIndex = sort?.findIndex((entry) => entry.column === column.key) ?? -1;
		const direction = sortIndex >= 0 ? sort?.[sortIndex]?.direction : undefined;
		// A screen reader knows of only one sorted column: the main one.
		const ariaSort =
			sortIndex === 0 ? (direction === "asc" ? "ascending" : "descending") : undefined;
		const Arrow = direction === "asc" ? ArrowUp : ArrowDown;
		const align = ALIGN_CLASS[column.align ?? "start"];

		const label = (
			<>
				<span className={column.key === MENU_COLUMN_KEY ? "sr-only" : "truncate"}>
					{column.header}
				</span>
				{direction && (
					<span className="flex shrink-0 items-center text-primary">
						<Arrow aria-hidden className="size-3.5" />
						{showPriority && <span className="text-counter">{sortIndex + 1}</span>}
					</span>
				)}
			</>
		);

		return (
			// biome-ignore lint/a11y/useSemanticElements: divs with roles, since the rows are positioned absolutely, which the layout of a table can't do
			// biome-ignore lint/a11y/useFocusableInteractive: the button of sorting inside takes the focus, not the header itself
			<div
				key={column.key}
				role="columnheader"
				aria-colindex={position + 1}
				aria-sort={ariaSort}
				className="flex min-w-0 items-stretch border-outline-variant border-b bg-surface-container-low"
				style={{
					...pinStyle(position, pinning),
					gridColumnStart: gridTrackOf(position, fillerAt),
					gridRowStart: 1,
				}}
			>
				{column.sortable && onSortRequest ? (
					<button
						type="button"
						{...pressable("item")}
						className={cn(
							"flex min-w-0 flex-1 items-center gap-1 font-semibold text-on-surface-variant text-caption hover:text-on-surface",
							align,
						)}
						style={{ paddingInline: "var(--vt-px)" }}
						onClick={(event) => onSortRequest(column.key, { additive: event.shiftKey })}
					>
						{label}
					</button>
				) : (
					<div
						className={cn(
							"flex min-w-0 flex-1 select-none items-center gap-1 font-semibold text-on-surface-variant text-caption",
							align,
						)}
						style={{ paddingInline: "var(--vt-px)" }}
					>
						{label}
					</div>
				)}
			</div>
		);
	});
	cells.push(
		<div
			key="filler"
			aria-hidden
			className="border-outline-variant border-b bg-surface-container-low"
			style={{ gridColumnStart: fillerAt + 1, gridRowStart: 1 }}
		/>,
	);

	return (
		// biome-ignore lint/a11y/useSemanticElements: divs with roles, since the rows are positioned absolutely, which the layout of a table can't do
		// biome-ignore lint/a11y/useFocusableInteractive: the row of the header is not selected: the focus is on the buttons of sorting
		<div
			role="row"
			aria-rowindex={1}
			className="sticky z-20 grid"
			style={{
				top: stickyTop,
				height: "var(--vt-head)",
				width: "var(--vt-row-w)",
				gridTemplateColumns: "var(--vt-cols)",
			}}
		>
			{cells}
		</div>
	);
}

export const TableHeader = memo(TableHeaderInner) as typeof TableHeaderInner;
