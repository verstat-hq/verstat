import type { ValidationErrorDetail } from "../api/response.js";

/**
 * Adds the address of their owner to details: `amount` → `lines[1].amount`.
 *
 * It is for a request that creates several entities at once. The check of each knows the names of
 * its own fields alone, and rightly so: a rule about an amount doesn't have to remember that its
 * line is the second one. The address is added by whoever gathers the answer from its parts.
 *
 * The form is that of `formatZodIssues`: an index in brackets, nesting by a dot. Otherwise a client
 * would have to read two kinds of a path in one answer, as the errors of a schema and those of the
 * rules of a product come together.
 */
export function prefixIssues(
	prefix: string,
	details: ValidationErrorDetail[],
): ValidationErrorDetail[] {
	return details.map((detail) => ({ ...detail, field: `${prefix}.${detail.field}` }));
}

/** The address of an element of an array: `lines` + 1 → `lines[1]`. */
export function indexedPrefix(collection: string, index: number): string {
	return `${collection}[${index}]`;
}
