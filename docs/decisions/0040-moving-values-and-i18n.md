---
type: decision
description: How the code of values and i18n moves into the framework — a duration written by Intl.DurationFormat in every language; the check of translations in the release of @verstat/i18n after its first; and a public API that loses nothing beyond the decided changes, held by a comparison of the .d.ts and a count of the tests. Read before changing what the move decided, or moving another package of code.
status: accepted
date: 2026-12-18
related: [docs/decisions/0031-code-in-layers.md, docs/decisions/0032-open-markets-and-languages.md, docs/decisions/0033-checks-as-parts.md, docs/decisions/0034-strings-of-the-kit.md, docs/decisions/0036-dates-and-times.md, docs/decisions/0037-money.md, docs/decisions/0038-react-i18next.md, docs/decisions/0039-languages.md, docs/decisions/0041-packages-built-by-tsc.md, docs/decisions/0044-rules-a-package-brings.md, docs/decisions/0056-framework-site.md]
---

# 0040. Values and i18n move with durations by Intl, the check of translations a release later, and nothing of their API lost

## Context

The code of values and of i18n moves from the repository the framework came from into this one, as `@verstat/values` and `@verstat/i18n`, for the release that brings the kit too ([0031](0031-code-in-layers.md)). On 2026-12-18 the agent described the move to the maintainer, with three points open:

1. what builds the packages, which was decided on its own ([0041](0041-packages-built-by-tsc.md));
2. the abbreviations of the units of a duration, one of the two tables that knew only Ukrainian, English and Russian, and would fail on another language ([0032](0032-open-markets-and-languages.md), [0034](0034-strings-of-the-kit.md));
3. whether the check of translations goes out with the first release of `@verstat/i18n`.

The rest of the description repeated what had been decided before. The maintainer agreed with the agent's recommendation on the second and the third point.

## Options

### Keep the table of abbreviations, and add a language to it when one is needed

- The text of a duration stays as it was.
- The framework keeps a table of its own of what is standardized: a language waits for its row, and any other language fails.

### `Intl.DurationFormat` for every language

- Every language that Node and the browsers know, with nothing to keep.
- The Ukrainian text changes. Checked in Node 24.14 ([0034](0034-strings-of-the-kit.md)); the browsers were not checked.

### The check of translations in the first release of `@verstat/i18n`

- A project gets the package with its check.
- The check has first to be laid out as parts with their documentation ([0033](0033-checks-as-parts.md)), and the first release, which the kit needs, would wait for it.

### The check of translations in the next release

- The first release doesn't wait.
- Until the next one, a project gets no check of translations from the framework.

## Decision

### A duration is written by `Intl.DurationFormat`, in every language

The table of abbreviations, `DURATION_UNIT_LABELS`, doesn't move: what is standardized is not made up again ([0032](0032-open-markets-and-languages.md)). `formatDurationHuman` writes a duration by `Intl.DurationFormat`, and `durationUnitLabels` keeps its signature and takes its labels from `Intl` for any language, where it refused every language outside the table ([0036](0036-dates-and-times.md)). It writes in the short style, so the Ukrainian text changes, "1 год і 30 хв" instead of "1 г 30 хв", and the English one, "1 hr, 30 min" instead of "1 h 30 m"; the Russian stays "1 ч 30 мин". The other table of three languages, the locales of `date-fns` for the calendar of the kit, opens when the kit is prepared; it went to `Intl` too ([0042](0042-the-kit-in-a-product.md)).

### The check of translations comes with the next release

The first release of `@verstat/i18n` goes out without the check of translations. The next release brings it, before the front end of a new product starts on the kit: the rule against text in the markup is assembled for the project from the parts the package gives ([0033](0033-checks-as-parts.md)). The framework's site, made here for each release, is the first to connect to it ([0056](0056-framework-site.md)).

The rules of translations go out with the first release, as the digest of the package, `AGENTS.md` ([0044](0044-rules-a-package-brings.md)): text for people only by the keys of a dictionary, a key in every language of the product's set at once, and a dictionary registered before it is used. With them go the rules of keys ([0038](0038-react-i18next.md)): keys in camelCase, the keys every module shares in the namespace `common`, and a key not repeated in another namespace (the maintainer, 2026-12-22).

Until the next release the rules have no check. Where the settings of the check live is decided when it is prepared: `verstat.config.json` of the method rejects keys it doesn't know. The repository the framework came from runs its own check until it connects the packages.

### Nothing of the public API is lost

The maintainer required that the move lose no functionality. Every name, signature and behavior of the public entries of the two packages stays as it was in the source, except the changes that were decided:

- **Not moved,** as nothing called them: `isWithinDays`, `tenantIsoToUtcIso` and `utcIsoToTenantIso` ([0031](0031-code-in-layers.md)).
- **Kept inside the package, out of its entry,** as only the package needs them: `diffDays`, `isoWeeksInYear` and `weekStartOfPlainDate` ([0031](0031-code-in-layers.md)).
- **No default time zone or language** in the functions of dates and money: the caller passes them ([0032](0032-open-markets-and-languages.md)).
- **Open codes instead of the closed lists of markets:** `SupportedCountry`, `SupportedCurrency` and `SupportedTimezone` are types of the codes of ISO 3166-1, ISO 4217 and IANA, checked against `Intl` by the new schemas `zCountryCode`, `zCurrencyCode` and `zTimeZone`; a product declares its set ([0032](0032-open-markets-and-languages.md)).
- **Money:** the digits of the fraction of a currency come from `Intl`, through an optional last `currency` of the functions of money; without it they keep two digits, and so does `zPrice` ([0037](0037-money.md)).
- **Durations** are written by `Intl.DurationFormat`, as above, and `formatDurationHuman` rounds a duration to whole seconds before it splits it into units (the maintainer, 2026-12-18): the old code rounded the seconds alone, so `PT1M59.6S` read as one minute and 60 seconds, where it now reads "2 min". A duration under half a second still reads as zero.
- **Languages are open:** `AppLanguage` stays, as the languages whose dictionaries the packages ship, and `LanguageCode` becomes a string; `setupI18n` refuses a declared code with a region or a script, which the closed list could not hold ([0039](0039-languages.md)).
- **The codes of errors:** `values` keeps the three codes its schemas stand on, `INVALID_DURATION`, `INVALID_WEEK` and `INVALID_MONEY`, in `ValueErrorCode`; the other codes go to `contract` ([0031](0031-code-in-layers.md)).

Where a decided change touches the API, the name and the signature stay and the implementation changes; where that can't be done, the change is the smallest one, reported as "before → after". Anything beyond the decided changes is a question to the maintainer, not a change of the move.

Two checks hold it:

- **A mechanical comparison of the API.** The sources of the old packages are built into `.d.ts` outside both repositories, and a script on the API of TypeScript walks the exports of each entry, follows the re-exports to their declarations, and prints each declaration without its comments. After the move, the same script reads the `.d.ts` of the new packages, and the difference has to be the decided changes and nothing else.
- **The tests counted before and after.** The tests move with their code, a file next to its file; every case stays, the rows of `it.each` included, and only the tests of what doesn't move are deleted. A test changes only where a decided change requires it.

## Consequences

- The Ukrainian and the English text of a duration change in every product that connects the packages and shows durations, and so do the labels that the duration picker of the kit takes from `durationUnitLabels`.
- A project on the first release of `@verstat/i18n` imports the digest of its rules, as it imports the digest of every package that has one ([packaging](../packaging.md)), and gets no check of translations: the check comes with the next release.
- A product that moves from the old code to the packages meets only the decided changes; anything else that differs is a defect of the move.

## History

- 2026-12-22: the rules of translations came forward to the first release of `@verstat/i18n`, as the digest of the package, with three rules ([0044](0044-rules-a-package-brings.md)). Until then this record put them into the release after the first, together with the check, as four: a key in every language at once, no text in the markup, keys in camelCase, and the shared keys in a common namespace.
- 2026-12-22: the maintainer added the three rules of keys to the digest, as the agent recommended: they say how the agent of a project writes keys in its product, and hold in any project. Until then this record left them out of the digest.
- 2026-12-22: the maintainer decided that the framework's site moves here without waiting for the check of translations, and connects to it first, as soon as it comes out ([0056](0056-framework-site.md)).
- 2026-12-25: the list of codes of `values` got a name of its own, `ValueErrorCode`, before `contract` is published ([0065](0065-moving-the-contract.md)). Until then it kept the name of the old kernel, `ValidationErrorCode`.
