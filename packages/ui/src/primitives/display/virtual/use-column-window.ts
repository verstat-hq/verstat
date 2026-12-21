import { useVirtualizer } from "@tanstack/react-virtual";
import { type RefObject, useCallback } from "react";

export interface ColumnWindowOptions {
	/** The scroll area: the same as the rows'. */
	scrollRef: RefObject<HTMLElement | null>;
	/** The widths of the columns in the order they are shown, px. A new array recounts the positions. */
	widths: readonly number[];
	/** The first position that scrolls sideways: after the columns pinned to the left. */
	from: number;
	/** The position after the last one that scrolls: before the columns pinned to the right. */
	to: number;
	/** Where the first scrolling column starts horizontally, px. */
	before: number;
	/** The key of a column by its position. */
	keyOf: (position: number) => string;
}

/** The window of columns: the positions of the first and the last to draw; empty when `first > last`. */
export interface ColumnWindow {
	first: number;
	last: number;
}

/** How many columns to draw beyond the visible ones on each side. */
const OVERSCAN = 2;

/**
 * The window of columns: a narrow interface over the horizontal
 * `@tanstack/react-virtual`. All virtualization is on it; the columns are
 * virtualized since a measurement showed it was needed.
 *
 * The widths are known in advance, nothing is measured. The pinned columns are
 * not part of the count: the table always draws them. The table redraws its rows
 * only when the window moved by a column, not on every pixel of sideways
 * scrolling.
 */
export function useColumnWindow({
	scrollRef,
	widths,
	from,
	to,
	before,
	keyOf,
}: ColumnWindowOptions): ColumnWindow {
	// A new key function recounts the positions during rendering, as for the rows
	// (`useVirtualWindow`): the widths change when the width of the area changes.
	// biome-ignore lint/correctness/useExhaustiveDependencies: a new function is needed exactly when the widths change
	const getItemKey = useCallback((index: number) => keyOf(from + index), [keyOf, from, widths]);

	const virtualizer = useVirtualizer({
		horizontal: true,
		count: Math.max(0, to - from),
		getScrollElement: () => scrollRef.current,
		estimateSize: (index) => widths[from + index] ?? 0,
		getItemKey,
		scrollMargin: before,
		overscan: OVERSCAN,
	});

	const items = virtualizer.getVirtualItems();
	if (items.length === 0) return { first: from, last: from - 1 };
	return { first: from + items[0]!.index, last: from + items[items.length - 1]!.index };
}
