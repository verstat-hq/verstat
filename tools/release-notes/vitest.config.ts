import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		// Each test makes a repository and runs git dozens of times, some of it in a hook: up to three
		// seconds in CI, where every package is tested at once, and over six on a busy machine. The limits
		// are there to catch what hangs, and not what is slow.
		hookTimeout: 30_000,
		testTimeout: 30_000,
	},
});
