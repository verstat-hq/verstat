---
type: component
description: SegmentedControl — a strip of segments for a single or a multiple choice from a short list of items, in one scrolling row or wrapped onto lines, with FormField built in. Read before you let a user switch between a few short options, such as sizes, views or days of the week.
---

# SegmentedControl

A strip of segments for a discrete choice of one option or several, suited to a phone: sizes `S | M | L | XL`, views, categories, the days of the week.

## Examples

### A single choice

```tsx
import { SegmentedControl } from "@verstat/ui";
import { useState } from "react";

const VIEWS = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

export function ViewPicker() {
  const [view, setView] = useState("week");

  return (
    <SegmentedControl
      label="View"
      items={VIEWS}
      value={view}
      onChange={setView}
      fullWidthItems
    />
  );
}
```

### A multiple choice

```tsx
const WORKING_DAYS = [
  { id: 1, name: "Mon" },
  { id: 2, name: "Tue" },
  { id: 3, name: "Wed" },
  { id: 4, name: "Thu" },
  { id: 5, name: "Fri" },
  { id: 6, name: "Sat" },
  { id: 7, name: "Sun" },
];

export function WorkingDaysPicker() {
  const [days, setDays] = useState<number[]>([1, 2, 3, 4, 5]);

  return (
    <SegmentedControl
      label="Working days"
      items={WORKING_DAYS}
      itemValue="id"
      itemLabel="name"
      value={days}
      onChange={setDays}
      multiple
    />
  );
}
```

### One scrolling row, and wrapped lines

```tsx
// One row that scrolls, for a long list
<SegmentedControl
  label="Size"
  items={sizes}
  layout="nowrap"
  value={size}
  onChange={setSize}
/>

// Segments wrapped onto the next lines
<SegmentedControl
  label="Tags"
  items={tags}
  layout="wrap"
  value={selectedTags}
  onChange={setSelectedTags}
  multiple
/>
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `items` | `T[]` | required | The options, as objects |
| `itemValue` | `keyof T & string` | `value`, else `id` | The key of an item's value |
| `itemLabel` | `keyof T & string` | `label`, else `name`, else `title` | The key of an item's label |
| `itemIcon` | `keyof T & string` | `icon` | The key of an item's icon, shown before its label |
| `itemDisabled` | `keyof T & string` | `disabled` | The key of whether an item is disabled |
| `itemCount` | `keyof T & string` | — | The key of the number by the label: how many records the option has. `Count` draws it as a quiet figure in the segment, after the label: `node_modules/@verstat/ui/docs/components/count.md`. Not named, no number |
| `getItemValue` | `(item: T) => SegmentedControlValue` | — | Gets an item's value, in place of the key |
| `getItemLabel` | `(item: T) => ReactNode` | — | Renders an item's label, in place of the key |
| `value` | `SegmentedControlValue \| SegmentedControlValue[] \| null` | — | The selected value, or the selected values in a multiple choice; `SegmentedControlValue` is `string \| number` |
| `multiple` | `boolean` | `false` | Turns the multiple choice on; an array in `value` turns it on too |
| `onChange` | `(value) => void` | — | Called with the new value, of the type of the state in `value`: one value in a single choice, an array in a multiple one |
| `clearable` | `boolean` | `false` | In a single choice, a click on the selected segment resets the value to `null` |
| `layout` | `"nowrap" \| "wrap"` | `"nowrap"` | One row that scrolls, or segments wrapped onto lines |
| `fullWidthItems` | `boolean` | `false` | Stretches the segments evenly to the width of the strip |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The size of the segments |
| `disabled` | `boolean` | `false` | Disables the whole strip |
| `className` | `string` | — | Classes of the strip of segments |
| `id` | `string` | generated | The id of the strip |
| `aria-label` | `string` | — | The name for a screen reader where no `label` is seen, such as "Status" over a list. A visible `label` wins |
| `label` | `string` | — | The label of the field |
| `required` | `boolean` | — | Marks the field as required |
| `helperText` | `string` | — | A hint under the field |
| `errorMessage` | `string \| string[]` | — | The text of an error; its presence is the error state |
| `fullWidth` | `boolean` | `true` | Stretches the field to the width of its container |
| `containerClassName` | `string` | — | Classes of the field's wrapper |

The strip wraps itself in `FormField` when it has a `label`, a `helperText` or an `errorMessage`; `required`, `fullWidth` and `containerClassName` act in that wrapper. Inside a `FormField`, its own or a parent's, the strip takes its id, its hint, its disabled state and its error from it: an error marks the border of the strip.

**Give it a name:** a `label`, a `FormField` around it, or `aria-label` where neither is seen. Without one a screen reader says the options, and not what they are about.

## Variants

- `layout="nowrap"` — one row with a horizontal scroll, in which the segments don't shrink; the first selected segment is scrolled to the middle of the row.
- `layout="wrap"` — the segments wrap onto new lines.
- `fullWidthItems` — the segments share the width of the strip evenly.
- `size`: `sm`, `md` and `lg`.

## Behavior

- **A single choice**, the default: `onChange` gets one value of the type that `value` has, a `View` for a state of `View` or `View | null`; with `clearable`, a click on the selected segment gives `null`, and only then the type has it.
- **A multiple choice**, with `multiple` or an array in `value`: `onChange` gets an array of them, `View[]`; clearing every segment gives `[]`.
- **Items** are objects only, of a type or of an interface. Their value, label, icon and disabled state are found by the keys named above, by default or explicitly, or by `getItemValue` and `getItemLabel`.
- **The strip is as high as a control** of the same `size`, so it stands in one row with a field and a button. The label of a segment takes one line: a strip that doesn't fit scrolls.
- **In a row, the neighbors decide how narrow it gets.** The strip gives way as any element of a flex row does, and so does a button beside it, whose label then goes onto two lines. Give what has to keep its width `shrink-0`, and the strip scrolls in what is left:

```tsx
<div className="flex items-center gap-2">
  <SegmentedControl aria-label="Status" items={statuses} value={status} onChange={setStatus} />
  <Button variant="outlined" className="shrink-0">Export</Button>
</div>
```
- **Accessibility**: in a single choice the strip is a `radiogroup` of `radio` buttons, in a multiple choice a `group` of `checkbox` buttons, each with `aria-checked`. In a `FormField`, the label of the field is its name.
- **The keyboard**: a single choice is one stop of `Tab`, the chosen segment, and the arrows move the choice, past the disabled segments and around the edge. In a multiple choice each segment is a stop of its own.
