import { checkSession } from "./session-check.js";

/**
 * A `fetch` that on an answer of 401 asks the server whether the session is alive, `checkSession`.
 *
 * It is for the clients beside `FetchApiClient`: that of Hono, `hc(url, { fetch: sessionFetch })`,
 * and your own adapters to a foreign server. It stands in the client itself, and not where a failure
 * is handled: every request handles its own, and one that forgot would leave a person with "couldn't
 * load" where it is time to sign in again.
 */
export const sessionFetch: typeof fetch = async (input, init) => {
	const response = await fetch(input, init);
	if (response.status === 401) checkSession();
	return response;
};
