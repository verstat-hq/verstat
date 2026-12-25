import { type ApiErrorResponse, ErrorCode } from "@verstat/contract";
import type { Context, ErrorHandler } from "hono";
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

/**
 * What the headers of an answer say of its body. The body is made anew here, so these would lie of it:
 * a browser would cut it at a foreign length, or unpack what was never packed.
 */
const HEADERS_OF_A_BODY = new Set([
	"content-encoding",
	"content-length",
	"content-range",
	"content-type",
	"transfer-encoding",
]);

/**
 * Moves the headers of the answer that an exception carries in `res` to the answer made here. A
 * refusal may be told by them as much as by the status: without `WWW-Authenticate` a browser doesn't
 * ask for a password.
 */
function keepHeaders(c: Context, res: Response): void {
	for (const [name, value] of res.headers) {
		if (HEADERS_OF_A_BODY.has(name)) continue;
		// These two may have been set already, by CORS or by a session, and each value counts.
		c.header(name, value, { append: name === "set-cookie" || name === "vary" });
	}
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
			if (err.res) keepHeaders(c, err.res);
			return c.json(
				{
					error: {
						code: codeOfStatus(err.status),
						...(err.message ? { message: err.message } : {}),
					},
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
