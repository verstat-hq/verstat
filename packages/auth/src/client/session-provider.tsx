import { ApiError, DataKeyProvider, normalizeApiError } from "@verstat/api-client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { onSessionCheck } from "./session-check.js";
import { SessionContext, type SessionContextValue, type SessionStatus } from "./session-context.js";
import type { SessionPort, SessionUser } from "./session-port.js";

export interface SessionProviderProps {
	/**
	 * The server of sign-in: `httpSession`, or your own port to a foreign one. Declare it outside of
	 * the components.
	 */
	port: SessionPort<SessionUser>;
	/**
	 * The prefix of the key in `localStorage`, `<prefix>_is_logged_in`. Don't change it: the key
	 * outlives the releases, and with a new prefix everybody who has signed in sees the screen of
	 * sign-in.
	 */
	storagePrefix: string;
	children: React.ReactNode;
}

/**
 * The delays before the question about the session is asked again, in milliseconds. After them it is
 * asked every `LAST_RETRY_DELAY` until the server answers: a server is unavailable for a while, and
 * the application has to live through that by itself.
 */
const RETRY_DELAYS = [2_000, 5_000, 15_000];
const LAST_RETRY_DELAY = 30_000;

/** What is known of the session after a question: who has signed in, nobody, or it couldn't be asked. */
type Answer = { user: SessionUser | null } | "unavailable";

/**
 * "Nobody has signed in" is an answer, and to end the session is right then. A broken network, a 500
 * and a failure of a proxy aren't answers: the session is whole at that moment, and a person mustn't
 * be thrown out to the screen of sign-in.
 */
async function ask(port: SessionPort<SessionUser>): Promise<Answer> {
	try {
		return { user: await port.me() };
	} catch (error) {
		const isRefusal = error instanceof ApiError && (error.status === 401 || error.status === 403);
		return isRefusal ? { user: null } : "unavailable";
	}
}

/**
 * What a port has thrown, in one form. The client of a project may throw the bare error of `fetch`,
 * and a screen has to hear of a broken network as of any other refusal, and not to stay silent.
 */
async function asApiError<T>(request: () => Promise<T>): Promise<T> {
	try {
		return await request();
	} catch (error) {
		throw await normalizeApiError(error);
	}
}

/**
 * Holds the session: who has signed in, and what to do when the server doesn't answer or the session
 * has ended.
 *
 * A guest doesn't ask the server: whether there was a signing in, a flag in `localStorage` remembers.
 * The data under the provider have the user as their key, `DataKeyProvider`: what one person has read
 * isn't shown to another.
 */
export function SessionProvider({
	port,
	storagePrefix,
	children,
}: SessionProviderProps): React.ReactElement {
	const storageKey = `${storagePrefix}_is_logged_in`;
	const [status, setStatus] = useState<SessionStatus>("loading");
	const [user, setUser] = useState<SessionUser | null>(null);
	const [isExpired, setIsExpired] = useState(false);
	const [expiredEmail, setExpiredEmail] = useState<string | null>(null);
	/** Whose session it is, for `end`: were the user in its dependencies, the session would start anew. */
	const emailRef = useRef<string | null>(null);

	const begin = useCallback(
		(next: SessionUser) => {
			localStorage.setItem(storageKey, "true");
			emailRef.current = next.email ?? null;
			setUser(next);
			setIsExpired(false);
			setExpiredEmail(null);
			setStatus("authenticated");
		},
		[storageKey],
	);

	const end = useCallback(
		(reason: "left" | "expired") => {
			localStorage.removeItem(storageKey);
			setUser(null);
			setIsExpired(reason === "expired");
			setExpiredEmail(reason === "expired" ? emailRef.current : null);
			emailRef.current = null;
			setStatus("guest");
		},
		[storageKey],
	);

	const retryRef = useRef<() => Promise<void>>(async () => {});

	useEffect(() => {
		if (localStorage.getItem(storageKey) !== "true") {
			setStatus("guest");
			return;
		}

		let isCancelled = false;
		let timer: ReturnType<typeof setTimeout> | undefined;
		let failures = 0;

		async function restore(): Promise<void> {
			clearTimeout(timer);
			const answer = await ask(port);
			if (isCancelled) return;
			if (answer !== "unavailable") {
				if (answer.user) begin(answer.user);
				// The flag said that there was a signing in, and there is no session: it has ended, and it
				// isn't that nobody came.
				else end("expired");
				return;
			}
			setStatus("unavailable");
			clearTimeout(timer);
			timer = setTimeout(restore, RETRY_DELAYS[failures] ?? LAST_RETRY_DELAY);
			failures += 1;
		}

		retryRef.current = restore;
		void restore();

		return () => {
			isCancelled = true;
			clearTimeout(timer);
			retryRef.current = async () => {};
		};
	}, [port, storageKey, begin, end]);

	// A 401 to an ordinary request: the session may have ended. Several refusals in a row are one question.
	useEffect(() => {
		if (status !== "authenticated") return;

		let isCancelled = false;
		let isAsking = false;
		const unsubscribe = onSessionCheck(async () => {
			if (isAsking) return;
			isAsking = true;
			const answer = await ask(port);
			isAsking = false;
			if (!isCancelled && answer !== "unavailable" && !answer.user) end("expired");
		});

		return () => {
			isCancelled = true;
			unsubscribe();
		};
	}, [status, port, end]);

	const value = useMemo((): SessionContextValue<SessionUser> => {
		const { register, updateProfile, changePassword } = port;
		return {
			status,
			user,
			isExpired,
			expiredEmail,
			retry: () => retryRef.current(),
			login: async (email, password) => begin(await asApiError(() => port.login(email, password))),
			logout: async () => {
				try {
					await port.logout();
				} catch {
					// A signing out that failed isn't shown: the person sees the screen of sign-in all the same.
				} finally {
					end("left");
				}
			},
			register:
				register &&
				(async (email, password) =>
					begin(await asApiError(() => register.call(port, email, password)))),
			updateProfile:
				updateProfile &&
				(async (name) => setUser(await asApiError(() => updateProfile.call(port, name)))),
			changePassword:
				changePassword && ((...args) => asApiError(() => changePassword.apply(port, args))),
		};
	}, [status, user, isExpired, expiredEmail, port, begin, end]);

	return (
		<SessionContext.Provider value={value}>
			<DataKeyProvider value={user?.id ?? null}>{children}</DataKeyProvider>
		</SessionContext.Provider>
	);
}
