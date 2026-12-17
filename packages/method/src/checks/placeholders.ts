import type { Context } from "../context.js";

/**
 * A placeholder of the template left in the project's AGENTS.md, such as `<Project name>`: a
 * warning only, so that an unfinished installation shows, while a project installed before the
 * check came doesn't fail. A placeholder is text in angle brackets that starts with a capital
 * letter, of any alphabet, and holds a lowercase one. Only the prose is read: an example in a code
 * span, a code block or an HTML comment is not a placeholder, and neither is an HTML tag or an
 * autolink, which start with a lowercase letter.
 */

const CHECK = "placeholders";
const ENTRY = "AGENTS.md";
const PLACEHOLDER = /<\p{Lu}[^<>]*?\p{Ll}[^<>]*?>/gu;
const SHOWN = 48;

export function checkPlaceholders(cx: Context): void {
	const agents = cx.markdown(ENTRY);
	if (agents === undefined) return;
	for (const [index, line] of agents.prose.entries()) {
		for (const [placeholder] of line.matchAll(PLACEHOLDER)) {
			const shown =
				placeholder.length > SHOWN ? `${placeholder.slice(0, SHOWN - 2)}…>` : placeholder;
			cx.report(
				"warning",
				CHECK,
				`the placeholder ${shown} of the template is still here: write what it asks for in its place; an example of such text goes into a code span`,
				ENTRY,
				index + 1,
			);
		}
	}
}
