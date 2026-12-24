---
type: component
description: TimePicker — the field of a time of day, a TimeString "HH:mm", with two columns of the hours and the minutes in a popover on a desktop and in a bottom sheet on a phone, the step of the minutes down to one, the selected hour and minute scrolled into view, a bare inline grid, and FormField built in. Read before you put a time of day into a form.
---

# TimePicker

The field of a time of day: a `TimeString`, such as `"15:30"`. It takes and gives that type only.

- It works as a field of its own (`variant="input"`), with the icon of a clock and a cross that clears it, and as a bare grid of the hours and the minutes built into another control (`variant="inline"`), as `DateTimePicker` and `DateTimeRangePicker` use it.
- In the layout of a desktop the panel opens in a Radix `Popover`, in that of a phone in a `BottomSheet`, by the layout mode of the environment, so the field needs an `EnvironmentProvider` above it: `node_modules/@verstat/ui/docs/components/picker-wrapper.md`.
- The field shows the time by `useDateFormatter`, as it is: a time of day has no time zone.

## Examples

```tsx
import { TimePicker } from "@verstat/ui";
import { type TimeString, toTimeString } from "@verstat/values";
import { useState } from "react";

export function StartTimeField() {
  const [time, setTime] = useState<TimeString | null>(toTimeString("14:30"));

  return (
    <TimePicker
      label="Time"
      helperText="Choose a convenient time"
      value={time}
      onChange={setTime}
      minuteStep={15}
      clearable
    />
  );
}
```

## Properties

It takes the properties of `FormField` — `label`, `helperText`, `errorMessage`, `required`, `disabled`, `fullWidth`, `containerClassName` and `id` — and wraps itself in `FormField` when it has a `label`, a `helperText`, an `errorMessage` or a `containerClassName`. `id` is the id of its field, so that a label of the form, `<label htmlFor>`, points at it; `fullWidth`, `true` by default, stretches the field and its container to the width around them; `containerClassName` goes to the container. In the variant `"inline"` there is no field, and the three don't act.

| Property | Type | Default | Meaning |
|---|---|---|---|
| `value` | `TimeString \| null` | — | The selected time |
| `onChange` | `(value: TimeString \| null) => void` | — | Called on "Apply" with the time, and on the cross with `null`; in the variant `"inline"`, on each tap |
| `minuteStep` | `1 \| 5 \| 10 \| 15 \| 30` | `5` | The step of the minutes in their column. `1` is any minute, for a time recorded as it happened rather than scheduled |
| `clearable` | `boolean` | `false` | A cross in the field, while there is a value and the field isn't disabled, that clears it to `null` |
| `placeholder` | `string` | `"00:00"` | The text of the empty field |
| `variant` | `"input" \| "inline"` | `"input"` | `"input"` is a field that opens the panel; `"inline"` is the bare grid, which gives out each tap at once |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The size of the field |
| `className` | `string` | — | More classes of the field |

The title of the panel is the kit's `ui:timePicker.placeholder`; `ui:` names a key of the kit's dictionary.

## Behavior

- The hours go from 00 to 23; the minutes from 00 by `minuteStep`. A minute of the value that is not a multiple of the step, such as 23:59 at the bound of a period, is added to its column as an item of its own: otherwise the column would look empty, though a value is chosen.
- On opening, the selected hour and minute are brought to the middle of their columns. The columns themselves scroll, not through `scrollIntoView`, which drags every ancestor along and jerks the page under the popover; a second pass follows the animation of the panel, while the sizes of the columns are not final yet.
- With no value, the draft is 09:00.
- In the variant `"inline"` the grid shows the value it is given, and every tap gives out the new time at once: there is no "Apply".
