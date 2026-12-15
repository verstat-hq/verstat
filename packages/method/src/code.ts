import { readFileSync } from "node:fs";
import { join, posix } from "node:path";

/**
 * Comments of code files, where paths to documents and item numbers are checked. A comment is found
 * by the file's extension, without parsing the language: a line comment starts at the beginning
 * of a line or after a space, so that `https://` or a glob such as `src/*.ts` doesn't start one.
 * A comment marker inside a string literal after a space is read as a comment too; that is rare.
 */

type Syntax = "slash" | "hash" | "dash" | "html";

interface Marker {
	open: string;
	close?: string;
	/** Whether the marker starts a comment only at the beginning of a line or after a space. */
	bounded: boolean;
}

const MARKERS: Record<Syntax, Marker[]> = {
	slash: [
		{ open: "//", bounded: true },
		{ open: "/*", close: "*/", bounded: true },
	],
	hash: [{ open: "#", bounded: true }],
	dash: [{ open: "--", bounded: true }],
	html: [{ open: "<!--", close: "-->", bounded: false }],
};

const C_FAMILY = [
	"js",
	"mjs",
	"cjs",
	"jsx",
	"ts",
	"mts",
	"cts",
	"tsx",
	"java",
	"kt",
	"kts",
	"scala",
	"groovy",
	"gradle",
	"go",
	"rs",
	"c",
	"h",
	"cc",
	"cpp",
	"cxx",
	"hpp",
	"hh",
	"cs",
	"swift",
	"dart",
	"css",
	"scss",
	"less",
	"proto",
	"zig",
	"jsonc",
	"json5",
];
const SCRIPTS_AND_CONFIGS = [
	"py",
	"rb",
	"sh",
	"bash",
	"zsh",
	"fish",
	"ps1",
	"pl",
	"pm",
	"r",
	"yml",
	"yaml",
	"toml",
	"tf",
	"hcl",
	"nix",
	"cmake",
];
const DASH = ["sql", "lua", "hs", "elm"];
const MARKUP = ["html", "htm", "xml", "svg"];
const COMPONENTS = ["vue", "svelte", "astro"];

/** The comment syntaxes of each extension of code. */
export const COMMENT_SYNTAX: ReadonlyMap<string, readonly Syntax[]> = new Map<string, Syntax[]>([
	...C_FAMILY.map((ext): [string, Syntax[]] => [ext, ["slash"]]),
	...SCRIPTS_AND_CONFIGS.map((ext): [string, Syntax[]] => [ext, ["hash"]]),
	...DASH.map((ext): [string, Syntax[]] => [ext, ["dash"]]),
	...MARKUP.map((ext): [string, Syntax[]] => [ext, ["html"]]),
	...COMPONENTS.map((ext): [string, Syntax[]] => [ext, ["html", "slash"]]),
	["php", ["slash", "hash"]],
]);

export interface Comment {
	/** From the project root. */
	file: string;
	line: number;
	text: string;
}

function syntaxOf(file: string): readonly Syntax[] | undefined {
	return COMMENT_SYNTAX.get(posix.extname(file).slice(1).toLowerCase());
}

/** The files of the project whose comments are read. */
export function codeFiles(files: readonly string[]): string[] {
	return files.filter((file) => syntaxOf(file) !== undefined);
}

/** The comments of every code file of the project. */
export function codeComments(root: string, files: readonly string[]): Comment[] {
	const comments: Comment[] = [];
	for (const file of codeFiles(files)) {
		comments.push(
			...commentsOf(file, readFileSync(join(root, file), "utf8"), syntaxOf(file) ?? []),
		);
	}
	return comments;
}

export function commentsOf(file: string, text: string, syntaxes: readonly Syntax[]): Comment[] {
	const markers = syntaxes.flatMap((syntax) => MARKERS[syntax]);
	const comments: Comment[] = [];
	let close: string | undefined;
	for (const [index, line] of text.split(/\r?\n/).entries()) {
		let position = 0;
		while (position <= line.length) {
			if (close !== undefined) {
				const end = line.indexOf(close, position);
				comments.push({
					file,
					line: index + 1,
					text: line.slice(position, end === -1 ? line.length : end),
				});
				if (end === -1) break;
				position = end + close.length;
				close = undefined;
				continue;
			}
			let first: { at: number; marker: Marker } | undefined;
			for (const marker of markers) {
				const at = findMarker(line, position, marker);
				if (at !== -1 && (first === undefined || at < first.at)) first = { at, marker };
			}
			if (first === undefined) break;
			const start = first.at + first.marker.open.length;
			if (first.marker.close === undefined) {
				comments.push({ file, line: index + 1, text: line.slice(start) });
				break;
			}
			close = first.marker.close;
			position = start;
		}
	}
	return comments;
}

function findMarker(line: string, from: number, marker: Marker): number {
	let at = line.indexOf(marker.open, from);
	while (at !== -1) {
		if (!marker.bounded || at === 0 || /\s/.test(line[at - 1] ?? "")) return at;
		at = line.indexOf(marker.open, at + 1);
	}
	return -1;
}
