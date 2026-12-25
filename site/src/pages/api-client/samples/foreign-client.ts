import {
	type ApiClient,
	ApiError,
	normalizeApiError,
	type RequestOptions,
} from "@verstat/api-client";
import { type ApiResponse, ErrorCode } from "@verstat/contract";

type Row = { id: number } & Record<string, unknown>;
type Page = { next: string | null; results: Row[] };

const withStringId = (row: Row) => ({ ...row, id: String(row.id) });

/** An API with a token, a slash at the end, bare records, pages, and numbers for identifiers. */
export class ForeignClient implements ApiClient {
	private readonly token: string;

	constructor(token: string) {
		this.token = token;
	}

	async get<T>(url: string, params?: Record<string, unknown>, options?: RequestOptions) {
		const body = await this.request("GET", addressOf(url, params), undefined, options);
		if (!("results" in body)) return envelope<T>(withStringId(body as Row));

		// the hooks take a list as a whole, so the client reads all its pages
		const rows = [...(body as Page).results];
		for (let next = (body as Page).next; next !== null; ) {
			const page = (await this.request("GET", next, undefined, options)) as Page;
			rows.push(...page.results);
			next = page.next;
		}
		return envelope<T>(rows.map(withStringId));
	}

	// this API knows no QUERY: the parameters of a list go in its address
	query<T, D = Record<string, unknown>>(url: string, params?: D, options?: RequestOptions) {
		return this.get<T>(url, params as Record<string, unknown> | undefined, options);
	}

	async post<T, D = unknown>(url: string, data: D, options?: RequestOptions) {
		const row = (await this.request("POST", addressOf(url), data, options)) as Row;
		return envelope<T>(withStringId(row));
	}

	async patch<T, D = unknown>(url: string, data: D, options?: RequestOptions) {
		const row = (await this.request("PATCH", addressOf(url), data, options)) as Row;
		return envelope<T>(withStringId(row));
	}

	async del<T = { success: true }>(url: string, options?: RequestOptions) {
		await this.request("DELETE", addressOf(url), undefined, options);
		return envelope<T>({ success: true });
	}

	private async request(
		method: string,
		address: string,
		data?: unknown,
		options?: RequestOptions,
	): Promise<object> {
		const response = await fetch(address, {
			method,
			signal: options?.signal ?? null,
			headers: { Authorization: `Bearer ${this.token}`, "Content-Type": "application/json" },
			body: data === undefined ? null : JSON.stringify(data),
		});
		if (response.status === 204) return {};
		if (response.ok) return (await response.json()) as object;
		if (response.status !== 400) throw await normalizeApiError(null, response);

		// a refusal of a check comes as { field: [text] }
		const fields = (await response.json()) as Record<string, string[]>;
		throw new ApiError(
			ErrorCode.ValidationError,
			"Invalid fields",
			400,
			Object.entries(fields).map(([field, [text = ""]]) => ({ field, code: text })),
		);
	}
}

function envelope<T>(data: unknown): ApiResponse<T> {
	return { data: data as T, meta: {} };
}

function addressOf(url: string, params: Record<string, unknown> = {}): string {
	const search = new URLSearchParams();
	for (const [key, value] of Object.entries(params)) {
		for (const one of Array.isArray(value) ? value : [value]) {
			if (one !== undefined && one !== null) search.append(key, String(one));
		}
	}
	return `https://api.example.com${url}/${search.size > 0 ? `?${search}` : ""}`;
}
