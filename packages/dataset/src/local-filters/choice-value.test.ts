import { describe, expect, it } from "vitest";
import {
	anyOfValueOf,
	booleanValueOf,
	distributionOf,
	rangeValueOf,
	selectedAnswerOf,
	selectedKeysOf,
	selectedRangeOf,
} from "./choice-value.js";
import { isActiveValue } from "./rules.js";
import { BOOLEAN_NO, BOOLEAN_YES } from "./types/boolean.js";
import { LocalFilterType } from "./types/define.js";

describe("the value of a filter ↔ the keys of the options of a component", () => {
	describe("any of", () => {
		it("the chosen keys become the value of the filter, and are read back", () => {
			const value = anyOfValueOf(["a-1", "a-2"]);

			expect(value).toEqual({ type: LocalFilterType.AnyOf, keys: ["a-1", "a-2"] });
			expect(selectedKeysOf(value ?? undefined)).toEqual(["a-1", "a-2"]);
		});

		it("nothing chosen, or a cleared select: the filter is off", () => {
			expect(anyOfValueOf([])).toBeNull();
			expect(anyOfValueOf(null)).toBeNull();
		});

		it("a filter that is off, and a value of another type: the select is empty", () => {
			expect(selectedKeysOf(undefined)).toEqual([]);
			expect(selectedKeysOf({ type: LocalFilterType.Boolean, answer: true })).toEqual([]);
		});
	});

	describe("yes or no", () => {
		it("the chosen answer becomes the value of the filter, and is read back", () => {
			const yes = booleanValueOf(BOOLEAN_YES);
			const no = booleanValueOf(BOOLEAN_NO);

			expect(yes).toEqual({ type: LocalFilterType.Boolean, answer: true });
			expect(no).toEqual({ type: LocalFilterType.Boolean, answer: false });
			expect(selectedAnswerOf(yes ?? undefined)).toBe(BOOLEAN_YES);
			expect(selectedAnswerOf(no ?? undefined)).toBe(BOOLEAN_NO);
		});

		it("no answer chosen, or a cleared select: the filter is off", () => {
			expect(booleanValueOf(null)).toBeNull();
			expect(booleanValueOf("maybe")).toBeNull();
		});

		it("a filter that is off, and a value of another type: the select is empty", () => {
			expect(selectedAnswerOf(undefined)).toBeNull();
			expect(selectedAnswerOf({ type: LocalFilterType.AnyOf, keys: ["a-1"] })).toBeNull();
		});
	});

	it("everything a select gives as a choice counts for the mechanism as a filter that is on", () => {
		for (const value of [anyOfValueOf(["a-1"]), booleanValueOf(BOOLEAN_NO)]) {
			expect(value && isActiveValue(value)).toBe(true);
		}
	});
});

describe("a range", () => {
	it("the bounds there and back; with no bound on either side the filter is off", () => {
		expect(rangeValueOf([60, null])).toEqual({ type: LocalFilterType.Range, from: 60, to: null });
		expect(rangeValueOf([null, null])).toBeNull();
		expect(selectedRangeOf({ type: LocalFilterType.Range, from: 60, to: 365 })).toEqual([60, 365]);
		expect(selectedRangeOf(undefined)).toEqual([null, null]);
	});

	it("the distribution is the number of an option as many times as it has records", () => {
		expect(
			distributionOf([
				{ key: "5", count: 2 },
				{ key: "60", count: 1 },
				{ key: "61", count: 0 },
			]),
		).toEqual([5, 5, 60]);
	});
});
