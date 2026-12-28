import { enumTextOf } from "./enum-option.js";
import type { EnumValueTexts, ProjectionField } from "./fields.js";
import { FieldType } from "./types.js";

/*
 * A file of its own, and not a part of `fields.ts`: the types of filters use the label, and
 * `fields.ts` takes their registry. A value taken from there would close the imports into a circle.
 */

/**
 * The label of an option: what it is called in a filter and in the header of a group. For a link it
 * is the field of the value that the description names, `label`; for a text, the text itself. Where
 * it isn't named or is empty, it is the key of the option: an empty line in a list is worse than an
 * identifier.
 *
 * There is one rule for the filter and the groups, so the option "Anna" of a filter and the group
 * "Anna" are called the same by construction. The engine makes no labels: it gives the value of an
 * option, and whoever shows it labels it.
 */
export function variantLabelOf(
	field: ProjectionField,
	key: string,
	value: unknown,
	values?: EnumValueTexts,
): string {
	if (field.type === FieldType.Text) return typeof value === "string" && value !== "" ? value : key;
	// A value of an enumeration is called by its label from the component, and by its key without
	// one.
	if (field.type === FieldType.Enum) return enumTextOf(values, key)?.label || key;

	const labelField =
		field.type === FieldType.Reference || field.type === FieldType.ReferenceList
			? field.label
			: null;
	const text =
		labelField && typeof value === "object" && value !== null
			? (value as Record<string, unknown>)[labelField]
			: null;

	return typeof text === "string" && text !== "" ? text : key;
}
