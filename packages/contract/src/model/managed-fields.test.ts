import { describe, expect, expectTypeOf, it } from "vitest";
import { z } from "zod";
import { catalogFixture, contactFixture } from "../testing/model-fixtures.js";
import { defineModel } from "./define-model.js";
import { SyncKind } from "./sync-kind.js";

/**
 * A managed field is one that no form owns: its value is set by the server, or by an endpoint of
 * its own. It has to **come** in the entity, and must **not be taken** by a creation or a change.
 *
 * Both the run and the types are checked: if the field got into `createSchema`, the schema would
 * start taking it in silence. The build would say nothing, as zod just passes over an extra field in
 * the body of a request.
 */
describe("managed fields", () => {
	it("are in the whole schema of the entity", () => {
		const parsed = catalogFixture.schema.parse({
			id: "0198f0c2-0000-7000-8000-000000000001",
			name: "Delivery",
			price: "500.00",
			duration: "PT1H",
			createdBy: "0198f0c2-0000-7000-8000-000000000002",
			createdAt: "2026-08-11T10:00:00.000Z",
			updatedAt: "2026-08-11T10:00:00.000Z",
		});

		expect(parsed.createdBy).toBe("0198f0c2-0000-7000-8000-000000000002");
	});

	it("aren't taken by a creation: the value is cut off, not written", () => {
		const parsed = catalogFixture.createSchema.parse({
			name: "Delivery",
			price: "500.00",
			duration: "PT1H",
			createdBy: "0198f0c2-0000-7000-8000-000000000002",
		});

		expect("createdBy" in parsed).toBe(false);
	});

	it("aren't taken by a change, or an ordinary PATCH would set them", () => {
		const parsed = catalogFixture.patchSchema.parse({
			name: "Delivery",
			createdBy: "0198f0c2-0000-7000-8000-000000000002",
		});

		expect("createdBy" in parsed).toBe(false);
		expect(parsed).toEqual({ name: "Delivery" });
	});

	it("have types that match the run", () => {
		expectTypeOf<z.infer<typeof catalogFixture.schema>>().toHaveProperty("createdBy");
		expectTypeOf<z.input<typeof catalogFixture.createSchema>>().not.toHaveProperty("createdBy");
		expectTypeOf<z.input<typeof catalogFixture.patchSchema>>().not.toHaveProperty("createdBy");
	});

	it("have the key `managed` in any model, whether it declares them or not", () => {
		expect(Object.keys(catalogFixture.managed)).toEqual(["createdBy"]);
		expect(contactFixture.managed).toEqual({});
	});

	it("one name in fields and in managed is an error of the description, not a choice of the winner", () => {
		expect(() =>
			defineModel({
				name: "brokenItems",
				fields: { title: z.string() },
				managed: { title: z.uuid() },
				sync: { kind: SyncKind.Catalog },
			}),
		).toThrow(/brokenItems.*title/s);
	});
});
