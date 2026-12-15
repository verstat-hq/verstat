import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { type CheckResult, check } from "../src/check.js";
import { loadMarkdown } from "../src/documents.js";
import { planMaps, writeMaps } from "../src/maps.js";
import type { Problem } from "../src/problem.js";
import { loadProject } from "../src/project.js";

/**
 * Small projects for the tests, each in a directory of its own under the system's temporary
 * directory. `null` in place of a file's content removes the file.
 */
export type Files = Record<string, string | null>;

const roots: string[] = [];

/** Removes the projects; for `afterAll` in each test file. */
export function cleanup(): void {
	for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
}

/** A document with a header of the given fields. */
export function doc(fields: Record<string, string>, body = "# A document\n"): string {
	const header = Object.entries(fields).map(([key, value]) => `${key}: ${value}`);
	return ["---", ...header, "---", "", body].join("\n");
}

export const RELATIONS = [
	"| `implements` | implements |",
	"| `verifies` | verifies |",
	"| `follows-from` | follows from |",
	"| `source` | source |",
	"| `refines` | refines |",
	"| `supersedes` | supersedes |",
	"| `contradicts` | contradicts |",
	"| `illustrates` | illustrates |",
	"| `blocks` | blocks |",
];

/** A registry, `docs/ids.md`, with the given rows of prefixes. */
export function registry(rows: string[] = [], relations: string[] = RELATIONS): string {
	return [
		"---",
		"type: registry",
		"description: The registry of item numbers.",
		"---",
		"",
		"# Registry",
		"",
		'<a id="prefixes"></a>',
		"## Prefixes",
		"",
		"| Prefix | Anchor | Subject | Kind | Owner | Status |",
		"|---|---|---|---|---|---|",
		...rows,
		"",
		'<a id="relations"></a>',
		"## Relations",
		"",
		"| Key | Word |",
		"|---|---|",
		...relations,
		"",
	].join("\n");
}

/** A project connected to Verstat, which passes the check once its maps are built. */
export const BASE: Files = {
	".gitignore": "node_modules/\n",
	"package.json": `${JSON.stringify({ name: "fixture", private: true, devDependencies: { "@verstat/method": "0.1.0" } }, null, "\t")}\n`,
	"node_modules/@verstat/method/package.json": JSON.stringify({
		name: "@verstat/method",
		version: "0.1.0",
	}),
	"node_modules/@verstat/method/AGENTS.md": "# The method\n\nThe digest of the rules.\n",
	"node_modules/@verstat/method/docs/MAP.md": doc(
		{ type: "map", description: "Every document of the method." },
		"# Map of the method\n",
	),
	"AGENTS.md": "# The project\n\n@node_modules/@verstat/method/AGENTS.md\n@docs/MAP.md\n",
	"CLAUDE.md": "@AGENTS.md\n",
	"README.md": doc({ type: "module", description: "What the project is." }, "# The project\n"),
	"docs/ids.md": registry(),
};

export interface ProjectOptions {
	/** Make the project a git repository, with everything committed. */
	git?: boolean;
	/** Build the maps; true by default. */
	map?: boolean;
}

export function project(files: Files = {}, options: ProjectOptions = {}): string {
	const root = mkdtempSync(join(tmpdir(), "verstat-"));
	roots.push(root);
	write(root, { ...BASE, ...files });
	if (options.git) git(root, ["init", "--quiet"]);
	if (options.map !== false) buildMaps(root);
	if (options.git) commit(root, "2026-01-01T00:00:00Z");
	return root;
}

export function write(root: string, files: Files): void {
	for (const [path, content] of Object.entries(files)) {
		const full = join(root, path);
		if (content === null) {
			rmSync(full, { recursive: true, force: true });
			continue;
		}
		mkdirSync(dirname(full), { recursive: true });
		writeFileSync(full, content);
	}
}

/** Makes `node_modules/<name>` a symbolic link to a directory of the project. */
export function link(root: string, name: string, target: string): void {
	const path = join(root, "node_modules", name);
	rmSync(path, { recursive: true, force: true });
	mkdirSync(dirname(path), { recursive: true });
	symlinkSync(join(root, target), path, "dir");
}

export function buildMaps(root: string): void {
	const loaded = loadProject(root);
	writeMaps(loaded, planMaps(loaded, loadMarkdown(loaded)));
}

export function git(root: string, args: string[], date?: string): void {
	const env = { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date };
	const result = spawnSync(
		"git",
		[
			"-c",
			"user.name=Test",
			"-c",
			"user.email=test@example.com",
			"-c",
			"commit.gpgsign=false",
			...args,
		],
		{ cwd: root, env, encoding: "utf8" },
	);
	if (result.status !== 0) throw new Error(`git ${args.join(" ")}: ${result.stderr}`);
}

export function commit(root: string, date: string): void {
	git(root, ["add", "--all"]);
	git(root, ["commit", "--quiet", "--allow-empty", "--message", `at ${date}`], date);
}

/** Runs the check without asking the registry. */
export function run(root: string, latest?: string): Promise<CheckResult> {
	return check(root, { latestVersion: async () => latest });
}

/** The problems of a check, as `file:line message`, to compare in a test. */
export function found(
	result: CheckResult,
	checkName: string,
	level: Problem["level"] = "error",
): string[] {
	return result.problems
		.filter((problem) => problem.check === checkName && problem.level === level)
		.map(
			(problem) =>
				`${problem.file ?? ""}${problem.line ? `:${problem.line}` : ""} ${problem.message}`,
		);
}

/** Every problem of every check, to assert that a project is clean. */
export function all(result: CheckResult): string[] {
	return result.problems.map(
		(problem) =>
			`${problem.level} [${problem.check}] ${problem.file ?? ""}:${problem.line ?? ""} ${problem.message}`,
	);
}
