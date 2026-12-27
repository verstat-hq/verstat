import type { DbResolver } from "@verstat/server";
import { createAuthRoutes, type PasswordChanged } from "./auth.routes.js";
import { createSessionCookie } from "./cookie.js";
import { createAuthGuard } from "./guard.js";

export interface AuthConfig {
	getDb: DbResolver;
	/**
	 * The name of the cookie of a session, `session` by default. Over HTTPS a browser gets it with the
	 * prefix `__Host-`: a neighboring subdomain can't plant such a cookie.
	 */
	cookieName?: string;
	/**
	 * The password has been changed, and the other sessions are already revoked. Here the other parts
	 * of the project close what was opened under the old password, such as the assistants connected to
	 * the account. The answer to the person waits for it, and a failure here is a failure of the
	 * change: it can't be called done while somebody else's access has stayed.
	 */
	onPasswordChanged?: (event: PasswordChanged) => Promise<void>;
}

/**
 * Sign-in by an email and a password: `createApi({ auth: createAuth({ getDb }) })`.
 *
 * `routes` are the registration, the signing in and out and the profile, and `guard` checks the
 * session on everything else. It needs the tables `users`, `user_identities` and `sessions`. It
 * knows nothing of companies, roles and whatever else the project gives to those who sign in.
 */
export function createAuth({ getDb, cookieName = "session", onPasswordChanged }: AuthConfig) {
	const cookie = createSessionCookie(cookieName);
	const guard = createAuthGuard({ getDb, cookie });

	return {
		guard,
		routes: createAuthRoutes({ getDb, cookie, guard, onPasswordChanged }),
	};
}
