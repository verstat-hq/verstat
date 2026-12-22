---
type: module
description: The framework's site, verstat-site — the stands of the kit and the pages of the packages of a release, built for each release at an address of its own — how to run it, how its pages and its navigation are laid out, how a page is added, how a build of a version is made and why it doesn't know its address, and what its tests hold. Read before adding or changing a page of the site, or building it.
related: [docs/decisions/0056-framework-site.md, docs/kit/stands.md]
---

# The framework's site

An application of its own, on the shell of the kit, with no backend: the stands of the components of the kit and short pages on how the packages of a release are used, in English and Ukrainian. Each release has a site of its own, built from its tag, and the build of `main` is `next`: [0056](../docs/decisions/0056-framework-site.md). It takes the packages of the workspace through their entries, as a project installs them.

## Running

- `pnpm --filter verstat-site dev` — the site in development, at the root of the server.
- `pnpm --filter verstat-site test` — its tests; they run in the gate with the rest.
- `pnpm --filter verstat-site build` — a build of `next` in `site/dist/`. `VITE_SITE_CHANNEL=release` builds a release, and `VITE_SITE_COMMIT` names the commit a build comes from.

## The structure

- `src/app/structure.ts` — the workspaces, their modules and, in the kit, their tabs, by identifier: the one source of the addresses, `/<workspace>/<module>`, and in the kit `/kit/<module>/<tab>`. A workspace has three to five modules; only the modules of the kit have tabs, and a group of components starts with its overview. `src/app/nav.test.ts` holds it.
- `src/app/nav.ts` — the navigation built from the structure, with its labels in the dictionary `nav`.
- `src/pages/<workspace>/<module>/` — the pages: `index.ts` of a module exports its `page`, or, in the kit, its `tabs`; `src/pages/registry.ts` gathers them.
- `src/article/` — the blocks of a page of text; `src/showcase/` — the frame of a stand: its header, which links to the document of the component and to its checklist, its showcase of props and its panels of examples.
- `src/i18n/` — the setup of the languages and the dictionaries, a namespace for each module, with the keys of a page under its name.
- `src/app/versions/` — the switcher of versions and the line at the top of a build that isn't the latest release.

## Adding a page

1. Give it its place in `src/app/structure.ts`: a module of a workspace, or a tab of a group of the kit. A new module comes only while its workspace has fewer than five.
2. Give it its label in `src/i18n/locales/<language>/nav.json`, in every language.
3. Write the page in the directory of its module, and point its `index.ts` to it.
4. Write its texts in the namespace of its module, in every language: the keys in camelCase, a name from code in backticks, which the page shows in a monospace font. The rules and the reasons stay in the documents of the framework; a page says how a part is used, next to a live example.
5. Run the tests of the site: every page opens in both languages with no raw key of a dictionary and no error.

## A build of a version

- Its version is that of the packages, from `packages/method/package.json`.
- A build doesn't know its address: `vite build` writes its paths relative to each other, and the application finds its directory when it starts, from the address of its code. `scripts/build-version.ts` then gives every address its own copy of `index.html`, with its paths relative to its depth, so a link deep into a build opens on any static host, and writes `routes.json`, the list of the addresses of the build. A build can so move to another address without being built again.
- The root of the site, outside every build, holds `versions.json` — `{ "latest": "0.1.2", "releases": ["0.1.2"], "next": true }`, the releases the newest first — which every build reads when it starts. Its form is kept for good: old builds read it.
- What's new reads the changelogs of the packages of the repository; a stand links to the files of the repository at the tag of its release, or at `main` in `next`.

## The tests

- `src/app/nav.test.ts` — the rules of the structure, and a page for every address.
- `src/i18n/keys.test.ts` — the same keys in every language, in camelCase.
- `src/app/links.test.ts` — a tab for every component of the kit, and a document for every tab.
- `src/pages/text-pages.test.tsx`, `src/pages/kit/kit-pages.test.tsx` — every page opens in both languages, in the frame of the application.
