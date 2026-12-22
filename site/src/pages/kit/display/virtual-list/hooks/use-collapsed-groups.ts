import { useCallback, useState } from "react";

export interface CollapsedGroups {
	/** The keys of the collapsed groups: what goes to the list in `collapsedGroupKeys`. */
	collapsed: ReadonlySet<string>;
	/** Collapse an expanded group or expand a collapsed one: the handler of `onGroupToggle`. */
	toggle: (key: string) => void;
}

/**
 * Which groups are collapsed, kept by the consumer: the list doesn't keep it, it gets a set of keys
 * and reports a press on a header. The reference to `toggle` stays the same.
 */
export function useCollapsedGroups(): CollapsedGroups {
	const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());

	const toggle = useCallback((key: string): void => {
		setCollapsed((current) => {
			const next = new Set(current);
			if (next.has(key)) next.delete(key);
			else next.add(key);
			return next;
		});
	}, []);

	return { collapsed, toggle };
}
