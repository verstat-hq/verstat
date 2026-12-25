import { defineConfig } from "vitest/config";

// The types of a model are half of what this package gives: a nested model that stops being told
// from a flat one still runs. So every file of tests is checked twice, by running it and by its
// types, and a broken expectation of a type is a failed test with its name.
export default defineConfig({
	test: {
		include: ["src/**/*.test.ts", "test/**/*.test.ts"],
		typecheck: {
			enabled: true,
			include: ["src/**/*.test.ts"],
		},
	},
});
