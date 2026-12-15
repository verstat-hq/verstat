import { join, posix } from "node:path";
import type { Context } from "../context.js";
import { typeOf } from "../documents.js";
import { readJsonObject, type VerstatPackage } from "../project.js";

/**
 * A Verstat package whose source is in the repository — which only the repository of Verstat has —
 * ships documents with headers, on a map of their own: among them install.md, how an agent installs
 * it in a project, and the upgrade note of its current version, both in its own docs directory. The
 * root installs it from its source, so that its documents are checked and mapped as the package's.
 * The map itself is held by the check of the maps. A project gets its packages from the registry,
 * and what they ship is not checked there: a package without a map is a defect of Verstat, and a
 * project's gate doesn't fail on it.
 */

const CHECK = "packages";

export function checkPackages(cx: Context): void {
	const installed = new Map<string, VerstatPackage>();
	for (const pkg of cx.project.packages) {
		if (pkg.source !== undefined) installed.set(pkg.source, pkg);
	}
	for (const path of cx.project.files) {
		if (posix.basename(path) !== "package.json" || path === "package.json") continue;
		const name = readJsonObject(join(cx.project.root, path))?.name;
		if (typeof name !== "string" || !name.startsWith("@verstat/")) continue;
		const pkg = installed.get(posix.dirname(path));
		if (pkg === undefined) {
			cx.report(
				"error",
				CHECK,
				`the source of ${name} is here, and the root doesn't install it from here: add it to the dependencies of the root package.json from the workspace, such as "workspace:*", so that its documents are checked and mapped as the package's`,
				path,
			);
			continue;
		}
		const documents = cx.files.filter(
			(file) => file.owner === pkg && file.kind === "document" && typeOf(file) !== "map",
		);
		if (documents.length === 0) {
			cx.report(
				"error",
				CHECK,
				`${name} has no documents: a Verstat package ships its documents, each with a header, and the map of them that \`verstat map\` builds`,
				path,
			);
			continue;
		}
		const isDocument = (file: string) => cx.byPath.get(file)?.kind === "document";
		if (!isDocument(`${pkg.source}/docs/install.md`)) {
			cx.report(
				"error",
				CHECK,
				`${name} has no docs/install.md: every Verstat package says how an agent installs it in a project`,
				path,
			);
		}
		if (!isDocument(`${pkg.source}/docs/upgrades/${pkg.version}.md`)) {
			cx.report(
				"error",
				CHECK,
				`${name} ${pkg.version} has no upgrade note, docs/upgrades/${pkg.version}.md: every version of a Verstat package has one, which the release writes from the changesets`,
				path,
			);
		}
	}
}
