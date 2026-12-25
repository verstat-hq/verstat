import { type ApiErrorResponse, ErrorCode, TransportErrorCode } from "@verstat/contract";
import { ApiError } from "./api-error.js";

/**
 * Brings any error to one {@link ApiError}. There are three levels of them:
 *  1. a refusal in the form of the contract, `{ error: { code, message, details } }`;
 *  2. an HTTP answer in another form, such as a page of HTML that a proxy gives for 401, 403, 404
 *     or 5xx;
 *  3. a failure without an answer: a cancelled request (`AbortError`), a broken network (`TypeError`).
 *
 * `onUnauthorized` is called when the status is 401, on whatever level.
 */
export async function normalizeApiError(
	err: unknown,
	res?: Response,
	onUnauthorized?: () => void,
): Promise<ApiError> {
	// Already brought to the form below: only the hook of 401 is left to call.
	if (err instanceof ApiError) {
		if (err.status === 401) onUnauthorized?.();
		return err;
	}

	// Level 3: the request was cancelled on purpose.
	if (isAbortError(err)) {
		return new ApiError(TransportErrorCode.Aborted, "Request was aborted");
	}

	// Levels 1 and 2: there is an HTTP answer.
	if (res) {
		if (res.status === 401) onUnauthorized?.();

		const envelope = await readJsonEnvelope(res);
		if (envelope?.error?.code) {
			return new ApiError(
				envelope.error.code,
				envelope.error.message || res.statusText || `HTTP Error ${res.status}`,
				res.status,
				envelope.error.details,
			);
		}

		return fromHttpStatus(res);
	}

	// Level 3: the network failed, and there is no answer: `fetch` throws a TypeError.
	if (isTypeError(err)) {
		return new ApiError(
			TransportErrorCode.NetworkError,
			(err as Error).message || "Network request failed",
		);
	}

	const message = err instanceof Error ? err.message : String(err);
	return new ApiError(ErrorCode.Internal, message || "Unknown error occurred");
}

/** The codes of a bare HTTP status, when the body isn't in the form of the contract. */
function fromHttpStatus(res: Response): ApiError {
	switch (res.status) {
		case 401:
			return new ApiError(ErrorCode.Unauthorized, "Unauthorized", 401);
		case 403:
			return new ApiError(ErrorCode.Forbidden, "Forbidden", 403);
		case 404:
			return new ApiError(ErrorCode.RouteNotFound, "Not Found", 404);
		case 504:
			return new ApiError(TransportErrorCode.Timeout, "Gateway Timeout", 504);
		default:
			if (res.status >= 500) {
				return new ApiError(
					TransportErrorCode.NetworkError,
					res.statusText || `Server Error ${res.status}`,
					res.status,
				);
			}
			return new ApiError(
				ErrorCode.Internal,
				res.statusText || `HTTP Error ${res.status}`,
				res.status,
			);
	}
}

/**
 * Tries to read the body as an error of the contract; a body that isn't JSON gives `undefined`.
 *
 * `Partial`, because the body may come from a proxy in front of the server and hold anything: the
 * caller checks that `error` is there.
 */
async function readJsonEnvelope(res: Response): Promise<Partial<ApiErrorResponse> | undefined> {
	try {
		return (await res.clone().json()) as Partial<ApiErrorResponse>;
	} catch {
		return undefined;
	}
}

function isAbortError(err: unknown): boolean {
	return (
		(err instanceof DOMException && err.name === "AbortError") ||
		(err instanceof Error && err.name === "AbortError")
	);
}

function isTypeError(err: unknown): boolean {
	return err instanceof TypeError || (err instanceof Error && err.name === "TypeError");
}
