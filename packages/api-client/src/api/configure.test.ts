import { catalogFixture } from "@verstat/contract/testing";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { companyPlace } from "../test/company-place.js";
import type { ApiClient } from "./transport/index.js";

/**
 * The client of the application is a state of a module, so the package is loaded anew before every
 * test: otherwise there would be no "before it is set up" to check.
 */
async function freshApi() {
	vi.resetModules();
	return import("./index.js");
}

function stubClient(name: string) {
	const get = vi.fn().mockResolvedValue({ data: [{ id: name }], meta: {} });
	return { get, client: { get } as unknown as ApiClient };
}

const owner = { companyId: "cmp_1" };

describe("configureApiClient", () => {
	beforeEach(() => vi.resetModules());

	it("a collection declared before the setup goes through the client that was set", async () => {
		const { ApiModule, configureApiClient } = await freshApi();
		// The modules of an application are loaded exactly so: declared when a file is imported.
		const items = new ApiModule(catalogFixture, companyPlace);
		const { client, get } = stubClient("app");

		configureApiClient({ client });
		await items.getAll(owner);

		expect(get.mock.calls[0]?.[0]).toBe("/api/companies/cmp_1/catalogItems");
	});

	it("a client of the module itself comes before the common one", async () => {
		const { ApiModule, configureApiClient } = await freshApi();
		const app = stubClient("app");
		const own = stubClient("own");
		configureApiClient({ client: app.client });

		await new ApiModule(catalogFixture, companyPlace, own.client).getAll(owner);

		expect(own.get).toHaveBeenCalledTimes(1);
		expect(app.get).not.toHaveBeenCalled();
	});

	it("a request without the setup says what to call", async () => {
		const { ApiModule, getApiClient } = await freshApi();

		expect(() => getApiClient()).toThrow(/configureApiClient/);
		expect(() => new ApiModule(catalogFixture, companyPlace).getAll(owner)).toThrow(
			/configureApiClient/,
		);
	});

	it("a second setup changes the client of the collections already declared", async () => {
		const { ApiModule, configureApiClient } = await freshApi();
		const items = new ApiModule(catalogFixture, companyPlace);
		const first = stubClient("first");
		const second = stubClient("second");

		configureApiClient({ client: first.client });
		configureApiClient({ client: second.client });
		await items.getAll(owner);

		expect(first.get).not.toHaveBeenCalled();
		expect(second.get).toHaveBeenCalledTimes(1);
	});

	it("the compiler doesn't take a collection without an owner of its data", async () => {
		const { ApiModule } = await freshApi();
		// @ts-expect-error — the module didn't say where its data are
		void (() => new ApiModule(catalogFixture));
	});
});
