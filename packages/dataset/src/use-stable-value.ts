import { useRef } from "react";
import { stableKey } from "./global-filters/rules.js";

/**
 * The same value by its meaning is the same reference.
 *
 * The labels, the texts of the filters, `fixed` and `initial` are written as objects in the markup,
 * and a new reference comes at every render. There is no need to build the columns and the options
 * anew by it: the contents are compared, and whoever writes a screen needn't remember `useMemo`.
 *
 * Only for data: functions aren't a part of the contents.
 */
export function useStableValue<T>(value: T): T {
	const ref = useRef<{ key: string; value: T } | null>(null);
	const key = stableKey(value);
	if (!ref.current || ref.current.key !== key) ref.current = { key, value };
	return ref.current.value;
}
