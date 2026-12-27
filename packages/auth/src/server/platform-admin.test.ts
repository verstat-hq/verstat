import { createErrorHandler } from "@verstat/server";
import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import type { AuthEnv } from "./env.js";
import { type PlatformAdminCheck, requirePlatformAdmin } from "./platform-admin.js";

/**
 * The guard "only the administrator of the platform". No database is needed: the middleware asks the
 * check it is given.
 */
function appWith(userId: string | undefined, check: PlatformAdminCheck) {
	const app = new Hono<AuthEnv>()
		.use("/guarded", async (c, next) => {
			if (userId) c.set("userId", userId);
			await next();
		})
		.use("/guarded", requirePlatformAdmin(check))
		.post("/guarded", (c) => c.json({ ok: true }));

	app.onError(createErrorHandler());
	return app;
}

describe("requirePlatformAdmin", () => {
	it("lets the administrator of the platform in", async () => {
		const response = await appWith("admin", async () => true).request("/guarded", {
			method: "POST",
		});

		expect(response.status).toBe(200);
	});

	it("refuses a user without the flag", async () => {
		const response = await appWith("user", async () => false).request("/guarded", {
			method: "POST",
		});

		expect(response.status).toBe(403);
	});

	it("asks the check about the one who carries out the request", async () => {
		const asked: string[] = [];
		await appWith("someone", async (_c, userId) => {
			asked.push(userId);
			return false;
		}).request("/guarded", { method: "POST" });

		expect(asked).toEqual(["someone"]);
	});

	it("refuses when there is no user in the context, and doesn't ask the check", async () => {
		// The route stands past the guard of sign-in, or is named as open: a mistake in how the routes are
		// put together, which has to lead to a refusal, and not to a way through.
		let asked = false;
		const response = await appWith(undefined, async () => {
			asked = true;
			return true;
		}).request("/guarded", { method: "POST" });

		expect(response.status).toBe(403);
		expect(asked).toBe(false);
	});
});
