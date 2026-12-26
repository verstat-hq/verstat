import type { CSSProperties } from "react";
import type { TableColumn } from "./types.js";

/** The horizontal alignment of the content of a cell. */
export const ALIGN_CLASS: Record<"start" | "center" | "end", string> = {
	start: "justify-start text-left",
	center: "justify-center text-center",
	end: "justify-end text-right",
};

/** How the cell of the column at the position `position` in the order of showing sticks. */
export interface Pinning {
	/** How many first columns stick to the left. */
	pinStart: number;
	/** How many last columns stick to the right. */
	pinEnd: number;
	/** How many columns in all. */
	count: number;
}

/**
 * The edge of what is pinned, on the cells next to what scrolls. The variables are set while something
 * lies under the edge, by the marks of `useUnderEdges`; the shadow is cut at the top and the bottom of
 * the row, so that the rows have one even shade: `globals.css`.
 */
const EDGE = {
	start: { boxShadow: "var(--vt-edge-start, none)", clipPath: "inset(0 -12px 0 0)" },
	end: { boxShadow: "var(--vt-edge-end, none)", clipPath: "inset(0 0 0 -12px)" },
} as const satisfies Record<string, CSSProperties>;

/**
 * The sticking style of a cell: on the left, at the sum of the widths before it;
 * on the right, at the sum of those after it.
 *
 * The offsets are CSS variables on the root of the table: a change of the width
 * of the area recounts them, and the rows are not rerendered.
 */
export function pinStyle(position: number, pinning: Pinning): CSSProperties | undefined {
	if (position < pinning.pinStart) {
		return {
			position: "sticky",
			left: `var(--vt-l${position})`,
			zIndex: 1,
			...(position === pinning.pinStart - 1 && EDGE.start),
		};
	}
	if (position >= pinning.count - pinning.pinEnd) {
		return {
			position: "sticky",
			right: `var(--vt-r${position})`,
			zIndex: 1,
			...(position === pinning.count - pinning.pinEnd && EDGE.end),
		};
	}
	return undefined;
}

/** Whether the column at the position `position` sticks, to the left or to the right. */
export function isPinned(position: number, pinning: Pinning): boolean {
	return position < pinning.pinStart || position >= pinning.count - pinning.pinEnd;
}

/** How many lines of text the cell of this column takes for this record. */
export function linesOf<TRow>(column: TableColumn<TRow>, row: TRow): number {
	return Math.max(1, column.lines?.(row) ?? 1);
}
