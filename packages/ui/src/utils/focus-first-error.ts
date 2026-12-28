/**
 * Puts the focus into the first field with an error that a person can see, among those inside of `root`.
 * It looks at once: call it when the errors are drawn. `useFocusFirstError` waits for that by itself.
 *
 * A field in what is `hidden`, such as a closed tab, is passed over: whoever hides it opens it first. A
 * collapsed section is opened, or the error would stay behind the words "3 more fields".
 *
 * **There may be several forms on the screen,** such as the cards of one saving, and each looks for
 * its own. When the focus already stands in a field with an error higher on the page, it stays there:
 * first for a person is the first on the screen, and not the one in the last form.
 */
export function focusFirstErrorIn(root: HTMLElement): void {
	for (const field of root.querySelectorAll<HTMLElement>('[aria-invalid="true"]')) {
		if (field.closest("[hidden]")) continue;
		if (isAfterFocusedError(field)) return;

		let section = field.closest("details");
		while (section) {
			section.open = true;
			section = section.parentElement?.closest("details") ?? null;
		}

		field.focus();
		return;
	}
}

function isAfterFocusedError(field: HTMLElement): boolean {
	const focused = document.activeElement;
	if (focused?.getAttribute("aria-invalid") !== "true") return false;
	return Boolean(focused.compareDocumentPosition(field) & Node.DOCUMENT_POSITION_FOLLOWING);
}
