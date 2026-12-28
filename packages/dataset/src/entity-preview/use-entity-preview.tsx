import type { CollectionName } from "@verstat/contract";
import { useOverlayState } from "@verstat/ui";
import { Suspense, useCallback } from "react";
import { previewOf, useEntityPreviews } from "./entity-previews.js";
import { type PreviewEditHost, PreviewEditHostContext } from "./preview-edit-form.js";

interface Target {
	collection: CollectionName;
	entityId: string;
}

export interface UseEntityPreviewOptions {
	/** Something changed inside the preview: whoever called reads their data again. */
	onChanged?: () => void;
	/**
	 * The preview was closed from the inside, by the cross, Escape or the backdrop. Closing by
	 * `close()` isn't told here: whoever called knows of it.
	 *
	 * It is for whoever keeps the open preview somewhere besides the hook. The manager of a
	 * collection writes it into the address, and takes it off by this signal.
	 */
	onClose?: () => void;
	/**
	 * The host of the form of editing: the preview opens and closes it by `usePreviewEditForm`, and
	 * the state lives with the host. The manager of a collection keeps it in the address. Without the
	 * option the form lives inside the preview.
	 */
	edit?: PreviewEditHost;
}

export interface UseEntityPreviewResult {
	/**
	 * Opens a preview. The collection is by default the one the hook was made with; the second
	 * argument opens another one, such as the customer from the preview of an order.
	 */
	open: (entityId: string, collection?: CollectionName) => void;
	close: () => void;
	/** The ready node: it is rendered where the hook is called. */
	node: React.ReactNode;
}

/**
 * Opens a preview: the life of the overlay, and finding the component by the name of the
 * collection.
 *
 * It takes three props off the caller, `canRender`, `isActive` and `onExited`, which belong
 * together: to mix them up is to break the animation of closing with no word about it.
 *
 * **The node is rendered in place, and not in a global layer.** It is tempting to put one preview
 * at the root of the application, to open it from anywhere. But then the preview wouldn't know whom
 * to tell of a change, and `onChanged` would have to be carried along. Rendered in the tree of the
 * caller, it stays an ordinary prop, and the stack comes by itself: a preview opened from a preview
 * lives inside the first one, and closing the parent takes the child along.
 */
export function useEntityPreview(
	defaultCollection?: CollectionName,
	options?: UseEntityPreviewOptions,
): UseEntityPreviewResult {
	const previews = useEntityPreviews();
	const overlay = useOverlayState<Target>();
	const { open: openOverlay, close: closeOverlay } = overlay;
	const onChanged = options?.onChanged;
	const onClosed = options?.onClose;

	const closeFromInside = useCallback(() => {
		closeOverlay();
		onClosed?.();
	}, [closeOverlay, onClosed]);

	const open = useCallback(
		(entityId: string, collection?: CollectionName) => {
			const target = collection ?? defaultCollection;
			if (!target) {
				throw new Error(
					"@verstat/dataset: useEntityPreview was given a collection neither when made nor when opened.",
				);
			}
			openOverlay({ collection: target, entityId });
		},
		[defaultCollection, openOverlay],
	);

	let node: React.ReactNode = null;
	if (overlay.canRender && overlay.data) {
		const Preview = previewOf(previews, overlay.data.collection);
		node = (
			// The components of the map are lazy: a chunk is loaded when a preview opens, and not when
			// whoever can open it is mounted.
			<Suspense fallback={null}>
				{/* The host of the form is always set, and without the option it is `null`: a preview
				    opened from a preview mustn't inherit the host of the outer one. */}
				<PreviewEditHostContext.Provider value={options?.edit ?? null}>
					<Preview
						entityId={overlay.data.entityId}
						open={overlay.isActive}
						onExited={overlay.onExited}
						onClose={closeFromInside}
						onChanged={onChanged}
					/>
				</PreviewEditHostContext.Provider>
			</Suspense>
		);
	}

	return { open, close: overlay.close, node };
}
