import { describe, expect, it } from "vitest";
import { prefixIssues } from "./validation-issues.js";

/**
 * The addresses of what is wrong in a batch. The form of a path has to be the one `formatZodIssues`
 * gives: the errors of a schema and those of the rules of a product come in one answer, and a client
 * has no place to read two forms of a path.
 */
describe("prefixIssues", () => {
	it("adds the address of the owner, and touches nothing else", () => {
		expect(
			prefixIssues("lines[1]", [
				{ field: "color", code: "INVALID_OPTION", params: { material: "steel" } },
			]),
		).toEqual([{ field: "lines[1].color", code: "INVALID_OPTION", params: { material: "steel" } }]);
	});

	it("an empty list stays empty: it can be called without a check", () => {
		expect(prefixIssues("contacts.0", [])).toEqual([]);
	});

	it("doesn't mutate the details it is given", () => {
		// Otherwise gathering the same details again would pile the prefixes up:
		// `lines.1.lines.1.color`.
		const original = [{ field: "value", code: "INVALID_FORMAT" }];
		prefixIssues("contacts.2", original);

		expect(original).toEqual([{ field: "value", code: "INVALID_FORMAT" }]);
	});
});
