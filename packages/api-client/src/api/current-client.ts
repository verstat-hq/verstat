import type { ApiClient } from "./transport/index.js";

/** The client of the application, one for all its collections. `configureApiClient` sets it. */
let client: ApiClient | null = null;

/** Internal: `configureApiClient` calls it. */
export function setApiClient(next: ApiClient): void {
	client = next;
}

/**
 * The client of the application, for a request that belongs to no collection: a report, an action,
 * a summary.
 *
 * Call it at the moment of a request, and not when a file is loaded: before `configureApiClient`
 * there is no client yet, and the function throws.
 */
export function getApiClient(): ApiClient {
	if (!client) {
		throw new Error(
			"@verstat/api-client: there is no client yet. Call configureApiClient({ client }) when the application starts.",
		);
	}
	return client;
}
