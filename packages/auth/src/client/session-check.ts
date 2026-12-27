type Listener = () => void;

const listeners = new Set<Listener>();

/**
 * The server has answered 401: ask it whether the session is still alive. It is given to the client
 * of the data:
 *
 * ```ts
 * new FetchApiClient({ baseUrl, onUnauthorized: checkSession })
 * ```
 *
 * For a client that has no such place there is `sessionFetch`.
 *
 * **It asks, and doesn't end the session.** A 401 comes to a wrong current password too, when the
 * password is changed: to sign a person out by it would be to throw them out of the application for
 * a slip of the finger. The session ends only when the server has confirmed that it is gone; then the
 * person sees the screen of sign-in, and the reason.
 */
export function checkSession(): void {
	for (const listener of listeners) listener();
}

/** Internal: the subscription of `SessionProvider`. Returns what ends it. */
export function onSessionCheck(listener: Listener): () => void {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}
