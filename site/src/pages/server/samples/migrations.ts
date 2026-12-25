// Samples that this site can't compile: SQL, and a script over the driver of PostgreSQL, which the
// site doesn't have. `server.test.ts` holds that the document of the package has the same text.

export const MIGRATION_SAMPLE = `-- apps/server/migrations/0001_services.sql
CREATE TABLE services (
	id TEXT PRIMARY KEY,
	title TEXT NOT NULL,
	price NUMERIC(14, 2) NOT NULL,
	duration INTERVAL,
	created_at TIMESTAMPTZ(3) NOT NULL,
	updated_at TIMESTAMPTZ(3) NOT NULL
);`;

export const RUN_SAMPLE = `// apps/server/scripts/migrate.ts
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
	for (const name of applied) console.log(\`applied \${name}\`);
	for (const name of refreshed) console.log(\`only the comments changed: \${name}\`);
} finally {
	await client.end();
}`;
