import type { z } from "zod";
import type { ValidationErrorDetail } from "../api/response.js";
import { ValidationErrorCode } from "./codes.js";

/**
 * The address of a field in the body of a request: `name`, `lines[1].amount`.
 *
 * **The index of an array is in brackets, and not after a dot.** In a flat form the address is just
 * the name of the field; in a composite one the same string holds a path, and `lines.1.amount`
 * reads two ways, as `1` in it can't be told from the name of a property. Brackets answer that
 * without an explanation, and Formik, React Hook Form and Bean Validation address nested fields the
 * same way.
 *
 * Nothing is escaped, on purpose: the names of fields come from the models, that is, from code, and
 * have no dots or brackets in them. When one does, the rule has to be written, not hoped for.
 */
export function formatFieldPath(path: PropertyKey[]): string {
	return path.reduce<string>((address, segment) => {
		if (typeof segment === "number") return `${address}[${segment}]`;
		return address ? `${address}.${String(segment)}` : String(segment);
	}, "");
}

/** A message written as a code: `MAX_PERIOD_EXCEEDED`. A phrase doesn't match it. */
const CODE_PATTERN = /^[A-Z][A-Z0-9_]*$/;

/**
 * Turns the issues of zod into a list a machine reads, `ValidationErrorDetail[]`, with no text in a
 * human language: an interface picks the text by the code.
 *
 * `input` is **what was checked**, whole. Without it an empty field can't be told from one filled in
 * wrongly: zod 4 gives one issue, `invalid_type`, for both, and doesn't put the value into it. Read
 * as "there is no field", it would call a fraction in place of an integer a required field, though
 * the person has filled it in.
 *
 * One rule for every check: where the address of the field is empty, the code is `REQUIRED`,
 * whatever zod caught it by. A choice that wasn't made is "not filled in" too, and not "not in the
 * list".
 */
export function formatZodIssues(
	issues: readonly z.core.$ZodIssue[],
	input: unknown,
): ValidationErrorDetail[] {
	return issues.map((issue) => ({
		field: issue.path.length > 0 ? formatFieldPath(issue.path) : "query",
		...describeIssue(issue, valueAt(input, issue.path)),
	}));
}

/** The code and the parameters of an issue: a detail without its address. */
type IssueDescription = Omit<ValidationErrorDetail, "field">;

function describeIssue(issue: z.core.$ZodIssue, found: FoundValue): IssueDescription {
	// The code of the author of the schema goes before the rule here: they know what the check is of.
	if (issue.code === "custom" && CODE_PATTERN.test(issue.message)) {
		const hasParams = issue.params !== undefined && Object.keys(issue.params).length > 0;
		return { code: issue.message, ...(hasParams ? { params: issue.params } : {}) };
	}

	if (found.known && (found.value === undefined || found.value === null)) {
		return { code: ValidationErrorCode.Required };
	}

	switch (issue.code) {
		case "invalid_type":
			return {
				code: ValidationErrorCode.InvalidType,
				params: { expected: issue.expected, ...receivedOf(issue, found) },
			};

		case "too_small": {
			if (issue.origin !== "string") {
				return { code: ValidationErrorCode.TooSmall, ...bound("min", issue.minimum) };
			}
			// `.min(1)` of a string means "not empty", and not "longer than zero".
			return issue.minimum === 1
				? { code: ValidationErrorCode.Required }
				: { code: ValidationErrorCode.TooShort, ...bound("min", issue.minimum) };
		}

		case "too_big":
			return {
				code: issue.origin === "string" ? ValidationErrorCode.TooLong : ValidationErrorCode.TooBig,
				...bound("max", issue.maximum),
			};

		case "invalid_format":
			return { code: FORMAT_CODES[issue.format] ?? ValidationErrorCode.InvalidFormat };

		case "invalid_value":
			return { code: ValidationErrorCode.InvalidOption, params: { options: issue.values } };

		case "not_multiple_of":
			return { code: ValidationErrorCode.NotMultipleOf };

		// A key of a record that failed the schema of the key is the same "the schema knows no such
		// field".
		case "unrecognized_keys":
		case "invalid_key":
			return { code: ValidationErrorCode.UnrecognizedKeys };

		case "invalid_union":
			return { code: ValidationErrorCode.InvalidUnion };

		// An element of a `Map` or a `Set`: JSON has none.
		case "invalid_element":
			return { code: ValidationErrorCode.InvalidType };

		case "custom":
			return { code: ValidationErrorCode.Custom };

		// A new kind of issue in zod doesn't compile without a decision here. Until there is one, a
		// refusal stays a refusal: an exception would turn a 400 into a 500.
		default:
			issue satisfies never;
			return { code: ValidationErrorCode.Custom };
	}
}

/** The formats with a code of their own; `INVALID_FORMAT` is enough for the rest. */
const FORMAT_CODES: Readonly<Record<string, ValidationErrorCode>> = {
	email: ValidationErrorCode.InvalidEmail,
	uuid: ValidationErrorCode.InvalidUuid,
	datetime: ValidationErrorCode.InvalidDatetime,
	// A calendar date has a code of its own and not INVALID_DATETIME: a field without a time is
	// mended otherwise, "31 February doesn't exist" and not "an ISO date and time is needed".
	date: ValidationErrorCode.InvalidDate,
};

/** A bound as a number; JSON has no `bigint`, so one doesn't go into the parameters. */
function bound(name: "min" | "max", value: number | bigint): Pick<IssueDescription, "params"> {
	return typeof value === "number" ? { params: { [name]: value } } : {};
}

/**
 * What came in place of what was expected. zod itself names it only for a `NaN`: that is how a text
 * in a number of an address is seen (`z.coerce.number()`).
 */
function receivedOf(issue: z.core.$ZodIssue, found: FoundValue): { received?: unknown } {
	if ("received" in issue) return { received: issue.received };
	if (!found.known) return {};
	return { received: Array.isArray(found.value) ? "array" : typeof found.value };
}

/** The value at the address of an issue, or "unknown" when the data have no such address. */
type FoundValue = { known: true; value: unknown } | { known: false };

/**
 * The value that the address of an issue points to.
 *
 * It is "unknown" when the schema changed the data on the way: a list of labels written with commas
 * (`?labels=a,b`) comes as a string, and the issue points to an element of an array. Such an element
 * must not be called empty: it is there, just not in the data as they came.
 */
function valueAt(input: unknown, path: readonly PropertyKey[]): FoundValue {
	let value = input;
	for (const segment of path) {
		if (value === undefined || value === null) return { known: true, value };
		if (typeof value !== "object") return { known: false };
		value = (value as Record<PropertyKey, unknown>)[segment];
	}
	return { known: true, value };
}
