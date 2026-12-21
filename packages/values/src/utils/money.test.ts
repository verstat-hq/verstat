import { describe, expect, it } from "vitest";
import {
	addMoney,
	formatMoney,
	minorToMoney,
	moneyToMinor,
	multiplyMoney,
	subtractMoney,
	sumMoney,
} from "./money.js";
import { zPrice } from "./money-schemas.js";

describe("utils/money: a string in the contract, minor units inside", () => {
	describe("zPrice", () => {
		it("accepts whole and fractional notations", () => {
			expect(zPrice.safeParse("800").success).toBe(true);
			expect(zPrice.safeParse("800.5").success).toBe(true);
			expect(zPrice.safeParse("800.00").success).toBe(true);
			expect(zPrice.safeParse("0").success).toBe(true);
		});

		it("rejects numbers, negatives and extra precision", () => {
			expect(zPrice.safeParse(800).success).toBe(false);
			expect(zPrice.safeParse("-1.00").success).toBe(false);
			expect(zPrice.safeParse("800.005").success).toBe(false);
			expect(zPrice.safeParse("eight hundred").success).toBe(false);
			expect(zPrice.safeParse("").success).toBe(false);
		});

		// The canonical form is what the diff of a form rests on: one value, one string.
		it("canonicalizes on input", () => {
			expect(zPrice.parse("800")).toBe("800.00");
			expect(zPrice.parse("800.5")).toBe("800.50");
			expect(zPrice.parse("0")).toBe("0.00");
		});
	});

	describe("moneyToMinor", () => {
		it("parses into integer minor units", () => {
			expect(moneyToMinor("800.00")).toBe(80_000);
			expect(moneyToMinor("800")).toBe(80_000);
			expect(moneyToMinor("0.05")).toBe(5);
			expect(moneyToMinor("0.5")).toBe(50);
			expect(moneyToMinor("-5.50")).toBe(-550);
		});

		// Number("802.30") * 100 gives 80229.99999999999: exactly the loss that money is kept in a
		// string to avoid.
		it("loses no precision to floating point", () => {
			expect(moneyToMinor("802.30")).toBe(80_230);
			expect(moneyToMinor("1.10")).toBe(110);
			expect(moneyToMinor("29.97")).toBe(2997);
		});

		it("returns null instead of quietly masking with zero", () => {
			expect(moneyToMinor("abc")).toBeNull();
			expect(moneyToMinor("")).toBeNull();
			expect(moneyToMinor("800.005")).toBeNull();
			expect(moneyToMinor(null)).toBeNull();
		});
	});

	describe("minorToMoney", () => {
		it("assembles the canonical form with two digits", () => {
			expect(minorToMoney(80_000)).toBe("800.00");
			expect(minorToMoney(5)).toBe("0.05");
			expect(minorToMoney(0)).toBe("0.00");
			expect(minorToMoney(-550)).toBe("-5.50");
		});

		it("rejects fractional minor units: they are a sign of lost precision", () => {
			expect(minorToMoney(80_000.5)).toBeNull();
			expect(minorToMoney(Number.NaN)).toBeNull();
			expect(minorToMoney(null)).toBeNull();
		});
	});

	describe("round-trip", () => {
		it("the canonical form survives both conversions unchanged", () => {
			for (const value of ["0.00", "0.01", "800.00", "802.30", "19.99", "1000000.00"]) {
				expect(minorToMoney(moneyToMinor(value) as number)).toBe(value);
			}
		});
	});

	describe("arithmetic", () => {
		it("addition leaves no floating-point tails", () => {
			// 0.1 + 0.2 in double = 0.30000000000000004
			expect(addMoney("0.10", "0.20")).toBe("0.30");
			expect(addMoney("802.30", "0.70")).toBe("803.00");
		});

		it("subtraction allows a negative result", () => {
			expect(subtractMoney("800.00", "50.50")).toBe("749.50");
			expect(subtractMoney("10.00", "12.50")).toBe("-2.50");
		});

		it("the sum of a list: the total of an order", () => {
			expect(sumMoney(["800.00", "150.50", "29.97"])).toBe("980.47");
			expect(sumMoney([])).toBe("0.00");
			expect(sumMoney(["800.00", "garbage"])).toBeNull();
		});

		// A price times a coefficient. 800 * 1.15 in double = 919.9999999999999.
		it("multiplication by a coefficient rounds to the minor unit half-up", () => {
			expect(multiplyMoney("800.00", 1.15)).toBe("920.00");
			expect(multiplyMoney("100.00", 0.5)).toBe("50.00");
			expect(multiplyMoney("33.33", 3)).toBe("99.99");

			// Exactly half a minor unit: rounding away from zero both ways. The multiplier 0.5 is
			// exact in binary, so this checks the rounding rule itself, not the precision of the
			// coefficient.
			expect(multiplyMoney("0.01", 0.5)).toBe("0.01");
			expect(multiplyMoney("-0.01", 0.5)).toBe("-0.01");
		});

		// The precision is bounded by how the coefficient itself is represented: 1.005 in double is
		// 1.00499…, so the result is honestly rounded down. The price loses no minor unit; the
		// multiplier does.
		it("doesn't pretend an unrepresentable coefficient is exact", () => {
			expect(multiplyMoney("1.00", 1.005)).toBe("1.00");
		});
	});

	describe("formatMoney", () => {
		it("shows the amount in the given currency", () => {
			const uah = formatMoney("800.00", { currency: "UAH", locale: "uk" });
			expect(uah).toContain("800");
			expect(uah).toMatch(/₴|UAH/);

			const eur = formatMoney("800.00", { currency: "EUR", locale: "en" });
			expect(eur).toMatch(/€|EUR/);
		});

		it("keeps the two digits of UAH", () => {
			expect(formatMoney("800", { currency: "UAH", locale: "en" })).toContain("800.00");
		});

		// An empty place in a price column reads as "free", which is worse than an explicit zero.
		it("shows an invalid or empty value as zero", () => {
			expect(formatMoney(null, { currency: "UAH", locale: "en" })).toContain("0.00");
			expect(formatMoney("garbage", { currency: "UAH", locale: "en" })).toContain("0.00");
		});
	});

	// The number of fraction digits comes from Intl per currency: UAH 2, JPY 0, KWD 3.
	describe("with a currency", () => {
		it("moneyToMinor parses into the currency's minor units", () => {
			expect(moneyToMinor("800", "JPY")).toBe(800);
			expect(moneyToMinor("-5", "JPY")).toBe(-5);
			expect(moneyToMinor("1.234", "KWD")).toBe(1234);
			expect(moneyToMinor("0.5", "KWD")).toBe(500);
			expect(moneyToMinor("-0.005", "KWD")).toBe(-5);
			expect(moneyToMinor("802.30", "UAH")).toBe(80_230);
		});

		// "800.00" is the canonical form of zPrice, which knows no currency.
		it("moneyToMinor allows digits past the currency's scale only as zeros", () => {
			expect(moneyToMinor("800.00", "JPY")).toBe(800);
			expect(moneyToMinor("800.50", "JPY")).toBeNull();
			expect(moneyToMinor("1.2340", "KWD")).toBe(1234);
			expect(moneyToMinor("1.2345", "KWD")).toBeNull();
			expect(moneyToMinor("800.000", "UAH")).toBe(80_000);
			expect(moneyToMinor("800.005", "UAH")).toBeNull();
		});

		it("moneyToMinor rejects what it rejects without a currency", () => {
			expect(moneyToMinor("abc", "JPY")).toBeNull();
			expect(moneyToMinor("800.", "JPY")).toBeNull();
			expect(moneyToMinor("", "KWD")).toBeNull();
			expect(moneyToMinor(null, "KWD")).toBeNull();
		});

		it("minorToMoney writes exactly the currency's digits", () => {
			expect(minorToMoney(800, "JPY")).toBe("800");
			expect(minorToMoney(-5, "JPY")).toBe("-5");
			expect(minorToMoney(0, "JPY")).toBe("0");
			expect(minorToMoney(1234, "KWD")).toBe("1.234");
			expect(minorToMoney(5, "KWD")).toBe("0.005");
			expect(minorToMoney(-1500, "KWD")).toBe("-1.500");
			expect(minorToMoney(80_000.5, "JPY")).toBeNull();
		});

		it("the canonical form of the currency survives both conversions unchanged", () => {
			for (const value of ["0", "1", "800", "-5"]) {
				expect(minorToMoney(moneyToMinor(value, "JPY") as number, "JPY")).toBe(value);
			}
			for (const value of ["0.000", "0.001", "1.234", "-1.500"]) {
				expect(minorToMoney(moneyToMinor(value, "KWD") as number, "KWD")).toBe(value);
			}
		});

		it("adds, subtracts and sums in the currency's minor units", () => {
			expect(addMoney("0.001", "0.002", "KWD")).toBe("0.003");
			expect(addMoney("800.00", "1", "JPY")).toBe("801");
			expect(subtractMoney("100", "150", "JPY")).toBe("-50");
			expect(subtractMoney("1.000", "0.001", "KWD")).toBe("0.999");
			expect(sumMoney(["800", "150", "30"], "JPY")).toBe("980");
			expect(sumMoney([], "JPY")).toBe("0");
			expect(sumMoney([], "KWD")).toBe("0.000");
			expect(sumMoney(["800.00", "0.50"], "JPY")).toBeNull();
		});

		// The multipliers are exact in binary, so these check the rounding, not the coefficient.
		it("multiplies with rounding half-up to the currency's minor unit", () => {
			expect(multiplyMoney("800", 1.15, "JPY")).toBe("920");
			expect(multiplyMoney("1", 0.5, "JPY")).toBe("1");
			expect(multiplyMoney("-1", 0.5, "JPY")).toBe("-1");
			expect(multiplyMoney("0.001", 0.5, "KWD")).toBe("0.001");
			expect(multiplyMoney("-0.001", 0.5, "KWD")).toBe("-0.001");
			expect(multiplyMoney("1.000", 1.5, "KWD")).toBe("1.500");
		});

		it("formatMoney shows exactly the currency's digits", () => {
			const jpy = formatMoney("800.00", { currency: "JPY", locale: "en" });
			expect(jpy).toContain("800");
			expect(jpy).not.toMatch(/800[.,]/);
			expect(formatMoney("1.234", { currency: "KWD", locale: "en" })).toContain("1.234");
			expect(formatMoney("1.5", { currency: "KWD", locale: "en" })).toContain("1.500");
		});

		it("formatMoney shows an amount invalid in the currency as zero", () => {
			const jpy = formatMoney("800.50", { currency: "JPY", locale: "en" });
			expect(jpy).toContain("0");
			expect(jpy).not.toContain("800");
			expect(formatMoney(null, { currency: "KWD", locale: "en" })).toContain("0.000");
		});

		// Minor units divided as a float give 80,000,000,000,000.02 and 9,007,199,254,740.990.
		it("formatMoney formats the exact decimal, not a float", () => {
			expect(formatMoney("80000000000000.01", { currency: "UAH", locale: "en" })).toContain(
				"80,000,000,000,000.01",
			);
			expect(formatMoney("9007199254740.991", { currency: "KWD", locale: "en" })).toContain(
				"9,007,199,254,740.991",
			);
		});

		it("throws on a currency code that Intl rejects", () => {
			expect(() => moneyToMinor("800", "US")).toThrow(RangeError);
			expect(() => minorToMoney(800, "US")).toThrow(RangeError);
		});
	});

	describe("without a currency, as before", () => {
		it("keeps two digits and allows no digit past them", () => {
			expect(moneyToMinor("800.123")).toBeNull();
			expect(moneyToMinor("800.000")).toBeNull();
			expect(moneyToMinor("800.10")).toBe(80_010);
			expect(minorToMoney(800)).toBe("8.00");
			expect(addMoney("800", "0.5")).toBe("800.50");
			expect(sumMoney(["1", "2"])).toBe("3.00");
			expect(multiplyMoney("1", 0.5)).toBe("0.50");
		});
	});
});
