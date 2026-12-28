import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const file = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
	// The build doesn't know its address: it opens from any directory.
	base: "./",
	plugins: [react(), tailwindcss()],
	build: {
		chunkSizeWarningLimit: 2000,
		// The page around the application, and the application by itself.
		rollupOptions: { input: [file("index.html"), file("app.html")] },
	},
	server: {
		// The styles of the kit and its fonts come from `packages/ui`.
		fs: { allow: [file("..")] },
	},
	test: {
		include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
		// A test opens the whole application, which takes up to four seconds in CI, where every package is
		// tested at once. The limit is there to catch what hangs, and not what is slow.
		testTimeout: 30_000,
	},
});
