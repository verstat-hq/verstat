/**
 * What a form draws a field with by itself.
 *
 * It is an enum so that the registries are a `Record<ControlKind, …>`: the compiler doesn't let a
 * kind be added here and its control forgotten.
 *
 * What isn't in the list, such as a time, a month or a file, a project puts in as a component of its
 * own: `control: TimePicker` in the attribute of the field.
 *
 * The control is **derived** from the JSON Schema of the field, and a member of this list is named
 * only where the schema doesn't settle it: a string of a thousand characters may be one line or
 * many, and a number a field or a slider.
 */
export enum ControlKind {
	/** One line of text: the control of a `type: string` */
	Text = "text",
	/** Text of many lines. It isn't derived from a schema: the attribute of the field names it */
	Textarea = "textarea",
	/** A number in a field with steppers */
	Number = "number",
	/** A number on a slider. It isn't derived from a schema: the attribute of the field names it */
	Slider = "slider",
	/** Money: a decimal string in the model, a number in the control */
	Money = "money",
	/** A phone, with its mask and the choice of a country */
	Phone = "phone",
	Email = "email",
	/** A yes or a no */
	Switch = "switch",
	/** A calendar date without a time (`format: date`) */
	Date = "date",
	/** A date and a time (`format: date-time`) */
	DateTime = "dateTime",
	/** A duration in ISO 8601 (`domain: duration`) */
	Duration = "duration",
	/** A color of a palette */
	Color = "color",
	/** One of a list of values: their labels come ready, from the attribute of the field */
	EnumSelect = "enumSelect",
	/** A link to another entity, drawn by the select of that entity */
	EntitySelect = "entitySelect",
}
