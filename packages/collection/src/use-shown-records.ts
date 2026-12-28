import type { Ordering } from "@verstat/dataset";
import { useEffect, useRef } from "react";

/** What the collection shows now. */
export interface CollectionShown<TItem> {
	/**
	 * The records after the search and the filters, in the order of the screen. Each is here once,
	 * also when it stands in several groups of a grouping by a list; the collapsed ones are here too.
	 */
	items: readonly TItem[];
	/** How many groups of the top level there are. Without a grouping, zero. */
	groupCount: number;
}

/**
 * Tells the outside that what is shown has changed, by a reading, the search, a filter or the
 * order.
 */
export function useShownRecords<TItem>(
	{ rows, groups }: Pick<Ordering<TItem>, "rows" | "groups">,
	isReady: boolean,
	onChange: ((shown: CollectionShown<TItem>) => void) | undefined,
): void {
	const latest = useRef(onChange);
	latest.current = onChange;

	useEffect(() => {
		if (!isReady) return;
		latest.current?.({
			items: groups.length > 0 ? [...new Set(rows)] : rows,
			groupCount: groups.filter((group) => group.depth === 0).length,
		});
	}, [rows, groups, isReady]);
}
