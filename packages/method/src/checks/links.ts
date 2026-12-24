import { posix } from "node:path";
import type { Context } from "../context.js";
import { linksOf, resolveLink } from "../markdown.js";

/**
 * Every link and anchor in the Markdown files resolves, and so does every path to a document in a
 * comment of code. A link in backticks or in a code block is an example and is not read. A path that
 * exists outside the project gets a warning.
 */

const CHECK = "links";

/**
 * A path to a document in a comment: it has a `/` and ends with `.md`, and may have an anchor. The
 * end of a URL is not one: the character before the path is `/`.
 */
const DOCUMENT_PATH =
	/(?<![\p{L}\p{N}_@.~+\-/:\\])((?:[\p{L}\p{N}_@.~+-]+\/)+[\p{L}\p{N}_@.~+-]+\.md)(?:#([\p{L}\p{N}_-]+))?(?![\p{L}\p{N}_/])/gu;

export function checkLinks(cx: Context): void {
	for (const file of cx.files) {
		for (const link of linksOf(file)) {
			const target = resolveLink(file.path, link.destination);
			if (target === undefined) continue;
			const shown = `[${shorten(link.text)}](${link.destination})`;
			if (!cx.exists(target.path)) {
				cx.report(
					"error",
					CHECK,
					`the link ${shown} leads nowhere: there is no ${target.path}`,
					file.path,
					link.line,
				);
				continue;
			}
			cx.warnOutside(CHECK, target.path, `the link ${shown}`, file.path, link.line);
			if (target.path !== file.path) {
				cx.references.push({ from: file.path, line: link.line, target: target.path });
			}
			if (target.fragment && !hasAnchor(cx, target.path, target.fragment)) {
				cx.report(
					"error",
					CHECK,
					`the link ${shown} leads to ${target.path}, which has no anchor #${target.fragment}`,
					file.path,
					link.line,
				);
			}
		}
	}

	for (const comment of cx.comments) {
		for (const match of comment.text.matchAll(DOCUMENT_PATH)) {
			const written = match[1] ?? "";
			const path = posix.normalize(written);
			const fragment = match[2];
			if (!cx.exists(path)) {
				cx.report(
					"error",
					CHECK,
					`the comment names ${written}, which doesn't exist; a path in a comment is written from the project root`,
					comment.file,
					comment.line,
				);
				continue;
			}
			cx.warnOutside(CHECK, path, `${written} in the comment`, comment.file, comment.line);
			cx.references.push({ from: comment.file, line: comment.line, target: path });
			if (fragment && !hasAnchor(cx, path, fragment)) {
				cx.report(
					"error",
					CHECK,
					`the comment names ${written}#${fragment}, and ${path} has no such anchor`,
					comment.file,
					comment.line,
				);
			}
		}
	}
}

function hasAnchor(cx: Context, path: string, fragment: string): boolean {
	if (!path.endsWith(".md")) return true;
	const anchors = cx.anchorsOf(path);
	return anchors === undefined || anchors.has(fragment);
}

function shorten(text: string): string {
	const flat = text.replace(/\s+/g, " ").trim();
	return flat.length > 40 ? `${flat.slice(0, 39)}…` : flat;
}
