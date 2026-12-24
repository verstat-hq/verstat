---
type: component
description: DurationPicker — the field of a duration, an ISO 8601 IsoDuration such as "PT1H30M", given out in its canonical form, with quick chips of presets and two columns of the hours and the minutes in a popover on a desktop and in a bottom sheet on a phone, the bounds and the step of the minutes, the duration written by Intl in the language of the interface, and FormField built in. Read before you put a duration into a form.
---

# DurationPicker

The field of a duration: an `IsoDuration`, an ISO 8601 duration such as `"PT1H30M"` or `"PT45M"`.

- **The type of the domain:** it takes and gives an `IsoDuration`. The control and the value of the form speak one language, so there is no adapter of conversion at the border of the control. What goes out is always **the canonical form**, `PT[nH][nM][nS]`: the diff of a form depends on it.
- **The minutes are the control's own business:** both columns of the choice are marked in minutes, but they don't go out of it.
- **Quick chips of presets:** 30 and 45 minutes, 1, 1.5, 2 and 3 hours, labeled with the units of the language of the interface, such as «30 хв» and «1.5 год» in Ukrainian, "30 min" and "1.5 hr" in English.
- **Two columns:** the hours, from 0 to the whole hours of `maxMinutes` and no more than 12, and the minutes, from 0 by `minuteStep`.
- **The text of the field** is written by `formatDurationHuman` of `@verstat/values`, by `Intl.DurationFormat` in the language of the interface: «1 год і 30 хв» in Ukrainian, "1 hr, 30 min" in English. The language is that of `DateFormatterProvider`, or of i18n without it.
- In the layout of a desktop the panel opens in a Radix `Popover`, in that of a phone in a `BottomSheet`, by the layout mode of the environment, so the field needs an `EnvironmentProvider` above it: `node_modules/@verstat/ui/docs/components/picker-wrapper.md`.

## Examples

```tsx
import { DurationPicker } from "@verstat/ui";
import { type IsoDuration, toIsoDuration } from "@verstat/values";
import { useState } from "react";

export function DurationField() {
  const [duration, setDuration] = useState<IsoDuration | null>(toIsoDuration("PT1H30M"));

  return (
    <DurationPicker
      label="Duration"
      helperText="About how long it takes"
      value={duration}
      onChange={setDuration}
      minuteStep={15}
      clearable
    />
  );
}
```

## Properties

It takes the properties of `FormField` — `label`, `helperText`, `errorMessage`, `required`, `disabled`, `fullWidth`, `containerClassName` and `id` — and wraps itself in `FormField` when it has a `label`, a `helperText`, an `errorMessage` or a `containerClassName`. `id` is the id of its field, so that a label of the form, `<label htmlFor>`, points at it; `fullWidth`, `true` by default, stretches the field and its container to the width around them; `containerClassName` goes to the container.

| Property | Type | Default | Meaning |
|---|---|---|---|
| `value` | `IsoDuration \| null` | — | The duration |
| `onChange` | `(value: IsoDuration \| null) => void` | — | Called on "Apply" with the duration in its canonical form, and on the cross with `null` |
| `minMinutes` | `number` | `5` | The shortest duration, in minutes: a choice in the columns doesn't go below it |
| `maxMinutes` | `number` | `480` | The longest duration, in minutes, 8 hours: a choice in the columns doesn't go above it, and the column of the hours ends at it |
| `minuteStep` | `1 \| 5 \| 10 \| 15 \| 30` | `15` | The step of the column of the minutes |
| `presets` | `{ label: string; minutes: number }[]` | 30, 45, 60, 90, 120 and 180 minutes | The quick chips; an empty array shows none |
| `clearable` | `boolean` | `false` | A cross in the field, while there is a value and the field isn't disabled, that clears it to `null` |
| `placeholder` | `string` | `ui:durationPicker.placeholder` | The text of the empty field |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The size of the field |
| `className` | `string` | — | More classes of the field |

`ui:` names a key of the kit's dictionary. The title of the panel is `ui:durationPicker.placeholder` too.

## Behavior

- The draft starts at the value, or at 60 minutes when there is none; a chip or a choice in a column changes only the draft, and the value changes on "Apply".
- On opening, the selected hour and minute are scrolled to the middle of their columns, by `scrollIntoView` where the browser has it and by the scroll of the column otherwise.
- A zero duration shows as an empty field, like no value at all.
