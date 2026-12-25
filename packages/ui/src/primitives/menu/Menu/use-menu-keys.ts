import { type RefObject, useRef } from "react";

/** A letter typed later than this after the last one starts a new word, ms. */
const WORD_PAUSE = 700;

const ROWS = '[role^="menuitem"]';

export const rowsOf = (menu: HTMLElement | null): HTMLElement[] => [
	...(menu?.querySelectorAll<HTMLElement>(ROWS) ?? []),
];

/**
 * The keyboard of a menu, by the pattern of ARIA: the arrows go round, `Home` and `End` go to the
 * edges, letters go to the row that starts with them, `Tab` closes. `Enter` and `Space` press the row,
 * which is a button, and `Escape` belongs to the panel or the sheet around.
 */
export function useMenuKeys(menuRef: RefObject<HTMLElement | null>, close: () => void) {
	const word = useRef({ text: "", at: 0 });

	return (event: React.KeyboardEvent): void => {
		const rows = rowsOf(menuRef.current);
		const current = rows.indexOf(document.activeElement as HTMLElement);
		const goTo = (index: number): void => {
			event.preventDefault();
			rows[(index + rows.length) % rows.length]?.focus();
		};

		// The menu is drawn in a portal, but its events go up the tree of React: the row or the table it
		// was opened from isn't pressed by its keys.
		event.stopPropagation();

		if (event.key === "ArrowDown") goTo(current + 1);
		else if (event.key === "ArrowUp") goTo(current < 0 ? -1 : current - 1);
		else if (event.key === "Home") goTo(0);
		else if (event.key === "End") goTo(-1);
		else if (event.key === "Tab") {
			event.preventDefault();
			close();
		} else if (isLetter(event)) {
			const now = performance.now();
			const goesOn = now - word.current.at < WORD_PAUSE;
			const text = (goesOn ? word.current.text : "") + event.key.toLocaleLowerCase();
			word.current = { text, at: now };
			// The next letter of a word may still be about the same row; a new word starts from the next one.
			const from = Math.max(goesOn ? current : current + 1, 0);
			[...rows.slice(from), ...rows.slice(0, from)]
				.find((row) => row.textContent?.trim().toLocaleLowerCase().startsWith(text))
				?.focus();
		}
	};
}

const isLetter = (event: React.KeyboardEvent): boolean =>
	event.key.length === 1 &&
	event.key !== " " &&
	!event.metaKey &&
	!event.ctrlKey &&
	!event.altKey &&
	!event.nativeEvent.isComposing;
