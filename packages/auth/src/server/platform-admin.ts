import { ErrorCode } from "@verstat/contract";
import { AppError, type ServerDb } from "@verstat/server";
import { eq } from "drizzle-orm";
import type { Context, MiddlewareHandler } from "hono";
import { createMiddleware } from "hono/factory";
import { users } from "../schema/index.js";
import type { AuthEnv } from "./env.js";

/**
 * Answers whether the one who carries out a request is the administrator of the platform.
 *
 * It is a type of its own, and not a query inside the middleware: the guard itself, "no yes, so 403",
 * is checked without a database, and the reading of the flag on a real one.
 */
export type PlatformAdminCheck = (c: Context<AuthEnv>, userId: string) => Promise<boolean>;

/** The flag of a user, `users.is_platform_admin`. Without such a user the answer is no. */
export async function isPlatformAdmin(db: ServerDb, userId: string): Promise<boolean> {
	const [user] = await db
		.select({ isPlatformAdmin: users.isPlatformAdmin })
		.from(users)
		.where(eq(users.id, userId))
		.limit(1);
	return user?.isPlatformAdmin === true;
}

/**
 * Lets in only the administrator of the platform, such as to change a catalog that the whole project
 * shares. It stands after the guard of sign-in, which puts into the context who carries out the
 * request.
 *
 * It says nothing of what a person may do inside a company or a workspace: the administrator of the
 * platform is a flag of a user, and not a role.
 */
export function requirePlatformAdmin(check: PlatformAdminCheck): MiddlewareHandler<AuthEnv> {
	return createMiddleware<AuthEnv>(async (c, next) => {
		const userId = c.get("userId");
		// No user in the context: the route stands past the guard of sign-in, or is named as open. It is
		// a mistake in how the routes are put together, and has to lead to a refusal, not to a way through.
		if (!userId || !(await check(c, userId))) {
			throw new AppError(ErrorCode.Forbidden, 403);
		}
		await next();
	});
}
