import { setApiClient } from "./current-client.js";
import { type ApiErrorHandler, setApiErrorHandler } from "./error/error-channel.js";
import type { ApiClient } from "./transport/index.js";

export interface ApiClientConfig {
	/**
	 * What every collection of the application sends its requests through. For a server that answers
	 * in the form of `@verstat/contract` it is `new FetchApiClient({ baseUrl })`. For a foreign one it
	 * is a class of your own with the interface `ApiClient`, which translates the addresses, the
	 * sign-in, the form of an answer and the refusals.
	 */
	client: ApiClient;
	/**
	 * The channel of errors: the failures of reading and of writing from every hook. The application
	 * decides what to do with one: a snackbar, a log, nothing. Two kinds never come here. A cancelled
	 * request isn't an event for a person, and an error of validation belongs to the controls of a
	 * form, which take it from `fieldErrors`.
	 */
	onError?: ApiErrorHandler;
}

/**
 * The only place where the package is set up. An application calls it once, when it starts, before
 * its first request. The order in which files are loaded doesn't matter: a collection takes the
 * client at the moment of a request, and not when it is declared.
 */
export function configureApiClient(config: ApiClientConfig): void {
	setApiClient(config.client);
	setApiErrorHandler(config.onError ?? null);
}
