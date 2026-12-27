import { useContext } from "react";
import type { AuthUser } from "../shared/user.js";
import { SessionContext, type SessionContextValue } from "./session-context.js";
import type { SessionUser } from "./session-port.js";

/**
 * Who has signed in, and the signing in and out.
 *
 * A project with a type of the user of its own names it here, `useSession<AppUser>()`, and makes a
 * hook of its own so as not to repeat it.
 */
export function useSession<TUser extends SessionUser = AuthUser>(): SessionContextValue<TUser> {
	const context = useContext(SessionContext);
	if (!context) throw new Error("useSession: there is no SessionProvider above");
	return context as SessionContextValue<TUser>;
}
