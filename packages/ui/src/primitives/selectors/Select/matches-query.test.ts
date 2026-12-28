import { describe, expect, it } from "vitest";
import { matchesQuery } from "./matches-query.js";

const CAPTION = "+380 67 123 4567 · 12 Garden Street";

describe("the search of a select", () => {
	it("finds a part of a line, in any case", () => {
		expect(matchesQuery("Olena Kovalchuk", " koval ")).toBe(true);
		expect(matchesQuery("Olena Kovalchuk", "melnyk")).toBe(false);
	});

	// The number is shown grouped, and a person groups it their own way, or not at all.
	it.each([
		["as it is shown", "67 123"],
		["with no groups", "0671234567"],
		["in groups of their own", "067 12 345"],
		["with brackets and hyphens", "(067) 123-45-67"],
		["as it is kept", "+380671234567"],
	])("finds a phone typed %s", (_name, query) => {
		expect(matchesQuery(CAPTION, query)).toBe(true);
		expect(matchesQuery("+380671234567", query)).toBe(true);
	});

	it("doesn't find another phone", () => {
		expect(matchesQuery(CAPTION, "067 124")).toBe(false);
	});

	it.each([
		["a minus is not a hyphen", "Discount 5", "-5"],
		["digits with a word between them are not one number", "12 Garden Street, 34", "1234"],
		["a query with words is taken as it is", "Flat 1 2", "flat 12"],
	])("%s", (_name, line, query) => {
		expect(matchesQuery(line, query)).toBe(false);
	});
});
