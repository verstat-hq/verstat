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
 * The sticking style of a cell: on the left, at the sum of the widths before it;
 * on the right, at the sum of those after it.
 *
 * The offsets are CSS variables on the root of the table: a change of the width
 * of the area recounts them, and the rows are not rerendered.
 */
export function pinStyle(position: number, pinning: Pinning): CSSProperties | undefined {
	if (position < pinning.pinStart) {
		return { position: "sticky", left: `var(--vt-l${position})`, zIndex: 1 };
	}
	if (position >= pinning.count - pinning.pinEnd) {
		return { position: "sticky", right: `var(--vt-r${position})`, zIndex: 1 };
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
