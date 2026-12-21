// tsc doesn't copy CSS (decision 0041), so the build copies every file of CSS from src/ to dist/,
// with the same layout, together with the declaration that lets TypeScript import it.
// globals.css lands in dist/globals.css, next to the built code that its `@source "."` scans.
import { cpSync, globSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

const files = globSync(["**/*.css", "**/*.css.d.ts"], { cwd: "src" });
for (const file of files) {
	mkdirSync(dirname(join("dist", file)), { recursive: true });
	cpSync(join("src", file), join("dist", file));
}
console.log(`copy-css: ${files.length} file(s): ${files.join(", ")}`);
