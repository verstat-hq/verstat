import { type RefObject, useEffect, useLayoutEffect, useRef } from "react";
import { type Anchor, type ItemBounds, offsetForAnchor, takeAnchor } from "./anchor.js";

/** What the anchor needs from the window. */
interface AnchorView {
	indexAt: (offset: number) => number;
	boundsOf: (index: number) => ItemBounds | null;
	scrollToOffset: (offset: number) => void;
}

/**
 * Keep the first visible record in place when the heights changed with the same
 * data: the density, or the set of columns.
 *
 * With the new heights, the pixels of the scroll would point to another record:
 * the order is the same, the positions are not. So the anchor is an item and the
 * share of its height under the edge of the sticky part (`takeAnchor`); after the
 * heights change, the scroll is set so that the same share is under the new edge
 * (`offsetForAnchor`).
 *
 * The window recounts the positions during rendering (`sizeVersion` in
 * `useVirtualWindow`), so by the effect the body already has its new height.
 */
export function useKeepAnchor(
	scrollRef: RefObject<HTMLElement | null>,
	view: AnchorView,
	coverTop: number,
	sizeVersion: unknown,
): void {
	const anchor = useRef<Anchor | null>(null);
	const latest = useRef({ view, coverTop });
	latest.current = { view, coverTop };

	const remember = useRef((): void => {
		const element = scrollRef.current;
		if (!element) return;
		const { view, coverTop } = latest.current;
		anchor.current = takeAnchor(element.scrollTop, coverTop, view.indexAt, view.boundsOf);
	}).current;

	// Go back to the anchor taken by the old heights. Declared before remembering:
	// in the same pass, remembering would take the anchor by the new ones already.
	// biome-ignore lint/correctness/useExhaustiveDependencies: going back is needed exactly when the heights change
	useLayoutEffect(() => {
		const kept = anchor.current;
		if (!kept) return;
		const offset = offsetForAnchor(kept, coverTop, latest.current.view.boundsOf);
		if (offset !== null) latest.current.view.scrollToOffset(offset);
	}, [sizeVersion]);

	// After every render: the data and the insets change without scrolling too.
	useLayoutEffect(remember);

	useEffect(() => {
		const element = scrollRef.current;
		if (!element) return;
		element.addEventListener("scroll", remember, { passive: true });
		return () => element.removeEventListener("scroll", remember);
	}, [scrollRef, remember]);
}
