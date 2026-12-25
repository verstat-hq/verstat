import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { createApiCors } from "./cors.js";

// The preliminary request that a browser sends before `QUERY`.
const DEV_FRONT = "http://localhost:5048";

const app = new Hono()
	.use("/api/*", createApiCors([DEV_FRONT]))
	.on("QUERY", "/api/things", (c) => c.json({ data: [] }));

async function preflight(origin: string): Promise<Response> {
	return app.request("http://localhost:5036/api/things", {
		method: "OPTIONS",
		headers: {
			origin,
			"access-control-request-method": "QUERY",
			"access-control-request-headers": "content-type",
		},
	});
}

describe("createApiCors", () => {
	it("allows a trusted front end a QUERY with a body of JSON and a cookie", async () => {
		const response = await preflight(DEV_FRONT);

		expect(response.status).toBe(204);
		expect(response.headers.get("access-control-allow-origin")).toBe(DEV_FRONT);
		expect(response.headers.get("access-control-allow-methods")?.split(",")).toContain("QUERY");
		expect(response.headers.get("access-control-allow-credentials")).toBe("true");
	});

	it("allows nothing to a foreign address", async () => {
		const response = await preflight("https://evil.test");

		expect(response.headers.get("access-control-allow-origin")).toBeNull();
	});
});
