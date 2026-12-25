# @verstat/ui

The React kit of the [Verstat](https://github.com/verstat-hq/verstat) framework: the components of an interface, the shell of an application, its themes and the tokens of its design system, on Tailwind CSS 4 and Radix UI.

- Actions, form controls, pickers of dates, times, durations and ranges, a phone input, selectors, tables and virtual lists, charts of time series, dialogs, sheets, drawers and previews.
- The shell of an application: a sidebar on a desktop, a bottom navigation and a system menu on a phone, with slots for the product's own controls; the switches of the theme and of the language, which a product puts there.
- A light and a dark theme of semantic tokens, derived from one color that a product gives, and the font Onest, which it may replace.
- The words of the interface in the kit's own dictionary, in Ukrainian, English and Russian; the names of languages, countries, months and days come from `Intl`, in any language.

The kit knows no product: the time zone, the currency, the countries and the brand come from the product.

## How a project gets it

Give your agent a link to the Verstat repository and ask it to add the kit of Verstat to your project. The agent installs this package at an exact version and follows `docs/install.md`. It needs React 19, Tailwind CSS 4.1 or a later 4, i18next 26 with react-i18next 17, and zod 4, from the project.

## Contents

- `dist/` — the code, ES modules with their types, and `globals.css`, the styles of the kit.
- `docs/ui.md` — what the kit gives and how a project uses it; `docs/components/` — every component; `docs/install.md` — how the agent installs it; `docs/upgrades/` — the upgrade note of every version.
- `docs/MAP.md` — the map of the package's documents.

## License

[MIT](LICENSE)
