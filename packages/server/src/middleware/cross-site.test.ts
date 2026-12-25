import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { createCrossSiteGuard } from "./cross-site.js";
import { createErrorHandler } from "./error-handler.js";

// A small application with routes that change something and routes that read. The host is taken from
// the address of the request, so "our" site in these tests is `shop.example.com`.
const OWN = "https://shop.example.com";
const SIBLING = "https://blog.example.com";
const DEV_FRONT = "http://localhost:5047";

const app = new Hono()
	.use("/api/*", createCrossSiteGuard([DEV_FRONT]))
	.post("/api/things", (c) => c.json({ ok: true }))
	.delete("/api/things/1", (c) => c.json({ ok: true }))
	.get("/api/things", (c) => c.json({ ok: true }))
	.on("QUERY", "/api/things", (c) => c.json({ ok: true }));
app.onError(createErrorHandler());

async function status(
	method: string,
	headers: Record<string, string> = {},
	path = "/api/things",
): Promise<number> {
	const response = await app.request(`${OWN}${path}`, { method, headers });
	return response.status;
}

describe("createCrossSiteGuard lets through", () => {
	it("a request with no sign of a browser: a tool of the command line, another server", async () => {
		expect(await status("POST")).toBe(200);
	});

	it("a request from our own origin", async () => {
		expect(await status("POST", { "sec-fetch-site": "same-origin", origin: OWN })).toBe(200);
	});

	it("a trusted address of the front end in development, though a browser says same-site", async () => {
		expect(await status("POST", { "sec-fetch-site": "same-site", origin: DEV_FRONT })).toBe(200);
	});

	it("an old browser without Sec-Fetch-Site, when its Origin is our host", async () => {
		expect(await status("POST", { origin: OWN })).toBe(200);
	});

	it("a reading from another site: GET changes nothing", async () => {
		expect(
			await status("GET", { "sec-fetch-site": "cross-site", origin: "https://evil.test" }),
		).toBe(200);
	});

	it("a QUERY of our own front end: it is how a list with parameters is read", async () => {
		expect(await status("QUERY", { "sec-fetch-site": "same-origin", origin: OWN })).toBe(200);
		expect(await status("QUERY", { "sec-fetch-site": "same-site", origin: DEV_FRONT })).toBe(200);
	});
});

describe("createCrossSiteGuard answers 403 to", () => {
	it("a changing request from another site", async () => {
		expect(
			await status("POST", { "sec-fetch-site": "cross-site", origin: "https://evil.test" }),
		).toBe(403);
	});

	it("a changing request from a neighboring subdomain, one site for SameSite=Lax", async () => {
		expect(await status("POST", { "sec-fetch-site": "same-site", origin: SIBLING })).toBe(403);
	});

	it("a QUERY from another site, though the method changes nothing", async () => {
		expect(
			await status("QUERY", { "sec-fetch-site": "cross-site", origin: "https://evil.test" }),
		).toBe(403);
	});

	it("a deletion from another site", async () => {
		expect(await status("DELETE", { "sec-fetch-site": "cross-site" }, "/api/things/1")).toBe(403);
	});

	it("an old browser with a foreign Origin", async () => {
		expect(await status("POST", { origin: SIBLING })).toBe(403);
	});

	it("an Origin of null without Sec-Fetch-Site", async () => {
		expect(await status("POST", { origin: "null" })).toBe(403);
	});

	it("each of them, in the one form of errors, with the code FORBIDDEN", async () => {
		const response = await app.request(`${OWN}/api/things`, {
			method: "POST",
			headers: { "sec-fetch-site": "cross-site" },
		});
		const body = (await response.json()) as { error: { code: string } };
		expect(body.error.code).toBe("FORBIDDEN");
	});
});
