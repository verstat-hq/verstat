import type { ApiError } from "@verstat/api-client";
import { ErrorCode } from "@verstat/contract";
import { AuthErrorCode } from "../shared/error-code.js";

/** How a request of sign-in ended, when the refusal isn't about one field: a key of the dictionary. */
export type RequestErrorKey =
	"errors.invalidCredentials" | "errors.rateLimited" | "errors.unavailable" | "errors.unknown";

export function requestErrorKey(error: ApiError): RequestErrorKey {
	if (error.code === AuthErrorCode.InvalidCredentials) return "errors.invalidCredentials";
	if (error.code === ErrorCode.RateLimited) return "errors.rateLimited";
	return error.isRetryable ? "errors.unavailable" : "errors.unknown";
}
