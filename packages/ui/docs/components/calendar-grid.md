---
type: component
description: CalendarGrid — the grid of a calendar on react-day-picker 9, styled by the kit's tokens, with its own caption, the "Today" button, whose day is the one in the tenant's time zone, a quick choice of the month and the year, the edges of a range and swipes; its words written by Intl in any language, and the week from Monday. Read before you show a calendar, or change how the pickers of dates draw theirs.
---

# CalendarGrid

The grid of a calendar: a wrapper over `react-day-picker` 9, styled by the tokens of the kit. `DatePicker`, `DateTimePicker` and `DateTimeRangePicker` draw their calendars with it.

It takes its language and the time zone of its today from `DateFormatterProvider`; without the provider, the language is that of i18n, and the zone the device's. The provider: "Dates" in `node_modules/@verstat/ui/docs/ui.md`.

## Examples

```tsx
import { CalendarGrid } from "@verstat/ui";
import { useState } from "react";

export function SimpleCalendar() {
  const [selected, setSelected] = useState<Date | undefined>();

  return <CalendarGrid mode="single" selected={selected} onSelect={setSelected} />;
}
```

## Properties

It takes every property of `DayPickerProps` of `react-day-picker` 9 — `mode`, `selected`, `onSelect`, `disabled`, `defaultMonth` and the others — but `locale`, which is its own. The grid sets its `components` and `classNames` itself, and they are fixed: the consumer's properties are spread before the built-in ones, so the `components` and `classNames` passed don't act, and the caption with its arrows and the styles stay the grid's.

| Property | Type | Default | Meaning |
|---|---|---|---|
| `locale` | `string` | the language of `DateFormatterProvider` | The language of the grid, a code such as `"uk"`, `"en"` or `"kk"`. The property of `react-day-picker` with a locale object is taken out of the type |
| `showTodayButton` | `boolean` | `true` | The "Today" button under the grid |
| `className` | `string` | — | More classes of the container |
| `mode` | `"single" \| "range" \| "multiple"` | — | The mode of selection, as in `react-day-picker` |
| `selected` | `Date \| DateRange \| Date[]` | — | The selected day, range or days, by the mode |
| `onSelect` | `(value) => void` | — | Called with the new selection |
| `disabled` | `Matcher \| Matcher[]` | — | The disabled days, such as `(date: Date) => boolean` |
| `startMonth` | `Date` | — | The first month of the range: the overlay greys what is before it, and the arrows stop at it |
| `endMonth` | `Date` | — | The last month of the range: the overlay greys what is after it, and the arrows stop at it |
| `month` | `Date` | — | The month on display, controlled; kept inside the range |
| `onMonthChange` | `(month: Date) => void` | — | Called when the month on display changes |
| `today` | `Date` | today in the zone of `DateFormatterProvider` | The day the grid takes as today: marks, opens on and selects by the "Today" button |
| `timeZone` | `string` | — | The zone in which `react-day-picker` counts the cells: "Today, and the time zone", below |
| `numberOfMonths` | `number` | `1` | How many months are shown side by side |
| `showOutsideDays` | `boolean` | `true` | Shows the days of the neighboring months in the first and the last week |
| `weekStartsOn` | `0`–`6` | `1`, Monday | The first day of the week; a value given wins over the grid's |
| `formatters`, `labels` | as in `react-day-picker` | the grid's, by `Intl` | Go over the grid's own, one by one |
| `lang` | `string` | the language of the grid | The language of the root element, for screen readers |

## The language of the grid

The names of the months and the weekdays, the caption of a month, the months of the overlay and the labels for screen readers — the full date of a day, the weekdays, the month of the grid — are written by `Intl.DateTimeFormat` in the language of the grid. Any language code works: `Intl` writes every language the platform has data for, and the grid keeps no table of languages. A malformed code throws the `RangeError` of `Intl`. The words of the kit on the grid — the arrows, "Today", "Back to calendar", and "today" and "selected" in the label of a day — come from its dictionary `ui`, in the language of the interface.

What `Intl` writes, for example:

- the caption of a month, with the mark of the year in some languages: «Грудень 2026 р.» in Ukrainian, «Декабрь 2026 г.» in Russian, "December 2026" in English;
- the weekdays of the header, by their short names: "Mon Tue Wed" in English, «Пн Вт Ср» in Ukrainian;
- the short months of the overlay: «Бер.», «Вер.», «Лист.» in Ukrainian;
- the label of a day, the full date: "Monday, December 21, 2026", «понеділок, 21 грудня 2026 р.».

The first three begin with a capital, by the rules of the language: only the first letter of the text, so the mark of the year stays small, and a text that begins with a digit, such as «2026 ж. желтоқсан» in Kazakh, stays as `Intl` gives it. The labels for screen readers are as `Intl` gives them.

The label of today and of a selected day wraps its full date in the words of the kit, `ui:calendar.todayDate` and `ui:calendar.selectedDate`: "Today, Monday, December 21, 2026, selected", «Сьогодні, понеділок, 21 грудня 2026 р., обрано». In a grid without a mode, whose days are not buttons, the label of the cell of today has the first of them. The words of `react-day-picker` itself are English in every language, so the grid doesn't take them.

**The week starts on Monday in every language:** `WEEK_STARTS_ON` of `@verstat/values`. The first day of the week is a property of the country, not of the language: the semantic periods count the weeks by the same constant, and "this week" in their list matches the week of the grid. Taken from the language, the week of English would start on Sunday, and switching the language would shift the layout by a day.

## Today, and the time zone

**Today is the day in the zone of `DateFormatterProvider`,** not on the device: near midnight, where the two are on different days, the device's day hasn't come yet for the tenant, or is over. By that day the grid marks today, chooses the month it opens on when neither `month` nor `defaultMonth` is given, and works its "Today" button. Inside `DateTimePicker` and `DateTimeRangePicker`, it is the day in the zone of the picker. Where no zone is set, it is the day of the device. The property `today` of `react-day-picker` sets another day for all three.

**A cell of the grid is a calendar day, not a moment:** a `Date` at midnight in the time zone of the device, as `react-day-picker` counts, whose year, month and day are the ones on the cell. So a day goes to the grid and comes from it by its numbers, not as a moment, and the zone of the tenant doesn't move it. For the same reason, don't compare a cell with `new Date()` in `disabled`: compare the days, with today from `todayInZone(timeZone)` of `@verstat/values`.

**The property `timeZone` is `react-day-picker`'s,** for a consumer that keeps the days of the grid as moments of a zone: the cells are then midnights of that zone, and today, the edges, the arrows and the button are counted in it. The pickers of the kit don't use it, and a grid needs it for neither its today nor its words: the provider is enough. The grid writes the name of a day in the zone of its cells.

## The "Today" button

It turns to the current month, and in the mode `single` it also selects today — as the start of the day, the same value a cell of the grid gives. Which day that is: "Today, and the time zone", above. `showTodayButton={false}` hides it.

**In the mode `single` the button obeys the edges of the range and the disabled days, as a cell does.** When today is closed by the matcher `disabled`, or its month is beyond `startMonth` / `endMonth`, the button is off. It used to select the day past the grid and ask neither: in a field with edges, the day was selected past them, and where a choice is saved at once, it was saved. In the modes `range` and `multiple` the button only turns the months, and the disabled days don't concern it.

## A quick choice of the month and the year

The caption of the calendar is a button: it opens an overlay with a grid of months. The year in this overlay is **a button too**, and opens a grid of twelve years; in that view the arrows turn pages of twelve.

The second level appeared after a check on a real scenario: a date of birth in 1990 took **36 presses** of the "previous year" arrow, one per year. For a field filled in while a person waits, that is a failure of the mechanism, not an inconvenience.

The order stays the same — the year, then the month, then the day: choosing a year goes back to the months of the same overlay, not to the calendar, because without a month a year decides nothing yet. The next opening of the overlay starts with the months.

## The edges of the range in the overlay

A month and a year go grey when they are wholly beyond `startMonth` / `endMonth`; the arrows of the overlay go out when not a single available year is left beyond them. For a field with `maxDate` today this means: the months after the current one are unavailable, the next year is unavailable as a whole, and the current year itself can be chosen, as some of its months are still in the range.

**The edges come as properties of their own, not from `disabled`.** The matcher answers only the question "is this day disabled": it can't tell where the range ends, and the overlay needs the edges themselves. Without them it led into emptiness: a month opened, and every day in it was grey.

The active month is always inside the range: a month passed from outside, a swipe or a choice in the overlay beyond an edge is brought back to it.

`DatePicker` and `DateTimePicker` pass the edges themselves, from their `minDate` / `maxDate`: the consumer needs to do nothing.

## Swipes

On a touch screen a swipe of more than 40 px across, wider than it is tall, turns the month: to the left the next, to the right the previous. At an edge of the range the turning stops. The swipe sets no state when the finger touches the screen, so that it doesn't break the taps on the days.
