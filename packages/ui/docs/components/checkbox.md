---
type: component
description: Checkbox and CheckboxGroup — a single checkbox, and a group of checkboxes for a multiple choice from a list of items, with FormField built in. Read before you show an option to turn on or off, or let a user pick several options at once.
---

# Checkbox and CheckboxGroup

`CheckboxGroup` is a group of checkboxes for picking several options from a list: the options of a setting, the parameters of a filter, the days of the week. `Checkbox` is one checkbox on its own: a consent, a mark in a row of a table, "select all".

## Examples

### A group

```tsx
import { CheckboxGroup, type CheckboxGroupValue } from "@verstat/ui";
import { useState } from "react";

const CHANNELS = [
  { id: "email", title: "Email", description: "A letter to the address of the account" },
  { id: "sms", title: "SMS", description: "A text message to the phone" },
  { id: "push", title: "Push", description: "A notification in the application" },
];

export function ChannelsPicker() {
  const [channels, setChannels] = useState<CheckboxGroupValue[]>(["email"]);

  return (
    <CheckboxGroup
      label="Notification channels"
      items={CHANNELS}
      itemValue="id"
      itemLabel="title"
      itemDescription="description"
      value={channels}
      onChange={setChannels}
    />
  );
}
```

### Cards

```tsx
<CheckboxGroup
  label="Extras"
  items={[
    { id: "gift-wrap", title: "Gift wrap" },
    { id: "express", title: "Express delivery" },
  ]}
  value={extras}
  onChange={setExtras}
  variant="card"
/>
```

### A single checkbox

The value is controlled: `checked` comes from outside, and the native `onChange` reports a change.

```tsx
import { Checkbox } from "@verstat/ui";

<Checkbox
  label="Show archived"
  checked={showArchived}
  onChange={(event) => setShowArchived(event.target.checked)}
/>
```

## Properties

### `CheckboxGroup`

| Property | Type | Default | Meaning |
|---|---|---|---|
| `items` | `T[]` | required | The items, as objects |
| `itemValue` | `keyof T & string` | `value`, else `id` | The key of an item's value |
| `itemLabel` | `keyof T & string` | `label`, else `name`, else `title` | The key of an item's label |
| `itemDescription` | `keyof T & string` | — | The key of an item's description, shown under its label. Not named, no description |
| `itemDisabled` | `keyof T & string` | `disabled` | The key of whether an item is disabled |
| `itemCount` | `keyof T & string` | — | The key of the number by the label: how many records the option has. `Count` draws it as a quiet figure at the end of the line: `node_modules/@verstat/ui/docs/components/count.md`. Not named, no number. A single `Checkbox` takes it as `count` |
| `getItemValue` | `(item: T) => CheckboxGroupValue` | — | Gets an item's value, in place of the key |
| `getItemLabel` | `(item: T) => ReactNode` | — | Renders an item's label, in place of the key |
| `getItemDescription` | `(item: T) => ReactNode` | — | Renders an item's description, in place of the key |
| `value` | `CheckboxGroupValue[]` | `[]` | The selected values; `CheckboxGroupValue` is `string \| number` |
| `onChange` | `(value: CheckboxGroupValue[]) => void` | — | Called with the new selection: `[]` when every mark is cleared |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | A column, or a row that wraps |
| `variant` | `"default" \| "card"` | `"default"` | A list or cards |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The size of the checkboxes |
| `disabled` | `boolean` | `false` | Disables the whole group |
| `className` | `string` | — | Classes of the group |
| `id` | `string` | generated | The id of the group |
| `aria-label` | `string` | — | The name for a screen reader where no `label` is seen, such as "Status" over a list. A visible `label` wins |
| `label` | `string` | — | The label of the field |
| `required` | `boolean` | — | Marks the field as required |
| `helperText` | `string` | — | A hint under the field |
| `errorMessage` | `string \| string[]` | — | The text of an error; its presence is the error state |
| `fullWidth` | `boolean` | `true` | Stretches the field to the width of its container |
| `containerClassName` | `string` | — | Classes of the field's wrapper |

The group wraps itself in `FormField` when it has a `label`, a `helperText` or an `errorMessage`; `required`, `fullWidth` and `containerClassName` act in that wrapper. Inside a `FormField`, its own or a parent's, the group takes its id, its hint and its disabled state from it.

### `Checkbox`

| Property | Type | Default | Meaning |
|---|---|---|---|
| `label` | `ReactNode` | — | The label |
| `description` | `ReactNode` | — | An explanation under the label |
| `count` | `number` | — | A number by the label, a quiet figure at the end of the line |
| `variant` | `"default" \| "card"` | `"default"` | A line of a list, or a card |
| `indeterminate` | `boolean` | `false` | A partial choice: a dash in the box in place of the check mark |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The size of the box |
| `checked` | `boolean` | `false` | Whether the box is checked |
| `disabled` | `boolean` | `false` | Disables the checkbox |
| `containerClassName` | `string` | — | Classes of the wrapping `label` |
| `className` | `string` | — | Classes of the box itself |

The other properties are the native attributes of `<input type="checkbox">`.

## Variants

- `variant="default"` — a line of a list; `variant="card"` — a clickable card.
- `orientation` of a group: `"vertical"`, a column; `"horizontal"`, a row that wraps onto the next lines.
- `size`: `sm`, `md` and `lg` — a box of 16, 20 and 24 px, with a label to match.

## Behavior

- `indeterminate` is not only a look: the same property is set on the `<input>` itself, so assistive technologies hear a partial state, not "checked" or "not checked".
- A disabled checkbox fades its box alone: the words stay readable, and what is checked stays checked.
- The group is an element with `role="group"`, described by the hint of its field.
