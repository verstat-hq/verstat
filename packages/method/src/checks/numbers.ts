import { posix } from "node:path";
import type { Context } from "../context.js";
import { type MarkdownFile, typeOf } from "../documents.js";
import {
	anchorLine,
	explicitIds,
	firstLinkDestination,
	firstTable,
	type Link,
	linksOf,
	plain,
	resolveLink,
	sectionAt,
} from "../markdown.js";

/**
 * Numbered items and their relations, by the project's registry (`type: registry`). The registry
 * gives out the prefixes and records the word of each relation; the check reads its tables by the
 * position of the columns, never by their headings.
 */

const CHECK = "numbers";

export const RELATION_KEYS = [
	"implements",
	"verifies",
	"follows-from",
	"source",
	"refines",
	"supersedes",
	"contradicts",
	"illustrates",
	"blocks",
];

/** An explicit anchor of one to three lowercase ASCII letters and digits is the anchor of an item. */
const ITEM_ANCHOR = /^([a-z]{1,3})(\d+)$/;
/** The number of an item of a domain card: `m_<card>_<n>` in a model, `e_<card>_<n>` in an enumeration. */
export const CARD_ITEM = /^([me])_([a-z0-9-]+)_(\d+)$/;
const CARD_MENTION = /(?<![\p{L}\p{N}_-])([me])_([a-z0-9-]+)_(\d+)(?![\p{L}\p{N}_-])/gu;

interface Prefix {
	prefix: string;
	anchor: string;
	/** The document that holds the list. */
	owner: string | undefined;
	open: boolean;
}

interface Registry {
	path: string;
	prefixes: Prefix[];
	/** The word of each relation, mapped to its key. */
	words: Map<string, string>;
}

export function checkNumbers(cx: Context): void {
	const registries = cx.files.filter(
		(file) => file.kind === "document" && file.owner === undefined && typeOf(file) === "registry",
	);
	const first = registries[0];
	if (first === undefined) {
		cx.report(
			"error",
			CHECK,
			"the project has no registry of item numbers: a document with `type: registry`, by default docs/ids.md",
		);
	}
	for (const extra of registries.slice(1)) {
		cx.report(
			"error",
			CHECK,
			`a second registry: the project has one, ${first?.path}`,
			extra.path,
			1,
		);
	}
	const registry: Registry =
		first === undefined ? { path: "", prefixes: [], words: new Map() } : readRegistry(cx, first);
	const byAnchor = new Map(registry.prefixes.map((prefix) => [prefix.anchor, prefix]));
	const byPrefix = new Map(registry.prefixes.map((prefix) => [prefix.prefix, prefix]));

	const cards = new Map<string, MarkdownFile[]>();
	for (const file of cx.files) {
		const face = cardFace(file);
		if (face === undefined) continue;
		const key = `${face}_${posix.basename(file.path, ".md")}`;
		cards.set(key, [...(cards.get(key) ?? []), file]);
	}

	// Declarations: the explicit anchors of items.
	const declared = new Map<string, string>();
	for (const file of cx.files) {
		const seen = new Set<string>();
		for (const [index, line] of file.prose.entries()) {
			for (const id of explicitIds(line)) {
				const item = ITEM_ANCHOR.exec(id);
				const card = CARD_ITEM.exec(id);
				if (item === null && card === null) continue;
				const error = (message: string) => cx.report("error", CHECK, message, file.path, index + 1);
				if (seen.has(id)) error(`the anchor ${id} is declared twice`);
				seen.add(id);
				if (item !== null) {
					const prefix = byAnchor.get(item[1] ?? "");
					if (prefix === undefined) {
						error(
							`<a id="${id}"> has the form of an item's anchor, but \`${item[1]}\` is not the anchor form of a prefix in the registry`,
						);
					} else if (!prefix.open) {
						error(`the list of ${prefix.prefix} is retired: its prefix is not given out again`);
					} else if (prefix.owner !== file.path) {
						error(
							`${prefix.prefix}${item[2]} is declared outside its list: the owner of ${prefix.prefix} is ${prefix.owner}`,
						);
					} else {
						declared.set(id, file.path);
					}
				} else if (card !== null) {
					if (cardFace(file) !== card[1] || posix.basename(file.path, ".md") !== card[2]) {
						error(
							`${id} is declared outside its card: a card numbers its own items, as ${card[1]}_<card>_<n>`,
						);
					} else {
						declared.set(id, file.path);
					}
				}
			}
		}
	}

	const open = registry.prefixes
		.filter((prefix) => prefix.open && prefix.owner !== undefined)
		.map((prefix) => prefix.prefix)
		.sort((a, b) => b.length - a.length);
	const mention =
		open.length === 0
			? undefined
			: new RegExp(
					`(?<![\\p{L}\\p{N}_])(${open.map(escapeRegExp).join("|")})(\\d+)(?![\\p{L}\\p{N}_])`,
					"gu",
				);

	const checkMentions = (text: string, from: string, line: number) => {
		if (mention !== undefined) {
			for (const match of text.matchAll(mention)) {
				const prefix = byPrefix.get(match[1] ?? "");
				if (prefix?.owner === undefined) continue;
				const number = `${prefix.prefix}${match[2]}`;
				if (declared.get(`${prefix.anchor}${match[2]}`) === prefix.owner) {
					cx.references.push({ from, line, target: prefix.owner });
				} else {
					cx.report("error", CHECK, `${number} is not an item of ${prefix.owner}`, from, line);
				}
			}
		}
		for (const match of text.matchAll(CARD_MENTION)) {
			const homes = cards.get(`${match[1]}_${match[2]}`);
			if (homes === undefined) continue;
			const id = match[0];
			const home = declared.get(id);
			if (home === undefined) {
				cx.report(
					"error",
					CHECK,
					`${id} is not an item of ${homes.map((file) => file.path).join(" or ")}`,
					from,
					line,
				);
			} else {
				cx.references.push({ from, line, target: home });
			}
		}
	};

	for (const file of cx.files) {
		if (file.kind === "map" || typeOf(file) === "registry") continue;
		for (const [index, line] of file.prose.entries()) {
			const text = line.replace(/\]\([^)]*\)/g, "]").replace(/<[^>]*>/g, " ");
			checkMentions(text, file.path, index + 1);
		}
		for (const link of linksOf(file)) checkRelation(cx, registry, byAnchor, file, link);
	}
	for (const comment of cx.comments) checkMentions(comment.text, comment.file, comment.line);
}

/** In the text of a link to an item, a word before the number is a relation from the registry. */
function checkRelation(
	cx: Context,
	registry: Registry,
	byAnchor: Map<string, Prefix>,
	file: MarkdownFile,
	link: Link,
): void {
	const hash = link.destination.indexOf("#");
	if (hash === -1) return;
	const fragment = link.destination.slice(hash + 1);
	const item = ITEM_ANCHOR.exec(fragment);
	const prefix = item === null ? undefined : byAnchor.get(item[1] ?? "");
	const number =
		prefix !== undefined
			? `${prefix.prefix}${item?.[2]}`
			: CARD_ITEM.test(fragment)
				? fragment
				: undefined;
	if (number === undefined) return;
	const text = link.text.replace(/\s+/g, " ").trim();
	if (!text.endsWith(` ${number}`)) return;
	const word = text.slice(0, -(number.length + 1)).trim();
	if (!registry.words.has(word)) {
		cx.report(
			"error",
			CHECK,
			`"${word}" is not a relation in the registry; the relations: ${[...registry.words.keys()].join(", ")}`,
			file.path,
			link.line,
		);
	}
}

function readRegistry(cx: Context, file: MarkdownFile): Registry {
	const error = (message: string, line?: number) =>
		cx.report("error", CHECK, message, file.path, line);
	const prefixes: Prefix[] = [];
	const prefixesAt = anchorLine(file, "prefixes");
	const rows = prefixesAt === -1 ? undefined : firstTable(file, sectionAt(file, prefixesAt));
	if (prefixesAt === -1) error('the registry has no section marked <a id="prefixes"></a>');
	else if (rows === undefined) error("the section of prefixes has no table", prefixesAt + 1);
	for (const row of rows ?? []) {
		if (row.cells.length < 6) {
			error(
				`a row of prefixes has ${row.cells.length} cells; it needs 6: the prefix, its anchor form, the subject, the kind, the owner, the status`,
				row.line,
			);
			continue;
		}
		const prefix = plain(row.cells[0] ?? "");
		const anchor = plain(row.cells[1] ?? "");
		const status = plain(row.cells[5] ?? "");
		if (!/^\p{Lu}\p{Ll}?$/u.test(prefix)) {
			error(
				`\`${prefix}\` is not a prefix: a capital letter, optionally followed by one lowercase letter`,
				row.line,
			);
		}
		if (!/^[a-z]{1,3}$/.test(anchor)) {
			error(`\`${anchor}\` is not an anchor form: one to three lowercase ASCII letters`, row.line);
		}
		if (status !== "open" && status !== "retired") {
			error(
				`the status of ${prefix} is \`${status}\`; a status is \`open\` or \`retired\``,
				row.line,
			);
		}
		const destination = firstLinkDestination(row.cells[4] ?? "");
		const owner = destination === undefined ? undefined : resolveLink(file.path, destination)?.path;
		if (status === "open" && owner === undefined) {
			error(`the open list ${prefix} has no owner: a link to the document that holds it`, row.line);
		}
		if (prefixes.some((known) => known.prefix === prefix))
			error(`the prefix ${prefix} is given out twice`, row.line);
		if (prefixes.some((known) => known.anchor === anchor)) {
			error(`the anchor form ${anchor} is given to two prefixes`, row.line);
		}
		prefixes.push({ prefix, anchor, owner, open: status === "open" });
	}

	const words = new Map<string, string>();
	const relationsAt = anchorLine(file, "relations");
	if (relationsAt === -1) {
		error('the registry has no section marked <a id="relations"></a>');
		return { path: file.path, prefixes, words };
	}
	const keys = new Set<string>();
	for (const row of firstTable(file, sectionAt(file, relationsAt)) ?? []) {
		const key = plain(row.cells[0] ?? "");
		const word = plain(row.cells[1] ?? "").replace(/\s+/g, " ");
		if (!RELATION_KEYS.includes(key)) {
			error(
				`\`${key}\` is not a relation of Verstat; the relations: ${RELATION_KEYS.join(", ")}`,
				row.line,
			);
			continue;
		}
		if (keys.has(key)) error(`the relation \`${key}\` is listed twice`, row.line);
		keys.add(key);
		if (word === "") {
			error(`the relation \`${key}\` has no word`, row.line);
			continue;
		}
		if (words.has(word)) error(`the word "${word}" is given to two relations`, row.line);
		words.set(word, key);
	}
	for (const key of RELATION_KEYS) {
		if (!keys.has(key))
			error(`the relation \`${key}\` has no row in the registry`, relationsAt + 1);
	}
	return { path: file.path, prefixes, words };
}

/** `m` for a model card, `e` for an enumeration or a catalog, undefined for any other file. */
export function cardFace(file: MarkdownFile): "m" | "e" | undefined {
	if (file.kind !== "document" || typeOf(file) !== "domain") return undefined;
	const kind = file.header?.kind;
	if (kind === "model") return "m";
	if (kind === "enum" || kind === "catalog") return "e";
	return undefined;
}

function escapeRegExp(text: string): string {
	return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
