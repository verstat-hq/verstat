---
type: component
description: DatePicker — the field of a calendar date, a PlainDate "YYYY-MM-DD", with a calendar in a popover on a desktop and in a bottom sheet on a phone, a draft that changes the value only on "Apply", the earliest and the latest date, a cross that clears it, a bare inline grid, and FormField built in. Read before you put a date without a time into a form, such as a date of birth.
---

# DatePicker

The field of a calendar date: a `PlainDate`, `"YYYY-MM-DD"`, without a time and without a time zone, so a day doesn't move when the time zone changes.

- In the layout of a desktop the calendar opens in a Radix `Popover`, in that of a phone in a `BottomSheet`, by the layout mode of the environment, so the field needs an `EnvironmentProvider` above it: `node_modules/@verstat/ui/docs/components/picker-wrapper.md`.
- The field shows the date by `useDateFormatter`, in the language of the interface: «16 лип. 1993 р.» in Ukrainian, "Jul 16, 1993" in English.
- The day the calendar marks as today, and the month it opens on with no value, are those in the time zone of `DateFormatterProvider`, or of the device where none is set. The value has no zone.
- The choice lives in a draft: the value changes only on "Apply".
- The calendar is `CalendarGrid`: `node_modules/@verstat/ui/docs/components/calendar-grid.md`.

## Examples

```tsx
import { DatePicker, useDateFormatter } from "@verstat/ui";
import { type PlainDate, toPlainDate, todayInZone } from "@verstat/values";
import { useState } from "react";

export function DateOfBirthField() {
  const { timeZone } = useDateFormatter();
  const [date, setDate] = useState<PlainDate | null>(toPlainDate("1993-07-16"));

  return (
    <DatePicker
      label="Date of birth"
      value={date}
      onChange={setDate}
      maxDate={todayInZone(timeZone)}
      clearable
    />
  );
}
```

## Properties

It takes the properties of `FormField` — `label`, `helperText`, `errorMessage`, `required`, `disabled`, `fullWidth`, `containerClassName` and `id` — and wraps itself in `FormField` when it has a `label`, a `helperText`, an `errorMessage` or a `containerClassName`. `id` is the id of its field, so that a label of the form, `<label htmlFor>`, points at it; `fullWidth`, `true` by default, stretches the field and its container to the width around them; `containerClassName` goes to the container. In the variant `"inline"` there is no field, and the three don't act.

| Property | Type | Default | Meaning |
|---|---|---|---|
| `value` | `PlainDate \| null` | — | The selected date |
| `onChange` | `(value: PlainDate \| null) => void` | — | Called on "Apply" with the date of the draft, `null` if none is chosen, and on the cross with `null`; in the variant `"inline"`, on each choice |
| `minDate` | `PlainDate \| null` | — | The earliest date: the days before it are disabled, and the overlay of months and years greys what is wholly before it |
| `maxDate` | `PlainDate \| null` | — | The latest date: the days after it are disabled, and the overlay greys what is wholly after it |
| `disabledDates` | `(date: Date) => boolean` | — | Disables more days by a function of its own |
| `clearable` | `boolean` | `false` | A cross in the field, while there is a value and the field isn't disabled, that clears it to `null` |
| `placeholder` | `string` | `ui:datePicker.placeholder` | The text of the empty field |
| `variant` | `"input" \| "inline"` | `"input"` | `"input"` is a field that opens the calendar; `"inline"` is the bare calendar, which gives out each choice at once |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The size of the field |
| `className` | `string` | — | More classes of the field |

`ui:` names a key of the kit's dictionary. The title of the panel is `ui:datePicker.placeholder` too.

## Behavior

- The calendar opens on the month of the selected date, not on today's: the panel mounts anew on every opening, and without it a person who opened a field with a date of birth in 1993 landed thirty-three years away every time.
- "Reset" brings the draft back to the value the panel was opened with; closing the panel past the buttons — a click outside it, `Esc` — leaves the value as it was. Clearing is the cross, not "Reset".
- `minDate` and `maxDate` go to the calendar twice: as disabled days, and as the edges of its range, which the overlay of months and years needs.
- On a desktop the panel is drawn next to its field, not in a portal: inside a modal dialog it stays inside the dialog, and scrolls with the wheel. `Esc` closes only the panel, not the form around it.
