import type { ApiResponse } from "@verstat/contract";
import { normalizeApiError } from "../error/index.js";
import { isNamed } from "../error/normalize.js";
import type { ApiClient, ApiClientOptions, RequestOptions } from "./types.js";

/**
 * The {@link ApiClient} of a server that answers in the form of `@verstat/contract`. It is the only
 * place of the package that knows of `fetch`, of cookies and of how a body is written. Every error
 * goes through {@link normalizeApiError} and comes out as an `ApiError`.
 */
export class FetchApiClient implements ApiClient {
	constructor(private readonly options: ApiClientOptions) {}

	get<T>(
		url: string,
		query?: Record<string, unknown>,
		options?: RequestOptions,
	): Promise<ApiResponse<T>> {
		return this.request<T>(this.buildFullUrl(url, query), {
			method: "GET",
			signal: options?.signal,
			headers: options?.headers,
		});
	}

	/**
	 * The header `Content-Type` and the body are always sent, an empty one too. Without the header a
	 * server may leave the body unread and check `{}` instead of it, and then the parameters are lost
	 * with no error when all of them are optional.
	 */
	query<T, D = Record<string, unknown>>(
		url: string,
		params?: D,
		options?: RequestOptions,
	): Promise<ApiResponse<T>> {
		return this.request<T>(this.buildFullUrl(url), {
			method: "QUERY",
			signal: options?.signal,
			headers: { "Content-Type": "application/json", ...options?.headers },
			body: JSON.stringify(params ?? {}),
		});
	}

	post<T, D = unknown>(url: string, data: D, options?: RequestOptions): Promise<ApiResponse<T>> {
		return this.request<T>(this.buildFullUrl(url), {
			method: "POST",
			signal: options?.signal,
			headers: { "Content-Type": "application/json", ...options?.headers },
			body: JSON.stringify(data),
		});
	}

	patch<T, D = unknown>(url: string, data: D, options?: RequestOptions): Promise<ApiResponse<T>> {
		return this.request<T>(this.buildFullUrl(url), {
			method: "PATCH",
			signal: options?.signal,
			headers: { "Content-Type": "application/json", ...options?.headers },
			body: JSON.stringify(data),
		});
	}

	del<T = { success: true }>(url: string, options?: RequestOptions): Promise<ApiResponse<T>> {
		return this.request<T>(this.buildFullUrl(url), {
			method: "DELETE",
			signal: options?.signal,
			headers: options?.headers,
		});
	}

	/** Joins `baseUrl` and the path, and writes the parameters, without `null` and `undefined`. */
	private buildFullUrl(path: string, query?: Record<string, unknown>): string {
		const base = this.options.baseUrl.replace(/\/$/, "");
		const cleanPath = path.startsWith("/") ? path : `/${path}`;
		let fullUrl = `${base}${cleanPath}`;

		if (query) {
			const params = new URLSearchParams();
			for (const [key, value] of Object.entries(query)) {
				if (value !== undefined && value !== null) {
					params.append(key, String(value));
				}
			}
			const queryString = params.toString();
			if (queryString) {
				fullUrl += fullUrl.includes("?") ? `&${queryString}` : `?${queryString}`;
			}
		}

		return fullUrl;
	}

	private async request<T>(url: string, init: RequestInit): Promise<ApiResponse<T>> {
		let response: Response | undefined;
		try {
			response = await fetch(url, { credentials: "include", ...init });
			if (response.ok) return (await response.json()) as ApiResponse<T>;
		} catch (err) {
			throw await normalizeApiError(whatStopped(err, init.signal), response);
		}
		// Past the `try`, or the refusal would be caught above and brought to the form twice, with two
		// calls of `onUnauthorized` for one answer.
		throw await normalizeApiError(null, response, this.options.onUnauthorized);
	}
}

/**
 * Safari throws an `AbortError` whatever has stopped a request. A limit of time would then look like
 * a cancelling, which nobody is told of, and a person would wait for an answer that never comes. The
 * reason of the signal tells the two apart.
 */
function whatStopped(err: unknown, signal: AbortSignal | null | undefined): unknown {
	const reason: unknown = signal?.reason;
	return isNamed(err, "AbortError") && isNamed(reason, "TimeoutError") ? reason : err;
}
