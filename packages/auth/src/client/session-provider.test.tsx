// @vitest-environment happy-dom

import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { ApiError } from "@verstat/api-client";
import { ErrorCode, TransportErrorCode } from "@verstat/contract";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthUser } from "../shared/user.js";
import { checkSession } from "./session-check.js";
import { sessionFetch } from "./session-fetch.js";
import type { SessionPort } from "./session-port.js";
import { SessionProvider } from "./session-provider.js";
import { useSession } from "./use-session.js";

/**
 * Restoring a session when the application starts.
 *
 * The test was written after a defect: an API that was unavailable for a minute threw a person out to
 * the screen of sign-in. The provider caught **any** error of `me()` and erased the flag of the
 * signing in: a 500, a broken network and a failure of a proxy were the same to it as the answer "you
 * aren't signed in". The difference between "the server has said" and "it couldn't be asked" is what
 * is guarded here: neither the compiler nor the eye sees it while the server is alive.
 */

const user: AuthUser = {
	id: "usr_1",
	email: "someone@example.com",
	name: "Someone",
} as AuthUser;

const LOGGED_IN_KEY = "app_is_logged_in";

/** Every test has an answer of its own to "who am I". */
let me: () => Promise<AuthUser | null>;

const port: SessionPort = {
	me: () => me(),
	login: async () => user,
	logout: async () => {},
	register: async () => user,
	updateProfile: async (name) => ({ ...user, name }),
	changePassword: async () => {},
};

beforeEach(() => {
	localStorage.clear();
	vi.useFakeTimers({ shouldAdvanceTime: true });
});

afterEach(() => {
	// Otherwise the providers of the former tests listen to `checkSession` together with this one.
	cleanup();
	vi.useRealTimers();
});

const wrapper = ({ children }: { children: ReactNode }) => (
	<SessionProvider port={port} storagePrefix="app">
		{children}
	</SessionProvider>
);

const renderSession = () => renderHook(() => useSession(), { wrapper });

describe("SessionProvider: restoring a session", () => {
	it("doesn't ask the server if the person hasn't signed in", async () => {
		me = vi.fn(async () => user);

		const { result } = renderSession();

		await waitFor(() => expect(result.current.status).toBe("guest"));
		expect(me).not.toHaveBeenCalled();
	});

	it("brings a session up by the flag of the signing in", async () => {
		localStorage.setItem(LOGGED_IN_KEY, "true");
		me = async () => user;

		const { result } = renderSession();

		await waitFor(() => expect(result.current.status).toBe("authenticated"));
		expect(result.current.user).toEqual(user);
	});

	it("ends the session when the server has answered that nobody is signed in", async () => {
		localStorage.setItem(LOGGED_IN_KEY, "true");
		me = async () => null;

		const { result } = renderSession();

		await waitFor(() => expect(result.current.status).toBe("guest"));
		expect(localStorage.getItem(LOGGED_IN_KEY)).toBeNull();
	});

	it("ends the session on a 401 that was thrown too", async () => {
		localStorage.setItem(LOGGED_IN_KEY, "true");
		me = async () => {
			throw new ApiError(ErrorCode.Unauthorized, "Unauthorized", 401);
		};

		const { result } = renderSession();

		await waitFor(() => expect(result.current.status).toBe("guest"));
		expect(localStorage.getItem(LOGGED_IN_KEY)).toBeNull();
	});

	it("doesn't end the session when the server is unavailable, and brings it up after an answer", async () => {
		localStorage.setItem(LOGGED_IN_KEY, "true");
		let attempts = 0;
		me = async () => {
			attempts += 1;
			if (attempts === 1) {
				throw new ApiError(TransportErrorCode.NetworkError, "Network request failed");
			}
			return user;
		};

		const { result } = renderSession();

		// The first question failed: the person sees that the server doesn't answer, and the flag of the
		// signing in is whole, or the next loading of the page wouldn't even ask.
		await waitFor(() => expect(result.current.status).toBe("unavailable"));
		expect(attempts).toBe(1);
		expect(localStorage.getItem(LOGGED_IN_KEY)).toBe("true");

		await vi.advanceTimersByTimeAsync(2_000);

		await waitFor(() => expect(result.current.status).toBe("authenticated"));
		expect(result.current.user).toEqual(user);
	});

	it("doesn't end the session on a 500 either", async () => {
		localStorage.setItem(LOGGED_IN_KEY, "true");
		me = async () => {
			throw new ApiError(ErrorCode.Internal, "Internal Server Error", 500);
		};

		const { result } = renderSession();

		await waitFor(() => expect(result.current.status).toBe("unavailable"));
		expect(localStorage.getItem(LOGGED_IN_KEY)).toBe("true");
	});

	it("asks at once when it is told to, and doesn't wait for the next try", async () => {
		localStorage.setItem(LOGGED_IN_KEY, "true");
		let isUp = false;
		me = async () => {
			if (!isUp) throw new ApiError(TransportErrorCode.NetworkError, "Network request failed");
			return user;
		};

		const { result } = renderSession();
		await waitFor(() => expect(result.current.status).toBe("unavailable"));

		isUp = true;
		await act(() => result.current.retry());

		expect(result.current.status).toBe("authenticated");
	});
});

describe("SessionProvider: the session has ended", () => {
	/** A person inside the application. */
	async function signedIn() {
		localStorage.setItem(LOGGED_IN_KEY, "true");
		me = vi.fn(async () => user);
		const { result } = renderSession();
		await waitFor(() => expect(result.current.status).toBe("authenticated"));
		return result;
	}

	it("the server has confirmed it: the screen of sign-in, with the reason; the next signing in removes it", async () => {
		const result = await signedIn();
		me = async () => null;

		act(() => checkSession());
		await waitFor(() => expect(result.current.status).toBe("guest"));
		expect(result.current.isExpired).toBe(true);
		expect(result.current.expiredEmail).toBe("someone@example.com");
		expect(localStorage.getItem(LOGGED_IN_KEY)).toBeNull();

		await act(() => result.current.login("someone@example.com", "secret-password"));
		expect(result.current).toMatchObject({ isExpired: false, expiredEmail: null });
	});

	it("a 401 to a wrong current password throws nobody out: the session is alive", async () => {
		const result = await signedIn();

		act(() => checkSession());
		await waitFor(() => expect(me).toHaveBeenCalledTimes(2));

		expect(result.current.status).toBe("authenticated");
	});

	it("several refusals in a row are one question; the server is silent, and the session stays", async () => {
		const result = await signedIn();
		me = vi.fn(async () => {
			throw new ApiError(TransportErrorCode.NetworkError, "Network request failed");
		});

		act(() => {
			checkSession();
			checkSession();
			checkSession();
		});
		await waitFor(() => expect(me).toHaveBeenCalledTimes(1));

		expect(result.current.status).toBe("authenticated");
	});

	it("sessionFetch asks on a 401, and says nothing on the rest", async () => {
		const result = await signedIn();
		const respond = vi.fn<typeof fetch>();
		vi.stubGlobal("fetch", respond);

		respond.mockResolvedValue(new Response(null, { status: 403 }));
		await sessionFetch("/api/items");
		expect(me).toHaveBeenCalledTimes(1);

		me = vi.fn(async () => null);
		respond.mockResolvedValue(new Response(null, { status: 401 }));
		expect((await sessionFetch("/api/items")).status).toBe(401);
		await waitFor(() => expect(result.current).toMatchObject({ isExpired: true }));
		vi.unstubAllGlobals();
	});

	it("a signing out isn't 'the session has ended'", async () => {
		const result = await signedIn();
		await act(() => result.current.logout());
		expect(result.current).toMatchObject({
			status: "guest",
			isExpired: false,
			expiredEmail: null,
		});
	});
});

describe("SessionProvider: what the port doesn't have, the session doesn't have either", () => {
	it("a foreign server with no registration, no change of the name and no change of the password", async () => {
		const foreign: SessionPort = { me: async () => null, login: port.login, logout: port.logout };
		const { result } = renderHook(() => useSession(), {
			wrapper: ({ children }) => (
				<SessionProvider port={foreign} storagePrefix="app">
					{children}
				</SessionProvider>
			),
		});

		await waitFor(() => expect(result.current.status).toBe("guest"));
		expect(result.current.register).toBeUndefined();
		expect(result.current.updateProfile).toBeUndefined();
		expect(result.current.changePassword).toBeUndefined();
	});
});

describe("SessionProvider: what a port has thrown", () => {
	/** A port over a client that lets the bare error of `fetch` through, as it is allowed to. */
	const broken = async (): Promise<never> => {
		throw new TypeError("Failed to fetch");
	};
	const careless: SessionPort = {
		me: async () => null,
		login: broken,
		logout: broken,
		register: broken,
		updateProfile: broken,
		changePassword: broken,
	};

	it.each([
		["login", ["someone@example.com", "secret-password"]],
		["register", ["someone@example.com", "secret-password"]],
		["updateProfile", ["Someone"]],
		["changePassword", ["secret-password", "new-secret-123"]],
	] as const)(
		"a broken network comes from %s in the form of every other refusal",
		async (name, args) => {
			const { result } = renderHook(() => useSession(), {
				wrapper: ({ children }) => (
					<SessionProvider port={careless} storagePrefix="app">
						{children}
					</SessionProvider>
				),
			});
			const call = result.current[name] as (...values: readonly string[]) => Promise<void>;

			const refusal = await call(...args).catch((error: unknown) => error);

			expect(refusal).toBeInstanceOf(ApiError);
			expect(refusal).toMatchObject({ code: TransportErrorCode.NetworkError, isRetryable: true });
		},
	);
});
