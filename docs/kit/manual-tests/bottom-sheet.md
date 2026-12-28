---
type: guide
description: The checklist of manual testing of BottomSheet that a form or another caller leaves open after a swipe — the sheet that comes back to its place under a question, a short and a long swipe, a sheet with a field and the keyboard of a phone, and a search in it. Read before changing packages/ui/src/primitives/feedback/BottomSheet/, updating vaul, or when checking a sheet by hand.
---

# BottomSheet — the checklist of manual testing

The component: [BottomSheet](../../../packages/ui/docs/components/bottom-sheet.md). Why it is as it is: [0077](../../decisions/0077-small-choices-in-components.md).

**The stand:** the framework's site, the page `/forms/form`, with a form that asks before it loses what was entered, and `/collection/live` for the filters. A phone, or its simulator: the gesture of a finger isn't that of a mouse.

| # | What we do | What should happen |
|---|---|---|
| 1 | Open the form, change nothing, swipe the sheet down by its handle | It closes |
| 2 | Open the form, change a field, swipe it down quickly | A question; the sheet under it is back in its place, whole, with its backdrop as dark as before |
| 3 | Case 2, then "Back to the form", then swipe it down once more | The same question again, and what was typed is there |
| 4 | Case 2, then "Close" | Both leave, and the page scrolls |
| 5 | Drag the sheet down by a third and let it go slowly | It goes back, with no question |
| 6 | The filters of a phone, a filter with more than ten options: press its search and type | The keyboard is under the sheet, the field and the first options are in sight |

## Where the cases came from

- **Case 2:** vaul leaves a sheet where the finger let it go, as it takes the closing for done. The form stayed open with half of itself past the edge of the screen. Found on 2026-12-28 in the emulation of a phone; a unit test holds the way back, and not the look of it.
- **Case 6:** iOS moves the page by itself when the keyboard opens.
