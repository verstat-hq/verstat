import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * `node tools/pack-check/src/cli.ts` — packs every package of `packages/` with `pnpm pack`, as the
 * release publishes it, and checks each archive: publint in its strict mode, and, for a package
 * with types, arethetypeswrong in its profile `esm-only`, since the packages are ES modules only.
 * It also fails on a built file whose source is gone.
 * `pnpm verify` runs it, and so does the gate, from `gate.commands` of verstat.config.json.
 * Run at the repository root. Exit codes: 0 — every archive passed, 1 — a check failed.
 */

interface Manifest {
	name: string;
	version: string;
	types?: string;
	typings?: string;
	exports?: unknown;
}

const root = process.cwd();
const tool = fileURLToPath(new URL("..", import.meta.url));

/** The script of a command of a development dependency of this tool, run by Node. */
function script(dependency: string, command: string): string {
	const dir = join(tool, "node_modules", dependency);
	const { bin } = JSON.parse(readFileSync(join(dir, "package.json"), "utf8")) as {
		bin: string | Record<string, string>;
	};
	const file = typeof bin === "string" ? bin : bin[command];
	if (file === undefined) throw new Error(`${dependency} has no command ${command}`);
	return join(dir, file);
}

/** A package has types when its manifest names them, at its top or in a condition of `exports`. */
function hasTypes(manifest: Manifest): boolean {
	return (
		manifest.types !== undefined ||
		manifest.typings !== undefined ||
		JSON.stringify(manifest.exports ?? null).includes('"types"')
	);
}

/**
 * The built files of an archive that no source of the package gives. `tsc` never deletes what it
 * built before, so a module deleted from `src/` stays in the `dist/` of the machine, and a package
 * published from there would carry it.
 */
function builtWithoutSource(dir: string, archive: string): string[] {
	const { status, stdout, stderr } = spawnSync("tar", ["-tzf", archive], { encoding: "utf8" });
	if (status !== 0) throw new Error(`${archive} can't be listed: ${stderr}`);
	return stdout
		.split("\n")
		.filter((path) => path.startsWith("package/dist/"))
		.map((path) => path.slice("package/dist/".length))
		.filter((path) => {
			const module = path.replace(/(\.d\.ts|\.js)$/, "");
			const sources = [path, `${module}.ts`, `${module}.tsx`];
			return !sources.some((source) => existsSync(join(dir, "src", source)));
		});
}

const publint = script("publint", "publint");
const attw = script("@arethetypeswrong/cli", "attw");
const out = mkdtempSync(join(tmpdir(), "verstat-pack-check-"));
const checked: string[] = [];
let failed = 0;

try {
	for (const entry of readdirSync(join(root, "packages")).sort()) {
		const dir = join(root, "packages", entry);
		if (!existsSync(join(dir, "package.json"))) continue;
		const manifest = JSON.parse(readFileSync(join(dir, "package.json"), "utf8")) as Manifest;
		const archive = join(
			out,
			`${manifest.name.replace(/^@/, "").replace("/", "-")}-${manifest.version}.tgz`,
		);
		const typed = hasTypes(manifest);

		// `prepack` builds `dist/` before `pnpm pack` takes it.
		const steps: [string, string, string[]][] = [
			["pnpm pack", "pnpm", ["pack", "--pack-destination", out]],
			["publint", process.execPath, [publint, "--strict", archive]],
		];
		if (typed) {
			steps.push(["arethetypeswrong", process.execPath, [attw, "--profile", "esm-only", archive]]);
		}

		let passed = true;
		for (const [what, command, args] of steps) {
			const result = spawnSync(command, args, { cwd: dir, encoding: "utf8" });
			if (result.status === 0) continue;
			process.stdout.write(
				`✗ ${manifest.name}: ${what} failed\n${result.stdout ?? ""}${result.stderr ?? ""}${result.error ?? ""}\n`,
			);
			passed = false;
			break;
		}
		const stale = passed ? builtWithoutSource(dir, archive) : [];
		if (stale.length > 0) {
			process.stdout.write(
				`✗ ${manifest.name}: the archive holds built files without a source, left from an earlier build: ${stale.join(", ")}; delete packages/${entry}/dist and build again\n`,
			);
			passed = false;
		}
		if (passed) checked.push(`${manifest.name}${typed ? " (with types)" : ""}`);
		else failed++;
	}
} finally {
	rmSync(out, { recursive: true, force: true });
}

process.stdout.write(
	failed === 0
		? `✓ the archives pass publint, and those with types arethetypeswrong (esm-only): ${checked.join(", ")}\n`
		: `✗ the archives failed: ${failed} ${failed === 1 ? "package" : "packages"}; docs/packaging.md says what a package publishes\n`,
);
process.exitCode = failed === 0 ? 0 : 1;
