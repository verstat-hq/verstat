// After `vite build`: every address of the site gets its own copy of `index.html`, so a link deep
// into a build opens on any static host, with no rule of rewriting there. The paths in a copy are
// relative to its depth, as the build doesn't know its address. `routes.json` lists the addresses:
// another build reads it to tell whether it has the same page.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { sitePaths } from "../src/app/structure.ts";

const dist = new URL("../dist/", import.meta.url);
const index = readFileSync(new URL("index.html", dist), "utf8");
const paths = sitePaths();

for (const path of paths) {
	const depth = path.split("/").filter(Boolean).length;
	const copy = index.replaceAll(/(src|href)="\.\//g, `$1="${"../".repeat(depth)}`);
	const directory = new URL(`.${path}/`, dist);
	mkdirSync(directory, { recursive: true });
	writeFileSync(new URL("index.html", directory), copy);
}

writeFileSync(new URL("routes.json", dist), `${JSON.stringify(paths)}\n`);
console.log(`the site: ${paths.length} addresses, each with its own index.html`);
