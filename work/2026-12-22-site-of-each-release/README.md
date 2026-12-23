---
type: task
description: The site of the nearest release of the framework — the whole kit, values, i18n and the method — made in this repository before its tag, by the plan the maintainer accepted on 2026-12-22 — where the work stood when it stopped on 2026-12-23, what waits for the maintainer and what comes next; where the site lives, what comes from the old site and what is written anew, how a version is built, its languages, the steps until the first publication; the inventory of the stands of the kit before the move and the check after it. Read its first section first when you continue the task, and the rest before working on the site or checking that no stand was lost.
branch: main
snapshot: main@06e2e42 2026-12-22
related: [docs/decisions/0056-framework-site.md, docs/kit/stands.md, docs/git.md]
---

# The site of the nearest release

## Where the work stands, 2026-12-23

The maintainer stopped the work on 2026-12-23, to go on in new sessions. This section is for the session that continues it, and is enough to start from: what is done and checked, what is open, what waits for the maintainer's word, and what comes next. The rest of this README is the plan of 2026-12-22 and the check of the move.

### The commits

Eight commits of the work are on `main`, on top of `06e2e42`, pushed on 2026-12-23. After them come commits of documents only: this section, and the correction of what `docs/releasing.md` said of the trusted publisher of the method.

1. `eee557d` — the site is published on GitHub Pages from the branch `site-builds`, with the build of `main` at `/next/`: `docs/git.md`, 0024 and 0056.
2. `eb4df4d` — a place in the header of a phone for a control of the application, for the switcher of versions; `9328d2d` turned it into the slot `mobileHeaderTrailing`.
3. `32c4c12` — the frame of `site/`: the private package `verstat-site`, the shell, the version and its switcher, both languages, `site/scripts/build-version.ts`, the site in the gate; and this directory.
4. `ecc8466` — the findings of the move, fixed before the first release: the constants of the tokens out of the kit, `DurationPreset` exported, eleven fixes in place, and a `cn` that knows the roles of the kit; 0035, 0042, 0045, 0048, 0050, 0051 and 0055.
5. `937f40d` — the stands of the kit, moved from the old site under the new structure, and the pages of text of the release, in English and Ukrainian: "The check after the move", below.
6. `9328d2d` — the navigation of the shell made anew. The frame is the kit's, and what stands in it is the application's, in four slots: `sidebarTop` and `sidebarBottom`, given `{ collapsed }`; `systemMenuContent`, given `{ close }`; and `mobileHeaderTrailing`. The shell draws no theme, language, search, version, tenant or user. The eight components that take another form on a phone choose it by `useLayoutMode()`, and throw without an `EnvironmentProvider` above them; `useIsMobile` is gone. Five modules in a workspace is a rule of the digest of the kit, with an error in the console in development. The site puts its switcher of versions into `sidebarTop` and `mobileHeaderTrailing`, and the theme and the language into `sidebarBottom` and the menu. 0035, 0046, 0047, 0048, 0050, 0052 and 0056.
7. `c767bc4` — the example phone number of `PhoneInput` is the one of `libphonenumber-js`.
8. `2332617` — the styles of the kit take the layout mode. `EnvironmentProvider` puts `data-layout-mode` on `<html>` before the first paint; only the outermost provider writes it, and of two side by side the first one holds it. Without a provider, and before the application starts, the styles keep the values of a phone. 0045, 0047, `packages/ui/docs/environment.md` and `packages/ui/docs/install.md`.

The work went on the same day, in a new session, and its commits are on top of these, pushed with them:

- `7ccfe2b` to `8d9a837`, seven commits: the findings of the check before the release, fixed, each named in [0035](../../docs/decisions/0035-kit-before-its-first-release.md).
- After them, step 6: the workflow that publishes the site, `.github/workflows/site.yml`, with `site/scripts/publishing.ts` and its tests: [the site](../../site/README.md#the-publishing). It was run on 2026-12-23 against a repository in a temporary directory, by the same commands: with no release and no branch; with a release 0.1.2 of the four packages, made by `version-packages`; the same again; and with 0.1.3 beside it. What came out was opened in the browser under a subdirectory, as on Pages. A release adds about 0.6 MB to the branch. Pages and the ruleset `site-builds` were enabled on the same day: `docs/git.md`. The first run on GitHub followed the push of `e1b82e5` and passed: with no release to build, it made the branch with the three files of the root, and deployed `next`. On the site at the address of Pages, the root, a deep link, an address without a version, a page that isn't there and the switcher of versions were checked in the browser, the stand of `PhoneInput` at the width of a phone too. A release on GitHub is not seen yet: that job was skipped.

Steps 1 to 7 of the plan are done; 8 and 9 are not. The three items of "Before deletion" are done in substance — `site/README.md`, `docs/kit/stands.md` and the checklists hold them, read on 2026-12-23 — and stay open on purpose: when every item is ticked, the check requires the directory to be deleted, so they are ticked in the change that deletes it.

### The checks

- **This session**, before each commit: `pnpm verify`; on `2332617`, the gate without the cache, `TURBO_FORCE=true ./.githooks/pre-push`. In the browser of the app, on the site: the side panel at 1280 px, the header of a phone at 390 px and the system menu; a desktop window at 768 px keeps the layout of a desktop, with a radius of 16 px and a field of 14 px, and an iPad in portrait at 820 × 1180 takes that of a phone, with 12 px and 16 px, each on the page and in a modal, which is in a portal. The frame of a phone on the stand of `AppShell` leaves the root a desktop.
- **The agent of the extraction**, in the repository the framework came from, on a clean copy of `2332617`, on 2026-12-23, by its report: `pnpm verify` without the cache, 20 tasks of 20, with the tests of `ui` 673, the site 228, `values` 212, `method` 150, `i18n` 39, the guard of the boundaries 21 and the notes of a release 14; the archives pass publint and attw; the gate passes, with 19,204 characters of 40,000 read at the start. The public API of `@verstat/ui` went from 266 names to 258, by the maintainer's decisions: the 12 constants of the tokens with their types, and `useIsMobile`, left; `DurationPreset` and the four types of the slots came. `values` and `i18n` are unchanged. The added lines hold no trace of products, of personal mail or of addresses of servers.
- **Not checked:** a real iPhone, iPad or Android device — the iPad was emulated, and the zoom of a field on iOS was not seen; the checklists of the shell on a device; rendering on a server, where no provider writes the root, so the styles keep the values of a phone until the application starts; whether the 34 tests a subagent wrote for the navigation failed before its change, known by its word only. The tests of the styles and of the provider were seen to fail first.

### Open questions to the maintainer

The five of the report of 2026-12-22, with the recommendations of this session:

1. **The deletion of `packages/ui/src/utils/use-is-mobile.ts`**, a file this task didn't create, by the maintainer's decision that `useIsMobile` leaves the kit and its root. Recommended: keep it deleted; the agent of the extraction holds that the decision covers it.
2. **The columns of `FormSection`.** `columns={2}` lays out by `md:`, a width of 768 px, so a tablet in portrait of that width gets two columns under the navigation of a phone. Recommended: give its columns the layout mode, and keep the other 30 variants of width — `sm:` and `xl:`, in six components, listed in 0047 — which lay out by the room there is, not by what a phone is.
3. **An empty menu.** With no `systemMenuContent` and fewer than two workspaces, ☰ and the handle of the bottom navigation open an empty sheet. Recommended: hide them then, as 0052 hides a degenerate level.
4. **`configureLanguageToggle`** stays a setting of the module, or its short labels become a prop. Recommended: keep the setting; a product puts the switch into two places, and declares its labels once.
5. **`close` in the slot of the menu**, which a subagent added beyond the decision. Recommended: keep it; without it, an item that leads away can't close the menu.

One more, of 2026-12-23, with step 6:

6. **The root of the site while no release has a site.** 0056 says that the root opens the latest release, and nothing of the time before the first one. The workflow leads it to `next`, whose every page says at the top that it is not a release. Recommended: keep it so; the first release takes the root over by itself.

The ten findings of the work; those not marked as decided wait for the maintainer:

1. A class `.dark` on an element doesn't recolor the utilities of Tailwind: the roles in `@theme` resolve on `:root`, and a part of a page in another theme needs `@theme inline`.
2. Shadows written by size in the kit: `shadow-xs` five times, `shadow-sm` once.
3. Radii written by size: `rounded-lg` in `FormSection`, `rounded-md` in `CalendarGrid`.
4. The text of the field of `DateTimePicker` is written in the time zone of the provider, not in that of the picker. Decided on 2026-12-23: fixed before the first release, with finding 6 and every other place that took the time of the device under a zone that was set: [0035](../../docs/decisions/0035-kit-before-its-first-release.md).
5. In `PhoneInput`, `8` or `+` typed first resets the country chosen by hand. Decided on 2026-12-23: fixed before the first release. The check of that day found it wider than this line says — `0` did the same, a `+` typed on a keyboard was lost, and the field gave out a valid number of another country: [0035](../../docs/decisions/0035-kit-before-its-first-release.md).
6. "Today" in `CalendarGrid` is the day of the device. Decided on 2026-12-23, with finding 4. The same day the maintainer decided that where no zone is set, the zone is the device's: [0036](../../docs/decisions/0036-dates-and-times.md).
7. The canvas of `TimeSeriesChart` doesn't draw the roles of charts written as `light-dark()` or `color-mix()`.
8. `paper` and `ink` are documented narrower than `ColorPicker` uses them.
9. The real authors and books of the demo data of the old site were replaced with invented ones, as "The check after the move" says; the maintainer hasn't answered on it.
10. On `next`, the commands that install the kit, values and i18n name the version of the method, 0.1.1 — `installCommand` in `site/src/app/site.ts` — at which these packages were never published. It lasts until their first release.

**The number of the nearest release** is decided: the four packages go out together as 0.1.2 (the maintainer, 2026-12-23), so the release pull request #2 waits until it holds all four. It takes them in after the push of the change that makes the three public.

**The release was rehearsed on 2026-12-23,** in temporary directories, with nothing published:

- `version-packages` on the change that makes the three public gives 0.1.2 to all four, and the gate passes on it; the site of 0.1.2 builds, with the commands, the links and the page of what's new of that version.
- A new project was set up by the four `install.md` from the archives of 0.1.2, given by a registry on the machine, with pnpm 10, pnpm 12 and npm 11: the types, the build, a test of a component, `verstat check` and the gate pass, and a screen with `AppShell`, `PhoneInput` and `DateTimePicker` works in a browser, wide and as a phone, in both themes and two languages. It found that the documents led to i18next 27 and react-i18next 18, which the packages don't take; now they name the majors, and a test holds it.
- With the three on the registry and the method at 0.1.1, `changeset publish-plan`, which the release workflow follows, holds `@verstat/method` alone.
- The `dist/` of the kit on the machine still held a module deleted on 2026-12-22, which a publication from there would have carried: the check of the archives fails on such a file now.

The packages work on i18next 27 and react-i18next 18 on that one screen; taking them is a decision of its own, after the release.

### What waits for the maintainer's word

Each is taken only on the maintainer's word written in the session of this repository, naming the action, by the root `AGENTS.md`; an approval relayed from another session doesn't count.

- **Every push** of local commits, `git log origin/main..HEAD`; the hook runs the gate. It publishes the site at `/next/` too.
- **Merging the release pull request #2**, once it holds the four packages and the three new ones are on npm. Its runs of CI wait for an approval, `action_required`, as GitHub asks for a pull request that a workflow opened. The workflow publishes `@verstat/method` through the trusted publisher of the method, which published 0.1.1 on 2026-12-17; whether that one is still attached shows only in the settings of the package on npmjs.com, under the maintainer's sign-in, and is not checked: `docs/releasing.md`.
- **The first publication of `@verstat/values`, `@verstat/i18n` and `@verstat/ui`**, from the maintainer's machine — they sign in to npm and confirm the second factor — by "The first publication of a package" in `docs/releasing.md`; then the trusted publisher of each on npmjs.com, attached when the next release is ready, since a new one expires unless a publication uses it within two days.

### What comes next, until the release

1. The maintainer's answers to the questions above, and the changes they call for, each with its tests, its documents and its stand.
2. Step 8: the checklists of the kit on the new stands, on `next`, by the maintainer, on devices — the shell first, since its navigation is new, and a tablet in portrait, which now takes the radius of a phone and 16 px in its fields.
3. Step 9, the release, by `docs/releasing.md`: the push of the change that makes the three packages public, with the changesets of their first release, which is made; the release pull request, which gives them the version; their first publication by hand, before the commit of the release reaches `main`; their tags and GitHub releases by hand; the check of the publication; the site of that release, by the workflow of the site run by hand once the tag of the kit is pushed; the trusted publishers.
4. After the release, outside this task: a rehearsal in a trial project that installs the packages from the registry, and the connection of the repository the framework came from, by its own task there.

### What to read first

1. This section, then "The plan" below, for steps 6 and 9.
2. Before the push, `docs/git.md`; before the release, "The first publication of a package" and "Checking a publication" in `docs/releasing.md`.
3. The site: `site/README.md` and [0056](../../docs/decisions/0056-framework-site.md). The navigation of the kit: [0046](../../docs/decisions/0046-navigation.md), [0052](../../docs/decisions/0052-shell-and-switchers.md) and "The navigation of an application" in `packages/ui/docs/ui.md`. The layout mode: [0047](../../docs/decisions/0047-environment-and-device.md) and `packages/ui/docs/environment.md`.
4. To check the site in the browser of the app: an iPad is a tablet by `maxTouchPoints` above 1 under the user agent of a Mac, so it is emulated by overriding `Navigator.prototype.maxTouchPoints` and sending `resize`. After a rebuild of the kit's `dist`, the hot reload of Vite makes the module of the context anew, and the console shows "useEnvironment must be called inside an <EnvironmentProvider>" from the earlier load; a fresh load is clean.

### The maintainer's decisions on this work

They came through the agent of the extraction of the framework, in the repository the framework came from, which relays the maintainer's words and checks the commits here; there they are numbered 71 to 76, all of 2026-12-22. Where each is recorded here:

- **71**, the plan of the site and its six answers: "The answers of the maintainer", below; [0056](../../docs/decisions/0056-framework-site.md); the branch of builds in [0024](../../docs/decisions/0024-git.md) and `docs/git.md`.
- **72**, the findings of the kit in three blocks, all before the first release: [0035](../../docs/decisions/0035-kit-before-its-first-release.md); the constants of the tokens, [0045](../../docs/decisions/0045-design-system.md) and [0051](../../docs/decisions/0051-palette-of-a-product.md); the fixes in place, [0042](../../docs/decisions/0042-the-kit-in-a-product.md), [0048](../../docs/decisions/0048-input-and-gestures.md), [0050](../../docs/decisions/0050-update-of-an-application.md) and [0055](../../docs/decisions/0055-time-series-chart.md); one rule of a phone for the eight components, [0047](../../docs/decisions/0047-environment-and-device.md).
- **73**, slots in place of switchers, a kit that knows no tenant and no user, the theme as an icon and the language as in the prototype: [0046](../../docs/decisions/0046-navigation.md) and [0052](../../docs/decisions/0052-shell-and-switchers.md); `variant="icon"` in `packages/ui/docs/components/theme-toggle.md`, and `packages/ui/docs/components/language-toggle.md`. Its point on the place in the header of a phone was changed by 74.
- **74**, the frame, the behavior and the tree of the navigation the kit's, and the rest slots that the application fills: [0046](../../docs/decisions/0046-navigation.md), with the table of the slots, and [0052](../../docs/decisions/0052-shell-and-switchers.md); [0035](../../docs/decisions/0035-kit-before-its-first-release.md), [0047](../../docs/decisions/0047-environment-and-device.md), [0048](../../docs/decisions/0048-input-and-gestures.md) and [0050](../../docs/decisions/0050-update-of-an-application.md); [0056](../../docs/decisions/0056-framework-site.md), where the switcher of versions stands in `mobileHeaderTrailing` on a phone, by answer 3 of 71, and in `sidebarTop` on a wide screen; "The navigation of an application" in `packages/ui/docs/ui.md`; the five modules in the digest of the kit, `packages/ui/AGENTS.md`; the provider above the eight components, in `packages/ui/docs/install.md`, `packages/ui/docs/environment.md` and the descriptions of the eight.
- **75**, the example phone number: `c767bc4`. By the decision, it goes into no decision of the framework, and the history stays as it is.
- **76**, the styles by the layout mode: [0047](../../docs/decisions/0047-environment-and-device.md) and [0045](../../docs/decisions/0045-design-system.md); "In the styles" in `packages/ui/docs/environment.md`; step 6 of `packages/ui/docs/install.md`; the radii in `packages/ui/docs/ui.md`; the comments of `packages/ui/src/globals.css`; the test `packages/ui/src/environment/EnvironmentContext.test.tsx`.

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
- The publishing, step 6: it adds `/<version>/` to `site-builds` and refuses to change one that is there; it writes `versions.json`, `{ "latest", "releases", "next" }`, whose form is kept for good, the root `index.html`, which leads to the latest release, and `404.html`, which leads an address without a version to the same address of the latest; a workflow publishes the branch on Pages with the build of `main` at `/next/`, built at every push to `main`.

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
