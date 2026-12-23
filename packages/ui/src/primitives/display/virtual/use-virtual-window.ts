import {
	defaultRangeExtractor,
	useVirtualizer,
	type VirtualizerOptions,
} from "@tanstack/react-virtual";
import { type RefObject, useCallback } from "react";
import type { PageScrollArea } from "./scroll-area.js";

/** An item of the window: which one it is, where it starts and how much it takes, px. */
export interface WindowItem {
	index: number;
	/** The offset from the start of the body, without the space before it. */
	top: number;
	size: number;
}

export interface VirtualWindowOptions {
	/** How many items in all. */
	count: number;
	/** The element that scrolls, unless `page` is given. */
	scrollRef: RefObject<HTMLElement | null>;
	/** The area of a list that scrolls with the page. */
	page?: PageScrollArea | null;
	/** The height of an item, px. Known before rendering: nothing is measured. */
	sizeOf: (index: number) => number;
	/** The key of an item. A new function recounts the positions. */
	keyOf: (index: number) => string;
	/** What stands in the scroll area before the body, px: the inset at the top and the header. */
	startOffset: number;
	/** The space after the last item, px. */
	endPadding: number;
	/** The distance between the items, px. 0 by default. */
	gap?: number;
	/** How much of the visible area is covered at the top by what sticks — the header and what lies on top, px. */
	coverTop: number;
	/** How much of the visible area is covered at the bottom by what lies on top, px. */
	coverBottom: number;
	/** Changes when the heights changed with the same keys: the density, the set of columns. */
	sizeVersion: unknown;
	/**
	 * An item that is drawn even when it has left the window: the focused row.
	 * Otherwise the focus would vanish with it, and tabbing would no longer find the
	 * table.
	 */
	keepIndex?: number;
}

/** What a component gets from the window. */
export interface VirtualWindow {
	items: WindowItem[];
	/** The height of the body with all the items, px. */
	totalSize: number;
	scrollToOffset: (offset: number) => void;
	/** Put an item in the middle of the visible area; one that is visible already is left alone. */
	scrollToIndex: (index: number) => void;
	/** Which item stands at this offset from the start of the scroll area; -1: none. */
	indexAt: (offset: number) => number;
	/** Where an item starts and how much it takes: the offset from the start of the scroll area, px. */
	boundsOf: (index: number) => { start: number; size: number } | null;
}

/** How many items to draw beyond the visible ones on each side. */
const OVERSCAN = 10;

type Observers = Pick<
	VirtualizerOptions<HTMLElement, Element>,
	"observeElementRect" | "observeElementOffset" | "scrollToFn"
>;

/**
 * How the library sees a list that scrolls with the page: the place and the height come from the
 * area, in its own coordinates.
 *
 * The library never moves the page. By itself it would, when it is mounted: it sets the scroll it
 * remembers, zero, and the page would go to the start of the list. The moves are `useVirtualWindow`'s.
 */
function pageObservers(page: PageScrollArea): Observers {
	return {
		observeElementRect: (_, report) => {
			// Only the height: the list has no window sideways.
			const measure = (): void => report({ width: 0, height: page.clientHeight });
			measure();
			page.addEventListener("shift", measure);
			return () => page.removeEventListener("shift", measure);
		},
		observeElementOffset: (_, report) => {
			const scrolled = (): void => report(page.scrollTop, true);
			const shifted = (): void => report(page.scrollTop, false);
			// The page may be scrolled already, and the list may begin in the middle of the screen.
			shifted();
			page.addEventListener("scroll", scrolled, { passive: true });
			page.addEventListener("shift", shifted);
			return () => {
				page.removeEventListener("scroll", scrolled);
				page.removeEventListener("shift", shifted);
			};
		},
		scrollToFn: () => {},
	};
}

/**
 * The window of visible items: a narrow interface over `@tanstack/react-virtual`.
 *
 * The components see only the range, the total size and the moves: the library
 * can be replaced by a core of our own without touching them. The heights are
 * known in advance, so the library's measuring is not used: the size comes from
 * `sizeOf`, and when the heights change without the keys changing, the positions
 * are recounted by `sizeVersion`.
 */
export function useVirtualWindow({
	count,
	scrollRef,
	page = null,
	sizeOf,
	keyOf,
	startOffset,
	endPadding,
	gap = 0,
	coverTop,
	coverBottom,
	sizeVersion,
	keepIndex,
}: VirtualWindowOptions): VirtualWindow {
	// The library remembers `estimateSize` together with the positions and doesn't
	// recount them for a new function, but for a new key function it recounts them
	// at once, during rendering. So a change of the heights is announced by a new key
	// function: the body is rendered at its new height, and whoever sets the scroll
	// after that doesn't hit the old limit. `measure()` in an effect would recount
	// later — after the body was rendered by the old heights.
	// biome-ignore lint/correctness/useExhaustiveDependencies: a new function is needed exactly when the heights change
	const getItemKey = useCallback((index: number) => keyOf(index), [keyOf, sizeVersion]);

	const virtualizer = useVirtualizer({
		count,
		// The library takes a window too; only the type of its hook for elements doesn't.
		getScrollElement: () => (page ? (page.scroller as HTMLElement) : scrollRef.current),
		...(page && pageObservers(page)),
		estimateSize: sizeOf,
		getItemKey,
		overscan: OVERSCAN,
		scrollMargin: startOffset,
		paddingEnd: endPadding,
		gap,
		rangeExtractor: (range) => {
			const indexes = defaultRangeExtractor(range);
			if (keepIndex === undefined || keepIndex >= count || indexes.includes(keepIndex)) {
				return indexes;
			}
			return [...indexes, keepIndex].sort((a, b) => a - b);
		},
	});

	const items = virtualizer.getVirtualItems().map((item) => ({
		index: item.index,
		top: item.start - startOffset,
		size: item.size,
	}));

	const scrollToOffset = (offset: number): void => {
		if (page) page.scrollTop = offset;
		else virtualizer.scrollToOffset(offset);
	};

	const scrollToIndex = (index: number): void => {
		const item = virtualizer.measurementsCache[index];
		const viewport = virtualizer.scrollRect?.height ?? 0;
		if (!item || viewport === 0) return;

		// The visible part: without what is covered by the sticky parts at the top and at the bottom.
		const offset = virtualizer.scrollOffset ?? 0;
		const visibleTop = offset + coverTop;
		const visibleBottom = offset + viewport - coverBottom;
		if (item.start >= visibleTop && item.end <= visibleBottom) return;

		const visibleHeight = viewport - coverTop - coverBottom;
		const target = item.start - coverTop - Math.max(0, (visibleHeight - item.size) / 2);
		scrollToOffset(Math.max(0, target));
	};

	return {
		items,
		// The library already subtracts what stands before the body, and adds the space after it.
		totalSize: virtualizer.getTotalSize(),
		scrollToOffset,
		scrollToIndex,
		indexAt: (offset) => virtualizer.getVirtualItemForOffset(offset)?.index ?? -1,
		boundsOf: (index) => {
			const item = virtualizer.measurementsCache[index];
			return item ? { start: item.start, size: item.size } : null;
		},
	};
}
