import { describe, expect, it } from "vitest";
import { zWeightKg } from "./measures.js";

describe("zWeightKg", () => {
	it("accepts a positive mass, a fractional one included", () => {
		expect(zWeightKg.parse(4.5)).toBe(4.5);
		expect(zWeightKg.parse(32)).toBe(32);
	});

	it("rejects zero, negatives and non-numbers", () => {
		// Zero is usually an empty field that arrived as zero, not something without mass.
		expect(zWeightKg.safeParse(0).success).toBe(false);
		expect(zWeightKg.safeParse(-1).success).toBe(false);
		expect(zWeightKg.safeParse("4.5").success).toBe(false); // a string is not coerced
		expect(zWeightKg.safeParse(Number.NaN).success).toBe(false);
	});
});
