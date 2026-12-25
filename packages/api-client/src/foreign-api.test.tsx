// @vitest-environment happy-dom

import { act, renderHook } from "@testing-library/react";
import { type ApiResponse, defineModel, ErrorCode, SyncKind } from "@verstat/contract";
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import {
	type ApiClient,
	ApiError,
	type ApiErrorReport,
	ApiModule,
	BaseRepository,
	configureApiClient,
	normalizeApiError,
	type RequestOptions,
	useEntity,
} from "./index.js";
import { type CompanyOwner, companyPlace, withCompany } from "./test/company-place.js";

/**
 * A front end on top of a foreign API: all that a project writes is one client. The collections, the
 * repository and `useEntity` are the same as with a server that answers by the contract.
 *
 * Everything is foreign here at once: a token in a header, a slash at the end of an address, an
 * answer without `{ data, meta }`, a list that comes by pages, an `id` that is a number, a refusal
 * in the form `{ field: [text] }`.
 */
class ForeignClient implements ApiClient {
	get<T>(url: string, _query?: Record<string, unknown>, options?: RequestOptions) {
		return this.read<T>(url, options);
	}
	query<T>(url: string, _params?: unknown, options?: RequestOptions) {
		return this.read<T>(url, options);
	}
	post<T>(url: string, data: unknown, options?: RequestOptions) {
		return this.send<T>("POST", `${url}/`, data, options);
	}
	patch<T>(url: string, data: unknown, options?: RequestOptions) {
		return this.send<T>("PATCH", `${url}/`, data, options);
	}
	del<T>(url: string, options?: RequestOptions) {
		return this.send<T>("DELETE", `${url}/`, undefined, options);
	}

	/** The hooks take a list as a whole, so it is the client that gathers the pages. */
	private async read<T>(url: string, options?: RequestOptions): Promise<ApiResponse<T>> {
		const rows: unknown[] = [];
		let next: string | null = `${url}/`;
		while (next) {
			const page = (await this.request("GET", next, undefined, options)) as {
				next: string | null;
				results: unknown[];
			};
			rows.push(...page.results.map(withStringId));
			next = page.next;
		}
		return { data: rows as T, meta: {} };
	}

	private async send<T>(
		method: string,
		url: string,
		data: unknown,
		options?: RequestOptions,
	): Promise<ApiResponse<T>> {
		const body = await this.request(method, url, data, options);
		return { data: withStringId(body) as T, meta: {} };
	}

	private async request(
		method: string,
		url: string,
		data: unknown,
		options?: RequestOptions,
	): Promise<unknown> {
		const response = await fetch(`https://foreign.test${url}`, {
			method,
			signal: options?.signal,
			headers: { Authorization: "Bearer token", "Content-Type": "application/json" },
			body: data === undefined ? undefined : JSON.stringify(data),
		});
		if (response.ok) return response.json();
		if (response.status !== 400) throw await normalizeApiError(null, response);

		const fields = (await response.json()) as Record<string, string[]>;
		throw new ApiError(
			ErrorCode.ValidationError,
			"Invalid fields",
			400,
			Object.entries(fields).map(([field, [text = ""]]) => ({ field, code: text })),
		);
	}
}

const withStringId = (row: unknown): unknown => ({
	...(row as object),
	id: String((row as { id: number }).id),
});

const articleModel = defineModel({
	name: "articles",
	fields: { title: z.string() },
	sync: { kind: SyncKind.None },
});
class ArticlesRepository extends BaseRepository<typeof articleModel, CompanyOwner> {}
const articlesRepository = new ArticlesRepository(new ApiModule(articleModel, companyPlace));

function stand(answer: (url: string, init: RequestInit) => Response | Promise<Response>) {
	const fetchMock = vi.fn(async (url: string, init: RequestInit) => answer(url, init));
	vi.stubGlobal("fetch", fetchMock);
	const reports: ApiErrorReport[] = [];
	configureApiClient({
		client: new ForeignClient(),
		onError: (report) => reports.push(report),
	});
	const { result } = renderHook(() => useEntity(articlesRepository), { wrapper: withCompany("7") });
	return { result, reports, fetchMock };
}

const json = (body: unknown, status = 200): Response =>
	new Response(JSON.stringify(body), { status });

describe("a foreign API", () => {
	afterEach(() => vi.unstubAllGlobals());

	it("a list that comes by pages is whole, an id is a string, the token goes with every request", async () => {
		const { result, fetchMock } = stand((url) =>
			url.endsWith("offset=1")
				? json({ next: null, results: [{ id: 2, title: "B" }] })
				: json({ next: "/api/companies/7/articles/?offset=1", results: [{ id: 1, title: "A" }] }),
		);

		await act(async () => {
			await result.current.getList();
		});

		expect(result.current.items.map((article) => article.title)).toEqual(["A", "B"]);
		expect(result.current.itemsById.get("2")?.title).toBe("B");
		for (const [, init] of fetchMock.mock.calls) {
			expect(init.method).toBe("GET");
			expect(init.headers).toMatchObject({ Authorization: "Bearer token" });
		}
	});

	it("a refusal of a check comes to its field, and not to the channel", async () => {
		const { result, reports } = stand(() => json({ title: ["This field is required."] }, 400));

		await act(async () => {
			await result.current.create({ title: "" });
		});

		expect(result.current.mutationFieldErrors.get("title")?.code).toBe("This field is required.");
		expect(reports).toEqual([]);
	});

	it("a refusal of access comes to the channel with a code of the contract", async () => {
		const { result, reports } = stand(() => json({ detail: "No access." }, 403));

		await act(async () => {
			await result.current.getList();
		});

		expect(reports[0]?.error.code).toBe(ErrorCode.Forbidden);
	});
});
