---
type: task
description: The site of the nearest release of the framework — the whole kit, values, i18n and the method — made in this repository before its tag, by the plan the maintainer accepted on 2026-12-22 — where it lives, what comes from the old site and what is written anew, how a version is built, its languages, the steps until the first publication — with the inventory of the stands of the kit before the move and the check after it. Read before working on the site, or checking that no stand was lost.
branch: main
snapshot: main@06e2e42 2026-12-22
related: [docs/decisions/0056-framework-site.md, docs/kit/stands.md, docs/git.md]
---

# The site of the nearest release

## The statement

Each release of the framework has a site of its own, built from its tag at `/<version>/`, which never changes after the release; the root opens the latest release, `next` is the build of `main`, and a switcher of versions stands at the top ([0056](../../docs/decisions/0056-framework-site.md)). The first site is that of the nearest release: the whole kit, values, i18n and the method, with nothing of the releases to come. It is built from the tag, so it is made here before the first publication of the kit. The old site, in the repository the framework came from, is its material: its stands of the kit and its texts are moved under the new structure, and nothing of a stand may be lost — the maintainer's words on the move of the kit, 2026-12-18, hold here too.

## The answers of the maintainer, 2026-12-22

The maintainer accepted the plan, and its open points as the agent recommended:

1. The builds live in `site-builds`, a branch of this repository with built files only, and a workflow of the repository publishes them on GitHub Pages, with no secrets, at the address GitHub gives the repository; a domain of its own comes later, in the settings of Pages. The price was named and accepted: an exception in the rules of git, a branch every clone fetches, about a megabyte a release by an estimate, and builds that move to a repository of their own if it grows heavy, since they don't know their address.
2. The build of `main` lives at `/next/`.
3. The switcher of versions stands, on a phone, in the header: the kit gets an optional place in `MobileTopHeader`, passed through `AppShell`, before its release.
4. The rules on the site are a line each in the dictionaries of the site, in both languages, with a link to the full text at the tag; a test holds that every section of a digest has its line, not the wording.
5. What's new shows the entries of the changelogs in English in both languages, with its headings translated.
6. The site of an older release reads `versions.json` and says at the top that a newer release is out, with a link to the same page in it, or to its first page where it has no such page.

## The plan

### Where it lives

`site/`, a private package of the workspace named `verstat-site`: not `@verstat/…`, since `verstat check` asks a package of that scope with its source here for the documents of a published package. The guard of the boundaries reads `packages/` only. The site takes the packages through their entries, built by `^build`, as a project installs them, so it is a check of those entries too.

### What comes from the old site, and what is written anew

- From the old site: its frame — the shell, the page of a tab, the brand, the mark — with the navigation written anew; the blocks of its pages of text; the frame of a stand; the stands of the kit, regrouped; the pages of dates, of money and of languages, and the three pages of the overview, rewritten by what the release has; the dictionaries of these parts, in English and Ukrainian; the helper of its smoke tests.
- What stays there: the workspaces of the collection, of entities and of the server, the foundations of access and of the model, the setup of the packages of screens and of the UI by model, and their dictionaries and tests.
- The moved code changes: its comments go into English, without names of products; the package of a kernel gives way to `@verstat/values`; the API of the kit here — a time zone and a currency the providers require, the countries of a phone declared at the start, a brand with no mark by default, the icons only from `/icons`.
- Written anew: what's new; the pages of the method — how it works, its rules, its command, installing and updating; of values, the other values; of i18n, dictionaries, text in components and the rules of text; in the kit, the overviews of the four groups, the theme and the palette, and the environment; the switcher of versions and the lines at the top.

### How a version is built

- Its version comes from `packages/method/package.json`, the method being in every release; `VITE_SITE_CHANNEL=release` builds a release, anything else `next`.
- `vite build` with a relative base; the application finds its directory when it starts, from the address of its code. `scripts/build-version.ts` gives every address its own copy of `index.html`, with its paths relative to its depth, and writes `routes.json`.
- What's new reads the changelogs of the packages; a stand links to the document of its component and to its checklist at the tag of the release, or at `main` in `next`.
- The publishing, not here yet: it adds `/<version>/` to `site-builds` and refuses to change one that is there; it writes `versions.json`, `{ "latest", "releases", "next" }`, whose form is kept for good, the root `index.html`, which leads to the latest release, and `404.html`, which leads an address without a version to the same address of the latest; a workflow publishes the branch on Pages with the build of `main` at `/next/`, built at every push to `main`.

### The languages

English, the default and the fallback, and Ukrainian, declared in `setupI18n` as a product declares them. A test of the site compares the keys of both languages, namespace by namespace, without the suffixes of plural forms; the site connects to the check of translations of `@verstat/i18n` as soon as it comes out.

### The steps until the first publication

1. Record the decisions, and this directory.
2. The frame of `site/`: the workspace, the dependencies, the shell with the new navigation and its test, the version, the switcher, both languages, the site in the gate.
3. The kit: the stands moved and regrouped, the API of the kit here, values instead of the kernel, comments in English, the overviews of the groups, the theme and the palette, the environment, the links.
4. The pages of text of Verstat, the method, values and i18n, in English and Ukrainian.
5. The build of a version, and its check: a built directory served as static files, with deep links and the switcher on a list of versions made for the test.
6. The publishing: the workflow, the branch of builds, Pages — the settings of GitHub on the maintainer's word.
7. The documents: the stands and the checklists at the new addresses, `site/README.md`, the line of the root `AGENTS.md`.
8. The checklists of the kit on the new stands, by the maintainer, on devices.
9. The release: the release pull request, the first publication of the kit by hand with its tags, then the build of the site of that release from its tag, by hand.

## The stands of the kit before the move

Read on 2026-12-22 from the old site's `src/stands/kit/`, by a script that counts in every file.

- 128 files: 62 serve a tab, 66 help them. In them: 61 headers of a stand, 58 showcases, 63 panels of examples, 369 settings of props, and 1,257 keys of a dictionary used, counted file by file.
- The dictionaries of the five old modules, in English: `kitBase` 194 keys, `kitInput` 237, `kitChoice` 318, `kitDisplay` 207, `kitOverlay` 300. Ukrainian has two keys more in `kitBase` and in `kitOverlay`: plural forms English doesn't have. A top-level key of a dictionary is one stand; `kitBase.shell` is shared by the stands of the shell.

Where the 62 old tabs go — old module and tab on the left:

- `kit/foundations`: `colors` ← `base/colors`; `shape-and-type` ← `base/typography`; `icons` ← `base/icons`; `theme-and-palette` and `environment` are new.
- `kit/input`: `overview` ← `base/controls`; `button`, `icon-button`, `floating-toolbar`, `input`, `number-input`, `phone-input`, `textarea`, `slider`, `range-slider`, `switch`, `form-section`, `form-field` ← the same tabs of `input`; `select`, `segmented-control`, `color-picker` ← the same of `choice`; `radio` ← `choice/radio` and `choice/radio-group`; `checkbox` ← `choice/checkbox` and `choice/checkbox-group`.
- `kit/dates`: `overview` is new; `date-picker`, `date-time-picker`, `date-time-range-picker`, `time-picker`, `duration-picker`, `calendar-grid`, `picker-wrapper` ← the same of `choice`.
- `kit/display`: `overview` is new; `card`, `alert`, `badge`, `chip`, `count`, `tooltip`, `table`, `virtual-list`, `time-series-chart`, `preview-section`, `logo` ← the same of `display`; `tabs`, `tab-view` ← the same of `base`.
- `kit/overlays`: `overview` is new; `popover`, `bottom-sheet`, `modal`, `confirm`, `dialog-shell`, `form-shell`, `side-drawer`, `preview-shell`, `preview-action-bar`, `update-prompt-modal`, `error-boundary` ← the same of `overlay`; `app-shell`, `desktop-sidebar`, `mobile-top-header`, `mobile-sub-tab-bar`, `mobile-bottom-nav`, `system-menu-sheet` ← the same of `base`; `theme-toggle`, `language-toggle` ← the same of `choice`.

All 56 components of the kit had a stand on the old site; the new one has a tab for each.

## The check after the move

Done on 2026-12-22 by the same script, which counts in every old stand with the helpers it reaches and in every new tab with its own.

- The 62 old tabs became 60 tabs of the kit: the stands of `Radio` and `Checkbox` share their tab with their groups. With the new — the theme and the palette, the environment, and the overviews of dates, display and overlays — the kit has 65 tabs, and each of the 56 components has its own.
- Every stand of a component kept its header, its showcase and every setting of its props. The panels are the same; the script counted one panel less where a stand uses `StandNotes`, which moved out of the group to `site/src/showcase/`. The overview of the controls became the overview of input, with its 17 components, and the page of the type became shape and type, by the kit's CSS: the type scale of Material Design 3 left the kit with the constants of the tokens.
- Every key of the moved stands is in the new dictionaries in both languages, but 147 in each, all on purpose: 34 of the old overview of the controls, 15 of the levels of the type scale, and 98 of demo data — the services, the breeds and the people of the old product's domain, and real authors and books — retold as a workshop, as devices and as invented people, under new keys.
- Added for the checklists of manual testing: the cases of the dates (a field of a date of birth, a form that saves at once, a record read back, a step of one minute), the setting of the place in the header of a phone, and the reset of the cache of `ErrorBoundary`.
- Every page opens in both languages with no raw key, no key missing from the dictionaries, no `console.error`, and links only to pages the site has; a build of a version, served as static files, opens deep links, reads `versions.json`, and its switcher and its line at the top lead to the same page of another build.

## <a id="before-deletion"></a>Before deletion

- [ ] How the site is built, how a version is made and how a page is added: `site/README.md`.
- [ ] Why the builds don't know their address, and what `versions.json` and `routes.json` hold: `site/README.md` and [0056](../../docs/decisions/0056-framework-site.md).
- [ ] The new addresses of the stands: `docs/kit/stands.md` and the checklists of `docs/kit/manual-tests/`.
