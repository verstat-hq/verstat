import { cn } from "../../../utils/cn.js";
import { Skeleton, SkeletonGroup } from "../Skeleton/index.js";
import { ALIGN_CLASS, isPinned, type Pinning, pinStyle } from "./cell-style.js";
import { gridTrackOf } from "./column-window.js";
import { MENU_COLUMN_KEY } from "./menu-column.js";
import type { TableColumn } from "./types.js";

/** Enough for an area 1400 px high in the closest density; what doesn't fit is cut. */
const ROWS = 40;

/** How much of its column a block takes, by turns: the values of records aren't of one length. */
const SHARES = [0.72, 0.5, 0.86, 0.6, 0.78, 0.44, 0.66] as const;

export interface TableSkeletonProps<TRow> {
	/** The height of a row of one line, px. */
	height: number;
	/** The columns in the order they are shown. */
	columns: readonly TableColumn<TRow>[];
	/** Which of them to draw: the same as in the rows. */
	positions: readonly number[];
	pinning: Pinning;
	/** Where the empty space stands: before the columns pinned to the right. */
	fillerAt: number;
}

/**
 * The rows of the first load. The header stands, and each block stands where the text of its column
 * will: at its edge, in a row of the same height. As many as the area shows, paler downwards: how
 * many records will come isn't known, and the skeleton doesn't promise it.
 */
export function TableSkeleton<TRow>({
	height,
	columns,
	positions,
	pinning,
	fillerAt,
}: TableSkeletonProps<TRow>): React.ReactElement {
	return (
		// It takes what is left of the area, and never makes the area scroll. `clip`, not `hidden`: the
		// blocks of a pinned column stick to the area of the table, under their header.
		<SkeletonGroup fade className="min-h-60 flex-[1_1_0] overflow-clip">
			{Array.from({ length: ROWS }, (_, row) => (
				<div
					// biome-ignore lint/suspicious/noArrayIndexKey: the placeholders are never reordered
					key={row}
					className="grid border-outline-variant border-b text-body"
					style={{ height, gridTemplateColumns: "var(--vt-cols)" }}
				>
					{positions.map((position) => {
						const column = columns[position]!;
						if (column.key === MENU_COLUMN_KEY) return null;
						const share = SHARES[(row * 3 + position * 2) % SHARES.length]!;
						return (
							<div
								key={column.key}
								className={cn(
									"flex items-center",
									ALIGN_CLASS[column.align ?? "start"],
									isPinned(position, pinning) && "bg-surface",
								)}
								style={{
									...pinStyle(position, pinning),
									gridColumnStart: gridTrackOf(position, fillerAt),
									gridRowStart: 1,
									paddingInline: "var(--vt-px)",
								}}
							>
								<Skeleton style={{ width: `${share * 100}%` }} />
							</div>
						);
					})}
				</div>
			))}
		</SkeletonGroup>
	);
}
