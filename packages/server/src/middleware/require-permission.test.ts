import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { createErrorHandler } from "./error-handler.js";
import { requirePermission } from "./require-permission.js";

/** An endpoint under a permission, after a middleware of a project that puts the list in. */
function appWith(permissions: string[] | undefined) {
	const app = new Hono<{ Variables: { permissions: string[] } }>()
		.use("/guarded", async (c, next) => {
			if (permissions) c.set("permissions", permissions);
			await next();
		})
		.use("/guarded", requirePermission("settings:manage"))
		.get("/guarded", (c) => c.json({ ok: true }));

	app.onError(createErrorHandler());
	return app;
}

describe("requirePermission", () => {
	it("lets a request through with the permission", async () => {
		const response = await appWith(["settings:manage"]).request("/guarded");

		expect(response.status).toBe(200);
	});

	it("refuses without it", async () => {
		const response = await appWith(["settings:read"]).request("/guarded");

		expect(response.status).toBe(403);
	});

	it("refuses with no permissions at all", async () => {
		const response = await appWith([]).request("/guarded");

		expect(response.status).toBe(403);
	});

	it("refuses when nobody has put a list into the context", async () => {
		// The middleware of the project was left out, or stands later: a mistake in how the server is
		// put together, and it has to end in a refusal and not in an open door.
		const response = await appWith(undefined).request("/guarded");

		expect(response.status).toBe(403);
	});
});
