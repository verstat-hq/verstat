---
type: guide
description: What goes into a published @verstat package and what stays in this repository, what every package must have, and how a package is added. Read before adding a package or changing what a package publishes.
related: [docs/releasing.md, docs/writing-rules.md, docs/git.md, docs/decisions/0024-git.md, docs/decisions/0001-code-and-method.md, docs/decisions/0004-mit-license.md, docs/decisions/0005-npm-registry.md, docs/decisions/0011-checks-and-the-gate-in-the-method.md, docs/decisions/0012-skills-in-packages.md, docs/decisions/0026-commonmark-parser.md, docs/decisions/0041-packages-built-by-tsc.md, docs/decisions/0042-the-kit-in-a-product.md]
---

# Packaging

## What every published package has

- The name `@verstat/<name>`, and its source in `packages/<name>`.
- `"license": "MIT"`, `"publishConfig": { "access": "public" }`, and `repository` with the URL `git+https://github.com/verstat-hq/verstat.git` and `directory` set to its path. npm trusted publishing rejects a package whose repository URL doesn't match the repository.
- A copy of the root `LICENSE`: npm packs the license from the package directory only. The package's tests compare the two.
- The list of what it publishes, in `files`.
- Its documents, in `docs/`, each with a header like any document, and their map, `docs/MAP.md`, which `verstat map` builds from the headers. The root map of a project links to the map of every installed package, and the agent of the project finds a document of the package through it. Without a header and not on the map: `AGENTS.md`, the digest that is always loaded; `README.md`, which npmjs.com shows as GitHub Flavored Markdown, where a front matter is not part of the syntax; `CHANGELOG.md`, which changesets writes; and `templates/`. `verstat.config.json` of this repository lists the last three in `map.exclude`.
- `docs/install.md`: how an agent installs the package in a project. An installation goes from scratch, by the `install.md` of the version being installed, so it needs no history of versions.
- The upgrade note of every version, `docs/upgrades/<version>.md`: for each change, what changes for a project, where to find it, what to do and how to check it; a version that changed nothing in the package says so. The release writes the notes from the changesets: `docs/releasing.md`. The agent of a project follows them when it updates: `packages/method/docs/update.md`.
- A package of code, such as `@verstat/values` or `@verstat/i18n`, describes its module in a document of `type: module`: what the package does and how it is used. The React design system, `@verstat/ui`, also describes each of its components, in a document of `type: component`, `docs/components/<name>.md`.
- The digest of its rules, `AGENTS.md`, only if the package has rules: a project imports the digest of every installed package into every session, and `verstat check` requires that import for every digest a package has. A digest holds only what the agent of a project does or doesn't do in the code and the documents of its product: the rules of working with the package. A product never edits the package, so nothing about the package itself goes there — how it is built and developed, its decisions and their reasons, its build, its release and its own checks, its history, links to the internal documents of the framework. The reasons live in the decisions of the framework, connecting the package in its `install.md`, and the details in its documents: `docs/writing-rules.md`.

## What goes into a package, and what stays here

A project gets what it follows or uses. Into a package go:

- `AGENTS.md` — the digest of its rules;
- `README.md` — for people on npmjs.com;
- `CHANGELOG.md` and `LICENSE`;
- `docs/` — the rules, the procedures, the reference of the command, the upgrade notes and the map;
- `templates/`;
- the built tools: `bin/`, the entry of a command, and `dist/`, which `build` compiles from `src/` and `prepack` builds again before every pack. `dist/` is not committed;
- the parts of a check that a project turns on, as `docs/decisions/0033-checks-as-parts.md` decided, such as the plugin of Biome in `biome/` of `@verstat/values`;
- the pattern of a migration, which a project copies among its own, in `migrations/` of `@verstat/auth`: a package never touches the database of a project ([0070](decisions/0070-migrations-by-hand.md)).

These stay in the repository and are not published:

- the decisions of the framework and their reasons, those of a single component too: `docs/decisions/0077-small-choices-in-components.md`;
- how a component or a function works inside, what it replaced, how it was measured or checked, what isn't verified and what is planned;
- this document, the release procedure, how to write a rule, and how to develop the command;
- the checklists of manual testing of the kit's components, `docs/kit/manual-tests/`: they check the kit, not a project;
- the sources and tests of the tools, `src/` and `test/`.

A document of a package may give a reason where it changes what its reader does: it stops a wrong use, or explains a behavior they will meet. A reason that only defends how the package is made stays here. What is missing is said as a limit, "it has no selection of rows", not as a plan. Neither does a shipped document name a stand, a test or a path of this repository.

A package's runtime dependencies are installed into every project with it: add one only when the package can't do without it, and name what it is for in the report. `@verstat/method` depends on `yaml` alone, to read the headers of documents as the YAML they are.

## Packages of code

A package of code, such as `@verstat/values` or `@verstat/i18n`, is built by `tsc`, as decided in `docs/decisions/0041-packages-built-by-tsc.md`:

- `build` is `tsc -p tsconfig.build.json`, and `prepack` the same: ES modules only, file to file, from `src/` into `dist/`, with the `.d.ts` of each file. The tests lie next to the code, and `tsconfig.build.json` leaves them out of `dist/`.
- A relative import names the file with `.js`, a folder `./x/index.js`, and a JSON file comes with `with { type: "json" }`. Biome's `useImportExtensions` holds this in `packages/**` and adds the extensions: `pnpm exec biome lint --write --unsafe --only=correctness/useImportExtensions <files>`. `tsc` fails on an import without one.
- `package.json`:
  - `"type": "module"`;
  - one entry, or a few named ones, in `exports`, each with its `types`;
  - `files`: `dist`, `docs`, `README.md`, `LICENSE`, `CHANGELOG.md`, and the directory of what the package gives beside its code: a check, `biome` of `@verstat/values`, or the pattern of a migration and the styles, `migrations` and `styles` of `@verstat/auth` and `styles` of `@verstat/forms`, `@verstat/dataset` and `@verstat/collection`;
  - `"sideEffects": false` when importing a module changes nothing outside it.
- A type that an entry gives is declared under the name it has there, not as a second name of a type of an inner file: `export type { DateTimeRangeValue }`, not `export type DateTimeRangeValue = RangeValue`. TypeScript writes a type inferred in an application by its first name, and with `declaration: true` the application doesn't compile: the name is in a file that `exports` doesn't give (TS2742, TS2883 in TypeScript 7). The site compiles with that option, and holds the types of the range picker, the ones that broke an application: `site/src/testing/inferred-types.ts`.
- A public function whose type comes from a library's conditions has its type written, or named by the library, and not left to be inferred. TypeScript unrolls an inferred type into the `.d.ts`, and there it writes the true branch of a condition `[In] extends [X] ? In : …` as `X & In`: where `X` is `any`, the whole type is `any`. So `validate` of `@verstat/server` gave the client of a project any body, while the tests on the sources saw the right type. Hold such types by a test that takes the package by its own name, from `dist/`, as `packages/server/test/declarations.test.ts` and those of `packages/auth`, `packages/forms`, `packages/dataset` and `packages/collection` do; its `check` and `test` then run after its own `build`, by `turbo.json`.
- A schema of zod, or any other value built by a call at the top of a module, lives in a module of its own, apart from the functions that a front end imports. `sideEffects` lets a bundler drop a module nothing is taken from, but it keeps the calls at the top of a module it takes anything from. While the schemas of `@verstat/values` sat next to its functions of dates, a front end that only formatted a date bundled all of zod: a minified bundle of Vite 8 with `formatDurationHuman` alone weighed 96 KB, and 5.6 KB once they were apart (2026-12-21). `packages/values/test/schemas-apart.test.ts` holds the rule for that package.
- A library that must be one copy in a project — one zod, one instance of i18next, one React — is a peer dependency, and a development dependency for the package's own tests. A copy of its own would split the project's schemas, contexts and registries in two.
- A package that depends on another `@verstat` package declares that package's peer dependencies as its own too, as the kit does with i18next and react-i18next of `@verstat/i18n` and zod of `@verstat/values`. The project then sees in the package it installs everything it has to install with it.

### Two sides in one package

`@verstat/auth` holds a server and a front end together. Why: `docs/decisions/0079-sign-in.md`.

- An entry for each side, and for what a side can do without: `./server`, `./schema`, `./client`, `./screens`. The root has what both share.
- What a side takes, the packages of Verstat too, is an optional peer dependency: a project gets no library of the side it doesn't have. The packages both sides stand on, `@verstat/contract` and `@verstat/values`, are dependencies.
- The compiler sees no import from the wrong side, as everything is installed here. A test goes through the sources from each entry, and holds what it reaches: `packages/auth/src/entries.test.ts`.
- Its CSS, `./screens.css`, only names the built screens to Tailwind, by `@source`. It lies in `styles/` and not in `src/`, as nothing builds it. `./styles.css` of `@verstat/forms`, `@verstat/dataset` and `@verstat/collection` is made the same way.

### The kit

`@verstat/ui` is a package of code with styles, built and published as above, with what its styles and its React need. Why: `docs/decisions/0042-the-kit-in-a-product.md`.

- Three entries: `.`, the components and everything else; `./icons`, the icons of lucide, which the root doesn't re-export; and `./globals.css`, its styles, with `types` first, `style` and `default`, and an empty `globals.css.d.ts` beside it, as react-day-picker has. With that, publint and arethetypeswrong pass on it, and TypeScript 7 takes `import "@verstat/ui/globals.css"` without the types of a bundler; publint refuses `style` before `types`.
- `"sideEffects": ["**/*.css"]`: for the code it is `false`, and it keeps the CSS in the bundlers that drop a package's CSS by that flag.
- `tsc` doesn't copy CSS, so `build` and `prepack` run `scripts/copy-css.ts` after it, which copies every file of CSS of `src/` and its declaration into `dist/`, with the same layout.
- `globals.css` doesn't import Tailwind: the product's CSS imports it, then the kit's. It names the classes of the kit by `@source "."`, everything next to it, which in the package is the built code, and imports the CSS of its libraries itself: the font, the styles of the chart, and the animations of tw-animate-css, which its classes name. No module of the kit imports CSS, so that its root imports in Node and in the Vitest of a product without configuration.
- Its peer dependencies: React and React DOM, Tailwind CSS, and those it passes on, i18next, react-i18next and zod.
- Its `tsconfig.json` turns `exactOptionalPropertyTypes` off, as Radix does; `noUncheckedIndexedAccess` stays on, as in the base. Where an index is in range by construction, such as a row that a virtualizer counted, the kit writes `!`, and `biome.json` turns `style/noNonNullAssertion` off for it. Biome reads the directives of Tailwind in its CSS: `css.parser.tailwindDirectives`.
- Its documents: `docs/ui.md`, the module, with how a product connects the kit; `docs/choosing.md`, which component to take and how a screen is put together; `docs/components/`, a document of each component; `docs/pickers.md`, `docs/icons.md` and `docs/environment.md`, the parts that several components share.

## Files the agent reads through node_modules

- Refer to a file of a package by its path from the project root, `node_modules/@verstat/<name>/...`, never by a relative link. In a file seen through a symlinked directory, a relative link resolves to the wrong place, and the agent's content search skips `node_modules` because git ignores it; the agent reliably reaches a file of a package only through a path that names it.

## The packages in this repository's own checks

This repository installs its packages from the workspace: `node_modules/@verstat/method` is a link to `packages/method`. By that, the method installed from its own source, `verstat check` and `verstat map` know the repository of Verstat from a project. Here they take a package under `@verstat/` for an installed one, and keep its documents apart from the repository's:

- `verstat map` builds the package's map, `packages/<name>/docs/MAP.md`, from the headers of its documents, and lists them by the paths a project sees, `node_modules/@verstat/<name>/...`. The root map links to it as to the map of any installed package. Don't edit the map of a package by hand.
- Its documents are checked like the repository's — the header, the links, the anchors — but in their headers and in its rules only the paths into Verstat packages are checked: the other paths name places in the project that installs the package, such as `docs/rules/`, and don't exist here.
- `workspace:*` is the one version of a `@verstat` package that is not exact, and `verstat check` takes it; a project pins an exact version.
- The notice of a newer version is not given here: this repository is the source of the versions.
- `verstat check` fails when such a package has no documents, no `docs/install.md`, or no upgrade note of its current version, and when the source of a `@verstat` package is in the repository but the root doesn't install it from there: its documents would be checked as the repository's own, and the package would get no map. That the map of the package exists and follows the headers is checked like any map.
- A project gets the packages from the registry, and `verstat check` doesn't check what they ship: a package without a map is a defect of Verstat, which the checks here hold, and the gate of a project doesn't fail on it; the root map of the project just doesn't list the package.
- In a project, where the method comes from the registry, a package under `@verstat/` whose source is in the repository is the project's own: the repository a package is moved out of has it under that name until it is moved here. Nothing of this section is asked of it. The price: once the package is moved, `verstat check` doesn't notice its old source left in the project.

## Adding a package

1. Make its source, `packages/<name>`, with what every published package has: a `package.json` with the name, the license, `publishConfig`, `repository` and `files`; a copy of the root `LICENSE`; `README.md` for npmjs.com. A package of code also has what [packages of code](#packages-of-code) say. Its version is the one all `@verstat` packages share now: the `fixed` group of `.changeset/config.json` takes every `@verstat/*` package in. Until its first publication it is private, `"private": true`, so that no release publishes it before the user decides: [the first publication of a package](releasing.md#the-first-publication-of-a-package).
2. Write its documents: `docs/install.md`; the upgrade note of the version it starts at, which says that the package is not published at that version, and that its first release is the next one, installed by its `install.md`; for a package of code, the description of its module, with a short section of its boundary — what it gives, and what it never does. Give it a digest, `AGENTS.md`, only if it has rules; then its `install.md` tells the agent of a project to add the import line of the digest. Place it in the map of the packages, `docs/package-boundaries.md`, by the four questions there: its row in the table of levels, and its card. The test of the boundaries fails on a package without a place.
3. Install it at the root from the workspace: add `"@verstat/<name>": "workspace:*"` to `devDependencies` of the root `package.json`, and run `pnpm install`. Until then `verstat check` fails: its source is here, and the root doesn't install it.
4. Run `verstat map`: it builds the map of the package, and the root map links to it.
5. Give it tests of what it publishes, as `packages/method/test/package.test.ts` does for the method: the manifest, the license, the files that its documents name.
6. When the user decides to publish it, remove `"private": true`, and write a changeset that names it, with the upgrade note of its first release: what the package gives a project, and that it is installed by its `install.md`. Not before, while the package is private:
   - a changeset that names it together with a public package is refused by changesets as a "mixed changeset";
   - a changeset that names only private packages stays in `.changeset/`: `changeset version` keeps it. While it is there, the release workflow always opens the release pull request and never publishes, so no release of the other packages would reach npm.
7. Its first release goes from the user's machine, from the branch of the release pull request before it is merged; the tag and the GitHub release of the version come from the workflow after the merge, and the trusted publisher is attached later: `docs/releasing.md`.

## Before a release

Check what a package will publish: run `pnpm pack` in its directory, and list the archive. `prepack` builds `dist/` first.

`pnpm verify` and the gate check the archives too, by `tools/pack-check`, from `gate.commands` of `verstat.config.json`:

- it packs every package of `packages/` with `pnpm pack`, the private ones too;
- it fails on a file of `dist/` that no source gives: `tsc` never deletes what it built before, so a module deleted from `src/` stays in the `dist/` of the machine, and would be published from it. Delete the `dist/` it names, and build again;
- publint checks each archive in its strict mode, where a warning fails as an error does;
- arethetypeswrong checks the archive of a package with types in its profile `esm-only`. That profile leaves out the resolution `node10` and a `require` from CommonJS, which a package of ES modules doesn't serve: `docs/decisions/0041-packages-built-by-tsc.md`.

The versions of both tools are pinned in `tools/pack-check/package.json`.
