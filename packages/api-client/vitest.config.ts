import { defineConfig } from "vitest/config";

// The types are half of what this package gives: a body that has to hold the output of a schema, and
// not its input, still runs. So every file of tests is checked twice, by running it and by its
// types, and a broken expectation of a type is a failed test with its name.
export default defineConfig({
	test: {
		include: ["src/**/*.test.{ts,tsx}", "test/**/*.test.ts"],
		typecheck: {
			enabled: true,
			include: ["src/**/*.test.{ts,tsx}"],
		},
	},
});
