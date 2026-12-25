import { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { TEST_DATABASE } from "../test/connection.js";
import { openSchemaStand } from "./index.js";

// What a stand leaves behind when something goes wrong. The database outlives the run, and a schema
// or a connection forgotten there is nobody's: no test of a project would tell of it.

/** A connection of its own: it sees what is left once the stand is gone. */
let outside: Client;

beforeAll(async () => {
	outside = new Client({ connectionString: TEST_DATABASE });
	await outside.connect();
});

afterAll(async () => {
	await outside?.end();
});

async function schemaIsThere(name: string): Promise<boolean> {
	const { rows } = await outside.query("SELECT 1 FROM pg_namespace WHERE nspname = $1", [name]);
	return rows.length > 0;
}

/** How many connections with this name the server has; a closed one leaves it a moment later. */
async function connections(name: string): Promise<number> {
	const { rows } = await outside.query(
		"SELECT COUNT(*)::int AS n FROM pg_stat_activity WHERE application_name = $1",
		[name],
	);
	return rows[0].n;
}

/** The address of the database, with a name for the connections made by it. */
function named(name: string): string {
	const url = new URL(TEST_DATABASE);
	url.searchParams.set("application_name", name);
	return url.href;
}

describe("a stand whose statement has failed", () => {
	it("drops its schema, closes its connections, and throws the error of the statement", async () => {
		const name = `verstat_failed_${process.pid}`;
		const error = await openSchemaStand(named(name), [
			"CREATE TABLE there_was (id TEXT PRIMARY KEY)",
			// The error brings the name of the schema out: the stand is never given, so nothing else can.
			"DO $$ BEGIN RAISE EXCEPTION 'broken in %', current_schema(); END $$",
		]).then(
			() => undefined,
			(reason: Error) => reason,
		);

		const schema = /^broken in (stand_\w+)$/.exec(error?.message ?? "")?.[1] ?? "";
		expect(schema).not.toBe("");
		expect(await schemaIsThere(schema)).toBe(false);
		await expect.poll(() => connections(name)).toBe(0);
	});
});

describe("dispose", () => {
	it("drops the schema, and closes the connections", async () => {
		const stand = await openSchemaStand(TEST_DATABASE, []);
		const [row] = await stand.raw<{ name: string }>("SELECT current_schema() AS name");
		const schema = row?.name ?? "";
		expect(await schemaIsThere(schema)).toBe(true);

		await stand.dispose();
		expect(await schemaIsThere(schema)).toBe(false);
	});

	it("closes the connections even when the schema can't be dropped", async () => {
		const name = `verstat_dispose_${process.pid}`;
		const stand = await openSchemaStand(named(name), []);
		const [row] = await stand.raw<{ name: string }>("SELECT current_schema() AS name");
		await stand.raw(`DROP SCHEMA ${row?.name}`);
		// Both connections have to be open: the pool closes by itself the one whose query has failed.
		await Promise.all([stand.raw("SELECT pg_sleep(0.1)"), stand.raw("SELECT pg_sleep(0.1)")]);
		expect(await connections(name)).toBe(2);

		// `3F000 invalid_schema_name`: it is told, and not lost behind the closing of the pool.
		await expect(stand.dispose()).rejects.toMatchObject({ code: "3F000" });
		await expect.poll(() => connections(name)).toBe(0);
	});
});
