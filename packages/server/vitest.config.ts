import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		include: ["src/**/*.test.ts", "test/**/*.test.ts"],
		// Stops the whole run with one clear message when there is no database. The tests that need one
		// aren't skipped: a run with them left out would look green.
		globalSetup: ["src/test/require-database.ts"],
		// A real server answers more slowly when every package is tested at once. The limits are there to
		// catch what hangs, and not what is slow.
		hookTimeout: 60_000,
		testTimeout: 30_000,
		// PostgreSQL counts a closed connection for a moment more, and on a busy machine for longer than
		// the default second.
		expect: { poll: { timeout: 10_000 } },
		projects: [
			{
				extends: true,
				test: {
					name: "hono 4",
					// The types are a part of what this package gives: an owner of the records that is
					// forgotten, or an address that a client doesn't know, is refused by the compiler alone.
					// So every file of tests is checked twice, by running it and by its types.
					typecheck: {
						enabled: true,
						include: ["src/**/*.test.ts", "test/declarations.test.ts"],
					},
				},
			},
			{
				// A project may have Hono 5 too, by the range of `peerDependencies`, so the code runs on both.
				// The validator takes Hono by itself, and has to get the same one.
				extends: true,
				resolve: { alias: [{ find: /^hono(?=\/|$)/, replacement: "hono5" }] },
				test: {
					name: "hono 5",
					exclude: ["test/package.test.ts", "test/documented.test.ts"],
					server: { deps: { inline: ["@hono/zod-validator"] } },
				},
			},
		],
	},
});
