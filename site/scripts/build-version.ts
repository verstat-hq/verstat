// After `vite build`: every address of the site gets its own copy of `index.html`, so a link deep
// into a build opens on any static host, with no rule of rewriting there. The paths in a copy are
// relative to its depth, as the build doesn't know its address. `routes.json` lists the addresses:
// another build reads it to tell whether it has the same page. `build.json` holds the name of the
// build, its version or `next`: the publishing checks it, as a release gets its site once. The demo of
// the kit, built from the same code, joins the build at `demo/`.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import methodPackage from "../../packages/method/package.json" with { type: "json" };
import { DEMO_PATH, sitePaths, structureOf } from "../src/app/structure.ts";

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

// The demo is an application of its own, and its build knows no address either. It fails here when it
// isn't built: a site without it would have links that lead nowhere.
cpSync(new URL("../../demo/dist/", import.meta.url), new URL(`.${DEMO_PATH}/`, dist), {
	recursive: true,
});

// The demo is listed too: an address without a version finds the page of the latest release by it.
writeFileSync(new URL("routes.json", dist), `${JSON.stringify([...paths, DEMO_PATH])}\n`);

// The same as BUILD_NAME of src/app/site.ts, which Vite builds into the code.
const name = isRelease ? methodPackage.version : "next";
writeFileSync(new URL("build.json", dist), `${JSON.stringify({ name })}\n`);
console.log(`the site: ${name}, ${paths.length} addresses, each with its own index.html`);
