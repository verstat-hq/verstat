---
type: component
description: Switch, also TouchSwitch — a toggle switch of true, false and null, with the knob in the middle of the oval at null, its label on either side, a variant of a card, and FormField only for a hint or an error. Read before you put a switch of a setting into a form.
---

# Switch

`Switch`, with its alias `TouchSwitch`, is a toggle switch with a feel of touch, for a setting of two positions or of three. It lays out in a row, its label on the left and the switch on the right by default, and can return to `null`, with the knob right in the middle of the oval.

## Features

1. **Three states — `true`, `false` and `null`:**
   - `true`: the knob is moved to the right, and the track has the color `primary`;
   - `false`: the knob is moved to the left, and the track is neutral;
   - `null`: the knob stands **exactly in the middle of the oval**.
2. **`allowNull` and a `null` at the start:**
   - with `allowNull={false}`, the default, the state may start as `null`. The first click turns it to `true`, and from then on it switches `true` ↔ `false`, with no way back;
   - with `allowNull={true}`, the clicks may return it to `null`: `null` → `true` → `false` → `null`.
3. **The placement, `switchPosition`:**
   - `switchPosition="right"`, the default: the label on the left, the switch on the right;
   - `switchPosition="left"`: the switch on the left, the label on the right.
   The line takes the whole width around it, and begins and ends where the fields above and below it do. The highlight under a mouse goes 6 px past both edges, so a container that cuts off what goes past it, `overflow-hidden`, needs that much room at the sides.
4. **A card, `variant="card"`:** a clickable block with a border that lights up, at least 44 px high under a finger.

For a screen reader it is a checkbox of the role `switch`, and `null` is `aria-checked="mixed"`.

## Examples

### An ordinary switch of two positions

```tsx
import { Switch } from "@verstat/ui";
import { useState } from "react";

export function NotificationsToggle() {
  const [enabled, setEnabled] = useState<boolean | null>(true);

  return (
    <Switch
      label="Notifications"
      description="Get a message about every change"
      checked={enabled}
      onChange={setEnabled}
    />
  );
}
```

### A `null` at the start, the knob in the middle

```tsx
// The state null at the start — the knob in the middle of the oval
const [reminder, setReminder] = useState<boolean | null>(null);

<Switch
  label="Reminder"
  checked={reminder}
  onChange={setReminder}
  allowNull={false} // after the first choice it works as true/false
/>
```

### A card (`variant="card"`)

```tsx
<Switch
  label="Automatic calculation"
  description="Count the total again as soon as a record is closed"
  checked={autoCount}
  onChange={setAutoCount}
  variant="card"
/>
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `checked` / `value` | `boolean \| null` | `null` | The state of the switch; `value` is an alias of `checked`, and `checked` wins when both are given |
| `onChange` | `(checked: boolean \| null) => void` | — | Called with the next state |
| `allowNull` | `boolean` | `false` | Lets a click return the state to `null` |
| `switchPosition` | `"right" \| "left"` | `"right"` | Where the switch stands relative to the label |
| `variant` | `"default" \| "card"` | `"default"` | A row of a list, or a card |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The size of the switch |
| `label` | `string` | — | The text of the label |
| `description` | `ReactNode` | — | A description under the label |
| `disabled` | `boolean` | `false` | Disables the switch |
| `required` | `boolean` | `false` | The asterisk at the label, and `aria-required` on the field. Without `label` the asterisk has nowhere to stand |
| `helperText` / `errorMessage` | `string` / `string \| string[]` | — | A hint and an error under the switch — with them, it wraps itself in `FormField` |
| `containerClassName` | `string` | — | The classes of the outer element: the label, or, with a hint or an error, the wrapper `FormField`. They are set once |

The other standard attributes of `<input>` go to its hidden checkbox, except `size`, `onChange`, `value` and `checked`.
