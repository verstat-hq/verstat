---
"@verstat/ui": patch
---

`Select` takes `aria-label`, its name where no label is seen.

**What changes.** `aria-label` of a `Select` was dropped without an error, and a select without a `label` and outside a `FormField` had no name for a screen reader. Now it is its name, what is chosen is read after it as its value, and on a phone it is the title of the sheet, in place of `placeholder`. A visible label wins over it. `SelectBaseProps` has it too, so a wrapper that passes its props on takes it.

**Where to find it.** `<Select` without `label` and outside a `FormField`, such as a filter over a list or the size of a page, and wrappers over `Select`.

**What to do.** Give each of them an `aria-label`, what is chosen in it, by the dictionary. One that has it already needs nothing.

**How to check.** In the inspector of accessibility of the browser, such a select has a name, and its value is what is chosen.
