import { posix } from "node:path";
import type { Context } from "../context.js";
import { type MarkdownFile, TYPES } from "../documents.js";
import { fieldLine, stringList } from "../markdown.js";

/** The header of every document: its type, its description, and the fields its type requires. */

const CHECK = "headers";
const DECISION_STATUSES = ["proposed", "accepted", "rejected", "superseded", "outdated"];
const PATH_FIELDS = ["prerequisites", "related", "code"];
export const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SNAPSHOT = /^\S+@\S+ \d{4}-\d{2}-\d{2}$/;

export function checkHeaders(cx: Context): void {
	for (const file of cx.files) {
		if (file.kind === "document") checkHeader(cx, file);
	}
}

function checkHeader(cx: Context, file: MarkdownFile): void {
	const error = (message: string, field?: string) =>
		cx.report("error", CHECK, message, file.path, field ? fieldLine(file, field) : 1);
	if (file.headerError !== undefined) {
		error(file.headerError);
		return;
	}
	const header = file.header;
	if (header === undefined) {
		error(
			"no header: a document starts with a header between two `---` lines, with `type` and `description`",
		);
		return;
	}

	const type = header.type;
	if (type === undefined) error("the header has no `type`");
	else if (typeof type !== "string" || !TYPES.includes(type)) {
		error(
			`\`type: ${String(type)}\` is not a type of document; the types: ${TYPES.join(", ")}`,
			"type",
		);
	}
	const description = header.description;
	if (typeof description !== "string" || description.trim() === "") {
		error("the header has no `description`: what the document is about and when to read it");
	}

	const status = header.status;
	if (type === "decision") {
		if (typeof status !== "string" || !DECISION_STATUSES.includes(status)) {
			error(`a decision needs \`status\`: ${DECISION_STATUSES.join(", ")}`, "status");
		} else if (status === "superseded") {
			const by = header["superseded-by"];
			if (typeof by !== "string" || by.trim() === "") {
				error(
					"a superseded decision needs `superseded-by`: the decision that replaced it",
					"status",
				);
			} else {
				checkPath(cx, file, "superseded-by", by);
			}
		}
		if (header.date !== undefined && !DATE.test(String(header.date))) {
			error("`date` is written as YYYY-MM-DD", "date");
		}
	} else if (type !== "domain" && status !== undefined && status !== "outdated") {
		error(
			`\`status: ${String(status)}\`: outside a decision and a domain card, the only status is \`outdated\``,
			"status",
		);
	}

	if (type === "reference") {
		const code = stringList(header.code);
		if (code === undefined || code.length === 0) {
			error("a reference needs `code`: the files and directories of code it describes");
		}
	}
	if (type === "research" && !DATE.test(String(header.date ?? ""))) {
		error("a research needs `date`: when it was done, YYYY-MM-DD", "date");
	}
	if (type === "task") {
		if (typeof header.branch !== "string" || header.branch.trim() === "") {
			error("a task needs `branch`: the branch it works in");
		}
		if (typeof header.snapshot !== "string" || !SNAPSHOT.test(header.snapshot)) {
			error(
				"a task needs `snapshot`: the state it started from, `<branch>@<commit> <YYYY-MM-DD>`",
				"snapshot",
			);
		}
	}

	for (const field of PATH_FIELDS) {
		const value = header[field];
		if (value === undefined) continue;
		const paths = stringList(value);
		if (paths === undefined) {
			error(`\`${field}\` is a list of paths: [path, path]`, field);
			continue;
		}
		for (const path of paths) checkPath(cx, file, field, path);
	}
}

/**
 * A path in a header is written from the project root. In a document of a Verstat package, only
 * the paths into Verstat packages are checked: the others name places in the project that installs
 * the package.
 */
function checkPath(cx: Context, file: MarkdownFile, field: string, path: string): void {
	if (file.owner !== undefined && !path.startsWith("node_modules/@verstat/")) return;
	const target = posix.normalize(path).replace(/(.)\/$/, "$1");
	if (!cx.exists(target)) {
		cx.report(
			"error",
			CHECK,
			`\`${field}\` names ${path}, which doesn't exist; paths in a header are written from the project root`,
			file.path,
			fieldLine(file, field),
		);
		return;
	}
	cx.warnOutside(CHECK, target, `${path} in \`${field}\``, file.path, fieldLine(file, field));
	cx.references.push({ from: file.path, line: fieldLine(file, field), target });
}
