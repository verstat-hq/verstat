import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Comment } from "./code.js";
import type { MarkdownFile } from "./documents.js";
import { anchorsOf, type Markdown, parseMarkdown } from "./markdown.js";
import type { Level, Problem } from "./problem.js";
import { isFile, type Project } from "./project.js";

/** A place that refers to a file: a link, a path in a header or a comment, an item number. */
export interface Reference {
	from: string;
	line: number | undefined;
	/** The file or directory referred to, from the project root. */
	target: string;
}

/** What the checks share: the project, its files, and what they found. */
export class Context {
	readonly project: Project;
	readonly files: readonly MarkdownFile[];
	readonly comments: readonly Comment[];
	readonly byPath: ReadonlyMap<string, MarkdownFile>;
	readonly problems: Problem[] = [];
	readonly references: Reference[] = [];
	private readonly other = new Map<string, Markdown | undefined>();
	private readonly anchors = new Map<string, Set<string> | undefined>();

	constructor(project: Project, files: readonly MarkdownFile[], comments: readonly Comment[]) {
		this.project = project;
		this.files = files;
		this.comments = comments;
		this.byPath = new Map(files.map((file) => [file.path, file]));
	}

	report(level: Level, check: string, message: string, file?: string, line?: number): void {
		this.problems.push({ level, check, message, file, line });
	}

	/** Whether a path from the project root exists, through symbolic links too. */
	exists(path: string): boolean {
		return existsSync(join(this.project.root, path));
	}

	/**
	 * Warns of a normalized path that exists and leads out of the project: what is there belongs to
	 * the machine, not to the project. A worktree kept inside the main copy finds the documents of the
	 * main copy there, and a clone made elsewhere finds nothing. `named` says where the path is
	 * written. A warning, not an error, until a breaking release: projects installed before may have
	 * such a path.
	 */
	warnOutside(
		check: string,
		path: string,
		named: string,
		file: string,
		line: number | undefined,
	): void {
		if (path !== ".." && !path.startsWith("../")) return;
		this.report(
			"warning",
			check,
			`${named} leads out of the project, to what is on this machine and not in another copy of the project. If it has a \`../\` too many, correct the path; if it means a neighboring repository, name the repository instead, or leave the path while this is only a warning`,
			file,
			line,
		);
	}

	/** A Markdown file by its path from the project root: one of the project's, or any other. */
	markdown(path: string): Markdown | undefined {
		const known = this.byPath.get(path);
		if (known !== undefined) return known;
		if (!this.other.has(path)) {
			const full = join(this.project.root, path);
			this.other.set(path, isFile(full) ? parseMarkdown(readFileSync(full, "utf8")) : undefined);
		}
		return this.other.get(path);
	}

	/** The anchors of a Markdown file, or undefined when it is not a file. */
	anchorsOf(path: string): Set<string> | undefined {
		if (!this.anchors.has(path)) {
			const markdown = this.markdown(path);
			this.anchors.set(path, markdown === undefined ? undefined : anchorsOf(markdown));
		}
		return this.anchors.get(path);
	}
}
