/** What `verstat check` found: an error fails the check; a warning and a notice don't. */
export type Level = "error" | "warning" | "notice";

export interface Problem {
	level: Level;
	/** The check that found it, as the output names it. */
	check: string;
	/** The file, from the project root. */
	file?: string | undefined;
	line?: number | undefined;
	message: string;
}

const ORDER: Record<Level, number> = { error: 0, warning: 1, notice: 2 };

/** Errors first, then warnings, then notices; within each, by file and line. */
export function sortProblems(problems: readonly Problem[]): Problem[] {
	return [...problems].sort(
		(a, b) =>
			ORDER[a.level] - ORDER[b.level] ||
			(a.file ?? "").localeCompare(b.file ?? "", "en") ||
			(a.line ?? 0) - (b.line ?? 0),
	);
}
