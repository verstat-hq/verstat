/** `@verstat/auth/server`: sign-in for a server on `@verstat/server`. */

export type { PasswordChanged } from "./auth.routes.js";
export { createSessionCookie, type SessionCookie } from "./cookie.js";
export { type AuthConfig, createAuth } from "./create-auth.js";
export type { AuthEnv, SessionVariables } from "./env.js";
export { type PersonalOwner, personalRows } from "./personal-rows.js";
export {
	isPlatformAdmin,
	type PlatformAdminCheck,
	requirePlatformAdmin,
} from "./platform-admin.js";
export { SESSION_TTL_MS, SessionStore, type ValidSession } from "./session-store.js";
export { requireSignedIn } from "./signed-in.js";
