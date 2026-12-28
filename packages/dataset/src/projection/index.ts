// The projection: records and their lookups turned into typed items, with the options of the
// filters and the text for the search. A part of any component that shows data: a collection, a
// board, a map, a dashboard, a select.
//
// The core, `build`, is pure, with neither React nor input or output: it is tested by a call, and
// can move into a web worker. The hook over it is thin: it waits for the lookups, gives a failure,
// and builds anew by the references. What is filtered and searched is said by the description of
// the fields, and every component has its own.

export { type BuildInput, type BuildResult, buildProjection } from "./build.js";
export {
	type AnyProjection,
	byId,
	byKey,
	byNaturalKey,
	byUniqueKey,
	type DerivedField,
	defineProjection,
	type LookupValues,
	type ProjectionItem,
	type ProjectionSpec,
	type ProjectionValues,
	queryByUniqueKey,
	SEARCH_FIELD,
} from "./define.js";
export { isEmptyValue } from "./empty.js";
export { enumOptionOf } from "./enum-option.js";
export {
	type AnyProjectionFields,
	type BooleanField,
	booleanField,
	type DateField,
	dateField,
	defineFields,
	type ElementSource,
	type EnumField,
	type EnumOrder,
	type EnumTexts,
	type EnumValueLabels,
	type EnumValueText,
	type EnumValueTexts,
	enumField,
	type FieldAlign,
	type FieldFor,
	type FieldLabels,
	type FieldLayout,
	type FieldPin,
	type HideWhenGrouped,
	type NumberField,
	numberField,
	type ProjectionField,
	type ProjectionFields,
	type ReferenceField,
	type ReferenceListField,
	referenceField,
	referenceListField,
	type SortableField,
	type TextField,
	type TotalKind,
	textField,
} from "./fields.js";
export { isForbidden } from "./is-forbidden.js";
export {
	type BooleanFacet,
	type ByIdLookup,
	type ByKeyLookup,
	type ByNaturalKeyLookup,
	type ByUniqueKeyLookup,
	type Facet,
	FacetKind,
	type FacetMembers,
	type FacetOption,
	type Facets,
	FieldType,
	type LookupDeclaration,
	type LookupInput,
	type LookupInputOf,
	type OptionsFacet,
	ProjectionComputeError,
	type QueryByUniqueKeyLookup,
	type SourceInput,
} from "./types.js";
export {
	type UseProjectionInput,
	type UseProjectionResult,
	useProjection,
} from "./use-projection.js";
export { variantLabelOf } from "./variant-label.js";
