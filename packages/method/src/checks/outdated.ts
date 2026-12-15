import type { Context } from "../context.js";
import { typeOf } from "../documents.js";
import { HEADING } from "../markdown.js";

/**
 * A document marked outdated — `status: outdated`, or a decision with `status: superseded` — has a
 * marker right under every `##` and `###` heading: an agent reads the piece of a document around
 * what it searched for, and a note at the top is not in that piece.
 */

const CHECK = "outdated";
const MARKER = /^\s*>\s*\[!OUTDATED\]/;

export function checkOutdated(cx: Context): void {
	for (const file of cx.files) {
		if (file.kind !== "document") continue;
		const status = file.header?.status;
		const outdated =
			status === "outdated" || (typeOf(file) === "decision" && status === "superseded");
		if (!outdated) continue;
		for (const [index, line] of file.masked.entries()) {
			const level = HEADING.exec(line)?.[1]?.length;
			if (level !== 2 && level !== 3) continue;
			const next = file.masked.slice(index + 1).find((later) => later.trim() !== "");
			if (next === undefined || !MARKER.test(next)) {
				cx.report(
					"error",
					CHECK,
					`the document is \`${String(status)}\`, and this section has no \`> [!OUTDATED]\` marker right under its heading`,
					file.path,
					index + 1,
				);
			}
		}
	}
}
