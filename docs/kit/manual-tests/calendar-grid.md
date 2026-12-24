---
type: guide
description: The checklist of manual testing of CalendarGrid on its stand — the overlay of months and years, the edges of a range, the "Today" button, the language and the first day of the week, swipes, the day of today on a device in another time zone. Read before changing CalendarGrid, or when checking it by hand.
---

# CalendarGrid — the checklist of manual testing

The component: [CalendarGrid](../../../packages/ui/docs/components/calendar-grid.md).

**This checklist carries** `DatePicker`, `DateTimePicker` and `DateTimeRangePicker`: they draw the same grid. A change of `CalendarGrid` needs a run of all four.

**What is not here:** the arithmetic of the bounds — which month is blocked, where the active month is brought to, where a page of years starts. It can be computed, and is covered by the unit tests of [calendar-bounds.test.ts](../../../packages/ui/src/primitives/pickers/CalendarGrid/calendar-bounds.test.ts). Here is only what lives in the DOM and in the behavior of the panel.

**The stand:** the page `/kit/dates/calendar-grid` of the framework's site. The cases of the edges, 9 to 13, need a field of a date with `maxDate` today and no lower bound, as a field of a date of birth has. The cases were written on August 16, 2026, with `maxDate` that day: on another day, read August 2026 as the month of today, and September to December as the months after it. The words of the interface are quoted as the kit writes them in Ukrainian, the language the cases were written in.

| # | What to do | What must happen |
|---|---|---|
| 1 | Open an empty field of a date | The calendar on the current month, today's number circled |
| 2 | Press the caption «Серпень 2026 р.», its «р.» written small | The overlay with a grid of 12 months opens, the current one highlighted |
| 3 | In the overlay, press the year | A grid of 12 years opens, the page labeled with its range («2016–2027») |
| 4 | Turn the grid of years back to 1992–2003 and choose 1993 | Back to the grid of months, the caption «1993» |
| 5 | Choose a month in the overlay | The overlay closes, the calendar shows the month chosen, the caption with its arrows in place |
| 6 | Press «Назад до календаря» ("Back to calendar") | The overlay closes without a change of the month; the next opening starts **with the months**, not with the grid of years |
| 7 | Press «Сьогодні» ("Today") | The calendar comes back to the current month, the date is selected |
| 8 | On the page of `CalendarGrid`, turn on «disabled (сьогодні й пізніше закрито)» and press «Сьогодні» | The button is off, today's number is grey, the value doesn't change |
| 9 | Go with the arrow «›» to August 2026 | The arrow "forward" goes out, "back" is active |
| 10 | Open the overlay of months on 2026 | вересень–грудень greyed, січень–серпень available, the arrow "forward" of the year greyed |
| 11 | Press the greyed «Вер.» | **Nothing happens:** the overlay stays open, the month doesn't change |
| 12 | After case 11, choose an available month («Трав.») | The month changes, **the caption keeps both arrows and the button of choosing the month** |
| 13 | Open the grid of years on the page 2016–2027 | 2027 greyed, 2026 available, the arrow "forward" of the page greyed |
| 14 | Switch the language to English and open the calendar | The names of the months and the weekdays in English, but **the week still starts on Monday** (`Mon Tue Wed…`) |
| 15 | On a narrow screen (the viewport of a phone), swipe the grid left and right | The month turns (left: the next, right: the previous), the swipe doesn't select the day under the finger, at an edge of the range the turning stops |
| 16 | Set the time zone of the device to one where it is another day than in Kyiv, the zone of the site, reload the page and open the calendar | Today's number is the day **in Kyiv**, not on the device, and «Сьогодні» selects the same day |

> ⚠️ **How to check case 11.** Open the panel and the overlay with a **real click**, not with `element.click()` from the console. A synthetic click doesn't move the focus the way a mouse does: the panel stays without the focus, the modal of the form keeps it, and the first click on something unfocusable inside the panel — a disabled button has `pointer-events: none`, so the grid under it becomes the target — looks to the popover like the focus leaving it, and the panel closes. This is the behavior **of the tool, not of the product**: with the same scenario on a real mouse the panel stays open. Checked by three runs in a row after a false alarm in a report.

> ⚠️ **How to check case 15.** A tool of dragging **doesn't finish** the gesture: only `touchstart` reaches the page, and `touchend` doesn't come at all — hence a timeout and a false "the swipe doesn't work" in the first run. Send the gesture by events, and aim at **the root of the calendar**, not at the wrapper of the sheet: `data-vaul-no-drag` is on both, and the handler only on the inner one (`[data-vaul-no-drag].select-none`). The threshold is 40 px across, with `|dx| > |dy|`.

> **How to check case 16.** There is no need to wait for midnight: in the afternoon by Kyiv it is already tomorrow in `Pacific/Kiritimati`, and in the morning it is still yesterday in `Pacific/Pago_Pago`. A browser on a Chromium engine sets the zone of the device for one tab, in the panel Sensors of its tools for developers.

## Where the cases came from

- **Case 2** — the caption read «Серпень 2026 Р.»: a class of CSS raised the first letter of every word. The words of the grid are written by a function now, held by a unit test in several languages.
- **Cases 3 and 4** — there was no grid of years at all: a date of birth in 1990 took 36 presses of the arrow.
- **Cases 10 to 12** — three breakages in a row: the months weren't blocked; a click on a forbidden month led the active month to a September that isn't drawn, and the caption lost all its controls.
- **Case 6** — the view of the grid of years stayed on at the next opening.
- **Cases 9 and 13** — the arrows led into a range where everything is grey.
- **Case 8** — found when the stand moved to the framework's site: «Сьогодні» selected the day past the edges and the disabled days; in a form that saves a choice at once, such a value went to the server.
- **Case 14** — found by the very first run: the week of the English locale of date-fns starts on Sunday, and switching the language shifted the layout. The first day of the week is a property of the country, not of the language; the rule can be computed, and a unit test repeats it in [CalendarGrid.test.tsx](../../../packages/ui/src/primitives/pickers/CalendarGrid/CalendarGrid.test.tsx).
- **Case 16** — the grid took today from the device: near midnight it marked and selected a day that hadn't come yet for the tenant, or one that was over. The unit tests are in [calendar-today.test.tsx](../../../packages/ui/src/primitives/pickers/CalendarGrid/calendar-today.test.tsx).
