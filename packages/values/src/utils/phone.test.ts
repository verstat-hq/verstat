import { describe, expect, it } from "vitest";
import { zPhoneNumber } from "./phone.js";

describe("zPhoneNumber", () => {
	it("accepts the international and the local form, trimming spaces at the ends", () => {
		expect(zPhoneNumber.parse("+380501234567")).toBe("+380501234567");
		expect(zPhoneNumber.parse("0501234567")).toBe("0501234567");
		expect(zPhoneNumber.parse("  +380501234567  ")).toBe("+380501234567");
	});

	it("rejects everything that is not a bare number", () => {
		expect(zPhoneNumber.safeParse("+38 (050) 123-45-67").success).toBe(false); // separators
		expect(zPhoneNumber.safeParse("123456").success).toBe(false); // fewer than 7 digits
		expect(zPhoneNumber.safeParse("1234567890123456").success).toBe(false); // more than 15
		expect(zPhoneNumber.safeParse("+380abc234567").success).toBe(false);
		expect(zPhoneNumber.safeParse("").success).toBe(false);
	});
});
