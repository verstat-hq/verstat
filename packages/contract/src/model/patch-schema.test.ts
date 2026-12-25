import { describe, expect, it } from "vitest";
import { catalogFixture, childFixture } from "../testing/model-fixtures.js";

/**
 * A PATCH, not a PUT: a field that isn't in the request isn't touched.
 *
 * The check looks small, and it catches data corrupted in silence: `createSchema.partial()` leaves
 * `.default()` inside `ZodOptional`, and zod fills a missing field with its default. A hidden record
 * whose price is changed would become visible again, without a single error. That is how it was
 * found: a form sent a difference of one price, and the server returned `isActive: true`.
 */
describe("patchSchema doesn't fill in the defaults", () => {
	it("a boolean with the default `true` stays missing", () => {
		const parsed = catalogFixture.patchSchema.parse({ price: "612.30" });

		expect("isActive" in parsed).toBe(false);
		expect(parsed).toEqual({ price: "612.30" });
	});

	it("so do a boolean with the default `false` and a number with a default", () => {
		const parsed = childFixture.patchSchema.parse({ name: "Second" });

		expect("isAggressive" in parsed).toBe(false);
		expect("priceCoefficient" in parsed).toBe(false);
	});

	it("a value given explicitly passes as it is, a false one too", () => {
		const parsed = catalogFixture.patchSchema.parse({ isActive: false });

		expect(parsed).toEqual({ isActive: false });
	});

	it("createSchema still fills in the defaults: that is a rule of a creation", () => {
		const parsed = catalogFixture.createSchema.parse({
			name: "Delivery",
			price: "500.00",
			duration: "PT1H",
		});

		expect(parsed.isActive).toBe(true);
	});

	it("the check of the values is no weaker: a wrong type is still refused", () => {
		expect(catalogFixture.patchSchema.safeParse({ isActive: "yes" }).success).toBe(false);
		expect(childFixture.patchSchema.safeParse({ priceCoefficient: 9 }).success).toBe(false);
	});
});
