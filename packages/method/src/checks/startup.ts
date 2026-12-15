import { readFileSync } from "node:fs";
import { join, posix } from "node:path";
import type { Context } from "../context.js";
import { importsOf, parseMarkdown } from "../markdown.js";
import { isFile } from "../project.js";

/**
 * What the agent reads at the start of every session stays within `startup.maxCharacters`: the
 * entry — `CLAUDE.md`, or `AGENTS.md` when there is no `CLAUDE.md` — and every file it imports, up
 * to four imports deep, as Claude Code reads them. Characters are counted as Unicode code points.
 */

const CHECK = "startup";
const MAX_DEPTH = 4;

export interface Startup {
	total: number;
	files: Array<{ path: string; characters: number }>;
}

export function startupFiles(cx: Context): Startup {
	const entry = cx.exists("CLAUDE.md") ? "CLAUDE.md" : "AGENTS.md";
	const files: Startup["files"] = [];
	const seen = new Set<string>();
	let level = isFile(join(cx.project.root, entry)) ? [entry] : [];
	for (let depth = 0; depth <= MAX_DEPTH && level.length > 0; depth++) {
		const next: string[] = [];
		for (const path of level) {
			if (seen.has(path)) continue;
			seen.add(path);
			const text = readFileSync(join(cx.project.root, path), "utf8");
			files.push({ path, characters: [...text].length });
			for (const imported of importsOf(parseMarkdown(text))) {
				if (imported.path.startsWith("~")) continue;
				const target = posix.join(posix.dirname(path), imported.path);
				if (!target.startsWith("..") && isFile(join(cx.project.root, target))) next.push(target);
			}
		}
		level = next;
	}
	return { total: files.reduce((sum, file) => sum + file.characters, 0), files };
}

export function checkStartup(cx: Context): Startup {
	const startup = startupFiles(cx);
	const limit = cx.project.config.maxCharacters;
	if (startup.total > limit) {
		const sizes = startup.files.map((file) => `${file.path} ${format(file.characters)}`).join(", ");
		cx.report(
			"error",
			CHECK,
			`at the start of a session the agent reads ${format(startup.total)} characters, over the limit of ${format(limit)} (\`startup.maxCharacters\`): ${sizes}`,
			startup.files[0]?.path,
		);
	}
	return startup;
}

export function format(count: number): string {
	return count.toLocaleString("en-US");
}
