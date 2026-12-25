import type { ApiResponse } from "@verstat/contract";

/** The options of one request: its cancelling, and any headers. */
export interface RequestOptions {
	signal?: AbortSignal;
	headers?: Record<string, string>;
}

/** The settings of `FetchApiClient`. */
export interface ApiClientOptions {
	baseUrl: string;
	/**
	 * Called on a 401, once for an answer, such as to end the session in the application. Several
	 * requests refused at a time call it several times.
	 */
	onUnauthorized?: () => void;
}

/**
 * How requests are sent. All that stands above, the modules, the repositories and the hooks, knows
 * only this interface, and neither `fetch` nor any library. So another server, or another way to
 * reach it, is another class with this interface, and no code above changes.
 */
export interface ApiClient {
	get<T>(
		url: string,
		query?: Record<string, unknown>,
		options?: RequestOptions,
	): Promise<ApiResponse<T>>;
	/**
	 * Reading by the method `QUERY`: the parameters go as a body of JSON, and not in the address.
	 * With no parameters the body is `{}`.
	 */
	query<T, D = Record<string, unknown>>(
		url: string,
		params?: D,
		options?: RequestOptions,
	): Promise<ApiResponse<T>>;
	post<T, D = unknown>(url: string, data: D, options?: RequestOptions): Promise<ApiResponse<T>>;
	patch<T, D = unknown>(url: string, data: D, options?: RequestOptions): Promise<ApiResponse<T>>;
	del<T = { success: true }>(url: string, options?: RequestOptions): Promise<ApiResponse<T>>;
}
