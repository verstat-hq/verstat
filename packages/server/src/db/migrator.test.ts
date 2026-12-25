import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { TEST_DATABASE } from "../test/connection.js";
import { applyMigrations, readMigrations, stripComments } from "./migrator.js";

// The guard of what is applied: a change of the comments doesn't stop a run, and a change of the SQL
// does. A file is read without a database; the ledger is kept in one, so its part runs on a real
// PostgreSQL.

describe("stripComments: what the fingerprint that guards is taken of", () => {
	it("drops the lines of comments and the empty ones", () => {
		const sql = [
			"-- what this table is for",
			"",
			"CREATE TABLE probe (",
			"  -- a word on the column",
			"  id TEXT PRIMARY KEY",
			");",
		].join("\n");

		expect(stripComments("probe.sql", sql)).toBe("CREATE TABLE probe (\n  id TEXT PRIMARY KEY\n);");
	});

	it("doesn't take `--` inside a literal for a comment", () => {
		const sql = "CREATE TABLE probe (kind TEXT NOT NULL DEFAULT 'a--b');";
		expect(stripComments("probe.sql", sql)).toBe(sql);
	});

	// This is why the text is read by characters: an apostrophe in a comment would open a literal for a
	// simpler reader, and take it to the end of the file.
	it("isn't misled by an apostrophe in a comment", () => {
		const sql = [
			"-- PostgreSQL's `real` has 4 bytes, and it isn't enough.",
			"CREATE TABLE probe (weight DOUBLE PRECISION);",
			"-- one more of PostgreSQL's notes",
			"CREATE INDEX idx_probe ON probe(weight);",
		].join("\n");

		expect(stripComments("probe.sql", sql)).toBe(
			"CREATE TABLE probe (weight DOUBLE PRECISION);\nCREATE INDEX idx_probe ON probe(weight);",
		);
	});

	it("refuses a comment after code on the same line, and names the file and the line", () => {
		const sql = ["CREATE TABLE probe (", "  status TEXT NOT NULL -- no default yet", ");"].join(
			"\n",
		);

		expect(() => stripComments("0006_probe.sql", sql)).toThrow(/0006_probe\.sql, line 2/);
	});
});

describe("readMigrations: two fingerprints of a file", () => {
	it("tells the file from its SQL, and the second doesn't depend on the words", () => {
		const dir = mkdtempSync(join(tmpdir(), "migrator-read-"));
		try {
			writeFileSync(join(dir, "0001_probe.sql"), "-- first words\nCREATE TABLE probe (id TEXT);");
			const first = readMigrations(dir)[0];

			writeFileSync(join(dir, "0001_probe.sql"), "-- OTHER words\nCREATE TABLE probe (id TEXT);");
			const second = readMigrations(dir)[0];

			expect(second?.checksum).not.toBe(first?.checksum);
			expect(second?.sqlChecksum).toBe(first?.sqlChecksum);
			expect(first?.sqlChecksum).toBeDefined();
		} finally {
			rmSync(dir, { recursive: true, force: true });
		}
	});
});

describe("applyMigrations: the ledger in a real PostgreSQL", () => {
	let client: Client;
	let schema: string;
	let dir: string;

	const query = (sql: string, params?: unknown[]) => client.query(sql, params);
	const ledgerRow = async (): Promise<{ checksum: string; sql_checksum: string }> => {
		const { rows } = await client.query("SELECT checksum, sql_checksum FROM schema_migrations");
		expect(rows).toHaveLength(1);
		return rows[0];
	};

	beforeAll(async () => {
		client = new Client({ connectionString: TEST_DATABASE });
		await client.connect();
		schema = `migrator_${process.pid}_${Math.random().toString(36).slice(2, 8)}`;
		await client.query(`CREATE SCHEMA ${schema}`);
		await client.query(`SET search_path TO ${schema}`);
		dir = mkdtempSync(join(tmpdir(), "migrator-apply-"));
	});

	afterAll(async () => {
		if (client) {
			await client.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
			await client.end();
		}
		if (dir) rmSync(dir, { recursive: true, force: true });
	});

	const write = (body: string): void => {
		writeFileSync(join(dir, "0001_probe.sql"), body);
	};

	it("applies a file, and writes both fingerprints down", async () => {
		write("-- the first words\nCREATE TABLE probe (id TEXT PRIMARY KEY);");

		const run = await applyMigrations(query, dir);

		expect(run.applied).toEqual(["0001_probe.sql"]);
		expect(run.refreshed).toEqual([]);
		const row = await ledgerRow();
		expect(row.sql_checksum).not.toBe(row.checksum);
	});

	it("does nothing the second time", async () => {
		const run = await applyMigrations(query, dir);
		expect(run).toEqual({ applied: [], refreshed: [] });
	});

	it("doesn't stop for a change of the comments, and brings the fingerprint up to date", async () => {
		const before = await ledgerRow();
		write("-- the SECOND words, the same table\nCREATE TABLE probe (id TEXT PRIMARY KEY);");

		const run = await applyMigrations(query, dir);

		expect(run.refreshed).toEqual(["0001_probe.sql"]);
		expect(run.applied).toEqual([]);
		const after = await ledgerRow();
		expect(after.checksum).not.toBe(before.checksum);
		expect(after.sql_checksum).toBe(before.sql_checksum);
	});

	it("stops for a change of the SQL, and names the file", async () => {
		write("-- the SECOND words, the same table\nCREATE TABLE probe (id TEXT PRIMARY KEY, x TEXT);");

		await expect(applyMigrations(query, dir)).rejects.toThrow(/0001_probe\.sql.*SQL has changed/s);

		// The ledger is as it was after the refusal, or the next run would pass in silence.
		write("-- the SECOND words, the same table\nCREATE TABLE probe (id TEXT PRIMARY KEY);");
		expect((await applyMigrations(query, dir)).applied).toEqual([]);
	});
});
