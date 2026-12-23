import { type RefObject, useLayoutEffect, useRef } from "react";
import type { ScrollArea } from "./scroll-area.js";

/**
 * The inset at the top (`insets.top`) changed: the rows on the screen don't jump.
 *
 * At the very start of the list, the rows move with the inset and make room —
 * otherwise what slid in on top would cover the first row. Away from the start,
 * the scroll position moves by the same amount, and the rows stay in place.
 */
export function useKeepRowsOnInsetChange(
	scrollRef: RefObject<ScrollArea | null>,
	insetTop: number,
): void {
	const previous = useRef(insetTop);
	useLayoutEffect(() => {
		const delta = insetTop - previous.current;
		previous.current = insetTop;
		const element = scrollRef.current;
		if (!element || delta === 0 || element.scrollTop <= 0) return;
		element.scrollTop += delta;
	}, [scrollRef, insetTop]);
}
