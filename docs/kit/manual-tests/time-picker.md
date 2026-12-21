---
type: guide
description: The checklist of manual testing of TimePicker on its stand — the columns of the hours and the minutes, the step of the minutes down to one, the selected time in view. Read before changing TimePicker, or when checking it by hand.
---

# TimePicker — the checklist of manual testing

The component: [TimePicker](../../../packages/ui/docs/components/time-picker.md).

**This checklist carries** `DateTimePicker` and `DateTimeRangePicker`.

**The stand:** the page `/kit/choice/time-picker` of the framework's site.

| # | What to do | What must happen |
|---|---|---|
| 1 | Open the list of the hours and the minutes | The hours 00–23, the minutes by the step of `minuteStep` |
| 2 | Set `minuteStep: 1` | The minutes go one by one, and the list scrolls to 59 |
| 3 | Choose a time and open the list again | The hour and the minute chosen are highlighted and visible without scrolling |

## Where the cases came from

- **Case 2** — the type of `minuteStep` didn't allow `1` at all, until a field of the moment of an event needed it.
