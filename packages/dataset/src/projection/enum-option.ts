import type { EnumOption, EnumOptions } from "@verstat/ui";
import type { EnumValueText, EnumValueTexts } from "./fields.js";

/*
 * The labels of an enumeration come in two forms: an object by the value, and what `buildEnumOptions`
 * of the kit gives. Everything that reads them reads them here.
 */

/** The labels as the kit's dictionary, or `null`, they are an object by the value. */
function dictionaryOf(values: EnumValueTexts): EnumOptions<string> | null {
	// An enumeration may have a value called "optionsByValue": only the kit's one is a map.
	return values.optionsByValue instanceof Map ? (values as EnumOptions<string>) : null;
}

/**
 * A value of an enumeration in the dictionary of `buildEnumOptions`, with its tone and its icon.
 * `undefined`, the labels are given in the plain form, or the value isn't in the dictionary.
 */
export function enumOptionOf(
	values: EnumValueTexts | undefined,
	key: string,
): EnumOption<string> | undefined {
	return values && dictionaryOf(values)?.optionsByValue.get(key);
}

/** The label of a value and its clarification, whatever form they came in. */
export function enumTextOf(
	values: EnumValueTexts | undefined,
	key: string,
): EnumValueText | undefined {
	if (!values) return undefined;
	const dictionary = dictionaryOf(values);
	if (!dictionary) return (values as Readonly<Record<string, EnumValueText>>)[key];

	const option = dictionary.optionsByValue.get(key);
	return option && { label: option.title, description: option.caption };
}
