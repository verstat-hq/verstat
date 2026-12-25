import { ErrorCode } from "@verstat/contract";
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
