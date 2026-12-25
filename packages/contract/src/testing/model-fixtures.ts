import {
	zHexColor,
	zIsoDateTime,
	zIsoDuration,
	zPhoneNumber,
	zPlainDate,
	zPrice,
	zWeightKg,
} from "@verstat/values";
import { z } from "zod";
import { defineModel } from "../model/define-model.js";
import { SyncKind } from "../model/sync-kind.js";

/**
 * Made-up models for the tests of a mechanism that works with models.
 *
 * The contract may know no real entity, or the framework would depend on a product. So the fixtures
 * are declared here, and cover exactly what such tests need: every kind of synchronization, and
 * both axes, the kind and the nesting.
 *
 * | Fixture          | `sync.kind` | `parent` | What it is for                                  |
 * |------------------|-------------|----------|-------------------------------------------------|
 * | `catalogFixture` | `Catalog`   | none     | a flat catalog, a default `true`, a managed field |
 * | `mutableFixture` | `Mutable`   | none     | the only one with a `querySchema`               |
 * | `childFixture`   | `Child`     | yes      | nested, its records in the answer of the parent |
 * | `noneFixture`    | `None`      | yes      | nested too, read only by its own address        |
 * | `contactFixture` | `Catalog`   | none     | a phone, an e-mail, a date: formats and tags    |
 *
 * The fields are chosen to cover **all that a control can be derived from**: every domain tag of the
 * values (`money`, `duration`, `phone`, `weightKg`, `color`), every standard format of a JSON Schema
 * (`date`, `email`, `uuid`), a choice, bounds with a step, lengths of strings, and defaults of both
 * signs. Otherwise a package that draws a form from a model would have to be tested on the models
 * of a product.
 *
 * The fixtures name their collections themselves: `CollectionName` is an open type here, and closed
 * lists belong to products. The literal reaches the model through the inference of `defineModel`, so
 * the type of `catalogFixture.name` is `"catalogItems"` and not `string`.
 */

/**
 * A flat catalog: money, a duration and a color are three domain tags on strings that a JSON Schema
 * doesn't tell from one another. And a boolean with the default `true`, and a long text, which the
 * schema doesn't tell from a line either.
 *
 * It is the only fixture with a **managed field**: the server sets `createdBy`, and a form doesn't
 * take it. It stands here because most tests of a form are built on this fixture: a managed field
 * that leaks into a form fails at once, and doesn't wait for a check of its own.
 */
export const catalogFixture = defineModel({
	name: "catalogItems",
	fields: {
		name: z.string().trim().min(1).max(100),
		price: zPrice,
		duration: zIsoDuration,
		color: zHexColor.nullish(),
		comment: z.string().trim().max(1000).nullish(),
		isActive: z.boolean().default(true),
	},
	managed: {
		createdBy: z.uuid().nullish(),
	},
	sync: { kind: SyncKind.Catalog },
	softDelete: false,
});

/**
 * A flat catalog with standard formats: a phone (a domain tag), an e-mail and a date without a time
 * (the `format` of a JSON Schema). Apart from `catalogFixture`, so that a tag and a format aren't
 * mixed in one model.
 */
export const contactFixture = defineModel({
	name: "contactItems",
	fields: {
		firstName: z.string().trim().min(1).max(100),
		lastName: z.string().trim().max(100).nullish(),
		phone: zPhoneNumber.nullish(),
		email: z.email().max(255).nullish(),
		birthDate: zPlainDate.nullish(),
		comment: z.string().trim().max(1000).nullish(),
	},
	sync: { kind: SyncKind.Catalog },
	softDelete: true,
});

/** A flat `Mutable` entity, the only one with a `query` and `filters`. */
export const mutableFixture = defineModel({
	name: "mutableItems",
	fields: {
		date: zIsoDateTime,
		price: zPrice.nullish(),
		note: z.string().trim().max(1000).nullish(),
	},
	sync: { kind: SyncKind.Mutable },
	softDelete: false,
	query: z.object({
		dateFrom: zIsoDateTime,
		dateTo: zIsoDateTime,
	}),
	filters: {
		dateRange: "date",
		search: ["note"],
	},
});

/**
 * A nested entity whose records lie in the answer of the parent. It has a boolean with the default
 * `false` and a number with a default, a pair to `catalogFixture.isActive`: together they show that
 * a default is taken for `undefined`, and not for a false value.
 */
export const childFixture = defineModel({
	name: "childItems",
	fields: {
		// A link: a uuid doesn't say to which collection, so a description of the form names it.
		parentId: z.uuid(),
		// A choice: the values are in the schema, their labels aren't.
		kind: z.enum(["alpha", "beta", "gamma"]),
		name: z.string().trim().min(1).max(100),
		breed: z.string().trim().max(100).nullish(),
		// A domain tag on a number: an ordinary control, and its unit comes from one place.
		weightKg: zWeightKg.nullish(),
		// The bounds and the step come from the schema, and not from the settings of a slider.
		priceCoefficient: z.number().min(0.5).max(1.5).multipleOf(0.1).default(1),
		isAggressive: z.boolean().default(false),
	},
	sync: { kind: SyncKind.Child },
	parent: "catalogItems",
	softDelete: true,
});

/** Nested too, but read only by its own address: `sync.kind` and `parent` are independent. */
export const noneFixture = defineModel({
	name: "noneItems",
	fields: {
		parentId: z.uuid(),
		text: z.string().trim().min(1).max(1000),
	},
	sync: { kind: SyncKind.None },
	parent: "mutableItems",
	softDelete: false,
});
