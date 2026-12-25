import { ErrorCode } from "@verstat/contract";
import type { MiddlewareHandler } from "hono";
import { createMiddleware } from "hono/factory";
import { AppError } from "../errors/app-error.js";

/**
 * Asks for a permission of whoever makes the request. It stands **after** the middleware of the
 * project that puts the list of permissions into the context, as `permissions`.
 *
 * It asks for a permission and never for a role: roles change with the product, and a permission is
 * what was agreed. Who has which, the project counts.
 *
 * This is the protection, and an interface that hides a button isn't: a screen that forgot to hide it
 * gets a 403, and nothing leaks.
 */
export function requirePermission(permission: string): MiddlewareHandler {
	return createMiddleware(async (c, next) => {
		const granted: readonly string[] | undefined = c.get("permissions");
		// No list at all is a refusal too: the middleware that fills it was left out, or stands later.
		if (!granted?.includes(permission)) {
			throw new AppError(ErrorCode.Forbidden, 403);
		}
		await next();
	});
}
