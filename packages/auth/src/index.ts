/**
 * `@verstat/auth`: sign-in, so that people can register and sign in.
 *
 * This entry is what both sides share: who a user is, how an email and a password are checked, and
 * by what codes sign-in refuses. The rest has entries of its own, so that a front end doesn't take
 * the server with it, nor a server React:
 *
 * - `@verstat/auth/server` — the routes, the guard and the sessions;
 * - `@verstat/auth/schema` — the tables, for the schema of the project;
 * - `@verstat/auth/client` — the session on a front end;
 * - `@verstat/auth/screens` — the screens of sign-in and of the account.
 */

export { AuthErrorCode } from "./shared/error-code.js";
export { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "./shared/limits.js";
export {
	type AuthCredentials,
	authCredentialsSchema,
	type ChangePasswordPayload,
	changePasswordSchema,
	type UpdateProfilePayload,
	updateProfileSchema,
} from "./shared/schemas.js";
export type { AuthUser } from "./shared/user.js";
