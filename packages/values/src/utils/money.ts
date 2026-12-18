import { z } from "zod";
import { DomainTag } from "../enums/domain-tag.js";
import { ValidationErrorCode } from "../enums/errors.js";
import type { Money } from "../types/money.js";
import type { SupportedCurrency } from "./markets.js";

/**
 * The scale of minor units without a currency: two digits after the point.
 *
 * Two digits are the canonical form of `zPrice`, which knows no currency, and of every function
 * here called without one. Given a currency, a function takes that currency's own number of digits
 * from `Intl` (`minorScale`): UAH, EUR and USD have 2, JPY 0, KWD 3, CLF 4.
 */
const MINOR_SCALE = 2;

/**
 * Accepted: a whole number or a decimal, signed or not. How many digits may follow the point is for
 * the scale to decide (`moneyToMinor`).
 */
const MONEY_INPUT_RE = /^(-?)(\d+)(?:\.(\d+))?$/;

/** The scale of each currency asked for so far. */
const minorScales = new Map<SupportedCurrency, number>();

/**
 * The scale of minor units: `MINOR_SCALE` without a currency, the currency's own digits with one.
 * A currency code that `Intl` rejects throws its `RangeError`.
 */
function minorScale(currency: SupportedCurrency | undefined): number {
	if (currency === undefined) {
		return MINOR_SCALE;
	}
	let scale = minorScales.get(currency);
	if (scale === undefined) {
		// `Intl` always resolves the digits of a currency; only the type allows them to be absent.
		scale =
			new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions()
				.maximumFractionDigits ?? MINOR_SCALE;
		minorScales.set(currency, scale);
	}
	return scale;
}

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

/**
 * Parses a money string into an integer number of minor units.
 *
 * Without a currency, the scale is two digits, and the fraction may have no more than two. With a
 * currency, the scale is that currency's own (UAH 2, JPY 0, KWD 3), and the fraction may go past it
 * only with zeros: `"800.00"`, the canonical form of `zPrice`, is 800 in JPY, while `"800.50"` in
 * JPY is `null`. A currency code that `Intl` rejects throws its `RangeError`.
 *
 * The parsing is in integers, not `Number(val) * 100`: the latter gives 80229.99999999999 for
 * `"802.30"`, an error exactly where money is kept in a string to avoid one.
 *
 * An invalid format gives `null`, not zero: quietly masking garbage with zero turns it into a price
 * of zero instead of a validation error.
 */
export function moneyToMinor(
	money: Money | string | null | undefined,
	currency?: SupportedCurrency,
): number | null {
	const scale = minorScale(currency);
	if (!money || typeof money !== "string") {
		return null;
	}

	const match = MONEY_INPUT_RE.exec(money.trim());
	if (!match) {
		return null;
	}

	const [, minus, wholeDigits = "", fractionDigits = ""] = match;
	// Past the scale: no digit at all without a currency, as it always was; only zeros with one.
	const extra = fractionDigits.slice(scale);
	if (extra && (currency === undefined || /[^0]/.test(extra))) {
		return null;
	}

	const sign = minus === "-" ? -1 : 1;
	const whole = Number.parseInt(wholeDigits, 10);
	const fraction =
		scale > 0 ? Number.parseInt(fractionDigits.slice(0, scale).padEnd(scale, "0"), 10) : 0;

	return sign * (whole * 10 ** scale + fraction);
}

/**
 * Assembles minor units into a **canonical** money string: exactly two digits after the point
 * without a currency (`80000` → `"800.00"`, `0` → `"0.00"`), and exactly the currency's own digits
 * with one (`800` → `"800"` in JPY, `1234` → `"1.234"` in KWD). A currency code that `Intl` rejects
 * throws its `RangeError`.
 *
 * Returns `null` on null, undefined, NaN or a fractional input: minor units are integers by
 * definition, and a fraction means that arithmetic lost precision somewhere.
 */
export function minorToMoney(
	minor: number | null | undefined,
	currency?: SupportedCurrency,
): Money | null {
	const scale = minorScale(currency);
	if (minor === null || minor === undefined || !Number.isInteger(minor)) {
		return null;
	}

	const factor = 10 ** scale;
	const sign = minor < 0 ? "-" : "";
	const abs = Math.abs(minor);
	const whole = Math.floor(abs / factor);
	if (scale === 0) {
		return `${sign}${whole}` as Money;
	}
	const fraction = String(abs % factor).padStart(scale, "0");

	return `${sign}${whole}.${fraction}` as Money;
}

/**
 * The sum of two amounts. Counted in minor units, so floating point leaves no tails.
 *
 * @param currency The currency, for the scale of its minor units; without it, two digits.
 */
export function addMoney(
	a: Money | string,
	b: Money | string,
	currency?: SupportedCurrency,
): Money | null {
	const left = moneyToMinor(a, currency);
	const right = moneyToMinor(b, currency);
	if (left === null || right === null) return null;
	return minorToMoney(left + right, currency);
}

/**
 * The difference of two amounts (it may be negative).
 *
 * @param currency The currency, for the scale of its minor units; without it, two digits.
 */
export function subtractMoney(
	a: Money | string,
	b: Money | string,
	currency?: SupportedCurrency,
): Money | null {
	const left = moneyToMinor(a, currency);
	const right = moneyToMinor(b, currency);
	if (left === null || right === null) return null;
	return minorToMoney(left - right, currency);
}

/**
 * The sum of a list, such as the total of an order. An empty list gives zero (`"0.00"` without a
 * currency), not `null`.
 *
 * @param currency The currency, for the scale of its minor units; without it, two digits.
 */
export function sumMoney(
	values: Array<Money | string>,
	currency?: SupportedCurrency,
): Money | null {
	let total = 0;
	for (const value of values) {
		const minor = moneyToMinor(value, currency);
		if (minor === null) return null;
		total += minor;
	}
	return minorToMoney(total, currency);
}

/**
 * Multiplication by a coefficient (a price times a coefficient), rounded to the minor unit
 * **half-up, away from zero**: `0.005` → `0.01`, `-0.005` → `-0.01`; with a currency, to its own
 * minor unit, so half a yen gives one yen.
 *
 * The rounding has to be explicit and the same everywhere, otherwise the same price counted in a
 * form and on a server differs by a minor unit.
 *
 * ⚠️ The multiplier itself stays a `number`, so the precision is bounded by how it is represented:
 * `1.005` in binary floating point is `1.00499999…`, and `1.00 × 1.005` gives `1.00`, not `1.01`.
 * That is a property of the coefficient, not of the amount: the price itself loses no minor unit
 * in the calculation. When an exact multiplier is needed, it has to come as a fraction (a numerator
 * and a denominator), not as a decimal.
 *
 * @param currency The currency, for the scale of its minor units; without it, two digits.
 */
export function multiplyMoney(
	money: Money | string,
	factor: number,
	currency?: SupportedCurrency,
): Money | null {
	const minor = moneyToMinor(money, currency);
	if (minor === null || !Number.isFinite(factor)) return null;

	const product = minor * factor;
	const rounded = product < 0 ? -Math.round(-product) : Math.round(product);
	return minorToMoney(rounded, currency);
}

export interface FormatMoneyOptions {
	/** The currency of the amount: money carries no currency of its own, so the caller gives it. */
	currency: SupportedCurrency;
	/** The language of the interface, such as `"uk"` or `"en"`. There is no default. */
	locale: string;
}

/**
 * A money string for a person (`"800.00"` → `"800,00 ₴"` in `uk`).
 *
 * An isomorphic pure function, at the same level as `formatDateInZone`: it serves a server
 * (receipts, emails) and the interface alike. An invalid value shows as zero, not as nothing: an
 * empty place in a price column reads as "free" and is worse than an explicit zero.
 *
 * The value is read with its currency, as `moneyToMinor(money, currency)` reads it, and shown with
 * exactly the currency's digits: `"800.00"` in JPY is `"¥800"`. It is formatted from its exact
 * decimal string, not from minor units divided as a float, so no amount is rounded on the way.
 */
export function formatMoney(
	money: Money | string | null | undefined,
	{ currency, locale }: FormatMoneyOptions,
): string {
	const scale = minorScale(currency);
	// Past the scale a valid value has only zeros, so formatting it to the scale cuts nothing.
	const amount =
		typeof money === "string" && moneyToMinor(money, currency) !== null ? money.trim() : "0";

	return new Intl.NumberFormat(locale, {
		style: "currency",
		currency,
		minimumFractionDigits: scale,
		maximumFractionDigits: scale,
	}).format(amount as Intl.StringNumericLiteral);
}
