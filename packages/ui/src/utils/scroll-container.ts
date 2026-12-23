/**
 * The nearest scroll container an element stands in, below the page; `null`: it stands in the page
 * itself. `hidden` makes such a container too, though nobody scrolls it; `clip` doesn't.
 *
 * The `body` isn't counted: its overflow is that of the window.
 */
export function scrollContainerOf(element: Element): HTMLElement | null {
	let parent = element.parentElement;
	while (parent && parent !== document.body) {
		if (/auto|scroll|hidden/.test(getComputedStyle(parent).overflowY)) return parent;
		parent = parent.parentElement;
	}
	return null;
}

/**
 * Whether an element stands in a scroll container of its own below the page: what sticks inside it
 * then holds to its edges, not to those of the window.
 */
export function isInScrollContainer(element: Element): boolean {
	return scrollContainerOf(element) !== null;
}
