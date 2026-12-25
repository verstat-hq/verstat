import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import type { ServerDb } from "../db/types.js";

// A stand for tests on a real PostgreSQL: `@verstat/server/testing`. It has nothing to do in the
// code of an application, and it alone needs `pg`.

/** A schema of one run of tests: its pool, plain SQL and the cleaning up. */
export interface SchemaStand {
	db: ServerDb;
	/**
	 * Plain SQL past Drizzle, for a check such as "the row is there" or "it is gone for good", which
	 * must not depend on the layer that is being tested. The placeholders are those of PostgreSQL:
	 * `$1`, `$2`.
	 */
	raw<T extends Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
	/** Drops the schema, and closes the connections, even when the schema couldn't be dropped. */
	dispose(): Promise<void>;
}

/**
 * Makes a schema for the stand, and carries out the DDL in it, in order. When a statement fails, the
 * schema is dropped and the connections are closed before the error is thrown: there is no stand
 * then to call `dispose` of.
 *
 * The caller names the database: a connection string guessed would take the tests to a wrong one,
 * and say nothing.
 */
export async function openSchemaStand(
	connectionString: string,
	statements: readonly string[],
): Promise<SchemaStand> {
	// The process and a random suffix make the name, so that files of tests that run at once, and
	// several runs on one machine, don't take each other's tables away.
	const schema = `stand_${process.pid}_${Math.random().toString(36).slice(2, 8)}`;

	// `options` goes to the server with EVERY connection of the pool. A `SET search_path` would stay
	// on one of them, and be lost exactly when a transaction takes the second.
	//
	// Two connections, and not one: a statement built past a transaction then takes the other one, and
	// a test sees that. On a single connection it would look atomic.
	const pool = new Pool({
		connectionString,
		max: 2,
		options: `-c search_path=${schema}`,
	});

	async function raw<T extends Record<string, unknown>>(
		sql: string,
		params: unknown[] = [],
	): Promise<T[]> {
		const result = await pool.query(sql, params);
		return result.rows as T[];
	}

	async function dispose(): Promise<void> {
		try {
			await raw(`DROP SCHEMA ${schema} CASCADE`);
		} finally {
			// A pool left open keeps the process of the tests from ending.
			await pool.end();
		}
	}

	// `CREATE SCHEMA` doesn't depend on `search_path`, so the schema and then its tables are made on
	// the same pool.
	try {
		await raw(`CREATE SCHEMA ${schema}`);
	} catch (error) {
		await pool.end();
		throw error;
	}
	try {
		for (const statement of statements) await raw(statement);
	} catch (error) {
		// The statement is what has to be mended, so its error is the one to tell, whatever comes of
		// the cleaning up.
		await dispose().catch(() => undefined);
		throw error;
	}

	return { db: drizzle(pool), raw, dispose };
}
