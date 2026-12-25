import { ErrorCode, type ValidationErrorDetail } from "@verstat/contract";
import type { ContentfulStatusCode } from "hono/utils/http-status";

/** A refusal by the rules: a service throws it, and the handler of errors makes the answer of it. */
export class AppError extends Error {
	constructor(
		/**
		 * The code of the answer. It is a string and not a closed list: each part of a server declares
		 * its own codes, and so may a product.
		 */
		readonly code: string,
		readonly status: ContentfulStatusCode,
		message?: string,
		readonly details?: ValidationErrorDetail[],
	) {
		super(message ?? code);
		this.name = "AppError";
	}
}

/**
 * Makes a refusal of the details gathered, or lets the request on when there are none.
 *
 * Gathering and throwing are apart on purpose. A check of the domain returns a list, or of three
 * mistakes a person would hear of one; and that a refusal is a 400, only the layer of HTTP knows.
 */
export function throwIfIssues(details: ValidationErrorDetail[]): void {
	if (details.length === 0) return;

	throw new AppError(ErrorCode.ValidationError, 400, undefined, details);
}
