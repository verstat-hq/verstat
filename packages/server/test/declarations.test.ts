import { defineModel, SyncKind } from "@verstat/contract";
import {
	collectionRoute,
	createApi,
	createRateCounter,
	type RateVerdict,
	validate,
} from "@verstat/server";
import { createdAt, duration, id, instant, money } from "@verstat/server/columns";
import {
	type IsoDateTime,
	type IsoDuration,
	type Money,
	toMoney,
	zIsoDateTime,
	zPrice,
} from "@verstat/values";
import { pgTable } from "drizzle-orm/pg-core";
import { Hono } from "hono";
import { hc } from "hono/client";
import { describe, expect, expectTypeOf, it } from "vitest";
import { z } from "zod";

// The types as a project gets them: from the built package, by its own name, and not from the
// sources. The two can differ. The compiler unrolls an inferred type into the declarations, and
// something can be lost on the way that no test of the sources sees.

const repairModel = defineModel({
	name: "repairs",
	fields: { title: z.string().min(1), price: zPrice },
	sync: { kind: SyncKind.Catalog },
});
const period = z.object({ dateFrom: zIsoDateTime, limit: z.coerce.number().optional() });

const app = createApi({ trustedOrigins: [], auth: "none" }).route(
	collectionRoute("/api", repairModel),
	new Hono()
		.get("/", validate("query", period), (c) =>
			c.json({ from: c.req.valid("query").dateFrom }, 200),
		)
		.get("/:id", (c) => c.json({ data: { title: "Oil", price: toMoney("10.00") } }, 200))
		.post("/", validate("json", repairModel.createSchema), (c) =>
			c.json({ data: c.req.valid("json") }, 201),
		),
);
const client = hc<typeof app>("http://localhost");

const visits = pgTable("visits", {
	id: id(),
	price: money("price").notNull(),
	startsAt: instant("starts_at").notNull(),
	duration: duration("duration"),
	createdAt: createdAt(),
});

describe("the declarations of the built package", () => {
	it("tell a client the body of a request, and not `any`", () => {
		type Body = Parameters<typeof client.api.repairs.$post>[0]["json"];
		expectTypeOf<Body>().not.toBeAny();
		expectTypeOf<Body>().toEqualTypeOf<{ title: string; price: string }>();

		// @ts-expect-error — a title is a string
		const wrong = () => client.api.repairs.$post({ json: { title: 1, price: "10.00" } });
		expect(wrong).toBeTypeOf("function");
	});

	it("tell a client the parameters of an address and the answer", () => {
		type Query = Parameters<typeof client.api.repairs.$get>[0]["query"];
		expectTypeOf<Query>().not.toBeAny();
		expectTypeOf<Query>().toHaveProperty("dateFrom");

		const read = async () => (await client.api.repairs[":id"].$get({ param: { id: "1" } })).json();
		expectTypeOf<Awaited<ReturnType<typeof read>>["data"]>().toEqualTypeOf<{
			title: string;
			price: Money;
		}>();
		// @ts-expect-error — there is no such address
		void client.api.nothing;
	});

	it("tell a handler the checked value", async () => {
		const response = await app.request("/api/repairs", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({ title: "Oil", price: "10.00" }),
		});
		expect([response.status, await response.json()]).toEqual([
			201,
			{ data: { title: "Oil", price: "10.00" } },
		]);
	});

	it("name the answer of the counter of requests, for a project that exports one", () => {
		// The type has to have a name of the public entry: a project that exports a counter, with
		// declarations of its own, doesn't compile otherwise.
		const attempts = createRateCounter({ limit: 1, windowMs: 1000 });
		expectTypeOf(attempts.take).returns.toEqualTypeOf<RateVerdict>();
		expect([attempts.take("a"), attempts.take("a").ok]).toEqual([{ ok: true }, false]);
	});

	it("give the columns the types of the values", () => {
		expectTypeOf<typeof visits.$inferSelect>().toEqualTypeOf<{
			id: string;
			price: Money;
			startsAt: IsoDateTime;
			duration: IsoDuration | null;
			createdAt: Date;
		}>();
		expectTypeOf<typeof visits.$inferInsert>().not.toHaveProperty("nothing");
	});
});
