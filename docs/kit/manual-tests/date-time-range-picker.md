---
type: guide
description: The checklist of manual testing of DateTimeRangePicker on its stand — the two edges and the order between them, the time of each edge, the semantic periods and the layout of their list. Read before changing DateTimeRangePicker, or when checking it by hand.
---

# DateTimeRangePicker — the checklist of manual testing

The component: [DateTimeRangePicker](../../../packages/ui/docs/components/date-time-range-picker.md).

**It stands on** the checklists of [CalendarGrid](calendar-grid.md) and [TimePicker](time-picker.md). Below is only what the single pickers don't have: two edges and the order between them.

**The stand:** the page `/kit/dates/date-time-range-picker` of the framework's site. The words of the interface are quoted as the kit writes them in Ukrainian, the language the cases were written in.

| # | What to do | What must happen |
|---|---|---|
| 1 | Open an empty range | The calendar on the current month, both edges empty |
| 2 | Choose the start, then the end | The range highlighted whole, the days between the edges included |
| 3 | Choose the end **before** the start | The edges swap, or the second click becomes a new start — but the state "the end before the start" doesn't arise |
| 4 | Give each edge a time, then change the date of one of them | The time applies **to its own edge** (the other isn't touched); a change of the date starts a new range, but both times are kept. The value is the moment in the tenant's zone: 03:30 at UTC+3 is `00:30Z` |
| 5 | Open a filled range again | The calendar shows the month of **the start** of the range |
| 13 | On a phone 375 px wide, then on one of 360 px, open a range whose start or end is a day of October, such as «20 жовт. 2026 р.», till 23:59 | The dates and the times in the four fields over the calendar are whole, to the last digit and to «р.» |

## Semantic periods

The stand's example «Семантичні періоди» ("Semantic periods"), and its showcase with `periods` on.

| # | What to do | What must happen |
|---|---|---|
| 6 | Open the picker with `periods` at a width of 1280px and more, at 900px, and on a phone | From 1280px: a column left of the calendar, groups by units, the dates next to the names, each name on one line. At 900px: a row of chips over the fields, the panel as wide as before and not past the edge of the window. On a phone: a row of chips in the sheet |
| 7 | Choose «Минулий місяць» ("Last month"), press «Застосувати» ("Apply") | Before applying: the dates of the period in the fields (00:00 and 23:59) and in the calendar, the grid on the month of the period. After: the field shows «Минулий місяць · 01.09 – 30.09» (for the current date), and the value is the key `previous_month` |
| 8 | After choosing a period, click a day in the calendar, change a date or a time | The highlight of the period in the list goes; on «Застосувати» the value is a pair of dates, and the field shows the dates with the time |
| 9 | Open again a picker whose value is a key — such as «Цей тиждень» ("This week") on a phone or «Цей рік» ("This year") in the column | The period highlighted and scrolled into the visible part of the list; the calendar on the month of today |
| 10 | `maxRangeDays` = 31; separately, `maxDate` = today | With 31 days, no quarters and years in the list. With `maxDate`, no «Цей тиждень», «Цей місяць», «Цей квартал», «Цей рік» |
| 11 | The height of the window about 860px, the field in the upper third of the page | The column of periods doesn't stretch the panel: the buttons «Скинути» ("Reset") and «Застосувати» are visible, and a long list scrolls inside the column |
| 12 | Switch the language to English | The names of the periods in English; "This week" still from Monday, as the grid of the calendar is |

## Where the cases came from

- **Case 5** — the only one of the three pickers that had `defaultMonth` from the start; the case guards that it isn't lost in an edit.
- **Case 3** — the order of the edges is held by the draft (`range-draft`), and this is the only place where it is checked by hand.
- **Cases 6 and 11** — found at the first check on a stand: the row of chips on a narrow desktop stretched the popover to about 1680px, and the column of 14 periods stretched the panel below the edge of the window, so «Застосувати» couldn't be pressed.
- **Case 13** — in an application of a product, at 375 px, the times read "00:0" and "23:5": the text of a field on a phone is 16 px, and "23:59" takes 42 px of a room of 38. The longest date in Ukrainian, 124 px, was cut at 360 px too. Measured after the fix in Chrome and in the simulator of an iPhone 17 Pro. On a screen of 320 px the date is still cut.
- **Case 12** — in the reference implementation the kit was compared with, the start of the week depended on the language of the interface; here it is fixed explicitly, by `WEEK_STARTS_ON` of `@verstat/values`.
