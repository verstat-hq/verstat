import { createContext, useContext } from "react";

const DataKeyContext = createContext("");

export interface DataKeyProviderProps {
	/** Whose the data below in the tree are. `null` means that it isn't known yet. */
	value: string | null;
	children: React.ReactNode;
}

/**
 * A reason to read again below in the tree: the one whose data they are has changed.
 *
 * The keys of nested providers add up. The session sets its own, an owner of the data sets another,
 * and the next one sets its own the same way, knowing nothing of its neighbors: when any of them
 * changes, the whole key does. A common component needs no more than that, whoever the owner is.
 */
export function DataKeyProvider({ value, children }: DataKeyProviderProps): React.ReactElement {
	const outer = useContext(DataKeyContext);
	return (
		<DataKeyContext.Provider value={`${outer}/${value ?? ""}`}>{children}</DataKeyContext.Provider>
	);
}

/** The key of the owners of the data at this place of the tree. It is compared, and never parsed. */
export function useDataKey(): string {
	return useContext(DataKeyContext);
}
