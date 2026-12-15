import { spawnSync } from "node:child_process";
import { readChangesets } from "./changesets.ts";
import { versionPackages } from "./version.ts";

/**
 * `node tools/release-notes/src/cli.ts check` — every changeset has its upgrade note; the gate runs
 * it, from `gate.commands` of verstat.config.json.
 * `node tools/release-notes/src/cli.ts version` — versions the packages and writes the upgrade notes
 * of the new versions; the release workflow runs it as `pnpm run version-packages`.
 * Both run at the repository root. Exit codes: 0 — done, 1 — failed, 2 — wrong usage.
 */

const USAGE = "Usage: node tools/release-notes/src/cli.ts check | version\n";
const root = process.cwd();
const [command, ...rest] = process.argv.slice(2);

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
} else if (command === "version" && rest.length === 0) {
	try {
		const written = versionPackages(root, (name, args) => {
			const result = spawnSync(name, args, { cwd: root, stdio: "inherit" });
			if (result.status !== 0) throw new Error(`\`${[name, ...args].join(" ")}\` failed`);
		});
		for (const path of written) process.stdout.write(`wrote ${path}\n`);
		process.stdout.write(`✓ the packages are versioned, with ${written.length} upgrade notes\n`);
	} catch (error) {
		process.stderr.write(`✗ ${error instanceof Error ? error.message : String(error)}\n`);
		process.exitCode = 1;
	}
} else {
	process.stderr.write(USAGE);
	process.exitCode = 2;
}
