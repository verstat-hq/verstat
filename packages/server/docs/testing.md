---
type: guide
description: Testing a server on a real PostgreSQL, by openSchemaStand of @verstat/server/testing — a schema of its own for every file of tests, made from the project's migrations and dropped afterwards — with a test of the routes, a test that compares the tables of the code with the database, why the stand has two connections, how the address of the database is named, and what to do when there is none. Read before you write a test that touches the database, or set up the tests of a server.
related: [node_modules/@verstat/server/docs/server.md, node_modules/@verstat/server/docs/migrations.md, node_modules/@verstat/server/docs/repository-and-service.md]
---

# Tests on a real database

A repository, a constraint and a transaction are decided by PostgreSQL, so a stub in place of it repeats what the author of the test believes. `openSchemaStand` gives a test a schema of its own in a real one:

```ts
// apps/server/src/services.test.ts
import { fileURLToPath } from "node:url";
import { readMigrations } from "@verstat/server/migrator";
import { openSchemaStand, type SchemaStand } from "@verstat/server/testing";
import { afterAll, beforeAll, expect, it } from "vitest";
import { createApp } from "./app.js";

const migrations = fileURLToPath(new URL("../migrations/", import.meta.url));
let stand: SchemaStand;

beforeAll(async () => {
	const url = process.env.TEST_DATABASE_URL ?? "postgres://localhost:5432/postgres";
	stand = await openSchemaStand(
		url,
		readMigrations(migrations).map((migration) => migration.sql),
	);
});
afterAll(async () => {
	await stand?.dispose();
});

it("creates a service, and gives it in the list", async () => {
	const app = createApp(stand.db);
	const created = await app.request("/api/services", {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify({ title: "Oil change", price: "800.00" }),
	});
	expect(created.status).toBe(201);

	const list = await (await app.request("/api/services")).json();
	expect(list).toMatchObject({ data: [{ title: "Oil change", price: "800.00" }] });
});
```

`app.request` calls the application without a port and without a network.

## The stand

`openSchemaStand(connectionString, statements)` makes a schema with a random name, carries out the statements in it, and gives a `SchemaStand`:

- **`db`** — the database for the services and the repositories;
- **`raw(sql, params?)`** — plain SQL with `$1`, `$2`, to see what lies in a table past the code that is tested: that a row deleted softly is still there, or that one is gone for good;
- **`dispose()`** — drops the schema and closes the connections, even when the schema can't be dropped: it throws the error then.

Files of tests that run at once, and several runs on one machine, don't see each other: each has a schema of its own. The tables of a test are named without a schema, and so are the tables in the migrations.

**It has two connections on purpose.** A statement built past the transaction of `runAtomic` takes the second one, and a test sees that it stayed after a rollback. On one connection the same mistake would look atomic.

When a statement fails, such as a mistake in a migration, `openSchemaStand` cleans up by itself and throws the error of the statement. Only a run that was killed leaves its schema behind, named `stand_<process>_<random>`: drop it by hand, and nothing else.

## The address of the database

The stand doesn't guess it: a wrong guess would take the tests to a database that somebody needs. Name it by a variable of its own, such as `TEST_DATABASE_URL`, and **never fall back to `DATABASE_URL`**, which is that of the application.

- `pg` has to be in the development dependencies of the project.
- Without a database let the tests fail, and don't skip them: skipped tests look green.
- A tool that runs the tasks may hide the environment from them: Turborepo passes only the variables named in `env` of the task.
- In CI start PostgreSQL beside the tests, of the same major version as in production.

## The tables against the migrations

The table of Drizzle and the SQL of the migration are written apart. A test compares their columns, and fails on the one that was forgotten:

```ts
// apps/server/src/db/schema.test.ts
import { fileURLToPath } from "node:url";
import { readMigrations } from "@verstat/server/migrator";
import { openSchemaStand } from "@verstat/server/testing";
import { getTableName } from "drizzle-orm";
import { getTableConfig, PgTable } from "drizzle-orm/pg-core";
import { expect, it } from "vitest";
import * as schema from "./schema.js";

const migrations = fileURLToPath(new URL("../../migrations/", import.meta.url));

it("has the same columns as the database that the migrations make", async () => {
	const url = process.env.TEST_DATABASE_URL ?? "postgres://localhost:5432/postgres";
	const stand = await openSchemaStand(
		url,
		readMigrations(migrations).map((migration) => migration.sql),
	);
	try {
		const inDatabase = await stand.raw<{ name: string }>(
			`SELECT table_name || '.' || column_name || ' ' || is_nullable AS name
			 FROM information_schema.columns WHERE table_schema = current_schema()`,
		);
		const inCode = Object.values(schema)
			.filter((table) => table instanceof PgTable)
			.flatMap((table) =>
				getTableConfig(table).columns.map(
					(column) =>
						`${getTableName(table)}.${column.name} ${column.notNull || column.primary ? "NO" : "YES"}`,
				),
			);
		expect(inDatabase.map((row) => row.name).sort()).toEqual(inCode.sort());
	} finally {
		await stand.dispose();
	}
});
```
