import { useMemo, useSyncExternalStore } from "react";
import type { ScreenAddress } from "./address.js";

interface Entry {
	search: URLSearchParams;
	mark: string | null;
}

/**
 * The beginning of the history: an empty query without a mark. The reference is stable, since React
 * compares it.
 */
const START: Entry = { search: new URLSearchParams(), mark: null };

let history: readonly Entry[] = [START];
const listeners = new Set<() => void>();

function current(): Entry {
	return history[history.length - 1] ?? START;
}

function write(next: readonly Entry[]): void {
	history = next;
	for (const listener of listeners) listener();
}

/**
 * A subscription. When the last listener is gone the history is forgotten: the person left the
 * screen and came back to a clean one, as with a real address, where each screen has its own.
 */
function subscribe(listener: () => void): () => void {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
		if (listeners.size === 0) history = [START];
	};
}

/**
 * The address in the memory, for an application that connected none: a collection works without a
 * router too, and the address bar doesn't change. There is no link to an open preview then, and
 * "Back" of the browser knows nothing of it.
 *
 * The history is a real one, with its entries and the mark: closing an overlay is a step back along
 * it, and both addresses have one rule of the mark, `writeAddress`.
 *
 * There is one state for all, and not one for each call: the filters and the overlays of one
 * component read the address apart, and have to see the same.
 */
export function useMemoryAddress(): ScreenAddress {
	const entry = useSyncExternalStore(subscribe, current, () => START);

	return useMemo(
		() => ({
			search: entry.search,
			mark: entry.mark,
			navigate: (search, { replace, mark }) =>
				write([...(replace ? history.slice(0, -1) : history), { search, mark }]),
			back: () => {
				if (history.length > 1) write(history.slice(0, -1));
			},
		}),
		[entry],
	);
}
