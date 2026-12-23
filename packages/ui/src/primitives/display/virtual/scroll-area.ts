import { type RefObject, useLayoutEffect, useMemo, useRef, useState } from "react";
import { type PageInsets, usePageInsets } from "../../../utils/page-insets.js";
import { scrollContainerOf } from "../../../utils/scroll-container.js";

/**
 * What changed the place in the scroll:
 * - `scroll` — it was scrolled;
 * - `shift` — it wasn't, and the place is another one: what stands above the list changed its
 *   height, or what covers the page did. An element with a scroll of its own never sends it.
 */
export type ScrollAreaEvent = "scroll" | "shift";

/**
 * Where a table or a list scrolls, as the hooks of the core see it: the position counts from the
 * start of the list. An element that scrolls is such an area as it is.
 */
export interface ScrollArea {
	scrollTop: number;
	readonly scrollHeight: number;
	readonly clientHeight: number;
	addEventListener(
		type: ScrollAreaEvent,
		listener: () => void,
		options?: AddEventListenerOptions,
	): void;
	removeEventListener(type: ScrollAreaEvent, listener: () => void): void;
}

/** The area of a list that scrolls with the page. */
export interface PageScrollArea extends ScrollArea {
	/** What scrolls: the window, or a `main` that scrolls in place of the page. */
	readonly scroller: HTMLElement | Window;
	/** Tells the listeners that the place changed with no scroll. */
	shift(): void;
	/** Watches for such changes; returns the way to stop. */
	watch(): () => void;
}

/**
 * An area that is a part of the page: from what covers the page at the top to what covers it at the
 * bottom. Zero is where the top of the list stands right under what covers the top; above that, while
 * the list begins lower on the screen, the position is negative.
 *
 * The place comes from the rectangle of the list on the screen, not from `scrollY`: it is right
 * whatever stands above the list, and when a library fixes the `body` while its dialog is open.
 */
function pageScrollArea(
	root: RefObject<HTMLElement | null>,
	container: HTMLElement | null,
	covered: RefObject<PageInsets>,
): PageScrollArea {
	const shifted = new Set<() => void>();

	/** The part of the screen where the page is seen, from the line where `top: 0` sticks. */
	const view = (): { top: number; height: number } => {
		if (container) {
			const { top } = container.getBoundingClientRect();
			// Browsers stick things below the padding of the container, such as that of `main`.
			const padding = Number.parseFloat(getComputedStyle(container).paddingTop) || 0;
			return {
				top: top + container.clientTop + padding,
				height: container.clientHeight - padding,
			};
		}
		// Safari lowers `innerHeight` for the keyboard and raises it when its bars collapse; the rows
		// are drawn for the larger one.
		return { top: 0, height: Math.max(window.innerHeight, document.documentElement.clientHeight) };
	};

	/** How far the page can still be scrolled down. */
	const left = (): number =>
		container
			? container.scrollHeight - container.clientHeight - container.scrollTop
			: document.documentElement.scrollHeight - window.innerHeight - window.scrollY;

	const area: PageScrollArea = {
		get scroller() {
			return container ?? window;
		},
		get scrollTop() {
			const top = root.current?.getBoundingClientRect().top ?? 0;
			return view().top + covered.current.top - top;
		},
		set scrollTop(value) {
			// No further than the end of the page: Safari on iOS would go past it and bounce back, and the
			// way back would count as a scroll up.
			const top = Math.min(value - area.scrollTop, left());
			area.scroller.scrollBy({ top, behavior: "instant" });
		},
		get clientHeight() {
			return Math.max(0, view().height - covered.current.top - covered.current.bottom);
		},
		get scrollHeight() {
			return area.scrollTop + left() + area.clientHeight;
		},
		addEventListener(type, listener, options) {
			if (type === "shift") shifted.add(listener);
			else area.scroller.addEventListener("scroll", listener, options);
		},
		removeEventListener(type, listener) {
			if (type === "shift") shifted.delete(listener);
			else area.scroller.removeEventListener("scroll", listener);
		},
		shift() {
			for (const listener of shifted) listener();
		},
		watch() {
			// Whatever grows above the list makes the boxes the list stands in taller.
			const observer = new ResizeObserver(area.shift);
			for (let box = root.current?.parentElement; box; box = box.parentElement) {
				observer.observe(box);
				if (box === container || box === document.body) break;
			}
			window.addEventListener("resize", area.shift);
			return () => {
				observer.disconnect();
				window.removeEventListener("resize", area.shift);
			};
		},
	};
	return area;
}

export interface ListScroll {
	/** The area for the hooks of the core. */
	scrollRef: RefObject<ScrollArea | null>;
	/** The same area when the list scrolls with the page; `null`: the list scrolls itself. */
	page: PageScrollArea | null;
	/** How much of the page is covered at the top, px: what sticks in the list stands under it. */
	coveredTop: number;
}

/**
 * The area a list scrolls in: its own root, or the page the root stands in.
 *
 * The heights of the shell's panels come from the shell; `pinnedTop` is what the consumer has stuck
 * under them.
 */
export function useListScroll(
	rootRef: RefObject<HTMLElement | null>,
	withPage: boolean,
	pinnedTop: number,
): ListScroll {
	const insets = usePageInsets();
	const top = withPage ? insets.top + pinnedTop : 0;
	const bottom = withPage ? insets.bottom : 0;
	const covered = useRef<PageInsets>({ top, bottom });
	covered.current = { top, bottom };

	// On a wide screen it is `main` that scrolls. The shell changes its heights together with what
	// scrolls, as when a tablet is turned.
	const [container, setContainer] = useState<HTMLElement | null>(null);
	// biome-ignore lint/correctness/useExhaustiveDependencies: looked up anew when the shell changes
	useLayoutEffect(() => {
		if (withPage && rootRef.current) setContainer(scrollContainerOf(rootRef.current));
	}, [withPage, rootRef, insets]);

	const [page, scrollRef] = useMemo(() => {
		const area = withPage ? pageScrollArea(rootRef, container, covered) : null;
		return [area, area ? { current: area } : rootRef] as const;
	}, [withPage, rootRef, container]);

	useLayoutEffect(() => page?.watch(), [page]);
	// biome-ignore lint/correctness/useExhaustiveDependencies: the place changes with what covers the page
	useLayoutEffect(() => page?.shift(), [page, top, bottom]);

	return { scrollRef, page, coveredTop: top };
}
