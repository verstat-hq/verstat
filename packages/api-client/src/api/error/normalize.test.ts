import { ErrorCode, TransportErrorCode } from "@verstat/contract";
import { describe, expect, it, vi } from "vitest";
import { ApiError } from "./api-error.js";
import { normalizeApiError } from "./normalize.js";

describe("normalizeApiError", () => {
	it("returns an existing ApiError as-is and fires onUnauthorized on 401", async () => {
		const onUnauthorized = vi.fn();
		const original = new ApiError(ErrorCode.Unauthorized, "Unauthorized", 401);

		const result = await normalizeApiError(original, undefined, onUnauthorized);

		expect(result).toBe(original);
		expect(onUnauthorized).toHaveBeenCalledTimes(1);
	});

	it("level 1: parses the server JSON error envelope with details", async () => {
		const response = new Response(
			JSON.stringify({
				error: {
					code: ErrorCode.ValidationError,
					message: "Invalid field value",
					details: [{ field: "name", code: "REQUIRED" }],
				},
			}),
			{ status: 400, headers: { "Content-Type": "application/json" } },
		);

		const result = await normalizeApiError(null, response);

		expect(result).toBeInstanceOf(ApiError);
		expect(result.code).toBe(ErrorCode.ValidationError);
		expect(result.message).toBe("Invalid field value");
		expect(result.status).toBe(400);
		expect(result.details).toEqual([{ field: "name", code: "REQUIRED" }]);
		expect(result.isSilent).toBe(false);
		expect(result.isRetryable).toBe(false);
	});

	it("level 2: maps a non-JSON 401 to Unauthorized and fires onUnauthorized", async () => {
		const onUnauthorized = vi.fn();
		const response = new Response("Unauthorized html", { status: 401, statusText: "Unauthorized" });

		const result = await normalizeApiError(null, response, onUnauthorized);

		expect(result.code).toBe(ErrorCode.Unauthorized);
		expect(result.status).toBe(401);
		expect(onUnauthorized).toHaveBeenCalledTimes(1);
	});

	it("level 2: maps a non-JSON 504 to a retryable Timeout", async () => {
		const response = new Response("Gateway Timeout HTML", {
			status: 504,
			statusText: "Gateway Timeout",
		});

		const result = await normalizeApiError(null, response);

		expect(result.code).toBe(TransportErrorCode.Timeout);
		expect(result.status).toBe(504);
		expect(result.isRetryable).toBe(true);
	});

	it("level 3: maps AbortError to a silent Aborted error", async () => {
		const abortErr = new DOMException("The operation was aborted", "AbortError");

		const result = await normalizeApiError(abortErr);

		expect(result.code).toBe(TransportErrorCode.Aborted);
		expect(result.isSilent).toBe(true);
		expect(result.isRetryable).toBe(false);
	});

	it("level 3: maps TimeoutError to a retryable Timeout", async () => {
		// What `fetch` throws when the signal of `AbortSignal.timeout()` runs out.
		const result = await normalizeApiError(new DOMException("signal timed out", "TimeoutError"));

		expect(result.code).toBe(TransportErrorCode.Timeout);
		expect(result.isRetryable).toBe(true);
		expect(result.isSilent).toBe(false);
	});

	it("level 3: maps a network TypeError to a retryable NetworkError", async () => {
		const result = await normalizeApiError(new TypeError("Failed to fetch"));

		expect(result.code).toBe(TransportErrorCode.NetworkError);
		expect(result.isRetryable).toBe(true);
		expect(result.isSilent).toBe(false);
	});

	it.each([
		["a mistake in the code of the application", new TypeError("x is undefined")],
		["a cancelled request", new DOMException("", "AbortError")],
		["any other exception", new Error("boom")],
		["something that isn't an error", "boom"],
	])("keeps what was thrown in cause: %s", async (_, thrown) => {
		const result = await normalizeApiError(thrown);

		expect(result.cause).toBe(thrown);
	});

	it("gives every code of the network that the contract names, and to a client of one's own too", async () => {
		// What a client throws when it brings nothing to one form itself.
		const thrown = [
			new TypeError("Failed to fetch"),
			new DOMException("", "TimeoutError"),
			new DOMException("", "AbortError"),
			await new Response("<!doctype html>").json().catch((error) => error),
		];

		const given = await Promise.all(thrown.map((error) => normalizeApiError(error)));

		expect(given.map((error) => error.code)).toEqual(Object.values(TransportErrorCode));
	});

	it("keeps what was thrown in cause when there is an answer too", async () => {
		const thrown = new Error("boom");

		const result = await normalizeApiError(thrown, new Response("", { status: 502 }));

		expect(result.status).toBe(502);
		expect(result.cause).toBe(thrown);
	});

	it("a refusal of a server has no cause: nothing was thrown", async () => {
		const result = await normalizeApiError(null, new Response("", { status: 403 }));

		expect("cause" in result).toBe(false);
	});
});
