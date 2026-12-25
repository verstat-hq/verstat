import { ErrorCode } from "@verstat/contract";
import { Hono } from "hono";
import { basicAuth } from "hono/basic-auth";
import { HTTPException } from "hono/http-exception";
import { describe, expect, it } from "vitest";
import { createErrorHandler } from "./error-handler.js";

// An exception of Hono may carry an answer of its own. Its body gives way to the one form of errors,
// and its headers stay: a refusal may be told by them as much as by the status.

/** An application whose only route throws, with a header or two set before it. */
function throwing(error: Error, before: Record<string, string> = {}) {
	const app = new Hono();
	app.onError(createErrorHandler());
	app.get("/", (c) => {
		for (const [name, value] of Object.entries(before)) c.header(name, value);
		throw error;
	});
	return app;
}

describe("an exception with an answer of its own", () => {
	it("keeps `WWW-Authenticate`, by which a browser asks for a password", async () => {
		const app = new Hono();
		app.onError(createErrorHandler());
		app.use(basicAuth({ username: "a", password: "b", realm: "Reports" }));
		app.get("/", (c) => c.text("in"));

		const response = await app.request("/");
		expect(response.status).toBe(401);
		expect(response.headers.get("www-authenticate")).toBe('Basic realm="Reports"');
		expect(await response.json()).toMatchObject({ error: { code: ErrorCode.Unauthorized } });
	});

	it("drops what the headers say of a body that isn't sent", async () => {
		const res = new Response("<h1>Too large</h1>", {
			headers: {
				"content-type": "text/html",
				"content-length": "18",
				"content-encoding": "gzip",
				"x-limit": "1024",
			},
		});
		const response = await throwing(new HTTPException(413, { res })).request("/");

		expect(response.status).toBe(413);
		expect(response.headers.get("content-type")).toBe("application/json");
		expect(response.headers.has("content-length")).toBe(false);
		expect(response.headers.has("content-encoding")).toBe(false);
		expect(response.headers.get("x-limit")).toBe("1024");
		expect(await response.json()).toMatchObject({ error: { code: ErrorCode.ValidationError } });
	});

	it("adds its cookies and its `Vary` to those that are set already", async () => {
		const res = new Response(null, { headers: { vary: "Authorization" } });
		res.headers.append("set-cookie", "session=; Max-Age=0");
		res.headers.append("set-cookie", "hint=; Max-Age=0");
		const error = new HTTPException(401, { res });
		const response = await throwing(error, { vary: "Origin", "set-cookie": "lang=uk" }).request(
			"/",
		);

		expect(response.headers.get("vary")).toBe("Origin, Authorization");
		expect(response.headers.getSetCookie()).toEqual([
			"lang=uk",
			"session=; Max-Age=0",
			"hint=; Max-Age=0",
		]);
	});

	it("answers the same form without one", async () => {
		const response = await throwing(new HTTPException(403, { message: "No" })).request("/");
		expect([response.status, await response.json()]).toEqual([
			403,
			{ error: { code: ErrorCode.Forbidden, message: "No" } },
		]);
	});

	it("leaves the message out when the exception has none, and doesn't send an empty one", async () => {
		const response = await throwing(new HTTPException(403)).request("/");
		expect(await response.json()).toEqual({ error: { code: ErrorCode.Forbidden } });
	});
});
