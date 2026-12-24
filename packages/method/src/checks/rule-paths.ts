import { posix } from "node:path";
import type { Context } from "../context.js";
import { isDocumentOf } from "../documents.js";

/**
 * A path in the agent's rules exists: in the instruction files, `AGENTS.md` and `CLAUDE.md`, and in
 * the documents of `type: rule`. A path is a code span with a `/` in it, such as
 * `.githooks/pre-push`; a placeholder or a pattern — with `<`, `*` or `{` — is not one. In the
 * files of a Verstat package, only the paths into Verstat packages are checked: the others name
 * places in the project that installs it. A path that exists outside the project gets a warning.
 */

const CHECK = "rule-paths";

export function checkRulePaths(cx: Context): void {
	for (const file of cx.files) {
		if (file.kind !== "instruction" && !isDocumentOf(file, "rule")) continue;
		for (const [index, spans] of file.spans.entries()) {
			for (const token of spans) {
				if (!isPath(token)) continue;
				if (file.owner !== undefined && !token.startsWith("node_modules/@verstat/")) continue;
				const path = posix.normalize(token.split("#")[0] ?? "").replace(/(.)\/$/, "$1");
				if (!cx.exists(path)) {
					cx.report("error", CHECK, `\`${token}\` doesn't exist`, file.path, index + 1);
					continue;
				}
				cx.warnOutside(CHECK, path, `\`${token}\``, file.path, index + 1);
			}
		}
	}
}

export function isPath(token: string): boolean {
	return (
		token.includes("/") &&
		!/\s/.test(token) &&
		!/^[@~/#-]/.test(token) &&
		!/[<>{}*?[\]|"'$:=;,()!&\\]/.test(token)
	);
}
