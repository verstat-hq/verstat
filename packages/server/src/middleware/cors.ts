import type { MiddlewareHandler } from "hono";
import { cors } from "hono/cors";

/**
 * The methods a front end calls an API by: those that Hono allows by default, and `QUERY`, a reading
 * of a list with a body.
 *
 * A browser sends `QUERY` only after a preliminary request, so without it in this list no list with
 * parameters loads in development.
 */
export const API_METHODS = ["GET", "HEAD", "PUT", "POST", "DELETE", "PATCH", "QUERY"] as const;

/**
 * CORS of an API: the trusted addresses of the front end, the cookie of a session, and the methods.
 *
 * It works in development, where the front end and the API have different ports. Where they are
 * served from one origin, a browser doesn't ask for it. The addresses are the list that the guard
 * against foreign sites has.
 */
export function createApiCors(origins: readonly string[]): MiddlewareHandler {
	return cors({ origin: [...origins], credentials: true, allowMethods: [...API_METHODS] });
}
