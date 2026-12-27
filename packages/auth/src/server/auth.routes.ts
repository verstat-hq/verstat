import type { ApiResponse } from "@verstat/contract";
import { createRateLimit, type DbResolver, type ServerDb, validate } from "@verstat/server";
import { type Context, Hono, type MiddlewareHandler } from "hono";
import {
	authCredentialsSchema,
	changePasswordSchema,
	signInSchema,
	updateProfileSchema,
} from "../shared/schemas.js";
import type { AuthUser } from "../shared/user.js";
import { AuthRepository } from "./auth.repository.js";
import { AuthService } from "./auth.service.js";
import type { SessionCookie } from "./cookie.js";
import type { AuthEnv } from "./env.js";
import { SessionStore } from "./session-store.js";

/**
 * The limit of attempts at a password from one address. Without it only the speed of the hash would
 * hold a guessing back.
 *
 * Signing in, registering and changing the password share one count: each of the three checks a
 * password or an email, and a guessing through any of them is the same guessing. Every attempt
 * counts, and not only a failed one: twenty in ten minutes are more than enough for people, even for
 * a team that signs in from one address. `/me`, the profile and the signing out don't use the limit
 * up: the application itself calls them, and a refusal there would look like a breakdown.
 */
export const PASSWORD_ATTEMPTS = { limit: 20, windowMs: 10 * 60 * 1000 } as const;

/** The password has been changed: whose, and what they have answered to the other parts. */
export interface PasswordChanged {
	db: ServerDb;
	userId: string;
	/** The answers as they came, unchecked: whoever they are meant for checks them. */
	options: Record<string, unknown>;
}

const answer = <T>(data: T): ApiResponse<T> => ({ data, meta: {} });
const done = answer({ success: true as const });

/** Registering, signing in and out, "who am I", the name and the change of the password. */
export function createAuthRoutes(config: {
	getDb: DbResolver;
	cookie: SessionCookie;
	guard: MiddlewareHandler<AuthEnv>;
	onPasswordChanged?: (event: PasswordChanged) => Promise<void>;
}) {
	const { getDb, cookie, guard, onPasswordChanged } = config;
	// One for an application: the counts live in it.
	const passwordAttempts = createRateLimit(PASSWORD_ATTEMPTS);

	function serviceFrom(c: Context<AuthEnv>): AuthService {
		const db = getDb(c);
		return new AuthService(new AuthRepository(db), new SessionStore(db));
	}

	return (
		new Hono<AuthEnv>()
			.post("/register", passwordAttempts, validate("json", authCredentialsSchema), async (c) => {
				const { email, password } = c.req.valid("json");
				const { user, token } = await serviceFrom(c).register(email, password);
				cookie.set(c, token);
				return c.json(answer<AuthUser>(user), 201);
			})
			.post("/login", passwordAttempts, validate("json", signInSchema), async (c) => {
				const { email, password } = c.req.valid("json");
				const { user, token } = await serviceFrom(c).login(email, password);
				cookie.set(c, token);
				return c.json(answer<AuthUser>(user), 200);
			})
			// Signing out doesn't mind that there is no session: the cookie is removed in any case.
			.post("/logout", async (c) => {
				const token = cookie.read(c);
				if (token) await serviceFrom(c).logout(token);
				cookie.clear(c);
				return c.json(done, 200);
			})
			.get("/me", guard, async (c) => {
				const user = await serviceFrom(c).me(c.get("userId"));
				return c.json(answer<AuthUser>(user), 200);
			})
			.patch("/profile", guard, validate("json", updateProfileSchema), async (c) => {
				const { name } = c.req.valid("json");
				const user = await serviceFrom(c).updateProfile(c.get("userId"), name);
				return c.json(answer<AuthUser>(user), 200);
			})
			.post(
				"/change-password",
				passwordAttempts,
				guard,
				validate("json", changePasswordSchema),
				async (c) => {
					const { currentPassword, newPassword, options = {} } = c.req.valid("json");
					const userId = c.get("userId");
					await serviceFrom(c).changePassword(
						userId,
						currentPassword,
						newPassword,
						c.get("sessionId"),
					);
					await onPasswordChanged?.({ db: getDb(c), userId, options });
					return c.json(done, 200);
				},
			)
	);
}
