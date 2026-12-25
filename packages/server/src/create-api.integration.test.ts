import { type AnyModel, type ApiResponse, defineModel, SyncKind } from "@verstat/contract";
import { pgTable, text } from "drizzle-orm/pg-core";
import { type Context, Hono } from "hono";
import { hc } from "hono/client";
import { afterAll, beforeAll, describe, expect, expectTypeOf, it } from "vitest";
import { z } from "zod";
import { createdAt, id, updatedAt } from "./db/columns.js";
import {
	BaseRepository,
	BaseService,
	collectionRoute,
	createApi,
	type ServerDb,
	sharedRows,
	validate,
} from "./index.js";
import { TEST_DATABASE } from "./test/connection.js";
import { openSchemaStand, type SchemaStand } from "./testing/index.js";

// A whole server on this package alone, with no sign-in and no owner of the records: what the
// package is for. Nothing of either may be asked of a project that has none.

const plants = pgTable("plants", {
	id: id(),
	name: text("name").notNull(),
	createdAt: createdAt(),
	updatedAt: updatedAt(),
});
const plantModel = defineModel({
	name: "plants",
	fields: { name: z.string().min(1) },
	sync: { kind: SyncKind.Catalog },
});
interface Plant {
	id: string;
	name: string;
}
type Row = typeof plants.$inferSelect;

class PlantsService extends BaseService<
	Plant,
	Row,
	{ name: string },
	{ name?: string },
	unknown,
	void
> {
	constructor(db: ServerDb) {
		super(new BaseRepository(db, plants, sharedRows, plants.id), db, plantModel as AnyModel);
	}
	protected toEntity(row: Row): Plant {
		return { id: row.id, name: row.name };
	}
}

describe("an API with no sign-in and no owner of the records", () => {
	let stand: SchemaStand;
	beforeAll(async () => {
		stand = await openSchemaStand(TEST_DATABASE, [
			"CREATE TABLE plants (id TEXT PRIMARY KEY, name TEXT NOT NULL, created_at TIMESTAMPTZ(3) NOT NULL, updated_at TIMESTAMPTZ(3) NOT NULL)",
		]);
	});
	afterAll(async () => {
		await stand?.dispose();
	});

	const build = () => {
		const service = (_c: Context) => new PlantsService(stand.db);
		const routes = new Hono()
			.get("/", async (c) => c.json(await service(c).list(), 200))
			.post("/", validate("json", plantModel.createSchema), async (c) =>
				c.json(await service(c).create(undefined, c.req.valid("json")), 201),
			)
			.delete("/:id", async (c) =>
				c.json(await service(c).delete(undefined, c.req.param("id")), 200),
			);
		return createApi({ trustedOrigins: ["http://localhost:1"], auth: "none" }).route(
			collectionRoute("/api", plantModel),
			routes,
		);
	};

	const send = (
		method: string,
		path: string,
		body?: unknown,
		headers: Record<string, string> = {},
	) =>
		build().request(path, {
			method,
			headers: { "content-type": "application/json", ...headers },
			...(body === undefined ? {} : { body: JSON.stringify(body) }),
		});

	it("creates a record, shows it and deletes it", async () => {
		const made = await send("POST", "/api/plants", { name: "ficus" });
		expect(made.status).toBe(201);
		const { data } = (await made.json()) as ApiResponse<Plant>;
		const list = (await (await send("GET", "/api/plants")).json()) as ApiResponse<Plant[]>;
		expect(list.data.map((p) => p.name)).toEqual(["ficus"]);
		expect((await send("DELETE", `/api/plants/${data.id}`)).status).toBe(200);
		expect((await send("DELETE", `/api/plants/${data.id}`)).status).toBe(404);
	});

	it("answers an error, an unknown address and a foreign site with no line of the project", async () => {
		const empty = await send("POST", "/api/plants", { name: "" });
		expect(empty.status).toBe(400);
		expect(await empty.json()).toMatchObject({ error: { code: "VALIDATION_ERROR" } });
		expect(await (await send("GET", "/api/nothing")).json()).toMatchObject({
			error: { code: "ROUTE_NOT_FOUND" },
		});
		const foreign = await send(
			"POST",
			"/api/plants",
			{ name: "x" },
			{ "sec-fetch-site": "cross-site" },
		);
		expect(foreign.status).toBe(403);
	});

	it("has its type inferred", () => {
		const client = hc<ReturnType<typeof build>>("http://localhost");
		expectTypeOf(client.api.plants.$get).toBeFunction();
		// @ts-expect-error — there is no such address
		void client.api.nothing;
	});
});
