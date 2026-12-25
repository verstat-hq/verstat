import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const file = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/**
 * One source, two kits. In the mode `old` everything that names the kit gets the release 0.2.0, which
 * is installed beside the kit of the repository as `verstat-ui-old`, and `kit-look`, the one module
 * that knows how the two differ, gets its old form. The types are always checked against the new kit.
 */
const oldKit = [
	{ find: /^@verstat\/ui$/, replacement: "verstat-ui-old" },
	{ find: /^@verstat\/ui\/icons$/, replacement: "verstat-ui-old/icons" },
	{ find: /^#kit-look$/, replacement: file("src/kit-look.old.ts") },
];

export default defineConfig(({ mode }) => {
	const isOld = mode === "old";

	return {
		// The build doesn't know its address: it opens from any directory.
		base: "./",
		// `dev` and `dev:old` run side by side: with one cache each would throw away the other's.
		cacheDir: isOld ? "node_modules/.vite-old" : "node_modules/.vite-new",
		plugins: [react(), tailwindcss()],
		resolve: {
			alias: isOld ? oldKit : [{ find: /^#kit-look$/, replacement: file("src/kit-look.ts") }],
			// The old kit brings its own `@verstat/i18n`; the dictionaries and React have to be one copy.
			dedupe: ["react", "react-dom", "i18next", "react-i18next"],
		},
		build: {
			// Both builds go into one directory: the new one comes first and clears it.
			emptyOutDir: !isOld,
			assetsDir: isOld ? "old" : "new",
			chunkSizeWarningLimit: 2000,
			rollupOptions: {
				input: isOld ? [file("old.html")] : [file("index.html"), file("new.html")],
			},
		},
		server: {
			// The styles of the kit and its fonts come from `packages/ui`.
			fs: { allow: [file("..")] },
		},
		test: {
			include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
		},
	};
});
