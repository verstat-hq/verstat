/**
 * How much lower than the window the visible area must become for the keyboard to count as open.
 * Small changes of the height, such as the bars of the browser collapsing, are not the keyboard.
 */
const KEYBOARD_MIN_HEIGHT = 120;

/**
 * Whether the on-screen keyboard covers a part of the window.
 *
 * The visible area is compared with `clientHeight` of the document, not with `innerHeight`: where
 * the page scrolls, Safari on iOS makes `innerHeight` lower too when the keyboard opens, and the
 * difference that is left says nothing. A page zoomed by the fingers shows a lower area as well,
 * without a keyboard, so the area is counted in the pixels of the page.
 */
export function isKeyboardOpen(viewport: Pick<VisualViewport, "height" | "scale">): boolean {
	const visible = viewport.height * viewport.scale;
	return document.documentElement.clientHeight - visible > KEYBOARD_MIN_HEIGHT;
}
