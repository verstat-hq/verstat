/**
 * Whether the application runs in development: by the mode its bundler gives
 * `process.env.NODE_ENV`, as React reads it. Vite, webpack and esbuild put a string in place of the
 * expression, and only a build for production makes it `"production"`. Where nothing replaced it
 * and the page has no `process`, it is not development: a message to a developer is not worth an
 * error on the page.
 */
export function isDevelopment(): boolean {
	try {
		return process.env.NODE_ENV !== "production";
	} catch {
		return false;
	}
}
