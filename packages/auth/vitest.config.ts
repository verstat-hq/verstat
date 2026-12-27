import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		// Stops the whole run with one clear message when there is no database. The tests that need one
		// aren't skipped: a run with them left out would look green.
		globalSetup: ["src/test/require-database.ts"],
		// A real server answers more slowly when every package is tested at once. The limits are there to
		// catch what hangs, and not what is slow.
		hookTimeout: 60_000,
		testTimeout: 30_000,
		projects: [
			{
				extends: true,
				test: {
					name: "hono 4",
					include: ["src/**/*.test.{ts,tsx}", "test/**/*.test.ts"],
					// The types are a part of what this package gives, so the tests are checked twice, by
					// running them and by their types.
					typecheck: {
						enabled: true,
						include: ["src/**/*.test.{ts,tsx}", "test/declarations.test.ts"],
					},
				},
			},
			{
				// A project may have Hono 5 too, by the range of `peerDependencies`, so the server side runs
				// on both. The base of a server and its validator take Hono by themselves, and have to get
				// the same one. A list of files is given to each project and not to both together: Vitest
				// adds the two lists up.
				extends: true,
				resolve: { alias: [{ find: /^hono(?=\/|$)/, replacement: "hono5" }] },
				test: {
					name: "hono 5",
					include: [
						"src/server/**/*.test.ts",
						"src/client/*.integration.test.ts",
						"test/declarations.test.ts",
					],
					server: { deps: { inline: ["@hono/zod-validator"] } },
				},
			},
		],
	},
});
