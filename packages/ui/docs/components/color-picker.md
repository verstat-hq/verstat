---
type: component
description: ColorPicker — a field that picks a color from a palette, in a popover on a desktop and in a bottom sheet on a phone, with FormField built in; and CALENDAR_PALETTE, its standard palette of 16 colors. Read before you let a user choose a color.
---

# ColorPicker

A field that picks a color from a palette, in the style of `Select`: `node_modules/@verstat/ui/docs/components/select.md`. Its trigger shows a swatch of the selected color and its HEX code. In the layout of a desktop the palette opens in a Radix `Popover` under the trigger; in that of a phone, in a `BottomSheet`. The layout mode is that of the environment, `useLayoutMode()`, as for `AppShell`, so the picker needs an `EnvironmentProvider` above it, and throws without one: `node_modules/@verstat/ui/docs/environment.md`.

## Examples

```tsx
import { CALENDAR_PALETTE, ColorPicker } from "@verstat/ui";
```

### Basic

```tsx
const [color, setColor] = useState<string | null>("#E53935");

<ColorPicker value={color} onChange={setColor} clearable />
```

### With a label and an error

```tsx
<ColorPicker
  label="Color"
  value={color}
  onChange={setColor}
  required
  errorMessage={errorText}
/>
```

### With a palette of its own

```tsx
const MY_PALETTE = ["#1E88E5", "#43A047", "#FDD835", "#E53935"];

<ColorPicker value={color} onChange={setColor} palette={MY_PALETTE} />
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `value` | `string \| null` | — | The selected color, in HEX |
| `onChange` | `(value: string \| null) => void` | — | Called with the chosen color, or with `null` when it is cleared |
| `palette` | `string[]` | `CALENDAR_PALETTE` | The HEX colors to choose from |
| `placeholder` | `string` | `ui:colorPicker.placeholder` | The text when nothing is selected |
| `variant` | `"outlined" \| "filled"` | `"outlined"` | The look of the trigger |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The height of the field: 28, 36 or 44 px under a mouse, 36, 44 or 52 under a finger, by itself |
| `clearable` | `boolean` | `false` | Allows a reset to `null`: by a button next to the trigger, or by a second click on the selected color |
| `disabled` | `boolean` | `false` | Disables the field |
| `fullWidth` | `boolean` | `true` | Stretches the field to the width of its container |
| `className` | `string` | — | Classes of the trigger |
| `id` | `string` | generated | The id of the trigger |
| `label` | `string` | — | The label of the field |
| `required` | `boolean` | `false` | Marks the field as required, with `*` |
| `helperText` | `string` | — | A hint under the field |
| `errorMessage` | `string \| string[]` | — | The text of an error; its presence is the error state |
| `containerClassName` | `string` | — | Classes of the field's wrapper |

The ref goes to the trigger, a `<button>`. `ui:` names a key of the kit's dictionary.

`CALENDAR_PALETTE` is the standard palette of 16 colors, for the events of a calendar and for categories.

## Variants

- `variant="outlined"` — a trigger with a border on every side; `variant="filled"` — a filled trigger with a line under it.
- `size`: `sm`, `md` and `lg`.

## Behavior

- **The layout of a desktop**: the palette is a grid in a Radix `Popover` under the trigger.
- **The layout of a phone**: the same grid in a `BottomSheet` from the bottom edge of the screen, titled with the label, or else with the placeholder.
- **Choosing** a color closes the palette.
- **Clearing**: with `clearable` and a color selected, a button next to the trigger resets the value to `null`. It stands beside the trigger, not inside it: a button can't be nested in a button. A second click on the selected color clears it too.
- **The field**: outside a parent `FormField`, the picker wraps itself in one when it has a `label`, a `helperText`, an error, `required` or a `containerClassName`. Inside a `FormField`, it takes the id, the hint, the error and the disabled state from it.
- **Accessibility**: the trigger is a `combobox` with `aria-expanded` and `aria-haspopup="dialog"`; the palette is a `listbox`, and each color is an `option` with `aria-selected`, named by its HEX code. A `listbox` rather than a `radiogroup`: the `radio` role would need a real `<input type="radio">` under each swatch.
