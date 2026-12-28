import type { CollectionName } from "@verstat/contract";
import { useOverlayState } from "@verstat/ui";
import { useCallback, useEffect, useMemo } from "react";
import { useAddress, writeAddress } from "../address/address.js";
import { useEntityPreviews } from "./entity-previews.js";
import type { PreviewEditHost } from "./preview-edit-form.js";
import { useEntityPreview } from "./use-entity-preview.js";
import { useMissingPreviewWarning } from "./use-missing-preview-warning.js";

export interface UseEntityOverlaysOptions {
	/**
	 * The area of the component in the address: a preview is `<area>.preview`, its form of editing
	 * `<area>.edit`, and the form of creating `<area>.create`.
	 */
	scope: string;
	/** Whose preview opens by a record. */
	collection: CollectionName;
	/**
	 * Something changed, in the preview, in its form of editing or in the form of creating: the
	 * component reads its data again. The form tells of the fact, and not the overlay.
	 */
	onChanged: () => void;
}

/** The props of the form that an overlay opens, the same contract as the forms of entities have. */
export interface OverlayFormProps {
	open: boolean;
	onExited: () => void;
	/** Saved: the form closes, and the component reads everything again. */
	onSaved: () => void;
	/**
	 * Closed without saving; `changed` says whether anything changed inside, such as a customer added
	 * by "+". The form also gives it when "Back" closed it: taken off the page without closing by
	 * itself, it tells what it hasn't told yet.
	 */
	onClose: (changed: boolean) => void;
}

export interface EntityOverlays {
	preview: {
		/**
		 * Whether there is anything to open: the preview of the collection was given to
		 * `DatasetProvider`. If not, a record can't be pressed, `open` does nothing, and the parameter
		 * in the address means nothing.
		 */
		canOpen: boolean;
		/** Opens the preview of a record: `<area>.preview` is written into the address. */
		open: (entityId: string) => void;
		/** Whose preview is open, by the address. `null`, it is closed. */
		openId: string | null;
		/** The node of the preview: it is rendered where the hook is called. */
		node: React.ReactNode;
	};
	create: {
		/** Opens the form of creating: `<area>.create` is written into the address. */
		open: () => void;
		/** The form is mounted, the animation of closing included. */
		canRender: boolean;
		formProps: OverlayFormProps;
	};
}

/**
 * The overlays of a record in the address: a preview, its form of editing, and the form of
 * creating.
 *
 * It is a common part of any component that shows records: a line of a collection, a card of a
 * board and a marker of a map open the same preview.
 *
 * - **Opening adds an entry to the history,** and "Back" closes the overlay, leaving the person on
 *   the screen. What is open already is replaced, and gathers no entries.
 * - **Closing from the inside is a step back** when the entry was added by opening this overlay,
 *   and a replacement otherwise. What was opened by a link isn't closed by a step back: it would
 *   lead off the page.
 * - **"Back" closes an overlay by the same prop `open`.** The form tells of the changes inside:
 *   taken off the page without being closed, it gives `onClose(changed)`, the same way as by the
 *   cross.
 * - **The form of editing of a preview lives in the address beside it,** `<area>.edit` with the
 *   same identifier; a closed preview takes it along.
 */
export function useEntityOverlays(options: UseEntityOverlaysOptions): EntityOverlays {
	const { scope, collection, onChanged } = options;
	const keys = useMemo(
		() => ({ preview: `${scope}.preview`, edit: `${scope}.edit`, create: `${scope}.create` }),
		[scope],
	);
	const address = useAddress();

	const openOverlay = useCallback(
		(key: string, value: string) => {
			// Open already, so it is replaced, and gathers no entries: a line clicked while a preview is
			// open changes it, and "Back" still leads to the screen.
			writeAddress(address, { [key]: value }, address.search.has(key) ? null : key);
		},
		[address],
	);

	/**
	 * Closes an overlay. `inside` is what is open inside of it and closes together with it: the form
	 * of editing of a preview. A step back doesn't need to take it off, since the entry before the
	 * overlay has none of it.
	 */
	const closeOverlay = useCallback(
		(key: string, inside: readonly string[] = []) => {
			if (!address.search.has(key)) return;
			if (address.mark === key) {
				address.back();
				return;
			}
			const changes: Record<string, null> = { [key]: null };
			for (const nested of inside) changes[nested] = null;
			writeAddress(address, changes, null);
		},
		[address],
	);

	// Without a preview the parameter in the address means nothing: a link of an old version, or one
	// typed by hand, mustn't bring the screen down.
	const canOpenPreview = useEntityPreviews()[collection] !== undefined;
	useMissingPreviewWarning(collection, !canOpenPreview);
	const previewId = canOpenPreview ? address.search.get(keys.preview) : null;

	// The form of editing lives inside the preview, and in the address beside it: `orders.edit` with
	// the same identifier. Without an open preview the parameter means nothing.
	const isEditOpen = previewId !== null && address.search.get(keys.edit) === previewId;
	const editHost = useMemo<PreviewEditHost>(
		() => ({
			isOpen: isEditOpen,
			open: () => {
				if (previewId) openOverlay(keys.edit, previewId);
			},
			close: () => closeOverlay(keys.edit),
		}),
		[isEditOpen, previewId, openOverlay, closeOverlay, keys],
	);

	const previewHandle = useEntityPreview(collection, {
		onChanged,
		onClose: () => closeOverlay(keys.preview, [keys.edit]),
		edit: editHost,
	});
	const { open: showPreview, close: hidePreview } = previewHandle;
	useEffect(() => {
		if (previewId) showPreview(previewId);
		else hidePreview();
	}, [previewId, showPreview, hidePreview]);

	const isCreateOpen = address.search.has(keys.create);
	const createOverlay = useOverlayState();
	const { open: showCreate, close: hideCreate } = createOverlay;
	// "Back" took the entry of the form off, so the form is closed by the same prop `open`. It tells
	// of the changes inside by itself: taken off the page without being closed, it gives
	// `onClose(changed)`, the same way as by the cross.
	useEffect(() => {
		if (isCreateOpen) showCreate();
		else hideCreate();
	}, [isCreateOpen, showCreate, hideCreate]);

	const closeCreate = (changed: boolean) => {
		hideCreate();
		closeOverlay(keys.create);
		if (changed) onChanged();
	};

	return {
		preview: {
			canOpen: canOpenPreview,
			open: (entityId: string) => {
				if (canOpenPreview) openOverlay(keys.preview, entityId);
			},
			openId: previewId,
			node: previewHandle.node,
		},
		create: {
			open: () => openOverlay(keys.create, ""),
			canRender: createOverlay.canRender,
			formProps: {
				open: createOverlay.isActive,
				onExited: createOverlay.onExited,
				onSaved: () => closeCreate(true),
				onClose: closeCreate,
			},
		},
	};
}
