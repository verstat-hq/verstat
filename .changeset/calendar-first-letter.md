---
"@verstat/ui": patch
---

The caption of the calendar begins with a capital and keeps the rest small: «Листопад 2026 р.», not «Листопад 2026 Р.».

**What changes.** `CalendarGrid`, and with it `DatePicker`, `DateTimePicker` and `DateTimeRangePicker`, raised the first letter of every word of the caption by a style: «Листопад 2026 Р.» in Ukrainian, «Ноябрь 2026 Г.» in Russian, "Noviembre De 2026" in Spanish. Now only the first letter of the text is raised, by the rules of the language, in the caption, in the weekdays and in the months of the overlay. In Kazakh, where the caption begins with the year, it is «2026 ж. қараша», as `Intl` writes it.

The capital is in the text itself now, not in a style: a test reads «Липень 2025 р.» and «Січ.» where it read «липень 2025 р.» and «січ.», and so does a screen reader. The labels of the days don't change.

**Where to find it.** An application whose tests open a calendar and look for a month by its text, in a language that writes the months small, such as Ukrainian or Russian. Search the tests for the names of the months, and for `getByText`, `getByRole` and `:has-text` next to a year. A caption in English doesn't change.

**What to do.** In each such test write the name of the month with a capital. If there are none, nothing.

**How to check.** Run the tests that open a calendar. In the browser, in Ukrainian, open a field of a date: «р.» in the caption is small.
