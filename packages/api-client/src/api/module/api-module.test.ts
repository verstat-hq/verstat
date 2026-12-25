import {
	catalogFixture,
	childFixture,
	mutableFixture,
	noneFixture,
} from "@verstat/contract/testing";
import { describe, expect, expectTypeOf, it, vi } from "vitest";
import { type CompanyOwner, companyPlace } from "../../test/company-place.js";
import type { ApiClient } from "../transport/index.js";
import { ApiModule } from "./api-module.js";
import { fromModel } from "./from-model.js";
import type { InferCreate, InferEntity, ItemIds, ListIds } from "./ids.js";

describe("fromModel", () => {
	it("extracts path config from flat and nested models (by parent, not sync.kind)", () => {
		expect(fromModel(catalogFixture)).toEqual({ name: "catalogItems" });
		expect(fromModel(childFixture)).toEqual({ name: "childItems", parent: "catalogItems" });
		expect(fromModel(noneFixture)).toEqual({ name: "noneItems", parent: "mutableItems" });
	});
});

describe("ApiModule.buildUrl", () => {
	const client = {} as ApiClient;

	it("builds flat entity URLs", () => {
		const api = new ApiModule(catalogFixture, companyPlace, client);
		expect(api.buildUrl({ companyId: "cmp_1" })).toBe("/api/companies/cmp_1/catalogItems");
		expect(api.buildUrl({ companyId: "cmp_1", entityId: "itm_99" })).toBe(
			"/api/companies/cmp_1/catalogItems/itm_99",
		);
	});

	it("builds nested entity URLs and enforces parentEntityId", () => {
		const api = new ApiModule(childFixture, companyPlace, client);
		expect(api.buildUrl({ companyId: "cmp_1", parentEntityId: "itm_10" })).toBe(
			"/api/companies/cmp_1/catalogItems/itm_10/childItems",
		);
		expect(api.buildUrl({ companyId: "cmp_1", parentEntityId: "itm_10", entityId: "chd_55" })).toBe(
			"/api/companies/cmp_1/catalogItems/itm_10/childItems/chd_55",
		);
		expect(() => api.buildUrl({ companyId: "cmp_1" })).toThrow("parentEntityId");
	});
});

describe("ApiModule CRUD delegation", () => {
	const mockClient = {
		get: vi.fn(),
		query: vi.fn(),
		post: vi.fn(),
		patch: vi.fn(),
		del: vi.fn(),
	} satisfies ApiClient;

	it("delegates each CRUD method to ApiClient with the correct URL", async () => {
		const api = new ApiModule(catalogFixture, companyPlace, mockClient);

		await api.getAll({ companyId: "cmp_1" });
		expect(mockClient.get).toHaveBeenLastCalledWith(
			"/api/companies/cmp_1/catalogItems",
			undefined,
			undefined,
		);

		await api.getById({ companyId: "cmp_1", entityId: "itm_1" });
		expect(mockClient.get).toHaveBeenLastCalledWith(
			"/api/companies/cmp_1/catalogItems/itm_1",
			undefined,
			undefined,
		);

		const createData = { name: "Cleaning", price: "500.00", duration: "PT1H" };
		await api.create({ companyId: "cmp_1" }, createData);
		expect(mockClient.post).toHaveBeenLastCalledWith(
			"/api/companies/cmp_1/catalogItems",
			createData,
			undefined,
		);

		await api.update({ companyId: "cmp_1", entityId: "itm_1" }, { name: "Repair" });
		expect(mockClient.patch).toHaveBeenLastCalledWith(
			"/api/companies/cmp_1/catalogItems/itm_1",
			{ name: "Repair" },
			undefined,
		);

		await api.delete({ companyId: "cmp_1", entityId: "itm_1" });
		expect(mockClient.del).toHaveBeenLastCalledWith(
			"/api/companies/cmp_1/catalogItems/itm_1",
			undefined,
		);
	});
});

describe("ApiModule: the method a list is read by", () => {
	function client() {
		return {
			get: vi.fn(),
			query: vi.fn(),
			post: vi.fn(),
			patch: vi.fn(),
			del: vi.fn(),
		} satisfies ApiClient;
	}

	it("a Mutable list goes by QUERY, its parameters as a body", async () => {
		const mock = client();
		const api = new ApiModule(mutableFixture, companyPlace, mock);
		const query = { dateFrom: "2026-10-01T00:00:00.000Z", dateTo: "2026-10-31T23:59:59.999Z" };

		await api.getAll({ companyId: "cmp_1" }, query as never);

		expect(api.listMethod).toBe("QUERY");
		expect(mock.query).toHaveBeenCalledWith("/api/companies/cmp_1/mutableItems", query, undefined);
		expect(mock.get).not.toHaveBeenCalled();
	});

	it("a None list without parameters goes by QUERY with an empty body", async () => {
		const mock = client();
		const api = new ApiModule(noneFixture, companyPlace, mock);

		await api.getAll({ companyId: "cmp_1", parentEntityId: "mut_1" });

		expect(api.listMethod).toBe("QUERY");
		expect(mock.query).toHaveBeenCalledWith(
			"/api/companies/cmp_1/mutableItems/mut_1/noneItems",
			{},
			undefined,
		);
	});

	it("a Child list is read by GET", async () => {
		const mock = client();
		const api = new ApiModule(childFixture, companyPlace, mock);

		await api.getAll({ companyId: "cmp_1", parentEntityId: "cat_1" });

		expect(api.listMethod).toBe("GET");
		expect(mock.get).toHaveBeenCalledWith(
			"/api/companies/cmp_1/catalogItems/cat_1/childItems",
			undefined,
			undefined,
		);
		expect(mock.query).not.toHaveBeenCalled();
	});

	it("a record is read by its id with GET, whatever the model", async () => {
		const mock = client();
		const api = new ApiModule(mutableFixture, companyPlace, mock);

		await api.getById({ companyId: "cmp_1", entityId: "mut_1" });

		expect(mock.get).toHaveBeenCalledWith(
			"/api/companies/cmp_1/mutableItems/mut_1",
			undefined,
			undefined,
		);
		expect(mock.query).not.toHaveBeenCalled();
	});
});

describe("type-level inference", () => {
	it("derives DTO types and discriminates ids by parent", () => {
		// A flat collection: the company alone.
		expectTypeOf({} as ListIds<typeof catalogFixture, CompanyOwner>).toEqualTypeOf<{
			companyId: string;
		}>();
		// A nested one: parentEntityId is required.
		expectTypeOf({} as ListIds<typeof childFixture, CompanyOwner>).toEqualTypeOf<
			CompanyOwner & { parentEntityId: string }
		>();
		// ItemIds = ListIds<M> & { entityId }: it is compared as an intersection.
		expectTypeOf({} as ItemIds<typeof childFixture, CompanyOwner>).toEqualTypeOf<
			CompanyOwner & { parentEntityId: string } & { entityId: string }
		>();

		// The types of the records and of the bodies come from the schemas of the model.
		expectTypeOf({} as InferEntity<typeof mutableFixture>).toHaveProperty("id");
		expectTypeOf({} as InferCreate<typeof catalogFixture>).toHaveProperty("name");
	});

	/**
	 * The border between what is sent and what is received. A change of it is silent: put `z.infer` in
	 * the place of `z.input`, and no test of requests and errors fails, but a form has to send fields
	 * it doesn't show, and to brand values that a control gave as a string.
	 */
	it("a body is the input of the schema, and a record is its output", () => {
		type Create = InferCreate<typeof catalogFixture>;
		type Entity = InferEntity<typeof catalogFixture>;

		// `.default(true)`: the INPUT doesn't require the field, since a form may not show it.
		expectTypeOf<Create["isActive"]>().toEqualTypeOf<boolean | undefined>();
		// `.transform()`: the INPUT has the raw type, since a control gives a string.
		expectTypeOf<Create["price"]>().toEqualTypeOf<string>();

		// With a record it is the other way round: the default is filled in, and the brand is there.
		expectTypeOf<Entity["isActive"]>().toEqualTypeOf<boolean>();
		expectTypeOf<Entity["price"]>().not.toEqualTypeOf<string>();
	});
});
