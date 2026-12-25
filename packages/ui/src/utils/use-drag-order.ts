import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/** The properties of a drag handle: they go onto the button of a row that starts the drag. */
export interface DragHandleProps {
	onPointerDown: (event: React.PointerEvent<HTMLElement>) => void;
	onPointerMove: (event: React.PointerEvent<HTMLElement>) => void;
	onPointerUp: (event: React.PointerEvent<HTMLElement>) => void;
	onPointerCancel: (event: React.PointerEvent<HTMLElement>) => void;
	onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
	style: React.CSSProperties;
	/**
	 * The mark that vaul leaves alone: in a `BottomSheet`, a drag by the handle moves the row,
	 * and the sheet doesn't follow the finger down.
	 */
	"data-vaul-no-drag": true;
}

export interface DragOrder<T extends { id: string }> {
	/** The items in the order of the screen: live during a drag, and after it until a new list. */
	items: T[];
	/** Which item is being dragged; `null` — none. */
	draggingId: string | null;
	/** The ref callback of a row: the rows are where the item under the pointer is looked for. */
	rowRef: (id: string) => (element: HTMLElement | null) => void;
	/** The properties of the handle of a given row. */
	handleProps: (id: string) => DragHandleProps;
}

/** The margin at the edge of the scroll in which the list scrolls itself, and the step per frame. */
const EDGE = 72;
const STEP = 14;

/**
 * Reorders the rows of a list by dragging **by a handle**, not by the whole row.
 *
 * This is how the kit changes an order: there are no arrow buttons. The hook grew in a product and
 * moved into the kit with its behavior unchanged, when the panel of sorting and grouping of a
 * collection needed the same way.
 *
 * On Pointer Events, without a library: they work the same with a mouse and a finger, and
 * `touch-action: none` on the handle keeps a phone from starting a scroll instead of a drag. The
 * handle is marked `data-vaul-no-drag`, so in a `BottomSheet` a drag by it doesn't pull the sheet
 * down with the row. The mark is on the handle alone: the rest of the row is left to the sheet.
 *
 * How it works:
 *
 * - **the order changes live**: a row takes the place of the one under the pointer, and the
 *   neighbors move. Only the order on the screen changes; the caller learns of it once, when the
 *   row is let go (`onCommit` with the whole order);
 * - **after the row is let go, the order holds until a new list**: if the new order doesn't come
 *   at once — with the answer of a server — the list doesn't jump back. It is reset as soon as new
 *   `items` come;
 * - **at the edge of the scroll the list moves itself**: the nearest scrollable parent scrolls,
 *   not necessarily the window;
 * - **from the keyboard** the handle moves a row with the up and down arrows: dragging with a mouse
 *   is out of reach for those who don't use one.
 */
export function useDragOrder<T extends { id: string }>(
	items: readonly T[],
	onCommit: (ids: string[]) => void,
	disabled = false,
): DragOrder<T> {
	const [draggingId, setDraggingId] = useState<string | null>(null);
	const [order, setOrder] = useState<string[] | null>(null);
	const [pending, setPending] = useState<string[] | null>(null);

	const rows = useRef(new Map<string, HTMLElement>());
	const pointerY = useRef<number | null>(null);
	const frame = useRef<number | null>(null);
	// The current values, for the handlers that live longer than one render.
	const live = useRef({ draggingId, order });
	live.current = { draggingId, order };

	// A new list has come: the order "until a new list" is no longer needed.
	// biome-ignore lint/correctness/useExhaustiveDependencies: the reset follows the change of the list itself
	useEffect(() => {
		setPending(null);
	}, [items]);

	const byId = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);
	const shownIds = order ?? pending ?? items.map((item) => item.id);
	const shown = shownIds.map((id) => byId.get(id)).filter((item): item is T => Boolean(item));

	/** The row under the pointer, by the vertical, among the rows on the screen. */
	const rowAt = useCallback((y: number): string | null => {
		for (const [id, element] of rows.current) {
			const rect = element.getBoundingClientRect();
			if (y >= rect.top && y <= rect.bottom) return id;
		}
		return null;
	}, []);

	/** Takes the place of the row under the pointer. */
	const follow = useCallback(
		(y: number) => {
			const { draggingId: dragged, order: current } = live.current;
			if (!dragged || !current) return;
			const over = rowAt(y);
			if (!over || over === dragged) return;

			const next = current.filter((id) => id !== dragged);
			next.splice(current.indexOf(over), 0, dragged);
			setOrder(next);
		},
		[rowAt],
	);

	/** The scroll at the edge: it runs while a row is dragged and the pointer is at the edge. */
	const tick = useCallback(() => {
		const y = pointerY.current;
		const { draggingId: dragged } = live.current;
		if (y === null || !dragged) {
			frame.current = null;
			return;
		}
		const scroller = scrollParent(rows.current.get(dragged) ?? null);
		const { top, bottom } =
			scroller === document.scrollingElement
				? visiblePage(scroller)
				: scroller.getBoundingClientRect();
		const delta = y < top + EDGE ? -STEP : y > bottom - EDGE ? STEP : 0;
		if (delta !== 0) {
			scroller.scrollBy(0, delta);
			// The scroll doesn't move the pointer itself: the row under it is found again here.
			follow(y);
		}
		frame.current = requestAnimationFrame(tick);
	}, [follow]);

	const finish = useCallback(
		(event: React.PointerEvent<HTMLElement>, commit: boolean) => {
			const { draggingId: dragged, order: current } = live.current;
			if (!dragged) return;
			if (event.currentTarget.hasPointerCapture(event.pointerId)) {
				event.currentTarget.releasePointerCapture(event.pointerId);
			}
			pointerY.current = null;
			document.body.style.userSelect = "";
			document.body.style.cursor = "";

			const initial = items.map((item) => item.id);
			if (commit && current && current.join() !== initial.join()) {
				setPending(current);
				onCommit(current);
			}
			setOrder(null);
			setDraggingId(null);
		},
		[items, onCommit],
	);

	const moveByKey = useCallback(
		(id: string, direction: -1 | 1) => {
			const ids = items.map((item) => item.id);
			const from = ids.indexOf(id);
			const to = from + direction;
			if (from < 0 || to < 0 || to >= ids.length) return;
			ids.splice(from, 1);
			ids.splice(to, 0, id);
			setPending(ids);
			onCommit(ids);
		},
		[items, onCommit],
	);

	const handleProps = useCallback(
		(id: string): DragHandleProps => ({
			onPointerDown: (event) => {
				if (disabled || event.button !== 0) return;
				event.preventDefault();
				event.currentTarget.setPointerCapture(event.pointerId);
				document.body.style.userSelect = "none";
				// The pointer leaves the handle for the rows it passes over, and the hand stays closed.
				document.body.style.cursor = "grabbing";
				pointerY.current = event.clientY;
				setOrder(items.map((item) => item.id));
				setDraggingId(id);
				if (frame.current === null) frame.current = requestAnimationFrame(tick);
			},
			onPointerMove: (event) => {
				if (!live.current.draggingId) return;
				pointerY.current = event.clientY;
				follow(event.clientY);
			},
			onPointerUp: (event) => finish(event, true),
			onPointerCancel: (event) => finish(event, false),
			onKeyDown: (event) => {
				if (disabled) return;
				if (event.key === "ArrowUp" || event.key === "ArrowDown") {
					event.preventDefault();
					moveByKey(id, event.key === "ArrowUp" ? -1 : 1);
				}
			},
			style: {
				touchAction: "none",
				cursor: disabled ? "not-allowed" : draggingId === id ? "grabbing" : "grab",
			},
			"data-vaul-no-drag": true,
		}),
		[disabled, items, tick, follow, finish, moveByKey, draggingId],
	);

	const rowRef = useCallback(
		(id: string) => (element: HTMLElement | null) => {
			if (element) rows.current.set(id, element);
			else rows.current.delete(id);
		},
		[],
	);

	// A frame of the scroll must not outlive the screen.
	useEffect(
		() => () => {
			if (frame.current !== null) cancelAnimationFrame(frame.current);
			document.body.style.userSelect = "";
			document.body.style.cursor = "";
		},
		[],
	);

	return { items: shown, draggingId, rowRef, handleProps };
}

/**
 * The part of the window in which the page is seen: without what lies over its edges, such as the
 * header and the navigation of `AppShell` on a phone, which the page names in its `scroll-padding`.
 */
function visiblePage(page: Element): { top: number; bottom: number } {
	const { scrollPaddingTop, scrollPaddingBottom } = getComputedStyle(page);
	// `auto`, the initial value, is no number.
	const top = Number.parseFloat(scrollPaddingTop) || 0;
	const bottom = Number.parseFloat(scrollPaddingBottom) || 0;
	return { top, bottom: window.innerHeight - bottom };
}

/** The nearest scrollable parent; if there is none, the document scrolls. */
function scrollParent(element: HTMLElement | null): Element {
	let current = element?.parentElement ?? null;
	while (current) {
		const { overflowY } = getComputedStyle(current);
		if (
			(overflowY === "auto" || overflowY === "scroll") &&
			current.scrollHeight > current.clientHeight
		) {
			return current;
		}
		current = current.parentElement;
	}
	return document.scrollingElement ?? document.documentElement;
}
