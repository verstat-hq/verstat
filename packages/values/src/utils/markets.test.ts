import { describe, expect, it } from "vitest";
import { z } from "zod";
import { zCountryCode, zCurrencyCode, zTimeZone } from "./markets.js";

/** The codes of the issues a schema reports for a value: none when the value passes. */
function issueCodes(schema: z.ZodType, value: unknown): string[] {
	const result = schema.safeParse(value);
	return result.success ? [] : result.error.issues.map((issue) => issue.code);
}

describe("zCountryCode", () => {
	it("accepts the codes Intl knows, as they are", () => {
		for (const code of ["UA", "PL", "US", "KZ", "JP"]) {
			expect(zCountryCode.parse(code)).toBe(code);
		}
	});

	it("fails a well-formed code Intl doesn't know as a value outside an enum", () => {
		for (const code of ["XX", "AA", "QQ"]) {
			expect(issueCodes(zCountryCode, code)).toEqual(["invalid_value"]);
		}
	});

	it("fails a code in the wrong form as a pattern, without asking Intl", () => {
		for (const value of ["ua", "Ua", "UKR", "U", "", " UA", "804"]) {
			expect(issueCodes(zCountryCode, value)).toEqual(["invalid_format"]);
		}
	});
});

describe("zCurrencyCode", () => {
	it("accepts the codes Intl knows, as they are", () => {
		for (const code of ["UAH", "USD", "EUR", "JPY", "KWD"]) {
			expect(zCurrencyCode.parse(code)).toBe(code);
		}
	});

	it("fails a well-formed code Intl doesn't know as a value outside an enum", () => {
		for (const code of ["XYZ", "ABC", "QQQ"]) {
			expect(issueCodes(zCurrencyCode, code)).toEqual(["invalid_value"]);
		}
	});

	it("fails a code in the wrong form as a pattern, without asking Intl", () => {
		for (const value of ["uah", "UA", "UAHH", "U4H", "980", "", " UAH"]) {
			expect(issueCodes(zCurrencyCode, value)).toEqual(["invalid_format"]);
		}
	});

	// The set is open, so the issue lists no values; and it has no message of its own.
	it("reports an unknown code with no values to choose from", () => {
		const result = zCurrencyCode.safeParse("XYZ");
		expect(result.error?.issues).toEqual([
			expect.objectContaining({ code: "invalid_value", values: [], path: [] }),
		]);
	});
});

describe("zTimeZone", () => {
	// Intl lists Kyiv only under its old name, Europe/Kiev, and would canonicalize to it.
	it("accepts Europe/Kyiv as it is written", () => {
		expect(zTimeZone.parse("Europe/Kyiv")).toBe("Europe/Kyiv");
	});

	it("accepts the names Intl knows, as they are", () => {
		const zones = [
			"Europe/Kiev",
			"UTC",
			"America/Argentina/Buenos_Aires",
			"America/Port-au-Prince",
			"Etc/GMT+5",
		];
		for (const zone of zones) {
			expect(zTimeZone.parse(zone)).toBe(zone);
		}
	});

	it("fails a well-formed name Intl doesn't know as a value outside an enum", () => {
		for (const zone of ["Mars/Olympus", "Europe/Atlantis", "Etc/Nowhere"]) {
			expect(issueCodes(zTimeZone, zone)).toEqual(["invalid_value"]);
		}
	});

	// An offset such as +05:00 is a zone for Intl, but not a name of IANA.
	it("fails a name in the wrong form as a pattern, without asking Intl", () => {
		for (const value of ["europe/kyiv", "utc", "+05:00", "Europe Kyiv", "Europe/", "/Kyiv", ""]) {
			expect(issueCodes(zTimeZone, value)).toEqual(["invalid_format"]);
		}
	});
});

describe("the set of a product", () => {
	it("narrows a schema with its own z.enum", () => {
		const zCurrency = zCurrencyCode.pipe(z.enum(["UAH", "EUR"]));
		expect(zCurrency.parse("UAH")).toBe("UAH");
		expect(issueCodes(zCurrency, "USD")).toEqual(["invalid_value"]); // known, not in the set
		expect(issueCodes(zCurrency, "XYZ")).toEqual(["invalid_value"]); // unknown
		expect(issueCodes(zCurrency, "uah")).toEqual(["invalid_format"]);
	});
});
