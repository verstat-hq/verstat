import { createContext } from "react";
import type { AuthUser } from "../shared/user.js";
import type { SessionPort, SessionUser } from "./session-port.js";

/**
 * - `loading` — the server is being asked, and hasn't answered yet;
 * - `unavailable` — it couldn't be asked; the question repeats by itself, and `retry` asks now;
 * - `guest` — nobody has signed in;
 * - `authenticated` — `user` has.
 */
export type SessionStatus = "loading" | "unavailable" | "guest" | "authenticated";

export interface SessionContextValue<TUser extends SessionUser = AuthUser> {
	status: SessionStatus;
	user: TUser | null;
	/** The session ended by itself, and not by a signing out: the screen of sign-in says so. */
	isExpired: boolean;
	/**
	 * Whose session ended by itself, for the screen of sign-in to fill the email in. It isn't kept in
	 * the browser, so after a reload of the page it is `null`; after a signing out too, as the next
	 * person may be another one.
	 */
	expiredEmail: string | null;
	/** To ask the server now, and not to wait for the next try. */
	retry: () => Promise<void>;
	login: (email: string, password: string) => Promise<void>;
	logout: () => Promise<void>;
	/** The next three aren't there when the port doesn't have them. */
	register?: (email: string, password: string) => Promise<void>;
	updateProfile?: (name: string) => Promise<void>;
	changePassword?: NonNullable<SessionPort<TUser>["changePassword"]>;
}

export const SessionContext = createContext<SessionContextValue<SessionUser> | null>(null);
