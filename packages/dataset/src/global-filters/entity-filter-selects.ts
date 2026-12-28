import type { CollectionName } from "@verstat/contract";
import type { SelectBaseProps } from "@verstat/ui";
import { type ComponentType, useContext } from "react";
import { DatasetContext } from "../dataset-context.js";

/**
 * The map "collection → select" that the application puts together: by what a record is chosen in a
 * global filter. The forms draw the fields of links by the same map, and the application gives it
 * to both providers.
 */
export type EntityFilterSelectRegistry = Partial<
	Record<CollectionName, ComponentType<SelectBaseProps>>
>;

/**
 * The select of a collection from `DatasetProvider`. Without it, it is a mistake of the
 * declaration, and not an empty place: the filter is declared, and there is nothing to choose in it
 * by.
 */
export function useEntityFilterSelect(
	collection: CollectionName | undefined,
): ComponentType<SelectBaseProps> {
	const { selects } = useContext(DatasetContext);
	const select = collection && selects[collection];
	if (!select) {
		throw new Error(
			`@verstat/dataset: a filter by a record of the collection "${collection}" has no select. ` +
				"Add it to selects of <DatasetProvider> at the root of the application.",
		);
	}
	return select;
}
