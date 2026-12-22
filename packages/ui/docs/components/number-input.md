---
type: component
description: NumberInput — a field of a whole or decimal number with the stepper buttons, the bounds min and max, the precision multipleOf, a prefix and a suffix, and the numeric keyboard of a phone; how it rounds and clamps the value. Read before you put a number, an amount or a quantity into a form.
---

# NumberInput

A control for whole and decimal numbers, with the stepper buttons (`-` and `+`), the bounds `min` and `max`, the precision `multipleOf` and the numeric keyboard of a phone.

- It takes every property of `FormFieldProps` — `label`, `required`, `helperText`, `errorMessage`, `fullWidth` and the others — and the other properties of `Input`, except `type`, `leadingIcon` and `trailingIcon`: the steppers, the prefix and the suffix take their places.
- It sets `inputmode="decimal"`, which brings up the numeric keyboard of a phone.
- The stepper buttons are disabled at `min` and `max`.
- The precision, the multiple of the value: `multipleOf`, such as `0.01` for money or `0.00001` for an exact factor.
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

// 2. A quantity with the steppers (-/+)
<NumberInput
  label="Quantity"
  showSteppers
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
| `step` | `number` | `1` | The step of the stepper buttons and of the keys Arrow Up and Arrow Down |
| `multipleOf` | `number` | — | The multiple, the precision of rounding (such as `0.01` or `0.00001`) |
| `showSteppers` | `boolean` | `true` | Shows the stepper buttons (`-`/`+`) |
| `allowNegative` | `boolean` | `true`, unless `min` is 0 or more | Allows negative numbers |
| `prefixText` | `string` | — | The text of a prefix (such as `₴` or `$`) |
| `suffixText` | `string` | — | The text of a suffix (such as `UAH`, `kg` or `min`) |
| `placeholder` | `string` | `"0"` | The text of an empty field |
| `label` | `string` | — | The label of the field |
| `required` | `boolean` | `false` | A required field, `*` |
| `errorMessage` | `string \| string[]` | — | The text of an error; its presence is the state of error |
| `disabled` | `boolean` | `false` | The disabled state |
| `fullWidth` | `boolean` | `true` | Stretches to the full width |

## The value

- **While a number is typed**, `onChange` gets it as typed: a comma counts as a decimal point, an empty field and a lone minus give `null`, and a character that makes no number is not taken.
- **When the field loses focus, and at a step**, the value is brought within `min` and `max` and rounded: to a multiple of `multipleOf`, or, without it, to the digits of `step` after the point. With the default step, 1, a decimal number becomes a whole one: a field of decimals sets `multipleOf` or a decimal `step`.
- **The digits of a precision are counted by its value,** also when JavaScript writes it in the exponential form: `multipleOf={1.5e-7}` rounds to 8 digits after the point, as `0.00000015` has.
