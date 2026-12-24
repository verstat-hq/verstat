import { spawnSync } from "node:child_process";
import { readChangesets } from "./changesets.ts";
import { unansweredCommits } from "./commits.ts";
import { outside } from "./outside.ts";
import { tagRelease } from "./tag.ts";
import { versionPackages } from "./version.ts";

/**
 * `node tools/release-notes/src/cli.ts check` — every changeset has its upgrade note, and every
 * commit since the last release that changes a package has its changeset or says why it needs none;
 * the gate runs it, from `gate.commands` of verstat.config.json.
 * `node tools/release-notes/src/cli.ts version` — versions the packages and writes the upgrade notes
 * of the new versions; the release workflow runs it as `pnpm run version-packages`.
 * `node tools/release-notes/src/cli.ts tag [--published]` — makes the tag and the GitHub release of
 * the version the packages have, if they are missing and npm has every package; the release workflow
 * runs it at the end of every run, with `--published` when that run published the packages.
 * All run at the repository root. Exit codes: 0 — done, 1 — failed, 2 — wrong usage.
 */

const USAGE = "Usage: node tools/release-notes/src/cli.ts check | version | tag [--published]\n";
const root = process.cwd();
const [command, ...rest] = process.argv.slice(2);

/** Runs a command to its last line, or to the reason it failed. */
async function report(run: () => string | Promise<string>): Promise<void> {
	try {
		process.stdout.write(`✓ ${await run()}\n`);
	} catch (error) {
		process.stderr.write(`✗ ${error instanceof Error ? error.message : String(error)}\n`);
		process.exitCode = 1;
	}
}

if (command === "check" && rest.length === 0) {
	const { changesets, problems } = readChangesets(root);
	for (const problem of problems) {
		process.stdout.write(`✗ ${problem.file}:${problem.line} — ${problem.message}\n`);
	}
	process.stdout.write(
		problems.length === 0
			? `✓ every changeset has its upgrade note (${changesets.length} pending)\n`
			: `✗ the changesets failed: ${problems.length} ${problems.length === 1 ? "problem" : "problems"}; docs/releasing.md says how a changeset is written\n`,
	);
	process.exitCode = problems.length === 0 ? 0 : 1;
	await report(() => {
		const unanswered = unansweredCommits(root);
		for (const { commit, message } of unanswered) {
			process.stdout.write(`✗ ${commit} — ${message}\n`);
		}
		if (unanswered.length > 0) {
			throw new Error(
				`${unanswered.length} ${unanswered.length === 1 ? "commit changes" : "commits change"} a package and ${unanswered.length === 1 ? "doesn't" : "don't"} say what the projects get: write or update the changeset in the same commit, or answer in its message; docs/finishing-a-task.md says how`,
			);
		}
		return "every commit since the last release has its changeset, or says why it needs none";
	});
} else if (command === "version" && rest.length === 0) {
	await report(() => {
		const written = versionPackages(root, (name, args) => {
			const result = spawnSync(name, args, { cwd: root, stdio: "inherit" });
			if (result.status !== 0) throw new Error(`\`${[name, ...args].join(" ")}\` failed`);
		});
		for (const path of written) process.stdout.write(`wrote ${path}\n`);
		return `the packages are versioned, with ${written.length} upgrade notes`;
	});
} else if (command === "tag" && (rest.length === 0 || rest.join(" ") === "--published")) {
	await report(() => tagRelease(root, { published: rest.length > 0, outside: outside(root) }));
} else {
	process.stderr.write(USAGE);
	process.exitCode = 2;
}
