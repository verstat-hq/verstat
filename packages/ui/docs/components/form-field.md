---
type: component
description: FormField — the wrapper that gives a control of input its label, the asterisk of a required field, a hint and the text of an error, and links them for accessibility; with useFormField for a control of your own, and formatErrorMessage. Read before you write a control of input, or put a label and an error on a widget that has none.
---

# FormField

The building block of the controls of input. It draws the label, the red asterisk of a required field, the hint and the text of an error the same way in every control, and links them to the control for accessibility.

The ready controls of a form — `Input`, `Select`, `PhoneInput`, `SegmentedControl`, `Switch` and the others — **already hold a `FormField` inside**. A form doesn't wrap them: `<Input label="Name" />` or `<Select label="Category" />` is enough.

Two controls wrap themselves only sometimes:

- `Textarea` — when at least one of `label`, `helperText`, `errorMessage` and `required` is set, and it doesn't stand inside somebody else's `FormField`;
- `Switch` — only with `errorMessage` or `helperText`: it draws its label itself, next to the switch.

## Examples

### How a ready control uses FormField

A new control of the kit, such as `SegmentedControl`, wraps its content in `FormField`:

```tsx
export function SegmentedControl({ label, required, errorMessage, helperText, ...props }: SegmentedControlProps) {
  return (
    <FormField label={label} required={required} errorMessage={errorMessage} helperText={helperText}>
      <div className="flex gap-2">
        {/* the control itself */}
      </div>
    </FormField>
  );
}

// A form then writes a short call:
<SegmentedControl label="Size" required items={sizeOptions} />
```

### A wrapper for a widget of your own

The label and the error of the system on any element, or on a widget of another library:

```tsx
import { FormField } from "@verstat/ui";

<FormField label="Photo" required errorMessage={errors.photo}>
  <div className="border-2 border-dashed p-4 rounded-lg text-center">
    <span>Drop a photo here</span>
  </div>
</FormField>
```

### useFormField

A control inside a `FormField` reads `id`, `hasError`, `disabled`, `helperId` and `required` from the context of its parent; outside one, `useFormField()` gives `null`:

```tsx
import { formatErrorMessage, useFormField } from "@verstat/ui";

function CustomInput(props) {
  const formField = useFormField();
  const id = props.id ?? formField?.id;
  const hasError = Boolean(formatErrorMessage(props.errorMessage)) || formField?.hasError;

  return (
    <input id={id} aria-invalid={hasError} aria-required={formField?.required} {...props} />
  );
}
```

The asterisk is only for the eye: a control tells a screen reader that it is required by `aria-required`, and the controls of the kit do it themselves. Not by `required` of HTML, which makes the browser check the form with messages of its own. A role that takes no `aria-required`, such as `group`, is described by the asterisk, which is named "Required field": put `formField.requiredId` into its `aria-describedby`.

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `label` | `string` | — | The label of the field |
| `required` | `boolean` | `false` | A required field: adds the red asterisk `*` to the label, and the control tells a screen reader |
| `helperText` | `string` | — | A hint under the field |
| `errorMessage` | `string \| string[]` | — | The text of an error. Its presence is the state of error: a string, or the strings of an array joined by commas, in red under the field, in place of the hint |
| `disabled` | `boolean` | `false` | The disabled state |
| `fullWidth` | `boolean` | `true` | Stretches to the full width of the container |
| `containerClassName` | `string` | — | Extra CSS classes of the container |
| `id` | `string` | generated | The identifier that links the label with the control through `htmlFor` |
| `children` | `ReactNode` | — | The control |

There is no separate flag `error`, and there won't be one: two sources of truth — "the field is in error" and "the text of the error" — inevitably drift apart, and then one has to decide which of them wins. The state of error follows from `errorMessage`. An empty array is not an error: the shared helper `formatErrorMessage` brings the text to one string, and the kit exports it for the controls that lay out their error themselves.

The types: `FormFieldProps` — the properties above without `children`, which every control of input takes; `FormFieldContainerProps` — the properties of `FormField` itself.
