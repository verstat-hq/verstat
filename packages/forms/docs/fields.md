---
type: guide
description: The fields of a form — what comes from the model and what from the attributes, every property of a FieldAttribute, by which rules the control of a field is derived from the schema and when that is an error, the settings of a control and their order, a list of values with its options narrowed by another field, a field that waits for another one, a control of the project's own for what the package doesn't draw, and a form without a model. Read before you write the attributes of an entity, or a control for a form.
related: [node_modules/@verstat/forms/docs/forms.md, node_modules/@verstat/forms/docs/errors.md, node_modules/@verstat/forms/docs/selects.md, node_modules/@verstat/forms/docs/layout.md, node_modules/@verstat/contract/docs/models.md, node_modules/@verstat/values/docs/values.md, node_modules/@verstat/ui/docs/choosing.md]
---

# The fields

A field is described in two places, and each says what the other can't.

| | Where | Who reads it |
|---|---|---|
| What is required, the bounds, the lengths, the defaults, the type, the values of a list | the model, `defineModel` | the server and the form |
| The label, the unit, the hint, where the options come from, a control the schema doesn't settle | the attributes | the form, and the values shown by `ValueProvider` |

**Don't repeat a rule of the model in the attributes or in a layout.** A bound in both would be two answers to one question, and they part in silence: the form lets through what the server refuses, or the other way round. A rule that is missing goes into the model.

## The attributes

One attribute for each field of the model, in one hook of the entity. The compiler asks for a field that was forgotten.

```tsx
export function useOrderAttributes(): EntityAttributes<typeof orderModel> {
	const { t } = useTranslation("orders");
	const statuses = useOrderStatuses();

	return useMemo(
		() => ({
			number: { label: t("fields.number"), placeholder: "R-1044" },
			status: { label: t("fields.status"), source: { kind: "enum", options: statuses.options } },
			customerId: {
				label: t("fields.customer"),
				source: { kind: "entity", collection: "customers" },
				creatable: true,
			},
			weight: { label: t("fields.weight"), measure: "kg" },
			comment: { label: t("fields.comment"), control: ControlKind.Textarea, inCreate: false },
		}),
		[t, statuses],
	);
}
```

| Property | Type | Meaning |
|---|---|---|
| `label` | `string` | The label. The only one that is required |
| `placeholder` | `string` | The hint inside an empty control; a switch and a slider have no place for one |
| `helperText` | `string` | The explanation under the field |
| `measure` | `string` | The unit after a number: `kg`, `h` |
| `control` | `ControlKind \| FieldControl` | The control, where the schema doesn't settle it, or one of your own |
| `source` | `FieldSource` | Where the options come from: a list of values, or a collection |
| `controlProps` | `Record<string, unknown>` | The settings of the control, for every form of the entity |
| `inCreate` | `boolean` | `false`: the field isn't asked for at a creation. `<Field>` carries it out, and a layout needs no condition |
| `creatable` | `boolean` | A button that creates a linked record: `node_modules/@verstat/forms/docs/selects.md` |
| `errorMessages` | `Record<string, (params?) => string>` | The words of this field for a code of an error: `node_modules/@verstat/forms/docs/errors.md` |
| `disabledWhen` | `(values) => boolean` | The field is closed until another one is filled in |

A managed field of a model has no attribute: a form doesn't change it, and an attribute for it is an error.

## Which control a field gets

The first that suits, from the top:

| What the field has | The control |
|---|---|
| `control` in the attribute | that one |
| `source` of the kind `entity` | the select of that collection |
| `source` of the kind `enum` | `Select` with the options |
| A type of `@verstat/values`: `zPrice`, `zIsoDuration`, `zPhoneNumber`, `zHexColor`, `zWeightKg` | money, a duration, a phone, a color, a number |
| `z.boolean()` | a switch |
| `z.number()`, and `.int()` | a number |
| A date, `zPlainDate`; a moment, `zIsoDateTime`; `z.email()` | their own |
| Any other string | one line of text |

The kinds are `ControlKind`: `Text`, `Textarea`, `Number`, `Slider`, `Money`, `Phone`, `Email`, `Switch`, `Date`, `DateTime`, `Duration`, `Color`, `EnumSelect`, `EntitySelect`. `Textarea` and `Slider` are never derived: name them in `control`.

It is an error, and not a field of text:

- a list of values, `z.enum`, without `source`: there is nowhere to take the labels from;
- a `z.uuid()` without `source`: the schema can't tell which collection it links to;
- a list, an object or a union of types in a layout, without a `control` of your own. In the model alone it hurts nothing.

What a control takes from the model by itself: `required`, the button that clears a field that may be `null`, the least and the greatest value, the step by `.multipleOf()`, the greatest length of a text. A number without a step in the model is sent as it was typed, with any fraction; when the field is left, one with a step is brought to it, a whole one, `.int()`, is made whole, and money gets two digits after the point.

## The settings of a control

Three places, and the nearest wins:

```
what the form gives  →  controlProps of the attribute  →  the props of the <Field>
```

- `controlProps` — for every form of the entity: `controlProps: { minRows: 3 }`.
- A prop of `<Field>` — for this place alone: `<Field name="comment" minRows={6} />`.

Both take the properties of the control, `node_modules/@verstat/ui/docs/components/`. Settings go there, and never a rule of the field: no `required`, `min`, `max` or `maxLength`. The compiler doesn't stop them, since these props have no types, and they go over what the control has taken from the model. The form and the server check by the model all the same: where the model lets a phone be empty, `<Field name="phone" required />` has the mark of a required field, and is saved empty. Write the rule into the model.

## A list of values

The options come with their labels, built once for the entity by `buildEnumOptions` of the kit, `node_modules/@verstat/ui/docs/components/badge.md`. A form, a badge in a table and a filter then show one label.

**Options narrowed by another field.** A model belongs to a brand, and a model of another brand isn't allowed:

```tsx
brand: { label: t("fields.brand"), source: { kind: "enum", options: brands } },
model: {
	label: t("fields.model"),
	source: {
		kind: "enum",
		options: models,
		allow: (option, values) => brandOf(option.value) === values.brand,
	},
	disabledWhen: (values) => !values.brand,
},
```

- `allow` names a rule of the product, the one the server checks by: write it once, in the domain package.
- A value that was chosen and no longer suits **stays in sight, with an error,** and isn't dropped: a person decides what to do with it.
- `disabledWhen` is another thing: it closes the field until there is something to choose by.

## A control of your own

A time of day, a month, a file, a list of tags: put a component into `control`. A control of the kit with `value` and `onChange(value)` goes in as it is:

```tsx
opensAt: { label: t("fields.opensAt"), control: TimePicker },
photos: { label: t("fields.photos"), control: PhotosInput },
```

Your own takes `FieldControlProps`:

```tsx
import type { FieldControlProps } from "@verstat/forms";
import { FormField } from "@verstat/ui";

export function PhotosInput({ value, onChange, onBlur, label, required, errorMessage, disabled }: FieldControlProps) {
	const photos: string[] = value ?? [];

	function add(photo: string) {
		onChange([...photos, photo]);
		onBlur();
	}

	return (
		<FormField label={label} required={required} errorMessage={errorMessage}>
			<PhotoPicker photos={photos} onAdd={add} disabled={disabled} />
		</FormField>
	);
}
```

- **`onChange` takes the value, and not an event.** Give a new array or object, and don't change the one you have: the form compares them by what is in them.
- **Call `onBlur` when the person is done with the field:** when they leave it, or right after a choice. Before it the form is silent about a wrong value.
- `value` is `null` when the field isn't filled in.
- For the form to put the focus into it after a saving that failed, the control has to have `aria-invalid="true"` on what takes the focus. The controls of the kit have it by themselves.
- While the record of a change is read, a skeleton stands in its place, as high as a field of one line, and the control itself isn't drawn yet.
- A component goes there, and not a function that makes one at every render: it would lose the focus at every letter.

## A form without a model

A form of an operation, such as the settlement of a debt, has no collection on the server, and `defineModel` would have to be given a made-up one. `FormSchemaSource` is enough, an object with `createSchema`:

```ts
const settlement = {
	createSchema: z.object({ amount: zPrice, paidAt: zPlainDate, note: z.string().max(200).nullish() }),
} satisfies FormSchemaSource;
```

Declare it once, outside a component. Its attributes are `FormAttributes<typeof settlement>`, and its way to the data is a `port`: `node_modules/@verstat/forms/docs/server.md`.
