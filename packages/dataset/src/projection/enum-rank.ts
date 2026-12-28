import type { EnumField } from "./fields.js";

/*
 * A file of its own, and not a part of `fields.ts`, for the same reason as `variant-label.ts`: the
 * types of filters use the place of a value, and `fields.ts` takes their registry. A value taken
 * from there would close the imports into a circle, and the registry would be built without a type.
 */

/**
 * The place of a value in the order of its enumeration. A value that isn't declared comes after all
 * of those that are: the order of the declaration has no place for it.
 */
export function enumRankOf(field: EnumField, value: string): number {
	const at = field.values.indexOf(value);
	return at === -1 ? field.values.length : at;
}
