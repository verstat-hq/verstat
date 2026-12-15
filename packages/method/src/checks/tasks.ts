import { posix } from "node:path";
import type { Context } from "../context.js";
import { inside, isDocumentOf } from "../documents.js";
import { anchorLine, checkboxes, sectionAt } from "../markdown.js";

/**
 * A task directory holds both ends of its closing: it has a checklist before deletion, and when
 * every item of it is closed, the directory has to be deleted. That it can't be deleted while
 * something refers to it is held by the links: a deleted directory breaks them.
 */

const CHECK = "tasks";
export const BEFORE_DELETION = "before-deletion";

/** Runs after the checks that collect references: links, headers and numbers. */
export function checkTasks(cx: Context): void {
	for (const file of cx.files) {
		if (!isDocumentOf(file, "task") || file.owner !== undefined) continue;
		const at = anchorLine(file, BEFORE_DELETION);
		if (at === -1) {
			cx.report(
				"error",
				CHECK,
				`the task has no checklist before deletion: a heading marked <a id="${BEFORE_DELETION}"></a>, with an item for each reason that has to outlive the task`,
				file.path,
				1,
			);
			continue;
		}
		const { open, closed } = checkboxes(file, sectionAt(file, at));
		if (closed === 0 || open > 0) continue;
		const dir = posix.dirname(file.path);
		const incoming = cx.references.filter(
			(reference) => inside(reference.target, dir) && !inside(reference.from, dir),
		);
		const places = [...new Set(incoming.map((r) => (r.line ? `${r.from}:${r.line}` : r.from)))];
		const shown =
			places.slice(0, 5).join(", ") + (places.length > 5 ? `, and ${places.length - 5} more` : "");
		cx.report(
			"error",
			CHECK,
			places.length === 0
				? `every item of the checklist before deletion is closed: delete ${dir}/`
				: `every item of the checklist before deletion is closed: delete ${dir}/, after rewriting what refers to it — ${shown}`,
			file.path,
			at + 1,
		);
	}
}
