import {
	createContext,
	type RefCallback,
	useCallback,
	useContext,
	useLayoutEffect,
	useState,
} from "react";

/**
 * What a toast finds its place by: the working area, whose left edge it keeps to, and the bars at the
 * bottom, which it stands above. The shell, the toolbar and the windows report themselves, so an
 * application sets nothing.
 */
export type ToastLandmark = "area" | "bar";

export interface ToastLandmarks {
	add: (kind: ToastLandmark, element: HTMLElement) => () => void;
	of: (kind: ToastLandmark) => readonly HTMLElement[];
	/** Calls `listener` whenever a landmark comes or goes. */
	subscribe: (listener: () => void) => () => void;
}

export const ToastLandmarksContext = createContext<ToastLandmarks | null>(null);

export function createToastLandmarks(): ToastLandmarks {
	const elements = { area: new Set<HTMLElement>(), bar: new Set<HTMLElement>() };
	const listeners = new Set<() => void>();
	const tell = (): void => {
		for (const listener of listeners) listener();
	};
	return {
		add: (kind, element) => {
			elements[kind].add(element);
			tell();
			return () => {
				elements[kind].delete(element);
				tell();
			};
		},
		of: (kind) => [...elements[kind]],
		subscribe: (listener) => {
			listeners.add(listener);
			return () => void listeners.delete(listener);
		},
	};
}

/** A `ref` for an element a toast finds its place by. Without a provider of toasts it does nothing. */
export function useToastLandmark(kind: ToastLandmark, active = true): RefCallback<HTMLElement> {
	const landmarks = useContext(ToastLandmarksContext);
	return useCallback(
		(element: HTMLElement | null) => {
			if (element && active) return landmarks?.add(kind, element);
		},
		[landmarks, kind, active],
	);
}

/** Where toasts stand, px from the edges of the window. */
export interface ToastPlace {
	left: number;
	width: number;
	/** `0`: nothing stands at the bottom, and the toast keeps to the edge of the screen by itself. */
	above: number;
}

/** A bar no farther than this from the edge, or from the bar under it, still stands at it, px. */
const NEAR = 56;

/** How much of the window the bars at its bottom take over the width from `left` to `right`, px. */
export function coveredAtBottom(
	bars: readonly Pick<DOMRect, "left" | "right" | "top" | "bottom">[],
	{ left, right, bottom, height }: { left: number; right: number; bottom: number; height: number },
): number {
	let edge = bottom;
	const inTheWay = bars
		.filter((bar) => bar.bottom > bar.top && bar.left < right && bar.right > left)
		.sort((a, b) => b.bottom - a.bottom);
	for (const bar of inTheWay) {
		if (bar.top < edge && bar.bottom >= edge - NEAR) edge = bar.top;
	}
	return height - edge;
}

/**
 * Where toasts stand now, while there are any. It is measured again when something moves.
 *
 * On a phone a sheet covers the bars of the page, which it hides from a screen reader too: there the
 * toast stands above the buttons of the sheet alone. On a wide screen a window leaves them in sight,
 * and the toast doesn't jump as one opens.
 */
export function useToastPlace(
	active: boolean,
	isPhone: boolean,
	landmarks: ToastLandmarks,
): ToastPlace {
	const [place, setPlace] = useState<ToastPlace>({ left: 0, width: 0, above: 0 });

	useLayoutEffect(() => {
		if (!active) return;

		const measure = (): void => {
			const root = document.documentElement;
			const area = landmarks.of("area").at(-1)?.getBoundingClientRect();
			const left = area?.left ?? 0;
			const width = area?.width || root.clientWidth;
			// The keyboard of a phone makes the visible area lower, and not the window.
			const visible = window.visualViewport;
			const bottom = visible
				? Math.min(root.clientHeight, visible.offsetTop + visible.height)
				: root.clientHeight;
			const bars = landmarks
				.of("bar")
				.filter((bar) => getComputedStyle(bar).visibility !== "hidden")
				.filter((bar) => !(isPhone && bar.closest('[aria-hidden="true"]')))
				.map((bar) => bar.getBoundingClientRect());
			const above = coveredAtBottom(bars, {
				left,
				right: left + width,
				bottom,
				height: root.clientHeight,
			});
			setPlace((now) =>
				now.left === left && now.width === width && now.above === above
					? now
					: { left, width, above },
			);
		};

		const sizes = new ResizeObserver(measure);
		const observe = (): void => {
			sizes.disconnect();
			sizes.observe(document.documentElement);
			for (const kind of ["area", "bar"] as const) {
				for (const element of landmarks.of(kind)) sizes.observe(element);
			}
			measure();
		};
		observe();
		const unsubscribe = landmarks.subscribe(observe);
		// A toolbar that sticks to the bottom of a short page rides with it; a bar slides in with its sheet.
		const events = ["scroll", "animationend", "transitionend"];
		const options = { capture: true, passive: true };
		for (const name of events) document.addEventListener(name, measure, options);
		window.visualViewport?.addEventListener("resize", measure);
		window.visualViewport?.addEventListener("scroll", measure);
		return () => {
			unsubscribe();
			sizes.disconnect();
			for (const name of events) document.removeEventListener(name, measure, options);
			window.visualViewport?.removeEventListener("resize", measure);
			window.visualViewport?.removeEventListener("scroll", measure);
		};
	}, [active, isPhone, landmarks]);

	return place;
}
