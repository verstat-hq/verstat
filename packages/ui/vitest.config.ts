import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		// The limit is there to catch what hangs, and not what is slow. A press in the list of all the
		// countries takes about two seconds in CI, where every package is tested at once, and over five on
		// a slow machine: the default of five seconds failed there with nothing broken.
		testTimeout: 30_000,
	},
});
