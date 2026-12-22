interface ImportMetaEnv {
	/** `release` in the build of a release; any other value, or none, builds `next`, the state of `main`. */
	readonly VITE_SITE_CHANNEL?: string;
	/** The commit a build comes from, such as the commit of a push to `main`. */
	readonly VITE_SITE_COMMIT?: string;
}

/** The components of the kit that have a checklist of manual testing: `vite.config.ts` lists them. */
declare const __KIT_CHECKLISTS__: readonly string[];
