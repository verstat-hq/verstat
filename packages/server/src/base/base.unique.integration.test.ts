import { ErrorCode } from "@verstat/contract";
import { catalogFixture } from "@verstat/contract/testing";
import { pgTable, text } from "drizzle-orm/pg-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createdAt, id, updatedAt } from "../db/columns.js";
import { AppError } from "../errors/app-error.js";
import { TEST_DATABASE } from "../test/connection.js";
import { ownedRows, ownerId } from "../test/stand.js";
import { openSchemaStand, type SchemaStand } from "../testing/index.js";
import { BaseRepository } from "./base.repository.js";
import { BaseService } from "./base.service.js";

// A race for a unique value that was lost, on a real PostgreSQL. Two equal records in a row stand
// for it: the service here checks nothing beforehand, so the second one runs into the constraint,
// just as the second of two simultaneous requests does where there is a check.
const DDL = [
	`CREATE TABLE owners (
		id TEXT PRIMARY KEY,
		name TEXT NOT NULL,
		created_at TIMESTAMPTZ(3) NOT NULL,
		updated_at TIMESTAMPTZ(3) NOT NULL
	)`,
	`CREATE TABLE unique_items (
		id TEXT PRIMARY KEY,
		owner_id TEXT NOT NULL REFERENCES owners(id) ON DELETE CASCADE,
		name TEXT NOT NULL,
		created_at TIMESTAMPTZ(3) NOT NULL,
		updated_at TIMESTAMPTZ(3) NOT NULL,
		CONSTRAINT uq_unique_items_name UNIQUE (owner_id, name)
	)`,
];

const uniqueItems = pgTable("unique_items", {
	id: id(),
	ownerId: ownerId(),
	name: text("name").notNull(),
	createdAt: createdAt(),
	updatedAt: updatedAt(),
});

type Row = { id: string; name: string };
type Entity = { id: string; name: string };

/** A service that hasn't declared its constraints. */
class Undeclared extends BaseService<Entity, Row, { name: string }, { name?: string }> {
	protected toEntity(row: Row): Entity {
		return { id: row.id, name: row.name };
	}
}

/** The same one, which has declared that the constraint guards the field `name`. */
class Declared extends Undeclared {
	protected override readonly uniqueConstraintFields = { uq_unique_items_name: "name" };
}

let stand: SchemaStand;
let declared: Declared;
let undeclared: Undeclared;
let ownerCounter = 0;

async function seedOwner(): Promise<string> {
	ownerCounter += 1;
	const owner = `owner-${ownerCounter}`;
	const now = new Date();
	await stand.raw("INSERT INTO owners (id, name, created_at, updated_at) VALUES ($1, $2, $3, $4)", [
		owner,
		owner,
		now,
		now,
	]);
	return owner;
}

async function failureOf(operation: Promise<unknown>): Promise<AppError> {
	const failure = await operation.then(
		() => undefined,
		(error: unknown) => error,
	);
	expect(failure).toBeInstanceOf(AppError);
	return failure as AppError;
}

beforeAll(async () => {
	stand = await openSchemaStand(TEST_DATABASE, DDL);
	const repository = new BaseRepository(
		stand.db,
		uniqueItems,
		ownedRows(uniqueItems.ownerId),
		uniqueItems.id,
	);
	declared = new Declared(repository, stand.db, catalogFixture);
	undeclared = new Undeclared(repository, stand.db, catalogFixture);
});

afterAll(async () => {
	await stand?.dispose();
});

describe("a value that is taken is a 409, and not a 500", () => {
	it("gives IN_USE on the field of a constraint that is declared", async () => {
		const owner = await seedOwner();
		await declared.create(owner, { name: "Lamp" });

		const failure = await failureOf(declared.create(owner, { name: "Lamp" }));

		expect(failure.code).toBe(ErrorCode.ValidationError);
		expect(failure.status).toBe(409);
		expect(failure.details).toEqual([
			{ field: "name", code: "IN_USE", params: { entity: "catalogItems" } },
		]);
	});

	it("gives no details for one that isn't: a field isn't guessed by the name of a constraint", async () => {
		const owner = await seedOwner();
		await undeclared.create(owner, { name: "Chair" });

		const failure = await failureOf(undeclared.create(owner, { name: "Chair" }));

		expect(failure.code).toBe(ErrorCode.ValidationError);
		expect(failure.status).toBe(409);
		expect(failure.details).toBeUndefined();
	});

	it("refuses a change to a value that is taken in the same way", async () => {
		const owner = await seedOwner();
		await declared.create(owner, { name: "Table" });
		const other = await declared.create(owner, { name: "Shelf" });

		const failure = await failureOf(declared.patch(owner, other.data.id, { name: "Table" }));

		expect(failure.status).toBe(409);
		expect(failure.details?.[0]?.field).toBe("name");
	});

	it("doesn't count a value of another owner as taken", async () => {
		const first = await seedOwner();
		const second = await seedOwner();
		await declared.create(first, { name: "Lamp" });

		await expect(declared.create(second, { name: "Lamp" })).resolves.toBeDefined();
	});
});
