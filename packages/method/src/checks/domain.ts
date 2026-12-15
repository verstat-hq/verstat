import { posix } from "node:path";
import type { Context } from "../context.js";
import { isDocumentOf, type MarkdownFile } from "../documents.js";
import { anchorLine, explicitIds, firstTable, plain, sectionAt } from "../markdown.js";
import { DATE } from "./headers.js";

/**
 * The form of a domain card, by its keys and anchors, never by its headings: the header's `kind`,
 * `status` and `decided`; the sections, found by their anchors; the columns of their tables, read
 * by position; and the numbers of its questions and decisions. Whether the card matches the code
 * is a test of the project, and the reasons in a card are never checked.
 */

const CHECK = "domain";
export const DOMAIN_STATUSES = [
	"proposed",
	"discussing",
	"approved",
	"implemented",
	"deferred",
	"parked",
	"rejected",
];
const REQUIRED = ["yes", "no", "conditional"];

const SECTIONS: Record<string, string[]> = {
	model: ["attributes", "rules", "permissions", "questions", "decisions"],
	enum: ["values", "change-cost", "questions", "decisions"],
	catalog: ["values", "meanings", "change-cost", "questions", "decisions"],
};

/** The tables read by position: the number of columns, and where the keys are. */
const TABLES: Record<
	string,
	{ columns: number; status?: number; required?: number; number?: boolean }
> = {
	attributes: { columns: 7, required: 2, status: 5 },
	values: { columns: 3, status: 1 },
	questions: { columns: 3, number: true },
	decisions: { columns: 4, number: true },
};

export function checkDomain(cx: Context): void {
	for (const file of cx.files) {
		if (isDocumentOf(file, "domain")) checkCard(cx, file);
	}
}

function checkCard(cx: Context, file: MarkdownFile): void {
	const error = (message: string, line = 1) => cx.report("error", CHECK, message, file.path, line);
	const header = file.header ?? {};
	const name = posix.basename(file.path, ".md");
	if (!/^[a-z0-9-]+$/.test(name)) {
		error(
			"the name of a card's file is lowercase letters, digits and hyphens: it is part of the numbers of the card's items",
		);
	}
	const kind = header.kind;
	if (typeof kind !== "string" || SECTIONS[kind] === undefined) {
		error("a domain card needs `kind`: model, enum or catalog");
	}
	const status = header.status;
	if (typeof status !== "string" || !DOMAIN_STATUSES.includes(status)) {
		error(`a domain card needs \`status\`: ${DOMAIN_STATUSES.join(", ")}`);
	}
	const decided = header.decided === undefined ? undefined : String(header.decided);
	if (decided === undefined || (decided !== "none" && !DATE.test(decided))) {
		error("a domain card needs `decided`: the date it was approved, YYYY-MM-DD, or `none`");
	} else if ((status === "approved" || status === "implemented") && decided === "none") {
		error(
			`a card with \`status: ${String(status)}\` needs the date it was approved in \`decided\``,
		);
	}
	if (typeof kind !== "string") return;
	const sections = SECTIONS[kind];
	if (sections === undefined) return;

	for (const section of sections) {
		if (anchorLine(file, section) === -1) error(`no section marked <a id="${section}"></a>`);
	}
	if (kind === "enum" && anchorLine(file, "meanings") !== -1) {
		error(
			"only a catalog has a section of meanings: set `kind: catalog`, or remove the section",
			anchorLine(file, "meanings") + 1,
		);
	}

	const face = kind === "model" ? "m" : "e";
	const numbers = new Set<string>();
	for (const section of sections) {
		const form = TABLES[section];
		const at = anchorLine(file, section);
		if (form === undefined || at === -1) continue;
		const rows = firstTable(file, sectionAt(file, at));
		if (rows === undefined) {
			error(`the section marked ${section} has no table`, at + 1);
			continue;
		}
		for (const row of rows) {
			if (row.cells.length < form.columns) {
				error(
					`a row of ${section} has ${row.cells.length} cells; it needs ${form.columns}`,
					row.line,
				);
				continue;
			}
			if (form.required !== undefined) {
				const required = plain(row.cells[form.required] ?? "");
				if (!REQUIRED.includes(required)) {
					error(
						`\`${required}\` is not a key of whether a field is required: ${REQUIRED.join(", ")}`,
						row.line,
					);
				}
			}
			if (form.status !== undefined) {
				const [value = "", date, ...rest] = plain(row.cells[form.status] ?? "").split(/\s+/);
				if (
					!DOMAIN_STATUSES.includes(value) ||
					(date !== undefined && !DATE.test(date)) ||
					rest.length > 0
				) {
					error(
						`\`${plain(row.cells[form.status] ?? "")}\` is not a status: one of ${DOMAIN_STATUSES.join(", ")}, and its date, YYYY-MM-DD`,
						row.line,
					);
				}
			}
			if (form.number) {
				const ids = explicitIds(row.cells[0] ?? "").filter((id) =>
					new RegExp(`^${face}_${name}_\\d+$`).test(id),
				);
				const id = ids[0];
				if (id === undefined) {
					error(
						`the row has no number: the anchor <a id="${face}_${name}_<n>"></a> in its first cell`,
						row.line,
					);
				} else if (numbers.has(id)) {
					error(
						`${id} is used twice: questions and decisions are numbered in one sequence`,
						row.line,
					);
				} else {
					numbers.add(id);
				}
			}
		}
	}
}
