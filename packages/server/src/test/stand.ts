import { type Column, eq } from "drizzle-orm";
import { pgTable, text } from "drizzle-orm/pg-core";
import type { RowsOf } from "../base/rows.js";
import { createdAt, deletedAt, id, updatedAt } from "../db/columns.js";
import { openSchemaStand, type SchemaStand } from "../testing/index.js";
import { TEST_DATABASE } from "./connection.js";

// The stand of the base classes: made-up tables on a real PostgreSQL.
//
// The tables describe no domain, but the combinations that the base classes have to manage: a
// record deleted for good and one deleted softly, a nested one, and references with every policy.
// The models are the fixtures of the contract, `@verstat/contract/testing`; a table has only the
// columns that a test needs.
//
// The server is a real one because a unit of work stands on a transaction, and a transaction lives
// on one connection of a pool. A stand with a single connection is blind to the very mistake it is
// here for: a statement built past the transaction would take the same connection, and look atomic.

/**
 * Three references to one table, with three policies: the only way to check them is by what comes of
 * a deletion. They refer to records that are deleted for good. A record deleted softly is never
 * deleted for the database, so no policy is ever reached.
 */
const DDL = [
	`CREATE TABLE owners (
		id TEXT PRIMARY KEY,
		name TEXT NOT NULL,
		created_at TIMESTAMPTZ(3) NOT NULL,
		updated_at TIMESTAMPTZ(3) NOT NULL
	)`,
	`CREATE TABLE catalog_items (
		id TEXT PRIMARY KEY,
		owner_id TEXT NOT NULL REFERENCES owners(id) ON DELETE CASCADE,
		name TEXT NOT NULL,
		created_at TIMESTAMPTZ(3) NOT NULL,
		updated_at TIMESTAMPTZ(3) NOT NULL
	)`,
	`CREATE TABLE contact_items (
		id TEXT PRIMARY KEY,
		owner_id TEXT NOT NULL REFERENCES owners(id) ON DELETE CASCADE,
		name TEXT NOT NULL,
		deleted_at TIMESTAMPTZ(3),
		created_at TIMESTAMPTZ(3) NOT NULL,
		updated_at TIMESTAMPTZ(3) NOT NULL
	)`,
	`CREATE TABLE child_items (
		id TEXT PRIMARY KEY,
		owner_id TEXT NOT NULL REFERENCES owners(id) ON DELETE CASCADE,
		parent_id TEXT NOT NULL REFERENCES catalog_items(id) ON DELETE CASCADE,
		name TEXT NOT NULL,
		deleted_at TIMESTAMPTZ(3),
		created_at TIMESTAMPTZ(3) NOT NULL,
		updated_at TIMESTAMPTZ(3) NOT NULL
	)`,
	`CREATE TABLE ref_restrict (
		id TEXT PRIMARY KEY,
		target_id TEXT NOT NULL REFERENCES catalog_items(id) ON DELETE RESTRICT
	)`,
	`CREATE TABLE ref_cascade (
		id TEXT PRIMARY KEY,
		target_id TEXT NOT NULL REFERENCES catalog_items(id) ON DELETE CASCADE
	)`,
	`CREATE TABLE ref_set_null (
		id TEXT PRIMARY KEY,
		target_id TEXT REFERENCES catalog_items(id) ON DELETE SET NULL
	)`,
];

/** The owner of a record on the stand: a string in the column `owner_id`. */
export const ownerId = () => text("owner_id").notNull();
export const ownedRows = (column: Column): RowsOf<string> => ({
	visible: (owner) => eq(column, owner),
	stamp: (owner) => ({ ownerId: owner }),
});

// The columns are those of a real table: an identifier, the moments and the mark of a deletion are
// made by the application, and the stand has to go the same way.

export const catalogItems = pgTable("catalog_items", {
	id: id(),
	ownerId: ownerId(),
	name: text("name").notNull(),
	createdAt: createdAt(),
	updatedAt: updatedAt(),
});

export const contactItems = pgTable("contact_items", {
	id: id(),
	ownerId: ownerId(),
	name: text("name").notNull(),
	deletedAt: deletedAt(),
	createdAt: createdAt(),
	updatedAt: updatedAt(),
});

export const childItems = pgTable("child_items", {
	id: id(),
	ownerId: ownerId(),
	parentId: text("parent_id").notNull(),
	name: text("name").notNull(),
	deletedAt: deletedAt(),
	createdAt: createdAt(),
	updatedAt: updatedAt(),
});

export interface Stand extends SchemaStand {
	/** A new owner: each test has its own, so that they don't see each other's records. */
	seedOwner(): Promise<string>;
}

export async function createStand(): Promise<Stand> {
	const stand = await openSchemaStand(TEST_DATABASE, DDL);

	let counter = 0;
	async function seedOwner(): Promise<string> {
		counter += 1;
		const id = `owner-${counter}`;
		const now = new Date();
		await stand.raw(
			"INSERT INTO owners (id, name, created_at, updated_at) VALUES ($1, $2, $3, $4)",
			[id, `Owner ${counter}`, now, now],
		);
		return id;
	}

	return { ...stand, seedOwner };
}
