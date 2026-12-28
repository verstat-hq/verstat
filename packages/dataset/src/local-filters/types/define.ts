import type { EnumValueTexts, ProjectionField } from "../../projection/fields.js";
import type { Facet, FacetKind, FieldType } from "../../projection/types.js";

/*
 * The type of a local filter is a thing of its own. There are three layers here:
 *
 * - **the type of an attribute**, `FieldType`: what lies in a record, such as an object, a list of
 *   objects, yes or no, a number;
 * - **the type of a filter**: what a person chooses. One attribute may have several: a customer is
 *   chosen as "one of" or "any of", a number exactly or by a range;
 * - **the control**: what the filter is shown by.
 *
 * The types are made as they are needed, and not all at once.
 */

/** What a person chooses. A type is a file beside this one, and a line in the registry. */
export enum LocalFilterType {
	/** Any of a list: a record passes when at least one chosen option matches. */
	AnyOf = "anyOf",
	/** Yes or no: one answer. */
	Boolean = "boolean",
	/** A range of numbers: from and to, the edges included; an empty edge is no bound. */
	Range = "range",
}

/**
 * What the filter is shown by. The names are those of the components of the kit that draw it.
 *
 * They are ready components of `@verstat/ui`: the frame of the filters puts them in the place of
 * the contents of one filter, and has none of its own. Which of them suit a type, and which is
 * taken without a declaration, is said by the definition of the type, `controls` and
 * `defaultControl`.
 */
export enum LocalFilterControl {
	/** The select of the kit; for "any of" it chooses several. */
	Select = "select",
	/** The group of checkboxes of the kit: every option is seen at once. */
	CheckboxGroup = "checkboxGroup",
	/** The segments of the kit: the options as buttons in a row, one of them chosen. */
	SegmentedControl = "segmentedControl",
	/** The slider of a range of the kit: two handles, and the fields "from" and "to". */
	RangeSlider = "rangeSlider",
}

/**
 * An order of the options that a person may choose: by the name, or by how many records an option has
 * now, from the most to the least.
 */
export type LocalFilterOrder = "label" | "count";

/** An option as a comparison of a project sees it: with the value itself, such as the linked object. */
export interface LocalFilterVariant<TValue = unknown> {
	readonly key: string;
	readonly label: string;
	readonly value: TValue;
}

/** An order of a project's own: as `Array.sort` takes it. */
export type LocalFilterCompare<TValue = unknown> = (
	a: LocalFilterVariant<TValue>,
	b: LocalFilterVariant<TValue>,
) => number;

/**
 * The declaration of the filter of a field: what `filter` of a description turns into.
 *
 * A component usually writes `filter: true`: the type comes by default from the type of the
 * attribute, and the control from the type of the filter. An explicit declaration is for where the
 * default doesn't suit.
 */
export interface LocalFilterDeclaration<TType extends LocalFilterType = LocalFilterType> {
	readonly type: TType;
	/** The control. `null` is the default one of the type. */
	readonly control: LocalFilterControl | null;
	/**
	 * The settings that the control of the type needs: for a range, its scale and its quick buttons.
	 * The branch of the control in `LocalFilterField` reads them, and the mechanism doesn't.
	 */
	readonly settings?: Readonly<Record<string, unknown>>;
	/**
	 * The order of the options: the one to start with, which a person may change, or a comparison of the
	 * project's own, which they may not.
	 */
	readonly order?: LocalFilterOrder | LocalFilterCompare;
	/**
	 * The value to start with, until the person takes it off.
	 *
	 * Only a **static** filter has it, one whose options are known before the data: yes or no always
	 * has two. A filter whose options are gathered from the data has nothing to choose beforehand,
	 * and its factory takes no start. The value is set once, when the component appears on the
	 * screen, and "Reset" takes it off too.
	 */
	readonly initial?: LocalFilterValueBase;
}

/**
 * What can be made exact when a filter is declared explicitly.
 *
 * `TControl` is the controls that suit the type: the factory of the declaration puts `controls` of
 * its definition here, and a control that can't draw the type doesn't compile.
 */
export interface LocalFilterDeclarationOptions<
	TControl extends LocalFilterControl = LocalFilterControl,
> {
	/** The control instead of the default one of the type. */
	control?: TControl;
}

/** What a value of any type has: it names its type itself. */
export interface LocalFilterValueBase {
	readonly type: LocalFilterType;
}

/** An option of a filter, in the form its control shows it. */
export interface LocalFilterOption {
	/** The key of the option, the one that goes into the value of the filter. */
	key: string;
	/** The label of the option. */
	label: string;
	/**
	 * A description under the label: a value of an enumeration has it when the component gave one.
	 * The control draws it as a second line.
	 */
	description?: string;
	/**
	 * How many records will be left when the option is chosen: those with it among the ones that pass
	 * the search and the other filters. With nothing narrowed, how many of the records read have it.
	 */
	count: number;
	/** The number of the option in the engine: by it the counting anew finds its place. */
	slot: number;
}

/** The texts that the types need ready: they know no translations. */
export interface LocalFilterTexts {
	/** The language of the interface: the options are put in order by its rules. */
	language: string;
	yes: string;
	no: string;
	/**
	 * The label of the option for the records with no value, in "any of": the common "Not specified",
	 * or one of the field's own, such as "Without a group".
	 */
	empty: string;
	/** The labels of the values of an enumeration, for a filter by one. */
	values?: EnumValueTexts;
}

/**
 * The definition of a type of filter: everything the type knows about itself.
 *
 * Neither the mechanism nor the drawing knows of single types: they ask the registry, and get this.
 */
export interface LocalFilterTypeDefinition<TValue extends LocalFilterValueBase> {
	readonly type: TValue["type"];
	/** The types of attributes that the filter applies to. */
	readonly fieldTypes: readonly FieldType[];
	/** What the engine has to gather from the data, so that there is something to choose from. */
	readonly facet: FacetKind;
	/** The control, when the declaration doesn't name one. */
	readonly defaultControl: LocalFilterControl;
	/** The controls that the type can be shown by. */
	readonly controls: readonly LocalFilterControl[];

	/**
	 * Whether anything is chosen in the value. If not, the filter is off, and isn't kept in the
	 * state.
	 */
	isActive(value: TValue): boolean;
	/**
	 * What is chosen, by the numbers of the options of the engine. A record passes when at least one
	 * of its options is among them. The number `members.slotCount` is the records with no value: the
	 * walk over the records keeps it, and only a type that offers such an option names it.
	 *
	 * The type doesn't read the records at all: which options a record has, one for a link, several
	 * for a list of links, none for an empty value, was written down by the engine when it built the
	 * projection, `FacetMembers`. The numbers beside the options are counted anew by the same, so a
	 * number and the result of a choice can't part. What is chosen and isn't in the data has no
	 * number, and finds nothing.
	 */
	slotsOf(value: TValue, facet: Facet): number[];
	/**
	 * The options for the control, out of what the engine gathered: which there are, their labels and
	 * their order. They are built once for a reading; the numbers are put in apart when the records
	 * are narrowed.
	 */
	optionsOf(field: ProjectionField, facet: Facet, texts: LocalFilterTexts): LocalFilterOption[];
	/**
	 * The order the options start in, when a person may change it. Without it, or with `null`, the order
	 * of `optionsOf` is the only one.
	 */
	startOrderOf?(field: ProjectionField): LocalFilterOrder | null;
	/**
	 * What is chosen, by its labels in the order of the options. The frame of the filters puts the
	 * text of a chip, "N selected" and the summary in the list together from them; it doesn't take
	 * the value of a type apart by itself.
	 */
	chosenLabels(value: TValue, options: readonly LocalFilterOption[]): string[];
}
