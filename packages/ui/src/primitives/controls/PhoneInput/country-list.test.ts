import { type CountryCode, getCountries } from "libphonenumber-js/min";
import { describe, expect, it } from "vitest";
import {
	assertKnownCountry,
	countryInfo,
	countryList,
	countryNames,
	countryOfCallingCode,
} from "./country-list.js";

describe("countryList — the countries of the selector", () => {
	it("lists every country libphonenumber-js knows, each once", () => {
		const codes = countryList(countryNames("en"), ["UA", "PL", "UA"]).map(({ code }) => code);

		expect(codes).toHaveLength(getCountries().length);
		expect(new Set(codes).size).toBe(codes.length);
	});

	it.each([
		["en", "AF"],
		["uk", "AU"],
	])(
		"in %s, the product's countries come first, in their order, then the others by name",
		(language, firstOfOthers) => {
			const names = countryNames(language);
			const [first, second, ...others] = countryList(names, ["UA", "PL"]);
			const otherNames = others.map(({ code }) => names.of(code));

			expect([first?.code, second?.code]).toEqual(["UA", "PL"]);
			expect(others[0]?.code).toBe(firstOfOthers);
			expect(otherNames).toEqual([...otherNames].sort(names.compare));
		},
	);

	it("a country has the flag of its two letters and its calling code", () => {
		expect(countryInfo("UA")).toEqual({ code: "UA", flag: "🇺🇦", dialCode: "+380" });
		expect(countryInfo("KZ")).toEqual({ code: "KZ", flag: "🇰🇿", dialCode: "+7" });
	});
});

describe("countryNames — the names of the countries in a language", () => {
	it.each([
		["uk", "Україна"],
		["en", "Ukraine"],
	])("names a country in %s", (language, name) => {
		expect(countryNames(language).of("UA")).toBe(name);
	});

	it("a code Intl can't name shows the code", () => {
		expect(countryNames("en").of("QM" as CountryCode)).toBe("QM");
	});

	it("a language tag Intl doesn't accept gives the codes for the names", () => {
		expect(countryNames("en_US").of("UA")).toBe("UA");
	});
});

describe("assertKnownCountry", () => {
	it("passes a code libphonenumber-js knows", () => {
		expect(assertKnownCountry("KZ", "a test")).toBe("KZ");
	});

	it("throws on a code libphonenumber-js doesn't know, naming the code", () => {
		expect(() => assertKnownCountry("XX", "a test")).toThrow(/a test "XX"/);
	});
});

describe("countryOfCallingCode", () => {
	it("a calling code of no country gives none", () => {
		expect(countryOfCallingCode("800", ["UA"])).toBeUndefined();
	});

	it("a calling code of one country gives that country", () => {
		expect(countryOfCallingCode("380", ["PL"])).toBe("UA");
	});

	it("a calling code of several countries gives the first of the preferred countries with it", () => {
		expect(countryOfCallingCode("7", ["UA", "KZ", "RU"])).toBe("KZ");
		expect(countryOfCallingCode("7", ["RU", "KZ"])).toBe("RU");
	});

	it("with no preferred country that has the code, the main country of the code", () => {
		expect(countryOfCallingCode("7", ["UA"])).toBe("RU");
		expect(countryOfCallingCode("1", [])).toBe("US");
	});
});
