import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { configureServer } from "../configure.js";
import { clientAddress, createRateLimit } from "./rate-limit.js";

function appWith(options: { limit: number; windowMs: number; now: () => number }) {
	return new Hono()
		.use("*", createRateLimit({ ...options, key: (c) => c.req.header("x-client") ?? "anon" }))
		.get("/", (c) => c.text("ok"));
}

describe("createRateLimit", () => {
	it("lets requests through up to the limit, and then answers 429 with Retry-After", async () => {
		let now = 0;
		const app = appWith({ limit: 2, windowMs: 60_000, now: () => now });
		const hit = () => app.request("/", { headers: { "x-client": "a" } });

		expect((await hit()).status).toBe(200);
		expect((await hit()).status).toBe(200);
		now = 15_000;
		const refused = await hit();
		expect(refused.status).toBe(429);
		expect(refused.headers.get("retry-after")).toBe("45");
		expect(await refused.json()).toEqual({ error: { code: "RATE_LIMITED" } });
	});

	it("starts to count anew in a new window", async () => {
		let now = 0;
		const app = appWith({ limit: 1, windowMs: 60_000, now: () => now });
		const hit = () => app.request("/", { headers: { "x-client": "a" } });

		expect((await hit()).status).toBe(200);
		expect((await hit()).status).toBe(429);
		now = 60_000;
		expect((await hit()).status).toBe(200);
	});

	it("counts each key by itself", async () => {
		const app = appWith({ limit: 1, windowMs: 60_000, now: () => 0 });
		expect((await app.request("/", { headers: { "x-client": "a" } })).status).toBe(200);
		expect((await app.request("/", { headers: { "x-client": "b" } })).status).toBe(200);
		expect((await app.request("/", { headers: { "x-client": "a" } })).status).toBe(429);
	});
});

describe("clientAddress", () => {
	const addressOf = async (headers: Record<string, string>) => {
		let seen = "";
		const app = new Hono().get("/", (c) => {
			seen = clientAddress(c);
			return c.text("ok");
		});
		await app.request("/", { headers });
		return seen;
	};

	it("doesn't read the header without a word that there is a proxy", async () => {
		configureServer({ trustProxy: false });
		expect(await addressOf({ "x-forwarded-for": "203.0.113.7" })).toBe("direct");
	});

	it("takes the last address behind a proxy: the proxy itself has added it", async () => {
		configureServer({ trustProxy: true });
		expect(await addressOf({ "x-forwarded-for": "10.0.0.1, 203.0.113.7" })).toBe("203.0.113.7");
		configureServer({});
	});
});
