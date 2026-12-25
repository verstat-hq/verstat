// After `vite build`: every address of the site gets its own copy of `index.html`, so a link deep
// into a build opens on any static host, with no rule of rewriting there. The paths in a copy are
// relative to its depth, as the build doesn't know its address. `routes.json` lists the addresses:
// another build reads it to tell whether it has the same page. `build.json` holds the name of the
// build, its version or `next`: the publishing checks it, as a release gets its site once.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import methodPackage from "../../packages/method/package.json" with { type: "json" };
import { sitePaths, structureOf } from "../src/app/structure.ts";

const dist = new URL("../dist/", import.meta.url);
const index = readFileSync(new URL("index.html", dist), "utf8");
const isRelease = process.env.VITE_SITE_CHANNEL === "release";

// The same as `isShown` of src/app/site.ts: a release has no pages of a package that isn't on npm.
function isShown(packageName: string): boolean {
	if (!isRelease) return true;
	const manifest = new URL(`../../packages/${packageName}/package.json`, import.meta.url);
	return JSON.parse(readFileSync(manifest, "utf8")).private !== true;
}

const paths = sitePaths(structureOf(isShown));

for (const path of paths) {
	const depth = path.split("/").filter(Boolean).length;
	const copy = index.replaceAll(/(src|href)="\.\//g, `$1="${"../".repeat(depth)}`);
	const directory = new URL(`.${path}/`, dist);
	mkdirSync(directory, { recursive: true });
	writeFileSync(new URL("index.html", directory), copy);
}

writeFileSync(new URL("routes.json", dist), `${JSON.stringify(paths)}\n`);

// The same as BUILD_NAME of src/app/site.ts, which Vite builds into the code.
const name = isRelease ? methodPackage.version : "next";
writeFileSync(new URL("build.json", dist), `${JSON.stringify({ name })}\n`);
console.log(`the site: ${name}, ${paths.length} addresses, each with its own index.html`);
