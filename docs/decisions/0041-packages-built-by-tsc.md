---
type: decision
description: The packages of code are built by tsc alone — tsc -p tsconfig.build.json, file to file, ESM only, with no bundler — and their relative imports name the file with .js, which Biome writes and tsc checks; why not a bundler, why not .ts in the imports, and how large libraries build theirs. Read before changing how a package of code is built, or how its sources import.
status: accepted
date: 2026-12-18
related: [docs/decisions/0002-repository-of-its-own.md, docs/decisions/0031-code-in-layers.md, docs/decisions/0035-kit-before-its-first-release.md, docs/decisions/0040-moving-values-and-i18n.md, docs/packaging.md]
---

# 0041. The packages of code are built by tsc, and their imports name the file with .js

## Context

The packages of code move into this repository to be published ([0031](0031-code-in-layers.md)), and something has to build them. In the repository the framework came from, a package exported its TypeScript sources, `./src/index.ts`, and the applications compiled them in their own builds; the relative imports of the sources named no extension, such as `./constants/auth`. When the lowest package was moved into a repository of its own as a trial, bare `tsc` kept those imports as they were, which Vite builds and Node doesn't run, while a build by esbuild into one file for each entry passed ([0002](0002-repository-of-its-own.md)). From that, the plan of the move concluded that the packages need a bundler, and that bare `tsc` won't do. The method, meanwhile, was already built by `tsc`, with imports such as `./check.js`. The maintainer asked how large libraries and frameworks build theirs.

### How large libraries build their packages

On 2026-12-18 the agent read the `package.json` and the configurations of the builds of 24 libraries, in their main branches, and ran nothing. The builds of date-fns, Zustand and React Spectrum couldn't be found that way, and are left out.

- **tsdown, on Rolldown:** TanStack Query, React Router (in its mode `unbundle`, file to file), tRPC and Valibot; Hono, through `vp pack` of Vite+, which runs tsdown inside. tsdown was at 0.23.10 on 2026-12-10; its predecessor, tsup, is no longer maintained, and its README sends to tsdown. These libraries import without extensions in their sources, and the bundler resolves the paths.
- **`tsc` with no bundler, file to file:** Zod 4, through zshy, a wrapper of `tsc` by Zod's author; Effect, through `tsc -b`, with Babel to mark the pure calls; Lit, through `tsc --build`, with Rollup only for its minified bundles. Their sources import with extensions: `.js` in Zod, `.ts` in Effect.
- **Scripts of their own, on Rollup, Rolldown, esbuild or Babel,** in the libraries that publish several formats — CommonJS, bundles for a CDN, builds for development and for production: Vue, Vite, Svelte, Radix (`radix-build`, on esbuild), Mantine (Rollup with `preserveModules`, file to file), MUI and Base UI (their own `code-infra`), Headless UI (esbuild file to file, with the types from `tsc --emitDeclarationOnly`), Floating UI, i18next and react-i18next. Ark UI uses Vite in its mode of a library.
- **A check of the built package,** by publint and Are the Types Wrong: TanStack Query, Zod, Headless UI, Floating UI and Hono.
- **TypeScript 7,** rewritten in Go, came out on 2026-07-08, about ten times faster than TypeScript 6 by the announcement of Microsoft.

What this means for the packages of the framework: every consumer of them takes ESM. The front ends are built by Vite and the backends by esbuild, into one file, and in development `tsx` runs them on Node 24. For `tsc`, the sources need the extensions in their imports: the old kernel, part of which goes to `values`, had 131 relative imports without one, 3 of them to a folder; the kit had 434, 146 of them to a folder, and 111 more through the alias `@ui/*`, which become relative anyway; `i18n` had 6.

Two probes in a sandbox, on `tsc` 5.9.3 and Node 24.14, found:

- `tsc` catches a forgotten extension itself: `./b` gets "Did you mean './b.js'?", a folder `./dir` gets "Consider adding an extension", and JSON imported without `with { type: "json" }` is an error too.
- Biome 2.5.4 writes the extensions: its rule `useImportExtensions`, with `extensionMappings` of `ts → js` and `tsx → js`, gave `./b.js` and `./dir/index.js`, and left `./d.json` alone; with `forceJsExtensions` instead, it turned `./d.json` into `./d.js`. The attribute of JSON is written by hand: three lines in the kit.
- An import of `./b.ts`, with `rewriteRelativeImportExtensions`, becomes `./b.js` in the JavaScript, and stays `./b.ts` in the `.d.ts`.
- `tsc` puts an imported dictionary of JSON into `dist` itself; an import of CSS stays in the code, and the file of CSS is not copied.

## Options

### A bundler, such as tsdown

- The sources keep their imports without extensions, and the bundler resolves the paths, as in TanStack Query, React Router, tRPC and Valibot.
- It can emit several formats, which no consumer of the framework needs: all of them take ESM, and build the packages themselves.
- One more tool, with its configuration in every package, while the method is built by `tsc`.

### `tsc`, with `.ts` in the imports

- The sources name their real files, as in Effect, and `rewriteRelativeImportExtensions` turns them into `.js` in the JavaScript.
- In the `.d.ts` the paths stay `.ts`, while a published package holds no `.ts` file.

### `tsc`, with `.js` in the imports

- One way for every package of the repository: the method is built so already.
- No bundler: `tsc` alone, file to file, and the `.d.ts` name the same files as the JavaScript.
- `tsc` catches a forgotten extension itself.
- Every relative import of the sources has to name its file, which Biome writes.

## Decision

`tsc`, with `.js` in the imports (the maintainer, 2026-12-18, after the survey and examples of the imports on lines of the kit):

- **Built as the method is:** `tsc -p tsconfig.build.json`, a file of output for each file of the sources, ESM only. No bundler: the projects build the code of the packages, Vite on the front end and esbuild on the backend.
- **A relative import names its file:** `./cn.js`, a folder as `./Button/index.js`, and a dictionary of JSON with `with { type: "json" }`.
- **Biome writes the extensions,** by its rule `useImportExtensions` with `extensionMappings` of `ts → js` and `tsx → js` — not `forceJsExtensions`, which turned `./d.json` into `./d.js`. What it misses, `tsc` catches.
- **Not `.ts` in the imports:** in the `.d.ts` such paths stay `.ts`.
- **`tsc` doesn't copy CSS:** the kit copies its `globals.css` by a command of its own build.
- **The projects that install the packages see no change:** they import by the name of a package and its entries, as before.

## Consequences

- The rule `useImportExtensions` is on in `biome.json` for `packages/**` only. The tools of this repository, in `tools/`, run under Node without a build, and import their files as `.ts`, as `node tools/release-notes/src/cli.ts` does.
- A package that publishes files other than its code and JSON, as the kit does its CSS, copies them by its own build.
- The finding of the trial of 2026-12-12, that bare `tsc` doesn't do ([0002](0002-repository-of-its-own.md)), held for sources without extensions; with the extensions, `tsc` builds what Node runs, and the plan of the move no longer takes a bundler.
- On 2026-12-21 the archives of `@verstat/values` and `@verstat/i18n` were installed in a trial project with the versions of the products' tools: TypeScript 5.9.3 read the `.d.ts` that TypeScript 7 wrote, and Vite, esbuild, tsx and Node ran the code. Of the checks of a package, only arethetypeswrong reported problems, both of the ES modules alone: the resolution `node10` finds nothing, and a `require` from CommonJS gets an ES module. A package of ES modules doesn't serve either, so the gate checks the archives with publint and with arethetypeswrong in its profile `esm-only` (the maintainer, 2026-12-21): [packaging](../packaging.md#before-a-release).
