import type { Env, MiddlewareHandler, Schema } from "hono";
import { Hono } from "hono";
import { except } from "hono/combine";
import type { BlankSchema, MergeSchemaPath } from "hono/types";
import { createApiCors } from "./middleware/cors.js";
import { createCrossSiteGuard } from "./middleware/cross-site.js";
import { createErrorHandler } from "./middleware/error-handler.js";
import { notFoundResponse } from "./not-found.js";

/** Where the routes of sign-in are mounted. */
const AUTH_BASE = "/api/auth";

/**
 * Sign-in, as it is plugged into a server. What it is — a password and a session, somebody else's
 * server, a corporate account — the base doesn't know: each is another pair of these two fields.
 */
export interface ApiAuth<E extends Env = Env, S extends Schema = BlankSchema> {
	/**
	 * Lets in whoever is signed in and puts into the context who it is; answers 401 to the rest. It
	 * stands on the whole of `/api/*` but the routes of sign-in and the addresses of `open`.
	 */
	guard: MiddlewareHandler<E>;
	/**
	 * The routes of sign-in itself, at `/api/auth`. The guard doesn't stand on them, or nobody could
	 * sign in: those that need a signed-in person check it themselves.
	 */
	routes?: Hono<E, S, "/">;
}

interface ApiBaseOptions {
	/**
	 * The addresses of the front end that a browser may send requests from although they are foreign
	 * to the server: in development the two have different ports. One list for CORS and for the guard
	 * against foreign sites. It is required, since without it a front end in development would get
	 * 403 for every saving, and it is better to hear of it from the compiler.
	 */
	trustedOrigins: readonly string[];
}

/** A server with sign-in: everything not named in `open` is closed. */
export interface GuardedApiOptions<E extends Env, S extends Schema> extends ApiBaseOptions {
	auth: ApiAuth<E, S>;
	/**
	 * The addresses that answer without sign-in: `"/api/health"`, `"/api/public-schedule/*"`. Such a
	 * route finds out who has come by itself, or doesn't. An address that isn't here is closed: a
	 * line forgotten gives a 401 and not a leak.
	 */
	open?: readonly string[];
}

/** A server without sign-in: it answers everyone who reaches it. */
export interface PublicApiOptions extends ApiBaseOptions {
	/** Said in so many words: an open server is a decision, and not a setting forgotten. */
	auth: "none";
}

/**
 * The frame of an API: CORS, the guard against foreign sites, the place for a sign-in, one form of
 * errors and the answer to an unknown address. The sign-in itself is the project's: there is none
 * here. The routes of the project are added after the frame by a chain of `.route()`, from which
 * Hono infers the type of the application for its client.
 *
 * It is put together in one place for the sake of the order. A middleware acts only on what is
 * mounted after it, and a guard put after a route leaves the route open in silence: no error of a
 * build, no failed test.
 */
export function createApi<E extends Env, S extends Schema = BlankSchema>(
	options: GuardedApiOptions<E, S>,
): Hono<E, MergeSchemaPath<S, typeof AUTH_BASE>, "/">;
export function createApi<E extends Env>(options: PublicApiOptions): Hono<E>;
export function createApi(
	options: GuardedApiOptions<Env, BlankSchema> | PublicApiOptions,
): Hono<Env> {
	const { trustedOrigins, auth } = options;
	const app = new Hono();

	app.use("/api/*", createApiCors(trustedOrigins), createCrossSiteGuard(trustedOrigins));
	app.onError(createErrorHandler());
	app.notFound(notFoundResponse);

	if (auth !== "none") {
		const open = [
			`${AUTH_BASE}/*`,
			...((options as GuardedApiOptions<Env, BlankSchema>).open ?? []),
		];
		app.use("/api/*", except(open, auth.guard));
		if (auth.routes) app.route(AUTH_BASE, auth.routes);
	}

	return app;
}
