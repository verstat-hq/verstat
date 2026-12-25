import { describe, expect, it } from "vitest";
import { z } from "zod";
import { catalogFixture, childFixture, contactFixture } from "../testing/model-fixtures.js";

/**
 * The guard of what a control is derived from: an interface doesn't declare the type of a field by
 * hand, it reads it from `z.toJSONSchema` of the model. So the signature is a contract between a
 * model and whoever draws a form by it, and it may change only on purpose: a `domain` or a `default`
 * that vanished would break no test of validation, and would turn a picker of durations into a field
 * of text, and a slider into a field of a number without bounds.
 *
 * It stands here because what it checks belongs to the framework: `defineModel`, and how `zPrice`,
 * `zIsoDuration`, `zPhoneNumber`, `zPlainDate`, `zHexColor` and `zWeightKg` of `@verstat/values` go
 * through it. The fixtures cover all that a control can be derived from by their design.
 *
 * The schema is taken from `createSchema` with `io: "input"`: a form needs what the schema
 * **accepts**, and `zPrice`, `zIsoDuration` and `zPlainDate` take a string and give a branded
 * canonical form.
 */

type JsonSchema = Record<string, unknown>;

function propertiesOf(schema: z.ZodObject<z.ZodRawShape>): Record<string, JsonSchema> {
	const json = z.toJSONSchema(schema, { io: "input" }) as {
		properties: Record<string, JsonSchema>;
	};
	return json.properties;
}

function requiredOf(schema: z.ZodObject<z.ZodRawShape>): string[] {
	const json = z.toJSONSchema(schema, { io: "input" }) as { required?: string[] };
	return json.required ?? [];
}

/**
 * The meaningful branch of a signature. The JSON Schema of a `.nullish()` field is
 * `anyOf: [<the type>, { type: "null" }]`, and everything of interest, `domain` included, is in the
 * first branch.
 */
function meaningful(signature: JsonSchema | undefined): JsonSchema {
	expect(signature).toBeDefined();
	const anyOf = signature?.anyOf as JsonSchema[] | undefined;
	if (!anyOf) return signature as JsonSchema;
	const branch = anyOf.find((it) => it.type !== "null");
	expect(branch).toBeDefined();
	return branch as JsonSchema;
}

const catalog = propertiesOf(catalogFixture.createSchema);
const contact = propertiesOf(contactFixture.createSchema);
const child = propertiesOf(childFixture.createSchema);

describe("the signatures of the JSON Schema of the models", () => {
	// A check of the check: if the introspection stopped giving the fields, every expectation below
	// would hold for nothing, so the test has to fail here.
	it.each([
		["catalog", catalogFixture, catalog],
		["contact", contactFixture, contact],
		["child", childFixture, child],
	] as const)("%s: every field of the model is in the JSON Schema", (_name, model, properties) => {
		expect(Object.keys(properties).sort()).toEqual(Object.keys(model.fields).sort());
	});

	describe("the domain tags are the only way to tell these fields apart", () => {
		// Most of them are on strings: without a tag, a JSON Schema tells a price, a duration and a
		// phone neither from one another nor from any text.
		it("money and duration, on required fields", () => {
			expect(catalog.price).toMatchObject({ type: "string", domain: "money" });
			expect(catalog.duration).toMatchObject({ type: "string", domain: "duration" });
		});

		// A tag has to outlive `.nullish()`: otherwise half of such fields would have no control only
		// because they are optional.
		it("phone, weightKg and color, on nullish fields: the tag stays on the meaningful branch", () => {
			expect(meaningful(contact.phone)).toMatchObject({ type: "string", domain: "phone" });
			expect(meaningful(child.weightKg)).toMatchObject({ type: "number", domain: "weightKg" });
			expect(meaningful(catalog.color)).toMatchObject({ type: "string", domain: "color" });
		});
	});

	describe("the signatures a control is derived from", () => {
		it("a boolean with a default: the default is seen, and isn't about a true value", () => {
			expect(catalog.isActive).toMatchObject({ type: "boolean", default: true });
			expect(child.isAggressive).toMatchObject({ type: "boolean", default: false });
		});

		it("a number with a range and a default: the bounds come from the schema, not from a form", () => {
			expect(child.priceCoefficient).toMatchObject({
				type: "number",
				minimum: 0.5,
				maximum: 1.5,
				default: 1,
			});
		});

		it("a date without a time is told from a string by its format", () => {
			expect(meaningful(contact.birthDate)).toMatchObject({ type: "string", format: "date" });
		});

		it("a string with a form of its own: the pattern comes from the schema", () => {
			expect(meaningful(catalog.color)).toMatchObject({
				type: "string",
				pattern: "^#[0-9a-f]{6}$",
			});
		});

		it("a choice and a link are told apart: a list of values, and the format uuid", () => {
			expect(child.kind).toMatchObject({ enum: ["alpha", "beta", "gamma"] });
			expect(child.parentId).toMatchObject({ type: "string", format: "uuid" });
		});
	});

	describe("whether a field is required is a fact of the schema too, not of a form", () => {
		it("required holds exactly the fields without nullish and without a default", () => {
			expect(requiredOf(catalogFixture.createSchema)).toEqual(["name", "price", "duration"]);
			expect(requiredOf(childFixture.createSchema)).toEqual(["parentId", "kind", "name"]);
		});

		// A PATCH, not a PUT: a form of editing has no required fields at all.
		it("patchSchema requires nothing", () => {
			expect(requiredOf(catalogFixture.patchSchema)).toEqual([]);
			expect(requiredOf(childFixture.patchSchema)).toEqual([]);
		});
	});
});
