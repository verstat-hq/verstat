---
type: component
description: DateTimeRangePicker — the field of a period with the exact time of both bounds, a pair of IsoDateTime given out in UTC, or with periods on, the key of a semantic period such as "this week"; a panel of the fields of each bound over an always visible calendar of the range, the auto-swap of bounds chosen the wrong way round, the limit of the width of the window, and the hooks useDateTimeRangeText and useDateTimeRangeParts, which write the value where it is only shown. Read before you put a period into a form or a filter, or show one.
---

# DateTimeRangePicker

The field of **a period with the exact time of both bounds**: a pair of `IsoDateTime`, or, with `periods` on, the key of a semantic period.

- **A pair of `IsoDateTime`:** it takes `[start, end]` in **any** form of the record of a moment — `...Z` or with an offset, which are one moment — and gives them out in the canonical UTC form, such as `"2026-07-15T06:00:00.000Z"`. The time zone of the picker takes part in **computing** a moment from the wall clock chosen, not in the way it is written; showing it in the hours of a zone is the formatter's work.
- **A composition of ready controls:** the panel is four ordinary fields — a `DatePicker` and a `TimePicker` for each bound — each with its own popup panel and its own "Reset" and "Apply", and under them the calendar of the range, always visible. The panel has no modes.
- **Each field is responsible for its own value:** a field of a date edits only its date, a field of a time only its time; the other bound isn't touched.
- **The calendar of the range** lives by its usual cycle: a click sets the start, the next click the end, and after that the period starts anew. It never changes the time of the bounds.
- **The wall clock of the picker's zone:** a moment is built by `zonedWallTimeToUtc` of `@verstat/values` in the zone of the picker, with the switches of the clocks taken into account.
- **An auto-swap by layers:** **dates** chosen the wrong way round swap as dates, and the times stay in their fields — choosing `24 → 21` gives `21 09:00 → 24 18:30`, not mixed times. **Times** the wrong way round swap only within one day, where the end would otherwise be before the start.
- **The limit of the window:** `maxRangeDays` disables the days beyond the window — in the calendar from the start already chosen, in a field of a date from the opposite bound.
- **Adaptivity:** in the layout of a desktop a `Popover` with two months, in that of a phone a `BottomSheet` with one; the nested `DatePicker` and `TimePicker` open as a second sheet over it. The layout mode is that of the environment, `useLayoutMode()`, as for `AppShell`, so the picker needs an `EnvironmentProvider` above it, and throws without one: `node_modules/@verstat/ui/docs/environment.md`.
- **The moment of `onChange`:** only on "Apply" of the panel of the period, and `null` on the cross. The button is off until both bounds are chosen.
- **Semantic periods** (the property `periods`): «Сьогодні», «Цей тиждень», «Останні 30 днів», «Минулий рік» in Ukrainian — the value becomes the key of a period, which means the same tomorrow.

**The time zone** is the property `timeZone`, or the one of `DateFormatterProvider`; where neither is set, the device's. The whole picker is in it: the text of its field, the hours and the calendars of its panel with the day they mark as today, and the semantic periods. This document calls it the zone of the picker.

## Examples

```tsx
import { DateTimeRangePicker } from "@verstat/ui";
import { type IsoDateTime, toIsoDateTime } from "@verstat/values";
import { useState } from "react";

export function PeriodFilter() {
  const [period, setPeriod] = useState<[IsoDateTime, IsoDateTime] | null>([
    toIsoDateTime("2026-07-15T06:00:00.000Z"), // 09:00 on the clock of Kyiv, in summer
    toIsoDateTime("2026-07-16T15:30:00.000Z"), // 18:30 on the clock of Kyiv, in summer
  ]);

  return (
    <DateTimeRangePicker
      label="Period"
      value={period}
      onChange={setPeriod}
      maxRangeDays={90}
      minuteStep={15}
      clearable
    />
  );
}
```

With semantic periods the value keeps its meaning:

```tsx
import { DateTimeRangePicker, type DateTimeRangeValue } from "@verstat/ui";
import { SemanticPeriod } from "@verstat/values";
import { useState } from "react";

export function RecentPeriodFilter() {
  const [period, setPeriod] = useState<DateTimeRangeValue | null>(SemanticPeriod.Last7Days);

  return <DateTimeRangePicker label="Period" periods value={period} onChange={setPeriod} />;
}
```

A product turns the key into the dates of a query at the moment of the query, from today in the zone of the picker: `semanticPeriodToUtc(period, timeZone)` of `@verstat/values` gives `{ dateFrom, dateTo }`, from the start of the first day of the period to 23:59:59.999 of its last day.

## Properties

It takes the properties of `FormField` — `label`, `helperText`, `errorMessage`, `required`, `disabled`, `fullWidth`, `containerClassName` and `id` — and wraps itself in `FormField` when it has a `label`, a `helperText`, an `errorMessage` or a `containerClassName`. `id` is the id of its field, so that a label of the form, `<label htmlFor>`, points at it; `fullWidth`, `true` by default, stretches the field and its container to the width around them; `containerClassName` goes to the container, and the width with it, such as `w-80`. In the variant `"inline"` there is no field, and the three don't act. A disabled picker doesn't open its panel and shows no cross.

| Property | Type | Default | Meaning |
|---|---|---|---|
| `periods` | `true \| readonly SemanticPeriod[]` | — | The semantic periods in the panel: `true` is the whole list, an array is a list of one's own in its order. Without it the picker works with a pair of dates only |
| `value` | without `periods`, `DateTimeRange \| null`; with `periods`, `DateTimeRangeValue \| null` | — | The pair `[IsoDateTime, IsoDateTime]`, or with `periods` also the key of a `SemanticPeriod`. Strings are not taken: brand them with `toIsoDateTime` |
| `onChange` | `(value) => void` | — | The type of the value is the one of `value`. A period chosen comes as its key; if a date or a time was corrected after the choice, as a pair |
| `timeZone` | `string` | the zone of `DateFormatterProvider` | The IANA time zone of the wall clock, of the text of the field, of the today of the calendars and of the semantic periods |
| `minDate` | `IsoDateTime \| null` | — | The earliest day: compared as the calendar day of the moment in the zone of the picker |
| `maxDate` | `IsoDateTime \| null` | — | The latest day: compared as the calendar day of the moment in the zone of the picker |
| `disabledDates` | `(date: Date) => boolean` | — | Disables more days; the `Date` is a cell of the calendar, whose year, month and day are the ones on it, not a moment: `node_modules/@verstat/ui/docs/components/calendar-grid.md` |
| `maxRangeDays` | `number` | `0` | The greatest width of a period in calendar days; `0` is no limit |
| `minuteStep` | `1 \| 5 \| 10 \| 15 \| 30` | `15` | The step of the minutes in both fields of the time. `1` is any minute, for a time recorded as it happened |
| `defaultStartTime` | `TimeString` | `"00:00"` | The time of the start for an empty value |
| `defaultEndTime` | `TimeString` | `"23:59"` | The time of the end for an empty value |
| `clearable` | `boolean` | `false` | A cross in the field, while there is a value and the field isn't disabled, that clears it to `null` |
| `placeholder` | `string` | `ui:dateTimeRangePicker.placeholder` | The text of the empty field |
| `dateFieldPlaceholder` | `string` | `ui:datePicker.placeholder` | The placeholder of the fields of the date in the head of the panel |
| `startLabel` | `string` | `ui:dateTimeRangePicker.start` | The label of the start |
| `endLabel` | `string` | `ui:dateTimeRangePicker.end` | The label of the end |
| `separator` | `string` | `" — "` | The separator of the bounds in the text of the field |
| `numberOfMonths` | `1 \| 2 \| "auto"` | `"auto"` | Months in the grid; `"auto"` gives two in the layout of a desktop and one in that of a phone |
| `variant` | `"input" \| "inline"` | `"input"` | `"input"` is a field that opens the panel; `"inline"` is the bare panel, which gives out the value as soon as it is whole |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The size of the field |
| `className` | `string` | — | More classes of the field inside. Not its width: that is for `containerClassName`, or the icon stays at the old edge |

`ui:` names a key of the kit's dictionary. The types: `DateTimeRange` is `[IsoDateTime, IsoDateTime]`; `DateTimeRangeValue` is `DateTimeRange | SemanticPeriod`; the properties are `DateTimeRangePickerDatesProps` without `periods` and `DateTimeRangePickerPeriodsProps` with them, `DateTimeRangePickerProps` either.

## The bounds of a period

The control gives out **exactly the time the person chose**: the end of a period is `:00.000` of the minute chosen, not the end of the day.

If the consumer needs "the whole day inclusive", 23:59:59.999, it expands the bound itself, with `startOfDayUtc` / `endOfDayUtc` of `@verstat/values`, or with `dayRangeToUtc` for both bounds. The control works in no milliseconds: `TimeString` has none, and the selector of the time has nothing to show them with.

## Semantic periods

The property `periods` turns them on. A period written as dates freezes: "the last 7 days" saved a week ago show the week before today. The key of a period stays what it was named.

- **The list and the bounds** live in `@verstat/values`: `SemanticPeriod`, `SEMANTIC_PERIODS`, `semanticPeriodDays`. Everything is counted in the zone of the picker; "this …" is the whole period (this week is from Monday to Sunday), "the last N days" are N calendar days, today included.
- **Where the list is:** a column left of the calendar from the width of the window `xl`, 1280 px; a row of chips over the fields when narrower, and in the layout of a phone. The column with two months makes the panel about 1030 px wide, so on a narrow desktop it wouldn't fit. The column doesn't stretch the panel in height: a long list scrolls, and the period selected is scrolled into the visible part on opening.
- **The choice:** a click on a period shows its dates in the fields and in the calendar — the grid goes to the month of today, if today is inside the period, and otherwise to the month of its end. The key goes out on "Apply".
- **An edit by hand removes the period:** a click on a day, a change of a date or of a time after the choice of a period turn the value into a pair of dates — the person chose particular bounds, and they must not move tomorrow.
- **The text of the field:** the name and the dates without the time — «Цей тиждень · 05.10 – 11.10», "This week · 05.10 – 11.10"; the year is written only if the period is not wholly within the current year.
- **The limits:** a period that doesn't fit into `maxRangeDays`, `minDate` or `maxDate` is not offered; `disabledDates` doesn't touch the list. So with `maxDate` today, "this week", "this month", "this quarter" and "this year" are not offered: they run to the end of their period.
- **The time** of a period is always whole days, `00:00` and `23:59` in the fields; `defaultStartTime` / `defaultEndTime` don't apply to it. In a query the key becomes dates up to 23:59:59.999 of its last day, as `semanticPeriodToUtc` gives them.
- **The names** come from the dictionary `ui`, the keys `semanticPeriod.*`, in every language of the kit's dictionaries.

## The time of the bounds

The control doesn't invent "working" hours: for an empty value the bounds get **whole days**, `00:00` and `23:59`. Another default is needed, such as the working day of a business? Set `defaultStartTime` / `defaultEndTime`. When `value` is given, the time is taken from it.

After that the time changes **only** through the fields of `TimePicker` in the head of the panel. Choosing days in the calendar of the range neither resets it nor replaces it.

A minute that is not a multiple of `minuteStep`, such as `:59`, shows in the grid of `TimePicker` as an item of its own: otherwise the value selected would look unselected.

## The text of a value where it is only shown

The text the picker writes in its field is given by two hooks, so that a place that only shows a period writes it the same way, and the field and a label next to it can't part:

- `useDateTimeRangeText(options?)` gives a function `(value) => string`: the name and the dates for a key, «Цей тиждень · 05.10 – 11.10»; both bounds with the separator for a pair.
- `useDateTimeRangeParts(options?)` gives a function `(value) => DateTimeRangeParts`, `{ name, dates }`, for a place where the name and the dates stand apart; a pair has an empty `name`.

`DateTimeRangeTextOptions` has `timeZone`, by default the zone of `DateFormatterProvider`, and `separator`, `" — "` by default. The bounds of a pair are written in `timeZone`, by `formatDateInZone` of `@verstat/values` with the preset `dateTime` and the language of the provider, and a key unfolds from today in it. So a picker given its own `timeZone` writes in its field the hours its panel shows. Today is taken at each call, so a screen that lives past midnight shows the new day.
