import { createContext } from "react";
import type { UseScreenAddress } from "./address/address.js";
import type { EntityPreviewRegistry } from "./entity-preview/entity-previews.js";
import type { EntityFilterSelectRegistry } from "./global-filters/entity-filter-selects.js";

export interface DatasetContextValue {
	previews: EntityPreviewRegistry;
	selects: EntityFilterSelectRegistry;
	/** `undefined`: the application gives no address of its own, and the state lives in memory. */
	useAddress?: UseScreenAddress;
}

/** Without the provider there are neither previews nor selects, and the address is in memory. */
export const DatasetContext = createContext<DatasetContextValue>({ previews: {}, selects: {} });
