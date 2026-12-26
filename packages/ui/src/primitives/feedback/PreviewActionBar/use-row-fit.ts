import { type RefObject, useLayoutEffect, useRef, useState } from "react";

interface RowFit {
	rowRef: RefObject<HTMLDivElement | null>;
	/** How many of the items to draw before the last one. */
	count: number;
}

/**
 * How many items a wrapping row takes in one line together with the last thing in it, from `most`
 * down to one. Inner.
 *
 * Nothing is added up: the browser lays the row out, and while its last child stands on the next line,
 * one item fewer is drawn. All of it happens before the paint.
 *
 * It counts anew when the width of the row or `contents` changes, or a font comes, whose letters are
 * of another width, and not at every render: a button grows by its spinner while its action goes on,
 * and mustn't leave from under the finger.
 *
 * @param contents — what the width of the items depends on: their labels and icons.
 */
export function useRowFit(most: number, contents: string): RowFit {
	const rowRef = useRef<HTMLDivElement>(null);
	const [width, setWidth] = useState(0);
	const [fontsCome, setFontsCome] = useState(0);
	const measuredFor = `${width} ${fontsCome} ${most} ${contents}`;
	const [fit, setFit] = useState({ measuredFor, count: most });
	const count = fit.measuredFor === measuredFor ? fit.count : most;

	useLayoutEffect(() => {
		const row = rowRef.current;
		if (!row || typeof ResizeObserver === "undefined") return;

		setWidth(row.clientWidth);
		const observer = new ResizeObserver(() => setWidth(row.clientWidth));
		observer.observe(row);
		return () => observer.disconnect();
	}, []);

	useLayoutEffect(() => {
		// happy-dom and jsdom have no `document.fonts`.
		const fonts: FontFaceSet | undefined = document.fonts;
		const onFonts = () => setFontsCome((times) => times + 1);
		fonts?.addEventListener("loadingdone", onFonts);
		return () => fonts?.removeEventListener("loadingdone", onFonts);
	}, []);

	useLayoutEffect(() => {
		const first = rowRef.current?.firstElementChild;
		const last = rowRef.current?.lastElementChild;
		if (!(first instanceof HTMLElement) || !(last instanceof HTMLElement)) return;

		// In one line the tops differ by a few pixels at most, when a label takes two lines.
		const isOnNextLine = last.offsetTop > first.offsetTop + first.offsetHeight / 2;
		if (isOnNextLine && count > 1) setFit({ measuredFor, count: count - 1 });
	}, [measuredFor, count]);

	return { rowRef, count };
}
