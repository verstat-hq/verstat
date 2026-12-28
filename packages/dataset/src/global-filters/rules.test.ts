import { SemanticPeriod } from "@verstat/values";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import {
	defineGlobalFilters,
	entityFilter,
	type GlobalFilter,
	manyOfFilter,
	oneOfFilter,
	periodFilter,
	textFilter,
} from "./define.js";
import {
	decodeFilter,
	encodeFilter,
	filterDiff,
	filterRulesOf,
	resolveFilter,
	stableKey,
	toLoadValues,
} from "./rules.js";

/** The period is required, and there is a search on the server. */
const searchFilters = defineGlobalFilters({
	period: periodFilter({ required: true, initial: SemanticPeriod.Last7Days }),
	search: textFilter(),
});

/** The period is optional, and the customer narrows what is read. */
const orderFilters = defineGlobalFilters({
	period: periodFilter(),
	client: entityFilter("clients"),
});

const searches = filterRulesOf(searchFilters);
const orders = filterRulesOf(orderFilters);
const KYIV = "Europe/Kyiv";

describe("defineGlobalFilters", () => {
	it("a required filter without a value to start with is a mistake of the declaration", () => {
		// The factory doesn't compile without a value to start with; this is in case the types were
		// cast.
		const broken = { ...periodFilter(), required: true } as GlobalFilter;

		expect(() => defineGlobalFilters({ period: broken })).toThrow(
			/filter "period" is required and has no value to start with/,
		);
	});

	it("a required one without a start doesn't compile", () => {
		const probe = () => {
			// @ts-expect-error — a required filter can't be empty
			periodFilter({ required: true });
			// @ts-expect-error — there is no such semantic period
			periodFilter({ initial: "forever" });
		};
		expect(probe).toBeTypeOf("function");
	});
});

describe("filterRulesOf", () => {
	it("the required filters and the values to start with come from the declaration", () => {
		expect([...searches.required]).toEqual(["period"]);
		expect(searches.defaults).toEqual({ period: SemanticPeriod.Last7Days });
		expect(orders.required.size).toBe(0);
	});

	it("without a declaration there is no global filter at all", () => {
		expect(filterRulesOf({})).toEqual({ schema: null, required: new Set(), defaults: {} });
	});

	it("the schema of the address knows what is declared, and drops the rest with no word", () => {
		const schema = orders.schema as z.ZodType;
		expect(schema.safeParse({ period: SemanticPeriod.ThisYear }).success).toBe(true);
		expect(schema.safeParse({ period: "forever" }).success).toBe(false);
		// zod drops an unknown one with no word: a pair of dates isn't a filter here, the period took
		// its place.
		expect(schema.parse({ dateFrom: "2026-10-01T00:00:00.000Z" })).toEqual({});
	});
});

describe("resolveFilter: the order prop → address → initial → declaration", () => {
	const initial = { period: SemanticPeriod.ThisYear, client: "c1" };

	it("the address is stronger than initial: it holds what the person changed already", () => {
		const value = resolveFilter(
			{ initial, address: { period: SemanticPeriod.PreviousYear }, fixed: {} },
			orders,
		);
		expect(value).toEqual({ period: SemanticPeriod.PreviousYear, client: "c1" });
	});

	it("a prop is stronger than the address: a link doesn't replace what was fixed from the outside", () => {
		const value = resolveFilter(
			{ initial, address: { client: "c2" }, fixed: { client: "c9" } },
			orders,
		);
		expect(value.client).toBe("c9");
	});

	it("initial of the place of the call is stronger than the declaration", () => {
		const value = resolveFilter(
			{ initial: { period: SemanticPeriod.Today }, address: {}, fixed: {} },
			searches,
		);
		expect(value.period).toBe(SemanticPeriod.Today);
	});

	it("without initial, the value to start with of the declaration", () => {
		expect(resolveFilter({ initial: {}, address: {}, fixed: {} }, searches)).toEqual({
			period: SemanticPeriod.Last7Days,
		});
	});

	it("what the person cleared over the start stays cleared", () => {
		const value = resolveFilter({ initial, address: { client: null }, fixed: {} }, orders);
		expect(value.client).toBeNull();
	});

	it("a required filter cleared in the address goes back to the start", () => {
		const value = resolveFilter(
			{ initial: { period: SemanticPeriod.ThisMonth }, address: { period: null }, fixed: {} },
			searches,
		);
		expect(value.period).toBe(SemanticPeriod.ThisMonth);
	});
});

describe("filterDiff: the address holds only the difference from the start", () => {
	const start = { period: SemanticPeriod.ThisYear, client: "c1" };

	it("the same as the start: there is nothing to write", () => {
		expect(filterDiff({ ...start }, start, orders)).toEqual({});
	});

	it("what changed is written, and the start isn't", () => {
		expect(filterDiff({ ...start, period: SemanticPeriod.PreviousYear }, start, orders)).toEqual({
			period: SemanticPeriod.PreviousYear,
		});
	});

	it("what was cleared over the start is written as null", () => {
		expect(filterDiff({ ...start, client: null }, start, orders)).toEqual({ client: null });
	});

	it("an empty required filter isn't written: it goes back to the start anyway", () => {
		expect(filterDiff({ period: null }, { period: SemanticPeriod.Last7Days }, searches)).toEqual(
			{},
		);
	});

	it("the order of the fields of a pair of dates and of objects doesn't make values differ", () => {
		expect(stableKey({ a: 1, b: [2, 3] })).toBe(stableKey({ b: [2, 3], a: 1 }));
		expect(stableKey([1, 2])).not.toBe(stableKey([2, 1]));
	});
});

describe("the coding of the address", () => {
	it("letters outside of the Latin ones go through: UTF-8 is coded before base64", () => {
		const text = encodeFilter({ search: "Олена" });
		expect(decodeFilter(text, searches)).toEqual({ search: "Олена" });
	});

	it("base64url: the text has no +, no / and no =", () => {
		// The plain base64 of "Компас?" has all three signs: a "+" in a query would become a space, and
		// break the object with no word about it.
		const value = { search: "Компас?" };
		const plain = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(value))));
		expect(plain).toMatch(/\+/);
		expect(plain).toMatch(/\//);

		const text = encodeFilter(value);
		expect(text).toMatch(/^[A-Za-z0-9_-]+$/);
		expect(decodeFilter(text, searches)).toEqual(value);
	});

	it("a period and a pair of dates live through the way there and back", () => {
		const pair = ["2026-10-01T00:00:00.000Z", "2026-10-05T20:59:59.999Z"];
		expect(decodeFilter(encodeFilter({ period: pair }), orders)).toEqual({ period: pair });
		expect(decodeFilter(encodeFilter({ period: SemanticPeriod.ThisWeek }), orders)).toEqual({
			period: SemanticPeriod.ThisWeek,
		});
	});

	it("a broken address is null, and not a failure: it can be changed by hand", () => {
		expect(decodeFilter("@@@", orders)).toBeNull();
		expect(decodeFilter(btoa("{not json"), orders)).toBeNull();
		expect(decodeFilter(encodeFilter({ period: "forever" }), orders)).toBeNull();
		expect(decodeFilter(encodeFilter({ client: 42 }), orders)).toBeNull();
	});

	it("empty, or no filters declared: there is nothing to read", () => {
		expect(decodeFilter(null, orders)).toBeNull();
		expect(decodeFilter(encodeFilter({ search: "x" }), filterRulesOf({}))).toBeNull();
	});
});

describe("toLoadValues: the values as one object, a period turned into moments at the moment of the call", () => {
	// 05.10.2026 23:30 in Kyiv (UTC+3): half an hour before midnight of the tenant.
	const beforeMidnight = new Date("2026-10-05T20:30:00.000Z");
	const afterMidnight = new Date("2026-10-05T21:30:00.000Z");

	it("the key of a period goes from today in the zone of the tenant", () => {
		expect(
			toLoadValues({ period: SemanticPeriod.Today }, searchFilters, KYIV, beforeMidnight),
		).toEqual({
			period: { from: "2026-10-04T21:00:00.000Z", to: "2026-10-05T20:59:59.999Z" },
		});
	});

	it("past midnight today is the next day already", () => {
		expect(
			toLoadValues({ period: SemanticPeriod.Today }, searchFilters, KYIV, afterMidnight),
		).toEqual({
			period: { from: "2026-10-05T21:00:00.000Z", to: "2026-10-06T20:59:59.999Z" },
		});
	});

	it("a pair of dates goes as it is", () => {
		const pair = ["2026-09-01T00:00:00.000Z", "2026-09-02T00:00:00.000Z"];
		expect(toLoadValues({ period: pair }, orderFilters, KYIV)).toEqual({
			period: { from: pair[0], to: pair[1] },
		});
	});

	it("what isn't set doesn't get into the values, and what is set goes as it is", () => {
		expect(toLoadValues({ period: null, client: null }, orderFilters, KYIV)).toEqual({});
		expect(toLoadValues({ client: "c1" }, orderFilters, KYIV)).toEqual({ client: "c1" });
	});

	it("what isn't declared doesn't get into the values, even when the filter has it", () => {
		expect(toLoadValues({ client: "c1", stranger: 1 }, orderFilters, KYIV)).toEqual({
			client: "c1",
		});
	});

	it("a component without filters gets an empty object", () => {
		expect(toLoadValues({}, {}, KYIV)).toEqual({});
	});
});

/** A choice of a list. */
const choiceFilters = defineGlobalFilters({
	services: manyOfFilter(),
	branch: oneOfFilter(),
});
const choices = filterRulesOf(choiceFilters);

describe("a choice of a list", () => {
	it("the value goes into the reading as it is: a text and a list", () => {
		expect(toLoadValues({ services: ["145", "856"], branch: "s1" }, choiceFilters, KYIV)).toEqual({
			services: ["145", "856"],
			branch: "s1",
		});
	});

	it("a list lives through the address", () => {
		const value = { services: ["145", "Painting"], branch: "s1" };
		expect(decodeFilter(encodeFilter(value), choices)).toEqual(value);
	});

	it("an empty list in the address is no value: the screen opens with the start", () => {
		expect(decodeFilter(encodeFilter({ services: [] }), choices)).toBeNull();
	});

	it("the same set is no change, and another order is", () => {
		expect(stableKey(["145", "856"])).toBe(stableKey(["145", "856"]));
		expect(stableKey(["145", "856"])).not.toBe(stableKey(["856", "145"]));
	});

	it("a required one without a start doesn't compile", () => {
		const probe = () => {
			// @ts-expect-error — a required filter can't be empty
			manyOfFilter({ required: true });
			// @ts-expect-error — the value of many of is a list, and not a text
			manyOfFilter({ initial: "145" });
		};
		expect(probe).toBeTypeOf("function");
	});
});
