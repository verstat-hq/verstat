import { type ApiClient, ApiError, type RequestOptions } from "@verstat/api-client";
import { type ApiResponse, ErrorCode, formatZodIssues } from "@verstat/contract";
import type { z } from "zod";
import { Log } from "./log";

/** What the server does with the next requests. */
export type Behavior = "answers" | "refuses" | "unreachable";

export interface DemoServerOptions {
	/** The schema of a creation: the server checks a body by it, as a real one does. */
	createSchema: z.ZodType;
	/** The records it starts with, by the address of their collection. */
	records: Readonly<Record<string, readonly object[]>>;
	/** How long it thinks. */
	delay: number;
}

/**
 * A server that lives in the page: the site has no backend, and the demos have to show requests.
 * It is an `ApiClient`, as any server is for the package, and writes down what it was asked.
 *
 * It obeys the signal the way `fetch` does, with an `AbortError`, and leaves it to the hooks to bring
 * the error to one form.
 */
export class DemoServer implements ApiClient {
	readonly log = new Log();
	behavior: Behavior = "answers";
	delay: number;

	private readonly createSchema: z.ZodType;
	private readonly records: Map<string, object[]>;

	constructor({ createSchema, records, delay }: DemoServerOptions) {
		this.createSchema = createSchema;
		this.records = new Map(Object.entries(records).map(([url, rows]) => [url, [...rows]]));
		this.delay = delay;
	}

	get<T>(url: string, _query?: Record<string, unknown>, options?: RequestOptions) {
		return this.answer<T>("GET", url, options, () => this.records.get(url) ?? []);
	}

	query<T>(url: string, _params?: unknown, options?: RequestOptions) {
		return this.answer<T>("QUERY", url, options, () => this.records.get(url) ?? []);
	}

	post<T>(url: string, data: unknown, options?: RequestOptions) {
		return this.answer<T>("POST", url, options, () => {
			const result = this.createSchema.safeParse(data);
			if (!result.success) {
				const details = formatZodIssues(result.error.issues, data);
				throw new ApiError(ErrorCode.ValidationError, "Invalid fields", 400, details);
			}
			const record = { ...(result.data as object), id: crypto.randomUUID() };
			this.records.set(url, [...(this.records.get(url) ?? []), record]);
			return record;
		});
	}

	patch<T>(url: string): Promise<ApiResponse<T>> {
		return Promise.reject(new Error(`the demo has no PATCH ${url}`));
	}

	del<T>(url: string): Promise<ApiResponse<T>> {
		return Promise.reject(new Error(`the demo has no DELETE ${url}`));
	}

	private async answer<T>(
		method: string,
		url: string,
		options: RequestOptions | undefined,
		work: () => unknown,
	): Promise<ApiResponse<T>> {
		const { behavior, delay } = this;
		try {
			await pause(delay, options?.signal);
			if (behavior === "unreachable") throw new TypeError("Failed to fetch");
			if (behavior === "refuses") throw new ApiError(ErrorCode.Forbidden, "Forbidden", 403);
			const data = work() as T;
			this.log.add(`${method} ${url} → 200`);
			return { data, meta: {} };
		} catch (error) {
			this.log.add(`${method} ${url} → ${outcomeOf(error)}`);
			throw error;
		}
	}
}

function outcomeOf(error: unknown): string {
	if (error instanceof ApiError) return `${error.status} ${error.code}`;
	return error instanceof DOMException ? "cancelled" : "no answer";
}

/** Waits, or fails with an `AbortError` as soon as the signal says so. */
function pause(ms: number, signal?: AbortSignal): Promise<void> {
	return new Promise((resolve, reject) => {
		const cancel = () => {
			clearTimeout(timer);
			reject(new DOMException("The operation was aborted.", "AbortError"));
		};
		const timer = setTimeout(() => {
			signal?.removeEventListener("abort", cancel);
			resolve();
		}, ms);
		if (signal?.aborted) cancel();
		else signal?.addEventListener("abort", cancel, { once: true });
	});
}
