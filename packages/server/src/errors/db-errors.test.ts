import { describe, expect, it } from "vitest";
import { isForeignKeyViolation, isUniqueViolation, violatedConstraint } from "./db-errors.js";

describe("isForeignKeyViolation", () => {
	it.each(["23503", "23001"])(
		"knows the SQLSTATE %s, in the error itself and in its cause",
		(code) => {
			expect(isForeignKeyViolation({ code })).toBe(true);
			expect(isForeignKeyViolation(new Error("query failed", { cause: { code } }))).toBe(true);
		},
	);

	it("doesn't take another violation for it, nor the words of a message", () => {
		expect(isForeignKeyViolation({ code: "23505" })).toBe(false);
		for (const words of [
			"FOREIGN KEY constraint failed",
			'insert or update on table "parts" violates foreign key constraint "parts_repair_id_fkey"',
		]) {
			expect(isForeignKeyViolation(new Error(words))).toBe(false);
			expect(isForeignKeyViolation(new Error("query failed", { cause: new Error(words) }))).toBe(
				false,
			);
		}
		expect(isForeignKeyViolation(null)).toBe(false);
	});
});

// A broken uniqueness without a database, in the form in which `pg` gives it: the SQLSTATE in `code`
// and the name of the constraint in `constraint`. An `Error` with it in `cause` stands for a wrapper.
const pgUniqueViolation = { code: "23505", constraint: "uq_items_name" };

describe("isUniqueViolation", () => {
	it("knows the SQLSTATE 23505, in the error itself and in its cause", () => {
		expect(isUniqueViolation(pgUniqueViolation)).toBe(true);
		expect(isUniqueViolation(new Error("query failed", { cause: pgUniqueViolation }))).toBe(true);
	});

	it("doesn't take another violation for it, nor the words of a message", () => {
		expect(isUniqueViolation({ code: "23503" })).toBe(false);
		expect(isUniqueViolation(new Error("duplicate key value violates unique constraint"))).toBe(
			false,
		);
		expect(isUniqueViolation(null)).toBe(false);
	});
});

describe("violatedConstraint", () => {
	it("gives the name of the constraint, from the error itself and from its cause", () => {
		expect(violatedConstraint(pgUniqueViolation)).toBe("uq_items_name");
		expect(violatedConstraint(new Error("query failed", { cause: pgUniqueViolation }))).toBe(
			"uq_items_name",
		);
	});

	it("gives undefined when there is no name", () => {
		expect(violatedConstraint({ code: "23505" })).toBeUndefined();
		expect(violatedConstraint("23505")).toBeUndefined();
	});
});
