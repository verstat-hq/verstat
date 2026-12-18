---
type: decision
description: A product declares its languages, its default and its fallback in setupI18n, and the framework reads them from there; the list of languages is open — the packages ship dictionaries for Ukrainian, English and Russian, and a product brings those of another language itself; a missing dictionary is a refusal at start, not a fallback on screen; the names of languages come from Intl. Read before adding a language or a namespace, or a component that needs the languages of a product.
status: accepted
date: 2026-09-17
related: [docs/decisions/0032-open-markets-and-languages.md, docs/decisions/0033-checks-as-parts.md, docs/decisions/0034-strings-of-the-kit.md, docs/decisions/0035-kit-before-its-first-release.md, docs/decisions/0038-react-i18next.md, docs/decisions/0040-moving-values-and-i18n.md]
---

# 0039. A product declares its languages, and the list of languages is open

## Context

In the repository the framework came from, one product needed an interface in Russian, while the others had Ukrainian and English. So the set of languages stopped being a property of the framework and became a property of a product, as a note on the choice of react-i18next already said ([0038](0038-react-i18next.md)). The code didn't match the note:

- **`setupI18n` took a set in form only.** It had `supportedLngs`, `defaultLng` and `fallbackLng`, and every application passed them, but all three defaulted to Ukrainian and English, and the list of languages, `AppLanguage`, knew only those two.
- **The rest knew the pair by heart.** The dictionaries of the packages were built as `{ uk, en }`. The switcher of languages toggled between the two. `formatDurationHuman` took `"uk" | "en"`, and the picker of a duration chose its labels by a comparison with `"uk"`. The calendar of the kit got the English locale for any code but Ukrainian, so a third language would have got an English calendar without a word. And the check of translations held the two languages in a constant of its own, and read the resources by a pattern of the form `{ uk: X, en: Y }`, so a namespace with a third language would have looked unregistered to it.
- **Some strings of the framework weren't translated at all.** The messages of the validation of fields in the engine of entities, and the label of its quick creation, were Ukrainian literals, so an English interface already showed Ukrainian errors: the package had no namespace of its own. Some sixty labels of the kit — the default placeholders of its pickers, their `title` and `aria-label`, its screen of an error — were written in Ukrainian, a few in Russian, and a third language would have shown them all.
- **The formatters of `Intl`** for dates and money took the code of a language as a string, and worked with Russian unchanged.
- **The backend knew no language:** a refusal came as a code, and the schema of the database was not touched.

## Options

### The product declares its set in `setupI18n`, and the framework reads it from i18next

- The place of the declaration was there, and the applications already wrote into it: what changes is that it becomes required, not its form.
- No second source of truth: the set can't be declared in one place and forgotten in another.
- It is how i18next itself reads `supportedLngs`: its detector picks no language outside the set.
- A component of the framework reads the configuration through the instance of i18next, and so is bound to the library; the kit already was, through `useTranslation`.

### A configuration of languages of its own, `configureLanguages()` or a provider of React

- The components don't know i18next.
- Two declarations of one thing, in `setupI18n` and in the configuration, whose agreement needs a check of its own.
- No independence from i18next anyway: the kit and the screens of a tenant call `useTranslation` dozens of times.

### One set for all: every product gets every language of the framework

- Nothing to change in the applications but the dictionaries.
- A product gets a language in its switcher without its own dictionaries of it, or has to translate what it doesn't need.
- It goes against the note on [0038](0038-react-i18next.md): the set is a parameter of a product.

### A closed list of the framework's languages

- Every language of a product comes with the dictionaries of every package, made and checked in the framework.
- A language waits for a release of the framework, with the dictionaries of all the packages translated first. The same question was decided for markets at the same time ([0032](0032-open-markets-and-languages.md)).

## Decision

The product declares its set in `setupI18n`, and the framework reads it from i18next (the maintainer, 2026-09-17); the list of languages is open (the maintainer, 2026-12-18).

1. **A product declares its languages once, in `setupI18n`.** `supportedLngs`, `defaultLng` and `fallbackLng` are required, with no defaults: a default was where a parameter of one product looked like a property of the framework. Each application chooses its fallback language itself, and the framework has no opinion on it. `defaultLng` and `fallbackLng` have to be in `supportedLngs`, or `setupI18n` refuses at start. A component of the framework that needs the set reads it from the instance of i18next, through `getSupportedLanguages`, and one that needs the current language takes it from the instance too.
2. **The list is open** ([0032](0032-open-markets-and-languages.md)). A product declares any language by its code: `LanguageCode` is a string. `AppLanguage` is the languages whose dictionaries the packages ship — Ukrainian, English and Russian — and a language joins it only with the dictionaries of every namespace of the packages. For another language, a product brings the dictionaries of the packages' namespaces itself, and starts the language in its own repository; a good translation is taken into the framework later, a file for each namespace ([0034](0034-strings-of-the-kit.md)).
3. **A missing dictionary is a refusal at start, not a fallback on screen.** `setupI18n` checks the resources against the set: every namespace has to have a dictionary for every declared language, or it throws an error that names the namespace and the language. A forgotten dictionary would otherwise be seen only by eye, and only in the language no developer works in. It checks that a dictionary is there, not its keys: the keys are the business of the check of translations, statically, and there is no need to repeat it at run time. A code whose dictionary would never be loaded is refused at start too (the maintainer, 2026-12-18): `setupI18n` has i18next load dictionaries by the language alone, so it refuses a declared code with a region or a script, such as `pt-BR`, `en_US` or `sr-Latn`, in the set, as the default or the fallback language, and as the language of a dictionary, and its error names the language to write instead. Only declared codes are refused: the language of the device and a code given to `changeLanguage`, such as `uk-UA`, are still brought down to the language.
4. **The languages outside the set don't go into the build.** The packages ship the dictionaries of all their languages, and `setupI18n` gives i18next only the languages of the set and drops the rest: a product in Ukrainian and English sees no Russian in its switcher or in its detector.
5. **Each package has a namespace of its own,** whose dictionaries it ships and the application registers: `ui` of the kit, `entity` of the engine of entities, `tenant` of the screens of a tenant ([0034](0034-strings-of-the-kit.md)). The messages of the validation of fields went into `entity`, not into `ui`: the kit knows nothing of the refusals of fields and the codes of a backend, and the dictionary of one package in the namespace of another is a hidden link. A phrase a product writes into its own model is the product's text, in the product's languages.
6. **The switcher of languages works by the set,** read from i18next, and knows no particular language. It is a dropdown of every language of the set, the current one on its button and the others in its list; going round them one at a time was rejected (the maintainer, 2026-09-17), as with three languages the next one can't be seen. With one language in the set, no switcher is drawn. Each language is named in itself, the same whatever the language of the interface, so that a person who doesn't read the current language still finds theirs; the names come from `Intl` ([0032](0032-open-markets-and-languages.md)). The short label on the button is the code of the language, with no flag, since a flag stands for a country, not a language; by default it is the code in capitals, and a product may set its own ([0035](0035-kit-before-its-first-release.md)). The choice is saved by the detector of i18next, in `localStorage` under `app.language` unless the application names another key; the switcher doesn't write it a second time.
7. **Formatting knows no fixed set of languages.** Dates, money and durations are written by `Intl` for any language ([0040](0040-moving-values-and-i18n.md)), and so are the names of countries, by `Intl.DisplayNames` in the language of the interface. The kit keeps two tables on three languages until its release is prepared, which opens them: the locales of `date-fns` for its calendar ([0034](0034-strings-of-the-kit.md)), and the names and short labels of its switcher of languages ([0035](0035-kit-before-its-first-release.md)).
8. **`<html lang>` follows the language of the interface:** `setupI18n` sets it at every change of the language, since screen readers choose their pronunciation by it, and a fixed attribute misled them after a switch.
9. **The framework writes no text for a user as a literal:** a language that isn't in the literal won't be shown by it. The one exception is the screen of last resort of the kit, `DefaultErrorFallback`, which passes `t` an English text to fall back on, since it may have fallen because the translations failed to come up. A message to a developer, such as `throw new Error(...)`, is not text for a user.
10. **The check of translations judges an application by its own set,** which it reads from the configuration of the application, not from a constant of its own. It fails on a key that is used and missing in the application's main language, its `defaultLng`; on keys that differ between the languages of its set; and on a dictionary of a package that lacks a language of `AppLanguage`, or whose keys differ. It comes as parts ([0033](0033-checks-as-parts.md)), in the release of `@verstat/i18n` after its first ([0040](0040-moving-values-and-i18n.md)).

## Consequences

- A product adds a language with its dictionaries and one line of its configuration, without waiting for the framework; for a language the packages lack, it brings their dictionaries too, 362 strings a language by the count of [0032](0032-open-markets-and-languages.md).
- A forgotten dictionary is caught at start and by the check of translations, not by eye.
- A language taken into `AppLanguage` has to come with the dictionaries of every namespace of the packages at once — `ui`, `tenant` and `entity` — even when one product needs it.
- Every application registers the namespace of every package it uses, `entity` among them.
- The backend, the schema of its database and the contract of the API don't change: a refusal comes as a code, and the client gives it words.

## History

- 2026-09-17: made in the repository the framework came from, where the list of languages was closed: `AppLanguage` held Ukrainian and English, Russian was added with the dictionaries of every namespace of the packages, and a language came only through the framework. Two tables were keyed by the list and refused another language: the abbreviations of the units of a duration, next to `formatDurationHuman`, and the locales of `date-fns` for the calendar of the kit. The refusal was unconditional, not only in development: the set was closed and checked at start, so a code outside it could only be a programmer's error. The kernel didn't depend on the package of languages, so a test of the kit held that its table of abbreviations matched `AppLanguage`. The names of the languages were the keys `language.<code>` of the namespace `ui`, with one key for the hint of the switcher, `language.toggle`, and the short labels were fixed.
- 2026-12-18: the list opened ([0032](0032-open-markets-and-languages.md)): a product declares any language, `LanguageCode` became a string, and `AppLanguage` became the languages whose dictionaries the packages ship. A code with a region or a script, which the closed list could not hold, is refused at start. The names of languages come from `Intl`, and a product may set the short labels ([0035](0035-kit-before-its-first-release.md)); a duration is written by `Intl.DurationFormat` in every language ([0040](0040-moving-values-and-i18n.md)). Moved to the framework with the code of i18n.
