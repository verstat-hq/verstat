import {
	type CountryCode,
	getCountries,
	getCountryCallingCode,
	isSupportedCountry,
} from "libphonenumber-js/min";
import metadata from "libphonenumber-js/min/metadata";

/**
 * The countries of the selector of `PhoneInput`.
 *
 * The kit keeps no list of its own: the countries are every country `libphonenumber-js` knows,
 * their names come from `Intl` in the language of the interface, and their flags are made from
 * their codes. A list of the kit's own would hold some countries and names in one language, and
 * would have to put some country in place of a code it lacks.
 */

/** A country of the selector. Its name depends on the language of the interface: see `countryNames`. */
export interface CountryInfo {
	code: CountryCode;
	flag: string;
	dialCode: string;
}

/** The regional indicator symbol of the letter `A`, 🇦; the other letters follow it in order. */
const REGIONAL_INDICATOR_A = 0x1f1e6;

/** The flag of a country: the two letters of its code as regional indicator symbols. */
function flagOf(code: CountryCode): string {
	return String.fromCodePoint(
		...Array.from(code, (letter) => REGIONAL_INDICATOR_A + letter.charCodeAt(0) - 65),
	);
}

/** The flag and the calling code of a country that `libphonenumber-js` knows. */
export function countryInfo(code: CountryCode): CountryInfo {
	return { code, flag: flagOf(code), dialCode: `+${getCountryCallingCode(code)}` };
}

/**
 * The code itself, if `libphonenumber-js` knows the country; otherwise an error that names the
 * code and where it came from. The kit doesn't put another country in place of a code it doesn't
 * know: the number would get the calling code of a country nobody chose.
 */
export function assertKnownCountry(code: string, where: string): CountryCode {
	if (isSupportedCountry(code)) return code;
	throw new Error(
		`${where} "${code}" is not a country that libphonenumber-js knows: expected a code of ISO 3166-1 alpha-2 in capitals, such as "UA"`,
	);
}

/** The names of the countries in one language, and their order in it. */
export interface CountryNames {
	/** The name of a country; its code where `Intl` has no name for it. */
	of(code: CountryCode): string;
	/** Compares two names in the alphabetical order of the language. */
	compare(a: string, b: string): number;
}

/**
 * The names of the countries in a language, from `Intl.DisplayNames`, and their order, from
 * `Intl.Collator`. A language tag that `Intl` doesn't accept, such as `en_US`, gives the codes in
 * place of the names, in the order of the codes.
 */
export function countryNames(language: string): CountryNames {
	let names: Intl.DisplayNames;
	let collator: Intl.Collator;
	try {
		names = new Intl.DisplayNames([language], { type: "region" });
		collator = new Intl.Collator([language]);
	} catch {
		return { of: (code) => code, compare: (a, b) => (a < b ? -1 : a > b ? 1 : 0) };
	}
	return { of: (code) => names.of(code) ?? code, compare: collator.compare };
}

/**
 * Every country `libphonenumber-js` knows: the product's countries first, in the order it declared
 * them, then all the others by their names in the language.
 */
export function countryList(
	names: CountryNames,
	productCountries: readonly CountryCode[],
): CountryInfo[] {
	const first = new Set(productCountries);
	const others = getCountries()
		.filter((code) => !first.has(code))
		.map((code) => ({ code, name: names.of(code) }))
		.sort((a, b) => names.compare(a.name, b.name))
		.map(({ code }) => code);

	return [...first, ...others].map(countryInfo);
}

/**
 * The country of a calling code when the digits after it don't tell the country yet, as with
 * `+7`, which Russia and Kazakhstan share: the first of `preferredCountries` with that code — for
 * a field, the country chosen in its selector by hand, its own country, then the product's
 * countries — else the main country of the code in `libphonenumber-js`: Russia for `7`, the
 * United States for `1`. `undefined` for a code of no country, such as the non-geographic `800`.
 */
export function countryOfCallingCode(
	callingCode: string,
	preferredCountries: readonly CountryCode[],
): CountryCode | undefined {
	// The metadata lists the countries of each calling code with the main one first: it is the
	// country whose plan `libphonenumber-js` itself takes for a number of the code alone.
	const countries = metadata.country_calling_codes[callingCode];
	if (!countries) return undefined;

	return preferredCountries.find((code) => countries.includes(code)) ?? countries[0];
}
