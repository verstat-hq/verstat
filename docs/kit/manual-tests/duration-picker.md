---
type: guide
description: The checklist of manual testing of DurationPicker on its stand — the text of a duration, the step of the minutes down to one, a zero duration. Read before changing DurationPicker, or when checking it by hand.
---

# DurationPicker — the checklist of manual testing

The component: [DurationPicker](../../../packages/ui/docs/components/duration-picker.md).

**It stands on no other checklist, and no other stands on it:** a duration is not a moment, and has no calendar. It has no consumer in a product yet either.

**The stand:** the page `/kit/choice/duration-picker` of the framework's site. The words of the interface are quoted as the kit writes them in Ukrainian.

| # | What to do | What must happen |
|---|---|---|
| 1 | Choose the hours and the minutes | The value shows as one line («1 год і 30 хв») |
| 2 | Set `minuteStep: 1` | The minutes go one by one |
| 3 | Choose a zero duration | Either the value isn't taken, or it shows as an explicit zero — but not as an empty line that can't be told from "not filled" |

## Where the cases came from

- **Case 3** — the border "zero against empty" of a duration was never checked; the case was written ahead of the first consumer, and at its first run it may turn out to be a defect.
