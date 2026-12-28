import type { EnumOption } from "@verstat/ui";
import type { FormValues } from "./form-values.js";
import type { ResolvedField } from "./types.js";

/**
 * Narrowing a list of values by the other fields.
 *
 * Whether a value is allowed is sometimes a matter of a pair and not of a field: a model belongs to a
 * brand, and a model of another brand is an error in the data. The rule is the product's, and lives
 * with it; the form **carries it out**. If only the server did, a person would learn of the error by
 * a refusal, after everything has been filled in.
 */

/**
 * The options a select shows.
 *
 * **The chosen value is always among them,** even when the predicate doesn't let it through. An old
 * record with a pair that is no longer allowed would otherwise open with an empty select, and the
 * first saving would erase the value in silence. A person has to see what stands there, and decide.
 */
export function allowedOptions(field: ResolvedField, values: FormValues): EnumOption<string>[] {
	const source = field.attribute.source;
	if (source?.kind !== "enum") return [];

	const { options, allow } = source;
	if (!allow) return options;

	const current = values[field.name];
	return options.filter((option) => option.value === current || allow(option, values));
}

/**
 * Whether the **chosen** value suits the other fields as they are now.
 *
 * It is apart from the list because the answer is needed twice: to show the error at the control, and
 * to stop the saving. An empty field breaks nothing here: whether it may be empty is said by the
 * schema.
 */
export function isSelectedOptionAllowed(field: ResolvedField, values: FormValues): boolean {
	const source = field.attribute.source;
	if (source?.kind !== "enum" || !source.allow) return true;

	const current = values[field.name];
	if (current === undefined || current === null || current === "") return true;

	const option = source.options.find((it) => it.value === current);
	// The value isn't in the list at all. That isn't about a pair, and this rule has nothing to judge
	// it by: the schema does.
	if (!option) return true;

	return source.allow(option, values);
}
