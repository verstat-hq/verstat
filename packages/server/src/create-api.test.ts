import { ErrorCode } from "@verstat/contract";
import { Hono } from "hono";
import { hc } from "hono/client";
import { createMiddleware } from "hono/factory";
import { describe, expect, expectTypeOf, it } from "vitest";
import { type ApiAuth, createApi } from "./create-api.js";
import { AppError } from "./errors/app-error.js";

interface WhoEnv {
	Variables: { who: string };
}

/** A sign-in in play: a header says who has come. How a real one works is no matter to the base. */
const guard = createMiddleware<WhoEnv>(async (c, next) => {
	const who = c.req.header("x-who");
	if (!who) throw new AppError(ErrorCode.Unauthorized, 401);
	c.set("who", who);
	await next();
});
const auth = {
	guard,
	routes: new Hono<WhoEnv>().post("/login", (c) => c.json({ ok: true }, 200)),
};

const build = () =>
	createApi({
		trustedOrigins: ["http://localhost:1"],
		auth,
		open: ["/api/health", "/api/shared/*"],
	})
		.route(
			"/api/health",
			new Hono().get("/", (c) => c.json({ up: true }, 200)),
		)
		.route(
			"/api/shared",
			new Hono().get("/:key", (c) => c.json({ key: c.req.param("key") }, 200)),
		)
		.route(
			"/api/plants",
			new Hono<WhoEnv>().get("/", (c) => c.json({ who: c.get("who") }, 200)),
		);

const call = (path: string, init?: RequestInit) => build().request(path, init);

describe("createApi with sign-in", () => {
	it("closes everything that isn't named open, and tells a route who has come", async () => {
		expect((await call("/api/plants")).status).toBe(401);

		const inside = await call("/api/plants", { headers: { "x-who": "olena" } });
		expect([inside.status, await inside.json()]).toEqual([200, { who: "olena" }]);
	});

	it("answers without sign-in at the routes of sign-in and at the addresses named", async () => {
		const statuses = await Promise.all([
			call("/api/auth/login", { method: "POST" }),
			call("/api/health"),
			call("/api/shared/abc"),
		]);
		expect(statuses.map((response) => response.status)).toEqual([200, 200, 200]);
	});

	it("doesn't open a neighbor whose address starts alike", async () => {
		const near = ["/api/healthy", "/api/health/details", "/api/sharedness", "/api/authors"];
		for (const path of near) expect((await call(path)).status, path).toBe(401);
	});

	it("doesn't open a closed address by another way to write it", async () => {
		for (const path of ["/api/health/../plants", "/api//plants", "/api/%70lants", "/api/plants/"]) {
			const response = await call(path);
			expect([401, 404], path).toContain(response.status);
		}
	});

	it("closes a route that was forgotten in the list of the open ones", async () => {
		const app = createApi({ trustedOrigins: [], auth }).route(
			"/api/health",
			new Hono().get("/", (c) => c.json({ up: true }, 200)),
		);
		expect((await app.request("/api/health")).status).toBe(401);
	});

	it("answers an unknown address with 401 without sign-in, and with 404 after it", async () => {
		const inside = await call("/api/nothing", { headers: { "x-who": "olena" } });
		expect([(await call("/api/nothing")).status, inside.status]).toEqual([401, 404]);
		expect(await inside.json()).toMatchObject({ error: { code: ErrorCode.RouteNotFound } });
	});

	it("lets a preliminary request of CORS through without sign-in, and no foreign site", async () => {
		const preflight = await call("/api/plants", {
			method: "OPTIONS",
			headers: { origin: "http://localhost:1", "access-control-request-method": "GET" },
		});
		expect(preflight.status).toBe(204);

		const foreign = await call("/api/auth/login", {
			method: "POST",
			headers: { "sec-fetch-site": "cross-site" },
		});
		expect(foreign.status).toBe(403);
	});

	it("takes a sign-in without routes: another server gives the pass, and this one checks it", async () => {
		const app = createApi({ trustedOrigins: [], auth: { guard } }).get("/api/plants", (c) =>
			c.json({ who: c.get("who") }, 200),
		);
		expect((await app.request("/api/plants")).status).toBe(401);
		expect((await app.request("/api/plants", { headers: { "x-who": "petro" } })).status).toBe(200);
	});

	it("puts the routes of sign-in into the type of the application, and asks for a sign-in", () => {
		const client = hc<ReturnType<typeof build>>("http://localhost");
		expectTypeOf(client.api.auth.login.$post).toBeFunction();
		expectTypeOf(client.api.plants.$get).toBeFunction();
		// @ts-expect-error — there is no such address
		void client.api.nothing;

		// Not called: what is checked is that they don't compile.
		const refused = () => [
			// @ts-expect-error — it isn't said who lets people in
			createApi({ trustedOrigins: [] }),
			// @ts-expect-error — an open server has nothing to list as open
			createApi({ trustedOrigins: [], auth: "none", open: ["/api/health"] }),
		];
		expectTypeOf(refused).toBeFunction();
		expectTypeOf<ApiAuth<WhoEnv>["guard"]>().toEqualTypeOf(guard);
	});
});
