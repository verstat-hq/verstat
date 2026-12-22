import { describe, expect, it } from "vitest";
import {
	applyInput,
	caretAfterDigits,
	digitsBeforeCaret,
	formatNational,
	isCompleteNumber,
	parsePhoneInput,
	toE164,
} from "./phone-value.js";

const UA = "+380";

describe("parsePhoneInput — normalizing arbitrary input", () => {
	// Every way of writing one number must collapse into one state.
	it.each([
		["the trunk zero", "0977608251"],
		["the international format", "+380977608251"],
		["the calling code without a plus", "380977608251"],
		["bare national digits", "977608251"],
		["with separators", "0 (97) 760-82-51"],
	])("%s → 977608251", (_case, raw) => {
		expect(parsePhoneInput(raw, "UA").national).toBe("977608251");
	});

	it("recognizes the country from international input", () => {
		const { national, detectedCountry } = parsePhoneInput("+48123456789", "UA");
		expect(detectedCountry).toBe("PL");
		expect(national).toBe("123456789");
	});

	it("doesn't switch the country by national digits", () => {
		// Input without `+` doesn't determine the country: the selector must not be moved silently.
		expect(parsePhoneInput("977608251", "UA").detectedCountry).toBeUndefined();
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
		expect(formatNational("977608251", "UA", UA)).toBe("97 760 8251");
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
		const steps = ["9", "97", "977", "9776", "97760", "977608", "9776082", "97760825", "977608251"];
		expect(steps.map((n) => formatNational(n, "UA", UA))).toEqual([
			"9",
			"97",
			"97 7",
			"97 76",
			"97 760",
			"97 760 8",
			"97 760 82",
			"97 760 825",
			"97 760 8251",
		]);
	});

	it("shows an empty number as an empty string", () => {
		expect(formatNational("", "UA", UA)).toBe("");
	});

	it("doesn't lose digits of a number longer than allowed", () => {
		// The mask is silent, but what was typed must stay on the screen.
		expect(formatNational("9776082510000", "UA", UA)).toContain("9776082510000");
	});
});

describe("toE164 — the value that goes out", () => {
	it("builds E.164 from the national digits", () => {
		expect(toE164("977608251", UA)).toBe("+380977608251");
	});

	it("gives an empty number as an empty string, not as a bare calling code", () => {
		// `+380` in the model means "the phone is filled", though there is none. The form must see
		// the emptiness, to bring it to null in a nullable field.
		expect(toE164("", UA)).toBe("");
	});

	it("the value passes the schema zPhoneNumber", () => {
		// Exactly the regex of `zPhoneNumber` of `@verstat/values`: it is the one that used to
		// reject the formatted string with spaces.
		expect(/^\+?[0-9]{7,15}$/.test(toE164("977608251", UA))).toBe(true);
	});

	it("round trip: E.164 → national → E.164 without losses", () => {
		for (const [dial, e164] of [
			[UA, "+380977608251"],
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
		expect(isCompleteNumber("+380977608251")).toBe(true);
	});

	it("doesn't take an incomplete number as valid", () => {
		expect(isCompleteNumber("+38097760")).toBe(false);
	});

	it("doesn't take an empty value as valid", () => {
		expect(isCompleteNumber("")).toBe(false);
	});
});

describe("the caret", () => {
	it("counts the digits left of the caret, ignoring the separators", () => {
		// indexes: 9(0) 7(1) ␣(2) 7(3) 6(4) 0(5) ␣(6) 8(7) 2(8) 5(9) 1(10)
		// caret=6 cuts off "97 760" → five digits
		expect(digitsBeforeCaret("97 760 8251", 6)).toBe(5);
		expect(digitsBeforeCaret("97 760 8251", 4)).toBe(3);
	});

	it("puts the caret right after the n-th digit", () => {
		// The 5th digit is the "0" at index 5, the caret stands after it
		expect(caretAfterDigits("97 760 8251", 5)).toBe(6);
		expect(caretAfterDigits("97 760 8251", 3)).toBe(4);
		expect(caretAfterDigits("97 760 8251", 0)).toBe(0);
	});

	it("carrying the caret through formatting is a reversible pair", () => {
		// The point of the pair: as many digits as were on the left stay on the left.
		const caret = digitsBeforeCaret("97 760 8251", 6);
		expect(caretAfterDigits("97 760 8251", caret)).toBe(6);
	});

	it("going past the end puts the caret at the end of the string", () => {
		expect(caretAfterDigits("97 760 8251", 99)).toBe(11);
	});
});

describe("applyInput — the behavior on input", () => {
	it("keeps the caret in place at an edit in the middle", () => {
		// It was "97 760 8251", the "7" right after the space was erased — the caret must stay in
		// the same place, not jump to the end.
		const { national, digitsLeft } = applyInput("97 60 8251", 3, "97 760 8251", "UA");
		expect(national).toBe("97608251");
		expect(digitsLeft).toBe(2);
		// In the new display "97 608 251" two digits are on the left — that is position 2, not the end
		expect(caretAfterDigits(formatNational(national, "UA", UA), digitsLeft)).toBe(2);
	});

	it("Backspace over a separator removes the digit on the left instead of getting stuck", () => {
		// The user erased a space in "97 760 8251" → the set of digits didn't change.
		// A naive formatting would put the space back, and the field would look frozen.
		// The caret stood after "97", so the second digit is the one to remove.
		const { national, digitsLeft } = applyInput("97760 8251", 2, "97 760 8251", "UA");
		expect(national).toBe("97608251");
		expect(digitsLeft).toBe(1);
	});

	it("an ordinary deletion of a digit at the end works as usual", () => {
		const { national } = applyInput("97 760 825", 10, "97 760 8251", "UA");
		expect(national).toBe("97760825");
	});

	it("moves the caret by the digits stripped at the start", () => {
		// "+380977608251" was pasted whole: three digits of the code went into the selector, and
		// the caret must move three positions left, not stand beyond the number.
		const raw = "+380977608251";
		const { national, digitsLeft } = applyInput(raw, raw.length, "", "UA");
		expect(national).toBe("977608251");
		expect(digitsLeft).toBe(9);
	});

	it("doesn't take typing a digit at the end for a deletion", () => {
		// The string grew — the rule of the separator doesn't apply, the digit arrives whole.
		const { national } = applyInput("97 760 82519", 12, "97 760 8251", "UA");
		expect(national).toBe("9776082519");
	});
});

describe("end to end: every way of input gives one display", () => {
	it.each(["0977608251", "+380977608251", "380977608251", "977608251", "0 (97) 760-82-51"])(
		'%j → "97 760 8251"',
		(raw) => {
			const { national } = applyInput(raw, raw.length, "", "UA");
			expect(formatNational(national, "UA", UA)).toBe("97 760 8251");
		},
	);

	it("typing character by character comes to the same", () => {
		let previous = "";
		let national = "";

		for (const char of "0977608251") {
			const raw = previous + char;
			const result = applyInput(raw, raw.length, previous, "UA");
			national = result.national;
			previous = formatNational(national, "UA", UA);
		}

		expect(previous).toBe("97 760 8251");
		expect(toE164(national, UA)).toBe("+380977608251");
	});

	it('a leading zero is swallowed: after "0" the field is empty', () => {
		// The zero is the trunk prefix, not a part of the significant number.
		const { national } = applyInput("0", 1, "", "UA");
		expect(formatNational(national, "UA", UA)).toBe("");
	});
});
