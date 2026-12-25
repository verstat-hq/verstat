---
type: component
description: RadioGroup and Radio — a group of radio buttons for a single choice from a list of items, with FormField built in, and the single radio button it is built of. Read before you let a user pick one of a few options shown at once.
---

# Radio and RadioGroup

`RadioGroup` is a group of radio buttons for picking one option from a list: a plan, a method of delivery, a category, any options with a description, as a list or as cards. `Radio` is the part the group is built of.

## Examples

### A group

```tsx
import { RadioGroup, type RadioGroupValue } from "@verstat/ui";
import { useState } from "react";

const ROLES = [
  { id: "viewer", name: "Viewer", description: "Sees the records and changes nothing" },
  { id: "editor", name: "Editor", description: "Creates and changes the records" },
];

export function RolePicker() {
  const [role, setRole] = useState<RadioGroupValue | null>("viewer");

  return (
    <RadioGroup
      label="Role"
      items={ROLES}
      itemValue="id"
      itemLabel="name"
      itemDescription="description"
      value={role}
      onChange={setRole}
    />
  );
}
```

### Cards

```tsx
<RadioGroup
  label="Billing period"
  items={[
    { value: "month", label: "Monthly", description: "Paid every month" },
    { value: "year", label: "Yearly", description: "Paid once a year" },
  ]}
  itemDescription="description"
  value={period}
  onChange={setPeriod}
  variant="card"
/>
```

## Properties

### `RadioGroup`

| Property | Type | Default | Meaning |
|---|---|---|---|
| `items` | `T[]` | required | The items, as objects |
| `itemValue` | `keyof T & string` | `value`, else `id` | The key of an item's value |
| `itemLabel` | `keyof T & string` | `label`, else `name`, else `title` | The key of an item's label |
| `itemDescription` | `keyof T & string` | `description` | The key of an item's description, shown under its label. An item without it has none; to show none where the items have the field, give `getItemDescription={() => null}` |
| `itemDisabled` | `keyof T & string` | `disabled` | The key of whether an item is disabled |
| `itemCount` | `keyof T & string` | — | The key of the number by the label: how many records the option has. `Count` draws it as a quiet figure at the end of the line: `node_modules/@verstat/ui/docs/components/count.md`. Not named, no number. A single `Radio` takes it as `count` |
| `getItemValue` | `(item: T) => RadioGroupValue` | — | Gets an item's value, in place of the key |
| `getItemLabel` | `(item: T) => ReactNode` | — | Renders an item's label, in place of the key |
| `getItemDescription` | `(item: T) => ReactNode` | — | Renders an item's description, in place of the key |
| `value` | `RadioGroupValue \| null` | — | The selected value, or `null`; `RadioGroupValue` is `string \| number` |
| `onChange` | `(value) => void` | — | Called with the chosen value, of the type of the state in `value`, or with `null` when the choice is reset, by `clearable` |
| `clearable` | `boolean` | `false` | A second click on the selected option resets the choice to `null` |
| `name` | `string` | generated | The HTML name of the radio buttons |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | A column, or a row that wraps |
| `variant` | `"default" \| "card"` | `"default"` | A list or cards |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The size of the radio buttons |
| `disabled` | `boolean` | `false` | Disables the whole group |
| `className` | `string` | — | Classes of the group |
| `id` | `string` | generated | The id of the group |
| `label` | `string` | — | The label of the field |
| `required` | `boolean` | — | Marks the field as required |
| `helperText` | `string` | — | A hint under the field |
| `errorMessage` | `string \| string[]` | — | The text of an error; its presence is the error state |
| `fullWidth` | `boolean` | `true` | Stretches the field to the width of its container |
| `containerClassName` | `string` | — | Classes of the field's wrapper |

The group wraps itself in `FormField` when it has a `label`, a `helperText` or an `errorMessage`; `required`, `fullWidth` and `containerClassName` act in that wrapper. Inside a `FormField`, its own or a parent's, the group takes its id, its hint and its disabled state from it.

### `Radio`

The part the group is built of: one option with its label. It keeps no choice of its own: `checked` comes from outside, and whoever renders the options makes them exclusive. In a form, use `RadioGroup`.

| Property | Type | Default | Meaning |
|---|---|---|---|
| `label` | `ReactNode` | — | The label |
| `description` | `ReactNode` | — | An explanation under the label |
| `count` | `number` | — | A number by the label, a quiet figure at the end of the line |
| `variant` | `"default" \| "card"` | `"default"` | A line of a list, or a card |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The size of the circle |
| `checked` | `boolean` | `false` | Whether the option is selected |
| `disabled` | `boolean` | `false` | Disables the option |
| `onClick` | `MouseEventHandler<HTMLLabelElement>` | — | A click on the wrapping `label`, not on the `<input>` itself |
| `containerClassName` | `string` | — | Classes of the wrapping `label` |
| `className` | `string` | — | Classes of the circle itself |

The other properties are the native attributes of `<input type="radio">`, except `onClick`.

## Variants

- `variant="default"` — a line of a list; `variant="card"` — a clickable card.
- `orientation` of a group: `"vertical"`, a column; `"horizontal"`, a row that wraps onto the next lines.
- `size`: `sm`, `md` and `lg` — a circle of 16, 20 and 24 px, with a label to match.

## Behavior

- `onClick` of a `Radio` is called once per press. The browser forwards a click on the `label` to the `<input>`, and the forwarded click bubbles back up: the component swallows it. A press from the keyboard is born on the `<input>` and reaches the handler the same way, in one call.
- A disabled option fades its circle alone: the words stay readable, and a chosen one stays chosen.
- The group is an element with `role="radiogroup"`, described by the hint of its field; its radio buttons share one `name`.
