---
type: component
description: DateTimePicker — the field of an exact moment, an IsoDateTime, chosen as a date and a time of day on the wall clock of the tenant's time zone and given out in UTC, with a calendar and the columns of the time in one panel, the step of the minutes down to one, a draft that changes the value only on "Apply", and FormField built in. Read before you put a moment into a form, such as the moment of an event.
---

# DateTimePicker

The field of an exact moment: an `IsoDateTime`. A person chooses a date and a time of day on the wall clock of the tenant's time zone; the field gives out the moment in UTC.

- **It takes any form of the record of a moment** — UTC or with an offset, which are one moment — and gives out the canonical UTC form, such as `"2026-07-23T11:30:00.000Z"`. The time zone takes part in computing the moment from the wall clock chosen, not in the way it is written; showing the moment in the tenant's hours is the formatter's work.
- **The time zone** is the property `timeZone`, such as `"Europe/Kyiv"`, or the one of `DateFormatterProvider`; where neither is set, the device's. The whole field is in it: its text, the hours of its panel, the day its calendar marks as today and the month it opens on.
- In the layout of a desktop the panel opens in a Radix `Popover`, in that of a phone in a `BottomSheet`, by the layout mode of the environment, so the field needs an `EnvironmentProvider` above it: `node_modules/@verstat/ui/docs/components/picker-wrapper.md`.
- The choice of the date and the time lives in a draft until "Apply".

## Examples

```tsx
import { DateTimePicker } from "@verstat/ui";
import { type IsoDateTime, toIsoDateTime } from "@verstat/values";
import { useState } from "react";

export function StartsAtField() {
  const [moment, setMoment] = useState<IsoDateTime | null>(
    toIsoDateTime("2026-07-23T11:30:00.000Z"),
  );

  return (
    <DateTimePicker
      label="Starts at"
      value={moment}
      onChange={setMoment}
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
| `value` | `IsoDateTime \| null` | — | The selected moment |
| `onChange` | `(value: IsoDateTime \| null) => void` | — | Called on "Apply" with the moment, `null` if no date is chosen, and on the cross with `null`; in the variant `"inline"`, on each choice of a date or a time once a date is chosen |
| `timeZone` | `string` | the zone of `DateFormatterProvider` | The IANA time zone of the wall clock, of the text of the field and of the calendar's today |
| `minDate` | `IsoDateTime \| null` | — | The earliest moment: its day in the zone of the field and the days after it can be chosen |
| `maxDate` | `IsoDateTime \| null` | — | The latest moment: its day in the zone of the field and the days before it can be chosen |
| `disabledDates` | `(date: Date) => boolean` | — | Disables more days by a function of its own |
| `minuteStep` | `1 \| 5 \| 10 \| 15 \| 30` | `15` | The step of the minutes. `1` means any minute, for a time recorded as it happened rather than scheduled: rounding an event at 14:37 to five minutes already distorts the record |
| `clearable` | `boolean` | `false` | A cross in the field, while there is a value and the field isn't disabled, that clears it to `null` |
| `placeholder` | `string` | `ui:dateTimePicker.placeholder` | The text of the empty field |
| `timePickerLabel` | `string` | `ui:dateTimePicker.time` | The title of the block of the time |
| `variant` | `"input" \| "inline"` | `"input"` | `"input"` is a field that opens the panel; `"inline"` is the bare panel, which gives out each choice at once |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The size of the field |
| `className` | `string` | — | More classes of the field |

`ui:` names a key of the kit's dictionary. The title of the panel is `ui:dateTimePicker.placeholder` too.

## Behavior

- The panel holds the calendar of the date and the columns of the time side by side from the width `sm`, 640 px, and one under the other below it. The columns are `TimePicker` in its variant `"inline"`: `node_modules/@verstat/ui/docs/components/time-picker.md`.
- The calendar opens on the month of the selected moment, not on today's: the panel mounts anew on every opening. With no value, it opens on the month of today in the time zone of the field.
- With no value, the draft of the time is 09:00.
- `minDate` and `maxDate` limit the days, not the time within a day: a day is the calendar day of the moment in the time zone of the field — `timeZone`, or the zone of `DateFormatterProvider` — as the day of its value is, and goes to the calendar as a disabled day and as an edge of its range. It used to be taken in the time zone of the device: near midnight, where the two zones are on different days, the field disabled the day its bound allows, or allowed the day after it.
