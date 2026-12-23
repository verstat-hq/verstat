---
type: decision
description: Markets and languages are open — countries and currencies by their ISO codes, time zones by their IANA names, languages by their codes — and come from the built-in Intl, with no lists of the framework's own and no defaults of a zone or a language in its functions; a product declares its set, and brings the dictionaries of a language the packages lack. Read before adding a country, a currency, a time zone or a language, or a function that needs one.
status: accepted
date: 2026-12-18
related: [docs/decisions/0031-code-in-layers.md, docs/decisions/0034-strings-of-the-kit.md, docs/decisions/0033-checks-as-parts.md, docs/decisions/0035-kit-before-its-first-release.md, docs/decisions/0036-dates-and-times.md, docs/decisions/0037-money.md, docs/decisions/0039-languages.md, docs/decisions/0040-moving-values-and-i18n.md]
---

# 0032. Markets and languages are open, and come from Intl

## Context

The values of the old kernel served one market. Their lists were closed, with one value each: one country, one currency, one time zone; and the functions of dates and money fell back on that zone and one language when the caller gave none, which 3 of the 85 calls relied on. The languages were a closed list too, `AppLanguage` with Ukrainian, English and Russian, and a language was added only in the framework, together with the dictionaries of all its packages: 362 strings a language. The framework is meant for projects on other markets and in other languages.

## Options

### Keep closed lists, and add a value when a project needs it

- Every value is known to the framework and tested in it.
- Every new market or language waits for a release of the framework, with the dictionaries of all packages translated first.

### Lists of the framework's own, wide enough for everyone

- One place to read a list.
- The standards already have these lists, and the maintainer asked why the framework should make up its own what is already standardized.

### The standard codes, and the lists of the built-in Intl

- Nothing of the framework's own to keep up to date, and every market and language that Node and the browsers know.
- `Intl` has no list of countries, only their names by code.

## Decision

The maintainer decided on 2026-12-18 that markets and languages are open:

- **Codes, not lists.** Countries and currencies by their ISO codes, time zones by their IANA names. The framework keeps no lists of its own: everything comes from the built-in `Intl` of Node and the browsers. A product declares its own set, as it does with languages. What the framework writes itself is only the schemas of checking over `Intl`, and the way a product declares its set.
- **No defaults.** The functions of dates and money have no default time zone or language: the caller passes them. The kit is such a caller, and where a product sets no zone, it passes the device's ([0036](0036-dates-and-times.md)).
- **Time zones** are the IANA names of `Intl.supportedValuesOf("timeZone")`; their arithmetic goes through `@date-fns/tz`. A zone is checked by the constructor of `Intl.DateTimeFormat`, not by the list: the list names Kyiv by its old name, `Europe/Kiev`, while data hold `Europe/Kyiv`, which a check by the list would reject.
- **Currencies** are the ISO 4217 codes of `Intl.supportedValuesOf("currency")`; they are formatted by `Intl.NumberFormat` and named by `Intl.DisplayNames`. The number of digits of the fraction of a currency comes from `Intl`, where the type of money held two: the hryvnia and the tenge have 2, the yen 0, the Kuwaiti dinar 3.
- **Countries** have no list in `Intl`, only a name by code, through `Intl.DisplayNames`; an unknown code gets no name. The framework needs no full list, since a product declares its set; if one is needed, `libphonenumber-js`, which the kit already uses, has one.
- **Languages** are open in the same way. A product declares any language; its code and name come from `Intl`. The packages ship dictionaries for Ukrainian, English and Russian. For another language, a product brings the dictionaries of the packages' namespaces itself — `setupI18n` refuses a language without a dictionary — and starts it in its own repository; a good translation is later taken into the framework.

These were checked in Node 24.14 on the maintainer's machine; the browsers were not checked.

The rest of the package of languages needs no decision: it holds no values of a product; its key for storing the language is neutral, `app.language`; applications take the dictionaries of packages through the exports of the packages. Its check of translations is bound to the paths of the repository the framework came from, and moves with the package ([0033](0033-checks-as-parts.md)), as does its skill ([0012](0012-skills-in-packages.md)).

## Consequences

- A product on any market and in any language starts without waiting for the framework: it declares its codes and brings its dictionaries.
- A function that needs a zone or a language gets it from its caller, and nothing falls back on one market silently.
- Two tables still know only Ukrainian, English and Russian, and would fail on another language: the locales of `date-fns` for the calendar, and the abbreviations of the units of a duration ([0034](0034-strings-of-the-kit.md)). How to open both is decided when `values` and `ui` are prepared.
