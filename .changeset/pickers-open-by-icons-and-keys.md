---
"@verstat/ui": patch
---

The pickers open by a press anywhere on the field, and from the keyboard.

**What changes.** On a desktop, `DatePicker`, `TimePicker`, `DateTimePicker`, `DateTimeRangePicker` and `DurationPicker` opened only by a press on the text of the field.

- A press on the icon and on the arrow opens the panel too, and a second one closes it. The cross still only clears the value.
- With the focus on the field, `Enter`, `Space` and the arrow down open the panel, in both layouts. `Enter` on such a field no longer sends the form around it.
- `PickerWrapper` does it, so a picker of the application's own on it, with a read-only field for a trigger, gets the same.

**Where to find it.** Code that made up for it: search for `<PickerWrapper`, and for `onKeyDown` or `onClick` on its `trigger` or on the icons of the field.

**What to do.** Take such handlers away: two owners of the opening cancel each other. If there are none: nothing.

**How to check.** On a desktop, press the calendar in a field of a date: the panel opens; press it again: it closes. Then reach the field by Tab, press `Enter`, choose a day and "Apply" with the keyboard alone: the focus is on the field again, and the form isn't sent.
