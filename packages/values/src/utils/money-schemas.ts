import { z } from "zod";
import { DomainTag } from "../enums/domain-tag.js";
import { ValidationErrorCode } from "../enums/errors.js";
import type { Money } from "../types/money.js";
import { minorToMoney, moneyToMinor } from "./money.js";

// The zod schema of money, apart from the functions of `money.ts`: a bundler keeps the calls at the
// top of any module it takes something from, so a front end that only formats a price would bundle
// zod with it.

/**
 * The zod schema of a price (`Money`).
 *
 * Accepts `"800"`, `"800.5"`, `"800.00"`, and **gives out strictly the canonical form**: exactly
 * two digits after the point. The canonical form is not cosmetic here: the value is compared as a
 * string (the diff of a form, a comparison of state), so one value must have one notation,
 * otherwise `"800"` against `"800.00"` reads as an edit.
 *
 * Two digits whatever the currency, since a schema doesn't know it. Read with its currency,
 * `moneyToMinor(price, currency)`, a price is in that currency's minor units: `"800.00"` is 800 in
 * JPY.
 *
 * Negatives are rejected: this is the schema of a **price**. Refunds and discounts, if they appear,
 * get their own preset; the type `Money` itself allows a sign.
 *
 * The schema sets no upper bound: that is a property of a particular field.
 *
 * The tag `domain: "money"` is not decoration: in the JSON schema a price looks like
 * `{ type: "string" }` and can't be told from any text, so without the tag the derivation of a
 * control would draw it as a plain input (`DomainTag`).
 */
export const zPrice = z
	.string()
	// The message is a code, not a text: the issue of a `.refine` is always of the kind `custom`, so
	// its message is what carries the code to whoever turns the issues of zod into the details of an
	// error. The words for a person live in the dictionaries of the interface
	// (`validation.INVALID_MONEY`).
	.refine(
		(val) => moneyToMinor(val) !== null && !val.trimStart().startsWith("-"),
		ValidationErrorCode.InvalidMoney,
	)
	.transform((val) => minorToMoney(moneyToMinor(val) as number) as Money)
	.meta({ domain: DomainTag.Money });
