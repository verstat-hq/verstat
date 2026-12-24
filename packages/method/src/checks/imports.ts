import { join, posix } from "node:path";
import type { Context } from "../context.js";
import { ROOT_MAP } from "../maps.js";
import { importsOf } from "../markdown.js";
import { isFile } from "../project.js";

/**
 * Verstat is connected to the agent: `AGENTS.md` at the root imports the digest of every installed
 * `@verstat` package and the root map, each on a line of its own, and `CLAUDE.md`, when there is
 * one, imports `AGENTS.md` — on its own, Claude Code reads `AGENTS.md` only without `CLAUDE.md`.
 */

const CHECK = "imports";
const ENTRY = "AGENTS.md";

export function checkImports(cx: Context): void {
	const root = cx.project.root;
	if (!isFile(join(root, ENTRY))) {
		cx.report(
			"error",
			CHECK,
			"the project has no AGENTS.md at its root: the entry of the agent, which imports the rules of Verstat",
		);
		return;
	}
	const claude = cx.markdown("CLAUDE.md");
	if (claude !== undefined && !importsOf(claude).some((i) => posix.normalize(i.path) === ENTRY)) {
		cx.report(
			"error",
			CHECK,
			"CLAUDE.md doesn't import AGENTS.md, so Claude Code doesn't read it: make CLAUDE.md the one line `@AGENTS.md`",
			"CLAUDE.md",
		);
	}

	const agents = cx.markdown(ENTRY);
	const lines = agents === undefined ? [] : importsOf(agents).filter((i) => i.alone);
	for (const line of lines) {
		if (line.path.startsWith("~")) continue;
		if (!isFile(join(root, line.path))) {
			cx.report("error", CHECK, `the import @${line.path} leads nowhere`, ENTRY, line.line);
			continue;
		}
		const path = posix.normalize(line.path);
		cx.warnOutside(CHECK, path, `the import @${line.path}`, ENTRY, line.line);
	}
	const imported = new Set(lines.map((line) => posix.normalize(line.path)));
	if (!imported.has(ROOT_MAP)) {
		cx.report(
			"error",
			CHECK,
			`AGENTS.md doesn't import the root map: add the line \`@${ROOT_MAP}\``,
			ENTRY,
		);
	}
	for (const pkg of cx.project.packages) {
		const digest = `${pkg.dir}/AGENTS.md`;
		if (isFile(join(root, digest)) && !imported.has(digest)) {
			cx.report(
				"error",
				CHECK,
				`AGENTS.md doesn't import the rules of the installed ${pkg.name}: add the line \`@${digest}\``,
				ENTRY,
			);
		}
	}
}
