import {
	ValidationErrorCode as ValueErrorCode,
	zIsoDuration,
	zPhoneNumber,
	zPlainDate,
	zPrice,
	zWeightKg,
} from "@verstat/values";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import type { ValidationErrorDetail } from "../api/response.js";
import { ValidationErrorCode } from "./codes.js";
import { formatZodIssues } from "./zod-issues.js";

/** Checks `input` by a schema and gives the details of the refusal. If it passed, the test is wrong. */
function detailsOf(schema: z.ZodType, input: unknown): ValidationErrorDetail[] {
	const result = schema.safeParse(input);
	if (result.success) throw new Error("the schema accepted the value");
	return formatZodIssues(result.error.issues, input);
}

describe("formatZodIssues", () => {
	it("turns an empty string under min(1) into REQUIRED", () => {
		const schema = z.object({ firstName: z.string().min(1) });

		expect(detailsOf(schema, { firstName: "" })).toEqual([
			{ field: "firstName", code: "REQUIRED" },
		]);
	});

	it("gives the bounds of the length of a string as parameters", () => {
		const schema = z.object({ note: z.string().min(3).max(5) });

		expect(detailsOf(schema, { note: "123456" })).toEqual([
			{ field: "note", code: "TOO_LONG", params: { max: 5 } },
		]);
		expect(detailsOf(schema, { note: "12" })).toEqual([
			{ field: "note", code: "TOO_SHORT", params: { min: 3 } },
		]);
	});

	it("gives a wrong e-mail and a wrong pattern their codes", () => {
		const schema = z.object({ email: z.email(), phone: z.string().regex(/^\+\d+$/) });

		expect(detailsOf(schema, { email: "invalid", phone: "abc" })).toEqual([
			{ field: "email", code: "INVALID_EMAIL" },
			{ field: "phone", code: "INVALID_FORMAT" },
		]);
	});

	it("gives a value outside an enum with the options", () => {
		const schema = z.object({ status: z.enum(["new", "done"]) });

		expect(detailsOf(schema, { status: "invalid" })).toEqual([
			{ field: "status", code: "INVALID_OPTION", params: { options: ["new", "done"] } },
		]);
	});

	it("gives a .refine() of its own with its code and parameters", () => {
		const schema = z.object({ dateTo: z.string() }).refine(() => false, {
			message: "MAX_PERIOD_EXCEEDED",
			params: { maxDays: 90 },
		});

		expect(detailsOf(schema, { dateTo: "2026-07-22" })).toEqual([
			{ field: "query", code: "MAX_PERIOD_EXCEEDED", params: { maxDays: 90 } },
		]);
	});
});

/**
 * zod 4 gives one issue, `invalid_type`, for an empty field and for one filled in wrongly, and has
 * no value in it. Were both called `REQUIRED`, a server would answer "a required field" to a
 * fraction in place of an integer.
 */
describe("empty and filled in wrongly are different refusals", () => {
	const schema = z.object({
		count: z.number().int(),
		title: z.string(),
		status: z.enum(["new", "done"]),
	});
	const valid = { count: 1, title: "a", status: "new" };

	it.each([
		["no field", undefined],
		["null", null],
	])("%s is REQUIRED, whatever check of zod caught it", (_name, empty) => {
		expect(detailsOf(schema, { count: empty, title: empty, status: empty })).toEqual([
			{ field: "count", code: "REQUIRED" },
			{ field: "title", code: "REQUIRED" },
			{ field: "status", code: "REQUIRED" },
		]);
	});

	it.each([
		["a fraction for an integer", { count: 1.5 }, "count", { expected: "int", received: "number" }],
		["a text for a number", { count: "5" }, "count", { expected: "number", received: "string" }],
		["a number for a text", { title: 5 }, "title", { expected: "string", received: "number" }],
		["a list for a text", { title: ["a"] }, "title", { expected: "string", received: "array" }],
	])("%s is INVALID_TYPE", (_name, wrong, field, params) => {
		expect(detailsOf(schema, { ...valid, ...wrong })).toEqual([
			{ field, code: "INVALID_TYPE", params },
		]);
	});

	it("a parameter of an address: a text for a number is INVALID_TYPE, a missing one is REQUIRED", () => {
		const query = z.object({ limit: z.coerce.number() });

		expect(detailsOf(query, { limit: "abc" })).toEqual([
			{ field: "limit", code: "INVALID_TYPE", params: { expected: "number", received: "NaN" } },
		]);
		expect(detailsOf(query, {})).toEqual([{ field: "limit", code: "REQUIRED" }]);
	});

	it("no body at all is REQUIRED at the address of the request", () => {
		expect(detailsOf(schema, undefined)).toEqual([{ field: "query", code: "REQUIRED" }]);
	});

	it("an empty field inside an element of an array is REQUIRED too", () => {
		const nested = z.object({ rows: z.array(z.object({ count: z.number() })) });

		expect(detailsOf(nested, { rows: [{ count: 1 }, {}] })).toEqual([
			{ field: "rows[1].count", code: "REQUIRED" },
		]);
	});

	it("an element of a transformed value isn't called empty", () => {
		// `?labels=a,long`: the data hold a string, and the address points to an element of a list.
		const query = z.object({
			labels: z
				.string()
				.transform((value) => value.split(","))
				.pipe(z.array(z.string().max(3))),
		});

		expect(detailsOf(query, { labels: "a,long" })).toEqual([
			{ field: "labels[1]", code: "TOO_LONG", params: { max: 3 } },
		]);
	});

	it("the code of the author of a check goes before the rule of an empty field", () => {
		const range = z
			.object({ from: z.string(), to: z.string().nullish() })
			.refine((value) => Boolean(value.to), { message: "DEPENDENCY_MISSING", path: ["to"] });

		expect(detailsOf(range, { from: "a" })).toEqual([{ field: "to", code: "DEPENDENCY_MISSING" }]);
	});
});

/**
 * An interface picks a text by its code, so a code outside the list is a raw code under a field.
 * Every kind of issue that zod can give is gathered here.
 */
describe("the formatter gives no code outside the list", () => {
	const known = new Set<string>(Object.values(ValidationErrorCode));

	it.each<[string, z.ZodType, unknown, ValidationErrorCode]>([
		["invalid_type", z.string(), 5, ValidationErrorCode.InvalidType],
		["too_small", z.number().min(5), 1, ValidationErrorCode.TooSmall],
		["too_big", z.number().max(5), 9, ValidationErrorCode.TooBig],
		["invalid_format", z.url(), "abc", ValidationErrorCode.InvalidFormat],
		["the format uuid", z.uuid(), "abc", ValidationErrorCode.InvalidUuid],
		["the format datetime", z.iso.datetime(), "abc", ValidationErrorCode.InvalidDatetime],
		["the format date", z.iso.date(), "abc", ValidationErrorCode.InvalidDate],
		["not_multiple_of", z.number().multipleOf(5), 7, ValidationErrorCode.NotMultipleOf],
		["unrecognized_keys", z.strictObject({}), { extra: 1 }, ValidationErrorCode.UnrecognizedKeys],
		[
			"invalid_key",
			z.record(z.string().max(1), z.number()),
			{ long: 1 },
			ValidationErrorCode.UnrecognizedKeys,
		],
		["invalid_union", z.union([z.string(), z.number()]), true, ValidationErrorCode.InvalidUnion],
		["invalid_value", z.enum(["a", "b"]), "c", ValidationErrorCode.InvalidOption],
		[
			"invalid_element",
			z.map(z.object({}), z.string()),
			new Map([[{}, 5]]),
			ValidationErrorCode.InvalidType,
		],
		["custom without a code", z.string().refine(() => false), "a", ValidationErrorCode.Custom],
		[
			"custom with a phrase",
			z.string().refine(() => false, "Bad value"),
			"a",
			ValidationErrorCode.Custom,
		],
	])("%s", (_name, schema, input, expected) => {
		const codes = detailsOf(schema, input).map((detail) => detail.code);

		expect(codes).toEqual([expected]);
		expect(codes.every((code) => known.has(code))).toBe(true);
	});
});

/**
 * The schemas of values are the most dangerous place for a text in place of a code: `.refine()`
 * gives an issue of the kind `custom`, and its `message` goes into `details[].code`.
 * `@verstat/values` declares its codes itself; this block guards that they arrive as codes.
 */
describe("formatZodIssues: the schemas of values give codes, not texts", () => {
	it.each([
		["price", zPrice, "not-money", ValueErrorCode.InvalidMoney],
		["duration", zIsoDuration, "an hour and a half", ValueErrorCode.InvalidDuration],
		["birthDate", zPlainDate, "2026-02-31", ValidationErrorCode.InvalidDate],
	])("%s → %s", (field, schema, badValue, expected) => {
		expect(detailsOf(z.object({ [field]: schema }), { [field]: badValue })).toEqual([
			{ field, code: expected },
		]);
	});

	it("phone → INVALID_FORMAT (a pattern), weightKg → TOO_SMALL with its bound", () => {
		const schema = z.object({ phone: zPhoneNumber, weightKg: zWeightKg });

		expect(detailsOf(schema, { phone: "+38 (050) 123-45-67", weightKg: 0 })).toEqual([
			{ field: "phone", code: ValidationErrorCode.InvalidFormat },
			{ field: "weightKg", code: ValidationErrorCode.TooSmall, params: { min: 0 } },
		]);
	});
});

describe("the address of a field in a nested body", () => {
	/**
	 * One request creates several entities, and the address of what is wrong has to say in which of
	 * them. The index is in brackets: in `lines.1.amount` a number can't be told from the name of a
	 * property, and such a path can be read only by whoever knows the schema.
	 */
	const schema = z.object({
		customer: z.object({ firstName: z.string().min(1) }),
		lines: z.array(z.object({ name: z.string().min(1), size: z.object({ cm: z.number() }) })),
	});

	it("an element of an array is addressed by brackets", () => {
		const details = detailsOf(schema, {
			customer: { firstName: "Olena" },
			lines: [
				{ name: "Table", size: { cm: 4 } },
				{ name: "", size: { cm: 5 } },
			],
		});

		expect(details[0]?.field).toBe("lines[1].name");
	});

	it("nesting inside an element stays a dot", () => {
		const details = detailsOf(schema, {
			customer: { firstName: "Olena" },
			lines: [{ name: "Table", size: { cm: "a lot" } }],
		});

		expect(details[0]?.field).toBe("lines[0].size.cm");
	});

	it("in a flat form the address is still just the name of the field", () => {
		// Brackets come only where there is an array: the errors of an ordinary form of an entity read
		// by the names of its fields.
		const details = detailsOf(z.object({ name: z.string().min(1) }), { name: "" });

		expect(details[0]?.field).toBe("name");
	});
});
