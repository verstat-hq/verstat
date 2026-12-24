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
