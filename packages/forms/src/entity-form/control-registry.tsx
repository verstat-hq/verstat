import {
	ColorPicker,
	DatePicker,
	DateTimePicker,
	DurationPicker,
	Input,
	NumberInput,
	PhoneInput,
	Select,
	Slider,
	Switch,
	Textarea,
} from "@verstat/ui";
import {
	type IsoDateTime,
	type IsoDuration,
	minorToMoney,
	moneyToMinor,
	type PlainDate,
} from "@verstat/values";
import { ControlKind } from "./control-kind.js";
import { useEntitySelect } from "./entity-selects.js";
import type { FieldSource, ResolvedField } from "./types.js";

/**
 * The registry of controls: a `ControlKind` and what it is drawn with.
 *
 * The entries are **functions and not components**, because their values differ: a string, a number, a
 * boolean, a branded string of ISO. One type of a component for all of them would take `any`. Each
 * function knows its own type inside, so the map stays typed on the outside.
 *
 * Where a model and a control write a value differently, as with money, it is converted here, and not
 * at a field: there are many fields of money, and one kind of a control.
 *
 * It is a `Record<ControlKind, …>`: a kind that is added and has no entry doesn't compile.
 */

/* ================================
 * What an entry is given
 * ================================ */

export interface ControlRenderProps {
	/** The field, put together from the schema and its attribute */
	field: ResolvedField;
	/** Its value in the form */
	value: unknown;
	/** A new value: the only way to write one */
	onChange: (value: unknown) => void;
	/** The person is done with the field: its errors are shown from now on */
	onBlur: () => void;
	/** The error, found by the form or by the server */
	errorMessage?: string;
	/** The form is being saved, or its record hasn't come yet, or the field waits for another one */
	disabled?: boolean;
	/** The props given to the `<Field>` */
	extra?: Record<string, unknown>;
}

type ControlRenderer = (props: ControlRenderProps) => React.ReactElement;

/**
 * The props that every control gets.
 *
 * Their order is the same in every entry: these, then `controlProps` of the attribute, the settings
 * of the control, then what stands at the `<Field>`. The nearest to the place wins.
 */
function commonProps({ field, errorMessage, disabled }: ControlRenderProps) {
	return {
		label: field.attribute.label,
		required: field.required,
		helperText: field.attribute.helperText,
		errorMessage,
		disabled,
	};
}

/**
 * The props of a control that may stand empty: the hint inside it, and the button that clears it.
 *
 * The button comes from the schema: `nullable` means that the field may be cleared. A required one
 * has no such button, as there is no reason to clear what a record can't be saved without. An empty
 * string clears a field without the button too: the button doesn't make it possible, it makes it seen.
 */
function emptyProps({ field }: ControlRenderProps) {
	return { clearable: field.nullable, placeholder: field.attribute.placeholder };
}

/**
 * Write a choice. A field where a value is chosen, and not typed, is finished at that moment: it has
 * no "left the field" of its own, and what is wrong is seen at once.
 */
function choose({ onChange, onBlur }: ControlRenderProps): (value: unknown) => void {
	return (value) => {
		onChange(value);
		onBlur();
	};
}

/**
 * The precision of a number whose schema names no step: as many digits as were typed.
 *
 * `NumberInput` rounds to its step when the field is left, and its step is one by default: 10.4
 * became 10 in silence. The precision of the number itself leaves it as it is, and the buttons − and
 * + still change it by one.
 */
export function precisionOf(value: unknown): number {
	if (typeof value !== "number" || !Number.isFinite(value)) return 1;
	const [mantissa = "", exponent = "0"] = String(value).split("e");
	const digits = (mantissa.split(".")[1]?.length ?? 0) - Number(exponent);
	return Number(`1e-${Math.max(0, digits)}`);
}

function numberPrecision({ field, value }: ControlRenderProps): number | undefined {
	const { step, integer } = field.constraints;
	return step ?? (integer ? undefined : precisionOf(value));
}

/** A link is drawn by the select of its collection; which one that is, `FormsProvider` knows. */
function EntitySelectControl({
	collection,
	control,
}: {
	collection: Extract<FieldSource, { kind: "entity" }>["collection"];
	control: ControlRenderProps;
}): React.ReactElement {
	const EntitySelect = useEntitySelect(collection);

	return (
		<EntitySelect
			{...commonProps(control)}
			{...emptyProps(control)}
			creatable={control.field.attribute.creatable}
			value={(control.value as string) ?? null}
			onChange={choose(control)}
			{...control.field.attribute.controlProps}
			{...control.extra}
		/>
	);
}

/* ================================
 * The registry
 * ================================ */

const CONTROL_RENDERERS: Record<ControlKind, ControlRenderer> = {
	[ControlKind.Text]: (props) => (
		<Input
			{...commonProps(props)}
			{...emptyProps(props)}
			maxLength={props.field.constraints.maxLength}
			value={(props.value as string) ?? ""}
			onChange={(e) => props.onChange(e.target.value)}
			onBlur={props.onBlur}
			{...props.field.attribute.controlProps}
			{...props.extra}
		/>
	),

	[ControlKind.Email]: (props) => (
		<Input
			{...commonProps(props)}
			{...emptyProps(props)}
			type="email"
			inputMode="email"
			value={(props.value as string) ?? ""}
			onChange={(e) => props.onChange(e.target.value)}
			onBlur={props.onBlur}
			{...props.field.attribute.controlProps}
			{...props.extra}
		/>
	),

	[ControlKind.Textarea]: (props) => (
		<Textarea
			{...commonProps(props)}
			{...emptyProps(props)}
			maxLength={props.field.constraints.maxLength}
			value={(props.value as string) ?? ""}
			onChange={(e) => props.onChange(e.target.value)}
			onBlur={props.onBlur}
			{...props.field.attribute.controlProps}
			{...props.extra}
		/>
	),

	[ControlKind.Number]: (props) => (
		<NumberInput
			{...commonProps(props)}
			{...emptyProps(props)}
			min={props.field.constraints.min}
			max={props.field.constraints.max}
			step={props.field.constraints.step}
			multipleOf={numberPrecision(props)}
			suffixText={props.field.attribute.measure}
			value={(props.value as number) ?? null}
			onChange={(next) => props.onChange(next)}
			onBlur={props.onBlur}
			{...props.field.attribute.controlProps}
			{...props.extra}
		/>
	),

	[ControlKind.Slider]: (props) => (
		<Slider
			{...commonProps(props)}
			min={props.field.constraints.min}
			max={props.field.constraints.max}
			step={props.field.constraints.step}
			value={(props.value as number) ?? props.field.constraints.min ?? 0}
			onChange={choose(props)}
			{...props.field.attribute.controlProps}
			{...props.extra}
		/>
	),

	/**
	 * Money: a decimal string in the model, a number in the control. It goes back through minor units
	 * and not through `toFixed`: rounding is the work of the functions of money, and not of a form.
	 */
	[ControlKind.Money]: (props) => {
		const minor = moneyToMinor(props.value as string | null);

		return (
			<NumberInput
				{...commonProps(props)}
				{...emptyProps(props)}
				min={props.field.constraints.min}
				step={0.01}
				suffixText={props.field.attribute.measure}
				value={minor === null ? null : minor / 100}
				onChange={(next) =>
					props.onChange(next === null ? null : minorToMoney(Math.round(next * 100)))
				}
				onBlur={props.onBlur}
				{...props.field.attribute.controlProps}
				{...props.extra}
			/>
		);
	},

	[ControlKind.Phone]: (props) => (
		<PhoneInput
			{...commonProps(props)}
			{...emptyProps(props)}
			value={(props.value as string) ?? ""}
			onChange={(next) => props.onChange(next)}
			onBlur={props.onBlur}
			{...props.field.attribute.controlProps}
			{...props.extra}
		/>
	),

	[ControlKind.Switch]: (props) => (
		<Switch
			{...commonProps(props)}
			value={(props.value as boolean) ?? false}
			onChange={choose(props)}
			{...props.field.attribute.controlProps}
			{...props.extra}
		/>
	),

	[ControlKind.Date]: (props) => (
		<DatePicker
			{...commonProps(props)}
			{...emptyProps(props)}
			value={(props.value as PlainDate) ?? null}
			onChange={choose(props)}
			{...props.field.attribute.controlProps}
			{...props.extra}
		/>
	),

	[ControlKind.DateTime]: (props) => (
		<DateTimePicker
			{...commonProps(props)}
			{...emptyProps(props)}
			value={(props.value as IsoDateTime) ?? null}
			onChange={choose(props)}
			{...props.field.attribute.controlProps}
			{...props.extra}
		/>
	),

	[ControlKind.Duration]: (props) => (
		<DurationPicker
			{...commonProps(props)}
			{...emptyProps(props)}
			value={(props.value as IsoDuration) ?? null}
			onChange={choose(props)}
			{...props.field.attribute.controlProps}
			{...props.extra}
		/>
	),

	[ControlKind.Color]: (props) => (
		<ColorPicker
			{...commonProps(props)}
			{...emptyProps(props)}
			value={(props.value as string) ?? null}
			onChange={choose(props)}
			{...props.field.attribute.controlProps}
			{...props.extra}
		/>
	),

	/** A list of values: the schema knows the values, and the attribute brings them with their labels. */
	[ControlKind.EnumSelect]: (props) => {
		const source = props.field.attribute.source;
		const options = source?.kind === "enum" ? source.options : [];

		return (
			<Select
				{...commonProps(props)}
				{...emptyProps(props)}
				items={options}
				itemValue="value"
				itemLabel="title"
				value={(props.value as string) ?? null}
				onChange={choose(props)}
				{...props.field.attribute.controlProps}
				{...props.extra}
			/>
		);
	},

	/** A link: the select of the collection knows its hook, its texts and when to read. */
	[ControlKind.EntitySelect]: (props) => {
		const source = props.field.attribute.source;
		if (source?.kind !== "entity") {
			throw new Error(
				`@verstat/forms: the field "${props.field.name}" has the control of a link, and its attribute ` +
					'has no source: { kind: "entity", collection }.',
			);
		}

		return <EntitySelectControl collection={source.collection} control={props} />;
	},
};

/** Draw a field: by a kind of the list, or by a component of the project's own. */
export function renderControl(props: ControlRenderProps): React.ReactElement {
	const { field, value, onChange, onBlur, extra } = props;
	const { control } = field;

	if (control === null) {
		throw new Error(
			`@verstat/forms: a form can't draw the type of the field "${field.name}" by itself. ` +
				"Name a control of your own in its attribute: control: YourComponent.",
		);
	}
	if (typeof control === "string") return CONTROL_RENDERERS[control](props);

	const Control = control;
	return (
		<Control
			{...commonProps(props)}
			placeholder={field.attribute.placeholder}
			value={value ?? null}
			onChange={onChange}
			onBlur={onBlur}
			{...field.attribute.controlProps}
			{...extra}
		/>
	);
}
