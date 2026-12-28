import examples from "libphonenumber-js/examples.mobile.json";
import {
	type CountryCode,
	getCountries,
	getCountryCallingCode,
	getExampleNumber,
	type PhoneNumber,
} from "libphonenumber-js/min";
import { describe, expect, it } from "vitest";
import {
	applyInput,
	caretAfterDigits,
	digitsBeforeCaret,
	formatNational,
	formatPhone,
	isCompleteNumber,
	parsePhoneInput,
	toE164,
} from "./phone-value.js";

const UA = "+380";

describe("formatPhone — a number to be read", () => {
	it.each([
		["+380501234567", "+380 50 123 4567"],
		["+77012345678", "+7 701 234 5678"],
		["+12025550123", "+1 202 555 0123"],
	])("%s → %s", (value, text) => {
		expect(formatPhone(value)).toBe(text);
	});

	it.each([
		["a number without its calling code", "0501234567"],
		["one that is formatted already", "+380 (50) 123-45-67"],
		["one with an extension", "+380501234567 ext. 12"],
		["what is no number", "no phone"],
		["an empty string", ""],
	])("gives %s back as it is", (_name, value) => {
		expect(formatPhone(value)).toBe(value);
	});

	// The field shows the calling code in its selector, and the rest in the input.
	it("groups the number of every country as the field does", () => {
		const different = getCountries().flatMap((country) => {
			const number = getExampleNumber(country, examples);
			if (!number) return [];
			const dialCode = `+${getCountryCallingCode(country)}`;
			const field = `${dialCode} ${formatNational(number.nationalNumber, country, dialCode)}`;
			const text = formatPhone(number.number);
			return text === field ? [] : [`${country}: ${text}, and in the field ${field}`];
		});
		expect(different).toEqual([]);
	});
});

describe("parsePhoneInput — normalizing arbitrary input", () => {
	// Every way of writing one number must collapse into one state.
	it.each([
		["the trunk zero", "0501234567"],
		["the international format", "+380501234567"],
		["the calling code without a plus", "380501234567"],
		["bare national digits", "501234567"],
		["with separators", "0 (50) 123-45-67"],
	])("%s → 501234567", (_case, raw) => {
		expect(parsePhoneInput(raw, "UA").national).toBe("501234567");
	});

	it("recognizes the country from international input", () => {
		const { national, detectedCountry } = parsePhoneInput("+48123456789", "UA");
		expect(detectedCountry).toBe("PL");
		expect(national).toBe("123456789");
	});

	it("doesn't switch the country by national digits", () => {
		// Input without `+` doesn't determine the country: the selector must not be moved silently.
		expect(parsePhoneInput("501234567", "UA").detectedCountry).toBeUndefined();
	});

	it.each(["", "0", "+", "+3", "+38", "+380", "00"])(
		"border input %j doesn't break and gives an empty number",
		(raw) => {
			expect(parsePhoneInput(raw, "UA").national).toBe("");
		},
	);

	// Russia and Kazakhstan share the calling code `+7`: the country is the one the number belongs to.
	it.each([
		["Russian", "+79123456789", "RU", "9123456789"],
		["Kazakh", "+77011234567", "KZ", "7011234567"],
	])("a %s number after +7 gets its own country", (_case, raw, country, national) => {
		const parsed = parsePhoneInput(raw, "UA");
		expect(parsed.detectedCountry).toBe(country);
		expect(parsed.national).toBe(national);
	});

	it("a calling code that the digits don't tell yet gives the main country of the code", () => {
		expect(parsePhoneInput("+7", "UA").detectedCountry).toBe("RU");
		expect(parsePhoneInput("+1212", "UA").detectedCountry).toBe("US");
	});

	it("a calling code that the digits don't tell yet gives the first preferred country with that code", () => {
		expect(parsePhoneInput("+7", "UA", ["UA", "KZ"]).detectedCountry).toBe("KZ");
		expect(parsePhoneInput("+1212", "UA", ["CA"]).detectedCountry).toBe("CA");
	});

	it("the digits that tell the country win over the preferred countries", () => {
		expect(parsePhoneInput("+79123456789", "UA", ["KZ"]).detectedCountry).toBe("RU");
	});
});

describe("formatNational — showing the national number", () => {
	it("groups a Ukrainian number without the calling code and the zero", () => {
		expect(formatNational("501234567", "UA", UA)).toBe("50 123 4567");
	});

	it.each([
		["PL", "+48", "123456789", "12 345 67 89"],
		["DE", "+49", "3012345678", "30 12345678"],
		["GB", "+44", "2071838750", "20 7183 8750"],
		["US", "+1", "2125550123", "212 555 0123"],
	])("%s formats by its own rules", (country, dial, national, expected) => {
		expect(formatNational(national, country as "PL", dial)).toBe(expected);
	});

	it("grows the mask as the number is typed", () => {
		const steps = ["5", "50", "501", "5012", "50123", "501234", "5012345", "50123456", "501234567"];
		expect(steps.map((n) => formatNational(n, "UA", UA))).toEqual([
			"5",
			"50",
			"50 1",
			"50 12",
			"50 123",
			"50 123 4",
			"50 123 45",
			"50 123 456",
			"50 123 4567",
		]);
	});

	it("shows an empty number as an empty string", () => {
		expect(formatNational("", "UA", UA)).toBe("");
	});

	it("doesn't lose digits of a number longer than allowed", () => {
		// The mask is silent, but what was typed must stay on the screen.
		expect(formatNational("5012345670000", "UA", UA)).toContain("5012345670000");
	});
});

describe("toE164 — the value that goes out", () => {
	it("builds E.164 from the national digits", () => {
		expect(toE164("501234567", UA)).toBe("+380501234567");
	});

	it("gives an empty number as an empty string, not as a bare calling code", () => {
		// `+380` in the model means "the phone is filled", though there is none. The form must see
		// the emptiness, to bring it to null in a nullable field.
		expect(toE164("", UA)).toBe("");
	});

	it("the value passes the schema zPhoneNumber", () => {
		// Exactly the regex of `zPhoneNumber` of `@verstat/values`: it is the one that used to
		// reject the formatted string with spaces.
		expect(/^\+?[0-9]{7,15}$/.test(toE164("501234567", UA))).toBe(true);
	});

	it("round trip: E.164 → national → E.164 without losses", () => {
		for (const [dial, e164] of [
			[UA, "+380501234567"],
			["+48", "+48123456789"],
			["+49", "+493012345678"],
			["+1", "+12125550123"],
		] as const) {
			const { national } = parsePhoneInput(e164, "UA");
			expect(toE164(national, dial)).toBe(e164);
		}
	});
});

describe("isCompleteNumber", () => {
	it("takes a complete number as valid", () => {
		expect(isCompleteNumber("+380501234567")).toBe(true);
	});

	it("doesn't take an incomplete number as valid", () => {
		expect(isCompleteNumber("+38050123")).toBe(false);
	});

	it("doesn't take an empty value as valid", () => {
		expect(isCompleteNumber("")).toBe(false);
	});
});

describe("the caret", () => {
	it("counts the digits left of the caret, ignoring the separators", () => {
		// indexes: 5(0) 0(1) ␣(2) 1(3) 2(4) 3(5) ␣(6) 4(7) 5(8) 6(9) 7(10)
		// caret=6 cuts off "50 123" → five digits
		expect(digitsBeforeCaret("50 123 4567", 6)).toBe(5);
		expect(digitsBeforeCaret("50 123 4567", 4)).toBe(3);
	});

	it("puts the caret right after the n-th digit", () => {
		// The 5th digit is the "3" at index 5, the caret stands after it
		expect(caretAfterDigits("50 123 4567", 5)).toBe(6);
		expect(caretAfterDigits("50 123 4567", 3)).toBe(4);
		expect(caretAfterDigits("50 123 4567", 0)).toBe(0);
	});

	it("carrying the caret through formatting is a reversible pair", () => {
		// The point of the pair: as many digits as were on the left stay on the left.
		const caret = digitsBeforeCaret("50 123 4567", 6);
		expect(caretAfterDigits("50 123 4567", caret)).toBe(6);
	});

	it("going past the end puts the caret at the end of the string", () => {
		expect(caretAfterDigits("50 123 4567", 99)).toBe(11);
	});
});

describe("applyInput — the behavior on input", () => {
	it("keeps the caret in place at an edit in the middle", () => {
		// It was "50 123 4567", the "1" right after the space was erased — the caret must stay in
		// the same place, not jump to the end.
		const { national, digitsLeft } = applyInput("50 23 4567", 3, "50 123 4567", "UA");
		expect(national).toBe("50234567");
		expect(digitsLeft).toBe(2);
		// In the new display "50 234 567" two digits are on the left — that is position 2, not the end
		expect(caretAfterDigits(formatNational(national, "UA", UA), digitsLeft)).toBe(2);
	});

	it("Backspace over a separator removes the digit on the left instead of getting stuck", () => {
		// The user erased a space in "50 123 4567" → the set of digits didn't change.
		// A naive formatting would put the space back, and the field would look frozen.
		// The caret stood after "50", so the second digit is the one to remove.
		const { national, digitsLeft } = applyInput("50123 4567", 2, "50 123 4567", "UA");
		expect(national).toBe("51234567");
		expect(digitsLeft).toBe(1);
	});

	it("an ordinary deletion of a digit at the end works as usual", () => {
		const { national } = applyInput("50 123 456", 10, "50 123 4567", "UA");
		expect(national).toBe("50123456");
	});

	it("moves the caret by the digits stripped at the start", () => {
		// "+380501234567" was pasted whole: three digits of the code went into the selector, and
		// the caret must move three positions left, not stand beyond the number.
		const raw = "+380501234567";
		const { national, digitsLeft } = applyInput(raw, raw.length, "", "UA");
		expect(national).toBe("501234567");
		expect(digitsLeft).toBe(9);
	});

	it("doesn't take typing a digit at the end for a deletion", () => {
		// The string grew — the rule of the separator doesn't apply, the digit arrives whole.
		const { national } = applyInput("50 123 45679", 12, "50 123 4567", "UA");
		expect(national).toBe("5012345679");
	});
});

describe("end to end: every way of input gives one display", () => {
	it.each(["0501234567", "+380501234567", "380501234567", "501234567", "0 (50) 123-45-67"])(
		'%j → "50 123 4567"',
		(raw) => {
			const { national } = applyInput(raw, raw.length, "", "UA");
			expect(formatNational(national, "UA", UA)).toBe("50 123 4567");
		},
	);

	it("typing character by character comes to the same", () => {
		let previous = "";
		let national = "";

		for (const char of "0501234567") {
			const raw = previous + char;
			const result = applyInput(raw, raw.length, previous, "UA");
			national = result.national;
			previous = formatNational(national, "UA", UA);
		}

		expect(previous).toBe("50 123 4567");
		expect(toE164(national, UA)).toBe("+380501234567");
	});

	it('a leading zero is swallowed: after "0" the field is empty', () => {
		// The zero is the trunk prefix, not a part of the significant number.
		const { national } = applyInput("0", 1, "", "UA");
		expect(formatNational(national, "UA", UA)).toBe("");
	});
});

/** Types a number on a keyboard into an empty field of a country; gives E.164 of what it holds. */
function typeByKeys(text: string, start: CountryCode): string {
	let country = start;
	let shown = "";
	let typedCode = "";
	let national = "";

	for (const char of text) {
		const raw = shown + char;
		const result = applyInput(raw, raw.length, shown, country, [], typedCode);
		country = result.detectedCountry ?? country;
		({ national, typedCode } = result);
		shown = national ? formatNational(national, country, dialCodeOf(country)) : typedCode;
	}

	return toE164(national, dialCodeOf(country));
}

function dialCodeOf(country: CountryCode): string {
	return `+${getCountryCallingCode(country)}`;
}

// What the library makes of a half-typed number differs by country: its trunk prefix, a calling
// code shared by several countries, the only area code of a country, which it puts in by itself.
describe("a number typed a character at a time, in every country of libphonenumber-js", () => {
	const numbers = getCountries().map((country) => {
		const number = getExampleNumber(country, examples);
		if (!number) throw new Error(`libphonenumber-js has no example number of ${country}`);
		return { country, number };
	});

	/** The countries whose number doesn't come out as it was typed, with what came out. */
	function spoiled(typeNumber: (country: CountryCode, number: PhoneNumber) => string): string[] {
		return numbers
			.map(({ country, number }) => ({ country, number, typed: typeNumber(country, number) }))
			.filter(({ number, typed }) => typed !== number.number)
			.map(({ country, number, typed }) => `${country}: ${number.number} → ${typed}`);
	}

	it("with its calling code, into a field of another country", () => {
		expect(spoiled((_country, number) => typeByKeys(number.number, "UA"))).toEqual([]);
	});

	it("as it is written inside the country, with its trunk prefix, into a field of the country", () => {
		expect(spoiled((country, number) => typeByKeys(number.formatNational(), country))).toEqual([]);
	});

	it("without the trunk prefix, into a field of the country", () => {
		expect(spoiled((country, number) => typeByKeys(number.nationalNumber, country))).toEqual([]);
	});
});
