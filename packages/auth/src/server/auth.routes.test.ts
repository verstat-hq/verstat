import { createErrorHandler } from "@verstat/server";
import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { createAuthRoutes, PASSWORD_ATTEMPTS } from "./auth.routes.js";
import { createSessionCookie } from "./cookie.js";
import type { AuthEnv } from "./env.js";

/**
 * The limit of attempts at a password, on the routes without a database. An empty body is refused by
 * the check of the request before a handler takes up the database, and the limit stands before that
 * check. Without `trustProxy` all the requests have one address, `direct`.
 */
function appUnderTest() {
	const app = new Hono<AuthEnv>().route(
		"/api/auth",
		createAuthRoutes({
			getDb: () => {
				throw new Error("no database is needed in these checks");
			},
			// Nobody has a session: the guard answers 401, as the real one does without a cookie.
			guard: async (c) => c.json({ error: { code: "UNAUTHORIZED" } }, 401),
			cookie: createSessionCookie("session"),
		}),
	);
	app.onError(createErrorHandler());
	return app;
}

type TestApp = ReturnType<typeof appUnderTest>;

async function send(app: TestApp, path: string, method = "POST"): Promise<Response> {
	return app.request(`/api/auth/${path}`, {
		method,
		headers: { "content-type": "application/json" },
		body: "{}",
	});
}

const PASSWORD_PATHS = ["login", "register", "change-password"] as const;

describe("the limit of attempts at a password", () => {
	it("signing in, registering and changing the password share one count: over it 429 with Retry-After", async () => {
		const app = appUnderTest();
		for (let attempt = 0; attempt < PASSWORD_ATTEMPTS.limit; attempt++) {
			const path = PASSWORD_PATHS[attempt % PASSWORD_PATHS.length] ?? "login";
			expect((await send(app, path)).status).not.toBe(429);
		}

		for (const path of PASSWORD_PATHS) {
			const refused = await send(app, path);
			expect(refused.status).toBe(429);
			expect(Number(refused.headers.get("retry-after"))).toBeGreaterThan(0);
			expect(await refused.json()).toEqual({ error: { code: "RATE_LIMITED" } });
		}
	});

	it("the session, the profile and the signing out aren't limited: the application itself calls them", async () => {
		const app = appUnderTest();
		for (let attempt = 0; attempt <= PASSWORD_ATTEMPTS.limit; attempt++) {
			await send(app, "login");
		}
		expect((await send(app, "login")).status).toBe(429);

		expect((await app.request("/api/auth/me")).status).toBe(401);
		expect((await send(app, "profile", "PATCH")).status).toBe(401);
		expect((await app.request("/api/auth/logout", { method: "POST" })).status).toBe(200);
	});
});
