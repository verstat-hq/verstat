import { ErrorCode, TransportErrorCode } from "@verstat/contract";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FetchApiClient } from "./fetch-api-client.js";

function stubFetch() {
	const fetchMock = vi.fn(
		async () =>
			new Response(JSON.stringify({ data: [], meta: {} }), {
				status: 200,
				headers: { "Content-Type": "application/json" },
			}),
	);
	vi.stubGlobal("fetch", fetchMock);
	return fetchMock;
}

function sent(fetchMock: ReturnType<typeof stubFetch>): { url: string; init: RequestInit } {
	const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
	return { url, init };
}

afterEach(() => {
	vi.unstubAllGlobals();
});

/**
 * What a reading by the method `QUERY` sends to the network.
 *
 * It is the request that is checked, and not the answer: the header and the body are an agreement
 * with the server, and without the header it may check an empty object in silence.
 */
describe("FetchApiClient.query", () => {
	const client = new FetchApiClient({ baseUrl: "http://api.test/" });

	it("sends QUERY with the parameters as a body of JSON, and an array stays an array", async () => {
		const fetchMock = stubFetch();

		await client.query("/api/companies/c1/orders", { customerId: ["a", "b"], paid: false });

		const { url, init } = sent(fetchMock);
		expect(url).toBe("http://api.test/api/companies/c1/orders");
		expect(init.method).toBe("QUERY");
		expect(init.headers).toMatchObject({ "Content-Type": "application/json" });
		expect(JSON.parse(init.body as string)).toEqual({ customerId: ["a", "b"], paid: false });
		expect(init.credentials).toBe("include");
	});

	it("without parameters the body is {}, and the header goes all the same", async () => {
		const fetchMock = stubFetch();

		await client.query("/api/companies/c1/orders");

		const { init } = sent(fetchMock);
		expect(init.body).toBe("{}");
		expect(init.headers).toMatchObject({ "Content-Type": "application/json" });
	});
});

describe("a success whose body never comes whole", () => {
	const client = new FetchApiClient({ baseUrl: "http://api.test" });

	/** The headers have come, and the body fails midway with this error. */
	function failMidway(error: unknown) {
		const body = new ReadableStream({
			start(controller) {
				controller.enqueue(new TextEncoder().encode('{"data":['));
			},
			pull(controller) {
				controller.error(error);
			},
		});
		vi.stubGlobal("fetch", async () => new Response(body, { status: 200 }));
	}

	it("a cancelling is ABORTED", async () => {
		failMidway(new DOMException("", "AbortError"));

		await expect(client.get("/api/orders")).rejects.toMatchObject({
			code: TransportErrorCode.Aborted,
		});
	});

	it("a connection that broke off is NETWORK_ERROR: the body isn't wrong, it is lost", async () => {
		failMidway(new TypeError("terminated"));

		await expect(client.get("/api/orders")).rejects.toMatchObject({
			code: TransportErrorCode.NetworkError,
			isRetryable: true,
		});
	});

	it("a limit of time that ran out is TIMEOUT", async () => {
		failMidway(new DOMException("", "TimeoutError"));

		await expect(client.get("/api/orders")).rejects.toMatchObject({
			code: TransportErrorCode.Timeout,
		});
	});
});

// Safari 27 throws an `AbortError` whatever has stopped the request; Chrome and Node.js throw the
// reason of the signal, as the standard says.
describe("a request stopped by its signal, in a browser that always throws AbortError", () => {
	const client = new FetchApiClient({ baseUrl: "http://api.test" });
	const timeOut = new DOMException("The operation timed out.", "TimeoutError");

	function stoppedBy(reason?: unknown): AbortSignal {
		const controller = new AbortController();
		controller.abort(reason);
		return controller.signal;
	}

	function fetchThrows(error: unknown) {
		vi.stubGlobal("fetch", async () => {
			throw error;
		});
	}

	it("a limit of time is TIMEOUT, with the reason of the signal for its cause", async () => {
		fetchThrows(new DOMException("Fetch is aborted", "AbortError"));

		await expect(
			client.get("/api/orders", undefined, { signal: stoppedBy(timeOut) }),
		).rejects.toMatchObject({
			code: TransportErrorCode.Timeout,
			isSilent: false,
			isRetryable: true,
			cause: timeOut,
		});
	});

	it("so it is when the time runs out in the middle of the body", async () => {
		const answer = new Response(null, { status: 200 });
		answer.json = async () => {
			throw new DOMException("Fetch is aborted", "AbortError");
		};
		vi.stubGlobal("fetch", async () => answer);

		await expect(
			client.get("/api/orders", undefined, { signal: stoppedBy(timeOut) }),
		).rejects.toMatchObject({ code: TransportErrorCode.Timeout });
	});

	it("a cancelling stays ABORTED, and silent", async () => {
		fetchThrows(new DOMException("Fetch is aborted", "AbortError"));

		await expect(
			client.get("/api/orders", undefined, { signal: stoppedBy() }),
		).rejects.toMatchObject({ code: TransportErrorCode.Aborted, isSilent: true });
	});

	it("a network that broke before the time ran out stays NETWORK_ERROR", async () => {
		fetchThrows(new TypeError("Load failed"));

		await expect(
			client.get("/api/orders", undefined, { signal: stoppedBy(timeOut) }),
		).rejects.toMatchObject({ code: TransportErrorCode.NetworkError });
	});
});

describe("a success whose body isn't JSON", () => {
	it.each([
		["a page of HTML", new Response("<!doctype html>", { status: 200 })],
		["an answer without a body", new Response(null, { status: 204 })],
	])("is BAD_RESPONSE with its status: %s", async (_, response) => {
		vi.stubGlobal("fetch", async () => response);
		const client = new FetchApiClient({ baseUrl: "http://api.test" });

		await expect(client.del("/api/orders/o1")).rejects.toMatchObject({
			code: TransportErrorCode.BadResponse,
			status: response.status,
		});
	});
});

describe("onUnauthorized", () => {
	function refuse(answer: () => Response) {
		vi.stubGlobal("fetch", async () => answer());
		const onUnauthorized = vi.fn();
		const client = new FetchApiClient({ baseUrl: "http://api.test", onUnauthorized });
		return { client, onUnauthorized };
	}
	const envelope = () =>
		new Response(JSON.stringify({ error: { code: ErrorCode.Unauthorized, message: "No" } }), {
			status: 401,
		});
	const page = () => new Response("<!doctype html>", { status: 401 });

	it.each([
		["a refusal of the contract", envelope],
		["a page of a proxy", page],
	])("is called once for one answer: %s", async (_, answer) => {
		const { client, onUnauthorized } = refuse(answer);

		await expect(client.get("/api/orders")).rejects.toMatchObject({
			code: ErrorCode.Unauthorized,
			status: 401,
		});

		expect(onUnauthorized).toHaveBeenCalledTimes(1);
	});

	it("is called for each of the requests refused at a time", async () => {
		const { client, onUnauthorized } = refuse(envelope);

		await Promise.allSettled([client.get("/api/orders"), client.get("/api/services")]);

		expect(onUnauthorized).toHaveBeenCalledTimes(2);
	});

	it("isn't called for another refusal", async () => {
		const { client, onUnauthorized } = refuse(() => new Response("", { status: 403 }));

		await expect(client.get("/api/orders")).rejects.toMatchObject({ code: ErrorCode.Forbidden });

		expect(onUnauthorized).not.toHaveBeenCalled();
	});
});
