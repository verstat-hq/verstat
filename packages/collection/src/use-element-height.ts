import { type RefObject, useLayoutEffect, useState } from "react";

/**
 * The height of an element, in px, and its changes: by it a frame tells the list how much of its
 * area is covered at the top and at the bottom. Before the first measure it is 0.
 *
 * It is measured by the layout, `offsetHeight`, and not by the rectangle on the screen: what is
 * hidden by a shift doesn't lose its height, and the room for it in the list stays the same.
 */
export function useElementHeight(ref: RefObject<HTMLElement | null>): number {
	const [height, setHeight] = useState(0);

	useLayoutEffect(() => {
		const element = ref.current;
		if (!element) return;

		const measure = (): void => setHeight(element.offsetHeight);
		measure();
		if (typeof ResizeObserver === "undefined") return;

		const observer = new ResizeObserver(measure);
		observer.observe(element);
		return () => observer.disconnect();
	}, [ref]);

	return height;
}
