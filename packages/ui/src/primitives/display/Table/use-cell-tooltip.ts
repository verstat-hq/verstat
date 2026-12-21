import { type RefObject, useEffect, useRef, useState } from "react";

/** What to show and where: the text, and the rectangle of the cell in the coordinates of the window. */
export interface CellTooltipState {
	text: string;
	left: number;
	top: number;
	width: number;
}

/** How long after the hover to show the tooltip, ms. */
const DELAY = 400;

/**
 * One tooltip for the whole table, for clipped text.
 *
 * Not a component in every cell: the hover is listened to by delegation on the
 * body, and the tooltip is shown only if the content of the cell really didn't
 * fit. The text comes from `textOf`: the `format` of the column, or the text of the
 * cell. Scrolling hides the tooltip.
 */
export function useCellTooltip(
	scrollRef: RefObject<HTMLElement | null>,
	textOf: (cell: HTMLElement) => string | null,
): {
	tooltip: CellTooltipState | null;
	onMouseOver: (event: React.MouseEvent<HTMLElement>) => void;
	onMouseLeave: () => void;
} {
	const [tooltip, setTooltip] = useState<CellTooltipState | null>(null);
	const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
	const current = useRef<HTMLElement | null>(null);

	const clear = (): void => {
		if (timer.current) clearTimeout(timer.current);
		timer.current = null;
		current.current = null;
		setTooltip(null);
	};

	useEffect(() => {
		const element = scrollRef.current;
		if (!element) return;
		const hide = (): void => {
			if (timer.current) clearTimeout(timer.current);
			current.current = null;
			setTooltip(null);
		};
		element.addEventListener("scroll", hide, { passive: true });
		return () => {
			element.removeEventListener("scroll", hide);
			if (timer.current) clearTimeout(timer.current);
		};
	}, [scrollRef]);

	const onMouseOver = (event: React.MouseEvent<HTMLElement>): void => {
		const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-vt-col]");
		if (cell === current.current) return;
		clear();
		if (!cell || !isClipped(cell)) return;

		current.current = cell;
		timer.current = setTimeout(() => {
			const text = textOf(cell);
			if (!text || current.current !== cell) return;
			const rect = cell.getBoundingClientRect();
			setTooltip({ text, left: rect.left, top: rect.bottom, width: rect.width });
		}, DELAY);
	};

	return { tooltip, onMouseOver, onMouseLeave: clear };
}

/** Whether the content didn't fit: the cell itself or its text is clipped. */
function isClipped(cell: HTMLElement): boolean {
	const content = cell.firstElementChild as HTMLElement | null;
	const clipped = (element: HTMLElement): boolean =>
		element.scrollWidth > element.clientWidth + 1 ||
		element.scrollHeight > element.clientHeight + 1;
	return clipped(cell) || (content !== null && clipped(content));
}
