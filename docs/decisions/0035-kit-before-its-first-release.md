---
type: decision
description: How the kit, @verstat/ui, goes into its first release — whole, as one package with sideEffects; with three defects that another project would see broken fixed first; icons only from its own entry; all the countries of a phone number, the product's first; the short labels of languages and the font replaceable by a product; and the findings of the move fixed before it too, the constants of the tokens out, fixes in place, and the navigation made anew, its frame the kit's and what stands in it the application's. Read before preparing the kit for publication, or changing its entries, its countries, its labels of languages or its font.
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

  The findings of the move, and those of the check before the release that the maintainer chooses, are fixed before the first release too (below); a defect found after it goes out in a usual release. The products that move onto the published kit change in look when they connect, so each needs a pass by eye.
- **The findings of the move, before the first release too** (the maintainer, 2026-12-22, as the agent recommended), in three blocks:
  - **The constants of the tokens leave the kit:** `TONAL_PALETTES`, `LIGHT_COLORS`, `DARK_COLORS`, `ELEVATION` with `ElevationLevel`, `DURATION`, `EASING`, `SHAPE` with `ShapeSize`, `SPACING`, and `TYPE_SCALE` with `TypeScaleLevel`. The root exported them, and no line of the kit read them: its styles go by the roles of its CSS, and its chart takes its colors from the CSS. They had drifted from the CSS, and they invited a color written by its value. It is the one part of the public API of the move left out on purpose, by the maintainer's decision.
  - **Fixes in place:** the roles instead of values in `Badge` and the other circles, in `PhoneInput` and in `ColorPicker`; `UpdatePromptModal` given no name of a product writes a text without one; `DateTimeRangePicker` given its own `timeZone` writes its text in that zone, and `DateTimePicker` counts `minDate` and `maxDate` in the zone of the field, or of the provider, not of the device; the words of the label of a day of the calendar come from the kit's dictionary; `LanguageToggle` puts no capital at the start of a name where its script has none for a start, as Georgian hasn't; `PhoneInput`, for a code that several countries share, puts first the country chosen in the field by hand; the handle of `useDragOrder` doesn't drag a sheet; the bands of `TimeSeriesChart` are translucent in any color of CSS that a canvas draws; `getDecimalsCount` counts a number written with an exponent; the pickers take `fullWidth`, `containerClassName` and `id`, as the other fields do; and the type `DurationPreset` is exported from the root.
  - **The navigation of the shell is made anew.** The kit draws its frame and the tree, and the application fills four slots named by their places: the top and the bottom of the side panel, the content of the system menu, and the right part of the header of a phone. The switches of the theme and of the language, the search, the switcher of tenants, the tile of the user and the version leave the frame ([0046](0046-navigation.md), [0052](0052-shell-and-switchers.md)). One rule of what a phone is holds for the whole kit, its layout mode: eight components leave `useIsMobile`, which leaves the kit ([0047](0047-environment-and-device.md)). Five modules are a rule of the kit for a project, among its rules, and the shell writes an error in development for a sixth instead of dropping it without a word; how a project keeps within five is its own. The side panel is drawn by the roles of the kit.
- **The findings of the check before the release, by the maintainer's word on each** (the maintainer, 2026-12-23). The kit was checked once more before its first release, and the maintainer goes through what the check found one by one; what they decide to fix is fixed before the release:
  - **A phone number typed on a keyboard is the number that goes out.** `PhoneInput` returned to its own country whenever it held no national digit yet, so a number that starts with a trunk prefix or a plus lost the country chosen by hand, and a `+` was lost with it: with Poland by default and Ukraine chosen, `0501234567` went out as `+48501234567`, a valid number of another country. The country now holds until the field is cleared, the plus and the calling code stand in the field until the first national digit, and the digits after a typed code tell the country as those of a pasted number do. Its tests brought whole numbers, as a paste does, and could not see it; they type a character at a time now, with the numbers of every country `libphonenumber-js` knows.
  - **A time zone that is set holds everywhere under it, and where none is set, the zone is the device's.** The rule is in [0036](0036-dates-and-times.md), and what it changes in the providers in [0042](0042-the-kit-in-a-product.md). Under a zone that was set, the kit still took the device's time in several places. The calendar took from it the day it marks as today, the month it opens on and the day its "Today" button selects, so near midnight it offered a day that hadn't come yet for the tenant, or one that was over; it takes them from the zone of the picker around it, or of the provider. `DateTimePicker` given its own `timeZone` wrote its text in the zone of the provider, and `DateTimeRangePicker` with no value opened on the month of the device. In a calendar given the `timeZone` of `react-day-picker`, the arrows and the "Today" button counted by the device. And a label of the time axis of `TimeSeriesChart` named the wrong hour in the night the clocks of the device change ([0055](0055-time-series-chart.md)). Their tests put the device in another zone than the field, near midnight and around the changes of the clocks.
- **Icons only from `@verstat/ui/icons`.** The root of the kit no longer re-exports them: in the root, the icons `Badge`, `Table` and `Radio` of `lucide` clashed with the components of the kit of the same names.
- **All the countries of a phone number.** The kit keeps no list of its own ([0032](0032-open-markets-and-languages.md)): the countries come from `libphonenumber-js`, and their names from `Intl`. The countries a product declares come first, and the first of them is the default. The kit had its own short list, with names in one language, and put one country in place of a code it didn't know.
- **The short labels of languages** are the code of the language in capitals by default, such as `EN`, and a product may set its own. Their full names come from `Intl` ([0032](0032-open-markets-and-languages.md)).
- **The font.** Nunito Sans stays the kit's default. A product changes it with the variable `--font-sans`, next to its own palette, and the rule is written where the palette of a product is described.

## Consequences

- A project installs one package for the whole kit, with all its libraries, and gets only what it imports into its bundle.
- A project gets no constants of the tokens: code that shows a token reads it from the kit's CSS.
- A product on the kit puts into the slots of the shell what the shell drew before — its switchers, the tile of its user, its search, the switches of the theme and of the language — and an `EnvironmentProvider` above every component that takes another form on a phone, not above the shell alone.
- A project imports icons from `@verstat/ui/icons`, and a name from the root of the kit is always a component.
- A phone input accepts the number of any country, and a product orders the list by declaring its own countries.
- As the languages are open ([0032](0032-open-markets-and-languages.md)), `getSupportedLanguages` and `toAppLanguage` of `@verstat/i18n` give any language code since the move of that package on 2026-12-18. The kit is the only code that looks up its tables by their results, and the preparation of its release opens both tables to any language: the locales of the calendar, `getDateFnsLocale`, and the names, short labels and choice of `LanguageToggle`. Both are given to `Intl` on 2026-12-21 ([0042](0042-the-kit-in-a-product.md)). The prop `onChangeLanguage?: (lang: AppLanguage) => void` of `LanguageToggle` becomes `(lang: LanguageCode) => void`. It is a change of the kit's API forced by open languages, and goes into the list of its changes, before → after.
- Found while listing the kit, and needing no question:
  - its formats serve one market: time in 24 hours only, the axes of a chart as `dd.MM` and `HH:mm`, a week from Monday. They open when another market needs them;
  - there is no writing from right to left, which a language written so, such as Arabic, will need;
  - the entries `./pickers/*`, `./primitives/*` and `./src/*` are used by nobody, and `@date-fns/tz` is declared but not imported: the packaging drops them;
  - the checklists of manual testing lead to the screens of a product: at the move they are turned to the stands of the kit;
  - a comment in the constants of the colors referred to a test of the palette that was deleted: it went with them on 2026-12-22.
- The preparation of the release also separates the schemas of zod of `@verstat/values` from its functions of dates, which go out with the kit (the maintainer, 2026-12-21). A trial of the archive found that a front end that only formats a date bundles zod: a bundle of Vite with `formatDurationHuman` alone weighed 56 KB, most of it zod, since the schemas are built at the top of the module that holds the functions, and a bundler keeps such calls. A front end that checks its forms with zod has it anyway.

## History

- 2026-12-22: the maintainer decided that the findings of the move are fixed before the first release too, in three blocks — the constants of the tokens out, the fixes in place, and the navigation made anew from a prototype. Until then only the three defects were to be fixed before it, and the others to go out in the usual releases.
- 2026-12-22: the maintainer decided the navigation made anew: the frame the kit's, four slots named by their places, one rule of a phone, five modules as a rule for a project. Until then it was to wait for a prototype, and the right part of the header of a phone was the place `accessory`, added that day for the switcher of versions of the site ([0056](0056-framework-site.md)).
- 2026-12-23: the maintainer decided that the findings of the check before the release are fixed before it too, each by their word: first the phone number typed on a keyboard and the time zones of dates. Until then the findings of the move were the last ones to be fixed before it.
