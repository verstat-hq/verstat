import { useMemo } from "react";
import type { UseScreenAddress } from "./address/address.js";
import { DatasetContext } from "./dataset-context.js";
import type { EntityPreviewRegistry } from "./entity-preview/entity-previews.js";
import type { EntityFilterSelectRegistry } from "./global-filters/entity-filter-selects.js";

export interface DatasetProviderProps {
	/**
	 * What a record is opened with: a preview for each collection that has one. The components are
	 * given by `lazy()`: each brings its sections, its forms and its nested lists, and a plain import
	 * would load half of the application for the first screen.
	 */
	previews?: EntityPreviewRegistry;
	/**
	 * What a record is chosen with in a global filter, `entityFilter`: a select for each collection
	 * that is filtered by. It is the same map that the forms draw the fields of links with.
	 */
	selects?: EntityFilterSelectRegistry;
	/**
	 * A hook that gives the address of the page: the filters and the open records live in it then.
	 * For React Router it is ready, `useReactRouterAddress` of `@verstat/dataset/react-router`.
	 * Without it the same state lives in memory.
	 *
	 * It is a hook, and not a value: the address lies in the context of the router, and can be read
	 * only from inside the tree. So the provider itself may stand above the router.
	 */
	useAddress?: UseScreenAddress;
	children: React.ReactNode;
}

/**
 * What an application says once to everything that shows records: beside its other providers, above
 * every screen.
 *
 * **A map of previews, and not an import,** since **there has to be one way** to a preview. It is
 * opened from places that know nothing of the entities: the results of a search, a schedule, the
 * preview of another record. The line of a search can't import thirty entities to be able to open
 * what it found.
 *
 * **The map is put together openly, and not by the entities themselves.** It is tempting to do
 * without the common file and let each entity register its preview, and that is a trap: the
 * registration would be a side effect of an import, and a module is imported only when somebody
 * uses it already.
 */
export function DatasetProvider({
	previews,
	selects,
	useAddress,
	children,
}: DatasetProviderProps): React.ReactElement {
	const value = useMemo(
		() => ({ previews: previews ?? {}, selects: selects ?? {}, useAddress }),
		[previews, selects, useAddress],
	);
	return <DatasetContext.Provider value={value}>{children}</DatasetContext.Provider>;
}
