import { type RefObject, useEffect, useMemo, useRef, useState } from "react";
import { type FocusMark, INITIAL_FOCUS, resolveFocus } from "./focus-mark.js";

export interface RowKeyboardOptions {
	scrollRef: RefObject<HTMLElement | null>;
	/** How many items in the sequence. */
	length: number;
	/** The key of an item: by it the focus holds to a record, not to a number. */
	keyOf: (index: number) => string;
	/** The key of the record of a row; null for the header of a group. */
	recordOf: (index: number) => string | null;
	/** How many rows fit on a screen: for PageUp and PageDown. */
	pageSize: () => number;
	scrollToIndex: (index: number) => void;
	/** Enter on an item. */
	onActivate: (index: number) => void;
	/** The right or left arrow on the header of a group: expand or collapse it. */
	onExpand: (index: number, expand: boolean) => void;
}

export interface RowKeyboard {
	/** The item the table's focus stands on: it gets the table's tab stop. */
	focusIndex: number;
	onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
	/** Remember an item as the current one: after a mouse click, the keyboard goes on from it. */
	focusAt: (index: number) => void;
}

/**
 * The keyboard by rows: the table is one tab stop, the arrows go through the
 * rows, Home and End to the start and the end, PageUp and PageDown by a screen,
 * Enter does the same as a click.
 *
 * The focus moves after the row is in the window: first the scroll, then — once
 * the row is rendered — the focus itself, without the browser scrolling again.
 * Keys pressed inside the controls of a cell belong to them: only the keys pressed
 * on the row itself are handled.
 *
 * The focus holds to a record: after a search, a sort or a change of grouping, the
 * tab stop and the row that doesn't leave the markup are the same record, not the
 * one that took its number.
 */
export function useRowKeyboard({
	scrollRef,
	length,
	keyOf,
	recordOf,
	pageSize,
	scrollToIndex,
	onActivate,
	onExpand,
}: RowKeyboardOptions): RowKeyboard {
	const [mark, setMark] = useState<FocusMark>(INITIAL_FOCUS);
	const pending = useRef<number | null>(null);
	// Where the focus stood on the last render: if its record is gone, a neighbor takes its place.
	const lastIndex = useRef(0);
	// The last place is read when the focus is recounted, and is no reason to recount it.
	const current = useMemo(
		() => resolveFocus(mark, length, keyOf, recordOf, lastIndex.current),
		[mark, length, keyOf, recordOf],
	);
	useEffect(() => {
		lastIndex.current = current;
	}, [current]);

	const remember = (index: number): void => {
		setMark({ index, key: keyOf(index), record: recordOf(index) });
	};

	// The row may not be in the window yet: the focus is put on the first render that has it. The
	// header of a group may have a sticky copy, which is hidden from a screen reader and takes no
	// focus: it is the header itself that gets it.
	useEffect(() => {
		if (pending.current === null) return;
		const element = scrollRef.current?.querySelector<HTMLElement>(
			`[data-vt-index="${pending.current}"]:not([aria-hidden])`,
		);
		if (!element) return;
		element.focus({ preventScroll: true });
		pending.current = null;
	});

	const move = (index: number): void => {
		const next = Math.max(0, Math.min(length - 1, index));
		remember(next);
		pending.current = next;
		scrollToIndex(next);
	};

	const onKeyDown = (event: React.KeyboardEvent<HTMLElement>): void => {
		const row = (event.target as HTMLElement).closest<HTMLElement>("[data-vt-index]");
		if (!row || row !== event.target || length === 0) return;
		const at = Number(row.dataset.vtIndex);

		switch (event.key) {
			case "ArrowDown":
				move(at + 1);
				break;
			case "ArrowUp":
				move(at - 1);
				break;
			case "Home":
				move(0);
				break;
			case "End":
				move(length - 1);
				break;
			case "PageDown":
				move(at + pageSize());
				break;
			case "PageUp":
				move(at - pageSize());
				break;
			case "Enter":
				onActivate(at);
				break;
			case "ArrowRight":
				onExpand(at, true);
				break;
			case "ArrowLeft":
				onExpand(at, false);
				break;
			default:
				return;
		}
		event.preventDefault();
	};

	return { focusIndex: current, onKeyDown, focusAt: remember };
}
