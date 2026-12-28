---
"@verstat/ui": minor
---

An empty `NumberInput`, `TimePicker` and `Select` no longer look filled in or silent: a number shows nothing, a time says "Choose time", a select says "Choose".

**What changes.** The placeholders by default were `0`, `00:00` and an empty text. An empty number and an empty time looked like answers. The new words come from the dictionary of the kit; a `placeholder` of your own works as before. Besides:

- the button beside a `Select`, `action`, is off when the select is `disabled`;
- a value or a placeholder longer than its field ends with an ellipsis, and not in the middle of a letter;
- the words of a `Switch` begin where the fields around it do, 6 px further to the left than before.

**Where to find it.** `<NumberInput`, `<TimePicker` and `<Select` without a `placeholder`; tests that look for them by `0`, `00:00` or an empty name; a `<Select` with both `disabled` and `action`; a `<Switch` right inside a box that scrolls.

**What to do.**

1. Where `0` was meant as a hint, such as "nothing by default", say it by `placeholder` or `helperText`.
2. Where the button beside a disabled `Select` has to work, put an `IconButton` beside the select instead of `action`.
3. A `Switch` alone in a box with `overflow-auto` and no padding: give the box a padding of 6 px at its sides, or it scrolls sideways.
4. A dictionary of `ui` of your own, for another language or in place of the kit's: add `select.placeholder`, "Choose".

**How to check.** Open the forms with nothing filled in, and look at these fields and at the switches in both layouts. Run the tests of the project.
