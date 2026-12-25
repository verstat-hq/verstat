interface ImportMetaEnv {
	/** `release` in the build of a release; any other value, or none, is `next`, the state of `main`. */
	readonly VITE_SITE_CHANNEL?: string;
	/** The commit a build comes from, such as the commit of a push to `main`. */
	readonly VITE_SITE_COMMIT?: string;
}
