---
type: decision
description: How the kit, @verstat/ui, enters a product — Tailwind from the product's CSS, the kit's CSS with the styles of its chart and a source of its own classes, an entry of CSS with its types and sideEffects on CSS; the strict checks of TypeScript as Radix has them; the names of the calendar by Intl; and no values of a product in the kit, which takes the time zone of the device where a product sets none. Read before changing the CSS of the kit, its entries, its tsconfig, its calendar, or what a product has to declare for it.
status: accepted
date: 2026-12-21
related: [docs/decisions/0031-code-in-layers.md, docs/decisions/0032-open-markets-and-languages.md, docs/decisions/0034-strings-of-the-kit.md, docs/decisions/0035-kit-before-its-first-release.md, docs/decisions/0036-dates-and-times.md, docs/decisions/0039-languages.md, docs/decisions/0041-packages-built-by-tsc.md, docs/packaging.md]
---

# 0042. The kit in a product: Tailwind from the product, strict checks as Radix has them, the calendar by Intl, no values of a product

## Context

Before the kit was moved, it was tried as a package in a sandbox on 2026-12-21: copies of the kit and of its dependencies were built by `tsc` as [0041](0041-packages-built-by-tsc.md) says, packed, and installed in a trial project with the versions of the tools of the products it grew in — pnpm and npm, Vite 6.4 with Tailwind 4.3, TypeScript 5.9 and 7.0, Vitest 4.1. The kit built and worked there; its classes reached the product's CSS, its font loaded, tree-shaking worked with `sideEffects`, and one copy of React and of i18next was shared. The trial also found what needed a decision:

- The kit's CSS imported Tailwind itself and was imported from the product's code, so it was the root of the build of styles, and only its own `@source` lines counted. The lines that pointed at other packages of the framework had to leave the kit, into the product's CSS, and for that the product's CSS has to be the root: Tailwind builds each root apart.
- The list of `@source` folders in the kit's CSS missed `./components`, where the switches of the theme and of the language lie. It worked by accident: a folder of the list didn't exist in the build, and Tailwind 4.3 scans the parent of a missing path, the whole build.
- `TimeSeriesChart` imported the CSS of uPlot from its module. The root of the kit then failed to import in Node (`ERR_UNKNOWN_FILE_EXTENSION`), the Vitest of a product failed without a line of configuration, and the import stayed in the `.d.ts` of the chart, where TypeScript 7 without `vite/client` reported an error.
- arethetypeswrong failed on the entry `./globals.css`, so the check of the archives before a release would fail on the kit.
- The strict flags of the framework's base `tsconfig` gave 175 errors in the kit: 68 from `exactOptionalPropertyTypes`, 106 from `noUncheckedIndexedAccess`, 1 from the import of CSS. `values` and `i18n` build under both.
- Biome, as configured here, didn't parse the directives of Tailwind in the kit's CSS.
- The calendar in an English interface showed Ukrainian months and days: the provider of dates defaulted to a language and a time zone of one market, and the table of the locales of `date-fns` knew three languages.
- The kit kept values of the product it grew in: a time zone and a currency by default, a mark of its logo, a default country of a phone number.

How published kits give their CSS and classes was read in 27 libraries, by their documentation and sources, without running them. Kumo, Konsta UI and Nuxt UI give CSS without importing Tailwind; the packages inside a monorepo, as in the template of shadcn and in coss, import it. Mantine, Radix Themes, react-day-picker, uPlot itself, Kumo and HeroUI don't import CSS from JavaScript. A search of the main branches of twelve libraries on GitHub on 2026-12-21 found `noUncheckedIndexedAccess` on in Radix and TanStack Query, and `exactOptionalPropertyTypes` on in Zod and Effect; Radix and Mantine don't turn the second one on, but keep their types usable by projects that do. A search of GitHub can miss files, so "not found" is weak evidence.

## Options

### Who imports Tailwind

- **The kit's CSS imports it,** as the packages inside a monorepo do. A product imports one file; but a second import by the product's agent would go unnoticed, and the kit's CSS stays the root of the build.
- **The product's CSS imports it,** then the kit's CSS, its own `@source` lines and its palette, as Kumo, Konsta UI and Nuxt UI expect. Tailwind is imported once, and a product that forgets it sees a page without styles at once.

### The strict checks of TypeScript in the kit

- **Fix both flags.** `| undefined` would appear in the types of a part of the props.
- **Turn both off,** until a task of their own.
- **As Radix has them:** keep `noUncheckedIndexedAccess` and fix its 106 places; turn `exactOptionalPropertyTypes` off in the kit's `tsconfig`, leave its 68 places and add no `| undefined` to the props.

### The names in the calendar

- **Locales of the library of dates from the product,** as MUI X, Mantine and react-day-picker take them.
- **A locale loaded by the kit** for the language of the interface: the calendar would wait for it.
- **`Intl.DateTimeFormat`** in the language of the interface, as the names of languages and countries and the units of a duration come from `Intl` ([0032](0032-open-markets-and-languages.md), [0039](0039-languages.md)).

## Decision

The maintainer chose the proposed option of every question, and the six details of packaging and defaults as proposed, on 2026-12-21:

- **The product's CSS imports Tailwind.** It writes `@import "tailwindcss";`, then `@import "@verstat/ui/globals.css";`, then its own `@source` lines and its palette. The kit's CSS doesn't import Tailwind, and has no `@source` lines on other packages.
- **The strict checks as Radix has them.** `noUncheckedIndexedAccess` stays on, and its places in the kit are fixed in the move; `exactOptionalPropertyTypes` is off in the kit's `tsconfig`, and the props get no `| undefined`.
- **`Intl` names the months and the days of the calendar** in the language of the interface. The table of the locales of `date-fns` doesn't move. The week starts on Monday in every language, by `WEEK_STARTS_ON` of `@verstat/values`: the formats of one market stay until another market needs them ([0035](0035-kit-before-its-first-release.md)). react-day-picker takes its locale for the label of a day's button too, the full date that a screen reader reads: without a locale it would become English, so `Intl` writes that date as well, and nothing is lost ([0040](0040-moving-values-and-i18n.md)).
- **Six details:**
  1. The kit's CSS imports the CSS of uPlot, and `TimeSeriesChart` no longer imports it: the root of the kit imports in Node, and the Vitest of a product works without configuration. A product's CSS grows by 1.6 KB, with a chart or without one.
  2. The kit tells Tailwind where its classes are by `@source "."`, everything next to its CSS, instead of a list of folders.
  3. The entry `./globals.css` has `types`, `style` and `default`, with an empty `globals.css.d.ts`, as react-day-picker has: the check of the archives passes.
  4. `sideEffects: ["**/*.css"]`, as react-day-picker and Nuxt UI have.
  5. The values of a product leave the kit: it has no time zone and no currency of its own. The currency of `MoneyFormatterProvider` is required; the time zone of `DateFormatterProvider` is set by the product, and where none is set, it is the device's (the maintainer, 2026-12-23, below); the provider of dates takes the language from i18n; the kit has no mark of its own, and the mark that its logo drew by default goes back to the product it belonged to; the default country of a phone number is the first that the product declares.
  6. Biome parses the directives of Tailwind: `css.parser.tailwindDirectives` in `biome.json`.

**The time zone, where a product sets none** (the maintainer, 2026-12-23): the kit works in the zone of the device. `timeZone` of `DateFormatterProvider` is optional, and the provider itself is needed only to set a zone or a language: without it `useDateFormatter`, and the pickers with it, take the zone of the device and the language of i18n. A provider without `timeZone` inside another keeps the zone of the outer one: put there for its language, it must not drop the zone the application set. The other way, a zone required and an error without it, was the rule until that day: the kit refused to run in an application that has no zone to name. What it gave is lost knowingly — a product that forgets its zone gets no error, and shows the hours of each person's device — so the kit's documents tell a product with a zone to set it before it shows a date. The currency stays required: a device has none to give.

Not chosen: the import of Tailwind in the kit, which an extra import by a project's agent would hide; fixing both flags, and turning both off; the locales of the library of dates from the product, and their loading by the kit.

## Consequences

- A product connects the kit's styles under its own Tailwind, and moves into its own CSS the `@source` lines that the kit had on other packages of the framework.
- A project or a package with `exactOptionalPropertyTypes` on gets an error when it passes an explicit `undefined` to an optional prop of the kit. The base `tsconfig` of this repository turns that flag on, so the question returns when the packages that use the kit move here; Radix and Mantine keep their types compatible with such projects.
- `Intl` writes some names otherwise than `date-fns` did, such as "грудень 2026 р." for a month with its year in Ukrainian, where `date-fns` wrote "грудень 2026". The products that move onto the kit check their calendars by eye.
- The words "Today" and "selected" in the label of a day's button come from the kit's dictionary, in every language of the set, around the date that `Intl` writes ([0035](0035-kit-before-its-first-release.md)).
- Where the decision leaves the shape of the API open, the move chose it, and the maintainer accepted it on 2026-12-22:
  - `useMoneyFormatter` without its provider throws an error that names it, rather than fall back to a default; `useDateFormatter` did so too until 2026-12-23;
  - `MoneyFormatterProvider` takes the language from i18n, as the provider of dates does, and its `locale` stays optional;
  - with no language from i18n and no `locale`, both providers write in the language of the runtime, as `Intl` does when it is given none, rather than throw;
  - a product declares its countries of a phone number at the start of the application, by `configurePhoneInput({ countries })`, as it declares its brand; without a country `PhoneInput` throws;
  - `ErrorBoundary` takes `onReload` and `onResetCache` instead of its own recovery; without them it reloads the page, and shows no button to reset;
  - a product sets its own short labels of languages by `configureLanguageToggle({ shortLabels })`;
  - `Logo` without a mark shows only the name, and nothing when collapsed; a product with a logo of its own gives it whole since 2026-12-24 ([0058](0058-own-logo-of-a-product.md)).

## History

- 2026-12-22: the maintainer accepted the six shapes of the API that the move had chosen; from 2026-12-21 until then, this record named them unconfirmed. The same day they decided that the providers of dates and of money, given no language, keep the language of the runtime rather than throw, as the move had left them; the record names that among the shapes of the API.
- 2026-12-22: the words "Today" and "selected" in the label of a day came into the kit's dictionary, with the findings fixed before the first release ([0035](0035-kit-before-its-first-release.md)). Until then this record said they stayed English in every language, an old debt outside it.
- 2026-12-23: the maintainer decided that where no time zone is set, the kit takes the device's: the time zone of `DateFormatterProvider` became optional, and `useDateFormatter` works without the provider ([0036](0036-dates-and-times.md)). Until then the zone was required, and the hook threw.
