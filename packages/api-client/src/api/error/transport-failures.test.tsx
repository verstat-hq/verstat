// @vitest-environment happy-dom

import { act, renderHook } from "@testing-library/react";
import { ErrorCode, TransportErrorCode } from "@verstat/contract";
import { catalogFixture } from "@verstat/contract/testing";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useEntity } from "../../hooks/index.js";
import { BaseRepository } from "../../repositories/index.js";
import { type CompanyOwner, companyPlace, withCompany } from "../../test/company-place.js";
import { ApiModule } from "../module/index.js";
import { FetchApiClient } from "../transport/index.js";
import type { ApiError } from "./api-error.js";
import { type ApiErrorReport, setApiErrorHandler } from "./error-channel.js";

/**
 * Failures of the network, from one end to the other.
 *
 * The tests of `normalizeApiError` take a broken answer apart, and stop there. Here the whole way is
 * checked: a replaced `fetch`, then `FetchApiClient`, the bringing to one form, the repository, the
 * hook, and the channel of errors that an application shows a snackbar from.
 *
 * It is the network that is replaced, and no route "break it" is made in a server: such a route
 * would stay in a product for ever.
 */

/** A repository over a fixture: `BaseRepository` is abstract only as a class. */
class FixtureRepository extends BaseRepository<typeof catalogFixture, CompanyOwner> {}

/** The real chain over a replaced `fetch`: a mock of anything else would test the mock. */
function chainOver(fetchImpl: typeof fetch) {
	vi.stubGlobal("fetch", vi.fn(fetchImpl));

	const client = new FetchApiClient({ baseUrl: "https://api.test" });
	const repository = new FixtureRepository(new ApiModule(catalogFixture, companyPlace, client));

	const reports: ApiErrorReport[] = [];
	setApiErrorHandler((report) => reports.push(report));

	return { repository, reports };
}

/** The answer of a proxy when the process behind it is down: HTML in place of JSON. */
function htmlResponse(status: number): Response {
	return new Response("<!doctype html><title>502 Bad Gateway</title>", {
		status,
		headers: { "content-type": "text/html" },
	});
}

/** Reads a list, and gives what the hook and the channel saw. */
async function readList(fetchImpl: typeof fetch): Promise<{
	report: ApiErrorReport | undefined;
	error: ApiError | null;
}> {
	const { repository, reports } = chainOver(fetchImpl);
	const { result } = renderHook(() => useEntity(repository), { wrapper: withCompany("cmp_1") });

	await act(async () => {
		await result.current.getList();
	});

	return { report: reports[0], error: result.current.error };
}

afterEach(() => {
	setApiErrorHandler(null);
	vi.unstubAllGlobals();
});

describe("a failure of the network reaches the application", () => {
	it("the server didn't answer: a TypeError of the network is NETWORK_ERROR", async () => {
		const { report, error } = await readList(() =>
			Promise.reject(new TypeError("Failed to fetch")),
		);

		expect(report?.error.code).toBe(TransportErrorCode.NetworkError);
		expect(error?.code).toBe(TransportErrorCode.NetworkError);
	});

	it("a gateway didn't wait for the server: 504 is TIMEOUT", async () => {
		const { report, error } = await readList(() =>
			Promise.resolve(new Response("", { status: 504 })),
		);

		expect(report?.error.code).toBe(TransportErrorCode.Timeout);
		expect(error?.code).toBe(TransportErrorCode.Timeout);
	});

	it("a proxy gave HTML in place of JSON: 502 is NETWORK_ERROR, and nobody parses the page", async () => {
		const { report, error } = await readList(() => Promise.resolve(htmlResponse(502)));

		expect(report?.error.code).toBe(TransportErrorCode.NetworkError);
		expect(error?.code).toBe(TransportErrorCode.NetworkError);
	});

	/**
	 * The worst case: the status is a success, and the body isn't JSON. `response.json()` throws
	 * AFTER `ok` has been checked, so the way isn't the one above.
	 *
	 * It is `INTERNAL_ERROR` now. The contract has a code for it, `TransportErrorCode.BadResponse`,
	 * and nothing gives it. The test holds what happens, and not what should.
	 */
	it("the status is a success and the body isn't JSON: INTERNAL_ERROR", async () => {
		const { report, error } = await readList(() => Promise.resolve(htmlResponse(200)));

		expect(report?.error.code).toBe(ErrorCode.Internal);
		expect(error?.code).toBe(ErrorCode.Internal);
	});

	it("each of them has a message that isn't empty, and the context of the operation", async () => {
		// An application makes its message from the report: an empty text or "[object Object]" on a
		// screen is a refusal without a reason, no better than silence.
		for (const fetchImpl of [
			() => Promise.reject(new TypeError("Failed to fetch")),
			() => Promise.resolve(new Response("", { status: 504 })),
			() => Promise.resolve(htmlResponse(502)),
			() => Promise.resolve(htmlResponse(200)),
		]) {
			const { report } = await readList(fetchImpl);

			expect(report).toBeDefined();
			expect(report?.error.message.trim()).not.toBe("");
			expect(report?.error.message).not.toContain("[object");
			expect(report?.operation).toBe("list");
			expect(report?.collection).toBe(catalogFixture.name);
		}
	});

	it("a cancelled request isn't shown to a person: the channel is silent", async () => {
		// The other side of the same: not every failure of a request is an event for a person.
		const { report, error } = await readList(() => {
			const abort = new DOMException("The operation was aborted.", "AbortError");
			return Promise.reject(abort);
		});

		expect(report).toBeUndefined();
		expect(error).toBeNull();
	});
});
