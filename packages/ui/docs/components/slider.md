---
type: component
description: Slider — a slider of one number on a native input of the type range, with its track filled up to the value, the formatted value next to it or a field of exact input, and FormField built in. Read before you let a user pick one number between two bounds.
---

# Slider

A slider of one number on a native `<input type="range">`, with its track filled up to the value, `FormField` built in, and, if wanted, a field of exact input from the keyboard (`showInput`).

## Examples

### Basic

```tsx
import { Slider } from "@verstat/ui";

const [val, setVal] = useState(50);

<Slider value={val} onChange={setVal} min={0} max={100} />
```

### With a label and a formatted value

```tsx
const [priceFactor, setPriceFactor] = useState(1.2);

<Slider
  label="Price factor"
  min={0.5}
  max={1.5}
  step={0.1}
  value={priceFactor}
  onChange={setPriceFactor}
  formatValue={(v) => `×${v}`}
/>
```

### With a field of exact input from the keyboard (`showInput`)

```tsx
const [val, setVal] = useState(45);

<Slider
  label="Duration (min)"
  min={15}
  max={180}
  step={5}
  value={val}
  onChange={setVal}
  showInput
  formatValue={(v) => `${v} min`}
/>
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `value` | `number` | `0` | The current value |
| `onChange` | `(value: number) => void` | — | Called when the value changes |
| `min` | `number` | `0` | The smallest value |
| `max` | `number` | `100` | The largest value |
| `step` | `number` | `1` | The step of a change |
| `showInput` | `boolean` | `false` | Shows a `NumberInput` on the right, for input from the keyboard |
| `showValue` | `boolean` | `true` | Shows the formatted value to the right of the track (hidden with `showInput`) |
| `formatValue` | `(value: number) => string` | — | Formats the text of the value |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The size of the slider |
| `disabled` | `boolean` | `false` | Disables the field |
| `label` | `string` | — | The label of the field (through `FormField`) |
| `required` | `boolean` | `false` | A required field (adds `*`) |
| `helperText` | `string` | — | A hint under the field |
| `errorMessage` | `string \| string[]` | — | The text of an error |

It takes every standard attribute of `<input>`, except `value`, `onChange` and `size`. A value outside `min` and `max` is drawn at the nearer bound, and a number typed into the field of `showInput` is brought within them before `onChange`.

## Accessibility

- A native `<input type="range">`.
- `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, and `aria-valuetext` with the formatted value.
- The keys: `←` / `→` (a step), `PageUp` / `PageDown` (a larger step), `Home` / `End` (the minimum and the maximum).
