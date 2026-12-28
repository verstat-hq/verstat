import { useCallback, useEffect, useRef } from "react";

export interface KeptFocusOptions {
	/** What stands in the list now, by the keys, in the order of the screen. */
	keys: readonly string[];
	/** What takes the focus in an item: usually the button that removes it. */
	targetOf: (item: HTMLElement) => HTMLElement | null;
	/** Where the focus goes when the list has become empty: to the button that everything began with. */
	fallback: React.RefObject<HTMLElement | null>;
}

export interface KeptFocus {
	/** Goes on the element of an item. */
	itemProps: (key: string) => {
		ref: (element: HTMLElement | null) => void;
		onFocus: () => void;
		onBlur: () => void;
	};
	/** Puts the focus into an item that is only being added, once it stands on the page. */
	focusWhenAdded: (key: string) => void;
}

/**
 * Keeps the place of the keyboard in a list whose items are taken off. The button that was pressed
 * goes away together with its item, and the browser drops the focus to the top of the page; here it
 * goes to the item that has taken the place, or to the last one.
 *
 * It answers only when the focus was in the item that has gone. The panel opened by an item counts as
 * a part of it: React carries its events up here.
 */
export function useKeptFocus({ keys, targetOf, fallback }: KeptFocusOptions): KeptFocus {
	const items = useRef(new Map<string, HTMLElement>());
	const focused = useRef<string | null>(null);
	const added = useRef<string | null>(null);
	const previous = useRef(keys);

	useEffect(() => {
		const before = previous.current;
		previous.current = keys;

		if (added.current !== null) {
			const item = items.current.get(added.current);
			if (item) {
				added.current = null;
				targetOf(item)?.focus();
			}
			return;
		}

		const gone = focused.current;
		if (gone === null || keys.includes(gone)) return;
		focused.current = null;
		// Somebody has taken the focus already, such as a window that opened by the same press.
		if (document.activeElement && document.activeElement !== document.body) return;

		const next = keys[Math.min(before.indexOf(gone), keys.length - 1)];
		const item = next === undefined ? undefined : items.current.get(next);
		(item ? targetOf(item) : fallback.current)?.focus();
	});

	return {
		itemProps: (key) => ({
			ref: (element) => {
				if (element) items.current.set(key, element);
				else items.current.delete(key);
			},
			onFocus: () => {
				focused.current = key;
			},
			onBlur: () => {
				focused.current = null;
			},
		}),
		focusWhenAdded: useCallback((key) => {
			added.current = key;
		}, []),
	};
}
