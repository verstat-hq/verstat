import { FieldType } from "../../projection/types.js";
import { type AnyOfFilterValue, anyOfFilterType } from "./any-of.js";
import { type BooleanFilterValue, booleanFilterType } from "./boolean.js";
import {
	type LocalFilterControl,
	type LocalFilterDeclaration,
	LocalFilterType,
	type LocalFilterTypeDefinition,
} from "./define.js";
import { type RangeFilterValue, rangeFilterType } from "./range.js";

/**
 * The registry of the types of local filters.
 *
 * A type is a file beside this one, and a line here. There is nothing more to tell the mechanism
 * and the drawing of a new type: they ask the registry.
 */
export const LOCAL_FILTER_TYPES = {
	[LocalFilterType.AnyOf]: anyOfFilterType,
	[LocalFilterType.Boolean]: booleanFilterType,
	[LocalFilterType.Range]: rangeFilterType,
} as const;

type Registry = typeof LOCAL_FILTER_TYPES;

/** The value of a filter of any type there is. */
export type LocalFilterValue = AnyOfFilterValue | BooleanFilterValue | RangeFilterValue;

/** The values of the filters, by the names of the fields. */
export type LocalFilterValues = Readonly<Record<string, LocalFilterValue>>;

/**
 * The types of filters that apply to an attribute of such a type. They come out of the definitions:
 * there is no second list of what applies to what, so nothing can part.
 *
 * A type is taken from its definition, and not from the key of the registry: in the declarations of
 * the built package the compiler writes the keys as plain strings, which aren't values of the enum.
 */
export type FilterTypesFor<F extends FieldType> = {
	[K in keyof Registry]: F extends Registry[K]["fieldTypes"][number] ? Registry[K]["type"] : never;
}[keyof Registry];

/**
 * What may be written in `filter` of a field with an attribute of such a type: `true`, the default
 * type, or an explicit declaration of one of the types that apply.
 */
export type FilterOption<F extends FieldType> = boolean | LocalFilterDeclaration<FilterTypesFor<F>>;

/**
 * The default type of a filter: what `filter: true` means for a field with such an attribute.
 *
 * While each attribute has one type that applies, the default is plain. With a second type for the
 * same attribute, it has to be chosen here which one is taken without a declaration.
 */
const DEFAULT_FILTER_TYPE: { readonly [F in FieldType]?: FilterTypesFor<F> } = {
	[FieldType.Reference]: LocalFilterType.AnyOf,
	[FieldType.ReferenceList]: LocalFilterType.AnyOf,
	[FieldType.Enum]: LocalFilterType.AnyOf,
	[FieldType.Boolean]: LocalFilterType.Boolean,
	[FieldType.Number]: LocalFilterType.Range,
};

/**
 * The definition of a type, for the mechanism and the drawing, which don't care which one it is.
 */
export function filterTypeOf(type: LocalFilterType): LocalFilterTypeDefinition<LocalFilterValue> {
	const definition = LOCAL_FILTER_TYPES[type];
	if (!definition) throw new Error(`@verstat/dataset: there is no type of filter "${type}".`);

	return definition as LocalFilterTypeDefinition<LocalFilterValue>;
}

/**
 * The default type of a filter for an attribute. `null`, there is no filter for such an attribute
 * yet.
 */
export function defaultFilterTypeFor(fieldType: FieldType): LocalFilterType | null {
	return DEFAULT_FILTER_TYPE[fieldType] ?? null;
}

/**
 * What `filter` of the description of a field turns into.
 *
 * `true` is the default type of the attribute. An explicit declaration is checked: the type has to
 * apply to the attribute, and the control has to be one of those that suit the type. The factories
 * of the fields hold that by their types; the check here is for a description put together past
 * them.
 */
export function resolveFilter(
	fieldType: FieldType,
	option: boolean | LocalFilterDeclaration | undefined,
): LocalFilterDeclaration | null {
	if (!option) return null;

	if (option === true) {
		const type = defaultFilterTypeFor(fieldType);
		if (!type) {
			throw new Error(
				`@verstat/dataset: an attribute of the type "${fieldType}" has no type of filter.`,
			);
		}
		return { type, control: null };
	}

	const definition = filterTypeOf(option.type);
	if (!definition.fieldTypes.includes(fieldType)) {
		throw new Error(
			`@verstat/dataset: a filter of the type "${option.type}" doesn't apply to an attribute of the type "${fieldType}".`,
		);
	}
	if (option.control !== null && !definition.controls.includes(option.control)) {
		throw new Error(
			`@verstat/dataset: the control "${option.control}" doesn't draw a filter of the type "${option.type}".`,
		);
	}

	return option;
}

/** The control of a filter: the one the declaration names, or the default one of the type. */
export function controlOf(declaration: LocalFilterDeclaration): LocalFilterControl {
	return declaration.control ?? filterTypeOf(declaration.type).defaultControl;
}
