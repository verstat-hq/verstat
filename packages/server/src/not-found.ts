import { type ApiErrorResponse, ErrorCode } from "@verstat/contract";
import type { Context } from "hono";

/**
 * The answer "there is no such address", one for the whole application.
 *
 * It is given to an unknown route, and by a route that doesn't want to tell that there was
 * something at the address, such as a public page by a key. So the body is made here, and not in
 * two places that would drift apart one day and give the secret away.
 *
 * It is a function with a typed `c.json` and not `c.notFound()`: that one returns an answer without
 * a type, and the client of Hono would lose the type of the successful answer of the route too.
 */
export function notFoundResponse(c: Context) {
	return c.json(
		{
			error: {
				code: ErrorCode.RouteNotFound,
				message: `Route ${c.req.method} ${c.req.path} not found`,
			},
		} satisfies ApiErrorResponse,
		404,
	);
}
