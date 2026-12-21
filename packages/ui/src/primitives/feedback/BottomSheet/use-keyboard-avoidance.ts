import { type RefObject, useEffect } from "react";

/**
 * How much lower than the window the visible area must become for the keyboard to count as
 * open. Small changes of the height (the browser's bar collapsing) are not the keyboard.
 */
const KEYBOARD_MIN_HEIGHT = 120;

/** The gap between the top of the sheet and the top of the visible area while the keyboard is open. */
const TOP_GAP = 16;

/** The margin of the focused field from the edges of the sheet's scrolling area. */
const FOCUS_MARGIN = 12;

/**
 * When to check the position again after a change of focus, ms. The keyboard slides in
 * with an animation, and Safari doesn't always send the `resize` of the visual viewport on
 * its last frame — without the re-checks, the sheet may stay under the keyboard.
 */
const SETTLE_CHECKS_MS = [100, 300, 600, 1000];

/**
 * Keeps the sheet above the on-screen keyboard: the bottom of the sheet at the bottom of
 * the visible area, its height no more than the visible area, the focused field inside the
 * sheet's scrolling.
 *
 * Its own adjustment instead of vaul's (`repositionInputs`): that one lifts the sheet by the
 * height of the keyboard, computing it as `innerHeight − visualViewport.height`, while
 * Safari on iOS 26, opening the keyboard, also scrolls the page under the sheet — and the
 * sheet moves up twice, beyond the edge of the screen.
 *
 * So the position here isn't computed from heights but **measured**: the sheet is moved by
 * as much as its bottom has drifted from the bottom of the visible area. It doesn't matter
 * who scrolled the page and by how much.
 *
 * @param sheetRef — the sheet itself (`position: fixed; bottom: 0`)
 * @param bodyRef — its scrolling area with the fields
 * @param active — the sheet is open
 */
export function useKeyboardAvoidance(
	sheetRef: RefObject<HTMLElement | null>,
	bodyRef: RefObject<HTMLElement | null>,
	active: boolean,
): void {
	useEffect(() => {
		const viewport = window.visualViewport;
		if (!active || !viewport) return;

		let frame = 0;
		// The scroll of the page at the moment of opening: Safari, showing the focused field,
		// scrolls the page under the sheet, and it is put back.
		const pageScroll = window.scrollY;

		const reset = (sheet: HTMLElement): void => {
			sheet.style.bottom = "";
			sheet.style.maxHeight = "";
		};

		const update = (): void => {
			frame = 0;
			const sheet = sheetRef.current;
			if (!sheet) return;

			const keyboardOpen = window.innerHeight - viewport.height > KEYBOARD_MIN_HEIGHT;
			if (!keyboardOpen) {
				reset(sheet);
				return;
			}

			sheet.style.maxHeight = `${viewport.height - TOP_GAP}px`;
			const bottom = Number.parseFloat(sheet.style.bottom) || 0;
			const gap = viewport.height - sheet.getBoundingClientRect().bottom;
			sheet.style.bottom = `${bottom - gap}px`;

			revealFocused(sheet, bodyRef.current);
		};

		const schedule = (): void => {
			if (!frame) frame = requestAnimationFrame(update);
		};

		const keepPageScroll = (): void => {
			if (window.scrollY !== pageScroll) window.scrollTo(window.scrollX, pageScroll);
			schedule();
		};

		let settleTimers: number[] = [];
		const scheduleSettled = (): void => {
			for (const timer of settleTimers) window.clearTimeout(timer);
			settleTimers = SETTLE_CHECKS_MS.map((delay) => window.setTimeout(schedule, delay));
			schedule();
		};

		viewport.addEventListener("resize", schedule);
		viewport.addEventListener("scroll", schedule);
		window.addEventListener("scroll", keepPageScroll);
		document.addEventListener("focusin", scheduleSettled);
		document.addEventListener("focusout", scheduleSettled);
		schedule();

		return () => {
			cancelAnimationFrame(frame);
			for (const timer of settleTimers) window.clearTimeout(timer);
			viewport.removeEventListener("resize", schedule);
			viewport.removeEventListener("scroll", schedule);
			window.removeEventListener("scroll", keepPageScroll);
			document.removeEventListener("focusin", scheduleSettled);
			document.removeEventListener("focusout", scheduleSettled);
			if (sheetRef.current) reset(sheetRef.current);
		};
	}, [active, sheetRef, bodyRef]);
}

/** Scrolls the sheet's area so that the focused field is fully visible. */
function revealFocused(sheet: HTMLElement, body: HTMLElement | null): void {
	const focused = document.activeElement;
	if (!body || !(focused instanceof HTMLElement) || !sheet.contains(focused)) return;

	const field = focused.getBoundingClientRect();
	const area = body.getBoundingClientRect();
	if (field.bottom > area.bottom - FOCUS_MARGIN) {
		body.scrollTop += field.bottom - area.bottom + FOCUS_MARGIN;
	} else if (field.top < area.top + FOCUS_MARGIN) {
		body.scrollTop -= area.top - field.top + FOCUS_MARGIN;
	}
}
