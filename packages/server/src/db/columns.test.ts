import { pgTable } from "drizzle-orm/pg-core";
import { describe, expect, it } from "vitest";
import { duration, instant, money } from "./columns.js";

// The place where a value of the database becomes a value of the contract, without a database: for
// Drizzle a column is a pair of functions, `mapToDriverValue` and `mapFromDriverValue`.
const table = pgTable("duration_probe", { value: duration("value") });
const moneyTable = pgTable("money_probe", { value: money("value") });
const instantTable = pgTable("instant_probe", { value: instant("value") });

describe("duration: an interval in the database, ISO 8601 in the application", () => {
	it("writes one canonical literal, which PostgreSQL reads as an interval", () => {
		expect(table.value.mapToDriverValue("PT1H30M")).toBe("PT1H30M");
		expect(table.value.mapToDriverValue("PT0S")).toBe("PT0S");
		// One value has one way to be written, or a form would show a change where there is none.
		expect(table.value.mapToDriverValue("PT90M")).toBe("PT1H30M");
	});

	it("reads both forms in which PostgreSQL prints an interval", () => {
		expect(table.value.mapFromDriverValue("PT90M")).toBe("PT1H30M");
		expect(table.value.mapFromDriverValue("PT0S")).toBe("PT0S");
		expect(table.value.mapFromDriverValue("01:30:00")).toBe("PT1H30M");
		expect(table.value.mapFromDriverValue("1 day 02:00:00")).toBe("PT26H");
		expect(table.value.mapFromDriverValue("2 days")).toBe("PT48H");
		expect(table.value.mapFromDriverValue("00:00:00.5")).toBe("PT0.5S");
		expect(table.value.mapFromDriverValue("00:00:00")).toBe("PT0S");
	});

	it("keeps a value on the way there and back", () => {
		for (const iso of ["PT5M", "PT45M", "PT1H30M", "PT8H"]) {
			const stored = table.value.mapToDriverValue(iso);
			expect(table.value.mapFromDriverValue(stored as string)).toBe(iso);
		}
	});

	// A wrong value comes only from code that went past the contract. It has to fail at the border, and
	// not to settle in the table as a zero.
	it("fails on a wrong value, and doesn't write it in silence", () => {
		expect(() => table.value.mapToDriverValue("90 minutes")).toThrow();
		expect(() => table.value.mapFromDriverValue("90 minutes")).toThrow();
		expect(() => table.value.mapFromDriverValue("")).toThrow();
		// An `IsoDuration` can say neither a month nor a negative duration.
		expect(() => table.value.mapFromDriverValue("1 mon 02:00:00")).toThrow();
		expect(() => table.value.mapFromDriverValue("-01:30:00")).toThrow();
	});

	// Past Drizzle, node-postgres reads an interval into an object. It must not go out as an
	// `IsoDuration`.
	it("fails when the driver gave an object in place of a string", () => {
		expect(() =>
			table.value.mapFromDriverValue({ hours: 1, minutes: 30 } as unknown as string),
		).toThrow();
	});
});

describe("money: a numeric(14, 2) in the database, a decimal string in the application", () => {
	it("writes the amount with its two digits, and not the minor units", () => {
		// Minor units in a numeric(14, 2) would be a sum a hundred times greater.
		expect(moneyTable.value.mapToDriverValue("800.00")).toBe("800.00");
		expect(moneyTable.value.mapToDriverValue("0.05")).toBe("0.05");
		expect(moneyTable.value.mapToDriverValue("800")).toBe("800.00");
		// 802.30 * 100 is 80229.99999999999 in a double, and exact in whole numbers.
		expect(moneyTable.value.mapToDriverValue("802.30")).toBe("802.30");
	});

	it("reads the string of the driver, in its canonical form", () => {
		expect(moneyTable.value.mapFromDriverValue("800.00")).toBe("800.00");
		expect(moneyTable.value.mapFromDriverValue("0.05")).toBe("0.05");
		expect(moneyTable.value.mapFromDriverValue("0.00")).toBe("0.00");
		expect(moneyTable.value.mapFromDriverValue("802.30")).toBe("802.30");
	});

	it("loses no cent on the way there and back", () => {
		for (const amount of ["0.00", "0.01", "19.99", "800.00", "802.30"]) {
			const stored = moneyTable.value.mapToDriverValue(amount);
			expect(moneyTable.value.mapFromDriverValue(stored as string)).toBe(amount);
		}
	});

	it("fails on a wrong value, and doesn't write it in silence", () => {
		expect(() => moneyTable.value.mapToDriverValue("800 euros")).toThrow();
		expect(() => moneyTable.value.mapFromDriverValue("800 euros")).toThrow();
		// More than two digits mean that somebody wrote past the column.
		expect(() => moneyTable.value.mapFromDriverValue("800.005")).toThrow();
	});
});

describe("instant: a timestamptz(3) in the database, ISO 8601 in the application", () => {
	it("writes a Date", () => {
		expect(instantTable.value.mapToDriverValue("2026-08-16T09:30:00.000Z")).toEqual(
			new Date("2026-08-16T09:30:00.000Z"),
		);
		expect(instantTable.value.mapToDriverValue("1970-01-01T00:00:00.000Z")).toEqual(new Date(0));
	});

	// A `Date` let through would look right in every answer, as `JSON.stringify` writes it as ISO too.
	// Only the type would lie.
	it("reads the Date of the driver, and gives a string in UTC", () => {
		const value = instantTable.value.mapFromDriverValue(new Date("2026-08-16T09:30:00.000Z"));
		expect(value).toBe("2026-08-16T09:30:00.000Z");
		expect(typeof value).toBe("string");
	});

	it("brings an offset to UTC: the moment is kept, and not the way it was written", () => {
		const stored = instantTable.value.mapToDriverValue("2026-08-16T12:30:00.000+03:00");
		expect(instantTable.value.mapFromDriverValue(stored as Date)).toBe("2026-08-16T09:30:00.000Z");
	});

	it("fails on a wrong value, and doesn't write it in silence", () => {
		expect(() => instantTable.value.mapToDriverValue("last night")).toThrow();
		expect(() => instantTable.value.mapFromDriverValue(new Date(Number.NaN))).toThrow();
	});
});
