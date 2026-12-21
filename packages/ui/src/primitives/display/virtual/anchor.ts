/** Where an item starts and how much it takes: the offset from the start of the scroll area, px. */
export interface ItemBounds {
	start: number;
	size: number;
}

/** What to keep in place: an item, and what share of it has gone under the edge of the sticky part. */
export interface Anchor {
	index: number;
	/** From 0 to 1: zero means its top is exactly at the edge. */
	hidden: number;
}

/**
 * Take the anchor: the first item under the edge of the sticky part (the header
 * and the stack of groups), and the share of its height that has gone under the
 * edge.
 *
 * A share, not pixels: a tall row that has almost gone under the header would be
 * hidden entirely in the compact density. At the very start of the list there is
 * no anchor: the scroll is at zero there anyway.
 */
export function takeAnchor(
	scrollTop: number,
	coverTop: number,
	indexAt: (offset: number) => number,
	boundsOf: (index: number) => ItemBounds | null,
): Anchor | null {
	if (scrollTop <= 0) return null;
	const edge = scrollTop + coverTop;
	const index = indexAt(edge);
	if (index < 0) return null;
	const bounds = boundsOf(index);
	if (!bounds || bounds.size <= 0) return null;
	return { index, hidden: Math.max(0, edge - bounds.start) / bounds.size };
}

/**
 * Where to scroll after the heights changed, so that the same share of the same
 * item is under the new edge. null: there is no such item any more.
 */
export function offsetForAnchor(
	anchor: Anchor,
	coverTop: number,
	boundsOf: (index: number) => ItemBounds | null,
): number | null {
	const bounds = boundsOf(anchor.index);
	if (!bounds) return null;
	// No rounding: whole pixels at every step would pile up a drift when switching
	// back and forth, and the browser takes a fractional scroll by itself.
	return Math.max(0, bounds.start + anchor.hidden * bounds.size - coverTop);
}
