import { type RefObject, useLayoutEffect, useRef, useState } from "react";

/** The least width of a control in the strip, in rem: `basis-56` of `GlobalFilterPanel`. */
const FIELD_REM = 14;

/** The gap between the parts of the strip, in rem: `gap-x-3`. */
const GAP_REM = 0.75;

interface StripFit {
	stripRef: RefObject<HTMLFieldSetElement | null>;
	/** Whether the title, the controls at their least and the buttons stand in one row. */
	isOneRow: boolean;
}

/**
 * Whether everything in the strip of the global filters has room in one row. Asked beforehand, and not
 * seen by where the browser has put the buttons: the answer changes the layout, and mustn't depend on it.
 *
 * The parts are found by `data-strip`: `title` and `buttons` by their own width, `field` by the least
 * one, `plate`, a filter fixed by the place, by its own.
 *
 * @param contents — what the parts are made of: they are measured anew when it changes.
 */
export function useStripFits(contents: unknown): StripFit {
	const stripRef = useRef<HTMLFieldSetElement>(null);
	const [isOneRow, setIsOneRow] = useState(true);

	// biome-ignore lint/correctness/useExhaustiveDependencies: `contents` says when to look again
	useLayoutEffect(() => {
		const strip = stripRef.current;
		if (!strip) return;

		const measure = (): void => {
			const style = getComputedStyle(strip);
			const room =
				strip.clientWidth -
				(Number.parseFloat(style.paddingLeft) || 0) -
				(Number.parseFloat(style.paddingRight) || 0);
			// Not laid out yet, or a test without a layout.
			if (room <= 0) return;

			const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
			const parts = Array.from(strip.querySelectorAll<HTMLElement>("[data-strip]"));
			const needed = parts.reduce(
				(sum, part) => sum + (part.dataset.strip === "field" ? FIELD_REM * rem : part.offsetWidth),
				(parts.length - 1) * GAP_REM * rem,
			);
			setIsOneRow(needed <= room);
		};

		measure();
		if (typeof ResizeObserver === "undefined") return;
		const observer = new ResizeObserver(measure);
		observer.observe(strip);
		// The buttons grow with the number of changes, and all the words with the font that comes.
		for (const part of strip.querySelectorAll('[data-strip="title"], [data-strip="buttons"]')) {
			observer.observe(part);
		}
		return () => observer.disconnect();
	}, [contents]);

	return { stripRef, isOneRow };
}
