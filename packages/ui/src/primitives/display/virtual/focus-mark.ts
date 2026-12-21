/**
 * Where the keyboard focus stands: a record, not a number.
 *
 * After a search, a sort or a change of grouping, the number of a row points to
 * another record. So the key of the item is remembered — for a row, the pair of
 * "the group and the key of the record" — and the record itself; the number stays
 * a hint of where to look first.
 */
export interface FocusMark {
	/** The number of the item at the moment the focus came to it. */
	index: number;
	/** The key of the item; null: the focus hasn't been put anywhere yet. */
	key: string | null;
	/** The key of the record of a row; null for the header of a group. */
	record: string | null;
}

export const INITIAL_FOCUS: FocusMark = { index: 0, key: null, record: null };

/**
 * The number of the item the focus stands on now.
 *
 * In order: the same item where it was chosen or where it was seen last; the same
 * item in a new place; the first row of the same record, when the pair is gone,
 * such as after a change of grouping; the place where it was seen last, when the
 * record is gone and a neighbor took its place. The items are gone through only
 * when another item stands in the old place, that is, once per change of the rows.
 */
export function resolveFocus(
	mark: FocusMark,
	length: number,
	keyOf: (index: number) => string,
	recordOf: (index: number) => string | null,
	lastIndex: number = mark.index,
): number {
	if (length === 0) return 0;
	const samePlace = Math.min(lastIndex, length - 1);
	if (mark.key === null) return samePlace;
	for (const hint of [lastIndex, mark.index]) {
		if (hint < length && keyOf(hint) === mark.key) return hint;
	}

	let sameRecord = -1;
	for (let i = 0; i < length; i++) {
		if (keyOf(i) === mark.key) return i;
		if (sameRecord < 0 && mark.record !== null && recordOf(i) === mark.record) sameRecord = i;
	}
	return sameRecord >= 0 ? sameRecord : samePlace;
}
