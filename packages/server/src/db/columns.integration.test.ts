import { toIsoDateTime, toIsoDuration, toMoney } from "@verstat/values";
import { eq, sql } from "drizzle-orm";
import { pgTable } from "drizzle-orm/pg-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { TEST_DATABASE } from "../test/connection.js";
import { openSchemaStand, type SchemaStand } from "../testing/index.js";
import { duration, id, instant, money } from "./columns.js";

// The columns that turn a value into another form, through the real driver. A test without a
// database sees only the form that its author wrote into it, and what the driver gives may differ.
const values = pgTable("column_values", {
	id: id(),
	duration: duration("duration"),
	instant: instant("instant"),
	money: money("money"),
});

let stand: SchemaStand;
beforeAll(async () => {
	stand = await openSchemaStand(TEST_DATABASE, [
		"CREATE TABLE column_values (id TEXT PRIMARY KEY, duration INTERVAL, instant TIMESTAMPTZ(3), money NUMERIC(14, 2))",
	]);
});
afterAll(async () => {
	await stand?.dispose();
});

describe("a value comes back from the database the same", () => {
	it.each(["PT0S", "PT0.5S", "PT5M", "PT1H30M", "PT36H"])("a duration of %s", async (iso) => {
		const value = toIsoDuration(iso);
		await stand.db.insert(values).values({ id: value, duration: value });

		const byId = eq(values.id, value);
		const [row] = await stand.db.select().from(values).where(byId);
		expect(row?.duration).toBe(value);

		// The form in which a server prints an interval is a setting of the database, and not ours.
		const [other] = await stand.db.transaction(async (tx) => {
			await tx.execute(sql`SET LOCAL intervalstyle = 'iso_8601'`);
			return tx.select().from(values).where(byId);
		});
		expect(other?.duration).toBe(value);
	});

	it("a moment and an amount of money", async () => {
		const record = {
			id: "both",
			instant: toIsoDateTime("2026-08-16T09:30:00.123Z"),
			money: toMoney("802.30"),
		};
		await stand.db.insert(values).values(record);

		const [row] = await stand.db.select().from(values).where(eq(values.id, "both"));
		expect(row).toMatchObject(record);
	});
});
