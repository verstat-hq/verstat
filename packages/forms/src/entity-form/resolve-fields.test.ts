import { catalogFixture, childFixture, contactFixture } from "@verstat/contract/testing";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { ControlKind } from "./control-kind.js";
import {
	isAskedAtCreate,
	resolveFields,
	unknownFieldMessage,
	unwrapNullable,
} from "./resolve-fields.js";
import type { EntityAttributes, FieldAttribute, ResolvedField } from "./types.js";

// Deriving a control is the one place where the interface learns the type of a field. A mistake here
// breaks neither a check nor a request: it draws a duration as a field of text, in silence, and a
// slider as a number without bounds.

/* ================================
 * The attributes: the labels don't matter to these tests, the sources and the controls do
 * ================================ */

const label = (text: string): FieldAttribute => ({ label: text });

const catalogAttributes: EntityAttributes<typeof catalogFixture> = {
	name: label("Name"),
	price: { label: "Price", measure: "€" },
	duration: label("Duration"),
	color: label("Color"),
	comment: { label: "Comment", control: ControlKind.Textarea, inCreate: false },
	isActive: label("Available"),
};

const contactAttributes: EntityAttributes<typeof contactFixture> = {
	firstName: label("First name"),
	lastName: label("Last name"),
	phone: label("Phone"),
	email: label("Email"),
	birthDate: label("Date of birth"),
	comment: { label: "Comment", control: ControlKind.Textarea, inCreate: false },
};

const childAttributes: EntityAttributes<typeof childFixture> = {
	parentId: {
		label: "Parent",
		source: { kind: "entity", collection: "catalogItems" },
	},
	kind: {
		label: "Kind",
		source: {
			kind: "enum",
			options: [
				{ value: "alpha", title: "Alpha" },
				{ value: "beta", title: "Beta" },
				{ value: "gamma", title: "Gamma" },
			],
		},
	},
	name: label("Name"),
	brand: label("Brand"),
	weightKg: { label: "Weight", measure: "kg" },
	priceCoefficient: { label: "Ratio", control: ControlKind.Slider },
	isFragile: label("Fragile"),
};

type Fields<A> = Record<keyof A, ResolvedField>;

const catalog = resolveFields(catalogFixture, catalogAttributes) as Fields<
	typeof catalogAttributes
>;
const contact = resolveFields(contactFixture, contactAttributes) as Fields<
	typeof contactAttributes
>;
const child = resolveFields(childFixture, childAttributes) as Fields<typeof childAttributes>;

/** One field of a schema of its own, resolved. */
function resolved(schema: z.ZodType, attribute: Partial<FieldAttribute> = {}): ResolvedField {
	const model = { createSchema: z.object({ field: schema }) };
	return resolveFields(model, { field: { label: "Field", ...attribute } }).field as ResolvedField;
}

/* ================================
 * The tests
 * ================================ */

describe("resolveFields", () => {
	it("takes every field of the model", () => {
		expect(Object.keys(catalog).sort()).toEqual(Object.keys(catalogFixture.fields).sort());
		expect(Object.keys(contact).sort()).toEqual(Object.keys(contactFixture.fields).sort());
		expect(Object.keys(child).sort()).toEqual(Object.keys(childFixture.fields).sort());
	});

	it("throws for a field without an attribute, and doesn't draw it without a label", () => {
		const incomplete = { ...catalogAttributes } as Record<string, FieldAttribute>;
		delete incomplete.duration;

		expect(() =>
			resolveFields(catalogFixture, incomplete as EntityAttributes<typeof catalogFixture>),
		).toThrow(/duration/);
	});

	describe("managed fields", () => {
		// The strict check above goes by `fields`, where the managed ones aren't. This one says the same
		// by a name: `createdBy` in a form would mean that it has got into `createSchema`.
		it("aren't in a form", () => {
			expect("createdBy" in catalog).toBe(false);
			expect(Object.keys(catalogFixture.managed)).toContain("createdBy");
		});

		it("mustn't have an attribute: that is an error, and not a key too many", () => {
			const withExtra = {
				...catalogAttributes,
				createdBy: label("Created by"),
			} as Record<string, FieldAttribute>;

			expect(() =>
				resolveFields(catalogFixture, withExtra as EntityAttributes<typeof catalogFixture>),
			).toThrow(/createdBy.*managed/s);
		});

		it("are named as such, and not as unknown ones", () => {
			// "It isn't in the model" would send the author to look for a misprint, while the field is
			// declared, and only not for a form.
			expect(unknownFieldMessage(catalogFixture, "createdBy")).toMatch(/managed/);
			expect(unknownFieldMessage(catalogFixture, "nonsense")).not.toMatch(/managed/);
		});
	});

	describe("the control derived from the schema", () => {
		it("goes by a domain tag: a price, a duration, a phone and a color are all strings", () => {
			expect(catalog.price.control).toBe(ControlKind.Money);
			expect(catalog.duration.control).toBe(ControlKind.Duration);
			expect(contact.phone.control).toBe(ControlKind.Phone);
			// Without its tag a color is a string with a `pattern`, and would get a field of text.
			expect(catalog.color.control).toBe(ControlKind.Color);
		});

		it("finds the tag of an optional field: a phone and a weight", () => {
			expect(contact.phone.nullable).toBe(true);
			expect(child.weightKg.control).toBe(ControlKind.Number);
			expect(child.weightKg.nullable).toBe(true);
		});

		it("goes by a standard format: a date without a time, and an email", () => {
			expect(contact.birthDate.control).toBe(ControlKind.Date);
			expect(contact.email.control).toBe(ControlKind.Email);
		});

		it("goes by a plain type: a string and a boolean", () => {
			expect(catalog.name.control).toBe(ControlKind.Text);
			expect(catalog.isActive.control).toBe(ControlKind.Switch);
		});

		it("takes a source of options before a type: a link and a list of values", () => {
			expect(child.parentId.control).toBe(ControlKind.EntitySelect);
			expect(child.kind.control).toBe(ControlKind.EnumSelect);
			expect(child.kind.enumValues).toEqual(["alpha", "beta", "gamma"]);
		});

		it("gives way to a declared one: many lines, and a slider", () => {
			// A schema doesn't tell a string of a thousand characters from a line.
			expect(catalog.comment.control).toBe(ControlKind.Textarea);
			// A number stays a number, and only looks another way.
			expect(child.priceCoefficient.control).toBe(ControlKind.Slider);
		});
	});

	describe("an optional field of a plain type", () => {
		// zod writes "may be `null`" in two ways, by its version and by what the field has besides its
		// type. A project may have either version, so what a form does mustn't depend on it.
		it.each([
			["number", z.number().nullish(), ControlKind.Number],
			["boolean", z.boolean().nullish(), ControlKind.Switch],
			["string", z.string().nullish(), ControlKind.Text],
			["number with a default", z.number().nullable().default(1), ControlKind.Number],
			["number with a bound", z.number().min(1).nullish(), ControlKind.Number],
		])("a %s has its control, and may be cleared", (_, schema, control) => {
			expect(resolved(schema)).toMatchObject({ control, nullable: true });
		});

		it.each([
			["two branches", { anyOf: [{ type: "number", minimum: 1 }, { type: "null" }] }],
			["two types", { type: ["number", "null"], minimum: 1 }],
		])("is read from %s of a JSON Schema", (_, signature) => {
			expect(unwrapNullable(signature)).toEqual({
				branch: { type: "number", minimum: 1 },
				nullable: true,
			});
		});

		it("isn't taken for one of its types when there are several", () => {
			const union = z.union([z.string(), z.number()]);
			expect(resolved(union).control).toBeNull();
			expect(resolved(union.nullish())).toMatchObject({ control: null, nullable: true });
			expect(unwrapNullable({ type: ["string", "number"] }).nullable).toBe(false);
		});
	});

	describe("the bounds come from the schema, and not from a form", () => {
		it("the bounds and the step of a number", () => {
			// The step is set by the schema, by `multipleOf`: without it a slider of a browser rounds to
			// whole numbers, and the default 1 becomes 1.5.
			expect(child.priceCoefficient.constraints).toMatchObject({ min: 0.5, max: 1.5, step: 0.1 });
		});

		it("the length of a string", () => {
			expect(catalog.name.constraints.maxLength).toBe(100);
			expect(catalog.comment.constraints.maxLength).toBe(1000);
		});

		it("the pattern of an optional string", () => {
			expect(catalog.color.constraints.pattern).toBe("^#[0-9a-f]{6}$");
		});
	});

	describe("what is required, and the defaults", () => {
		it("takes `required` from the schema", () => {
			expect(catalog.name.required).toBe(true);
			expect(catalog.price.required).toBe(true);
			expect(catalog.duration.required).toBe(true);
			// A field with `.default()` isn't required: it may be left out.
			expect(catalog.isActive.required).toBe(false);
			expect(contact.lastName.required).toBe(false);
		});

		it("doesn't lose a default `false`: it goes by `undefined`, and not by what is true", () => {
			expect(child.isFragile.defaultValue).toBe(false);
			expect(catalog.isActive.defaultValue).toBe(true);
			expect(child.priceCoefficient.defaultValue).toBe(1);
			// A field without a default isn't the same as one with the default `false`.
			expect(catalog.name.defaultValue).toBeUndefined();
		});
	});

	describe("what a form of creation asks for", () => {
		it("isn't a field with inCreate: false", () => {
			expect(isAskedAtCreate(catalog.comment)).toBe(false);
		});

		it("is all the others: nobody declares what is usual", () => {
			expect(isAskedAtCreate(catalog.name)).toBe(true);
			expect(isAskedAtCreate(catalog.duration)).toBe(true);
		});

		it("is the same rule for another entity", () => {
			expect(isAskedAtCreate(contact.comment)).toBe(false);
		});
	});

	describe("a declaration that wasn't finished is an error, and not a field of text", () => {
		it("a link without a source: a uuid doesn't tell its collection", () => {
			const broken = { ...childAttributes, parentId: label("Parent") };

			expect(() => resolveFields(childFixture, broken)).toThrow(/parentId/);
		});

		it("a list of values without its options: there is nowhere to take the labels from", () => {
			const broken = { ...childAttributes, kind: label("Kind") };

			expect(() => resolveFields(childFixture, broken)).toThrow(/kind/);
		});
	});
});
