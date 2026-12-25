/** What a person presses for itself: a link, a button, a field, and an element with the role of one. */
const CONTROL = [
	"a[href]",
	"button",
	"input",
	"select",
	"textarea",
	"summary",
	"label",
	'[contenteditable]:not([contenteditable="false"])',
	...[
		"button",
		"link",
		"checkbox",
		"radio",
		"switch",
		"slider",
		"tab",
		"option",
		"combobox",
		"menuitem",
		"menuitemcheckbox",
		"menuitemradio",
	].map((role) => `[role="${role}"]`),
].join(",");

/**
 * The mark of the button that lies over a clickable card: a press of it, from the keyboard, is a
 * press of the card.
 */
export const COVER_ATTRIBUTE = "data-press-cover";

/** The ends of the selection as the pointer went down. */
let selectedBefore: ReturnType<typeof endsOfSelection>;

function endsOfSelection() {
	const selection = document.getSelection();
	if (!selection || selection.isCollapsed) return undefined;
	const { anchorNode, anchorOffset, focusNode, focusOffset } = selection;
	return [anchorNode, anchorOffset, focusNode, focusOffset] as const;
}

/** To be called when the pointer goes down, so that `isTextSelected` knows what was selected by then. */
export function rememberSelection(): void {
	selectedBefore = endsOfSelection();
}

/**
 * Whether the person was selecting the text of `surface` with the mouse, rather than pressing it.
 *
 * Text selected before doesn't count: a browser drops the selection only after the click on it.
 */
export function isTextSelected(surface: Element): boolean {
	const selected = endsOfSelection();
	if (!selected) return false;
	const [anchorNode, , focusNode] = selected;
	// A click with Shift carries on to `surface` a selection that began elsewhere.
	if (!surface.contains(anchorNode) && !surface.contains(focusNode)) return false;
	return selected.some((end, index) => end !== selectedBefore?.[index]);
}

/**
 * Whether `node` lies in the text that was selected before the pointer went down and still is: what is
 * pressed with the right button there is the selection, to be copied.
 */
export function isSelectionKept(node: Element): boolean {
	const selected = endsOfSelection();
	if (!selected?.every((end, index) => end === selectedBefore?.[index])) return false;
	return document.getSelection()?.getRangeAt(0).intersectsNode(node) ?? false;
}

/**
 * Whether `node` belongs to a control of its own inside `surface`, such as a button on a clickable
 * card, or stands outside `surface` altogether, such as an item of a menu that a button on the card
 * opened: React hands its events to the card, though the menu is not in it.
 *
 * What the surface is made of doesn't count: its own cover, and the field of a label.
 */
export function isOwnControl(node: EventTarget | null, surface: Element): boolean {
	if (!(node instanceof Element) || !surface.contains(node)) return true;
	const control = node.closest(CONTROL);
	if (control === null || control === surface || !surface.contains(control)) return false;
	if (control.hasAttribute(COVER_ATTRIBUTE) && control.parentElement === surface) return false;
	return !(surface instanceof HTMLLabelElement && surface.control === control);
}
