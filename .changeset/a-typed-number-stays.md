---
"@verstat/ui": minor
---

`NumberInput` rounds by `multipleOf` alone: without it, a typed number stays, and a field of whole numbers sets `multipleOf={1}`.

**What changes.** A `NumberInput` without `multipleOf` rounded a number to the digits of `step` when the field lost focus: with the default step, 1, a typed 10.4 silently became 10. Now `step` says only how far a button or an arrow goes, and nothing is rounded without `multipleOf`. So a field that relied on the step to keep its numbers whole, or to two digits, takes 10.4 and 10.375 now. A step no longer adds the noise of binary fractions, and a very small number is shown by its digits, `0.00000015`, not as `1.5e-7`. `Slider` and `RangeSlider` round their fields as before.

**Where to find it.** Every `<NumberInput` without `multipleOf`, and every wrapper over it, such as the one that draws a field by a model.

**What to do.** Decide for each what it takes:

1. Whole numbers — pieces, minutes, days, people: add `multipleOf={1}`.
2. Money, or another fixed number of digits: add `multipleOf={0.01}`, or the precision it needs. A decimal `step` rounded to its own digits, so with `step={0.5}` the former rounding is `multipleOf={0.1}`, while `multipleOf={0.5}` takes halves alone.
3. Any number — a reading of a meter, a weight, a factor: leave it out. A `multipleOf` put there only to keep the digits, such as one counted from what was typed, can go.

In a wrapper that draws a field by a model, pass `1` for a whole number, the step of the schema where it has one, and nothing otherwise.

**How to check.** In each of these fields type 10.375 and leave it: 10 in a field of whole numbers, 10.38 in one of money, 10.375 where any number is taken.
