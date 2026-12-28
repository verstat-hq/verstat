import type { AnyModel, CollectionName } from "@verstat/contract";
import type { EnumOption } from "@verstat/ui";
import type { ComponentType } from "react";
import type { z } from "zod";
import type { ControlKind } from "./control-kind.js";

/* ================================
 * The source of the values
 * ================================ */

/**
 * Where the options of a choice come from. The attribute **names** the source and doesn't import a
 * component: it would bring JSX along, and close a circle — a select, its form of creation, the
 * attributes, the select. The name becomes a component in one place, `FormsProvider`.
 */
export type FieldSource<V extends string = string> =
	/** A link: drawn by the select of this collection */
	| { kind: "entity"; collection: CollectionName }
	/**
	 * A list of values: options with their labels, ready to show.
	 *
	 * `allow` narrows the list by the values of the other fields: a model belongs to a brand, and a
	 * model of another brand isn't allowed. The predicate **names** a rule of the product, and doesn't
	 * hold it: the same rule refuses the pair on the server.
	 *
	 * An option that isn't let through isn't shown, but **the value that is chosen already stays, with
	 * an error under it**. To drop it would destroy what a person entered because they changed the
	 * field next to it.
	 */
	| {
			kind: "enum";
			options: EnumOption<V>[];
			allow?: (option: EnumOption<V>, values: Record<string, unknown>) => boolean;
	  };

/* ================================
 * A control of the project's own
 * ================================ */

/**
 * What a form gives to a control of the project's own. The names are those of the controls of the
 * kit, so a control of the kit with `value` and `onChange(value)` goes in as it is:
 *
 * ```ts
 * startsAt: { label: t("fields.startsAt"), control: TimePicker },
 * ```
 *
 * Over these come the `controlProps` of the attribute and the props of the `<Field>`.
 */
export interface FieldControlProps {
	label: string;
	required: boolean;
	helperText?: string;
	errorMessage?: string;
	disabled?: boolean;
	placeholder?: string;
	/** The value of the field in the form, `null` where it isn't filled in. The control knows its type. */
	// biome-ignore lint/suspicious/noExplicitAny: every control has a type of value of its own
	value: any;
	/** The new value: the value itself, and not an event. */
	// biome-ignore lint/suspicious/noExplicitAny: every control has a type of value of its own
	onChange: (value: any) => void;
	/** The person is done with the field: from now on the form shows what is wrong in it. */
	onBlur: () => void;
}

/**
 * A control of the project's own. The attributes stay data: a leaf goes here, a component that enters
 * a value, and not one that opens forms itself.
 */
export type FieldControl = ComponentType<FieldControlProps>;

/* ================================
 * The attribute of a field
 * ================================ */

/**
 * How a field of the model looks: everything that a zod schema can't tell.
 *
 * What is **never** here: `required`, `min`, `max`, the lengths, the defaults. They are declared in
 * the model, and are read from it. Declared here too, they would be a second source of the truth, and
 * the two would part in silence.
 */
export interface FieldAttribute<V extends string = string> {
	/** The label, in the language of the person */
	label: string;

	/** The hint inside an empty control */
	placeholder?: string;

	/** The explanation under the field */
	helperText?: string;

	/** The unit of measure, written after the value: kg, h */
	measure?: string;

	/**
	 * The control, where the one derived from the schema doesn't suit: a number on a slider, a string
	 * in many lines. Or a component, for what isn't among the kinds: a time, a month, a file, a list.
	 */
	control?: ControlKind | FieldControl;

	/** The source of the options, for a link or a list of values */
	source?: FieldSource<V>;

	/**
	 * The settings of the control: the step of a picker of durations, the rows of a text, the palette
	 * of a picker of colors.
	 *
	 * They are here and not in the layout because one model has many layouts, and a prop repeated in
	 * each would be forgotten in one of them. **Only** settings of the control go here: no data, and
	 * nothing that the schema tells, such as a bound or a length.
	 *
	 * What differs in one form is a prop of its `<Field>`, which goes over these.
	 */
	controlProps?: Record<string, unknown>;

	/**
	 * Whether the field is asked for when a record is created. It is, by default.
	 *
	 * This is a choice of the interface and not of the contract: the server takes the field at a
	 * creation too. A comment, for one, is left out to keep that form short, and is written later.
	 */
	inCreate?: boolean;

	/** The button that creates a linked record without leaving the form */
	creatable?: boolean;

	/**
	 * The words for the errors of this field, by their code, found by the form and sent by the server
	 * alike. A check of the model names a code of its own: `.refine(check, "NUMBER_PREFIX")`.
	 *
	 * **Why they are here.** The codes are common, and what a refusal means depends on the field:
	 * `IN_USE` means "this name is taken" on a name, and "there is a report for this month already" on
	 * the month of a report. A common dictionary can't know the second one.
	 *
	 * **A function and not a string,** because the parameters of a refusal come with it, "taken by the
	 * record of 28 August", and because the text then changes with the language, as the label does.
	 *
	 * A code that isn't here gets the common words of the package. One that the package doesn't know
	 * either is shown as a common phrase, and named in the console in development.
	 */
	errorMessages?: Record<string, (params?: Record<string, unknown>) => string>;

	/**
	 * The field is closed until the one it depends on is filled in.
	 *
	 * A model depends on its brand: until the brand is chosen, a list of models is either empty or
	 * offers what will be refused in a second. A closed control tells the order without a word.
	 *
	 * `allow` of the source is another thing: it narrows the options of a field that is open.
	 */
	disabledWhen?: (values: Record<string, unknown>) => boolean;
}

/**
 * The attributes of all the fields of an entity. A `Record` and not a `Partial` of it, on purpose: a
 * field of the model without a label is work that was forgotten, and the compiler has to say so.
 */
export type EntityAttributes<M extends AnyModel> = Record<
	keyof M["fields"] & string,
	FieldAttribute
>;

/* ================================
 * What a form is drawn from
 * ================================ */

/**
 * All that a form needs from what it draws.
 *
 * **A model is one case of it, and not a demand.** A form of an operation has no collection of its
 * own on the server, so it has no name of a collection and no way of synchronization either, and
 * would have to make them up. `createSchema` is enough: the fields, what is required, the bounds and
 * the defaults are all read from it.
 *
 * `managed` is optional for the same reason: "the field is there, and the server owns it" is said
 * about a contract, and a form without a collection has none.
 */
export interface FormSchemaSource {
	createSchema: z.ZodObject;
	managed?: Record<string, unknown>;
}

/**
 * The attributes by the fields of a schema: a label for every field the form can draw.
 *
 * For a model it is `EntityAttributes`, as its `createSchema` is made of its `fields`.
 */
export type FormAttributes<S extends FormSchemaSource> = Record<
	keyof S["createSchema"]["shape"] & string,
	FieldAttribute
>;

/* ================================
 * A field, resolved
 * ================================ */

/** The bounds read from the JSON Schema. A form doesn't declare them, it is given them. */
export interface FieldConstraints {
	/** The least value allowed */
	min?: number;
	/** The greatest value allowed */
	max?: number;
	/** A bound that isn't allowed itself: `0` of `.positive()` */
	exclusiveMin?: number;
	exclusiveMax?: number;
	/** Whole numbers only */
	integer?: boolean;
	/** `multipleOf`, the step of a control of numbers */
	step?: number;
	minLength?: number;
	maxLength?: number;
	pattern?: string;
}

/** A field ready to be drawn: what the schema says of it, put together with its attribute. */
export interface ResolvedField {
	/** The name of the field in the model, and the address of its value: there are no paths */
	name: string;

	/**
	 * What it is drawn with: a kind, a component, or `null` when a form can't draw such a type. That
	 * doesn't stop the field from being in a model: putting it into a layout is the error.
	 */
	control: ControlKind | FieldControl | null;

	/** Whether it is in `required` of the JSON Schema */
	required: boolean;

	/** Whether it takes `null`; the button that clears a control comes from it */
	nullable: boolean;

	/** The default of the schema. `undefined` means that there is none */
	defaultValue?: unknown;

	/** The bounds and the lengths of the schema */
	constraints: FieldConstraints;

	/** The values of a list, from the schema */
	enumValues?: string[];

	/** How the field looks */
	attribute: FieldAttribute;
}
