import { DomainTag } from "@verstat/values";
import { z } from "zod";
import { ControlKind } from "./control-kind.js";
import type {
	FieldAttribute,
	FieldConstraints,
	FieldControl,
	FormAttributes,
	FormSchemaSource,
	ResolvedField,
} from "./types.js";

/**
 * Putting the schema of a field together with its attribute.
 *
 * An interface doesn't declare the type of a field: what is required, the bounds, the lengths, the
 * defaults and the lists of values are read from the JSON Schema of the model, the one the server
 * checks by. The attributes add what isn't there: a label, a unit, the source of the options, and a
 * control where the schema doesn't settle it.
 */

type JsonSchema = Record<string, unknown>;

/* ================================
 * The maps of controls
 * ================================ */

/**
 * The control of a domain tag. A whole `Record`: when a tag is added to `DomainTag`, the compiler
 * asks what to draw it with.
 *
 * The tags are there because a price, a duration and a phone are plain strings, and a JSON Schema
 * tells them neither from one another nor from any text. A weight has one for its unit and not for
 * its control: it is an ordinary number.
 */
const CONTROL_BY_DOMAIN: Record<DomainTag, ControlKind> = {
	[DomainTag.Money]: ControlKind.Money,
	[DomainTag.Duration]: ControlKind.Duration,
	[DomainTag.Phone]: ControlKind.Phone,
	[DomainTag.WeightKg]: ControlKind.Number,
	[DomainTag.Color]: ControlKind.Color,
};

/** The control of a `format` of a JSON Schema: only what the standard tells apart itself. */
const CONTROL_BY_FORMAT: Record<string, ControlKind> = {
	"date-time": ControlKind.DateTime,
	date: ControlKind.Date,
	email: ControlKind.Email,
};

/* ================================
 * Reading a signature
 * ================================ */

/**
 * The part of a signature that says what the field is, and whether it takes `null`.
 *
 * zod writes a field that takes `null` in two ways, by its version and by what the field has besides
 * its type: `anyOf: [{ type: "number" }, { type: "null" }]` and `type: ["number", "null"]`. Both are
 * read, or an ordinary `z.number().nullish()` would be a type that a form can't draw.
 */
export function unwrapNullable(signature: JsonSchema): { branch: JsonSchema; nullable: boolean } {
	const { anyOf, type } = signature;

	if (Array.isArray(anyOf)) {
		const branches = (anyOf as JsonSchema[]).filter((it) => it.type !== "null");
		const [only] = branches;
		return {
			// Several branches are a union of types, and the first of them must not be given out for the
			// whole field: a number would get a control of text, in silence.
			branch: branches.length === 1 && only ? only : signature,
			nullable: branches.length < anyOf.length,
		};
	}

	if (Array.isArray(type)) {
		const types = type.filter((it) => it !== "null");
		return {
			branch: types.length === 1 ? { ...signature, type: types[0] } : signature,
			nullable: types.length < type.length,
		};
	}

	return { branch: signature, nullable: false };
}

/**
 * A bound that the author of the model has set. zod gives integers one of its own, the safe limit of
 * JavaScript, and that is no rule of the field.
 */
function authoredBound(value: unknown): number | undefined {
	return typeof value === "number" && Math.abs(value) !== Number.MAX_SAFE_INTEGER
		? value
		: undefined;
}

function shifted(bound: number | undefined, by: number): number | undefined {
	return bound === undefined ? undefined : bound + by;
}

/** The bounds and the lengths: all that the schema sets, and a form must not declare. */
function readConstraints(branch: JsonSchema): FieldConstraints {
	const constraints: FieldConstraints = {};
	const integer = branch.type === "integer";
	const exclusiveMin = authoredBound(branch.exclusiveMinimum);
	const exclusiveMax = authoredBound(branch.exclusiveMaximum);
	// A strict bound of an integer becomes an ordinary one, and the control doesn't let anyone past it.
	const min = authoredBound(branch.minimum) ?? (integer ? shifted(exclusiveMin, 1) : undefined);
	const max = authoredBound(branch.maximum) ?? (integer ? shifted(exclusiveMax, -1) : undefined);

	if (min !== undefined) constraints.min = min;
	if (max !== undefined) constraints.max = max;
	if (exclusiveMin !== undefined) constraints.exclusiveMin = exclusiveMin;
	if (exclusiveMax !== undefined) constraints.exclusiveMax = exclusiveMax;
	if (integer) constraints.integer = true;
	if (typeof branch.multipleOf === "number") constraints.step = branch.multipleOf;
	if (typeof branch.minLength === "number") constraints.minLength = branch.minLength;
	if (typeof branch.maxLength === "number") constraints.maxLength = branch.maxLength;
	if (typeof branch.pattern === "string") constraints.pattern = branch.pattern;

	return constraints;
}

/**
 * Which control draws a field.
 *
 * The order matters: what is declared is stronger than what is derived, a source of options than a
 * type, a domain tag than a format. Otherwise a price, a string with the tag `money`, would get an
 * ordinary field of text.
 */
function inferControl(
	name: string,
	branch: JsonSchema,
	attribute: FieldAttribute,
): ControlKind | FieldControl | null {
	// 1. Declared. The only way to a text of many lines or to a slider: the schema doesn't tell "a
	//    string of a thousand characters" from "many lines".
	if (attribute.control) return attribute.control;

	// A list and an object inside a record don't draw themselves: their author declares a control.
	if (branch.type === "array" || branch.type === "object") return null;

	// 2. The attribute names a source of options, and with it the control.
	if (attribute.source?.kind === "entity") return ControlKind.EntitySelect;
	if (attribute.source?.kind === "enum") return ControlKind.EnumSelect;

	// 3. A domain tag, the meaning of a type of `@verstat/values`. It comes from the JSON Schema, that
	//    is, as any string at all: `.meta()` takes anything. One that isn't known is no error, as the
	//    type may still tell what to draw. So it is looked up in the map, and not cast into it.
	const domain = typeof branch.domain === "string" ? branch.domain : undefined;
	if (domain && domain in CONTROL_BY_DOMAIN) {
		return CONTROL_BY_DOMAIN[domain as DomainTag];
	}

	// 4. A list of values without a source is work that was forgotten, and no reason to draw text: the
	//    raw values of the list would be on the screen.
	if (Array.isArray(branch.enum)) {
		throw new Error(
			`@verstat/forms: the field "${name}" is a list of values in the schema, and its attribute has ` +
				'no source: { kind: "enum" }. The labels of the values come from there.',
		);
	}

	if (branch.type === "boolean") return ControlKind.Switch;
	if (branch.type === "number" || branch.type === "integer") return ControlKind.Number;

	if (branch.type === "string") {
		const format = branch.format as string | undefined;

		// A uuid is a link, and the schema doesn't know to which collection: a name such as `ownerId`
		// doesn't tell it for certain either.
		if (format === "uuid") {
			throw new Error(
				`@verstat/forms: the field "${name}" is a link by a uuid, and its attribute has no ` +
					'source: { kind: "entity" }. The schema can\'t tell which collection it leads to.',
			);
		}

		return (format && CONTROL_BY_FORMAT[format]) || ControlKind.Text;
	}

	// A union of types, and anything that isn't known here. A field of text would hide it.
	return null;
}

/* ================================
 * Reading a model
 * ================================ */

interface ModelSignatures {
	properties: Record<string, JsonSchema>;
	required: Set<string>;
}

/** One reading for a model: `toJSONSchema` isn't work to do at every render of a form. */
const SIGNATURES_CACHE = new WeakMap<FormSchemaSource, ModelSignatures>();

function readSignatures(model: FormSchemaSource): ModelSignatures {
	const cached = SIGNATURES_CACHE.get(model);
	if (cached) return cached;

	// `io: "input"`: a form puts together **the body of a request**. A field with `.default()` or
	// `.transform()` takes one thing and gives another, and what it takes is needed here.
	const json = z.toJSONSchema(model.createSchema, { io: "input" }) as {
		properties?: Record<string, JsonSchema>;
		required?: string[];
	};

	const signatures: ModelSignatures = {
		properties: json.properties ?? {},
		required: new Set(json.required ?? []),
	};

	SIGNATURES_CACHE.set(model, signatures);
	return signatures;
}

/* ================================
 * What the others call
 * ================================ */

/**
 * Why a name isn't among the fields of a form. There are two answers, and the model tells them apart.
 *
 * A managed field **is** in the model: the server owns its value, so it isn't in `createSchema`, nor
 * in a form. To call it unknown would be untrue, and would send the author to look for a misprint.
 */
export function unknownFieldMessage(model: FormSchemaSource, name: string): string {
	return model.managed && name in model.managed
		? `@verstat/forms: the field "${name}" is managed: a form doesn't change it, the server sets its value.`
		: `@verstat/forms: the field "${name}" isn't in the model of the form.`;
}

/**
 * Puts a model and its attributes together into fields that are ready to be drawn.
 *
 * It gives **every** field of the model: where each stands is said by the layout. Managed fields
 * aren't among them: the fields go by `createSchema`, and managed ones aren't there, so a form can't
 * begin to change one even if a layout asks for it.
 */
export function resolveFields<S extends FormSchemaSource>(
	model: S,
	attributes: FormAttributes<S>,
): Record<string, ResolvedField> {
	const { properties, required } = readSignatures(model);
	const resolved: Record<string, ResolvedField> = {};

	// A label for a field that a form will never draw is an edit that was forgotten: its author is
	// sure that the field is in the form. The compiler catches it in a literal, and only there.
	for (const name of Object.keys(model.managed ?? {})) {
		if (name in attributes) {
			throw new Error(
				`@verstat/forms: the field "${name}" is managed, and needs no attribute: a form doesn't draw it.`,
			);
		}
	}

	for (const [name, signature] of Object.entries(properties)) {
		const attribute = (attributes as Record<string, FieldAttribute>)[name];

		// Without an attribute the field has no label, and one made up here would be a second place where
		// the texts of the interface live.
		if (!attribute) {
			throw new Error(
				`@verstat/forms: the field "${name}" is in the model, and has no attribute with its label.`,
			);
		}

		const { branch, nullable } = unwrapNullable(signature);

		resolved[name] = {
			name,
			control: inferControl(name, branch, attribute),
			required: required.has(name),
			nullable,
			// By `undefined`, and not by whether it is true: `false` and `0` are whole defaults.
			defaultValue: signature.default !== undefined ? signature.default : branch.default,
			constraints: readConstraints(branch),
			enumValues: Array.isArray(branch.enum) ? (branch.enum as string[]) : undefined,
			attribute,
		};
	}

	return resolved;
}

/**
 * Whether a field is asked for at a creation.
 *
 * `<Field>` carries it out: it doesn't draw such a field in a form of creation, and the rest follows
 * by itself. What isn't drawn isn't registered, and is neither in the body nor in the check. A
 * condition in a layout would have to be repeated in every layout of the entity.
 */
export function isAskedAtCreate(field: ResolvedField): boolean {
	return field.attribute.inCreate !== false;
}
