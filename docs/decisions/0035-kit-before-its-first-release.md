---
type: decision
description: How the kit, @verstat/ui, goes into its first release — whole, as one package with sideEffects; with three defects that another project would see broken fixed first; icons only from its own entry; all the countries of a phone number, the product's first; the short labels of languages and the font replaceable by a product. Read before preparing the kit for publication, or changing its entries, its countries, its labels of languages or its font.
status: accepted
date: 2026-12-18
related: [docs/decisions/0031-code-in-layers.md, docs/decisions/0032-open-markets-and-languages.md, docs/decisions/0034-strings-of-the-kit.md, docs/decisions/0036-dates-and-times.md, docs/decisions/0039-languages.md, docs/decisions/0041-packages-built-by-tsc.md, docs/decisions/0042-the-kit-in-a-product.md, docs/packaging.md]
---

# 0035. The kit goes out whole, with its three visible defects fixed first

## Context

Before the kit, `@verstat/ui`, is published for the first time, the maintainer asked the agent whether it had questions about it. The agent listed the kit as it was in the repository the framework came from, and put six questions, each with a proposed answer; the maintainer chose the proposed answer to every one of them on 2026-12-18.

## Options

Each question had the proposal the maintainer chose, and the state the kit was in as its alternative:

- **Whole, or in parts.** The kit could be cut into packages by their heavy libraries — the chart, the calendar, the phone input, the bottom sheet — so that a project installs only what it uses. Or it goes out as one package, and a project's bundler takes only what is used.
- **The defects of the kit.** Fix them all in the usual releases, or fix first what another project would see broken on its first day.
- **Icons.** The root of the kit re-exported its icons, or icons come only from their own entry.
- **The countries of a phone number.** The kit kept its own list, or takes them all from the library it already uses.
- **The short labels of languages.** The kit had them fixed, or it derives them and lets a product set its own.
- **The font.** The kit sets one by default, or a product has to set it.

## Decision

- **Whole.** The kit goes out as one package, and gets the field `sideEffects` in its `package.json`, so that the bundler of a project takes only what the project uses. Every project installs all the libraries of the kit: `uplot`, about 0.5 MB installed, `react-day-picker`, about 5 MB, `libphonenumber-js`, about 12 MB, and `vaul`. Splitting the kit later is a breaking change, with its upgrade note ([0008](0008-upgrade-notes.md)).
- **Three defects are fixed before the first release**, as another project would see them broken from its first day:
  - the colors of borders: a rule `border-color` outside the layers in `globals.css` overrides the utilities `border-*`;
  - the dark theme: the styles `dark:` follow the setting of the system, not the switch of the theme, as `globals.css` has no `@custom-variant dark`;
  - animations: the classes `animate-in`, `fade-*`, `zoom-*` and `slide-in-from-*` do nothing, as the library `tw-animate-css` is missing.

  The other defects of the kit go out in the usual releases. The products that move onto the published kit change in look when they connect, so each needs a pass by eye.
- **Icons only from `@verstat/ui/icons`.** The root of the kit no longer re-exports them: in the root, the icons `Badge`, `Table` and `Radio` of `lucide` clashed with the components of the kit of the same names.
- **All the countries of a phone number.** The kit keeps no list of its own ([0032](0032-open-markets-and-languages.md)): the countries come from `libphonenumber-js`, and their names from `Intl`. The countries a product declares come first, and the first of them is the default. The kit had its own short list, with names in one language, and put one country in place of a code it didn't know.
- **The short labels of languages** are the code of the language in capitals by default, such as `EN`, and a product may set its own. Their full names come from `Intl` ([0032](0032-open-markets-and-languages.md)).
- **The font.** Nunito Sans stays the kit's default. A product changes it with the variable `--font-sans`, next to its own palette, and the rule is written where the palette of a product is described.

## Consequences

- A project installs one package for the whole kit, with all its libraries, and gets only what it imports into its bundle.
- A project imports icons from `@verstat/ui/icons`, and a name from the root of the kit is always a component.
- A phone input accepts the number of any country, and a product orders the list by declaring its own countries.
- As the languages are open ([0032](0032-open-markets-and-languages.md)), `getSupportedLanguages` and `toAppLanguage` of `@verstat/i18n` give any language code since the move of that package on 2026-12-18. The kit is the only code that looks up its tables by their results, and the preparation of its release opens both tables to any language: the locales of the calendar, `getDateFnsLocale`, and the names, short labels and choice of `LanguageToggle`. Both are given to `Intl` on 2026-12-21 ([0042](0042-the-kit-in-a-product.md)). The prop `onChangeLanguage?: (lang: AppLanguage) => void` of `LanguageToggle` becomes `(lang: LanguageCode) => void`. It is a change of the kit's API forced by open languages, and goes into the list of its changes, before → after.
- Found while listing the kit, and needing no question:
  - its formats serve one market: time in 24 hours only, the axes of a chart as `dd.MM` and `HH:mm`, a week from Monday. They open when another market needs them;
  - there is no writing from right to left, which a language written so, such as Arabic, will need;
  - the entries `./pickers/*`, `./primitives/*` and `./src/*` are used by nobody, and `@date-fns/tz` is declared but not imported: the packaging drops them;
  - the checklists of manual testing lead to the screens of a product: at the move they are turned to the stands of the kit;
  - a comment in `packages/ui/src/tokens/colors.ts` refers to a test of the palette that was deleted.
- The preparation of the release also separates the schemas of zod of `@verstat/values` from its functions of dates, which go out with the kit (the maintainer, 2026-12-21). A trial of the archive found that a front end that only formats a date bundles zod: a bundle of Vite with `formatDurationHuman` alone weighed 56 KB, most of it zod, since the schemas are built at the top of the module that holds the functions, and a bundler keeps such calls. A front end that checks its forms with zod has it anyway.
