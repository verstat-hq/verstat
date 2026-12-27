import { ErrorCode } from "@verstat/contract";
import { AppError, type DbResolver } from "@verstat/server";
import type { MiddlewareHandler } from "hono";
import { createMiddleware } from "hono/factory";
import type { SessionCookie } from "./cookie.js";
import type { AuthEnv } from "./env.js";
import { SessionStore } from "./session-store.js";

/**
 * The guard of sign-in: checks the session by its cookie, and puts `userId` and `sessionId` into the
 * context.
 *
 * When it has prolonged a session, it gives the cookie out again. The cookie has a term of its own,
 * in the browser: without that, it would run out 30 days after the signing in, however often a person
 * comes, as the browser doesn't see the term moved in the database.
 */
export function createAuthGuard(config: {
	getDb: DbResolver;
	cookie: SessionCookie;
}): MiddlewareHandler<AuthEnv> {
	return createMiddleware<AuthEnv>(async (c, next) => {
		const token = config.cookie.read(c);
		if (!token) throw new AppError(ErrorCode.Unauthorized, 401);

		const valid = await new SessionStore(config.getDb(c)).validate(token);
		if (!valid) throw new AppError(ErrorCode.Unauthorized, 401);

		if (valid.isRenewed) config.cookie.set(c, token);
		c.set("userId", valid.session.userId);
		c.set("sessionId", valid.session.id);
		await next();
	});
}
