import { useCallback, useRef, useState } from "react";

interface RovingItemProps {
	tabIndex: number;
	onFocus: () => void;
	ref: (node: HTMLElement | null) => void;
}

interface RovingFocus {
	/** Props for the button with the key `key`: its place in the order, and remembering the focus. */
	itemProps: (key: string) => RovingItemProps;
	/** The panel's handler of keys: the arrows, Home and End move the focus between the buttons. */
	onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
}

/**
 * One Tab stop for the whole panel, the arrows after it (the Toolbar pattern of WAI-ARIA APG).
 *
 * Only one button is in the Tab order — the one that had the focus last; the others get
 * `tabIndex={-1}`. Coming back to the panel, the user lands where they were, not always at
 * the start.
 *
 * @param keys — the keys of the buttons that take the focus, in their order on the panel. One
 *   with a native `disabled` doesn't, and isn't passed; one that says why it is disabled is.
 */
export function useRovingFocus(keys: string[]): RovingFocus {
	const [activeKey, setActiveKey] = useState<string | null>(null);
	const nodes = useRef(new Map<string, HTMLElement>());
	// A key that has left the panel (the action was removed or disabled) must not leave the
	// panel without a single Tab stop.
	const current = activeKey !== null && keys.includes(activeKey) ? activeKey : keys[0];

	const itemProps = useCallback(
		(key: string): RovingItemProps => ({
			tabIndex: key === current ? 0 : -1,
			onFocus: () => setActiveKey(key),
			ref: (node) => {
				if (node) nodes.current.set(key, node);
				else nodes.current.delete(key);
			},
		}),
		[current],
	);

	const onKeyDown = useCallback(
		(event: React.KeyboardEvent<HTMLElement>) => {
			// In an input, the arrows move the caret, not the focus of the panel.
			if (event.target instanceof HTMLInputElement) return;
			const index = keys.findIndex((key) => nodes.current.get(key) === event.target);
			if (index === -1) return;
			const last = keys.length - 1;
			const next =
				event.key === "ArrowRight"
					? Math.min(last, index + 1)
					: event.key === "ArrowLeft"
						? Math.max(0, index - 1)
						: event.key === "Home"
							? 0
							: event.key === "End"
								? last
								: null;
			if (next === null) return;
			event.preventDefault();
			// `next` is an index of `keys`, from 0 to `last`: `keys` holds the found `index`.
			nodes.current.get(keys[next]!)?.focus();
		},
		[keys],
	);

	return { itemProps, onKeyDown };
}
