import { formatZodIssues, ValidationErrorCode } from "@verstat/contract";
import type { z } from "zod";
import { isSelectedOptionAllowed } from "./allowed-options.js";
import { type FormValues, isBlank, toBodyValue } from "./form-values.js";
import type { FormSchemaSource, ResolvedField } from "./types.js";

/**
 * What is wrong with a field: a code and the numbers to it, in the form a server sends them in. So
 * the text under a field is the same, whoever has found the error.
 */
export interface FieldIssue {
	code: string;
	params?: Record<string, unknown>;
}

export interface CheckFieldOptions {
	model: FormSchemaSource;
	field: ResolvedField;
	values: FormValues;
	/** The values of the saved record, when one is changed; `null` when one is created. */
	saved: FormValues | null;
}

/**
 * Check one field. The rules come from `createSchema`, and not from `patchSchema`: every field of a
 * patch is optional, so what is required would be lost right where it is needed, in a form of a
 * change.
 */
export function checkField({
	model,
	field,
	values,
	saved,
}: CheckFieldOptions): FieldIssue | undefined {
	const value = toBodyValue(values[field.name], field);

	// A value was erased from a field whose schema doesn't let it be empty (`optional` without `null`):
	// the body of a change has no way to say "erase", and the change would be lost in silence.
	if (value === undefined && saved && !isBlank(saved[field.name])) {
		return { code: ValidationErrorCode.Required };
	}

	const schema = (model.createSchema.shape as Record<string, z.ZodType>)[field.name];
	const result = schema?.safeParse(value);
	if (result && !result.success) {
		const [issue] = formatZodIssues(result.error.issues, value);
		if (issue) return { code: issue.code, params: issue.params };
	}

	// The schema of a field checks a value, and knows nothing of a pair.
	return isSelectedOptionAllowed(field, values)
		? undefined
		: { code: ValidationErrorCode.InvalidOption };
}
