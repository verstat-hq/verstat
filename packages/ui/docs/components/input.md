---
type: component
description: Input — the text field of the kit, outlined or filled, in three sizes, with icons on both sides, the toggle of a password's visibility, a button that clears it, and FormField built in. Read before you put a text field into a form.
---

# Input

A text field with icons, the toggle of the visibility of a password, a button that clears it, and `FormField` built in.

- It takes every property of `FormFieldProps` — `label`, `required`, `helperText`, `errorMessage`, `fullWidth` and the others.
- It works on its own, `<Input label="…" />`, and nested inside a parent `<FormField>`: on its own, it wraps itself in `FormField` when one of `label`, `helperText`, `errorMessage`, `required` and `containerClassName` is set.
- For `type="password"` it shows the eye that toggles the visibility of the password.
- It takes every standard attribute of `<input>` except `size`, `inputMode` among them, for the keyboard of a phone.

## Examples

```tsx
import { FormField, Input } from "@verstat/ui";
import { Search, X } from "@verstat/ui/icons";

// On its own, with a label, a required field
<Input label="Name" placeholder="Enter a name" required />

// The message of a failed validation
<Input label="Phone" errorMessage="Wrong format of the phone" />

// Icons on the left and on the right
<Input
  label="Search"
  leadingIcon={<Search className="h-4 w-4" />}
  trailingIcon={<X className="h-4 w-4" onClick={handleClear} />}
/>

// A password, with the eye that toggles its visibility
<Input label="Password" type="password" placeholder="Enter a password" />

// The filled variant
<Input variant="filled" label="Comment" />

// Nested inside a parent FormField
<FormField label="Promo code" helperText="Enter 6 characters">
  <Input placeholder="PROMO2026" />
</FormField>
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `variant` | `"outlined" \| "filled"` | `"outlined"` | The visual variant |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The height of the field: 28, 36 or 44 px under a mouse, 36, 44 or 52 under a finger, by itself |
| `type` | `string` | `"text"` | The type of the field; `password` adds the eye |
| `label` | `string` | — | The label of the field |
| `required` | `boolean` | `false` | A required field: the red asterisk `*` at the label, and `aria-required` on the field |
| `helperText` | `string` | — | A hint under the field |
| `errorMessage` | `string \| string[]` | — | The text of an error, a string or an array of strings; its presence is the state of error |
| `leadingIcon` | `ReactNode` | — | An icon on the left |
| `trailingIcon` | `ReactNode` | — | An icon or an action on the right |
| `showPasswordToggle` | `boolean` | `true` | Shows the eye for `type="password"`. It isn't drawn when `trailingIcon` is set |
| `clearable` | `boolean` | `false` | Shows the button that clears the field (a cross) when `value` isn't empty |
| `fullWidth` | `boolean` | `true` | Stretches to the full width |
| `disabled` | `boolean` | `false` | The disabled state |
| `containerClassName` | `string` | — | Classes of the field's wrapper, and the place of its width, such as `w-80`. `className` goes to the field inside |

A `placeholder` longer than the field ends with an ellipsis.

**A search** over names, numbers and codes takes `autoCorrect="off"` and `spellCheck={false}`: an iPhone would replace "Kowal" with a word it knows, and the search would find nothing. The search fields of the kit have them.

The button that clears the field gives the same `onChange`, with an empty string: there is no separate `onClear`. It is not shown on a disabled or read-only field.

`inputVariants`, the classes of the field made by `cva`, is exported as well.
