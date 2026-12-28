import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		// The limit is there to catch what hangs, and not what is slow. A press in the list of all the
		// countries takes about two seconds in CI, where every package is tested at once, and over five on
		// a slow machine: the default of five seconds failed there with nothing broken.
		testTimeout: 30_000,
		// A test of the windows needs a second copy of the layers of Radix, as an old lock file of a project
		// gives it: `vi.resetModules()` makes one only of what goes through Vitest. `vaul` stands on Radix.
		server: { deps: { inline: [/@radix-ui\//, /\/vaul\//] } },
	},
});
