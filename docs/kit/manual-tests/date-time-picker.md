---
type: guide
description: The checklist of manual testing of DateTimePicker on its stand — the date together with the time, the step of the minutes down to one, the time zone of a saved moment and of the text of the field. Read before changing DateTimePicker, or when checking it by hand.
---

# DateTimePicker — the checklist of manual testing

The component: [DateTimePicker](../../../packages/ui/docs/components/date-time-picker.md).

**It stands on** the checklists of [CalendarGrid](calendar-grid.md) and [TimePicker](time-picker.md). Below is only the link of the date with the time, and the time zone.

**The stand:** the page `/kit/dates/date-time-picker` of the framework's site. The cases need a field of the moment of an event with `minuteStep: 1`, in a form that saves the record to an API and reads it back (case 4).

| # | What to do | What must happen |
|---|---|---|
| 1 | Open an empty field | The calendar on the current month, the columns of the hours and the minutes visible |
| 2 | Open the list of the minutes | The minutes go **one by one** (00, 01, 02…), not by five |
| 3 | Choose a date and a time, apply | The field shows the date and the time; opening it again shows **the same month and the same time** |
| 4 | Save the record and read it back from the API | The same moment came back: the time entered is taken in the tenant's zone, not in UTC |
| 5 | Choose only a date, leaving the time alone | The time is set by itself to 09:00, and the field applies without an error |
| 6 | On the page `/values/dates`, choose another zone for the field of a moment, and open the field | The text of the field and the hours in its panel are the same, both in the zone chosen; the value in UTC doesn't change |

## Where the cases came from

- **Case 2** — the step of the minutes was fixed at 15: the exact time of an event couldn't be entered.
- **Case 3** — the same defect of `defaultMonth` as in `DatePicker`: [case 2 of the checklist of DatePicker](date-picker.md).
- **Case 4** — the moment is stored in UTC and entered in the tenant's zone; a mistake here is silent, and shows only a day later in another time zone.
- **Case 6** — a field given its own `timeZone` wrote its text in the zone of the provider, while its panel worked in its own.
