import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		// The limits are there to catch what hangs, and not what is slow. A press in the list of all the
		// countries takes about two seconds in CI, where every package is tested at once, and over five on
		// a slow machine; the loading of the panels twice, in a hook, takes over ten in CI. The defaults,
		// five seconds and ten, failed there with nothing broken.
		hookTimeout: 30_000,
		testTimeout: 30_000,
		// A test of the windows needs a second copy of the layers of Radix, as an old lock file of a project
		// gives it: `vi.resetModules()` makes one only of what goes through Vitest. `vaul` stands on Radix.
		server: { deps: { inline: [/@radix-ui\//, /\/vaul\//] } },
	},
});
