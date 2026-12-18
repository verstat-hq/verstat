import { describe, expect, it } from "vitest";
import { formatDateInZone } from "./date-formatter.js";

describe("date-formatter - formatDateInZone", () => {
	it("formats IsoDateTime in target timeZone and locale", () => {
		const iso = "2026-07-23T11:30:00.000Z";
		// In summer Kyiv is at UTC+3: 11:30 UTC is 14:30.
		const formattedKyiv = formatDateInZone(iso, {
			timeZone: "Europe/Kyiv",
			locale: "uk",
			preset: "shortTime",
		});
		expect(formattedKyiv).toBe("14:30");
	});

	it("formats PlainDate correctly without timezone distortion", () => {
		const plain = "2026-07-23";
		const formatted = formatDateInZone(plain, {
			timeZone: "Europe/Kyiv",
			preset: "shortDate",
			locale: "uk",
		});
		expect(formatted).toBe("23.07.2026");
	});

	it("formats TimeString correctly", () => {
		const time = "14:30:00";
		const formatted = formatDateInZone(time, { timeZone: "Europe/Kyiv", locale: "uk" });
		expect(formatted).toBe("14:30");
	});

	it("returns empty string for null or empty input", () => {
		expect(formatDateInZone(null, { timeZone: "Europe/Kyiv", locale: "uk" })).toBe("");
		expect(formatDateInZone("", { timeZone: "Europe/Kyiv", locale: "uk" })).toBe("");
	});
});
