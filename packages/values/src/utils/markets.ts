import { z } from "zod";

/**
 * A country code: ISO 3166-1 alpha-2, such as `"UA"`.
 *
 * Any code the platform's `Intl` knows, not a closed list: the set of countries a product supports
 * is its own, and it narrows `zCountryCode` to that set with its own `z.enum`.
 */
export type SupportedCountry = string;

/**
 * A currency code: ISO 4217, such as `"UAH"`.
 *
 * Any code the platform's `Intl` knows, not a closed list: the set of currencies a product supports
 * is its own, and it narrows `zCurrencyCode` to that set with its own `z.enum`.
 */
export type SupportedCurrency = string;

/**
 * A time zone of IANA, such as `"Europe/Kyiv"`.
 *
 * Any zone the platform's `Intl` knows, not a closed list: the set of zones a product supports is
 * its own, and it narrows `zTimeZone` to that set with its own `z.enum`.
 */
export type SupportedTimezone = string;

/**
 * Fails a value that `isKnown` rejects the way a value outside an enum fails: with an
 * `invalid_value` issue, which whoever maps issues to codes already treats as a value outside a
 * closed list. Its `values` are empty, as the set is open and has no list. There is no message: the
 * words for a person come from the dictionaries of the interface.
 */
function knownBy(isKnown: (value: string) => boolean): z.core.CheckFn<string> {
	return (payload) => {
		if (!isKnown(payload.value)) {
			payload.issues.push({ code: "invalid_value", values: [], input: payload.value });
		}
	};
}

let regionNames: Intl.DisplayNames | undefined;

/**
 * `Intl` has no list of countries: it names a region by its code, and with `fallback: "none"` an
 * unknown code gets no name.
 */
function isKnownCountry(code: string): boolean {
	regionNames ??= new Intl.DisplayNames(["en"], { type: "region", fallback: "none" });
	return regionNames.of(code) !== undefined;
}

let currencies: ReadonlySet<string> | undefined;

function isKnownCurrency(code: string): boolean {
	currencies ??= new Set(Intl.supportedValuesOf("currency"));
	return currencies.has(code);
}

/**
 * By the constructor, not by `Intl.supportedValuesOf("timeZone")`: that list has Kyiv only under
 * its old name `Europe/Kiev`, while data holds `Europe/Kyiv`, and the constructor takes both.
 */
function isKnownTimeZone(timeZone: string): boolean {
	try {
		new Intl.DateTimeFormat("en", { timeZone });
		return true;
	} catch {
		return false;
	}
}

/**
 * The zod schema of a country code: two capital Latin letters that `Intl` knows as a region.
 *
 * A code in the wrong form fails as a pattern fails, with `invalid_format`. A code in the right
 * form that `Intl` doesn't know fails as a value outside an enum fails, with `invalid_value`.
 * Neither carries a message of its own.
 *
 * A product narrows the schema to the countries it supports with its own `z.enum`.
 *
 * @example
 * const zCountry = zCountryCode.pipe(z.enum(["UA", "PL"]));
 * type Country = z.infer<typeof zCountry>; // "UA" | "PL"
 */
export const zCountryCode = z
	.string()
	.regex(/^[A-Z]{2}$/, { abort: true })
	.check(knownBy(isKnownCountry));

/**
 * The zod schema of a currency code: three capital Latin letters among the currencies that `Intl`
 * supports.
 *
 * A code in the wrong form fails as a pattern fails, with `invalid_format`. A code in the right
 * form that `Intl` doesn't know fails as a value outside an enum fails, with `invalid_value`.
 * Neither carries a message of its own.
 *
 * A product narrows the schema to the currencies it supports with its own `z.enum`.
 *
 * @example
 * const zCurrency = zCurrencyCode.pipe(z.enum(["UAH", "EUR"]));
 * type Currency = z.infer<typeof zCurrency>; // "UAH" | "EUR"
 */
export const zCurrencyCode = z
	.string()
	.regex(/^[A-Z]{3}$/, { abort: true })
	.check(knownBy(isKnownCurrency));

/**
 * The zod schema of a time zone: an IANA name, such as `Area/Location` or `UTC`, that
 * `Intl.DateTimeFormat` accepts.
 *
 * The value stays as it was written, not canonicalized: `Intl` would turn `Europe/Kyiv` into its
 * old name `Europe/Kiev`.
 *
 * A name in the wrong form fails as a pattern fails, with `invalid_format`. A name in the right
 * form that `Intl` doesn't know fails as a value outside an enum fails, with `invalid_value`.
 * Neither carries a message of its own.
 *
 * A product narrows the schema to the zones it supports with its own `z.enum`.
 *
 * @example
 * const zZone = zTimeZone.pipe(z.enum(["Europe/Kyiv", "Europe/Warsaw"]));
 * type Zone = z.infer<typeof zZone>; // "Europe/Kyiv" | "Europe/Warsaw"
 */
export const zTimeZone = z
	.string()
	.regex(/^[A-Z][A-Za-z0-9_+-]*(?:\/[A-Z][A-Za-z0-9_+-]*)*$/, { abort: true })
	.check(knownBy(isKnownTimeZone));
