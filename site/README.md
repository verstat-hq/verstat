---
type: module
description: The framework's site, verstat-site — the stands of the kit and the pages of the packages of a release, built for each release at an address of its own — how to run it, how its pages and its navigation are laid out, how a page is added, how a build of a version is made and why it doesn't know its address, how the site is published on GitHub Pages and what lies at its root, and what its tests hold. Read before adding or changing a page of the site, building it, or changing how it is published.
related: [docs/decisions/0056-framework-site.md, docs/decisions/0057-logo.md, docs/decisions/0058-own-logo-of-a-product.md, docs/kit/stands.md, demo/README.md, docs/releasing.md, docs/git.md]
---

# The framework's site

An application of its own, on the shell of the kit, with no backend: the stands of the components of the kit and short pages on how the packages of a release are used, in English and Ukrainian. Each release has a site of its own, built from its tag, and the build of `main` is `next`: [0056](../docs/decisions/0056-framework-site.md). It takes the packages of the workspace through their entries, as a project installs them.

## Running

- `pnpm --filter verstat-site dev` — the site in development, at the root of the server.
- `pnpm --filter verstat-site test` — its tests; they run in the gate with the rest.
- `pnpm --filter verstat-site build` — a build of `next` in `site/dist/`. `VITE_SITE_CHANNEL=release` builds a release, and `VITE_SITE_COMMIT` names the commit a build comes from.

## The structure

- `src/app/structure.ts` — the workspaces, their modules and, in the kit, their tabs, by identifier: the one source of the addresses, `/<workspace>/<module>`, and in the kit `/kit/<module>/<tab>`. A workspace has three to five modules; only the modules of the kit have tabs, and a group of components starts with its overview. `src/app/nav.test.ts` holds it. A workspace names the package it describes: the build of a release leaves out the workspace of a package that waits for its first publication, private in its `package.json`, and `next` shows it with a note.
- `src/app/nav.ts` — the navigation built from the structure, with its labels in the dictionary `nav`.
- `src/pages/<workspace>/<module>/` — the pages: `index.ts` of a module exports its `page`, or, in the kit, its `tabs`; `src/pages/registry.ts` gathers them.
- `src/article/` — the blocks of a page of text; `src/showcase/` — the frame of a stand: its header, which links to the document of the component and to its checklist, its showcase of props and its panels of examples.
- `src/i18n/` — the setup of the languages and the dictionaries, a namespace for each module, with the keys of a page under its name.
- `src/app/VerstatLogo.ts` — the logo of Verstat, full and compact, for each theme, from the files of `docs/logo/`; `src/app/configure.ts` gives it to the kit as the logo of the brand. `src/app/VerstatMark.tsx` is the mark in one color, for the composed logo on the stand of `Logo`; `public/favicon.svg` is the same mark in color, on a dark tile, and the two change together: [0057](../docs/decisions/0057-logo.md).
- `src/app/versions/` — the switcher of versions and the line at the top of a build that isn't the latest release; `list.ts` is the form of `versions.json`, which the publishing uses too.
- `../demo/` — the demo of the kit, an application of its own ([the demo](../demo/README.md)). The site depends on it, so a build of the site builds it first and takes it in, at `demo/`; `demoUrl` of `src/app/links.ts` is the way there, from the first page and from the overviews of the kit. In development the link leads to the server of the demo, `pnpm --filter verstat-demo dev`.
- `scripts/` — what runs after the build of a version, and the publishing; `root/` — the page the publishing copies to the root of the site.

## Adding a page

1. Give it its place in `src/app/structure.ts`: a module of a workspace, or a tab of a group of the kit. A new module comes only while its workspace has fewer than five.
2. Give it its label in `src/i18n/locales/<language>/nav.json`, in every language.
3. Write the page in the directory of its module, and point its `index.ts` to it.
4. Write its texts in the namespace of its module, in every language: the keys in camelCase, a name from code in backticks, which the page shows in a monospace font. The rules and the reasons stay in the documents of the framework; a page says how a part is used, next to a live example.
5. A page that is a whole screen and not an article, as the live collection is, has `data-live` at its root: the tests ask no sections of it.
6. Run the tests of the site: every page opens in both languages with no raw key of a dictionary and no error.

## A build of a version

- Its version is that of the packages, from `packages/method/package.json`.
- A build doesn't know its address: `vite build` writes its paths relative to each other, and the application finds its directory when it starts, from the address of its code. `scripts/build-version.ts` then gives every address its own copy of `index.html`, with its paths relative to its depth, so a link deep into a build opens on any static host, takes in the build of the demo, and writes `routes.json`, the list of the addresses of the build, that of the demo among them, and `build.json`, its name: the version, or `next`. A build can so move to another address without being built again.
- What's new reads the changelogs of the packages of the repository; a stand links to the files of the repository at the tag of its release, or at `main` in `next`.

## The publishing

`.github/workflows/site.yml` publishes the site on GitHub Pages. What it does beyond GitHub itself is in `scripts/publishing.ts`, run by `scripts/publish.ts` with Node alone, and tested against a repository in a temporary directory.

- **When.** After the release workflow, which runs on every push to `main`, if it succeeded: the gate has passed by then, and the tag of a release is there. By hand — Actions → Site → Run workflow, or `gh workflow run site.yml` — after a run that failed, and for a release whose tag was pushed by hand. Every run builds `main`, and every release that has a tag and no site yet, so a run makes up for one that failed.
- **Which releases.** Every one with the tag `v<version>`, from 0.1.3 on; the build is made from that tag. The site of 0.1.2, the first, was built from `@verstat/ui@0.1.2`, before releases had one tag for all packages, and the releases before it, without the kit, have none.
- **Where the builds lie.** The build of a release goes into the branch `site-builds`, at `/<version>/`, once: the same build of it passes, and another one is refused, as is a build whose `build.json` names another version. The build of `main` isn't in the branch: it is made at every run, and joins the rest at `/next/` on the way to Pages.
- **The root of the site**, outside every build, is written anew at every run:
  - `versions.json` — `{ "latest": "0.1.2", "releases": ["0.1.2"], "next": true }`, the releases the newest first — which every build reads when it starts. Its form is kept for good: old builds read it. While no release has a site, `latest` is `null`, and `next` stands alone in the switcher;
  - `index.html` leads to the latest release, or to `next` while there is none;
  - `404.html`, from `root/404.html`, is what Pages gives for every address without a file. An address without a version leads to the same page of the latest release; anything else gets a line on what is missing and a link. It finds the root of the site by `versions.json`, so it knows no address either. It is in English, the default of the site.
- **When a run fails.** A release that can't be built leaves the run red and doesn't hold back `next`. Run the workflow again once the cause is gone.
- To see it whole without GitHub, run the commands of the workflow against a bare clone in a temporary directory, given as a `file://` address, and serve `<out>` under a subdirectory, as Pages does.

## The tests

- `src/app/nav.test.ts` — the rules of the structure, and a page for every address.
- `src/i18n/keys.test.ts` — the same keys in every language, in camelCase.
- `src/app/links.test.ts` — a tab for every component of the kit, and a document for every tab.
- `src/pages/text-pages.test.tsx`, `src/pages/kit/kit-pages.test.tsx` — every page opens in both languages, in the frame of the application.
- `scripts/publishing.test.ts` — what gets into the branch of builds and what goes out to Pages: the first run without the branch, the same release again, another build of it, and the next release beside the first.
- `scripts/not-found.test.ts` — where `404.html` leads, and what it says.

The type check is a test too: the site compiles with `declaration: true`, as an application may, and `src/testing/inferred-types.ts` exports types inferred from the kit with no annotation. A type of the kit that has no name at a public entry fails it.
