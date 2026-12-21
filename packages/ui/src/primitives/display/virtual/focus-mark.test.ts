import { describe, expect, it } from "vitest";
import { type FocusMark, INITIAL_FOCUS, resolveFocus } from "./focus-mark.js";

/** A sequence of keys: a row is `r:<group>:<record>`, a header is `g:<group>`. */
function at(keys: string[]): {
	keyOf: (index: number) => string;
	recordOf: (index: number) => string | null;
} {
	return {
		keyOf: (index) => keys[index]!,
		recordOf: (index) => (keys[index]!.startsWith("r:") ? keys[index]!.split(":")[2]! : null),
	};
}

const mark = (index: number, key: string): FocusMark => ({
	index,
	key,
	record: key.startsWith("r:") ? key.split(":")[2]! : null,
});

describe("resolveFocus", () => {
	it("the focus hasn't been put yet: the first item", () => {
		const { keyOf, recordOf } = at(["r::a", "r::b"]);
		expect(resolveFocus(INITIAL_FOCUS, 2, keyOf, recordOf)).toBe(0);
	});

	it("the item in its old place: the same number", () => {
		const { keyOf, recordOf } = at(["r::a", "r::b", "r::c"]);
		expect(resolveFocus(mark(1, "r::b"), 3, keyOf, recordOf)).toBe(1);
	});

	it("after a sort, it follows the record to its new place", () => {
		const { keyOf, recordOf } = at(["r::c", "r::b", "r::a"]);
		expect(resolveFocus(mark(0, "r::a"), 3, keyOf, recordOf)).toBe(2);
	});

	it("after a search the record stayed: it follows it", () => {
		const { keyOf, recordOf } = at(["r::b", "r::d"]);
		expect(resolveFocus(mark(3, "r::d"), 2, keyOf, recordOf)).toBe(1);
	});

	it("the grouping changed: the first row of the same record", () => {
		const { keyOf, recordOf } = at(["g:x", "r:x:a", "g:y", "r:y:b", "g:z", "r:z:b"]);
		expect(resolveFocus(mark(1, "r:old:b"), 6, keyOf, recordOf)).toBe(3);
	});

	it("the record is gone: the same place, and past the end the last item", () => {
		const { keyOf, recordOf } = at(["r::a", "r::c", "r::d"]);
		expect(resolveFocus(mark(1, "r::b"), 3, keyOf, recordOf)).toBe(1);
		expect(resolveFocus(mark(7, "r::x"), 3, keyOf, recordOf)).toBe(2);
	});

	it("the record is gone: the place where it was seen last, not where it was chosen", () => {
		const { keyOf, recordOf } = at(["r::a", "r::c", "r::d", "r::e", "r::f"]);
		expect(resolveFocus(mark(0, "r::b"), 5, keyOf, recordOf, 3)).toBe(3);
	});

	it("the item where it was seen last: found without going through the items", () => {
		const { keyOf, recordOf } = at(["r::c", "r::a", "r::b"]);
		expect(resolveFocus(mark(0, "r::b"), 3, keyOf, recordOf, 2)).toBe(2);
	});

	it("the header of a group: it follows its key", () => {
		const { keyOf, recordOf } = at(["g:y", "r:y:b", "g:x", "r:x:a"]);
		expect(resolveFocus(mark(0, "g:x"), 4, keyOf, recordOf)).toBe(2);
	});

	it("an empty set: zero", () => {
		const { keyOf, recordOf } = at([]);
		expect(resolveFocus(mark(4, "r::a"), 0, keyOf, recordOf)).toBe(0);
	});
});
