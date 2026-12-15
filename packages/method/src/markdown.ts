import { posix } from "node:path";
import { parse } from "yaml";

/**
 * Reading Markdown for the checks. The checks read keys, paths and anchors, never the words of the
 * text, so a document in any language is read the same way. What a reader sees as an example —
 * fenced code, code spans, HTML comments — is not read as links, numbers or imports.
 */

/** An ATX heading: its level and its text. */
export const HEADING = /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/;

const FENCE = /^ {0,3}(`{3,}|~{3,})/;
const EXPLICIT_ID = /<[A-Za-z][^<>]*?\s(?:id|name)\s*=\s*["']([^"']+)["'][^<>]*>/g;
const CHECKBOX = /^\s*(?:[-*+]|\d+[.)])\s+\[([ xX])\]/;
const TABLE_SEPARATOR = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/;
const INLINE_LINK =
	/!?\[((?:[^[\]\\]|\\.|\[(?:[^[\]\\]|\\.)*\])*)\]\(\s*(<[^<>\n]*>|(?:[^\s()\\]|\\.|\((?:[^\s()\\]|\\.)*\))*)(?:\s+(?:"[^"\n]*"|'[^'\n]*'|\([^()\n]*\)))?\s*\)/g;
// A footnote, `[^1]: text`, is not a link definition.
const LINK_DEFINITION = /^ {0,3}\[((?:[^[\]\\^]|\\.)(?:[^[\]\\]|\\.)*)\]:[ \t]*(<[^<>\n]*>|\S+)/;
const IMPORT = /(?:^|\s)@(\S+)/g;

export interface Markdown {
	lines: string[];
	/** The index of the line that closes the header, or -1 when there is no header. */
	headerEnd: number;
	header: Record<string, unknown> | undefined;
	headerError: string | undefined;
	/** The lines with the header, fenced code and HTML comments blanked; code spans kept. */
	masked: string[];
	/** The lines as `masked`, with code spans blanked too: what a reader sees as prose. */
	prose: string[];
	/** The contents of the code spans of each line. */
	spans: string[][];
}

export function parseMarkdown(text: string): Markdown {
	const lines = text.replace(/^﻿/, "").replace(/\r\n?/g, "\n").split("\n");
	const { header, headerEnd, headerError } = readHeader(lines);
	const masked = mask(lines, headerEnd);
	const prose: string[] = [];
	const spans: string[][] = [];
	for (const line of masked) {
		const split = splitCodeSpans(line);
		prose.push(split.prose);
		spans.push(split.spans);
	}
	return { lines, headerEnd, header, headerError, masked, prose, spans };
}

function readHeader(lines: string[]): Pick<Markdown, "header" | "headerEnd" | "headerError"> {
	if (lines[0] !== "---") return { header: undefined, headerEnd: -1, headerError: undefined };
	const end = lines.indexOf("---", 1);
	if (end === -1) {
		return {
			header: undefined,
			headerEnd: -1,
			headerError: "the header has no closing `---` line",
		};
	}
	try {
		const data: unknown = parse(lines.slice(1, end).join("\n"));
		if (data === null || typeof data !== "object" || Array.isArray(data)) {
			return {
				header: undefined,
				headerEnd: end,
				headerError: "the header is not a set of `key: value` fields",
			};
		}
		return { header: data as Record<string, unknown>, headerEnd: end, headerError: undefined };
	} catch (error) {
		const reason = (error instanceof Error ? error.message : String(error)).split("\n")[0];
		return {
			header: undefined,
			headerEnd: end,
			headerError: `the header is not valid YAML: ${reason}`,
		};
	}
}

/**
 * Blanks the header, fenced code blocks and HTML comments, keeping the line numbers. A line is read
 * from left to right, as CommonMark reads it: a `<!--` inside a code span is code, not the start of
 * a comment, and a backtick inside a comment is part of the comment.
 */
function mask(lines: string[], headerEnd: number): string[] {
	const masked: string[] = [];
	let fence: { char: string; length: number } | undefined;
	let comment = false;
	for (const [index, line] of lines.entries()) {
		if (index <= headerEnd) {
			masked.push("");
			continue;
		}
		if (fence !== undefined) {
			const close = /^ {0,3}(`{3,}|~{3,})\s*$/.exec(line)?.[1];
			if (close !== undefined && close[0] === fence.char && close.length >= fence.length) {
				fence = undefined;
			}
			masked.push("");
			continue;
		}
		const open = comment ? undefined : FENCE.exec(line)?.[1];
		if (open !== undefined) {
			fence = { char: open[0] ?? "`", length: open.length };
			masked.push("");
			continue;
		}
		let kept = "";
		let rest = line;
		while (rest !== "") {
			if (comment) {
				const end = rest.indexOf("-->");
				if (end === -1) break;
				rest = rest.slice(end + 3);
				comment = false;
			} else {
				const start = commentStart(rest);
				if (start === -1) {
					kept += rest;
					break;
				}
				kept += `${rest.slice(0, start)} `;
				rest = rest.slice(start + 4);
				comment = true;
			}
		}
		masked.push(kept);
	}
	return masked;
}

/** Where an HTML comment starts in a piece of a line: the first `<!--` outside a code span, or -1. */
function commentStart(text: string): number {
	let at = text.indexOf("<!--");
	for (const span of codeSpansOf(text)) {
		if (at === -1 || at < span.start) break;
		if (at < span.end) at = text.indexOf("<!--", span.end);
	}
	return at;
}

/** A code span of a line: from its opening backticks to the end of its closing ones. */
interface CodeSpan {
	start: number;
	end: number;
	content: string;
}

/**
 * The code spans of a line, in order: a run of backticks opens one, and the next run of the same
 * length closes it. A backslash escapes the character after it, and a run with no closing one is
 * text.
 */
function codeSpansOf(line: string): CodeSpan[] {
	const spans: CodeSpan[] = [];
	let i = 0;
	while (i < line.length) {
		const char = line[i] ?? "";
		if (char === "\\" && i + 1 < line.length) {
			i += 2;
			continue;
		}
		if (char !== "`") {
			i += 1;
			continue;
		}
		let length = 0;
		while (line[i + length] === "`") length += 1;
		const ticks = "`".repeat(length);
		let close = -1;
		let from = i + length;
		while (from < line.length) {
			const at = line.indexOf(ticks, from);
			if (at === -1) break;
			let run = 0;
			while (line[at + run] === "`") run += 1;
			if (run === length) {
				close = at;
				break;
			}
			from = at + run;
		}
		if (close === -1) {
			i += length;
			continue;
		}
		spans.push({ start: i, end: close + length, content: line.slice(i + length, close).trim() });
		i = close + length;
	}
	return spans;
}

/** Splits a line into its prose, with each code span replaced by a space, and the spans' contents. */
export function splitCodeSpans(line: string): { prose: string; spans: string[] } {
	const spans = codeSpansOf(line);
	let prose = "";
	let from = 0;
	for (const span of spans) {
		prose += `${line.slice(from, span.start)} `;
		from = span.end;
	}
	return { prose: prose + line.slice(from), spans: spans.map((span) => span.content) };
}

export interface Link {
	line: number;
	text: string;
	destination: string;
}

/** The links of a document: inline links, images and link definitions, outside code. */
export function linksOf(markdown: Markdown): Link[] {
	const links: Link[] = [];
	for (const [index, line] of markdown.prose.entries()) {
		for (const match of line.matchAll(INLINE_LINK)) {
			links.push({ line: index + 1, text: match[1] ?? "", destination: unwrap(match[2] ?? "") });
		}
		const definition = LINK_DEFINITION.exec(line);
		if (definition) {
			links.push({
				line: index + 1,
				text: definition[1] ?? "",
				destination: unwrap(definition[2] ?? ""),
			});
		}
	}
	return links;
}

/** The destination of the first link in a piece of text, such as a cell of a table. */
export function firstLinkDestination(text: string): string | undefined {
	const match = new RegExp(INLINE_LINK.source).exec(text);
	return match ? unwrap(match[2] ?? "") : undefined;
}

function unwrap(destination: string): string {
	return destination.startsWith("<") && destination.endsWith(">")
		? destination.slice(1, -1)
		: destination;
}

export interface LinkTarget {
	/** The target from the project root. */
	path: string;
	fragment: string | undefined;
}

/** Where a link of the file `from` leads, or undefined for a link outside the project, such as a URL. */
export function resolveLink(from: string, destination: string): LinkTarget | undefined {
	if (/^[a-z][a-z0-9+.-]*:/i.test(destination) || destination.startsWith("//")) return undefined;
	const hash = destination.indexOf("#");
	let path = hash === -1 ? destination : destination.slice(0, hash);
	const fragment = hash === -1 ? undefined : decode(destination.slice(hash + 1));
	const query = path.indexOf("?");
	if (query !== -1) path = path.slice(0, query);
	path = decode(path);
	if (path === "") return { path: from, fragment };
	const resolved = path.startsWith("/")
		? posix.normalize(path.slice(1))
		: posix.join(posix.dirname(from), path);
	return { path: resolved.replace(/(.)\/$/, "$1"), fragment };
}

function decode(text: string): string {
	try {
		return decodeURIComponent(text);
	} catch {
		return text;
	}
}

/** The explicit anchors of a line: the `id` and `name` attributes of its HTML tags. */
export function explicitIds(line: string): string[] {
	return [...line.matchAll(EXPLICIT_ID)].map((match) => match[1] ?? "");
}

/** Every anchor a link can lead to: the explicit ones, and those Markdown makes from headings. */
export function anchorsOf(markdown: Markdown): Set<string> {
	const anchors = new Set<string>();
	const seen = new Map<string, number>();
	for (const [index, line] of markdown.masked.entries()) {
		for (const id of explicitIds(markdown.prose[index] ?? "")) anchors.add(id);
		const heading = HEADING.exec(line);
		if (!heading) continue;
		const base = slug(heading[2] ?? "");
		if (base === "") continue;
		const count = seen.get(base) ?? 0;
		seen.set(base, count + 1);
		anchors.add(count === 0 ? base : `${base}-${count}`);
	}
	return anchors;
}

/** The anchor that GitHub makes from the text of a heading. */
export function slug(heading: string): string {
	return heading
		.replace(/<[^>]*>/g, "")
		.replace(/!\[[^\]]*\]\([^)]*\)/g, "")
		.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
		.trim()
		.toLowerCase()
		.replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, "")
		.replace(/ /g, "-");
}

/** The index of the line that holds the explicit anchor `id`, or -1. */
export function anchorLine(markdown: Markdown, id: string): number {
	return markdown.prose.findIndex((line) => explicitIds(line).includes(id));
}

export interface Range {
	/** The first line of the section's content, an index. */
	start: number;
	/** The index after its last line. */
	end: number;
}

/**
 * The section that the explicit anchor on line `at` marks: the heading on that line or right after
 * it, up to the next heading of the same or a higher level.
 */
export function sectionAt(markdown: Markdown, at: number): Range {
	let level = 7;
	let start = at + 1;
	const own = HEADING.exec(markdown.masked[at] ?? "");
	if (own) {
		level = (own[1] ?? "").length;
	} else {
		for (let i = at + 1; i < markdown.masked.length; i++) {
			const line = markdown.masked[i] ?? "";
			if (line.trim() === "") continue;
			const heading = HEADING.exec(line);
			if (heading) {
				level = (heading[1] ?? "").length;
				start = i + 1;
			}
			break;
		}
	}
	let end = markdown.masked.length;
	for (let i = start; i < markdown.masked.length; i++) {
		const heading = HEADING.exec(markdown.masked[i] ?? "");
		if (heading && (heading[1] ?? "").length <= level) {
			end = i;
			break;
		}
	}
	return { start, end };
}

export interface Row {
	line: number;
	cells: string[];
}

/** The first table of a range of lines: its rows after the header and the separator. */
export function firstTable(markdown: Markdown, range: Range): Row[] | undefined {
	for (let i = range.start; i < range.end; i++) {
		if (!(markdown.masked[i] ?? "").trim().startsWith("|")) continue;
		const separator = markdown.masked[i + 1] ?? "";
		if (!separator.includes("-") || !TABLE_SEPARATOR.test(separator)) return undefined;
		const rows: Row[] = [];
		for (let j = i + 2; j < range.end; j++) {
			const line = markdown.masked[j] ?? "";
			if (!line.trim().startsWith("|")) break;
			rows.push({ line: j + 1, cells: cells(line) });
		}
		return rows;
	}
	return undefined;
}

function cells(line: string): string[] {
	const parts = line.trim().split(/(?<!\\)\|/);
	if (parts[0]?.trim() === "") parts.shift();
	if (parts.length > 0 && parts.at(-1)?.trim() === "") parts.pop();
	return parts.map((cell) => cell.trim());
}

/** The value of a cell as a key: without anchors, emphasis, code marks and link syntax. */
export function plain(cell: string): string {
	return cell
		.replace(/<[^>]*>/g, "")
		.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
		.replace(/[`*]/g, "")
		.trim();
}

/** The open and the closed items of the checklists in a range of lines. */
export function checkboxes(markdown: Markdown, range: Range): { open: number; closed: number } {
	let open = 0;
	let closed = 0;
	for (let i = range.start; i < range.end; i++) {
		const mark = CHECKBOX.exec(markdown.masked[i] ?? "")?.[1];
		if (mark === " ") open += 1;
		else if (mark !== undefined) closed += 1;
	}
	return { open, closed };
}

export interface Import {
	line: number;
	path: string;
	/** Whether the import is the whole line. */
	alone: boolean;
}

/** The imports of an instruction file, `@path`, as Claude Code reads them: outside code. */
export function importsOf(markdown: Markdown): Import[] {
	const imports: Import[] = [];
	for (const [index, line] of markdown.prose.entries()) {
		for (const match of line.matchAll(IMPORT)) {
			const path = match[1] ?? "";
			imports.push({ line: index + 1, path, alone: line.trim() === `@${path}` });
		}
	}
	return imports;
}

/** A header field that holds paths: one path, or a list of them. */
export function stringList(value: unknown): string[] | undefined {
	if (typeof value === "string") return [value];
	if (Array.isArray(value) && value.every((item) => typeof item === "string")) return value;
	return undefined;
}

/** The line of a header field, for the output. */
export function fieldLine(markdown: Markdown, field: string): number {
	const index = markdown.lines.findIndex(
		(line, i) => i <= markdown.headerEnd && line.startsWith(`${field}:`),
	);
	return index === -1 ? 1 : index + 1;
}
