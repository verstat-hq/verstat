import type { CollectionName } from "@verstat/contract";
import { type ComponentType, useContext } from "react";
import { DatasetContext } from "../dataset-context.js";

/** What a preview has to do, so that it can be opened by the name of its collection. */
export interface EntityPreviewProps {
	entityId: string;
	/** Something changed inside: the preview has read itself again, and tells whoever opened it. */
	onChanged?: () => void;
	onClose: () => void;
	/** The life of the overlay: it comes from the hook, and not from the author of the preview. */
	open?: boolean;
	onExited?: () => void;
}

/** The map "collection → preview" that the application puts together. */
export type EntityPreviewRegistry = Partial<
	Record<CollectionName, ComponentType<EntityPreviewProps>>
>;

/** The map of the previews of the application, from `DatasetProvider`. */
export function useEntityPreviews(): EntityPreviewRegistry {
	return useContext(DatasetContext).previews;
}

/**
 * The preview of a collection, for whoever opens it directly. It throws when there is no preview:
 * the call is written in the code, and a gap is a mistake of the author. Whoever shows records asks
 * the map first: a lookup or a report is shown by a table without a preview too, and its line can't
 * be pressed then.
 *
 * The type of the map stays partial because it is filled as the entities of a product appear; that
 * it is complete is checked by a test of the application, and not by the type.
 */
export function previewOf(
	previews: EntityPreviewRegistry,
	collection: CollectionName,
): ComponentType<EntityPreviewProps> {
	const preview = previews[collection];
	if (!preview) {
		throw new Error(
			`@verstat/dataset: there is no preview of the collection "${collection}". ` +
				"Add it to previews of <DatasetProvider> at the root of the application.",
		);
	}
	return preview;
}
