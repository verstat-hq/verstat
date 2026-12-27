import { fileURLToPath } from "node:url";
import { readMigrations } from "@verstat/server/migrator";
import { getTableName, is } from "drizzle-orm";
import { getTableConfig, PgTable } from "drizzle-orm/pg-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createIdentityStand, type IdentityStand } from "../test/identity-stand.js";
import * as schema from "./index.js";

/**
 * The tables of the code against the pattern of the migration. They are written apart, and a project
 * copies the pattern and takes the tables: a column that one of them doesn't have would fail there,
 * and at the first request.
 */
const tables = Object.values(schema)
	.filter((value) => is(value, PgTable))
	.map((table) => getTableConfig(table));

let stand: IdentityStand;

beforeAll(async () => {
	stand = await createIdentityStand();
});

afterAll(async () => {
	await stand?.dispose();
});

describe("migrations/0001_identity.sql", () => {
	it("is read by the runner of migrations, which refuses a comment after code", () => {
		const dir = fileURLToPath(new URL("../../migrations/", import.meta.url));
		expect(readMigrations(dir).map((migration) => migration.name)).toEqual(["0001_identity.sql"]);
	});

	it("makes the columns of the tables, of the same types and with the same NOT NULL", async () => {
		const inDatabase = await stand.raw<{ line: string }>(
			`SELECT c.relname || '.' || a.attname || ' ' || format_type(a.atttypid, a.atttypmod)
			   || CASE WHEN a.attnotnull THEN ' not null' ELSE '' END AS line
			 FROM pg_attribute a JOIN pg_class c ON c.oid = a.attrelid
			 WHERE c.relnamespace = current_schema()::regnamespace AND c.relkind = 'r' AND a.attnum > 0`,
		);
		const inCode = tables.flatMap(({ name, columns }) =>
			columns.map((column) => {
				// Drizzle writes the precision after the name of the type, and PostgreSQL inside it.
				const type = column
					.getSQLType()
					.replace(/^timestamp \((\d)\) with time zone$/, "timestamp($1) with time zone");
				return `${name}.${column.name} ${type}${column.notNull || column.primary ? " not null" : ""}`;
			}),
		);
		expect(tables).toHaveLength(3);
		expect(inDatabase.map((row) => row.line).sort()).toEqual(inCode.sort());
	});

	it("holds what the code relies on: what is unique, and what goes with a user", async () => {
		const inDatabase = await stand.raw<{ line: string }>(
			`SELECT c.relname || ' ' || pg_get_constraintdef(k.oid) AS line
			 FROM pg_constraint k JOIN pg_class c ON c.oid = k.conrelid
			 WHERE c.relnamespace = current_schema()::regnamespace AND k.contype IN ('u', 'f')`,
		);
		const inCode = tables.flatMap(({ name, columns, uniqueConstraints, foreignKeys }) => [
			...columns
				.filter((column) => column.isUnique)
				.map((column) => `${name} UNIQUE (${column.name})`),
			...uniqueConstraints.map(
				(unique) => `${name} UNIQUE (${unique.columns.map((column) => column.name).join(", ")})`,
			),
			...foreignKeys.map((key) => {
				const { columns: from, foreignTable, foreignColumns: to } = key.reference();
				const onDelete = key.onDelete === "cascade" ? " ON DELETE CASCADE" : "";
				return `${name} FOREIGN KEY (${from[0]?.name}) REFERENCES ${getTableName(foreignTable)}(${to[0]?.name})${onDelete}`;
			}),
		]);
		expect(inDatabase.map((row) => row.line).sort()).toEqual(inCode.sort());
	});
});
