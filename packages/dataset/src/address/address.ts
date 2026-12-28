import { useContext } from "react";
import { DatasetContext } from "../dataset-context.js";
import { useMemoryAddress } from "./memory-address.js";

/**
 * The address of the page as the parts of this package see it: the query of the present entry of
 * the history, and the moves along the history.
 *
 * **Why an interface and not a router.** The router is chosen by the project. The parts read and
 * write the address through this contract, and the application gives `DatasetProvider` an
 * implementation over its own router.
 *
 * **Why a mark.** Opening a preview or a form adds an entry to the history, so "Back" closes the
 * overlay and leaves the person on the screen. To close it by the cross, then, is also right by a
 * step back, and not by replacing the entry: otherwise the history gathers equal entries of the
 * screen, and "Back" after each closed preview first leads nowhere. But a step back is right only
 * when the entry before is exactly this one without the overlay. That is what the mark says: the
 * entry was added by opening the overlay with such a key, and nothing else in the address has
 * changed since. An entry opened by a link has no mark, and closing the overlay there takes the
 * parameter off by a replacement.
 */
export interface ScreenAddress {
	/** The query of the present entry of the history. It changes only through `navigate`. */
	search: URLSearchParams;
	/**
	 * The mark of the present entry of the history; `null`, there is no mark.
	 *
	 * It has to live through a refresh of the page and a move forward along the history: in React
	 * Router it is the `state` of an entry, which the browser keeps together with it.
	 */
	mark: string | null;
	/**
	 * Goes to a new query.
	 *
	 * - `replace: false`, as a new entry of the history;
	 * - `replace: true`, by replacing the present one.
	 *
	 * The mark is written as it was given, `null` too: it is decided by whoever writes.
	 */
	navigate: (search: URLSearchParams, options: { replace: boolean; mark: string | null }) => void;
	/** A step back along the history. */
	back: () => void;
}

/**
 * The hook of the application that gives the address. It is called inside the router, as any hook
 * of a screen.
 */
export type UseScreenAddress = () => ScreenAddress;

/**
 * The address that the application connected by `DatasetProvider`; without one it is the address in
 * the memory, and the address bar doesn't change, `useMemoryAddress`.
 */
export function useAddress(): ScreenAddress {
	const useConfigured = useContext(DatasetContext).useAddress ?? useMemoryAddress;
	return useConfigured();
}

/**
 * What the same handler has written, by the query it started from.
 *
 * The address comes with a render, and a second call in the same handler sees the old one: without
 * this memory it would write its change over the old query, and the first change would be lost. It
 * lives to the end of the handler, and then a new render comes.
 */
const written = new WeakMap<URLSearchParams, Pick<ScreenAddress, "search" | "mark">>();

/**
 * The query as it is after what the same handler has written already. Whoever keeps several values
 * under one key, as the global filters do, puts a change over this one, and not over the query of the
 * render: otherwise two changes in one handler would wipe each other.
 */
export function writtenSearch(address: ScreenAddress): URLSearchParams {
	return (written.get(address.search) ?? address).search;
}

/**
 * Writes a change into the address.
 *
 * - `push` is the key of the overlay that opens: a new entry of the history with the mark of this
 *   key.
 * - Without `push` the present entry is replaced. The mark stays only when the change is about the
 *   one marked overlay: then the entry before is still exactly this one without it. Any other
 *   change takes the mark off, since a step back would undo it too.
 *
 * There is one function for everything that writes into the address, the global filters and the
 * overlays: there is one rule of the mark, and nowhere for it to part. Several calls in one handler
 * add up: a filter can be changed and a record opened by one press.
 */
export function writeAddress(
	address: ScreenAddress,
	changes: Record<string, string | null>,
	push: string | null,
): void {
	const before = written.get(address.search) ?? address;
	const next = new URLSearchParams(before.search);
	for (const [key, value] of Object.entries(changes)) {
		if (value === null) next.delete(key);
		else next.set(key, value);
	}
	const keepsMark = Object.keys(changes).every((key) => key === before.mark);
	const mark = push ?? (keepsMark ? before.mark : null);

	const { search } = address;
	written.set(search, { search: next, mark });
	queueMicrotask(() => written.delete(search));

	address.navigate(next, { replace: push === null, mark });
}
