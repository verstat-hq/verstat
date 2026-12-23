---
type: layer
description: The pickers of @verstat/ui — CalendarGrid, DatePicker, DateTimePicker, DateTimeRangePicker, TimePicker, DurationPicker and PickerWrapper, the container they share — what each one chooses and gives, the time zone they work in, the provider of the environment they need, the draft that changes the value only on "Apply", and why a picker takes and gives only its own branded type. Read before you choose a picker for a field of a date, a time, a duration or a period, or before you change one.
---

# The pickers

The pickers choose values of time: a calendar date, an exact moment, a period between two moments, a time of day, a duration. Each takes and gives one branded type of `@verstat/values`, and `null` for no value.

| Component | Chooses | The value | Its document |
|---|---|---|---|
| `PickerWrapper` | nothing itself: the container of the others, a popover on a desktop and a bottom sheet on a phone, with one bar of "Reset" and "Apply" | — | `node_modules/@verstat/ui/docs/components/picker-wrapper.md` |
| `CalendarGrid` | the days of a calendar, on `react-day-picker` 9 | a `Date` of `react-day-picker`: a calendar cell | `node_modules/@verstat/ui/docs/components/calendar-grid.md` |
| `DatePicker` | a calendar date | `PlainDate`, `"YYYY-MM-DD"` | `node_modules/@verstat/ui/docs/components/date-picker.md` |
| `DateTimePicker` | an exact moment | `IsoDateTime`, given out in UTC | `node_modules/@verstat/ui/docs/components/date-time-picker.md` |
| `DateTimeRangePicker` | a period with the exact time of both bounds, or a semantic period such as "this week" | `[IsoDateTime, IsoDateTime]`, or the key of a `SemanticPeriod` | `node_modules/@verstat/ui/docs/components/date-time-range-picker.md` |
| `TimePicker` | a time of day | `TimeString`, `"HH:mm"` | `node_modules/@verstat/ui/docs/components/time-picker.md` |
| `DurationPicker` | a duration | `IsoDuration`, such as `"PT1H30M"` | `node_modules/@verstat/ui/docs/components/duration-picker.md` |

## Use

- **The time zone.** Every picker but `PickerWrapper` takes the time zone of the tenant and the language of the interface from `DateFormatterProvider`; where none is set, the zone is the device's, and the language is that of i18n. `DateTimePicker` and `DateTimeRangePicker` take a zone of their own too, `timeZone`. Everything in a picker is in the one zone that holds for it: the text of its field, the hours in its panel, the day its calendar marks as today and the month it opens on. The provider, and which zone counts: "Dates" in `node_modules/@verstat/ui/docs/ui.md`.
- **Under `EnvironmentProvider`.** `PickerWrapper`, and every picker in the variant `"input"`, which opens its panel through it, takes its form by the layout mode of the environment, `useLayoutMode()` — a popover in the layout of a desktop, a bottom sheet in that of a phone — and throws without the provider, as `AppShell` does; so does `DateTimeRangePicker` in either variant, which counts the months of its grid by the same mode. The provider: `node_modules/@verstat/ui/docs/environment.md`.
- **The language.** The names of the months and the weekdays, the dates in the fields and the units of a duration are written by `Intl` in the language of the provider, which is the language of i18n when the provider is given no `locale`; any language code works. The words of the kit — the placeholders, the buttons, the labels for screen readers — come from its dictionary `ui`. The week starts on Monday in every language.
- **A draft, then "Apply".** In the variant `"input"` a picker shows a read-only field, and its panel works on a draft: the value changes only on "Apply", "Reset" brings the draft back to the value the panel was opened with, and closing the panel past the buttons leaves the value as it was. The cross of `clearable` clears the value at once. The variant `"inline"` of `DatePicker`, `DateTimePicker`, `DateTimeRangePicker` and `TimePicker` is the bare panel without buttons: each choice is given out at once.
- **A field of a form.** A picker takes the properties of `FormField` and wraps itself in one when it has a `label`, a `helperText`, an `errorMessage` or a `containerClassName`; `required` then marks the label, and `disabled` turns the field off in any case. `id` is the id of its field, so that a label of the form points at it; `fullWidth` and `containerClassName` act on the field and its container, as in `Input`. `PickerWrapper` takes none of them: the container is around it, and the field is its trigger.

## Why it is built this way

### A picker takes and gives only its own branded type

`value`, `onChange`, `minDate` and `maxDate` of a picker take its branded type and `null`, never `| string`, `| number` or `| Date`.

Widening to `string` looks free, but it voids the branded types: the compiler stops catching exactly what the types were made for — a raw string of the wrong kind put in their place, `"2026-07-23"` instead of an `IsoDateTime`, a moment instead of a `PlainDate`. It was proven in practice: as soon as `| string | Date` was removed, the compiler found a real error inside the package — `DateTimeRangePicker` passed a `Date` to `minDate` of its nested `DatePicker`.

A value comes from a source without types, such as the input of a stand, `localStorage` or a URL? Brand it explicitly with its constructor of `@verstat/values`: `toPlainDate`, `toIsoDateTime`, `toTimeString`, `toIsoDuration`. A cast in one line at the source is better than a hole in the signature of a control.

### A moment is computed in the tenant's zone, and given out in UTC

`DateTimePicker` and `DateTimeRangePicker` show a moment on the wall clock of the tenant's time zone, or of the zone that holds in its place, and build the moment back from the wall clock chosen, in the same zone. The zone takes part in the computation, not in the record: they give out the canonical form `...Z`, because `...Z` and `...+03:00` are one moment, and one form of the record makes equal values compare equal. The formatter shows the moment in the tenant's hours.

### One container for every panel

Every picker opens its panel through `PickerWrapper`: a popover by the field in the layout of a desktop, a bottom sheet in that of a phone, and one bar of "Reset" and "Apply" in both. The pickers don't repeat the adaptivity, the closing on `Esc` inside a form, or the opening of the panel by the trigger: the wrapper keeps them in one place.
