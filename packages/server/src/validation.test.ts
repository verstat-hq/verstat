import type { ApiErrorResponse } from "@verstat/contract";
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { createErrorHandler } from "./middleware/error-handler.js";
import { validate } from "./validation.js";

// `formatZodIssues` tells an empty field from one filled in wrongly by the data that came, and here
// they are handed to it. Without them a fraction would be called a required field, and no test of the
// contract would see that.
const app = new Hono()
	.post("/meters", validate("json", z.object({ digits: z.number().int() })), (c) => c.body(null))
	.get("/meters", validate("query", z.object({ limit: z.coerce.number() })), (c) => c.body(null))
	.onError(createErrorHandler());

async function refusalOf(response: Response): Promise<ApiErrorResponse["error"]> {
	expect(response.status).toBe(400);
	return ((await response.json()) as ApiErrorResponse).error;
}

async function post(body: unknown): Promise<ApiErrorResponse["error"]> {
	return refusalOf(
		await app.request("/meters", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body),
		}),
	);
}

describe("validate", () => {
	it("calls a fraction in place of an integer INVALID_TYPE, and not a required field", async () => {
		expect(await post({ digits: 1.5 })).toMatchObject({
			code: "VALIDATION_ERROR",
			details: [{ field: "digits", code: "INVALID_TYPE" }],
		});
	});

	it("calls a field that isn't there REQUIRED", async () => {
		expect((await post({})).details).toEqual([{ field: "digits", code: "REQUIRED" }]);
		expect((await post({ digits: null })).details).toEqual([{ field: "digits", code: "REQUIRED" }]);
	});

	it("reads the parameters of an address by the same rule", async () => {
		const wrong = await refusalOf(await app.request("/meters?limit=abc"));
		expect(wrong.details).toMatchObject([{ field: "limit", code: "INVALID_TYPE" }]);

		const missing = await refusalOf(await app.request("/meters"));
		expect(missing.details).toEqual([{ field: "limit", code: "REQUIRED" }]);
	});
});

describe("a request that Hono itself refused", () => {
	it("a broken JSON is a mistake of the request, and not of the server", async () => {
		const response = await app.request("/meters", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: "{digits",
		});

		expect((await refusalOf(response)).code).toBe("VALIDATION_ERROR");
	});

	it.each([
		[401, "UNAUTHORIZED"],
		[403, "FORBIDDEN"],
		[404, "ROUTE_NOT_FOUND"],
		[413, "VALIDATION_ERROR"],
		[429, "RATE_LIMITED"],
		[504, "INTERNAL_ERROR"],
	] as const)("a refusal %i gets the code %s", async (status, code) => {
		const failing = new Hono()
			.get("/", () => {
				throw new HTTPException(status, { message: "refused" });
			})
			.onError(createErrorHandler());

		const response = await failing.request("/");
		expect(response.status).toBe(status);
		expect(await response.json()).toEqual({ error: { code, message: "refused" } });
	});
});
