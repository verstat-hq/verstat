// After `vite build`: every address of the site gets its own copy of `index.html`, so a link deep
// into a build opens on any static host, with no rule of rewriting there. The paths in a copy are
// relative to its depth, as the build doesn't know its address. `routes.json` lists the addresses:
// another build reads it to tell whether it has the same page. `build.json` holds the name of the
// build, its version or `next`: the publishing checks it, as a release gets its site once.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import methodPackage from "../../packages/method/package.json" with { type: "json" };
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

// The same as BUILD_NAME of src/app/site.ts, which Vite builds into the code.
const name = process.env.VITE_SITE_CHANNEL === "release" ? methodPackage.version : "next";
writeFileSync(new URL("build.json", dist), `${JSON.stringify({ name })}\n`);
console.log(`the site: ${name}, ${paths.length} addresses, each with its own index.html`);
