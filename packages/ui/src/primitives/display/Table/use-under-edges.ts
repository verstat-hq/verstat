import { useLayoutEffect } from "react";
import type { ColumnLayout } from "./column-layout.js";

/**
 * Marks on the root of the table that something lies under its pinned columns, at the start and at the
 * end: then their edge is drawn. Marks, not a state: the rows aren't rerendered by a scroll.
 */
export function useUnderEdges(
	scrollRef: React.RefObject<HTMLDivElement | null>,
	layout: ColumnLayout,
): void {
	// biome-ignore lint/correctness/useExhaustiveDependencies: another layout is another width under the edges
	useLayoutEffect(() => {
		const root = scrollRef.current;
		if (!root) return;
		const mark = (): void => {
			const left = root.scrollLeft;
			const rest = root.scrollWidth - root.clientWidth - left;
			root.toggleAttribute("data-vt-under-start", left > 0.5);
			root.toggleAttribute("data-vt-under-end", rest > 0.5);
		};
		mark();
		root.addEventListener("scroll", mark, { passive: true });
		return () => root.removeEventListener("scroll", mark);
	}, [scrollRef, layout]);
}
