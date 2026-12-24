import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { isAbsolute, join, posix, relative, sep } from "node:path";
import { globToRegExp } from "./glob.js";
import type { Problem } from "./problem.js";

export const CONFIG_FILE = "verstat.config.json";
export const DEFAULT_MAX_CHARACTERS = 40_000;
export const METHOD = "@verstat/method";

export interface Config {
	/** `map.exclude`: the Markdown files that are not documents of the project. */
	mapExclude: RegExp[];
	/** `startup.maxCharacters`: the limit on what the agent reads at the start of a session. */
	maxCharacters: number;
	/** `gate.commands`: the project's own commands of the gate. */
	gateCommands: string[];
}

export interface VerstatPackage {
	/** Such as `@verstat/method`. */
	name: string;
	/** The directory as the project sees it, such as `node_modules/@verstat/method`. */
	dir: string;
	version: string;
	/**
	 * Where the source of the package is, such as `packages/method`, when the repository is that of
	 * Verstat and the root installs the package from it; undefined for a package from the registry.
	 */
	source: string | undefined;
}

/** A package in the repository, below its root, with a name under `@verstat/`. */
export interface ScopedPackage {
	/** Such as `@verstat/kernel`. */
	name: string;
	/** Its directory from the project root, such as `packages/kernel`. */
	dir: string;
}

export type Manifest = Record<string, unknown>;

export interface Project {
	root: string;
	/** Whether the root is the top of a git repository; then files ignored by git are skipped. */
	git: boolean;
	/** The files of the project from its root, without `node_modules` and files ignored by git. */
	files: string[];
	config: Config;
	/** The root `package.json`. */
	manifest: Manifest | undefined;
	/** Whether the project is the repository of Verstat itself: `isVerstatRepository`. */
	isVerstat: boolean;
	/**
	 * The packages with a name under `@verstat/` whose source is in the repository: in that of
	 * Verstat its packages, and in any other the project's own, which Verstat asks nothing of.
	 */
	scoped: ScopedPackage[];
	/** The packages of Verstat installed at the root. */
	packages: VerstatPackage[];
	/** What was wrong with the settings. */
	problems: Problem[];
}

/** Runs git; its output, or undefined when it fails. */
export function git(cwd: string, args: string[]): string | undefined {
	const result = spawnSync("git", args, { cwd, encoding: "utf8", maxBuffer: 1024 * 1024 * 1024 });
	return result.status === 0 ? result.stdout : undefined;
}

/** The project the command runs in: the top of the git repository, or else the directory itself. */
export function findRoot(cwd: string): string {
	return git(cwd, ["rev-parse", "--show-toplevel"])?.trim() || cwd;
}

export function loadProject(root: string): Project {
	const problems: Problem[] = [];
	const { files, git: inGit } = listFiles(root);
	const scoped = scopedPackages(root, files);
	const installed = installedPackages(root);
	const isVerstat = isVerstatRepository(installed, scoped);
	return {
		root,
		git: inGit,
		files,
		config: loadConfig(root, problems),
		manifest: readJsonObject(join(root, "package.json")),
		isVerstat,
		scoped,
		// In a project, a package that the root links to its source in the repository is the project's
		// own, like any other package of it: it isn't installed from Verstat.
		packages: isVerstat ? installed : installed.filter((pkg) => pkg.source === undefined),
		problems,
	};
}

/**
 * The repository of Verstat installs the method from its own source; a project, from the registry.
 * Where the method isn't installed yet, its source tells.
 */
function isVerstatRepository(
	installed: readonly VerstatPackage[],
	scoped: readonly ScopedPackage[],
): boolean {
	const method = installed.find((pkg) => pkg.name === METHOD);
	if (method !== undefined) return method.source !== undefined;
	return scoped.some((pkg) => pkg.name === METHOD);
}

function scopedPackages(root: string, files: readonly string[]): ScopedPackage[] {
	const packages: ScopedPackage[] = [];
	for (const path of files) {
		if (posix.basename(path) !== "package.json" || path === "package.json") continue;
		const name = readJsonObject(join(root, path))?.name;
		if (typeof name === "string" && name.startsWith("@verstat/")) {
			packages.push({ name, dir: posix.dirname(path) });
		}
	}
	return packages;
}

export function isFile(path: string): boolean {
	try {
		return statSync(path).isFile();
	} catch {
		return false;
	}
}

export function isDirectory(path: string): boolean {
	try {
		return statSync(path).isDirectory();
	} catch {
		return false;
	}
}

export function readJsonObject(path: string): Record<string, unknown> | undefined {
	try {
		const value: unknown = JSON.parse(readFileSync(path, "utf8"));
		return isRecord(value) ? value : undefined;
	} catch {
		return undefined;
	}
}

export function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function listFiles(root: string): { files: string[]; git: boolean } {
	const top = git(root, ["rev-parse", "--show-toplevel"])?.trim();
	if (top && realpathSync(top) === realpathSync(root)) {
		const output =
			git(root, ["ls-files", "-z", "--cached", "--others", "--exclude-standard"]) ?? "";
		// `node_modules` is skipped even where git doesn't ignore it: it is never the project's own.
		const files = [...new Set(output.split("\0"))].filter(
			(file) =>
				file !== "" && !file.split("/").includes("node_modules") && isFile(join(root, file)),
		);
		return { files: files.sort(), git: true };
	}
	return { files: walk(root, "").sort(), git: false };
}

function walk(root: string, dir: string): string[] {
	const files: string[] = [];
	for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
		if (entry.name === ".git" || entry.name === "node_modules") continue;
		const path = dir === "" ? entry.name : `${dir}/${entry.name}`;
		if (entry.isDirectory()) files.push(...walk(root, path));
		else if (entry.isFile()) files.push(path);
	}
	return files;
}

function loadConfig(root: string, problems: Problem[]): Config {
	const config: Config = {
		mapExclude: [],
		maxCharacters: DEFAULT_MAX_CHARACTERS,
		gateCommands: [],
	};
	const path = join(root, CONFIG_FILE);
	if (!existsSync(path)) return config;
	const fail = (message: string) =>
		problems.push({ level: "error", check: "config", file: CONFIG_FILE, message });
	let raw: unknown;
	try {
		raw = JSON.parse(readFileSync(path, "utf8"));
	} catch (error) {
		fail(`not valid JSON: ${error instanceof Error ? error.message : String(error)}`);
		return config;
	}
	if (!isRecord(raw)) {
		fail("the settings must be a JSON object");
		return config;
	}
	for (const key of Object.keys(raw)) {
		if (!["map", "startup", "gate"].includes(key)) fail(`unknown setting \`${key}\``);
	}
	const map = group(raw, "map", ["exclude"], fail);
	if (map?.exclude !== undefined) {
		if (isStringArray(map.exclude)) config.mapExclude = map.exclude.map(globToRegExp);
		else fail("`map.exclude` must be a list of paths and patterns");
	}
	const startup = group(raw, "startup", ["maxCharacters"], fail);
	if (startup?.maxCharacters !== undefined) {
		const value = startup.maxCharacters;
		if (typeof value === "number" && Number.isInteger(value) && value > 0) {
			config.maxCharacters = value;
		} else {
			fail("`startup.maxCharacters` must be a positive whole number");
		}
	}
	const gate = group(raw, "gate", ["commands"], fail);
	if (gate?.commands !== undefined) {
		if (isStringArray(gate.commands)) config.gateCommands = gate.commands;
		else fail("`gate.commands` must be a list of commands");
	}
	return config;
}

function group(
	raw: Record<string, unknown>,
	name: string,
	keys: string[],
	fail: (message: string) => void,
): Record<string, unknown> | undefined {
	const value = raw[name];
	if (value === undefined) return undefined;
	if (!isRecord(value)) {
		fail(`\`${name}\` must be an object`);
		return undefined;
	}
	for (const key of Object.keys(value)) {
		if (!keys.includes(key)) fail(`unknown setting \`${name}.${key}\``);
	}
	return value;
}

function isStringArray(value: unknown): value is string[] {
	return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function installedPackages(root: string): VerstatPackage[] {
	const scope = join(root, "node_modules", "@verstat");
	if (!isDirectory(scope)) return [];
	const realRoot = realpathSync(root);
	const packages: VerstatPackage[] = [];
	for (const name of readdirSync(scope).sort()) {
		const dir = join(scope, name);
		const manifest = readJsonObject(join(dir, "package.json"));
		if (manifest === undefined) continue;
		const fromRoot = relative(realRoot, realpathSync(dir));
		const inRepository =
			fromRoot !== "" &&
			!fromRoot.startsWith("..") &&
			!isAbsolute(fromRoot) &&
			!fromRoot.split(sep).includes("node_modules");
		packages.push({
			name: `@verstat/${name}`,
			dir: `node_modules/@verstat/${name}`,
			version: typeof manifest.version === "string" ? manifest.version : "",
			source: inRepository ? fromRoot.split(sep).join("/") : undefined,
		});
	}
	return packages;
}

/** The package manager that runs the project's scripts. */
export function packageManager(root: string, manifest: Manifest | undefined): string {
	const declared =
		typeof manifest?.packageManager === "string"
			? manifest.packageManager.split("@")[0]
			: undefined;
	if (declared !== undefined && ["npm", "pnpm", "yarn", "bun"].includes(declared)) return declared;
	if (existsSync(join(root, "pnpm-lock.yaml"))) return "pnpm";
	if (existsSync(join(root, "yarn.lock"))) return "yarn";
	if (existsSync(join(root, "bun.lock")) || existsSync(join(root, "bun.lockb"))) return "bun";
	return "npm";
}
