---
type: decision
description: Money is a decimal string in a canonical form — not a float, and not an integer of minor units on the wire — counted in minor units, with the digits of the fraction of a currency from Intl; the value holds no currency, which comes from its context; zPrice keeps two digits, and a schema for a currency with other digits comes when a market needs it. Read before adding an amount of money, a function of money or a currency.
status: accepted
date: 2026-08-02
related: [docs/decisions/0036-dates-and-times.md, docs/decisions/0032-open-markets-and-languages.md, docs/decisions/0031-code-in-layers.md, docs/decisions/0040-moving-values-and-i18n.md]
---

# 0037. Money is a decimal string, counted in minor units, with its currency from the context

## Context

In the repository the framework came from, a price lived like this:

| Layer | What it was | What was wrong with it |
|---|---|---|
| The database | `price REAL` | binary floating point |
| The model | `z.number().nonnegative()` | `12.999999` is a valid price |
| The wire and the front end | `number` | its unit declared nowhere |
| Display | the amount and the sign of one currency, written into the markup | the currency hard-coded |

Three defects, each independent of the others:

- **Precision.** `REAL` is a double of IEEE 754: `0.1 + 0.2` is `0.30000000000000004`, and `800 * 1.15` is `919.9999999999999`. The second is not abstract: a product planned to multiply a price by a fractional coefficient. That means tails in the totals, and sums that don't compare as equal.
- **The unit.** Is `price: 800` eight hundred of a currency, or eight hundred of its hundredths? The code of display implied the first, but nothing said so. A duration had the same defect before its unit went into its value ([0036](0036-dates-and-times.md)), and money was worse off: `durationMinutes` at least named its unit.
- **The currency.** The tenant had a currency, filled in and checked against a list, and it was ignored: the screens wrote the sign of one currency by hand, and a tenant in another currency would have seen that one. It is the error the standard of dates forbids — a value shown past its formatter ([0036](0036-dates-and-times.md)).

## Options

### Keep a number with a fraction, and limit its precision

- Nothing to migrate.
- It doesn't cure the main thing: floating point loses cents in addition and multiplication, whatever the validation.

### An integer of minor units everywhere, the wire included

- Exact arithmetic without parsing; the usual practice of the APIs of payments.
- Trivial sums in SQL.
- `80000` can't be told from eighty thousand of the currency in a dump, in a log or in a report, and an error of a hundred times is the most expensive error with money.
- Two rules for values of one kind: a duration is already a string.

### A decimal string on the wire and in the application, counted in minor units

- `"800.00"` can't be read as cents.
- Exact: the arithmetic counts in integer minor units.
- The same rule as a duration's: one rule for every type of value.
- Arithmetic needs parsing, `moneyToMinor`, rather than working on the value itself.

### A schema of a price that knows its currency

- A price in a currency of other than two digits would be checked by its own digits.
- A schema that takes a currency is more to build and to use, and no market needs it yet.

## Decision

A decimal string on the wire and in the application, counted in minor units, with its currency from the context.

1. **The type is `Money`, a branded string in a canonical form:** one value, one string. The input may be wider, such as `"800"` or `"800.5"`, and the canonical form is what comes out, `"800.00"`: the diff of a form compares strings, and would show an edit where `"800"` became `"800.00"`.
2. **The digits of the fraction are the currency's, from `Intl`:** two for the hryvnia and the tenge, none for the yen, three for the Kuwaiti dinar ([0032](0032-open-markets-and-languages.md)). The functions of money take the currency as their last argument, which is optional; without it they keep two digits.
3. **`zPrice` keeps its canonical form with two digits, and there is no schema of a price that knows its currency** (the maintainer, 2026-12-18): complexity comes only when it is needed. For a currency with another number of digits, the code passes `currency` to the functions of money. A schema for such a currency comes when a market needs it.
4. **Storage is private.** How a server keeps an amount is the business of its storage, by the rule of representations ([0036](0036-dates-and-times.md)): its form doesn't cross the boundary of the API, and `values` doesn't express it.
5. **An amount holds no currency.** The currency is the tenant's, declared once; repeating it next to every price would start a second source of truth, bound to agree with the first forever. Here money differs from a duration: the unit of a duration was a property of a field, and could drift apart between models, while the currency is a property of the tenant. A function of money gets it from its caller.

   The currency stays with the tenant and doesn't go to a location of it: a business with locations in two currencies is two tenants, and one business in two currencies is deliberately not supported. Such a business usually has its own clients, its own staff and another language, and a shared base is a risk there rather than a help. Until this was written down it was only implied, and the first business in two currencies would have read the silence as an oversight.
6. **Money is shown only through the formatter:** `formatMoney(value, { currency, locale })`, a pure function at the level of `formatDateInZone` ([0036](0036-dates-and-times.md)), on `Intl.NumberFormat`; the language has no default ([0032](0032-open-markets-and-languages.md)). A currency written into the markup is an error of the same kind as a date shown in the time zone of the device. The level of the interface, which takes the tenant's currency once, lives with the kit.
7. **Arithmetic goes through the functions:** `addMoney`, `subtractMoney`, `sumMoney` and `multiplyMoney`, which count in integer minor units, with `moneyToMinor` and `minorToMoney` between the string and the integer. A product is rounded half up, away from zero, the same on the front end and on the backend: two rules of rounding would split one price by a cent.
8. **The name of a field doesn't encode the unit:** `price`, not `priceMinor` or `priceUah` ([0036](0036-dates-and-times.md)).

## Consequences

- A cent is lost neither in storage, nor in addition, nor in multiplication by a coefficient.
- A tenant sees its own currency: display goes from the tenant's currency.
- A value reads the same at every level, in a dump and in a log too.
- Durations and money follow one rule of representations, not two.
- Arithmetic on a price needs a call of a function: it can't be done on the string, as the front end already works with dates.
- The precision of a multiplication is bounded by how the factor itself is represented: `1.005` as a double is `1.00499…`. That is a property of the factor, not of the price; an exact factor has to come as a fraction, not as a decimal.
- `zPrice` checks a price as if its currency had two digits. Until a market needs a schema of its own, the code that handles a currency of other digits passes `currency` to the functions of money.

## History

- 2026-08-02: made in the repository the framework came from, as the first type after durations to follow the rule of representations. The scale of the minor units was fixed there at two digits rather than taken from the currency, and that was the decision until 2026-12-18: right for the hryvnia, the euro, the dollar and the złoty, while the yen, with none, and the Bahraini dinar, with three, would have needed a table of the digits of each currency. With one currency in the closed list, such a table would have been code without a consumer, and the record named when to revisit it: a currency of another scale added to the list.
- 2026-08-14: the currency stays the tenant's, not a location's, written down with the decision on several locations of a tenant.
- 2026-12-18: moved to the framework with the code of values ([0040](0040-moving-values-and-i18n.md)). With markets open ([0032](0032-open-markets-and-languages.md)), the digits of a currency come from `Intl`, through the optional last `currency` of the functions of money; `zPrice` keeps two digits, and no schema of a price knows its currency. `formatMoney` lost its default language, `uk`. What the record said of the code of a server — the columns of storage, their migration and their type in PostgreSQL — is left out, and so is the hook of formatting of the interface, which lives with the kit.
