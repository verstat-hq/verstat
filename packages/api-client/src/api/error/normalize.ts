import {
	type ApiErrorResponse,
	ErrorCode,
	TransportErrorCode,
	type ValidationErrorDetail,
} from "@verstat/contract";
import { ApiError } from "./api-error.js";

/**
 * Brings any error to one {@link ApiError}. There are three levels of them:
 *  1. a refusal in the form of the contract, `{ error: { code, message, details } }`;
 *  2. an HTTP answer in another form, such as a page of HTML that a proxy gives for 401, 403, 404
 *     or 5xx;
 *  3. a failure without a proper answer: a cancelled request (`AbortError`), a limit of time that
 *     ran out (`TimeoutError`), a broken network (`TypeError`), a success whose body isn't JSON
 *     (`SyntaxError`).
 *
 * The third level goes by the name of the exception, so it is the same for a client of a project
 * that brings nothing to one form itself.
 *
 * What was thrown stays in `cause`. The code can't tell a mistake in the code of the application
 * from a broken network, as both throw a `TypeError`; the cause has the stack that can.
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

	const { code, message, status, details } = await failureOf(err, res, onUnauthorized);
	// A refusal of the server comes with `null` for an error: nothing was thrown, and there is no cause.
	const options = err === null || err === undefined ? undefined : { cause: err };
	return new ApiError(code, message, status, details, options);
}

/** What an `ApiError` says of a failure, before it is made. */
interface Failure {
	code: string;
	message: string;
	status?: number;
	details?: ValidationErrorDetail[];
}

async function failureOf(
	err: unknown,
	res: Response | undefined,
	onUnauthorized: (() => void) | undefined,
): Promise<Failure> {
	// Level 3: the request was cancelled on purpose.
	if (isNamed(err, "AbortError")) {
		return { code: TransportErrorCode.Aborted, message: "Request was aborted" };
	}

	// Level 3: the time ran out, by the signal of `AbortSignal.timeout()`.
	if (isNamed(err, "TimeoutError")) {
		return { code: TransportErrorCode.Timeout, message: "Request timed out" };
	}

	// Levels 1 and 2: the server refused. With a success it is the exception that tells what happened
	// to its body, and not the status.
	const isRefusal = res !== undefined && !(res.ok && err);
	if (isRefusal) {
		if (res.status === 401) onUnauthorized?.();

		const envelope = await readJsonEnvelope(res);
		if (envelope?.error?.code) {
			const { code, message, details } = envelope.error;
			return {
				code,
				message: message || res.statusText || `HTTP Error ${res.status}`,
				status: res.status,
				details,
			};
		}

		return { ...fromHttpStatus(res), status: res.status };
	}

	// Level 3: the network failed, before an answer or in the middle of its body: a TypeError.
	if (err instanceof TypeError || isNamed(err, "TypeError")) {
		return {
			code: TransportErrorCode.NetworkError,
			message: messageOf(err) || "Network request failed",
		};
	}

	// Level 3: the answer came whole, and `response.json()` couldn't read it.
	if (isNamed(err, "SyntaxError")) {
		return {
			code: TransportErrorCode.BadResponse,
			message: messageOf(err) || "The answer is not JSON",
			status: res?.status,
		};
	}

	return { code: ErrorCode.Internal, message: messageOf(err) || "Unknown error occurred" };
}

/** The codes of a bare HTTP status, when the body isn't in the form of the contract. */
function fromHttpStatus(res: Response): Pick<Failure, "code" | "message"> {
	switch (res.status) {
		case 401:
			return { code: ErrorCode.Unauthorized, message: "Unauthorized" };
		case 403:
			return { code: ErrorCode.Forbidden, message: "Forbidden" };
		case 404:
			return { code: ErrorCode.RouteNotFound, message: "Not Found" };
		case 504:
			return { code: TransportErrorCode.Timeout, message: "Gateway Timeout" };
		default:
			if (res.status >= 500) {
				return {
					code: TransportErrorCode.NetworkError,
					message: res.statusText || `Server Error ${res.status}`,
				};
			}
			return { code: ErrorCode.Internal, message: res.statusText || `HTTP Error ${res.status}` };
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

/**
 * Known by its name, and not by its class: a browser throws a `DOMException`, and a library a class
 * of its own with the same name.
 */
export function isNamed(err: unknown, name: string): boolean {
	return (err instanceof Error || err instanceof DOMException) && err.name === name;
}

function messageOf(err: unknown): string {
	return err instanceof Error || err instanceof DOMException ? err.message : String(err);
}
