import { useCallback, useLayoutEffect, useRef } from "react";

/**
 * Gives the focus back, when a window closes, to the element that had it when the window opened.
 * Goes into `onCloseAutoFocus` of the content of a Radix dialog.
 *
 * Radix returns the focus only to a `Dialog.Trigger`, and cancels its own common way of doing it.
 * The windows of the kit are opened by a prop and have no trigger, so without this the focus goes
 * to `body`, and a person with a keyboard starts from the top of the page.
 *
 * A focus that has moved on by itself meanwhile, such as into the next window, is left alone.
 */
export function useReturnFocus(open: boolean): (event: Event) => void {
	const before = useRef<Element | null>(null);
	const isOpen = useRef(open);

	// Before the content mounts: a field with `autoFocus` takes the focus while it mounts.
	useLayoutEffect(() => {
		isOpen.current = open;
		if (open) before.current ??= document.activeElement;
	}, [open]);

	return useCallback((event: Event) => {
		event.preventDefault();
		const element = before.current;
		if (!isOpen.current) before.current = null;
		if (document.activeElement && document.activeElement !== document.body) return;
		if (element instanceof HTMLElement && element.isConnected) {
			element.focus({ preventScroll: true });
		}
	}, []);
}
