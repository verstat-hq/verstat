import type { CountryCode } from "libphonenumber-js/min";
import { assertKnownCountry } from "./country-list.js";

/** The product's countries for every `PhoneInput`. */
export interface PhoneInputConfig {
	/**
	 * The product's countries, in its order, as ISO 3166-1 alpha-2 codes: they open the list of
	 * the selector, and the first of them is the country of a field without `defaultCountry`. All
	 * the other countries follow them, by their names in the language of the interface. A calling
	 * code that several countries share, typed before its digits tell the country, is the first of
	 * them with that code, unless the country chosen in the field by hand, or the field's own
	 * country, has it.
	 */
	countries: readonly CountryCode[];
}

/**
 * No countries until the product declares them: the kit knows no market, and a field without
 * `defaultCountry` throws rather than starts with somebody else's country.
 */
let setting: PhoneInputConfig = { countries: [] };

/**
 * Declares the product's countries for every `PhoneInput`. Call it once at the start of the
 * application, as `configureBrand`; a second call replaces the setting. Throws on a code that
 * `libphonenumber-js` doesn't know, naming it.
 *
 * A setting rather than a prop: the field is drawn deep inside the forms of other packages, where
 * a prop would have to be passed through each of them, and a provider would be one more wrapper to
 * forget. A product's countries are fixed for the product, like its languages. A field that needs
 * another country, such as the country of a tenant, still takes it as `defaultCountry`.
 *
 * @example
 * configurePhoneInput({ countries: ["UA", "PL"] });
 */
export function configurePhoneInput(config: PhoneInputConfig): void {
	for (const code of config.countries) assertKnownCountry(code, "configurePhoneInput: the code");
	setting = { countries: [...config.countries] };
}

/** The setting of `configurePhoneInput`. */
export function getPhoneInputConfig(): PhoneInputConfig {
	return setting;
}

/**
 * The country a field starts with and returns to when it is cleared: its `defaultCountry`, else
 * the first of the product's countries. Throws with neither, naming both, and on a code that
 * `libphonenumber-js` doesn't know.
 */
export function resolveDefaultCountry(defaultCountry: CountryCode | undefined): CountryCode {
	if (defaultCountry !== undefined) {
		return assertKnownCountry(defaultCountry, "PhoneInput: defaultCountry");
	}

	const [first] = setting.countries;
	if (first !== undefined) return first;

	throw new Error(
		"PhoneInput has no default country: pass defaultCountry, or declare the product's countries with configurePhoneInput({ countries }) at the start of the application",
	);
}
