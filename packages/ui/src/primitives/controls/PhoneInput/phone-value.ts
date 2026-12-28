import {
	AsYouType,
	type CountryCode,
	getCountryCallingCode,
	isValidPhoneNumber,
} from "libphonenumber-js/min";
import { countryOfCallingCode } from "./country-list.js";

/**
 * Parsing and building the value of a phone number.
 *
 * Kept apart from the component not for the sake of "purity", but because here lives all the
 * logic worth checking with a table of cases: normalizing arbitrary input, formatting and moving
 * the caret. The component on top of it is only state and markup.
 *
 * The key rule: **the field holds only the national significant number.** Neither the calling
 * code nor the trunk zero: the selector on the left shows the calling code. Thanks to this,
 * `0501234567`, `+380501234567`, `380501234567` and `501234567` reach one and the same state,
 * not three different ones, as they once did.
 *
 * The one exception is a number being typed with its calling code: until its first national
 * digit there is nothing to show but the code, so the plus and the code stand in the field, and
 * move to the selector with that digit (`typedCode` of `applyInput`).
 *
 * Out of the component goes E.164, the only form that `zPhoneNumber` of `@verstat/values`
 * accepts, and so the back end.
 */

/**
 * A gap in the typings of libphonenumber-js, still there in 1.13.19: `getNationalNumber()` is
 * declared in the root `index.d.ts` but missing from `min/index.d.ts`, though the `/min` bundle
 * has the method (`es6/AsYouType.js`). Narrowed in one place, so that the cast doesn't spread
 * through the module; check and remove it when the package is updated.
 */
type AsYouTypeWithNational = AsYouType & { getNationalNumber(): string };

/** The digits of a calling code without `+`: `"+380"` → `"380"` */
function dialDigits(dialCode: string): string {
	return dialCode.replace(/\D/g, "");
}

/** All the digits of a string in a row, without separators and `+` */
function digitsOf(value: string): string {
	return value.replace(/\D/g, "");
}

/**
 * An international input from its plus on; `undefined` for a national one. A plus is that of a
 * calling code when no digit stands before it, whatever else does: a space, a bracket, `tel:`,
 * or the invisible mark of direction that a system puts before a number copied from its contacts.
 */
function fromPlus(raw: string): string | undefined {
	return /^\D*(\+.*)$/s.exec(raw)?.[1];
}

/**
 * The national significant number from arbitrary input.
 *
 * `AsYouType.getNationalNumber()` does all the dirty work: it strips the trunk zero, the calling
 * code (with `+` and without) and any separators. A parser of our own here would rewrite the
 * tables of libphonenumber by country, and they differ: Ukraine has the prefix `0`, Italy has
 * none at all.
 *
 * `detectedCountry` comes only from international input, `+…`: a set of national digits doesn't
 * determine the country, and the selector must not be switched by them silently. The country is
 * the one libphonenumber-js parses the number into; where the calling code is shared by several
 * countries and the digits don't tell yet, it is the first of `preferredCountries` with that code,
 * else the main country of the code (`countryOfCallingCode`).
 */
export function parsePhoneInput(
	raw: string,
	fallbackCountry: CountryCode,
	preferredCountries: readonly CountryCode[] = [],
): { national: string; detectedCountry?: CountryCode } {
	const formatter = new AsYouType(fallbackCountry) as AsYouTypeWithNational;
	const international = fromPlus(raw);
	formatter.input(international ?? raw);

	const national = formatter.getNationalNumber() ?? "";
	if (international !== undefined) {
		return { national, detectedCountry: detectCountry(formatter, preferredCountries) };
	}

	// In a country with one area code, such as Barbados, libphonenumber takes any national digits
	// for a local number, and puts the area code before them: `2` becomes `2462`, and the number
	// being typed is spoiled with its first digit. Only the digits that were typed are the number.
	const typed = digitsOf(raw);
	return { national: national.length > typed.length ? typed : national };
}

/** The country of an international input: see `parsePhoneInput`. */
function detectCountry(
	formatter: AsYouType,
	preferredCountries: readonly CountryCode[],
): CountryCode | undefined {
	const country = formatter.getCountry();
	if (country) return country;

	const callingCode = formatter.getCallingCode();
	return callingCode ? countryOfCallingCode(callingCode, preferredCountries) : undefined;
}

/**
 * National digits → what the user sees.
 *
 * There are no grouping rules of our own here, on purpose: the full international number is
 * formatted by libphonenumber, and the prefix of the calling code is cut off. Otherwise a second
 * copy of the grouping rules for every country would have to be kept, and it would drift apart
 * from the first at the first update of the metadata.
 */
export function formatNational(national: string, country: CountryCode, dialCode: string): string {
	if (!national) return "";

	const formatter = new AsYouType(country);
	const international = formatter.input(`+${dialDigits(dialCode)}${national}`);

	// libphonenumber doesn't format a number longer than allowed: then there is no prefix with a
	// space, and the digits come back as they are. That is right: the mask is silent, but the
	// input isn't lost.
	return international.startsWith(dialCode)
		? international.slice(dialCode.length).trimStart()
		: national;
}

/**
 * A number to be read, not entered: `"+380501234567"` → `"+380 50 123 4567"`. It is grouped as
 * `PhoneInput` groups it, by the same formatter, so a number looks the same in the field and beside
 * it.
 *
 * Only E.164 is formatted, the form `PhoneInput` gives out. Anything else comes back as it is: a
 * number without its calling code doesn't tell the country, and a guess would show somebody else's
 * number.
 *
 * For a link, `tel:`, and for a comparison take the value itself.
 */
export function formatPhone(value: string): string {
	return /^\+\d+$/.test(value) ? new AsYouType().input(value) : value;
}

/** National digits → E.164. An empty number stays an empty string, not `"+380"` */
export function toE164(national: string, dialCode: string): string {
	return national ? `+${dialDigits(dialCode)}${national}` : "";
}

/** Whether the number is complete. The built E.164 is checked: the country no longer matters by then */
export function isCompleteNumber(e164: string): boolean {
	return Boolean(e164) && isValidPhoneNumber(e164);
}

/**
 * How many digits stand left of the caret.
 *
 * The caret is carried from "before" to "after" formatting by the number of digits, not by the
 * index of a character: formatting moves the separators, and after it the index of a character
 * points somewhere other than where the user was looking.
 */
export function digitsBeforeCaret(value: string, caret: number): number {
	return digitsOf(value.slice(0, caret)).length;
}

/** The position right after the `count`-th digit of the formatted string */
export function caretAfterDigits(formatted: string, count: number): number {
	if (count <= 0) return 0;

	let seen = 0;
	for (let i = 0; i < formatted.length; i++) {
		if (/\d/.test(formatted.charAt(i))) {
			seen++;
			if (seen === count) return i + 1;
		}
	}

	return formatted.length;
}

/**
 * The user's input → the new state of the field.
 *
 * One case needs a parsing of its own — **Backspace over a separator**. The user erased a space,
 * the set of digits didn't change, and a naive formatting would put the separator back: the field
 * looks frozen, the key "doesn't work". So on a deletion that touched no digit, the digit left of
 * the caret is removed — exactly what the user meant to do.
 *
 * @param raw        the value of the field right after the input (with separators)
 * @param caret      the position of the caret in `raw`
 * @param previous   what was shown before the input — needed to tell a deletion from typing
 * @param preferredCountries  the countries for a calling code that several countries share, in
 *                   order: the one chosen by hand, the field's own, then the product's
 * @param typedCode  the calling code the number was begun with, as this function returned it. The
 *                   digits after it go on telling the country, as `+7 701…` tells Kazakhstan,
 *                   though the code itself has moved to the selector
 * @returns          `typedCode` is the plus and the calling code of an international input, empty
 *                   for a national one. While `national` is empty, it is what the field shows,
 *                   and `digitsLeft` counts its digits
 */
export function applyInput(
	raw: string,
	caret: number,
	previous: string,
	fallbackCountry: CountryCode,
	preferredCountries: readonly CountryCode[] = [],
	typedCode = "",
): { national: string; detectedCountry?: CountryCode; typedCode: string; digitsLeft: number } {
	// A cleared field: a new number, with nothing left of the previous one.
	if (!raw) return { national: "", typedCode: "", digitsLeft: 0 };

	const isDeletion = raw.length < previous.length;
	const digitsUnchanged = digitsOf(raw) === digitsOf(previous);

	let effective = raw;
	let digitsLeft = digitsBeforeCaret(raw, caret);

	if (isDeletion && digitsUnchanged && digitsLeft > 0) {
		const digits = digitsOf(raw);
		effective = digits.slice(0, digitsLeft - 1) + digits.slice(digitsLeft);
		digitsLeft--;
	}

	// The code stands in the input itself, or moved to the selector before it.
	const isCodeInField = previous.startsWith("+");
	const ownPlus = fromPlus(effective);
	const code = ownPlus === undefined && !isCodeInField ? typedCode : "";

	const digitsInInput = digitsOf(effective).length;
	const { national, detectedCountry } = parsePhoneInput(
		code + effective,
		fallbackCountry,
		preferredCountries,
	);

	// No national digit yet, or a code of no country, such as the non-geographic `+800`: the
	// digits after it would go to the country of the selector, whose number it is not.
	if (ownPlus !== undefined && (!national || !detectedCountry)) {
		return {
			national: "",
			detectedCountry,
			typedCode: `+${digitsOf(effective)}`,
			digitsLeft,
		};
	}

	// A number begun anew without a plus: `0` or `8` typed over the whole of the previous one.
	if (!national) return { national: "", typedCode: "", digitsLeft: 0 };

	// The zero and the calling code are stripped from the start of the string, so the caret moves
	// left by exactly as many digits. Without this, pasting `+380…` would leave the caret three
	// positions to the right of where it belongs.
	const stripped = Math.max(0, digitsInInput - national.length);

	return {
		national,
		detectedCountry,
		typedCode: detectedCountry ? `+${getCountryCallingCode(detectedCountry)}` : "",
		digitsLeft: Math.max(0, digitsLeft - stripped),
	};
}
