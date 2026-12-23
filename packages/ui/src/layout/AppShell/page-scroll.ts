import {
	type RefCallback,
	type RefObject,
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { isKeyboardOpen } from "../../utils/on-screen-keyboard.js";

/**
 * What scrolls in the shell:
 * - `page` — the page itself, on a phone: only its scroll collapses the bars of Safari, takes the
 *   page to the top by a tap on the status bar, and refreshes it by a pull at its very top;
 * - `main` — the working area, on a wide screen and in a shell inside another shell;
 * - `screen` — the areas of a screen that asked for it by `useScreenOwnsScroll()`.
 */
export type ShellScroller = "page" | "main" | "screen";

/** The height of a panel of the shell, `0` while it isn't drawn. The ref goes on the panel. */
export function usePanelHeight(): [RefCallback<HTMLElement>, number] {
	const [height, setHeight] = useState(0);
	const ref = useCallback((panel: HTMLElement | null) => {
		if (!panel) return;
		const measure = (): void => setHeight(panel.offsetHeight);
		// Before the first paint, so that the content is never drawn under the panel.
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(panel);
		return () => {
			observer.disconnect();
			setHeight(0);
		};
	}, []);
	return [ref, height];
}

/** Whether the focus is where a person types. */
function isTyping(): boolean {
	const focused = document.activeElement;
	return (
		focused instanceof HTMLElement &&
		(focused.isContentEditable || focused.matches("input, textarea, select"))
	);
}

/**
 * Whether the on-screen keyboard is open, while `active`.
 *
 * By the height alone it would stay open for good: a phone turned while the keyboard closes leaves
 * Safari with the height of the keyboard, until the next one. So the focus counts too.
 */
export function useKeyboardOpen(active: boolean): boolean {
	const [open, setOpen] = useState(false);
	useEffect(() => {
		const viewport = window.visualViewport;
		if (!active || !viewport) return;
		let timer = 0;
		const update = (): void => setOpen(isTyping() && isKeyboardOpen(viewport));
		// After the focus has come to the next field, if it goes there.
		const updateLater = (): void => {
			window.clearTimeout(timer);
			timer = window.setTimeout(update, 0);
		};
		update();
		viewport.addEventListener("resize", update);
		document.addEventListener("focusin", updateLater);
		document.addEventListener("focusout", updateLater);
		return () => {
			window.clearTimeout(timer);
			viewport.removeEventListener("resize", update);
			document.removeEventListener("focusin", updateLater);
			document.removeEventListener("focusout", updateLater);
			setOpen(false);
		};
	}, [active]);
	return open;
}

/**
 * When the page is moved after the keyboard began to close, ms. In the simulator either one is
 * enough; the second is for a keyboard that closes slower than there.
 */
const AFTER_KEYBOARD = [50, 350];

/** Moves the page by a pixel and back, so that the browser places anew what sticks to its edges. */
function placeStickyAnew(): void {
	const y = window.scrollY;
	const scrollTo = (top: number) => window.scrollTo({ top, behavior: "instant" });
	scrollTo(y + 1);
	// At its end the page goes no further.
	if (window.scrollY === y) scrollTo(y - 1);
	scrollTo(y);
}

/**
 * Puts what is `sticky` in the page back in its place after the keyboard. Where the page scrolls,
 * Safari on iOS leaves it drawn where it stood over the keyboard, such as a toolbar in the middle of
 * the screen, until the next scroll; what is `fixed` stands right.
 */
export function useStickyAfterKeyboard(keyboardOpen: boolean): void {
	const wasOpen = useRef(false);
	useEffect(() => {
		const closed = wasOpen.current && !keyboardOpen;
		wasOpen.current = keyboardOpen;
		if (!closed) return;
		const timers = AFTER_KEYBOARD.map((delay) => window.setTimeout(placeStickyAnew, delay));
		return () => timers.forEach(window.clearTimeout);
	}, [keyboardOpen]);
}

/**
 * Tells the browser what the fixed panels cover, while `active`: what it brings into view itself —
 * a field in focus, an anchor — then stops beside them, not under them.
 */
export function usePageScrollPadding(active: boolean, top: number, bottom: number): void {
	useLayoutEffect(() => {
		if (!active) return;
		const { style } = document.documentElement;
		style.scrollPaddingTop = `${top}px`;
		style.scrollPaddingBottom = `${bottom}px`;
		return () => {
			style.scrollPaddingTop = "";
			style.scrollPaddingBottom = "";
		};
	}, [active, top, bottom]);
}

/**
 * The place in the scroll of the shell:
 * - a change of the section opens it from the top;
 * - a change of what scrolls, as when a tablet is turned, keeps the place: the new element is put
 *   where the old one was. The two count from the same start within the padding of `main`, so one
 *   number serves both.
 *
 * The first draw moves nothing: after a reload, the browser puts the page back itself.
 */
export function useScrollPlace(
	scroller: ShellScroller,
	section: string,
	mainRef: RefObject<HTMLElement | null>,
): void {
	const place = useRef(0);
	const shown = useRef({ scroller, section });
	/** Where the scroll was put in this commit, for the effect that puts it there again. */
	const put = useRef<number | null>(null);

	const scrollTo = useCallback(
		(y: number) => {
			if (scroller === "page") window.scrollTo({ top: y, left: 0, behavior: "instant" });
			else if (mainRef.current) mainRef.current.scrollTop = scroller === "main" ? y : 0;
		},
		[scroller, mainRef],
	);

	useLayoutEffect(() => {
		const before = shown.current;
		if (before.scroller === scroller && before.section === section) return;
		shown.current = { scroller, section };
		if (before.section !== section) place.current = 0;
		put.current = place.current;
		scrollTo(place.current);
	}, [scroller, section, scrollTo]);

	// Remembered as it goes: by the time of a turn, the element that scrolled has no scroll left.
	useLayoutEffect(() => {
		const main = mainRef.current;
		if (scroller === "screen" || !main) return;
		const area = scroller === "page" ? window : main;
		const remember = (): void => {
			place.current = scroller === "main" ? main.scrollTop : window.scrollY;
		};
		area.addEventListener("scroll", remember, { passive: true });
		return () => area.removeEventListener("scroll", remember);
	}, [scroller, mainRef]);

	// Once more, for the content that was drawn after the first time. Not to the top: there is nothing
	// to wait for there, and on the way back the browser has already put the page where it was left.
	// biome-ignore lint/correctness/useExhaustiveDependencies: the scroll is put again at the same changes as above
	useEffect(() => {
		const y = put.current;
		put.current = null;
		if (!y) return;
		const timer = setTimeout(() => scrollTo(y), 0);
		return () => clearTimeout(timer);
	}, [scroller, section, scrollTo]);
}
