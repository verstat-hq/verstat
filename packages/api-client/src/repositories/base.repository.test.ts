import { ErrorCode } from "@verstat/contract";
import { catalogFixture, childFixture } from "@verstat/contract/testing";
import { describe, expect, it, vi } from "vitest";
import { type ApiClient, ApiError, ApiModule } from "../api/index.js";
import { type CompanyOwner, companyPlace } from "../test/company-place.js";
import { BaseRepository } from "./base.repository.js";
import { COMPUTED_KEY } from "./types.js";

// BaseRepository is abstract, so the tests have the smallest subclasses of it: in a project these
// are OrdersRepository and the like.
class CatalogRepository extends BaseRepository<typeof catalogFixture, CompanyOwner> {}
class ChildRepository extends BaseRepository<typeof childFixture, CompanyOwner> {}

const noopClient = {} as ApiClient;

describe("BaseRepository: straight through to ApiModule", () => {
	it("hands every CRUD method to ApiModule with the same ids, data, query and signal", async () => {
		const apiModule = new ApiModule(catalogFixture, companyPlace, noopClient);
		const getAll = vi.spyOn(apiModule, "getAll").mockResolvedValue({ data: [] } as never);
		const getById = vi.spyOn(apiModule, "getById").mockResolvedValue({ data: {} } as never);
		const create = vi.spyOn(apiModule, "create").mockResolvedValue({ data: {} } as never);
		const update = vi.spyOn(apiModule, "update").mockResolvedValue({ data: {} } as never);
		const del = vi
			.spyOn(apiModule, "delete")
			.mockResolvedValue({ data: { success: true } } as never);

		const repo = new CatalogRepository(apiModule);
		const signal = new AbortController().signal;

		await repo.getAll({ companyId: "cmp_1" }, { search: "x" } as never, { signal });
		expect(getAll).toHaveBeenCalledWith({ companyId: "cmp_1" }, { search: "x" }, { signal });

		await repo.getById({ companyId: "cmp_1", entityId: "itm_1" }, { signal });
		expect(getById).toHaveBeenCalledWith({ companyId: "cmp_1", entityId: "itm_1" }, { signal });

		const data = { name: "Cleaning" } as never;
		await repo.create({ companyId: "cmp_1" }, data, { signal });
		expect(create).toHaveBeenCalledWith({ companyId: "cmp_1" }, data, { signal });

		const patch = { name: "Repair" } as never;
		await repo.update({ companyId: "cmp_1", entityId: "itm_1" }, patch, { signal });
		expect(update).toHaveBeenCalledWith({ companyId: "cmp_1", entityId: "itm_1" }, patch, {
			signal,
		});

		await repo.delete({ companyId: "cmp_1", entityId: "itm_1" }, { signal });
		expect(del).toHaveBeenCalledWith({ companyId: "cmp_1", entityId: "itm_1" }, { signal });
	});

	it("without options it gives ApiModule { signal: undefined }", async () => {
		const apiModule = new ApiModule(catalogFixture, companyPlace, noopClient);
		const getAll = vi.spyOn(apiModule, "getAll").mockResolvedValue({ data: [] } as never);

		await new CatalogRepository(apiModule).getAll({ companyId: "cmp_1" });

		expect(getAll).toHaveBeenCalledWith({ companyId: "cmp_1" }, undefined, { signal: undefined });
	});

	it("hands the ids of a nested collection (parentEntityId) over as they are", async () => {
		const apiModule = new ApiModule(childFixture, companyPlace, noopClient);
		const getAll = vi.spyOn(apiModule, "getAll").mockResolvedValue({ data: [] } as never);

		await new ChildRepository(apiModule).getAll({ companyId: "cmp_1", parentEntityId: "itm_1" });

		expect(getAll).toHaveBeenCalledWith(
			{ companyId: "cmp_1", parentEntityId: "itm_1" },
			undefined,
			{
				signal: undefined,
			},
		);
	});

	describe("mapEntity, the one place for what is counted from a record", () => {
		/** Adds a counted title under the key `__computed`. */
		const withTitle = (entity: { name?: string }) => ({
			...entity,
			[COMPUTED_KEY]: { title: `→ ${entity.name}` },
		});

		it("both a list and one record go through it", async () => {
			const apiModule = new ApiModule(catalogFixture, companyPlace, noopClient);
			vi.spyOn(apiModule, "getAll").mockResolvedValue({
				data: [{ name: "Cleaning" }, { name: "Washing" }],
			} as never);
			vi.spyOn(apiModule, "getById").mockResolvedValue({ data: { name: "Cleaning" } } as never);

			const repo = new CatalogRepository(apiModule, { mapEntity: withTitle as never });

			const list = await repo.getAll({ companyId: "cmp_1" });
			expect(list.data.map((s) => (s as never as ReturnType<typeof withTitle>).__computed)).toEqual(
				[{ title: "→ Cleaning" }, { title: "→ Washing" }],
			);

			const one = await repo.getById({ companyId: "cmp_1", entityId: "itm_1" });
			expect((one.data as never as ReturnType<typeof withTitle>).__computed).toEqual({
				title: "→ Cleaning",
			});
		});

		it("the answers of writings do too: a record just saved doesn't differ from itself read again", async () => {
			const apiModule = new ApiModule(catalogFixture, companyPlace, noopClient);
			vi.spyOn(apiModule, "create").mockResolvedValue({ data: { name: "Cleaning" } } as never);
			vi.spyOn(apiModule, "update").mockResolvedValue({ data: { name: "Repair" } } as never);

			const repo = new CatalogRepository(apiModule, { mapEntity: withTitle as never });

			const created = await repo.create({ companyId: "cmp_1" }, { name: "Cleaning" } as never);
			expect((created.data as never as ReturnType<typeof withTitle>).__computed).toEqual({
				title: "→ Cleaning",
			});

			const updated = await repo.update({ companyId: "cmp_1", entityId: "itm_1" }, {
				name: "Repair",
			} as never);
			expect((updated.data as never as ReturnType<typeof withTitle>).__computed).toEqual({
				title: "→ Repair",
			});
		});

		it("takes the counted fields out of the body of a create and an update: a spread record doesn't carry them to the server", async () => {
			const apiModule = new ApiModule(catalogFixture, companyPlace, noopClient);
			const create = vi.spyOn(apiModule, "create").mockResolvedValue({ data: {} } as never);
			const update = vi.spyOn(apiModule, "update").mockResolvedValue({ data: {} } as never);

			const repo = new CatalogRepository(apiModule);
			// A screen has spread the record it read, `__computed` included.
			const spread = { name: "Cleaning", [COMPUTED_KEY]: { title: "→ Cleaning" } } as never;

			await repo.create({ companyId: "cmp_1" }, spread);
			expect(create).toHaveBeenCalledWith(
				{ companyId: "cmp_1" },
				{ name: "Cleaning" },
				{
					signal: undefined,
				},
			);

			await repo.update({ companyId: "cmp_1", entityId: "itm_1" }, spread);
			expect(update).toHaveBeenCalledWith(
				{ companyId: "cmp_1", entityId: "itm_1" },
				{ name: "Cleaning" },
				{ signal: undefined },
			);
		});

		it("without it the object of an answer comes back by the same reference", async () => {
			const apiModule = new ApiModule(catalogFixture, companyPlace, noopClient);
			const response = { data: [{ name: "Cleaning" }], meta: {} } as never;
			vi.spyOn(apiModule, "getAll").mockResolvedValue(response);

			const result = await new CatalogRepository(apiModule).getAll({ companyId: "cmp_1" });

			expect(result).toBe(response);
		});
	});

	it("does NOT catch an ApiError: it goes up as it is", async () => {
		const apiModule = new ApiModule(catalogFixture, companyPlace, noopClient);
		const boom = new ApiError(ErrorCode.EntityNotFound, "not found", 404);
		vi.spyOn(apiModule, "getById").mockRejectedValue(boom);

		const repo = new CatalogRepository(apiModule);

		await expect(repo.getById({ companyId: "cmp_1", entityId: "nope" })).rejects.toBe(boom);
	});
});
