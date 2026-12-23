---
type: decision
description: Dates and times are split by meaning into six types — a moment, a calendar date, a time of day, a duration, an ISO week and a month — each a branded string, written the same in ISO 8601 on the wire and in an application; moments are in UTC, and the tenant's time zone, which the caller passes, enters only at input, at display and in the arithmetic of the calendar; with ranges of days, semantic periods, the first day of the week, durations and two levels of formatting. Read before adding a type or a function of dates and times, or showing a date or a time.
status: accepted
date: 2026-07-23
related: [docs/decisions/0031-code-in-layers.md, docs/decisions/0032-open-markets-and-languages.md, docs/decisions/0033-checks-as-parts.md, docs/decisions/0035-kit-before-its-first-release.md, docs/decisions/0037-money.md, docs/decisions/0040-moving-values-and-i18n.md, docs/decisions/0042-the-kit-in-a-product.md]
---

# 0036. Dates and times are typed by their meaning, written in ISO 8601, and meet the tenant's time zone only at the edges

## Context

The products built on Verstat are platforms of many tenants. A business works in the time zone of its place, such as `Europe/Kyiv`, while its clients and its staff open the application from devices in other zones. In the repository the framework came from, there was no single standard of dates through the front end, the backend, the database, the contract of the API and the controls of the interface, and without one four things went wrong or threatened to:

1. A calendar date, such as a date of birth, shifted by a day on saving, when the local time of a device was converted to UTC.
2. Time zones were confused when a time was chosen: a client or an employee saw the time of their device instead of the time of the business.
3. Ranges of dates were slow to search and filter in a database.
4. The changes of daylight saving time.

## Options

### Local ISO strings, with no classes by meaning

- Readable in the logs of the API.
- A date shifts when a time zone changes.
- Ranges are selected and filtered by strings in SQL, slowly.
- The hours of a change of daylight saving time go wrong.

### Every date as milliseconds of Unix time, with no classes by meaning

- One simple type in the database.
- Unfit for a calendar date: a date of birth, `2020-05-15`, becomes a moment, and its day shifts with the time zone of the device.
- Unfit for a time of day, `"09:00"`, which belongs to no date.

### Types by meaning, branded, in ISO 8601 on the wire, shown in the tenant's time zone

- Each value falls into one of a few types, and the compiler of TypeScript catches a type of date passed where another is expected, at no cost at run time and with no trouble in JSON.
- A server works strictly in UTC.
- The interface shows a moment in the time zone of the tenant, whatever the time zone of the device.
- A calendar date can't shift by a day.

### Classes instead of branded strings

- A class, such as `class PlainDate`, carries its methods with it.
- It breaks on serialization to JSON over HTTP, and has to be rebuilt from the string at every boundary. A branded type is a plain string at run time: it is serialized as it is, weighs nothing in a bundle, and is checked by zod.

### Moments in the tenant's offset inside an application, converted by an adapter at the API

- A string shows the time of the business: `"2026-05-10T13:00:00.000+03:00"` rather than `"2026-05-10T10:00:00.000Z"`.
- The two strings are one moment: they give the same `Date`, the same comparisons and the same differences. The offset is how a string is presented, not data, so the conversion between the forms changed nothing but the look of the string.
- It doesn't prevent the error it was brought in to prevent. The time of the device shown instead of the business's comes from `new Date(x).getDate()` and `new Date(x).toLocaleString()`, which behave the same whatever the form of the string: a `Date` doesn't remember the offset of the string it came from. Only a formatter with an explicit time zone prevents it.

### A duration as a number of minutes, its unit in the name of the field

- Arithmetic needs no parsing.
- The unit lives in the name, `durationMinutes`, so the field next to it may be `durationSeconds`, and nothing but discipline keeps the units of the models from drifting apart. While a duration was allowed both forms, the place of the conversion between them was not defined.

### A week as its Monday, a month as its first day

- No new type: both are a `PlainDate`.
- A year later, such a value can't be told by its type from a real day: the same substitution that separates `PlainDate` from `IsoDateTime`. In one product it had already cost data: a month written as its first day took the place of the real dates that the source records held.

### A period of a filter written as its dates

- Nothing to compute: the dates are there.
- The dates freeze: "the last 7 days" saved a week ago show the week before.

## Decision

Types by meaning, branded, in ISO 8601 on the wire and in an application, with moments in UTC and the tenant's time zone at the edges.

### Six types, each a branded string

| Meaning | Type | Form | Example |
|---|---|---|---|
| A moment | `IsoDateTime` | ISO 8601 with a zone, kept in UTC | `"2026-07-23T11:30:00.000Z"` |
| A calendar date | `PlainDate` | `YYYY-MM-DD` | `"2026-07-23"` |
| A time of day | `TimeString` | `HH:mm` or `HH:mm:ss` | `"09:00"` |
| A duration | `IsoDuration` | an ISO 8601 duration, canonical `PT[nH][nM][nS]` | `"PT1H30M"` |
| An ISO week | `IsoWeek` | `YYYY-Www`, weeks 01–53, Monday to Sunday | `"2026-W38"` |
| A calendar month | `PlainMonth` | `YYYY-MM` | `"2026-07"` |

A value is the same string all the way: in the contract of the API, in the state of an application, in a local cache, in the value of a form, and at the input and the output of a control. The type is chosen by the meaning of a value — the moment a record was created or an event starts, a date of birth or the date a price takes effect, the hours a business opens and closes, how long a service lasts, the week of a weekly schedule, the month of a monthly record — and not by a field that happens to exist somewhere.

A brand is not widened to `string` in the interface and in the code of a product: a control, and a function of a product that takes a value of one of these types, is typed by the brand and `null` — `value?: PlainDate | null`, not `PlainDate | string | null`. Widened, a signature drops the protection the brand exists for: the compiler no longer tells `"2026-07-23"` from `"2026-07-23T14:30:00.000Z"`, and a `Date` in such a signature brings in the time zone of the device. When `| string | Date` was taken out of the pickers of the kit, the compiler at once found a real error inside the kit: `DateTimeRangePicker` passed a `Date` to the `minDate` of the `DatePicker` inside it. A value from a source without types — free input, `localStorage`, a parameter of a URL — gets its brand explicitly, from a constructor (`toPlainDate`, `toIsoDateTime`, `toTimeString`, `toIsoDuration`, `toIsoWeek`, `toPlainMonth`) or from a schema of zod (`zPlainDate` and the others), which turns a valid string into its type. A cast in one line at the source is better than a hole in a signature.

The functions of `values` itself take a plain `string` beside the brand, as they did before the move, such as `addDaysToPlainDate(plainDate: PlainDate | string, days)` and `formatDurationHuman(isoDuration: IsoDuration | string | null | undefined, locale)`: the move changes no signature beyond what was decided ([0040](0040-moving-values-and-i18n.md)). Narrowing them would be a breaking release of its own, and none is planned.

### Moments are in UTC, and the tenant's time zone is at the edges

- A server computes every moment in UTC, and a moment keeps its canonical UTC form, `…Z`, all the way: in the database, on the wire, in the state of an application and in its cache. There is no conversion between the layers.
- A schema accepts a moment in any form that names its zone, `Z` or an offset, and refuses a string without one: `zIsoDateTime`.
- The time zone is the tenant's: one for the tenant, an IANA name, `SupportedTimezone`, checked by `zTimeZone` ([0032](0032-open-markets-and-languages.md)). It is not one for each location of a tenant: a business with locations in two zones is two tenants, as with its currency ([0037](0037-money.md)). This is written down because it had been only implied: a location has an address, and a zone at the address looks natural until a conversion has to ask whose zone to take.
- The zone takes part at exactly two edges: at input, where the wall time of the business becomes a moment, `zonedWallTimeToUtc`; and at display, where a moment becomes a string, `formatDateInZone`. And in the arithmetic of the calendar: `todayInZone` gives today's date in the zone, not in UTC, by which at 01:00 in Kyiv it is still yesterday; `utcToZonedParts` takes a moment apart into a date and a time of day in the zone. A zone is counted by `TZDate` of `@date-fns/tz`, which handles the changes of daylight saving time.
- **A zone that is set is the one everything is in; where none is set, the zone is the device's** (the maintainer, 2026-12-23). Under a zone that the application or a control sets, the time of the device is used nowhere: not in a text, nor in the today of a calendar, the month it opens on or the days a control allows. An application that sets no zone works in the zone of the device, as a tool one person uses for themselves does: the level of the interface, below, takes it from `Intl`.
- No function of `values` has a default time zone, the device's included: the caller passes it ([0032](0032-open-markets-and-languages.md)).
- A date or a time is never shown past the formatter: `toLocaleString`, `toLocaleDateString`, `toLocaleTimeString` and `getTimezoneOffset` use the zone of the device whatever zone is set. In the repository the framework came from, a plugin of Biome made such a call in an application an error, so that the ban was held by a check rather than by agreement. `@verstat/values` gives that plugin to projects, and the agent of a project turns it on for the code of its applications, not for a package that implements a formatter ([0033](0033-checks-as-parts.md)).

### Ranges of days

A range of calendar days becomes a pair of moments: from 00:00:00.000 of its first day to 23:59:59.999 of its last, both in the tenant's time zone — `startOfDayUtc`, `endOfDayUtc`, and `dayRangeToUtc` for the pair. A server selects records and reports by the pair, both bounds included. A change of the clock doesn't move the bounds, since they are counted from days, not from hours.

### Durations

- **A duration is `IsoDuration`,** the canonical string of an ISO 8601 duration, all the way above storage. Its unit is in the value itself, so there is no place to read it in the wrong unit.
- **A compact form is private to storage.** A server may keep a duration as an integer of milliseconds; that form doesn't cross the boundary of the API, and `values` doesn't express it. The conversion is in one place, at storage, and nowhere above it: not at the boundary of a control either.
- **The name of a field doesn't encode the unit:** `duration`, not `durationMinutes`. The unit is a property of the type, declared once.
- **The canonical form is required:** one value, one string — `PT[nH][nM][nS]`, zero as `PT0S`, and milliseconds as a fraction of a second, `PT1.5S`. The input may be wider — `PT90M`, `P1D`, any case — and `zIsoDuration` brings it to the canonical form. Without that, the diff of a form, which compares strings, would show an edit where `PT90M` became `PT1H30M`.
- **A day is 24 hours.** The type has no meaning of the calendar, such as "the same hour the next day" or "a month": that belongs to shifts of the calendar, not to a duration. A reminder a day before, or a subscription for a month, will get a type of its own, as `PlainDate` is kept apart from `IsoDateTime` for the same reason.
- **Arithmetic goes through milliseconds.** `isoDurationToMs` parses a duration into milliseconds, the unit of arithmetic and of storage, and gives `null` on a wrong format rather than zero, which would pass garbage off as a duration of nothing; `msToIsoDuration` builds the canonical form back. A sum of durations, a grid of slots or a sort by length never compares the strings: `"PT9M"` sorts after `"PT10M"`.
- **A duration is written for a person by `Intl.DurationFormat`,** in any language: `formatDurationHuman` ([0040](0040-moving-values-and-i18n.md)).

The rule behind durations holds for any type of value: the contract of the API and the state of an application speak in representations that describe themselves, and a compact or optimized representation is the private business of storage, which doesn't cross the boundary of the API. So a field of a form has no conversion between its value and its control. If a control does need another representation — a widget of another library that can't be rewritten — the conversion is declared once, at the boundary of that widget, not at every field. Money was the next type to follow the rule ([0037](0037-money.md)).

### ISO weeks and months

- **They live in `values`, with the other types of dates,** not in the domain of a product: a week and a month hold nothing of a product. One product kept its month in its own domain, and another first put its week into its own, by the argument "don't change the framework for its first consumer"; the maintainer decided on 2026-09-15 to put both into the package of the framework, and the first consumer is no argument ([0031](0031-code-in-layers.md)).
- **They have no time zone,** as a `PlainDate` has none.
- **Their order is the order of their strings.** The width is fixed and the zeros lead, so the order of the strings is the order of the calendar: sorting and comparing bounds work on the strings, in SQL too.
- **A week is refused for one of two reasons, a month for one.** `zIsoWeek` tells them apart, as a calendar date does: a week written wrong is `INVALID_FORMAT`, and the 53rd week of a year that has none, such as `2027-W53`, is `INVALID_WEEK`. They are fixed differently: one was written wrong, the other is a week that won't come. `zPlainMonth` has one refusal, `INVALID_FORMAT`: a month written by the pattern always exists.
- **Their arithmetic is on the numbers of the year, the week and the month,** not on a `Date`: they have no hour and no zone, and a conversion to a moment would bring a shift of a day that they can't have. `isoWeekStart` gives the Monday of a week — for `2026-W01`, 2025-12-29 — and its Sunday is six days later. `isoWeekOfPlainDate` gives the week of a day, and the year of a week is the year of its Thursday, so 2027-01-03 is in `2026-W53`. `diffIsoWeeks`, `addIsoWeeks` and `isoWeeksBetween` count by Mondays rather than by the numbers, so `2027-W01` follows `2026-W53`; `isIsoWeek` tells whether a week exists. `monthOfPlainDate`, `addMonthsToPlainMonth` and `plainMonthsBetween` do the same for months. The current week or month is derived from today in the tenant's zone, as `monthOfPlainDate(todayInZone(timeZone))`, and stays derived: the month of a monthly record is chosen by a person, not by the calendar.
- **The control of a field is the application's.** JSON Schema has no standard `format` for a week or a month, their schemas carry no tag of `domain`, and the kit has no picker of either: one product draws a month as a list, another takes the week of its schedule only through its API and shows a week as its days, Monday to Sunday. A common control, when one is needed, will bring a tag, as a duration has.

### Semantic periods

A period of a filter is held by its meaning — "this week", "the last 30 days", "the previous year" — and becomes dates when it is used. The model was an earlier project of the maintainer, which also held a period by its key; what it got wrong is not repeated: its week started by the language of the interface, on Sunday in English; "the last 7 days" gave 8 days; "the last 30" and "the last 90" were moments back from now rather than days; the dates of its picker followed the clock of the device; and a personal setting of a user shifted the day. The maintainer decided on 2026-10-05:

1. **A period lives only in the interface.** A server doesn't know it and gets a pair of dates. It is not a seventh type of date: neither the API nor a database has it.
2. **It is kept as its key, and becomes dates when it is called, in the tenant's time zone,** not by the clock of the device.
3. **Fourteen keys, `SemanticPeriod`,** in snake_case and stable, since a renamed key breaks what was saved: `today`, `yesterday`, `last_2_days`, `this_week`, `previous_week`, `last_7_days`, `this_month`, `previous_month`, `last_30_days`, `this_quarter`, `previous_quarter`, `last_90_days`, `this_year`, `previous_year`. `zSemanticPeriod` refuses a key it doesn't know.
4. **The bounds.** A period is a pair of calendar days counted from today in the tenant's zone, `semanticPeriodDays`, and `dayRangeToUtc` turns the pair into moments; `semanticPeriodToUtc` does both.
   - "This …" is the whole period, not up to today: this week runs from Monday 00:00 to Sunday 23:59:59.999, and so do a month, a quarter and a year.
   - "Previous …" is the whole period before it.
   - "The last N days" are N calendar days, today included, for any N.
   - The quarters are those of the calendar: January to March, April to June, July to September, October to December.

   On Wednesday, 2026-10-07: this week is 10-05 to 10-11, the last 7 days are 10-01 to 10-07, the last 30 days 09-08 to 10-07, and the previous quarter 07-01 to 09-30.
5. **The first day of the week is Monday, fixed explicitly:** the constant `WEEK_STARTS_ON`, not the language of the interface or a locale. A week belongs to a country, not to a language: in English it starts on Sunday, and switching the interface to English would move both the calendar and "this week". If another first day is needed, an explicit setting will come. The constant is one: the calendar of the kit is laid out by it, and the periods are counted by it. An ISO week starts on Monday by its standard, and doesn't depend on it. The kit's other formats of one market open the same way, when another market needs them ([0035](0035-kit-before-its-first-release.md)).
6. **No shift of the start of a day:** a day runs from 00:00 to 23:59:59.999 in the tenant's zone.
7. **The place.** The type, its list, its schema and its functions are in `values`, the one package that both the kit and the screens of a tenant reach, since the kit doesn't depend on the screens. The hook of the screens and the picker of the kit live with them.
8. **The picker of the kit** holds either the key of a period or a pair of dates; editing a date or a time after a period was chosen turns the key into the pair. Its field shows the name of the period and its dates, and a period that doesn't fit the limits of the picker is not offered.

### Two levels of formatting

- **A pure function,** `formatDateInZone(value, { timeZone, locale, preset })`, depends on neither React nor a browser. A server uses it for its messages, documents and mail, and the interface uses it as its engine. Its presets, shown here in English as Node 24.14 writes them: `shortDate` "07/15/2026", `mediumDate` "Jul 15, 2026", `fullDate` "July 15, 2026", `shortTime` "15:30", `dateTime`, the default, "Jul 15, 2026, 15:30", `dayTime` "Wed 15:30", and `relative`, "in 2 hours" or "2 hours ago". The time zone and the language have no defaults: the caller passes them ([0032](0032-open-markets-and-languages.md)).
- **The level of the interface** takes the tenant's time zone and the user's language once, so that a component doesn't pass them to every call. It lives with the kit: `DateFormatterProvider` and `useDateFormatter`. Its zone is the nearest one set above a component, and the device's when none is; a control with a zone of its own, `timeZone`, passes it to everything in its panel ([0042](0042-the-kit-in-a-product.md)).

## Consequences

- The compiler catches an `IsoDateTime` passed to a function of a `PlainDate`: the error fails the build.
- A calendar date no longer shifts by a day, and a time is chosen in the time zone of the business.
- The types cost nothing at run time.
- A raw string has to go through a schema of zod or the constructor of its type before it is used.
- A duration in an application is a string, so its arithmetic goes through `isoDurationToMs`, as the arithmetic of moments goes through `Date`.
- Where a collection turns a period into dates, in its manager or in a hook of its data, is left to the design of collections.

## History

- 2026-07-23: made in the repository the framework came from, with four types: a moment, a calendar date, a time of day and a duration. The front end was to keep moments in the tenant's offset, which an adapter of the API client converted both ways, `utcIsoToTenantIso` and `tenantIsoToUtcIso`; a duration was minutes in storage, and minutes or an ISO duration on the wire.
- 2026-07-27: the adapter cancelled: moments in UTC all the way, and the tenant's time zone only at input, at display and in the arithmetic of the calendar; a date shown past the formatter became an error of the build.
- 2026-08-02: a duration became `IsoDuration` all the way above storage, with its compact form private to storage; the rule of representations for any type; and a brand not widened to `string`.
- 2026-08-14: the time zone stays the tenant's, not a location's, written down with the decision on several locations of a tenant.
- 2026-09-15: ISO weeks and months, `IsoWeek` and `PlainMonth`, with their functions. `diffIsoWeeks` came on 2026-09-17, `addIsoWeeks` and `isoWeeksBetween` on 2026-10-02.
- 2026-09-17: the abbreviations of the units of a duration became a table for each language of the framework, which refused another language, with the decision on languages ([0039](0039-languages.md)).
- 2026-10-05: semantic periods and the first day of the week.
- 2026-12-18: moved to the framework with the code of values ([0040](0040-moving-values-and-i18n.md)). The functions of dates and their formatter lost their defaults of a time zone, `Europe/Kyiv`, and of a language, `uk` ([0032](0032-open-markets-and-languages.md)). `isWithinDays`, `tenantIsoToUtcIso` and `utcIsoToTenantIso`, which nothing called, didn't move: with the last two went what was left of the adapter cancelled on 2026-07-27. `diffDays`, `isoWeeksInYear` and `weekStartOfPlainDate` stay inside the package, out of its entry ([0031](0031-code-in-layers.md)). A duration is written by `Intl.DurationFormat` instead of the table of abbreviations, so its Ukrainian text changed from "1 г 30 хв" to "1 год і 30 хв". What the record said of the code of a server and of an API client — the columns of storage and their types in PostgreSQL, and the adapter — is left out; of the level of formatting of the interface, which lives with the kit, only its purpose is kept. The rule that a brand is not widened to `string` was narrowed to the interface and the code of a product: it named any function, and the functions of the package itself took a `string` beside the brand before the move, as they do after it. The plugin of Biome against the time zone of the device moved into `@verstat/values`, and a project turns it on itself ([0033](0033-checks-as-parts.md)).
- 2026-12-23: the maintainer decided that where no zone is set, the zone is the device's. Until then this record said that the time of a device is used nowhere, and the level of the interface refused to work without a zone. The same check of the kit found places that took the device's time under a zone that was set, against this record: they are fixed with it ([0035](0035-kit-before-its-first-release.md)).
