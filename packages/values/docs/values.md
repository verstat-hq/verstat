---
type: module
description: What @verstat/values gives and how a project uses it — dates, moments and times of day in a time zone, ISO weeks and months, semantic periods, durations, money, phone numbers, colors, weights and the codes of markets, each with its zod schema, and the functions that count and format them. Read before you write code that stores, checks, counts or shows such a value.
related: [node_modules/@verstat/values/docs/install.md]
---

# @verstat/values

The value types of Verstat. A value has one representation on every path — in the code of a server, on the wire, in the state of a front end and in a log — and that representation says what it is: a calendar date is never confused with a moment, and an amount of money is never a float. Each type comes with the zod schema that checks it and gives its canonical form, and with the functions that count and format it. The same code runs on a server and in a browser.

The package knows no market: the time zone, the language and the currency always come from the caller, from the tenant or the user the values belong to.

## The boundary of the package

- It gives the values of any application: a type, its schema, and the functions that count, check and format it.
- It never holds the meaning of a product, such as its statuses or its own list of countries, nor a tenant, a session, a request to a server or anything of an interface. The product keeps those in its own code, and passes the time zone, the language and the currency to the functions.

## Running

There is nothing to run: a project imports the package, `import { … } from "@verstat/values"`. It is installed by `node_modules/@verstat/values/docs/install.md`.

## Interface

### Brands

The types of dates, durations and money are branded strings: a plain `string` is not assignable to them, so a value reaches them only through its schema, or through its `to…` function where the code has already checked it. A function that takes a value also takes a plain `string`, so that a value read from anywhere can be passed on.

```ts
import { type PlainDate, toPlainDate, zPlainDate } from "@verstat/values";

const birthday: PlainDate = zPlainDate.parse("2026-07-23");
const today = toPlainDate(row.day); // the database already checked it
```

Keep the brand at the boundaries of your code: a field typed `string` where a `PlainDate` goes loses what the value is.

### Dates and time

| Type | What it is | Example | Schema |
|---|---|---|---|
| `PlainDate` | a calendar day, without time | `"2026-07-23"` | `zPlainDate` |
| `IsoDateTime` | a moment, ISO 8601 with `Z` or an offset | `"2026-07-23T11:30:00.000Z"` | `zIsoDateTime` |
| `TimeString` | a time of day, `HH:mm` or `HH:mm:ss` | `"14:30"` | `zTimeString` |
| `IsoWeek` | an ISO week, Monday to Sunday | `"2026-W38"` | `zIsoWeek` |
| `PlainMonth` | a calendar month | `"2026-07"` | `zPlainMonth` |

- A moment is stored and sent in UTC, and turned into the calendar of a time zone only to be shown or entered. The time zone is an IANA name, such as `"Europe/Kyiv"`, and every function that needs one takes it:
  - `zonedWallTimeToUtc(date, time, timeZone)` — the moment of a date and a time of day in a time zone, with summer time taken into account;
  - `utcToZonedParts(moment, timeZone)` — the date and the time of day of a moment in a time zone;
  - `startOfDayUtc(date, timeZone)`, `endOfDayUtc(date, timeZone)` — the first and the last millisecond of a day, and `dayRangeToUtc(from, to, timeZone)` — a range of days as the moments a query needs;
  - `todayInZone(timeZone)` — today in a time zone, not on the user's device.
- A date is shown in the time zone it belongs to: `toLocaleString`, `toLocaleDateString`, `toLocaleTimeString` and `getTimezoneOffset` take the device's instead, whatever zone the application sets. The package gives a plugin of Biome that makes them an error in the code of applications: `node_modules/@verstat/values/docs/device-time-zone.md`.
- Days, weeks and months are counted on the calendar, not on moments: `addDaysToPlainDate`, `monthOfPlainDate`, `addMonthsToPlainMonth`, `plainMonthsBetween`, `isoWeekStart`, `isoWeekOfPlainDate`, `addIsoWeeks`, `diffIsoWeeks`, `isoWeeksBetween`, `isIsoWeek`. A week starts on Monday: `WEEK_STARTS_ON`.
- `formatDateInZone(value, { timeZone, locale, preset })` writes a date, a moment or a time of day for a person, with `Intl`; the presets are `"shortDate"`, `"mediumDate"`, `"fullDate"`, `"shortTime"`, `"dateTime"` (the default), `"dayTime"` and `"relative"`. `formatTimeHHmm` cuts the seconds off a time of day.

### Semantic periods

A period written by its meaning, such as "this week" or "the last 30 days", instead of dates, which freeze: `SemanticPeriod`, the order of a list to choose from `SEMANTIC_PERIODS`, the schema `zSemanticPeriod` and `isSemanticPeriod`. Keep the key, and turn it into dates when a query goes:

- `semanticPeriodDays(period, today)` — the first and the last day, both included;
- `semanticPeriodToUtc(period, timeZone)` — the moments of a query, from today in that time zone.

"This …" is the whole period, not up to today; "the last N days" are N days including today; quarters are those of the calendar.

### Durations

An `IsoDuration` is an ISO 8601 duration, such as `"PT1H30M"`: the unit is in the value. `zIsoDuration` accepts more forms, such as `"PT90M"` or `"P1D"`, and gives the canonical one, `"PT1H30M"`; a day counts as 24 hours. `isoDurationToMs` and `msToIsoDuration` convert it to milliseconds and back, for arithmetic.

`formatDurationHuman(value, locale)` writes it for a person in any language, with `Intl.DurationFormat`: `"1 hr, 30 min"` in English, `"1 год і 30 хв"` in Ukrainian. It rounds the whole duration to seconds before it splits it into units, so `"PT1M59.6S"` reads as `"2 min"`; under half a second reads as zero, `"0 min"`, as does an invalid or missing value. `durationUnitLabels(locale)` gives the short names of the units in that language, for a control that writes the units itself. A malformed language code throws `RangeError`.

### Money

`Money` is a decimal string, such as `"800.50"`, never a float: `0.1 + 0.2` is not `0.3` in binary floating point. A value has no currency of its own: the currency comes from its context, such as the tenant.

- `zPrice` checks a price: a non-negative decimal, given in the canonical form with two fraction digits, `"800"` → `"800.00"`. A value that is not one fails with the code `INVALID_MONEY`.
- `moneyToMinor` and `minorToMoney` convert to whole minor units and back; `addMoney`, `subtractMoney`, `sumMoney` and `multiplyMoney` count in them, so no fraction is lost, and give `null` for an argument that is not money. `multiplyMoney` rounds half away from zero.
- Each of them takes the currency as an optional last argument, an ISO 4217 code: the number of its fraction digits comes from `Intl`, 0 for the yen, 3 for the Kuwaiti dinar. Without it, they count in two digits.
- `formatMoney(value, { currency, locale })` writes it for a person with `Intl.NumberFormat` and the digits of the currency, such as `"800,50 ₴"`. A value that is not money shows as zero.

A limit: `zPrice` doesn't know the currency, and its canonical form always has two fraction digits. For a currency with another number of digits, pass the currency to the functions above. There is no schema for a price in such a currency.

With a currency, an amount may have more fraction digits than the currency only when they are zeros, so that the two-digit form of `zPrice` reads in any currency: `moneyToMinor("800.00", "JPY")` is `800`, and `moneyToMinor("800.50", "JPY")` is `null`. A code that `Intl` doesn't take as a currency throws `RangeError`. Don't pass these functions to `map` as they are: the index would come as the currency. Write `values.map((value) => moneyToMinor(value))`.

```ts
addMoney("800.50", "199.50"); // "1000.00"
multiplyMoney("800.50", 1.5); // "1200.75"
minorToMoney(80000, "JPY"); // "80000"
formatMoney("800.50", { currency: "EUR", locale: "en" }); // "€800.50"
```

### Phone numbers, colors and weights

- `zPhoneNumber` — an optional `+` and 7 to 15 digits, without spaces or brackets; formatting by country is a matter of the control.
- `zHexColor` — `#` and six hexadecimal digits.
- `zWeightKg` — a positive number of kilograms; the unit is in the name.

### Countries, currencies and time zones

Their codes are open: `SupportedCountry` is an ISO 3166-1 alpha-2 code, such as `"UA"`; `SupportedCurrency` an ISO 4217 code, such as `"UAH"`; `SupportedTimezone` an IANA time zone, such as `"Europe/Kyiv"`. The schemas `zCountryCode`, `zCurrencyCode` and `zTimeZone` check a code against `Intl`: a country `Intl` has a name for, a currency it knows, a time zone it accepts. A code in the wrong form fails as a pattern does, `invalid_format`; a code `Intl` doesn't know fails as a value outside an enum does, `invalid_value`.

`Intl` decides, and it knows more than the countries and currencies in use: it names regions such as `EU`, accepts withdrawn currencies and ignores the case of a time zone. The set a product supports is its own: it narrows a schema with its own enum.

```ts
import { zCurrencyCode } from "@verstat/values";
import { z } from "zod";

const zProductCurrency = zCurrencyCode.pipe(z.enum(["UAH", "KZT"]));
```

### No value

`EMPTY_MARK` is the dash, `"—"`, that stands where a value isn't there: a field that isn't filled in, a link to nothing. Show it, and don't leave the line out: a line that is gone may also mean that it is hidden from the reader. "No" and zero are values, and are written as they are.

### Tags and codes

- Each schema of a value that is a plain string or number to JSON Schema carries `DomainTag` in `.meta({ domain })`: `money`, `duration`, `phone`, `weightKg`, `color`. An interface that draws its controls from a JSON Schema tells them apart by it.
- `ValueErrorCode` holds the codes the schemas give as the message of their own checks: `INVALID_DURATION`, `INVALID_WEEK`, `INVALID_MONEY`. A value in the wrong form fails as a pattern does, with zod's `invalid_format`. Map the codes to the words of the interface in the dictionaries, such as `validation.INVALID_MONEY`.
