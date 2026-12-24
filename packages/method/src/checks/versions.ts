import { join, posix } from "node:path";
import type { Context } from "../context.js";
import { isRecord, METHOD, readJsonObject } from "../project.js";

/**
 * The version of Verstat in the project: every `@verstat` package is pinned to an exact version,
 * one for all of them, and the installed packages are the pinned ones. A newer version is reported
 * as a notice, which never fails the check, also when the registry can't be reached.
 */

const PIN = "version-pin";
const NEWER = "version-update";
const EXACT = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const FIELDS = ["dependencies", "devDependencies", "optionalDependencies"];

export function checkPins(cx: Context): void {
	// A package whose source is in the project is the project's own, and has no version of Verstat:
	// the workspaces of npm take it by "*", and others by "workspace:*".
	const own = new Set(cx.project.isVerstat ? [] : cx.project.scoped.map((pkg) => pkg.name));
	const versions = new Map<string, string[]>();
	for (const file of cx.project.files) {
		if (posix.basename(file) !== "package.json") continue;
		const manifest = readJsonObject(join(cx.project.root, file));
		for (const field of FIELDS) {
			const dependencies = manifest?.[field];
			if (!isRecord(dependencies)) continue;
			for (const [name, spec] of Object.entries(dependencies)) {
				if (!name.startsWith("@verstat/") || typeof spec !== "string") continue;
				if (own.has(name)) continue;
				// The repository of the framework takes its own packages from the workspace.
				if (spec.startsWith("workspace:")) continue;
				if (!EXACT.test(spec)) {
					cx.report(
						"error",
						PIN,
						`${name} is "${spec}": pin it to an exact version, without ^ or ~, so that the rules change only through an update`,
						file,
					);
					continue;
				}
				versions.set(spec, [...(versions.get(spec) ?? []), `${name} in ${file}`]);
				if (file === "package.json") {
					const installed = cx.project.packages.find((pkg) => pkg.name === name);
					if (installed === undefined) {
						cx.report(
							"error",
							PIN,
							`${name} ${spec} is not installed: install the dependencies`,
							file,
						);
					} else if (installed.version !== spec) {
						cx.report(
							"error",
							PIN,
							`${name} ${installed.version} is installed, and package.json pins ${spec}: install the dependencies`,
							file,
						);
					}
				}
			}
		}
	}
	if (versions.size > 1) {
		const list = [...versions]
			.map(([version, where]) => `${version} (${where.join(", ")})`)
			.join("; ");
		cx.report(
			"error",
			PIN,
			`the @verstat packages are at different versions, and they share one: ${list}`,
		);
	}
}

/** The newest published version of a package, undefined when it is not published. */
export type LatestVersion = (name: string) => Promise<string | undefined>;

export async function checkNewVersion(cx: Context, latest: LatestVersion): Promise<void> {
	const method = cx.project.packages.find((pkg) => pkg.name === METHOD);
	// The repository of the framework is its own source: there is nothing to update to.
	if (method === undefined || cx.project.isVerstat) return;
	let newest: string | undefined;
	try {
		newest = await latest(method.name);
	} catch {
		cx.report(
			"notice",
			NEWER,
			"couldn't learn whether a newer Verstat is out: the registry didn't answer",
		);
		return;
	}
	if (newest !== undefined && isNewer(newest, method.version)) {
		cx.report(
			"notice",
			NEWER,
			`Verstat ${newest} is out, and the project is on ${method.version}: tell the user what changes, and update only after their yes — node_modules/@verstat/method/docs/update.md`,
		);
	}
}

/** Asks the npm registry, or the one in `npm_config_registry`, for the `latest` tag. */
export async function registryLatest(name: string): Promise<string | undefined> {
	const registry = (process.env.npm_config_registry || "https://registry.npmjs.org/").replace(
		/\/?$/,
		"/",
	);
	const response = await fetch(`${registry}${name.replace("/", "%2f")}`, {
		headers: { accept: "application/vnd.npm.install-v1+json" },
		signal: AbortSignal.timeout(3000),
	});
	if (response.status === 404) return undefined;
	if (!response.ok) throw new Error(`the registry answered ${response.status}`);
	const body: unknown = await response.json();
	const tags = isRecord(body) ? body["dist-tags"] : undefined;
	const version = isRecord(tags) ? tags.latest : undefined;
	return typeof version === "string" ? version : undefined;
}

export function isNewer(candidate: string, current: string): boolean {
	const parse = (version: string) => {
		const [core = "", pre] = version.split("+")[0]?.split("-", 2) ?? [];
		return { numbers: core.split(".").map(Number), pre };
	};
	const a = parse(candidate);
	const b = parse(current);
	for (let i = 0; i < 3; i++) {
		const difference = (a.numbers[i] ?? 0) - (b.numbers[i] ?? 0);
		if (difference !== 0) return difference > 0;
	}
	return a.pre === undefined && b.pre !== undefined;
}
