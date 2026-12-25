// @vitest-environment happy-dom
import { act, cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { ErrorCode } from "@verstat/contract";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SERVER_DOCUMENT from "../../../../packages/api-client/docs/server.md?raw";
import { consoleErrors, expectClean, openPage, WAIT } from "../../testing/site-pages";
import { channel, server } from "./demo/setup";
import { ForeignClient } from "./samples/foreign-client";
import CLIENT_SOURCE from "./samples/foreign-client.ts?raw";

/**
 * What the pages of the data promise at work: the demos stand on a server inside the page, and the
 * client of a foreign API is a sample that a reader copies.
 */

vi.setConfig({ testTimeout: 30_000 });

const press = (name: string) =>
	act(async () => fireEvent.click(screen.getByRole("button", { name })));

afterEach(() => {
	cleanup();
	consoleErrors.mockClear();
	vi.unstubAllGlobals();
});

describe("the screen of a collection", () => {
	beforeEach(() => {
		server.delay = 0;
		server.log.clear();
	});

	it("reads the services of a company, and those of another one after a change", async () => {
		await openPage("/api-client/records", "en");
		await waitFor(() => expect(screen.getByText("Bearing replacement")).toBeDefined(), WAIT);

		await act(async () => fireEvent.click(screen.getByText("Company 2")));

		await waitFor(() => expect(screen.getByText("Diagnostics")).toBeDefined(), WAIT);
		expect(screen.queryByText("Bearing replacement")).toBeNull();
		expect(server.log.read()).toEqual([
			"GET /api/companies/1/services → 200",
			"GET /api/companies/2/services → 200",
		]);
		expectClean();
	});

	it("puts a refusal under the field, and reads the list again after a creation", async () => {
		await openPage("/api-client/records", "en");
		await waitFor(() => expect(screen.getByText("Cleaning")).toBeDefined(), WAIT);

		await press("Add the service");
		await waitFor(() => expect(screen.getByText("Fill in this field")).toBeDefined(), WAIT);

		fireEvent.change(screen.getByLabelText("Name of the service"), {
			target: { value: "Greasing" },
		});
		await press("Add the service");
		await waitFor(() => expect(screen.getByText("Greasing")).toBeDefined(), WAIT);

		expect(server.log.read()).toEqual([
			"GET /api/companies/1/services → 200",
			"POST /api/companies/1/services → 400 VALIDATION_ERROR",
			"POST /api/companies/1/services → 200",
			"GET /api/companies/1/services → 200",
		]);
		expectClean();
	});
});

describe("the failures", () => {
	beforeEach(() => channel.clear());

	it("a refusal comes to the channel, and a cancelled reading doesn't", async () => {
		await openPage("/api-client/errors", "en");
		expect(channel.read()).toEqual([]);

		await press("Read twice in a row");

		await waitFor(() => expect(channel.read()).toEqual(["list of services: FORBIDDEN"]), WAIT);
		await waitFor(
			() => expect(screen.getByText(/→ cancelled/).textContent).toContain("→ 403 FORBIDDEN"),
			WAIT,
		);
		expectClean();
	});
});

describe("the sample of a foreign client", () => {
	const client = new ForeignClient("secret");
	const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

	function answer(...responses: Response[]) {
		const fetchMock = vi.fn(async (_url: string, _init: RequestInit) => responses.shift());
		vi.stubGlobal("fetch", fetchMock);
		return fetchMock;
	}

	it("gathers the pages of a list, and turns the numbers into strings", async () => {
		const fetchMock = answer(
			json({
				next: "https://api.example.com/api/articles/?page=2",
				results: [{ id: 1, title: "A" }],
			}),
			json({ next: null, results: [{ id: 2, title: "B" }] }),
		);

		await expect(client.query("/api/articles", { tag: ["x", "y"], author: null })).resolves.toEqual(
			{
				data: [
					{ id: "1", title: "A" },
					{ id: "2", title: "B" },
				],
				meta: {},
			},
		);
		expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
			"https://api.example.com/api/articles/?tag=x&tag=y",
			"https://api.example.com/api/articles/?page=2",
		]);
		expect(fetchMock.mock.calls[0]?.[1].headers).toMatchObject({ Authorization: "Bearer secret" });
	});

	it("is the same text in the document of the package", () => {
		expect(SERVER_DOCUMENT).toContain(CLIENT_SOURCE.trimEnd());
	});

	it("deletes with no body in the answer", async () => {
		answer(new Response(null, { status: 204 }));

		await expect(client.del("/api/articles/1")).resolves.toEqual({
			data: { success: true },
			meta: {},
		});
	});

	it("gives a refusal of a check by its fields, and any other by its status", async () => {
		answer(json({ title: ["This field is required."] }, 400), json({ detail: "No." }, 403));

		await expect(client.post("/api/articles", {})).rejects.toMatchObject({
			code: ErrorCode.ValidationError,
			details: [{ field: "title", code: "This field is required." }],
		});
		await expect(client.get("/api/articles/1")).rejects.toMatchObject({
			code: ErrorCode.Forbidden,
		});
	});
});
