import { join } from "node:path";
import type { Context } from "../context.js";
import { inside } from "../documents.js";
import { stringList } from "../markdown.js";
import { git, isDirectory } from "../project.js";

/**
 * Freshness, a warning only: the code that a document's `code` field names changed after the
 * document, by the dates of their last commits. Changes not yet committed don't count.
 */

const CHECK = "freshness";

export function checkFreshness(cx: Context): void {
	if (!cx.project.git) return;
	const documents = cx.files.flatMap((file) => {
		const code =
			file.kind === "document" && file.owner === undefined
				? stringList(file.header?.code)
				: undefined;
		return code === undefined || code.length === 0 ? [] : [{ file, code }];
	});
	if (documents.length === 0) return;
	const times = lastCommits(cx.project.root);
	for (const { file, code } of documents) {
		const documentTime = times.get(file.path);
		if (documentTime === undefined) continue;
		for (const written of code) {
			const path = written.replace(/\/$/, "");
			const codeTime = isDirectory(join(cx.project.root, path))
				? latestUnder(times, path)
				: times.get(path);
			if (codeTime !== undefined && codeTime > documentTime) {
				cx.report(
					"warning",
					CHECK,
					`${written} changed after the document: its last commit is of ${day(codeTime)}, the document's of ${day(documentTime)}`,
					file.path,
				);
			}
		}
	}
}

/** The time of the last commit of every file, in seconds. */
function lastCommits(root: string): Map<string, number> {
	const output =
		git(root, [
			"-c",
			"core.quotePath=off",
			"log",
			"--format=@%ct",
			"--name-only",
			"--no-renames",
		]) ?? "";
	const times = new Map<string, number>();
	let time = 0;
	for (const line of output.split("\n")) {
		if (line.startsWith("@")) time = Number(line.slice(1));
		else if (line !== "" && !times.has(line)) times.set(line, time);
	}
	return times;
}

function latestUnder(times: Map<string, number>, dir: string): number | undefined {
	let latest: number | undefined;
	for (const [path, time] of times) {
		if (inside(path, dir) && (latest === undefined || time > latest)) latest = time;
	}
	return latest;
}

function day(seconds: number): string {
	return new Date(seconds * 1000).toISOString().slice(0, 10);
}
