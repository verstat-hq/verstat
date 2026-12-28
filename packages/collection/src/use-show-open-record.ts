import type { TableHandle } from "@verstat/ui";
import { type RefObject, useCallback, useEffect, useRef } from "react";

export interface ShowOpenRecordInput {
	/** Whose preview is open, `preview.openId` of the manager; `null`, it is closed. */
	openId: string | null;
	/** The base is built: before that there are no rows, and the move waits. */
	isReady: boolean;
	/** The rows and the collapsed groups: when they change, the move is tried again. */
	rows: readonly unknown[];
	collapsed: ReadonlySet<string>;
	/** Expands the groups that the row of the record is collapsed in. */
	expandGroups: (keys: readonly string[]) => void;
}

/**
 * Goes to the row of the open preview.
 *
 * When a preview was opened not by a press on a row, but by a link or a step along the history, the
 * table or the list shows the row of its record and highlights it for a moment. When the row is in
 * collapsed groups they are expanded, and the move is tried once more. When the record isn't among
 * the rows, since it is filtered out or outside of the period, nothing is done.
 *
 * A preview opened by a press on a row isn't followed by a move: the row is before one's eyes. Such
 * an opening is marked by the function that the hook gives: it is called before the preview is
 * opened.
 *
 * The preview is tied to the collection only by the identifier of the record: what is in the
 * preview isn't the collection's business.
 */
export function useShowOpenRecord(
	handle: RefObject<TableHandle | null>,
	{ openId, isReady, rows, collapsed, expandGroups }: ShowOpenRecordInput,
): (id: string) => void {
	// The record whose row is still to be gone to; after the move or a refusal it is `null`.
	const pending = useRef<string | null>(null);
	// The record that the groups were expanded for already: they aren't expanded twice, so it can't
	// go round in a circle.
	const expandedFor = useRef<string | null>(null);
	// The preview opened by a press on a row.
	const openedFromList = useRef<string | null>(null);

	useEffect(() => {
		const fromList = openId !== null && openedFromList.current === openId;
		openedFromList.current = null;
		pending.current = openId !== null && !fromList ? openId : null;
		expandedFor.current = null;
	}, [openId]);

	// `rows` and `collapsed` are occasions to try again, and not what goes into the move.
	// biome-ignore lint/correctness/useExhaustiveDependencies: see above
	useEffect(() => {
		const id = pending.current;
		if (id === null || !isReady) return;

		const result = handle.current?.scrollToKey(id, { highlight: true });
		if (!result) return;
		if (result.status === "collapsed" && expandedFor.current !== id) {
			expandedFor.current = id;
			expandGroups(result.groupKeys);
			return;
		}
		pending.current = null;
	}, [openId, isReady, rows, collapsed, expandGroups, handle]);

	return useCallback((id: string) => {
		openedFromList.current = id;
	}, []);
}
