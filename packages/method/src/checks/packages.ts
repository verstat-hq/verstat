import type { Context } from "../context.js";
import { typeOf } from "../documents.js";
import type { VerstatPackage } from "../project.js";

/**
 * A package of Verstat, in the repository of Verstat, ships documents with headers, on a map of
 * their own: among them install.md, how an agent installs it in a project, and the upgrade note of
 * its current version, both in its own docs directory. The root installs it from its source, so that
 * its documents are checked and mapped as the package's. The map itself is held by the check of the
 * maps.
 *
 * A project is asked for none of it. What it gets from the registry is not checked there: a package
 * without a map is a defect of Verstat, and a project's gate doesn't fail on it. And a package whose
 * source is in the project is the project's own, whatever its name: the repository a package of
 * Verstat is moved out of has it under the name `@verstat/…` until it is moved.
 */

const CHECK = "packages";

export function checkPackages(cx: Context): void {
	if (!cx.project.isVerstat) return;
	const installed = new Map<string, VerstatPackage>();
	for (const pkg of cx.project.packages) {
		if (pkg.source !== undefined) installed.set(pkg.source, pkg);
	}
	for (const { name, dir } of cx.project.scoped) {
		const path = `${dir}/package.json`;
		const pkg = installed.get(dir);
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
