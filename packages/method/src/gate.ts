import { spawnSync } from "node:child_process";
import { type CheckOptions, check } from "./check.js";
import { isRecord, loadProject, packageManager } from "./project.js";
import { checkReport } from "./report.js";

/**
 * `verstat gate`: the gate before a push. It runs, in order, and stops at the first failure:
 * `verstat check`; the project's `check`, `test` and `build` scripts, those that exist, through its
 * package manager; and the commands of `gate.commands`, through the shell.
 */

const SCRIPTS = ["check", "test", "build"];

export interface GateOptions extends CheckOptions {
	/** Runs a command in the project's root and returns its exit code. */
	run?: (command: string, cwd: string) => number;
}

export async function gate(
	root: string,
	out: (text: string) => void,
	options: GateOptions = {},
): Promise<number> {
	out("▸ verstat check\n");
	const result = await check(root, options);
	out(checkReport(result));
	if (result.problems.some((problem) => problem.level === "error")) {
		out("✗ the gate failed at `verstat check`\n");
		return 1;
	}

	const project = loadProject(root);
	const manager = packageManager(root, project.manifest);
	const scripts = isRecord(project.manifest?.scripts) ? project.manifest.scripts : {};
	const commands = [
		...SCRIPTS.filter((name) => typeof scripts[name] === "string").map(
			(name) => `${manager} run ${name}`,
		),
		...project.config.gateCommands,
	];
	const run = options.run ?? runInShell;
	for (const command of commands) {
		out(`▸ ${command}\n`);
		const status = run(command, root);
		if (status !== 0) {
			out(`✗ the gate failed at \`${command}\`\n`);
			return 1;
		}
	}
	out("✓ the gate passed\n");
	return 0;
}

function runInShell(command: string, cwd: string): number {
	return spawnSync(command, { cwd, shell: true, stdio: "inherit" }).status ?? 1;
}
