import { zValidator } from "@hono/zod-validator";
import { ErrorCode, formatZodIssues } from "@verstat/contract";
import type { Env, ValidationTargets } from "hono";
import type { ZodType } from "zod";
import { AppError } from "./errors/app-error.js";

/**
 * What `validate` returns: a middleware that never answers by itself, since a refusal is thrown.
 *
 * The type is named, and not left to be inferred. An inferred one is unrolled in the declarations of
 * the package, and the compiler writes a condition of `zValidator` there in a way that turns a body
 * of JSON into `any`: the client of a project would take any body, while on the sources the type is
 * right. A test on the built package holds it.
 */
type Checked<Schema extends ZodType, Target extends keyof ValidationTargets> = ReturnType<
	typeof zValidator<Schema, Target, Env, string, () => void>
>;

/**
 * Checks a part of a request by a schema. A refusal has the form of the contract,
 * `VALIDATION_ERROR` with a code for each field, and the handler gets the checked value from
 * `c.req.valid(target)`.
 */
export function validate<Schema extends ZodType, Target extends keyof ValidationTargets>(
	target: Target,
	schema: Schema,
): Checked<Schema, Target> {
	return zValidator(target, schema, (result) => {
		if (!result.success) {
			// `data` is what has come: without it an empty field can't be told from a wrong one.
			const details = formatZodIssues(result.error.issues, result.data);
			throw new AppError(ErrorCode.ValidationError, 400, undefined, details);
		}
	});
}
