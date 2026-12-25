import { ErrorCode } from "@verstat/contract";
import { describe, expect, expectTypeOf, it } from "vitest";
import MIGRATIONS_DOCUMENT from "../../../../packages/server/docs/migrations.md?raw";
import SERVER_DOCUMENT from "../../../../packages/server/docs/server.md?raw";
import { type AppType, createApp } from "./samples/app";
import { MIGRATION_SAMPLE, RUN_SAMPLE } from "./samples/migrations";

/**
 * The samples of the pages of the server, as far as they go without a database: whatever is refused
 * before a query. The records themselves are tested in the package, on a real PostgreSQL.
 */

const app = createApp(undefined as never);

const send = (method: string, path: string, session?: string, body?: unknown) =>
	app.request(path, {
		method,
		headers: {
			"content-type": "application/json",
			...(session ? { cookie: `session=${session}` } : {}),
		},
		...(body === undefined ? {} : { body: JSON.stringify(body) }),
	});

const codeOf = async (response: Response) =>
	[response.status, ((await response.json()) as { error: { code: string } }).error.code] as const;

describe("the application of the sample", () => {
	it("answers at the open address, and closes the rest", async () => {
		expect((await send("GET", "/api/health")).status).toBe(200);
		expect(await codeOf(await send("GET", "/api/services"))).toEqual([401, ErrorCode.Unauthorized]);
	});

	it("asks for the permission before a writing, and checks the body", async () => {
		const refused = await send("POST", "/api/services", "visitor", {});
		expect(await codeOf(refused)).toEqual([403, ErrorCode.Forbidden]);

		const wrong = await send("POST", "/api/services", "manager", { price: "much" });
		expect(wrong.status).toBe(400);
		expect(await wrong.json()).toMatchObject({
			error: {
				code: ErrorCode.ValidationError,
				details: [
					{ field: "title", code: "REQUIRED" },
					{ field: "price", code: "INVALID_MONEY" },
				],
			},
		});
	});

	it("tells the client its addresses", () => {
		expectTypeOf<AppType>().not.toBeAny();
		expect([...new Set(app.routes.map((route) => route.path))]).toContain("/api/services/:id");
	});
});

describe("the samples that the site can't compile", () => {
	it("are the text of the documents of the package", () => {
		expect(SERVER_DOCUMENT).toContain(MIGRATION_SAMPLE);
		expect(MIGRATIONS_DOCUMENT).toContain(RUN_SAMPLE);
	});
});
