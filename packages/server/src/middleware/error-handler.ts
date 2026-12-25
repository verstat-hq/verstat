import { type ApiErrorResponse, ErrorCode } from "@verstat/contract";
import type { ErrorHandler } from "hono";
import { HTTPException } from "hono/http-exception";
import { AppError } from "../errors/app-error.js";

/**
 * The code of a refusal thrown by Hono itself or by a middleware of it, such as a broken JSON or a
 * body that is too large. The request is at fault there, so `INTERNAL_ERROR` is for 5xx alone.
 */
function codeOfStatus(status: number): ErrorCode {
	if (status >= 500) return ErrorCode.Internal;
	if (status === 401) return ErrorCode.Unauthorized;
	if (status === 403) return ErrorCode.Forbidden;
	if (status === 404) return ErrorCode.RouteNotFound;
	if (status === 429) return ErrorCode.RateLimited;
	return ErrorCode.ValidationError;
}

/** Makes the answer of whatever was thrown, in the one form of errors, `ApiErrorResponse`. */
export function createErrorHandler(): ErrorHandler {
	return (err, c) => {
		if (err instanceof AppError) {
			return c.json(
				{
					error: {
						code: err.code,
						...(err.message ? { message: err.message } : {}),
						...(err.details ? { details: err.details } : {}),
					},
				} satisfies ApiErrorResponse,
				err.status,
			);
		}
		if (err instanceof HTTPException) {
			return c.json(
				{
					error: { code: codeOfStatus(err.status), message: err.message },
				} satisfies ApiErrorResponse,
				err.status,
			);
		}
		console.error("Unhandled error:", err);
		return c.json(
			{
				error: { code: ErrorCode.Internal, message: "Internal server error" },
			} satisfies ApiErrorResponse,
			500,
		);
	};
}
