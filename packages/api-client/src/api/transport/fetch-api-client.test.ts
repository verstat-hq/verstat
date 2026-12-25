import { afterEach, describe, expect, it, vi } from "vitest";
import { FetchApiClient } from "./fetch-api-client.js";

/**
 * What a reading by the method `QUERY` sends to the network.
 *
 * It is the request that is checked, and not the answer: the header and the body are an agreement
 * with the server, and without the header it may check an empty object in silence.
 */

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
