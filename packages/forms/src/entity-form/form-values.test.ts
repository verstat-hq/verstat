import { catalogFixture, childFixture } from "@verstat/contract/testing";
import { describe, expect, it } from "vitest";
import { ControlKind } from "./control-kind.js";
import { buildCreateBody, buildPatchBody, seedForCreate, seedFromEntity } from "./form-values.js";
import { resolveFields } from "./resolve-fields.js";
import type { EntityAttributes, FieldAttribute } from "./types.js";

// The rules by which the body of a request is put together: what goes to the server. A mistake here
// is a quiet one. The form looks right, and a change goes over somebody else's, or a creation leaves
// without a required field.

const label = (text: string): FieldAttribute => ({ label: text });

const catalogAttributes: EntityAttributes<typeof catalogFixture> = {
	name: label("Name"),
	price: label("Price"),
	duration: label("Duration"),
	color: label("Color"),
	comment: { label: "Comment", control: ControlKind.Textarea, inCreate: false },
	isActive: label("Available"),
};

const childAttributes: EntityAttributes<typeof childFixture> = {
	parentId: { label: "Parent", source: { kind: "entity", collection: "catalogItems" } },
	kind: { label: "Kind", source: { kind: "enum", options: [] } },
	name: label("Name"),
	brand: label("Brand"),
	weightKg: label("Weight"),
	priceCoefficient: { label: "Ratio", control: ControlKind.Slider },
	isFragile: label("Fragile"),
};

const catalogFields = resolveFields(catalogFixture, catalogAttributes);
const childFields = resolveFields(childFixture, childAttributes);

describe("the first values", () => {
	it("of a creation are the defaults of the schema, `false` among them", () => {
		const values = seedForCreate(childFields);

		// A check by whether a default is true, and not by `undefined`, would make them empty fields.
		expect(values.isFragile).toBe(false);
		expect(values.priceCoefficient).toBe(1);
		// A field without a default isn't filled in, and doesn't get a `null`.
		expect("name" in values).toBe(false);
	});

	it("of a creation take what the place that opens the form knows over the defaults", () => {
		const values = seedForCreate(childFields, { parentId: "parent-1", priceCoefficient: 1.2 });

		expect(values.parentId).toBe("parent-1");
		expect(values.priceCoefficient).toBe(1.2);
	});

	it("of a change are the fields of the model, and not all that the server has sent", () => {
		const values = seedFromEntity(catalogFields, {
			name: "Repair",
			price: "500.00",
			duration: "PT1H",
			createdAt: "2026-08-03T10:00:00Z",
			someAggregate: 42,
		});

		expect(values.name).toBe("Repair");
		// A field of the server has no way into the form, and so none into a body either.
		expect("createdAt" in values).toBe(false);
		expect("someAggregate" in values).toBe(false);
	});
});

describe("the body of a creation", () => {
	it("has the registered fields alone", () => {
		const values = { name: "Repair", price: "500.00", duration: "PT1H", comment: "a note" };
		const body = buildCreateBody(values, catalogFields, ["name", "price", "duration"]);

		// The comment isn't asked for at a creation: it isn't in the form, and so isn't in the body.
		expect(body).toEqual({ name: "Repair", price: "500.00", duration: "PT1H" });
	});

	it("has an optional field that isn't filled in as `null`, and not as an empty string", () => {
		const body = buildCreateBody({ name: "Repair", color: "   " }, catalogFields, [
			"name",
			"color",
		]);

		expect(body.color).toBeNull();
	});

	it("doesn't put an empty string for a required field that isn't filled in", () => {
		const body = buildCreateBody({ name: "" }, catalogFields, ["name"]);

		// Let the check fail with "fill in this field", and not the server on an empty string.
		expect("name" in body).toBe(false);
	});
});

describe("the body of a change", () => {
	const snapshot = {
		name: "Repair",
		price: "500.00",
		duration: "PT1H",
		color: null,
		isActive: true,
	};

	it("has only what was changed", () => {
		const values = { ...snapshot, price: "650.00" };
		const body = buildPatchBody(values, snapshot, catalogFields, Object.keys(snapshot));

		expect(body).toEqual({ price: "650.00" });
	});

	it("is empty when nothing was changed, and so there is no request", () => {
		const body = buildPatchBody({ ...snapshot }, snapshot, catalogFields, Object.keys(snapshot));

		expect(body).toEqual({});
	});

	it("has `null` for an optional field that was cleared", () => {
		const values = { ...snapshot, duration: "PT1H", color: "#E53935" };
		const body = buildPatchBody(values, snapshot, catalogFields, Object.keys(snapshot));

		expect(body).toEqual({ color: "#E53935" });

		const cleared = buildPatchBody(
			{ ...snapshot, color: "" },
			{ ...snapshot, color: "#E53935" },
			catalogFields,
			Object.keys(snapshot),
		);
		expect(cleared).toEqual({ color: null });
	});

	it("takes an empty value and none at all for the same", () => {
		const body = buildPatchBody(
			{ ...snapshot, color: "" },
			{ ...snapshot, color: null },
			catalogFields,
			Object.keys(snapshot),
		);

		expect(body).toEqual({});
	});

	it("leaves out a field that isn't registered, even if it differs", () => {
		const values = { ...snapshot, price: "650.00", name: "Another name" };
		// A small form of one section has the price alone, and sends it alone.
		const body = buildPatchBody(values, snapshot, catalogFields, ["price"]);

		expect(body).toEqual({ price: "650.00" });
	});

	it("takes `false` for a whole change", () => {
		const body = buildPatchBody(
			{ ...snapshot, isActive: false },
			snapshot,
			catalogFields,
			Object.keys(snapshot),
		);

		expect(body).toEqual({ isActive: false });
	});
});
