---
type: guide
description: The checklist of manual testing of DatePicker on its stand — the trigger, the draft and "Apply", the month the panel opens on, the latest date, a picker inside the modal of a form. Read before changing DatePicker, or when checking it by hand.
---

# DatePicker — the checklist of manual testing

The component: [DatePicker](../../../packages/ui/docs/components/date-picker.md).

**It stands on** the checklist of [CalendarGrid](calendar-grid.md): all the navigation of the grid, the edges and the overlay of months and years are checked there and not repeated here. Below is only its own: the trigger, the draft, and the link of the value with the panel.

**The stand:** the page `/kit/dates/date-picker` of the framework's site. The cases need a field of a date of birth: a field of a date with `maxDate` today and no lower bound (case 6), inside a form in a modal (cases 7 and 8). The words of the interface are quoted as the kit writes them in Ukrainian, the language the cases were written in.

| # | What to do | What must happen |
|---|---|---|
| 1 | Choose 16.07.1993 and press «Застосувати» ("Apply") | The field shows «16 лип. 1993 р.», the panel is closed |
| 2 | **Without closing the form**, open the picker again | The calendar shows **липень 1993 р.**, the 16th highlighted — not the current month |
| 3 | Choose another day and press «Скинути» ("Reset") | The draft goes back to the saved value: the highlight is on the former date again, the field doesn't change. Clearing is the cross (case 5), not «Скинути» |
| 4 | Choose a day, but close the panel past the buttons (a click outside, `Esc`) | The value in the field **didn't change**: the draft applies only on «Застосувати» |
| 5 | With the field filled, press the cross that clears it | The value is removed, the next opening is on the current month |
| 6 | Open the field with `maxDate` today and click a date in the future | The day is muted and can't be chosen, the value is as before |
| 7 | Open the picker inside the modal of a form and turn the list with the wheel | The panel scrolls, the page under the modal doesn't |
| 8 | Open the picker **inside a form** and press `Esc`; open it again and press beside the window | **Only the panel** closes; the form stays open, and what was entered isn't lost |

## Where the cases came from

- **Case 2** — the panel mounts anew on every opening, and it wasn't given the month: a field with a date in 1993 opened the calendar on the current month.
- **Case 6** — dates of birth in the future were forbidden.
- **Case 7** — the portal of the panel inside a modal: when the panel misses the modal, its list looks scrollable but doesn't scroll.
- **Case 8** — the form is `persistent` on purpose, so as not to close by accident, and it swallowed `Esc` whole: the key did nothing, and the calendar could be left only with the mouse.
- **Case 3** — its wording was corrected after the very first run: the case asked for a clearing, while «Скинути» brings back the draft. The mistake was in the checklist, not in the component.
