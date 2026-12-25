import { defineModel, SyncKind } from "@verstat/contract";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { applyFieldMask, maskValue } from "./mask.js";

// The mask is the only protection of a value once it has left the database, so it is checked apart
// from the entities it is put on.

const secretModel = defineModel({
	name: "secrets",
	fields: {
		value: z.string(),
		label: z.string().nullish(),
	},
	restricted: { value: "secrets.read" },
	sync: { kind: SyncKind.Catalog },
});

const openModel = defineModel({
	name: "open",
	fields: { value: z.string() },
	sync: { kind: SyncKind.Catalog },
});

describe("maskValue", () => {
	it("leaves three characters on each side", () => {
		expect(maskValue("+380671234567")).toBe("+38•••••••567");
	});

	it("hides a short value whole, and doesn't tell its length", () => {
		expect(maskValue("abc")).toBe("••••••");
		expect(maskValue("abcdef")).toBe("••••••");
	});
});

describe("applyFieldMask", () => {
	const entity = { id: "1", value: "+380671234567", label: "at work" };

	it("masks a declared field without the permission", () => {
		expect(applyFieldMask(secretModel, entity, [])).toMatchObject({ value: "+38•••••••567" });
	});

	it("gives the value as it is with the permission", () => {
		expect(applyFieldMask(secretModel, entity, ["secrets.read"])).toBe(entity);
	});

	it("doesn't touch the fields that aren't declared", () => {
		const masked = applyFieldMask(secretModel, entity, []);
		expect(masked.label).toBe("at work");
	});

	it("gives the same object back for a model without restricted fields", () => {
		expect(applyFieldMask(openModel, entity, [])).toBe(entity);
	});

	it("gives the same for a value masked already, which isn't a promise of the layer", () => {
		// It follows from the look of this mask, and another look would not have it. So a mask is put on
		// exactly once, and this test tells when a second time has crept in.
		const once = applyFieldMask(secretModel, entity, []);
		expect(applyFieldMask(secretModel, once, [])).toEqual(once);
	});

	it("leaves `null` as `null`", () => {
		const empty = { id: "1", value: null };
		expect(applyFieldMask(secretModel, empty, []).value).toBeNull();
	});
});

describe("a restricted field that isn't a string", () => {
	const weightModel = defineModel({
		name: "parcels",
		fields: { weight: z.number(), tags: z.array(z.string()).nullish() },
		restricted: { weight: "weights.read", tags: "tags.read" },
		sync: { kind: SyncKind.Catalog },
	});

	it.each([
		["a number", "weight", { weight: 82 }],
		["a zero", "weight", { weight: 0 }],
		["a list", "tags", { tags: ["vip"] }],
	])("throws without the permission, and doesn't let the value out: %s", (_what, field, entity) => {
		const masking = () => applyFieldMask(weightModel, entity, []);
		// The error names the field and the model, and holds nothing of the value.
		expect(masking).toThrow(new RegExp(`"${field}" of "parcels" is restricted`));
		expect(masking).not.toThrow(/82|vip/);
	});

	it("comes as it is with the permission", () => {
		const entity = { weight: 82, tags: ["vip"] };
		expect(applyFieldMask(weightModel, entity, ["weights.read", "tags.read"])).toBe(entity);
	});

	it("may be empty, or left out: a service closes it so", () => {
		expect(applyFieldMask(weightModel, { id: "1", tags: null }, [])).toEqual({
			id: "1",
			tags: null,
		});
		expect(applyFieldMask(weightModel, { id: "1", weight: undefined }, [])).toEqual({ id: "1" });
	});
});
