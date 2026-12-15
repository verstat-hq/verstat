import type { CheckResult } from "./check.js";
import { format } from "./checks/startup.js";
import type { MapChanges } from "./maps.js";
import type { Problem } from "./problem.js";

/** The output of the commands. */

const SIGNS = { error: "✗", warning: "⚠", notice: "ℹ" } as const;

export function problemLine(problem: Problem): string {
	const where =
		problem.file === undefined ? "" : `${problem.file}${problem.line ? `:${problem.line}` : ""} — `;
	return `${SIGNS[problem.level]} ${where}${problem.message} [${problem.check}]`;
}

export function checkReport(result: CheckResult): string {
	const { counts, startup, problems } = result;
	const lines = [
		`verstat check — ${plural(counts.documents, "document")}, ${plural(counts.maps, "map")}, ${plural(counts.instructions, "instruction file")}, ${plural(counts.skills, "skill file")}, ${plural(counts.codeFiles, "code file")}; at the start of a session the agent reads ${format(startup.characters)} of ${format(startup.limit)} characters`,
	];
	if (problems.length > 0) lines.push("", ...problems.map(problemLine));
	const errors = problems.filter((problem) => problem.level === "error").length;
	const warnings = problems.filter((problem) => problem.level === "warning").length;
	lines.push(
		"",
		errors === 0
			? `✓ the check passed${warnings > 0 ? `, with ${plural(warnings, "warning")}` : ""}`
			: `✗ the check failed: ${plural(errors, "error")}${warnings > 0 ? `, ${plural(warnings, "warning")}` : ""}`,
	);
	return `${lines.join("\n")}\n`;
}

export function mapReport(changes: MapChanges): string {
	const lines = [
		...changes.written.map((path) => `wrote ${path}`),
		...changes.removed.map((path) => `removed ${path}`),
		...changes.kept.map(
			(path) =>
				`⚠ ${path} is at the place of a map, but is not a map that verstat map built: rename it, or give it the header of a map`,
		),
	];
	const changed = changes.written.length + changes.removed.length;
	lines.push(
		changed === 0
			? `✓ the maps are up to date (${plural(changes.unchanged.length, "map")})`
			: `✓ ${plural(changed, "map")} updated, ${changes.unchanged.length} unchanged`,
	);
	return `${lines.join("\n")}\n`;
}

function plural(count: number, noun: string): string {
	return `${format(count)} ${noun}${count === 1 ? "" : "s"}`;
}
