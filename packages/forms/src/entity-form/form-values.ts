import { ControlKind } from "./control-kind.js";
import type { ResolvedField } from "./types.js";

/**
 * Pure operations on the values of a form. They are apart from the hook because they are rules and
 * not state, and are held by tests.
 */

export type FormValues = Record<string, unknown>;

/** The field isn't filled in: there is no value, or it was erased, or it is made of spaces. */
export function isBlank(value: unknown): boolean {
	return (
		value === undefined || value === null || (typeof value === "string" && value.trim() === "")
	);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
	if (typeof value !== "object" || value === null) return false;
	const prototype = Object.getPrototypeOf(value);
	return prototype === Object.prototype || prototype === null;
}

/**
 * Whether the two are the same value by their meaning. Empty is the same as empty, however it is
 * written. A list and an object of a control of the project's own are compared by what is in them:
 * such a control gives a new array when a person has put everything back as it was, too.
 */
export function isSameValue(a: unknown, b: unknown): boolean {
	if (Object.is(a, b) || (isBlank(a) && isBlank(b))) return true;
	if (Array.isArray(a) && Array.isArray(b)) {
		return a.length === b.length && a.every((item, index) => isSameValue(item, b[index]));
	}
	if (isPlainObject(a) && isPlainObject(b)) {
		const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
		return [...keys].every((key) => isSameValue(a[key], b[key]));
	}
	return false;
}

/**
 * The first value of a field that a person hasn't touched: what they see on the screen. A switch is
 * off, a slider stands at the start of its scale. These controls are never empty, and without a value
 * an untouched switch would have "fill in this field" under it.
 *
 * For a required field alone. In an optional one "not said" is an answer of its own, and a form may
 * not say "no" for a person.
 */
function shownWhenUntouched(field: ResolvedField): unknown {
	if (!field.required) return undefined;
	if (field.control === ControlKind.Switch) return false;
	if (field.control === ControlKind.Slider) return field.constraints.min ?? 0;
	return undefined;
}

/**
 * The first values of a form of creation: the defaults of the schema, and over them what the place
 * that opens the form knows.
 *
 * A default is taken unless it is `undefined`, and not when it is true: `false` of a switch and `0.5`
 * of a ratio are whole values.
 */
export function seedForCreate(
	fields: Record<string, ResolvedField>,
	defaults: FormValues = {},
): FormValues {
	const values: FormValues = {};

	for (const [name, field] of Object.entries(fields)) {
		const initial = field.defaultValue ?? shownWhenUntouched(field);
		if (initial !== undefined) values[name] = initial;
	}

	for (const [name, value] of Object.entries(defaults)) {
		if (value !== undefined) values[name] = value;
	}

	return values;
}

/**
 * The first values of a form of a change, from the record that was read.
 *
 * They go by **the fields of the model** and not by the answer: whatever a server sends beyond the
 * model doesn't get into the form, and doesn't go back.
 */
export function seedFromEntity(
	fields: Record<string, ResolvedField>,
	entity: Record<string, unknown>,
): FormValues {
	const values: FormValues = {};

	for (const name of Object.keys(fields)) {
		values[name] = entity[name];
	}

	return values;
}

/**
 * A value as it goes to the server; `undefined` means that it doesn't go.
 *
 * An empty field isn't a value, and how to say so is known by the schema: by `null` when it takes
 * one, and by leaving the field out when it doesn't. The check of a field looks at this same value,
 * so what was checked and what is sent don't part.
 */
export function toBodyValue(value: unknown, field: ResolvedField): unknown {
	if (!isBlank(value)) return value;
	// An optional field that nobody touched isn't sent. A required one that takes `null` is expected in
	// the body, even if empty.
	return field.nullable && (value !== undefined || field.required) ? null : undefined;
}

/**
 * The body of a creation: all the **registered** fields but the empty ones.
 *
 * The registered ones, and not every field of the model: a form of creation is shorter than the whole
 * one, and what isn't in it the server adds itself, from the defaults of the schema.
 */
export function buildCreateBody(
	values: FormValues,
	fields: Record<string, ResolvedField>,
	registered: Iterable<string>,
): FormValues {
	const body: FormValues = {};

	for (const name of registered) {
		const field = fields[name];
		if (!field) continue;

		const value = toBodyValue(values[name], field);
		if (value !== undefined) body[name] = value;
	}

	return body;
}

/** The fields whose value isn't the one they started with. */
export function changedFields(
	values: FormValues,
	snapshot: FormValues,
	fields: Record<string, ResolvedField>,
	registered: Iterable<string>,
): string[] {
	return [...registered].filter(
		(name) => fields[name] !== undefined && !isSameValue(values[name], snapshot[name]),
	);
}

/** The body of a change: only what differs from the values the form started with. */
export function buildPatchBody(
	values: FormValues,
	snapshot: FormValues,
	fields: Record<string, ResolvedField>,
	registered: Iterable<string>,
): FormValues {
	const body: FormValues = {};

	for (const name of changedFields(values, snapshot, fields, registered)) {
		const field = fields[name];
		if (!field) continue;

		// An erased field goes as `null`. A schema that takes no `null` can't say "erase"; such a field
		// doesn't get here, the check stops it.
		const value = toBodyValue(values[name] ?? null, field);
		if (value !== undefined) body[name] = value;
	}

	return body;
}
