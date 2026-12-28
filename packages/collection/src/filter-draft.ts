import { type GlobalFilters, stableKey } from "@verstat/dataset";

/**
 * The draft of the global filters, its rules without React.
 *
 * A draft is a draft, however many filters are in it: once something is changed, it can either be
 * applied, or set back to the value that was there before.
 */

/**
 * Which filters are changed: there is a change, and its value differs from the applied one.
 *
 * The meaning is compared, and not the reference: a pair of dates entered anew with the same
 * numbers isn't a change. Neither is one that brought the applied value back: the person has
 * thought better of it, and there is nothing to apply. What the place has fixed never changes.
 */
export function changedKeysOf(
	edits: Readonly<Record<string, unknown>>,
	applied: Readonly<Record<string, unknown>>,
	fixedKeys: ReadonlySet<string>,
): string[] {
	const changed: string[] = [];
	for (const [key, value] of Object.entries(edits)) {
		if (fixedKeys.has(key)) continue;
		if (stableKey(value ?? null) === stableKey(applied[key] ?? null)) continue;
		changed.push(key);
	}
	return changed;
}

/**
 * Whether the draft can be applied.
 *
 * All three conditions are needed: the filters are prepared, there is at least one change, and no
 * required filter is empty, since the server won't take a request without it.
 */
export function canApplyDraft(
	filters: GlobalFilters,
	draft: Readonly<Record<string, unknown>>,
	changeCount: number,
	isReady: boolean,
): boolean {
	if (!isReady || changeCount === 0) return false;
	return Object.entries(filters).every(
		([key, declared]) => !declared.required || draft[key] != null,
	);
}
