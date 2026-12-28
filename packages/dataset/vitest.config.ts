import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		include: ["src/**/*.test.{ts,tsx}", "test/**/*.test.{ts,tsx}"],
		// The filters are tested on the real controls of the kit, and a machine that tests every package at
		// once is slow. The limit is there to catch what hangs, and not what is slow.
		testTimeout: 30_000,
		// The types are a part of what this package gives, so the tests are checked twice, by running
		// them and by their types.
		typecheck: { enabled: true, include: ["src/**/*.test.{ts,tsx}", "test/**/*.test.{ts,tsx}"] },
	},
});
