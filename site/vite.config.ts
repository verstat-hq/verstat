import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const repositoryRoot = fileURLToPath(new URL("..", import.meta.url));

/** The components of the kit that have a checklist of manual testing, by the name of its file. */
const checklists = readdirSync(new URL("../docs/kit/manual-tests/", import.meta.url))
	.filter((name) => name.endsWith(".md"))
	.map((name) => name.slice(0, -".md".length))
	.sort();

export default defineConfig({
	// A build doesn't know its address: its files refer to each other by relative paths, and the
	// application finds its directory where it is served (src/app/site.ts).
	base: "./",
	define: {
		__KIT_CHECKLISTS__: JSON.stringify(checklists),
	},
	plugins: [react(), tailwindcss()],
	server: {
		// The site reads the versions and the changelogs of the packages of the repository.
		fs: { allow: [repositoryRoot] },
	},
	test: {
		include: ["src/**/*.test.ts", "src/**/*.test.tsx", "scripts/**/*.test.ts"],
	},
});
