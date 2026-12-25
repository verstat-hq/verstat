import kitPackage from "../../packages/ui/package.json";

/** The commit this build comes from, when the build was given one, as it is in the build of `main`. */
const commit = (import.meta.env.VITE_SITE_COMMIT ?? "").slice(0, 7);

/**
 * What the demo is built on: the version of the kit in the build of a release, `next` with the
 * commit in the build of `main`. The site gives both by the same variables as to itself.
 */
export const BUILD_NAME: string =
	import.meta.env.VITE_SITE_CHANNEL === "release"
		? kitPackage.version
		: ["next", commit].filter(Boolean).join(" · ");
