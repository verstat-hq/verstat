---
"@verstat/ui": patch
---

The fields of the time in the panel of `DateTimeRangePicker` show the whole time on a phone: "23:59", not "23:5".

**What changes.** On a phone the text of a field is 16 px, and the time in the head of the panel lost its last digit. In the four fields of the head, the dates and the times, the text now stands 4 px nearer to its icons: the time is whole, and so is a long date, such as «20 жовт. 2026 р.», on a screen from 360 px. The fields of the time keep their width. On a desktop the text moves by the same 4 px, and the panel is up to 16 px narrower. No other field changes, and no property.

**Where to find it.** An application with `DateTimeRangePicker`. A workaround of its own, if it has one: search its CSS for the fields of the panel, such as `[role="dialog"] input`.

**What to do.** Remove such a workaround. If there is none, nothing.

**How to check.** In the browser, at a width of 375 px, open a `DateTimeRangePicker` with a value whose end is 23:59: both times are seen to the last digit.
