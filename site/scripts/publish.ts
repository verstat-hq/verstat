import { missingReleases, publish } from "./publishing.ts";

/**
 * The publishing of the site, which `.github/workflows/site.yml` runs; Node alone runs it, with
 * nothing installed.
 * `node site/scripts/publish.ts missing <remote>` — prints the releases that have a tag and no site
 * yet, as a list in JSON.
 * `node site/scripts/publish.ts publish <remote> <builds> <out>` — adds the builds of the releases
 * to the branch `site-builds` of the remote, and lays the whole site out in `<out>`.
 * Exit codes: 0 — done, 1 — failed, 2 — wrong usage.
 */

const USAGE =
	"Usage: node site/scripts/publish.ts missing <remote> | publish <remote> <builds> <out>\n";
const [command, remote, builds, out, ...rest] = process.argv.slice(2);

try {
	if (command === "missing" && remote && !builds) {
		process.stdout.write(`${JSON.stringify(missingReleases(remote))}\n`);
	} else if (command === "publish" && remote && builds && out && rest.length === 0) {
		const { added } = publish({ remote, builds, out });
		const what = added.length > 0 ? `added ${added.join(", ")}` : "no release to add";
		process.stdout.write(`✓ the site is laid out in ${out}: ${what}\n`);
	} else {
		process.stderr.write(USAGE);
		process.exitCode = 2;
	}
} catch (error) {
	process.stderr.write(`✗ ${error instanceof Error ? error.message : String(error)}\n`);
	process.exitCode = 1;
}
