import { defineGlobalFilters, entityFilter, periodFilter } from "@verstat/dataset";
import { SemanticPeriod } from "@verstat/values";
import { describe, expect, it } from "vitest";
import { canApplyDraft, changedKeysOf } from "./filter-draft.js";

const NOTHING_FIXED: ReadonlySet<string> = new Set();

describe("the draft of the global filters: what is changed", () => {
	it("takes a change that differs from what is applied as a change", () => {
		expect(changedKeysOf({ customer: "c2" }, { customer: "c1" }, NOTHING_FIXED)).toEqual([
			"customer",
		]);
	});

	it("doesn't take a change that brought the applied value back as one", () => {
		expect(changedKeysOf({ customer: "c1" }, { customer: "c1" }, NOTHING_FIXED)).toEqual([]);
	});

	it("compares the meaning and not the reference: the same pair of dates entered anew isn't a change", () => {
		const applied = { period: ["2026-09-01T00:00:00.000Z", "2026-09-30T20:59:59.999Z"] };
		const edits = { period: ["2026-09-01T00:00:00.000Z", "2026-09-30T20:59:59.999Z"] };

		expect(changedKeysOf(edits, applied, NOTHING_FIXED)).toEqual([]);
	});

	it("takes clearing what was set as a change, and clearing what is empty anyway as none", () => {
		expect(changedKeysOf({ customer: null }, { customer: "c1" }, NOTHING_FIXED)).toEqual([
			"customer",
		]);
		expect(changedKeysOf({ customer: null }, {}, NOTHING_FIXED)).toEqual([]);
	});

	it("never changes what the place has fixed", () => {
		expect(changedKeysOf({ customer: "c2" }, { customer: "c1" }, new Set(["customer"]))).toEqual(
			[],
		);
	});
});

describe("the draft of the global filters: whether it can be applied", () => {
	const filters = defineGlobalFilters({
		period: periodFilter({ required: true, initial: SemanticPeriod.Last7Days }),
		customer: entityFilter("customers"),
	});
	const draft = { period: SemanticPeriod.ThisMonth, customer: null };

	it("can be applied when there are changes, the filters are ready and the required ones are filled in", () => {
		expect(canApplyDraft(filters, draft, 1, true)).toBe(true);
	});

	it("has nothing to apply without changes, however many filters there are", () => {
		expect(canApplyDraft(filters, draft, 0, true)).toBe(false);
	});

	it("can't be applied while the filters aren't prepared", () => {
		expect(canApplyDraft(filters, draft, 1, false)).toBe(false);
	});

	it("can't be applied with an empty required filter: the server won't take such a request", () => {
		expect(canApplyDraft(filters, { period: null, customer: "c1" }, 2, true)).toBe(false);
	});
});
