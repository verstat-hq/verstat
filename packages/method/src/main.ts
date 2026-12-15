import { readFileSync } from "node:fs";
import { check } from "./check.js";
import { loadMarkdown } from "./documents.js";
import { type GateOptions, gate } from "./gate.js";
import { planMaps, writeMaps } from "./maps.js";
import { findRoot, loadProject } from "./project.js";
import { checkReport, mapReport } from "./report.js";

/** The command `verstat`. Exit codes: 0 — passed, 1 — failed, 2 — wrong usage. */

const USAGE = `Usage: verstat <command>

Commands:
  check   check the documentation and how Verstat is connected to the project
  map     build the maps of the documents from their headers
  gate    the gate before a push: verstat check, then the project's check, test and
          build scripts, then the commands of gate.commands in verstat.config.json

Run it at the root of the project, through its package manager: pnpm exec verstat check.
Exit codes: 0 — passed, 1 — failed, 2 — wrong usage.
`;

export interface Io {
	cwd: string;
	out: (text: string) => void;
	err: (text: string) => void;
}

export async function main(
	args: readonly string[],
	io: Io,
	options: GateOptions = {},
): Promise<number> {
	const [command, ...rest] = args;
	if (command === "--help" || command === "-h" || command === "help") {
		io.out(USAGE);
		return 0;
	}
	if (command === "--version" || command === "-v") {
		io.out(`${version()}\n`);
		return 0;
	}
	if (command === undefined || !["check", "map", "gate"].includes(command) || rest.length > 0) {
		io.err(
			command === undefined ? USAGE : `verstat: unknown arguments: ${args.join(" ")}\n\n${USAGE}`,
		);
		return 2;
	}
	const root = findRoot(io.cwd);
	if (command === "check") {
		const result = await check(root, options);
		io.out(checkReport(result));
		return result.problems.some((problem) => problem.level === "error") ? 1 : 0;
	}
	if (command === "map") {
		const project = loadProject(root);
		io.out(mapReport(writeMaps(project, planMaps(project, loadMarkdown(project)))));
		return 0;
	}
	return gate(root, io.out, options);
}

function version(): string {
	const manifest: unknown = JSON.parse(
		readFileSync(new URL("../package.json", import.meta.url), "utf8"),
	);
	return typeof manifest === "object" && manifest !== null && "version" in manifest
		? String(manifest.version)
		: "unknown";
}
