import methodPackage from "../../../packages/method/package.json";
import { structureOf } from "./structure";

/** The version of the release this site belongs to: all the packages of a release share it. */
export const SITE_VERSION: string = methodPackage.version;

/** The manifests of the packages of the repository, by their paths. */
const MANIFESTS = import.meta.glob<{ private?: boolean }>("../../../packages/*/package.json", {
	eager: true,
	import: "default",
});

/**
 * Whether a package is on npm. A package waits for its first publication private: it is in the
 * repository, and a project can't install it.
 */
export function isPublished(packageName: string): boolean {
	const path = Object.keys(MANIFESTS).find((it) => it.endsWith(`/${packageName}/package.json`));
	return path !== undefined && MANIFESTS[path]?.private !== true;
}

/** A build of a release, or `next`, the state of `main`, for the development of the framework. */
export const SITE_CHANNEL: "release" | "next" =
	import.meta.env.VITE_SITE_CHANNEL === "release" ? "release" : "next";

/**
 * Whether this build shows a package: a release only what is on npm, `next` everything the
 * repository has. The build of a version asks the same of its addresses: `scripts/build-version.ts`.
 */
export function isShown(packageName: string): boolean {
	return SITE_CHANNEL === "next" || isPublished(packageName);
}

/** The workspaces of this build. */
export const SITE_STRUCTURE = structureOf(isShown);

/** The commit this build comes from, when the build was given one. */
export const SITE_COMMIT: string = import.meta.env.VITE_SITE_COMMIT ?? "";

/** The name of this build at the root of the site: its version, or `next`. */
export const BUILD_NAME: string = SITE_CHANNEL === "release" ? SITE_VERSION : "next";

/**
 * The directory of this build, such as `/verstat/0.1.2/`. A build doesn't know where it is served,
 * so it finds out: its code lives in `assets/`, and the directory of the build is the one above. In
 * development the server serves the site at its root.
 */
export function buildRoot(): string {
	if (import.meta.env.DEV) return "/";
	return new URL("..", import.meta.url).pathname;
}

/** The root of the site, which holds the directory of every build and `versions.json`. */
export function siteRoot(): string {
	if (import.meta.env.DEV) return "/";
	return new URL("../..", import.meta.url).pathname;
}

const REPOSITORY = "https://github.com/verstat-hq/verstat";

/** A file of the framework's repository as this build has it: at the tag of its release, or `main`. */
export function sourceUrl(path: string): string {
	const ref = SITE_CHANNEL === "release" ? `v${SITE_VERSION}` : "main";
	return `${REPOSITORY}/blob/${ref}/${path}`;
}

/** The command that adds a package of this release to a project, at its exact version. */
export function installCommand(packageName: string, dev = false): string {
	return `pnpm add${dev ? " --save-dev" : ""} --save-exact @verstat/${packageName}@${SITE_VERSION}`;
}
