---
type: guide
description: The migrations of a database, by @verstat/server/migrator — files of SQL written by hand in a directory of the application, applyMigrations that applies the new ones in order, each in a transaction, the ledger schema_migrations and what a run gives; why an applied migration isn't edited, how its comments may still be reworded, how a comment is written, and what a migration can't do. Read before you write a migration, or set up the start of a server.
related: [node_modules/@verstat/server/docs/server.md, node_modules/@verstat/server/docs/columns.md, node_modules/@verstat/server/docs/testing.md]
---

# Migrations

A migration is a file of SQL that a person or an agent writes by hand. The files lie in one directory of the application, and the runner applies those that the database doesn't have yet.

```
apps/server/migrations/
	0001_services.sql
	0002_repairs.sql
	0003_repairs_by_day.sql
```

```ts
// apps/server/scripts/migrate.ts
import { fileURLToPath } from "node:url";
import { applyMigrations } from "@verstat/server/migrator";
import { Client } from "pg";

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
	const { applied, refreshed } = await applyMigrations(
		(sql, params) => client.query(sql, params),
		fileURLToPath(new URL("../migrations/", import.meta.url)),
	);
	for (const name of applied) console.log(`applied ${name}`);
	for (const name of refreshed) console.log(`only the comments changed: ${name}`);
} finally {
	await client.end();
}
```

Run it at a deployment before the new version of the server starts, from one place. Two runs at once aren't kept apart: one of them fails on what the other has just made.

## How it works

- **The order is the order of the names,** compared as text: begin a name with a number of a fixed width, `0001_`, as `10_` stands before `9_`. A number is never used twice, and a new file gets the next one.
- **Each file is a transaction.** One that failed leaves nothing behind, and the run stops there; what was applied before it stays. So a file has no `BEGIN` and `COMMIT` of its own, and no statement that PostgreSQL refuses inside a transaction, such as `CREATE INDEX CONCURRENTLY`.
- **The ledger** is the table `schema_migrations` of the same database: the name of each file applied, the moment, and two fingerprints.
- **`applyMigrations` takes a query over one connection,** `SingleConnectionQuery`: that of a `Client`, and not of a `Pool`, which would give each statement of the transaction another connection. The directory is a parameter too, and is never guessed.
- The answer, `MigrationRun`, has `applied` and `refreshed`. An empty `applied` means that the database is up to date.

## An applied migration isn't edited

The runner wouldn't apply it a second time, so the database would never get the change. When the SQL of an applied file has changed, the run stops and names it: put the file back, and write a new migration. In development, where nobody needs the data, an empty database is the other way.

**The comments may be reworded.** The guard is the fingerprint of the SQL without its comments and empty lines; when only they have changed, the run goes on, writes the new fingerprint of the file, and names it in `refreshed`. So the reasons for a table live beside it, in its migration, and can be made clearer later. Any other change of the text counts as a change of the SQL, a space inside a line too.

A file deleted after it was applied isn't noticed.

## How a comment is written

A comment takes whole lines, and begins with `--`:

```sql
-- A repair belongs to the person who took it in.
CREATE TABLE repairs (
	id TEXT PRIMARY KEY,
	-- filled in when the customer is called
	note TEXT
);
```

- **A comment after code on the same line stops the run,** with the name of the file and the line. Otherwise the runner would have to cut lines, and a mistake there would make it blind to a change of the SQL.
- The same holds inside the body of a function, `$$ … $$`: put its comments on lines of their own.
- Don't use `/* … */`: the runner takes it for SQL, so rewording it counts as a change, and an apostrophe in it, as in "it's", misleads the search for comments.

## By hand

The SQL isn't generated from the tables of Drizzle: a migration also moves data, sets constraints and indexes, and says why. The price is that a table is written twice, so keep a test that compares the database with the tables of the code: `node_modules/@verstat/server/docs/testing.md`.

Name the constraints that a service has to recognize, `CONSTRAINT uq_services_title UNIQUE (title)`: by the name it tells the field that is taken: `node_modules/@verstat/server/docs/errors.md`.

## The rest of the entry

`readMigrations(dir)` gives the files as the runner sees them, a list of `Migration`: `name`, `sql`, `checksum` of the whole file and `sqlChecksum` of the SQL alone. It needs no database: a test may read the directory by it, and see that every file can be read. `stripComments(name, sql)` gives the text that the guard compares.
