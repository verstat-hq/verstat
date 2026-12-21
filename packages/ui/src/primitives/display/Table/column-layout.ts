/** What the layout needs to know of a column. */
export interface ColumnSizing {
	width: number;
	grow?: number;
	minWidth?: number;
	pinned?: "start" | "end";
}

/** How the columns stand in an area of a given width. */
export interface ColumnLayout {
	/** The columns in the order they are shown, as numbers in the input array: pinned to the left, ordinary, pinned to the right. */
	order: number[];
	/** The widths in the order they are shown, px. */
	widths: number[];
	/** How many first columns stick to the left edge, after the rule of unpinning. */
	pinStart: number;
	/** How many last columns stick to the right edge, after the rule of unpinning. */
	pinEnd: number;
	/** The empty space before the columns pinned to the right, px: when the area is wider than the columns and none can grow. */
	filler: number;
	/** The width of a row, px: the columns and the empty space. */
	rowWidth: number;
	/** Whether the table scrolls sideways. */
	scrolls: boolean;
	/** The offset of a column stuck to the left: the sum of the widths before it, px. */
	stickyLeft: number[];
	/** The offset of a column stuck to the right: the sum of the widths after it, px. */
	stickyRight: number[];
}

const isFlexible = (column: ColumnSizing): boolean => (column.grow ?? 0) > 0;

/** A column gets no narrower than this: a flexible one down to `minWidth`, a fixed one down to `width`. */
const floorOf = (column: ColumnSizing): number =>
	isFlexible(column) ? Math.min(column.minWidth ?? column.width, column.width) : column.width;

/**
 * Lay out the columns to the width of the area: fit in, or scroll.
 *
 * - **While the minimums fit**, there is no sideways scroll: a fixed column takes
 *   its `width`, the flexible ones share the rest in the proportions of `grow` and
 *   get no narrower than their minimum; what a column stopped at its minimum
 *   doesn't take, the others share.
 * - **When they don't fit**, the table scrolls sideways, and every column takes
 *   its `width`.
 * - **What is pinned doesn't eat the area:** the scrolling part keeps no less than
 *   the widest unpinned column. Otherwise the columns are unpinned one by one —
 *   first the right ones, then the left ones, in each group from the one nearest to
 *   the middle.
 */
export function layoutColumns(columns: readonly ColumnSizing[], areaWidth: number): ColumnLayout {
	const start: number[] = [];
	const middle: number[] = [];
	const end: number[] = [];
	columns.forEach((column, index) => {
		if (column.pinned === "start") start.push(index);
		else if (column.pinned === "end") end.push(index);
		else middle.push(index);
	});
	const order = [...start, ...middle, ...end];
	const sized = order.map((index) => columns[index]!);

	const floors = sized.map(floorOf);
	const scrolls = floors.reduce((sum, floor) => sum + floor, 0) > areaWidth;
	const widths = scrolls
		? sized.map((column) => column.width)
		: fitColumns(sized, floors, areaWidth);

	const total = widths.reduce((sum, width) => sum + width, 0);
	const filler = scrolls ? 0 : Math.max(0, areaWidth - total);

	let pinStart = start.length;
	let pinEnd = end.length;
	const pinnedWidth = (): number =>
		sum(widths.slice(0, pinStart)) + sum(widths.slice(widths.length - pinEnd));
	const widestFree = (): number => Math.max(0, ...widths.slice(pinStart, widths.length - pinEnd));
	while (pinStart + pinEnd > 0 && areaWidth - pinnedWidth() < widestFree()) {
		if (pinEnd > 0) pinEnd--;
		else pinStart--;
	}

	const stickyLeft: number[] = [];
	let left = 0;
	for (const width of widths) {
		stickyLeft.push(left);
		left += width;
	}
	const stickyRight: number[] = new Array(widths.length);
	let right = 0;
	for (let i = widths.length - 1; i >= 0; i--) {
		stickyRight[i] = right;
		right += widths[i]!;
	}

	return {
		order,
		widths,
		pinStart,
		pinEnd,
		filler,
		rowWidth: total + filler,
		scrolls,
		stickyLeft,
		stickyRight,
	};
}

/** Fit the columns into the area: the fixed ones at their width, the flexible ones by shares with a minimum. */
function fitColumns(
	columns: readonly ColumnSizing[],
	floors: readonly number[],
	areaWidth: number,
): number[] {
	const widths = columns.map((column) => column.width);
	let active = columns.map((_, i) => i).filter((i) => isFlexible(columns[i]!));
	if (active.length === 0) return widths;

	let remaining =
		areaWidth -
		columns.reduce((sum, column, i) => (isFlexible(column) ? sum : sum + widths[i]!), 0);

	// A column stopped at its minimum leaves the sharing, and the rest is shared again.
	for (;;) {
		const totalGrow = active.reduce((sum, i) => sum + (columns[i]!.grow ?? 0), 0);
		const short = active.filter(
			(i) => (remaining * (columns[i]!.grow ?? 0)) / totalGrow < floors[i]!,
		);
		if (short.length === 0) {
			for (const i of active) widths[i] = (remaining * (columns[i]!.grow ?? 0)) / totalGrow;
			break;
		}
		for (const i of short) {
			widths[i] = floors[i]!;
			remaining -= floors[i]!;
		}
		active = active.filter((i) => !short.includes(i));
		if (active.length === 0) break;
	}

	// Fractional pixels make gaps between the cells: the widths are whole, and the
	// difference of the rounding goes to the last flexible column.
	const flexible = columns.map((_, i) => i).filter((i) => isFlexible(columns[i]!));
	const exact = sum(flexible.map((i) => widths[i]!));
	for (const i of flexible) widths[i] = Math.round(widths[i]!);
	const last = flexible[flexible.length - 1]!;
	widths[last]! += Math.round(exact - sum(flexible.map((i) => widths[i]!)));
	return widths;
}

function sum(values: readonly number[]): number {
	return values.reduce((total, value) => total + value, 0);
}
