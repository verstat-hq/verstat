import type { IsoDateTime } from "@verstat/values";
import type { AuthUser } from "../shared/user.js";

/**
 * What the package itself needs to know of a user: by `id` it tells the data of different people
 * apart, and the rest its screens show when it is there. A project adds fields in a type of its own.
 */
export interface SessionUser {
	id: string;
	email?: string | null;
	name?: string | null;
	createdAt?: IsoDateTime;
}

/**
 * The server of sign-in as a front end sees it: what it can do, and nothing of how.
 *
 * For a server on `@verstat/auth/server` the port is ready, `httpSession`. For a foreign one a
 * project writes its own: where the token lies, how it is sent and what a refusal means, only the
 * port knows.
 *
 * **What the server can't do, the port doesn't name:** without `register` the screen of sign-in has
 * no registration, without `updateProfile` the name in the account can't be changed, without
 * `changePassword` there is no section of the password.
 *
 * A refusal is thrown as an `ApiError` of `@verstat/api-client`, with the code by which the screens
 * choose their words. Anything else, such as a broken network, may be thrown as it is:
 * `SessionProvider` brings it to the same form.
 */
export interface SessionPort<TUser extends SessionUser = AuthUser> {
	/**
	 * Who has signed in, or `null` when nobody has. It is `null` and not an exception: "nobody" is an
	 * ordinary answer, and how this server says it, only the port knows. An exception here means that
	 * the server couldn't be asked, and doesn't end the session.
	 */
	me(): Promise<TUser | null>;
	login(email: string, password: string): Promise<TUser>;
	logout(): Promise<void>;
	register?(email: string, password: string): Promise<TUser>;
	updateProfile?(name: string): Promise<TUser>;
	/**
	 * `options` are what the person has answered to the other parts of the project. The server hands
	 * them over to whoever listens by `onPasswordChanged`, and the port sends them as they are.
	 */
	changePassword?(
		currentPassword: string,
		newPassword: string,
		options?: Record<string, unknown>,
	): Promise<void>;
}
