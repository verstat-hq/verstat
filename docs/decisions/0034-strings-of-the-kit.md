---
type: decision
description: The strings of the kit live in its package — a dictionary file per language, a section per component — and the kit reads only its own dictionary, never a namespace of an application; what the platform knows, such as the names of languages, countries and months, goes into no dictionary. Read before adding a string to a component of the kit, or a language to its dictionaries.
status: accepted
date: 2026-12-18
related: [docs/decisions/0032-open-markets-and-languages.md, docs/decisions/0031-code-in-layers.md, docs/decisions/0033-checks-as-parts.md, docs/decisions/0035-kit-before-its-first-release.md, docs/decisions/0038-react-i18next.md, docs/decisions/0039-languages.md, docs/decisions/0040-moving-values-and-i18n.md]
---

# 0034. The strings of the kit live in its package: a file per language, a section per component

## Context

The maintainer asked where the translations that the components of the kit need are, and where they should be. In the repository the framework came from, the dictionary of the namespace `ui` lay in the package of the kit, `packages/ui/src/locales/`, a file per language, with a section per component inside — `select`, `datePicker`, `phoneInput` and the rest, 27 of them — and 3 common strings. The components read it through `useTranslation("ui")`, and a product connected it with one line of its configuration of i18n. The engine of entities, with its namespace `entity`, and the screens of a tenant, with `tenant`, were laid out the same way; the screens of a tenant also took the words of a product, through `tenantLocalesWith`.

## Options

### Strings next to each component

- A component and its strings in one place.
- A dictionary of a package is translated whole: a product brings a language the kit lacks as one file for the namespace, and the framework takes a good translation as that same file ([0032](0032-open-markets-and-languages.md)). Files at each component would cut that file into 27 parts.

### A file per language in the package, with a section per component

- The dictionary of a language travels as one file, both ways.
- The strings of a component are found by the name of its section: `datePicker` holds the strings of `DatePicker`.

## Decision

The maintainer decided on 2026-12-18 to keep the layout, and to record it:

- **A dictionary file per language, in the package of the kit, with a section per component.** The same holds for the namespaces `entity` and `tenant`.
- **The kit reads only its own dictionary.** It had one exception: `DesktopSidebar` took `sidebar.collapse` and `sidebar.expand` from the namespace `common` of an application, and every application kept the same copies. Those labels move into the dictionary of the kit. The check of translations stops letting a package into the namespaces of applications: it let them on purpose, counting on every product having `common`, while in another project a raw key would show instead of the label.
- **What the platform knows goes into no dictionary:** the names of languages ([0032](0032-open-markets-and-languages.md)) and of countries, through `Intl.DisplayNames`, as `PhoneInput` already does; the names of months and days of the week; the units of a duration.

## Consequences

- A product that brings a language for the kit brings one file, and the framework takes it back as one file.
- A component of the kit shows its own strings in any project, whatever the project's namespaces are.
- Found while deciding: two tables know only Ukrainian, English and Russian, and would fail on another language. The locales of `date-fns` for the calendar, `getDateFnsLocale` in the kit: `date-fns` 4.4 has the locales of Kazakh and Arabic. And the abbreviations of the units of a duration, `DURATION_UNIT_LABELS` next to `formatDurationHuman`: `Intl.DurationFormat` in Node 24.14 writes a duration in Ukrainian, Russian, English, Kazakh and Arabic, but its Ukrainian differs from the kit's — "1 год і 30 хв" in the short style and "1г і 30х" in the narrow one, where the kit writes "г" and "хв". How to open both is decided when `values` and `ui` are prepared; the browsers were not checked. Both went to `Intl`: the durations when `values` moved ([0040](0040-moving-values-and-i18n.md)), the calendar when the kit did ([0042](0042-the-kit-in-a-product.md)).
