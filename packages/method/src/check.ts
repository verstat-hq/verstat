import { checkDomain } from "./checks/domain.js";
import { checkFreshness } from "./checks/freshness.js";
import { checkHeaders } from "./checks/headers.js";
import { checkImports } from "./checks/imports.js";
import { checkLinks } from "./checks/links.js";
import { checkMaps } from "./checks/maps.js";
import { checkNumbers } from "./checks/numbers.js";
import { checkOutdated } from "./checks/outdated.js";
import { checkPackages } from "./checks/packages.js";
import { checkPlaceholders } from "./checks/placeholders.js";
import { checkRulePaths } from "./checks/rule-paths.js";
import { checkStartup } from "./checks/startup.js";
import { checkTasks } from "./checks/tasks.js";
import {
	checkNewVersion,
	checkPins,
	type LatestVersion,
	registryLatest,
} from "./checks/versions.js";
import { codeComments, codeFiles } from "./code.js";
import { Context } from "./context.js";
import { loadMarkdown } from "./documents.js";
import { planMaps } from "./maps.js";
import { type Problem, sortProblems } from "./problem.js";
import { loadProject } from "./project.js";

export interface CheckOptions {
	/** Where to learn the newest version of a package; the npm registry by default. */
	latestVersion?: LatestVersion;
}

export interface CheckResult {
	problems: Problem[];
	counts: {
		documents: number;
		maps: number;
		instructions: number;
		skills: number;
		codeFiles: number;
	};
	startup: { characters: number; limit: number };
}

/** `verstat check`: every check of the documentation and of how Verstat is connected. */
export async function check(root: string, options: CheckOptions = {}): Promise<CheckResult> {
	const project = loadProject(root);
	const files = loadMarkdown(project);
	const comments = codeComments(root, project.files);
	const cx = new Context(project, files, comments);
	cx.problems.push(...project.problems);

	checkHeaders(cx);
	checkMaps(cx, planMaps(project, files));
	checkPackages(cx);
	checkLinks(cx);
	checkNumbers(cx);
	checkTasks(cx);
	checkOutdated(cx);
	checkRulePaths(cx);
	const startup = checkStartup(cx);
	checkImports(cx);
	checkPlaceholders(cx);
	checkDomain(cx);
	checkFreshness(cx);
	checkPins(cx);
	await checkNewVersion(cx, options.latestVersion ?? registryLatest);

	const count = (kind: string) => files.filter((file) => file.kind === kind).length;
	return {
		problems: sortProblems(cx.problems),
		counts: {
			documents: count("document"),
			maps: count("map"),
			instructions: count("instruction"),
			skills: count("skill"),
			codeFiles: codeFiles(project.files).length,
		},
		startup: { characters: startup.total, limit: project.config.maxCharacters },
	};
}
