---
"@verstat/ui": patch
---

A disabled picker of a date, a time or a duration can't be cleared or opened.

**What changes.** With `clearable`, `DatePicker`, `TimePicker`, `DateTimePicker` and `DurationPicker` showed the cross in a disabled field, and it cleared the value; in the layout of a phone a press beside the text could open the panel too. Now there is no cross in a disabled field, and no panel. It is the same for a picker inside a `FormField` with `disabled`, `DateTimeRangePicker` included.

**Where to find it.** Nowhere: the components do it.

**What to do.** Nothing.

**How to check.** Open a form with a disabled date: it has no cross, and a press on it does nothing.
