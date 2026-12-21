import type { Pinning } from "./cell-style.js";

/**
 * Which columns to draw: positions in the order they are shown. The columns are
 * virtualized since a measurement on 80 of them showed it was needed.
 *
 * The pinned ones are always drawn: they are visible at any sideways scroll. Of
 * the others, only the window `first`…`last` (inclusive), which the virtualizer of
 * columns counts; an empty window is `first > last`.
 */
export function shownPositions(pinning: Pinning, first: number, last: number): number[] {
	const freeEnd = pinning.count - pinning.pinEnd;
	const shown: number[] = [];
	for (let position = 0; position < pinning.pinStart; position++) shown.push(position);
	const from = Math.max(first, pinning.pinStart);
	const to = Math.min(last, freeEnd - 1);
	for (let position = from; position <= to; position++) shown.push(position);
	for (let position = freeEnd; position < pinning.count; position++) shown.push(position);
	return shown;
}

/**
 * The column of the grid for a position, counted from one.
 *
 * The cells are placed in the grid explicitly: the invisible columns are not in the
 * markup, while their tracks stay in the template of the row and keep their place.
 * Before the columns pinned to the right stands the track of the empty space, so
 * the positions after it are shifted by one.
 */
export function gridTrackOf(position: number, fillerAt: number): number {
	return position < fillerAt ? position + 1 : position + 2;
}
