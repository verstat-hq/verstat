import { type RefObject, useLayoutEffect, useState } from "react";

/**
 * The width of the scroll area without its scrollbar, px.
 *
 * Measured before the first paint: otherwise the first frame of the table would be
 * laid out to a zero width and rebuilt at once.
 */
export function useElementWidth(ref: RefObject<HTMLElement | null>): number {
	const [width, setWidth] = useState(0);

	useLayoutEffect(() => {
		const element = ref.current;
		if (!element) return;

		setWidth(element.clientWidth);
		const observer = new ResizeObserver(() => setWidth(element.clientWidth));
		observer.observe(element);
		return () => observer.disconnect();
	}, [ref]);

	return width;
}
