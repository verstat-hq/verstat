import { type OverlayStateResult, useOverlayState } from "@verstat/ui";
import { createContext, useContext, useEffect } from "react";

/**
 * The form of editing inside a preview, as its host sees it: whoever keeps it somewhere besides the
 * preview itself. The manager of a collection keeps it in the address, `orders.edit`.
 */
export interface PreviewEditHost {
	/** Whether the form is open, by the host. */
	isOpen: boolean;
	/** The preview asks to open the form: the host writes it down. */
	open: () => void;
	/** The preview closed the form: the host takes it off. */
	close: () => void;
}

/**
 * The host of the form of the nearest preview. `null`, there is none.
 *
 * `useEntityPreview` sets it around each preview it renders, and without a host sets `null`
 * explicitly: a preview opened from a preview would otherwise inherit the host of the outer one,
 * and write its form into the address of another.
 */
export const PreviewEditHostContext = createContext<PreviewEditHost | null>(null);

/**
 * The overlay of the form of editing inside a preview, in place of `useOverlayState()`, with the
 * same result.
 *
 * Without a host it is just `useOverlayState()`: the form opens and closes inside the preview. When
 * the manager of a collection opened the preview, the state of the form lives in the address:
 * opening it writes `orders.edit` as a new entry of the history, a link and a refresh of the page
 * open the form again, and "Back" closes only it.
 *
 * Closing by "Back" goes by the same prop `open` as always, and the preview knows nothing of an
 * address. The form tells of the changes inside by itself: taken off the page without being closed,
 * it gives `onClose(changed)`.
 */
export function usePreviewEditForm(): OverlayStateResult {
	const host = useContext(PreviewEditHostContext);
	const overlay = useOverlayState();
	const { open: show, close: hide } = overlay;
	const isOpen = host?.isOpen;

	useEffect(() => {
		if (isOpen === undefined) return;
		if (isOpen) show();
		else hide();
	}, [isOpen, show, hide]);

	if (!host) return overlay;

	return {
		...overlay,
		open: host.open,
		close: () => {
			// At once, without waiting for the address: a step back along the history of a browser is
			// asynchronous.
			hide();
			host.close();
		},
	};
}
