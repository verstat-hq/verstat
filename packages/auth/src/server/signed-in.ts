import { ErrorCode } from "@verstat/contract";
import { AppError } from "@verstat/server";
import { createMiddleware } from "hono/factory";
import type { AuthEnv } from "./env.js";

/**
 * Demands that sign-in has already said who has come. It doesn't read the session: that is the matter
 * of the guard that `createApi` puts on the whole of `/api`.
 *
 * It is for the case when that guard isn't there: the server is put together without a sign-in,
 * `auth: "none"`, or the address is named as open. The type doesn't catch it, and without the check a
 * route that needs a user would answer everybody.
 */
export const requireSignedIn = createMiddleware<AuthEnv>(async (c, next) => {
	const userId: string | undefined = c.get("userId");
	if (!userId) {
		throw new AppError(ErrorCode.Unauthorized, 401);
	}
	await next();
});
