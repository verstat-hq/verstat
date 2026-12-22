import { readdirSync, readFileSync } from "node:fs";
import { join, posix } from "node:path";

/**
 * The boundaries of the packages: every `@verstat` package of `packages/` declares and imports only
 * the packages below it, by the table of levels of `docs/package-boundaries.md`, and reaches no file
 * outside its own directory by a relative path. Why: `docs/decisions/0043-package-boundaries.md`.
 *
 * The compiler doesn't hold this. It resolves what a `package.json` declares, and a declaration can
 * be added; in a workspace an import of a package that is not declared often resolves anyway,
 * through the packages the root installs; and the paths of CSS and of configuration are resolved by
 * a bundler, not by TypeScript.
 */

export const SCOPE = "@verstat/";

/** The place of a package: a level, or apart from the levels, as the method is. */
export type Place = number | "apart";

/** A row of the table of levels: the name of a package in a code span, and its level or `apart`. */
const ROW = /^\|\s*`(@verstat\/[a-z0-9-]+)`\s*\|\s*(\d+|apart)\s*\|\s*$/;

/** The places of the packages, from the table of levels of the map of the packages. */
export function readPlaces(markdown: string): Map<string, Place> {
	const places = new Map<string, Place>();
	for (const line of markdown.split("\n")) {
		const [, name, place] = ROW.exec(line) ?? [];
		if (name === undefined || place === undefined) continue;
		if (places.has(name)) throw new Error(`the table of levels places ${name} twice`);
		places.set(name, place === "apart" ? "apart" : Number(place));
	}
	return places;
}

/** A package of the repository, as the test reads it. */
export interface PackageSources {
	name: string;
	/** Its directory from the root of the repository, such as `packages/ui`. */
	dir: string;
	/** The packages its `package.json` declares, of every kind of dependency. */
	declared: string[];
	/** Its files of code, by their paths from the root of the repository. */
	files: Array<{ path: string; text: string }>;
}

const DEPENDENCY_FIELDS = [
	"dependencies",
	"devDependencies",
	"peerDependencies",
	"optionalDependencies",
] as const;

/** What is never read: what is installed or built, not written. */
const SKIPPED = new Set(["node_modules", "dist", ".turbo", "coverage"]);

/** The files that a runtime, a compiler or a bundler resolves imports in. */
const CODE = /\.(?:[cm]?[jt]sx?|css)$/;

/** Every `@verstat` package of `packages/`, with its declared dependencies and its code. */
export function readPackages(root: string): PackageSources[] {
	const packages: PackageSources[] = [];
	for (const entry of readdirSync(join(root, "packages"), { withFileTypes: true })) {
		if (!entry.isDirectory()) continue;
		const dir = posix.join("packages", entry.name);
		const manifest: Record<string, unknown> = JSON.parse(
			readFileSync(join(root, dir, "package.json"), "utf8"),
		);
		if (typeof manifest.name !== "string" || !manifest.name.startsWith(SCOPE)) continue;
		const declared = DEPENDENCY_FIELDS.flatMap((field) => {
			const dependencies = manifest[field];
			return typeof dependencies === "object" && dependencies !== null
				? Object.keys(dependencies)
				: [];
		});
		const files = codeFiles(root, dir).map((path) => ({
			path,
			text: readFileSync(join(root, path), "utf8"),
		}));
		packages.push({ name: manifest.name, dir, declared, files });
	}
	return packages;
}

function codeFiles(root: string, dir: string): string[] {
	return readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
		if (SKIPPED.has(entry.name)) return [];
		const path = posix.join(dir, entry.name);
		if (entry.isDirectory()) return codeFiles(root, path);
		return CODE.test(entry.name) ? [path] : [];
	});
}

/**
 * The forms of an import that start a line: `import … from` and `export … from`, the `from` that
 * ends an import of several lines, a bare `import "…"`, and the `@import`, `@source`, `@plugin` and
 * `@reference` of CSS.
 */
const AT_START = [
	/^\s*(?:import|export)\b[^"'`]*\bfrom\s*["']([^"']+)["']/,
	/^\s*\}\s*from\s*["']([^"']+)["']/,
	/^\s*import\s*["']([^"']+)["']/,
	/^\s*@(?:import|source|plugin|reference)\s+(?:url\(\s*)?["']([^"']+)["']/,
];

/** The forms that may stand anywhere in a line: `import("…")` and `require("…")`. */
const ANYWHERE = /\b(?:import|require)\(\s*["']([^"']+)["']\s*\)/g;

/** A line of a comment: a comment names a path where it explains why the code doesn't take it. */
const COMMENT = /^\s*(?:\/\/|\/\*|\*)/;

/** The specifiers that a file of code imports, in the order of its lines. */
export function specifiersOf(text: string): string[] {
	const specifiers: string[] = [];
	for (const line of text.split("\n")) {
		if (COMMENT.test(line)) continue;
		for (const pattern of AT_START) {
			const specifier = pattern.exec(line)?.[1];
			if (specifier !== undefined) specifiers.push(specifier);
		}
		for (const match of line.matchAll(ANYWHERE)) {
			if (match[1] !== undefined) specifiers.push(match[1]);
		}
	}
	return specifiers;
}

/** `@verstat/ui/icons` → `@verstat/ui`: the level belongs to the package, not to an entry of it. */
function packageOf(specifier: string): string {
	return specifier.split("/").slice(0, 2).join("/");
}

/** Only a package of a level may depend on another, and only on one of a level below its own. */
function mayDependOn(from: Place, to: Place | undefined): boolean {
	return typeof from === "number" && typeof to === "number" && to < from;
}

function described(place: Place | undefined): string {
	if (place === undefined) return "no place";
	return place === "apart" ? "apart" : `level ${place}`;
}

/** Every violation of the boundaries, as a line that names the place and what it does. */
export function violations(
	packages: readonly PackageSources[],
	places: ReadonlyMap<string, Place>,
): string[] {
	const found: string[] = [];
	const names = new Set(packages.map((pkg) => pkg.name));
	for (const name of places.keys()) {
		if (!names.has(name))
			found.push(`the table of levels places ${name}, which is not in packages/`);
	}
	for (const pkg of packages) {
		const place = places.get(pkg.name);
		if (place === undefined) {
			found.push(`${pkg.name} has no place in the table of levels`);
			continue;
		}
		const crosses = (where: string, verb: string, target: string): string =>
			`${where}: ${pkg.name} (${described(place)}) ${verb} ${target} (${described(places.get(target))})`;
		for (const dependency of pkg.declared) {
			if (dependency.startsWith(SCOPE) && !mayDependOn(place, places.get(dependency))) {
				found.push(crosses(`${pkg.dir}/package.json`, "declares", dependency));
			}
		}
		for (const file of pkg.files) {
			for (const specifier of specifiersOf(file.text)) {
				if (specifier.startsWith(SCOPE)) {
					const target = packageOf(specifier);
					if (target !== pkg.name && !mayDependOn(place, places.get(target))) {
						found.push(crosses(file.path, "imports", target));
					}
				} else if (specifier.startsWith(".")) {
					const target = posix.normalize(posix.join(posix.dirname(file.path), specifier));
					if (target !== pkg.dir && !target.startsWith(`${pkg.dir}/`)) {
						found.push(`${file.path}: reaches ${specifier}, outside ${pkg.dir}`);
					}
				}
			}
		}
	}
	return found;
}
