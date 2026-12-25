import { defineModel, ErrorCode, SyncKind } from "@verstat/contract";
import { type Column, eq, inArray } from "drizzle-orm";
import { pgTable, text } from "drizzle-orm/pg-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";
import { createdAt, id, updatedAt } from "../db/columns.js";
import { TEST_DATABASE } from "../test/connection.js";
import { openSchemaStand, type SchemaStand } from "../testing/index.js";
import { BaseRepository } from "./base.repository.js";
import { BaseService } from "./base.service.js";
import type { RowsOf } from "./rows.js";

// The socket `RowsOf` on a real PostgreSQL: the base classes work with any owner of the records, and
// not only with one named by a single string, as on the stand beside this file.

interface PersonalOwner {
	userId: string;
}
const personalRows = (column: Column): RowsOf<PersonalOwner> => ({
	visible: ({ userId }) => eq(column, userId),
	stamp: ({ userId }) => ({ userId }),
});

const TIMESTAMPS = "created_at TIMESTAMPTZ(3) NOT NULL, updated_at TIMESTAMPTZ(3) NOT NULL";

const notes = pgTable("notes", {
	id: id(),
	userId: text("user_id").notNull(),
	name: text("name").notNull(),
	createdAt: createdAt(),
	updatedAt: updatedAt(),
});

const parcels = pgTable("parcels", {
	id: id(),
	warehouse: text("warehouse").notNull(),
	name: text("name").notNull(),
	createdAt: createdAt(),
	updatedAt: updatedAt(),
});

const noteModel = defineModel({
	name: "notes",
	fields: { name: z.string() },
	sync: { kind: SyncKind.Catalog },
});
const parcelModel = defineModel({
	name: "parcels",
	fields: { name: z.string() },
	sync: { kind: SyncKind.Catalog },
});

interface Item {
	id: string;
	name: string;
}

class ItemsService<TOwner> extends BaseService<
	Item,
	Item,
	{ name: string },
	{ name?: string },
	unknown,
	TOwner
> {
	protected toEntity(row: Item): Item {
		return { id: row.id, name: row.name };
	}
}

const names = (response: { data: Item[] }): string[] => response.data.map((item) => item.name);
const notFound = { status: 404, code: ErrorCode.EntityNotFound };

describe("the records of the person who signed in", () => {
	const olena: PersonalOwner = { userId: "olena" };
	const petro: PersonalOwner = { userId: "petro" };
	let stand: SchemaStand;
	let service: ItemsService<PersonalOwner>;

	beforeAll(async () => {
		stand = await openSchemaStand(TEST_DATABASE, [
			`CREATE TABLE notes (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, name TEXT NOT NULL, ${TIMESTAMPS})`,
		]);
		service = new ItemsService(
			new BaseRepository(stand.db, notes, personalRows(notes.userId), notes.id),
			stand.db,
			noteModel,
		);
	});
	afterAll(async () => {
		await stand?.dispose();
	});

	it("are seen by that person alone", async () => {
		await service.create(olena, { name: "milk" });
		await service.create(petro, { name: "petrol" });

		const list = await service.list(olena);
		expect(names(list)).toEqual(["milk"]);
	});

	it("can't be read, changed or deleted by another, who knows the id", async () => {
		const { data: note } = await service.create(olena, { name: "keys" });

		await expect(service.getById(petro, note.id)).rejects.toMatchObject(notFound);
		await expect(service.patch(petro, note.id, { name: "taken" })).rejects.toMatchObject(notFound);
		await expect(service.delete(petro, note.id)).rejects.toMatchObject(notFound);
		expect((await service.getById(olena, note.id)).data.name).toBe("keys");
	});

	it("don't change their owner by the data of a request", async () => {
		await service.create(olena, { name: "swapped", userId: "petro" } as { name: string });
		expect(names(await service.list(petro))).not.toContain("swapped");
		expect(names(await service.list(olena))).toContain("swapped");
	});
});

describe("an owner that the framework doesn't know", () => {
	/** A keeper sees several warehouses at once, and puts what is new into the first of them. */
	interface Keeper {
		warehouses: string[];
	}
	const keeperRows: RowsOf<Keeper> = {
		visible: ({ warehouses }) => inArray(parcels.warehouse, warehouses),
		stamp: ({ warehouses }) => ({ warehouse: warehouses[0] }),
	};
	let stand: SchemaStand;
	let service: ItemsService<Keeper>;

	beforeAll(async () => {
		stand = await openSchemaStand(TEST_DATABASE, [
			`CREATE TABLE parcels (id TEXT PRIMARY KEY, warehouse TEXT NOT NULL, name TEXT NOT NULL, ${TIMESTAMPS})`,
		]);
		service = new ItemsService(
			new BaseRepository(stand.db, parcels, keeperRows, parcels.id),
			stand.db,
			parcelModel,
		);
	});
	afterAll(async () => {
		await stand?.dispose();
	});

	it("sees exactly its own records, though the sets of two owners overlap", async () => {
		await service.create({ warehouses: ["A"] }, { name: "parcel A" });
		await service.create({ warehouses: ["B"] }, { name: "parcel B" });
		const { data: parcel } = await service.create({ warehouses: ["C"] }, { name: "parcel C" });

		expect(names(await service.list({ warehouses: ["A", "B"] })).sort()).toEqual([
			"parcel A",
			"parcel B",
		]);
		expect(names(await service.list({ warehouses: ["A", "C"] })).sort()).toEqual([
			"parcel A",
			"parcel C",
		]);
		await expect(
			service.patch({ warehouses: ["A", "B"] }, parcel.id, { name: "taken" }),
		).rejects.toMatchObject(notFound);
	});
});

describe("the compiler guards the owner", () => {
	it("doesn't let it be left out, or another be given in its place", () => {
		const db = undefined as never;
		const personal = (): BaseRepository<typeof notes, unknown, PersonalOwner> =>
			new BaseRepository(db, notes, personalRows(notes.userId), notes.id);

		// @ts-expect-error — the repository hasn't said whose the records are
		void (() => new BaseRepository(db, notes, undefined, notes.id));
		// @ts-expect-error — a string in place of the person who signed in
		void (() => personal().findAll("owner-1"));
		// @ts-expect-error — personal records where an owner named by a string was declared
		void ((): BaseRepository<typeof notes> => personal());
	});
});
