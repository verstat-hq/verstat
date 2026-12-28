---
type: component
description: NumberInput — a field of a whole or decimal number with the stepper buttons, the bounds min and max, a prefix and a suffix, and the numeric keyboard of a phone; when it rounds a number, by multipleOf alone, and when it keeps what was typed. Read before you put a number, an amount or a quantity into a form.
---

# NumberInput

A control for whole and decimal numbers, with the stepper buttons (`-` and `+`), the bounds `min` and `max`, the precision `multipleOf` and the numeric keyboard of a phone.

- It takes every property of `FormFieldProps` — `label`, `required`, `helperText`, `errorMessage`, `fullWidth` and the others — and the other properties of `Input`, except `type`, `leadingIcon` and `trailingIcon`: the steppers, the prefix and the suffix take their places.
- It sets `inputmode="decimal"`, which brings up the numeric keyboard of a phone.
- The stepper buttons are disabled at `min` and `max`.
- It rounds to `multipleOf`, such as `1` for whole numbers, `0.01` for money or `0.00001` for an exact factor, and without it keeps what was typed.
- The keys `ArrowUp` and `ArrowDown` make a step.

## Examples

```tsx
import { NumberInput } from "@verstat/ui";

// 1. An amount of money, to 0.01
<NumberInput
  label="Amount"
  prefixText="₴"
  multipleOf={0.01}
  step={50}
  value={amount}
  onChange={setAmount}
/>

// 2. A quantity in whole numbers, with the steppers (-/+)
<NumberInput
  label="Quantity"
  showSteppers
  multipleOf={1}
  min={1}
  max={10}
  value={count}
  onChange={setCount}
/>

// 3. A high precision (such as 0.00001)
<NumberInput
  label="Factor"
  step={0.00001}
  multipleOf={0.00001}
  value={factor}
  onChange={setFactor}
/>
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `value` | `number \| null` | — | The numeric value; `null` leaves the field empty |
| `onChange` | `(value: number \| null) => void` | — | Called when the value changes |
| `min` | `number` | — | The smallest allowed value |
| `max` | `number` | — | The largest allowed value |
| `step` | `number` | `1` | The step of the stepper buttons and of the keys Arrow Up and Arrow Down. It rounds nothing |
| `multipleOf` | `number` | — | What the value is rounded to: `1` for whole numbers, `0.01` for money. Without it, a number stays as typed |
| `showSteppers` | `boolean` | `true` | Shows the stepper buttons (`-`/`+`) |
| `allowNegative` | `boolean` | `true`, unless `min` is 0 or more | Allows negative numbers |
| `prefixText` | `string` | — | The text of a prefix (such as `₴` or `$`) |
| `suffixText` | `string` | — | The text of a suffix (such as `UAH`, `kg` or `min`) |
| `placeholder` | `string` | — | The text of an empty field. Without it the field is empty, with its `suffixText`: a zero there would read as an answer |
| `label` | `string` | — | The label of the field |
| `required` | `boolean` | `false` | A required field, `*` |
| `errorMessage` | `string \| string[]` | — | The text of an error; its presence is the state of error |
| `disabled` | `boolean` | `false` | The disabled state |
| `fullWidth` | `boolean` | `true` | Stretches to the full width |
| `containerClassName` | `string` | — | Classes of the field's wrapper, and the place of its width, such as `w-80`. `className` goes to the field inside |

## The value

- **While a number is typed**, `onChange` gets it as typed: a comma counts as a decimal point, an empty field and a lone minus give `null`, and a character that makes no number is not taken.
- **When the field loses focus, on Enter, and at a step**, the value is brought within `min` and `max`, and rounded to a multiple of `multipleOf`, if there is one.
- **Without `multipleOf` nothing is rounded:** what a person typed stays, and `step` says only how far a button or an arrow goes. So **a field of whole numbers sets `multipleOf={1}`**, such as a number of pieces, and a field of money `multipleOf={0.01}`. Where a wrong number has to be refused rather than corrected, leave it out, and let the check of the form say so.
- **A step adds no noise of binary fractions:** `0.1` and a step of `0.2` give `0.3`.
- **The digits of a precision are counted by its value,** also when JavaScript writes it in the exponential form: `multipleOf={1.5e-7}` rounds to 8 digits after the point, as `0.00000015` has. The field shows such a number by its digits too.
