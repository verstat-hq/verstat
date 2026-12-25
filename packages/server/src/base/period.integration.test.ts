import { toIsoDateTime } from "@verstat/values";
import { pgTable, text } from "drizzle-orm/pg-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createdAt, instant } from "../db/columns.js";
import { TEST_DATABASE } from "../test/connection.js";
import { openSchemaStand, type SchemaStand } from "../testing/index.js";
import { BaseRepository } from "./base.repository.js";
import { sharedRows } from "./shared-rows.js";

// A period of a list, by one bound and by both, on a real PostgreSQL. A bound that is given has to
// narrow the list by itself: a request with one of them that got every record there is would look
// answered, and nobody would know.

type Query = { dateFrom?: string; dateTo?: string };

const visits = pgTable("visits", {
	id: text("id").primaryKey(),
	startsAt: instant("starts_at").notNull(),
	endsAt: instant("ends_at").notNull(),
	createdAt: createdAt(),
});

/** Three visits, each of a day: from the noon of one day to the noon of the next. */
const DAYS = { first: [10, 11], second: [12, 13], third: [14, 15] } as const;
const noon = (day: number) => `2026-10-${day}T12:00:00.000Z`;

let stand: SchemaStand;

beforeAll(async () => {
	stand = await openSchemaStand(TEST_DATABASE, [
		`CREATE TABLE visits (
			id TEXT PRIMARY KEY,
			starts_at TIMESTAMPTZ(3) NOT NULL,
			ends_at TIMESTAMPTZ(3) NOT NULL,
			created_at TIMESTAMPTZ(3) NOT NULL
		)`,
	]);
	await stand.db.insert(visits).values(
		Object.entries(DAYS).map(([id, [from, to]]) => ({
			id,
			startsAt: toIsoDateTime(noon(from)),
			endsAt: toIsoDateTime(noon(to)),
			createdAt: new Date(noon(from)),
		})),
	);
});

afterAll(async () => {
	await stand?.dispose();
});

const ALL: Query = {};

describe("dateRange", () => {
	it.each([
		["both bounds", { dateFrom: noon(11), dateTo: noon(13) }, ["second"]],
		["the lower one alone", { dateFrom: noon(12) }, ["second", "third"]],
		["the upper one alone", { dateTo: noon(12) }, ["first", "second"]],
		["neither", ALL, ["first", "second", "third"]],
	])("narrows the list by %s", async (_which, query, expected) => {
		// Over a column of either kind: `instant` gives a string, and `createdAt` a `Date`.
		for (const column of [visits.startsAt, visits.createdAt]) {
			const repository = new BaseRepository<typeof visits, Query, void>(
				stand.db,
				visits,
				sharedRows,
				visits.id,
				undefined,
				{ dateRange: column },
			);
			const rows = await repository.findAll(undefined, query);
			expect(rows.map((row) => row.id).sort()).toEqual(expected);
		}
	});
});

describe("overlap", () => {
	it.each([
		["both bounds", { dateFrom: noon(12), dateTo: noon(13) }, ["second"]],
		["the lower one alone: what isn't over by then", { dateFrom: noon(13) }, ["second", "third"]],
		["the upper one alone: what has begun by then", { dateTo: noon(13) }, ["first", "second"]],
		["neither", ALL, ["first", "second", "third"]],
	])("narrows the list by %s", async (_which, query, expected) => {
		const repository = new BaseRepository<typeof visits, Query, void>(
			stand.db,
			visits,
			sharedRows,
			visits.id,
			undefined,
			{ overlap: [visits.startsAt, visits.endsAt] },
		);
		const rows = await repository.findAll(undefined, query);
		expect(rows.map((row) => row.id).sort()).toEqual(expected);
	});
});
