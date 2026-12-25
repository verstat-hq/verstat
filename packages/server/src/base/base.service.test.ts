import { defineModel, ErrorCode, SyncKind } from "@verstat/contract";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { AppError } from "../errors/app-error.js";
import type { BaseRepository } from "./base.repository.js";
import { BaseService } from "./base.service.js";

type Row = { id: string; name: string; ownerId: string };
type Entity = { id: string; name: string };
type Create = { name: string };
type Patch = { name?: string };

/** A service that writes down when its hooks are called. */
class TestService extends BaseService<Entity, Row, Create, Patch> {
	calls: string[] = [];
	protected toEntity(row: Row): Entity {
		return { id: row.id, name: row.name };
	}
	protected override async beforeCreate(): Promise<void> {
		this.calls.push("beforeCreate");
	}
	protected override async afterCreate(): Promise<void> {
		this.calls.push("afterCreate");
	}
	protected override async beforePatch(): Promise<void> {
		this.calls.push("beforePatch");
	}
	protected override async afterPatch(): Promise<void> {
		this.calls.push("afterPatch");
	}
	protected override async beforeDelete(): Promise<void> {
		this.calls.push("beforeDelete");
	}
}

const newRow: Row = { id: "new", name: "X", ownerId: "owner" };

const model = defineModel({
	name: "catalogItems",
	fields: { name: z.string() },
	sync: { kind: SyncKind.Catalog },
});

/** A stub of a statement: it is known by its name, and writes down that it was executed. */
function statement(name: string, result: unknown, executed: string[]): PromiseLike<unknown> {
	return {
		// biome-ignore lint/suspicious/noThenProperty: being awaited is what is checked here
		then(resolve, reject) {
			executed.push(name);
			return Promise.resolve(result).then(resolve, reject);
		},
	};
}

function setup(opts?: { mutationRows?: unknown }) {
	const executed: string[] = [];
	const rows = opts?.mutationRows ?? [newRow];
	const repository = {
		create: vi.fn(() => statement("CREATE_STMT", rows, executed)),
		update: vi.fn(() => statement("UPDATE_STMT", rows, executed)),
		delete: vi.fn(() => statement("DELETE_STMT", rows, executed)),
		findAll: vi.fn(async () => [
			{ id: "1", name: "A", ownerId: "owner" },
			{ id: "2", name: "B", ownerId: "owner" },
		]),
		findById: vi.fn(async (): Promise<Row | undefined> => undefined),
	};
	const db = {};
	const service = new TestService(
		repository as unknown as BaseRepository<never>,
		db as never,
		model,
	);
	return { service, repository, db, executed };
}

describe("BaseService.create", () => {
	it("creates a record, and gives it in the form of an answer", async () => {
		const { service, repository, db, executed } = setup();
		const result = await service.create("owner", { name: "X" });

		expect(repository.create).toHaveBeenCalledWith(db, "owner", { name: "X" });
		expect(executed).toEqual(["CREATE_STMT"]);
		expect(result).toEqual({ data: { id: "new", name: "X" }, meta: {} });
	});

	it("calls beforeCreate before the writing, and afterCreate after it", async () => {
		const { service } = setup();
		await service.create("owner", { name: "X" });
		expect(service.calls).toEqual(["beforeCreate", "afterCreate"]);
	});
});

describe("BaseService.list", () => {
	it("gives the records as the API shows them, with an empty meta", async () => {
		const { service } = setup();
		expect(await service.list("owner")).toEqual({
			data: [
				{ id: "1", name: "A" },
				{ id: "2", name: "B" },
			],
			meta: {},
		});
	});
});

describe("BaseService.getById", () => {
	it("throws ENTITY_NOT_FOUND when there is no record", async () => {
		const { service } = setup();
		await expect(service.getById("owner", "missing")).rejects.toMatchObject({
			code: ErrorCode.EntityNotFound,
			status: 404,
		});
	});

	it("gives the record when there is one", async () => {
		const { service, repository } = setup();
		repository.findById.mockResolvedValueOnce({ id: "7", name: "Z", ownerId: "owner" });
		const result = await service.getById("owner", "7");
		expect(result).toEqual({ data: { id: "7", name: "Z" }, meta: {} });
	});
});

describe("BaseService.patch", () => {
	it("looks for the record first: 404 with no mutation when there is none", async () => {
		const { service, executed } = setup();
		await expect(service.patch("owner", "missing", { name: "Y" })).rejects.toMatchObject({
			code: ErrorCode.EntityNotFound,
			status: 404,
		});
		expect(executed).toEqual([]);
	});

	it("answers 404 when the record has gone between the check and the writing", async () => {
		const { service, repository } = setup({ mutationRows: [] });
		repository.findById.mockResolvedValueOnce({ id: "x", name: "X", ownerId: "owner" });
		await expect(service.patch("owner", "x", { name: "Y" })).rejects.toBeInstanceOf(AppError);
	});

	it("changes the record, and gives it", async () => {
		const { service, repository, executed } = setup();
		repository.findById.mockResolvedValueOnce({ id: "new", name: "X", ownerId: "owner" });
		const result = await service.patch("owner", "new", { name: "Y" });
		expect(executed).toEqual(["UPDATE_STMT"]);
		expect(result).toEqual({ data: { id: "new", name: "X" }, meta: {} });
		expect(service.calls).toEqual(["beforePatch", "afterPatch"]);
	});

	it("gives the record as it is for an empty change, with no mutation", async () => {
		const { service, repository } = setup();
		repository.findById.mockResolvedValueOnce({ id: "7", name: "Z", ownerId: "owner" });

		const result = await service.patch("owner", "7", {});

		expect(result).toEqual({ data: { id: "7", name: "Z" }, meta: {} });
		expect(repository.update).not.toHaveBeenCalled();
	});

	it("answers 404 to an empty change of a record that isn't there", async () => {
		const { service, executed } = setup();
		await expect(service.patch("owner", "missing", {})).rejects.toMatchObject({
			code: ErrorCode.EntityNotFound,
			status: 404,
		});
		expect(executed).toEqual([]);
	});
});

describe("BaseService.delete", () => {
	it("gives { success: true }", async () => {
		const { service, repository, executed } = setup();
		repository.findById.mockResolvedValueOnce({ id: "new", name: "X", ownerId: "owner" });
		const result = await service.delete("owner", "new");
		expect(executed).toEqual(["DELETE_STMT"]);
		expect(result).toEqual({ data: { success: true }, meta: {} });
		expect(service.calls).toEqual(["beforeDelete"]);
	});

	it("looks for the record first: 404 with no mutation when there is none", async () => {
		const { service, executed } = setup();
		await expect(service.delete("owner", "missing")).rejects.toMatchObject({
			code: ErrorCode.EntityNotFound,
			status: 404,
		});
		expect(executed).toEqual([]);
	});

	it("answers 404 when the record has gone between the check and the deletion", async () => {
		const { service, repository } = setup({ mutationRows: [] });
		repository.findById.mockResolvedValueOnce({ id: "x", name: "X", ownerId: "owner" });
		await expect(service.delete("owner", "x")).rejects.toBeInstanceOf(AppError);
	});
});

describe("BaseService.toInsert", () => {
	it("is applied to the data before they reach the repository", async () => {
		class ConvertingService extends BaseService<Entity, Row, Create, Patch> {
			protected toEntity(row: Row): Entity {
				return { id: row.id, name: row.name };
			}
			protected override toInsert(data: Create | Patch): Record<string, unknown> {
				return { ...data, converted: true };
			}
		}
		const executed: string[] = [];
		const repository = {
			create: vi.fn(() => statement("CREATE_STMT", [newRow], executed)),
		};
		const db = {};
		const service = new ConvertingService(
			repository as unknown as BaseRepository<never>,
			db as never,
			model,
		);
		await service.create("owner", { name: "X" });
		expect(repository.create).toHaveBeenCalledWith(db, "owner", { name: "X", converted: true });
	});
});

describe("a field under a permission", () => {
	const secretModel = defineModel({
		name: "secrets",
		fields: { name: z.string() },
		restricted: { name: "secrets.read" },
		sync: { kind: SyncKind.Catalog },
	});

	class SecretService extends BaseService<Entity, Row, Create, Patch> {
		seen: string[] = [];
		protected toEntity(row: Row): Entity {
			return { id: row.id, name: row.name };
		}
		protected override async afterCreate(_owner: string, entity: Entity): Promise<void> {
			this.seen.push(entity.name);
		}
		protected override async afterPatch(_owner: string, entity: Entity): Promise<void> {
			this.seen.push(entity.name);
		}
	}

	it("is masked in the answer, and comes true to the hooks after a writing", async () => {
		const row: Row = { id: "1", name: "+380671234567", ownerId: "owner" };
		const { repository } = setup({ mutationRows: [row] });
		repository.findById.mockResolvedValue(row);
		const service = new SecretService(
			repository as unknown as BaseRepository<never>,
			{} as never,
			secretModel,
		);

		const created = await service.create("owner", { name: row.name });
		const patched = await service.patch("owner", "1", { name: row.name });

		expect([created.data.name, patched.data.name]).toEqual(["+38•••••••567", "+38•••••••567"]);
		expect(service.seen).toEqual([row.name, row.name]);
	});
});
