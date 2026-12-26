/**
 * Gives the focus to an element that has no tab stop of its own, such as the area of a table. The
 * element can be focused only until the focus moves on: a click on it doesn't give it a focus.
 */
export function holdFocus(element: HTMLElement): void {
	if (!element.hasAttribute("tabindex")) {
		element.tabIndex = -1;
		element.addEventListener("blur", () => element.removeAttribute("tabindex"), { once: true });
	}
	element.focus({ preventScroll: true });
}

/**
 * Hands the focus over from what is about to leave the document, such as "Try again" that goes by
 * being pressed: without it a person with a keyboard starts from the top of the page. It goes to the
 * area around marked `data-focus-home`, or else to the nearest box that stays.
 *
 * Call it from the cleanup of a layout effect, while the element is still in its place. Which of the
 * boxes stay is known only after the commit; a focus that something else has taken by then is left alone.
 */
export function handOverFocus(from: HTMLElement): void {
	const homes: HTMLElement[] = [];
	const marked = from.closest<HTMLElement>("[data-focus-home]");
	if (marked) homes.push(marked);
	for (let box = from.parentElement; box && box !== document.body; box = box.parentElement) {
		homes.push(box);
	}
	queueMicrotask(() => {
		if (document.activeElement && document.activeElement !== document.body) return;
		const home = homes.find((box) => box.isConnected);
		if (home) holdFocus(home);
	});
}
