import { useEffect, useRef } from "react";

/** The mark of a panel of the kit, by which a window finds the ones drawn in it. */
const PANEL = "data-kit-panel";

/**
 * What a window looks for in itself. A tooltip is a panel for Esc alone: it closes by itself on a press,
 * and a person who presses outside has the window in mind.
 */
const OPEN_FOR = {
	keydown: `[${PANEL}]:not([data-state="closed"])`,
	pointerdown: `[${PANEL}][data-state="open"]`,
};

/**
 * Goes on the content of every panel of the kit on Radix: a list of choices, a calendar, a menu, a hint.
 * The window that holds the panel sees it by this, and leaves Esc to it: `useUnderPanel`.
 *
 * The panel closes on Esc by itself, and doesn't wait for Radix. The window may hear the key first, and
 * has to cancel it so as to stay; Radix closes nothing by a key that is cancelled.
 */
export function panelInWindow(close: (event: KeyboardEvent) => void) {
	return {
		[PANEL]: "",
		onEscapeKeyDown: (event: KeyboardEvent) => {
			// Radix would call for the closing once more.
			event.preventDefault();
			close(event);
		},
	};
}

/**
 * For a window on Radix: while a panel of the kit stands open in it, Esc and a press outside are for the
 * panel alone, and the next ones for the window.
 *
 * Radix leaves Esc to the upper layer itself, but only among the layers of one copy of
 * `@radix-ui/react-dismissable-layer`. A lock file older than the kit may hold two, and then each takes
 * its own layer for the upper one. A press outside it gives to every layer, with one copy as well.
 *
 * `windowRef` goes on the content of the window, and `unlessUnderPanel` around each of its answers to
 * Esc and to a press outside.
 */
export function useUnderPanel(open: boolean) {
	const windowRef = useRef<HTMLDivElement>(null);
	const isUnderPanel = useRef(false);

	useEffect(() => {
		if (!open) return;
		// Before anybody has answered: a window hears of a press only after its click, when the panel has
		// closed already.
		const look = (event: Event): void => {
			if (event instanceof KeyboardEvent && event.key !== "Escape") return;
			const panel = OPEN_FOR[event.type as keyof typeof OPEN_FOR];
			isUnderPanel.current = windowRef.current?.querySelector(panel) != null;
		};
		window.addEventListener("keydown", look, { capture: true });
		window.addEventListener("pointerdown", look, { capture: true });
		return () => {
			window.removeEventListener("keydown", look, { capture: true });
			window.removeEventListener("pointerdown", look, { capture: true });
		};
	}, [open]);

	const unlessUnderPanel =
		<E extends Event>(answer?: (event: E) => void) =>
		(event: E): void => {
			if (isUnderPanel.current) event.preventDefault();
			else answer?.(event);
		};

	return { windowRef, unlessUnderPanel };
}
