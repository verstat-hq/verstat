import { ErrorCode } from "@verstat/contract";
import { catalogFixture, childFixture, contactFixture } from "@verstat/contract/testing";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { runAtomic } from "../db/atomic.js";
import type { ServerDb } from "../db/types.js";
import { AppError } from "../errors/app-error.js";
import {
	catalogItems,
	childItems,
	contactItems,
	createStand,
	ownedRows,
	type Stand,
} from "../test/stand.js";
import { BaseRepository } from "./base.repository.js";
import { BaseService } from "./base.service.js";

// The base classes on a real PostgreSQL: what comes of an operation is checked, and not what was
// declared. A policy of a foreign key, a soft deletion, a search and a filter are all decided by the
// SQL and by the server, so a stub in place of the database would only repeat the test's own idea.

type Row = { id: string; name: string };
type Entity = { id: string; name: string };

/** The least a service can be: only `toEntity` is required. */
class Service extends BaseService<Entity, Row, { name: string }, { name?: string }> {
	protected toEntity(row: Row): Entity {
		return { id: row.id, name: row.name };
	}
}

let stand: Stand;
let db: ServerDb;

/** Records deleted for good: only these can be the target of a policy of a foreign key. */
let catalog: Service;
/** Records deleted softly. */
let contact: Service;
/** Records nested under those of the catalog. */
let child: Service;
/**
 * The repository apart from its service: the `WHERE` of a statement can't be reached through the
 * service, whose `findById` turns the request away before that.
 */
let contactRepo: BaseRepository<typeof contactItems>;
/** The catalog with a search. */
let searchable: Service;
/** The catalog with an exact filter by the name, for one value and for a list. */
let exactByName: Service;

beforeAll(async () => {
	stand = await createStand();
	db = stand.db;

	catalog = new Service(
		new BaseRepository(db, catalogItems, ownedRows(catalogItems.ownerId), catalogItems.id),
		db,
		catalogFixture,
	);
	contactRepo = new BaseRepository(
		db,
		contactItems,
		ownedRows(contactItems.ownerId),
		contactItems.id,
		contactItems.deletedAt,
	);
	contact = new Service(contactRepo, db, contactFixture);
	child = new Service(
		new BaseRepository(
			db,
			childItems,
			ownedRows(childItems.ownerId),
			childItems.id,
			childItems.deletedAt,
			undefined,
			childItems.parentId,
		),
		db,
		childFixture,
	);
	searchable = new Service(
		new BaseRepository(
			db,
			catalogItems,
			ownedRows(catalogItems.ownerId),
			catalogItems.id,
			undefined,
			{
				search: [catalogItems.name],
			},
		),
		db,
		catalogFixture,
	);
	exactByName = new Service(
		new BaseRepository<typeof catalogItems, { name: string | string[] }>(
			db,
			catalogItems,
			ownedRows(catalogItems.ownerId),
			catalogItems.id,
			undefined,
			{ exact: { name: catalogItems.name } },
		),
		db,
		catalogFixture,
	);
});

afterAll(async () => {
	await stand?.dispose();
});

/** A row as it lies in the database, past Drizzle and past the filters of the repository. */
async function rawRow(table: string, id: string): Promise<Record<string, unknown> | null> {
	const rows = await stand.raw(`SELECT * FROM ${table} WHERE id = $1`, [id]);
	return rows[0] ?? null;
}

async function countIn(table: string): Promise<number> {
	const rows = await stand.raw<{ n: string }>(`SELECT COUNT(*) AS n FROM ${table}`);
	// `COUNT(*)` is an `int8`, and the driver gives it as a string so as not to lose precision.
	return Number(rows[0]?.n ?? 0);
}

/** The mark of a deletion as a number: two readings give two `Date` objects, never the same one. */
function deletedAtMs(row: Record<string, unknown> | null): number | undefined {
	const value = row?.deleted_at;
	return value instanceof Date ? value.getTime() : undefined;
}

async function newCatalogItem(owner: string, name = "Target"): Promise<string> {
	const { data } = await catalog.create(owner, { name });
	return data.id;
}

// The first statement succeeds, the second fails, and the first one has to be gone.
//
// The test goes through `runAtomic`, and not through a transaction of the driver, or it would vouch
// for the driver. It sees both ways of breaking the atomicity: a body of `runAtomic` that runs the
// statements without a transaction, and a first statement built from the outer `db` and not from
// `d`. The second is seen only because the pool of the stand has two connections.
describe("a unit of work", () => {
	it("takes back the first statement when the second one fails", async () => {
		const owner = await stand.seedOwner();
		const survivorId = crypto.randomUUID();

		const failure = await runAtomic(db, (d) => [
			d.insert(catalogItems).values({ id: survivorId, ownerId: owner, name: "Has to be gone" }),
			// The parent isn't there, so the foreign key refuses the child.
			d.insert(childItems).values({
				id: crypto.randomUUID(),
				ownerId: owner,
				parentId: "no-such-parent",
				name: "Refused by the foreign key",
			}),
		])
			.then(() => null)
			.catch((error: unknown) => error);

		// First, that the unit did fail: otherwise the check below would pass on an error swallowed.
		expect(failure).not.toBeNull();
		expect(await rawRow("catalog_items", survivorId)).toBeNull();
	});
});

// The two directions of a broken foreign key come with different codes of PostgreSQL, so each has a
// test: here a reference to nothing, and a deletion of what others refer to further below.
describe("a reference to nothing is a refusal, and not a failure", () => {
	it("answers 400 to a child of a parent that isn't there", async () => {
		const owner = await stand.seedOwner();

		const failure = await child
			.create(owner, { name: "Orphan", parentId: "no-such-parent" } as never)
			.catch((error: unknown) => error);

		expect(failure).toBeInstanceOf(AppError);
		expect((failure as AppError).code).toBe(ErrorCode.RelatedEntityNotFound);
		expect((failure as AppError).status).toBe(400);
	});
});

// `LIKE` in place of `ILIKE` breaks nothing: a person only stops finding what is there. The names
// are not all of ASCII, since the case of other letters is folded by a rule of its own.
describe("a search doesn't mind the case", () => {
	it("finds by small letters what is written with a capital", async () => {
		const owner = await stand.seedOwner();
		await searchable.create(owner, { name: "Éloïse Test" });

		const { data } = await searchable.list(owner, { search: "éloïse" } as never);

		expect(data.map((e) => e.name)).toEqual(["Éloïse Test"]);
	});

	it("finds the same by capital letters", async () => {
		const owner = await stand.seedOwner();
		await searchable.create(owner, { name: "Zoë" });

		const { data } = await searchable.list(owner, { search: "ZOË" } as never);

		expect(data.map((e) => e.name)).toEqual(["Zoë"]);
	});

	it("stays within the records of the owner", async () => {
		const mine = await stand.seedOwner();
		const foreign = await stand.seedOwner();
		await searchable.create(foreign, { name: "Somebody else's" });

		const { data } = await searchable.list(mine, { search: "somebody" } as never);

		expect(data).toEqual([]);
	});

	it("takes “%”, “_” and “\\” for characters, and not for a pattern", async () => {
		const owner = await stand.seedOwner();
		for (const name of ["Off by 50%", "Off by 500", "a_b", "axb", "c\\d"]) {
			await searchable.create(owner, { name });
		}

		const found = async (search: string): Promise<string[]> =>
			(await searchable.list(owner, { search } as never)).data.map((item) => item.name);
		expect(await found("50%")).toEqual(["Off by 50%"]);
		expect(await found("a_b")).toEqual(["a_b"]);
		expect(await found("\\")).toEqual(["c\\d"]);
	});
});

describe("an exact filter, by one value and by several", () => {
	async function seedNames(): Promise<string> {
		const owner = await stand.seedOwner();
		for (const name of ["Alpha", "Beta", "Gamma"]) await exactByName.create(owner, { name });
		return owner;
	}

	function names(data: Entity[]): string[] {
		return data.map((e) => e.name).sort();
	}

	it("narrows to the records with the value", async () => {
		const owner = await seedNames();

		const { data } = await exactByName.list(owner, { name: "Beta" } as never);

		expect(names(data)).toEqual(["Beta"]);
	});

	it("gives the records with any value of a list", async () => {
		const owner = await seedNames();

		const { data } = await exactByName.list(owner, { name: ["Alpha", "Gamma"] } as never);

		expect(names(data)).toEqual(["Alpha", "Gamma"]);
	});

	it("doesn't narrow by an empty list", async () => {
		const owner = await seedNames();

		const { data } = await exactByName.list(owner, { name: [] } as never);

		expect(names(data)).toEqual(["Alpha", "Beta", "Gamma"]);
	});
});

// What these tests hold is the refusal and its code, and not the word in the DDL: `RESTRICT`,
// `NO ACTION` and no policy at all refuse a deletion alike, with one SQLSTATE or another. `CASCADE`
// and `SET NULL` are held for real: with either taken out of the DDL a test fails.
describe("the policies of a foreign key, by what comes of a deletion", () => {
	it("RESTRICT: the refusal comes as ENTITY_IN_USE", async () => {
		const owner = await stand.seedOwner();
		const targetId = await newCatalogItem(owner);
		await stand.raw("INSERT INTO ref_restrict (id, target_id) VALUES ('r1', $1)", [targetId]);

		const failure = await catalog.delete(owner, targetId).catch((error: unknown) => error);

		expect(failure).toBeInstanceOf(AppError);
		expect((failure as AppError).code).toBe(ErrorCode.EntityInUse);
		expect((failure as AppError).status).toBe(409);
		// The record is still there: it was refused, and not deleted by half.
		expect(await rawRow("catalog_items", targetId)).not.toBeNull();
	});

	it("CASCADE: the rows that refer to the record go with it", async () => {
		const owner = await stand.seedOwner();
		const targetId = await newCatalogItem(owner);
		await stand.raw("INSERT INTO ref_cascade (id, target_id) VALUES ('c1', $1)", [targetId]);
		expect(await countIn("ref_cascade")).toBe(1);

		await catalog.delete(owner, targetId);

		expect(await countIn("ref_cascade")).toBe(0);
	});

	it("SET NULL: the reference is emptied, and its row lives on", async () => {
		const owner = await stand.seedOwner();
		const targetId = await newCatalogItem(owner);
		await stand.raw("INSERT INTO ref_set_null (id, target_id) VALUES ('n1', $1)", [targetId]);

		await catalog.delete(owner, targetId);

		const row = await rawRow("ref_set_null", "n1");
		expect(row).not.toBeNull();
		expect(row?.target_id).toBeNull();
	});
});

describe("a soft deletion", () => {
	it("sets deleted_at, and leaves the row where it is", async () => {
		const owner = await stand.seedOwner();
		const { data } = await contact.create(owner, { name: "Soft" });

		await contact.delete(owner, data.id);

		const row = await rawRow("contact_items", data.id);
		expect(row).not.toBeNull();
		expect(row?.deleted_at).not.toBeNull();
	});

	it("hides the record from list and from getById", async () => {
		const owner = await stand.seedOwner();
		const kept = await contact.create(owner, { name: "Kept" });
		const gone = await contact.create(owner, { name: "Gone" });

		await contact.delete(owner, gone.data.id);

		const { data: list } = await contact.list(owner);
		expect(list.map((it) => it.id)).toEqual([kept.data.id]);

		const failure = await contact.getById(owner, gone.data.id).catch((error: unknown) => error);
		expect((failure as AppError).code).toBe(ErrorCode.EntityNotFound);
	});

	it("answers 404 to a second deletion, and doesn't write again", async () => {
		const owner = await stand.seedOwner();
		const { data } = await contact.create(owner, { name: "Twice" });
		await contact.delete(owner, data.id);
		const firstStamp = deletedAtMs(await rawRow("contact_items", data.id));

		const failure = await contact.delete(owner, data.id).catch((error: unknown) => error);

		expect((failure as AppError).code).toBe(ErrorCode.EntityNotFound);
		expect(deletedAtMs(await rawRow("contact_items", data.id))).toBe(firstStamp);
	});

	it("lets the same record be made anew", async () => {
		const owner = await stand.seedOwner();
		const first = await contact.create(owner, { name: "Namesake" });
		await contact.delete(owner, first.data.id);

		const second = await contact.create(owner, { name: "Namesake" });

		const { data: list } = await contact.list(owner);
		expect(list.map((it) => it.id)).toEqual([second.data.id]);
	});
});

// The limits of a mutation are checked on the statement, and not on the service, whose `findById`
// would turn these requests away first. Through the service the protection would stand on the order
// of its calls, and a condition forgotten in the `WHERE` of a mutation would not be seen.
describe("mutations past the service: the WHERE holds the limits by itself", () => {
	it("doesn't change a record deleted softly, by its id", async () => {
		const owner = await stand.seedOwner();
		const { data } = await contact.create(owner, { name: "Original" });
		await contact.delete(owner, data.id);

		const [updated] = await runAtomic(db, (d) => [
			contactRepo.update(d, owner, data.id, { name: "Rewritten" }),
		]);

		expect(updated).toEqual([]); // no row was touched
		expect((await rawRow("contact_items", data.id))?.name).toBe("Original");
	});

	it("doesn't change a record of somebody else, by its id", async () => {
		const mine = await stand.seedOwner();
		const other = await stand.seedOwner();
		const { data } = await contact.create(other, { name: "Theirs" });

		const [updated] = await runAtomic(db, (d) => [
			contactRepo.update(d, mine, data.id, { name: "Mine" }),
		]);

		expect(updated).toEqual([]);
		expect((await rawRow("contact_items", data.id))?.name).toBe("Theirs");
	});

	it("doesn't move the mark by a second soft deletion", async () => {
		const owner = await stand.seedOwner();
		const { data } = await contact.create(owner, { name: "Twice past the service" });
		await contact.delete(owner, data.id);
		const firstStamp = deletedAtMs(await rawRow("contact_items", data.id));

		const [deleted] = await runAtomic(db, (d) => [contactRepo.delete(d, owner, data.id)]);

		expect(deleted).toEqual([]);
		expect(deletedAtMs(await rawRow("contact_items", data.id))).toBe(firstStamp);
	});
});

describe("records of somebody else", () => {
	it("aren't read by their id", async () => {
		const mine = await stand.seedOwner();
		const other = await stand.seedOwner();
		const { data } = await catalog.create(other, { name: "Theirs" });

		const failure = await catalog.getById(mine, data.id).catch((error: unknown) => error);

		expect((failure as AppError).code).toBe(ErrorCode.EntityNotFound);
	});

	it("aren't deleted by their id", async () => {
		const mine = await stand.seedOwner();
		const other = await stand.seedOwner();
		const { data } = await catalog.create(other, { name: "Theirs" });

		const failure = await catalog.delete(mine, data.id).catch((error: unknown) => error);

		expect((failure as AppError).code).toBe(ErrorCode.EntityNotFound);
		expect(await rawRow("catalog_items", data.id)).not.toBeNull();
	});
});
