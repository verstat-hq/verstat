---
"@verstat/ui": patch
---

The value of a `Chip` no longer goes away in a narrow row: the label and the value share the room.

**What changes.** A chip that didn't fit into its `ChipRow` cut the value alone, down to nothing: "Archived: No" was shown as "Archived:". Now both are cut, each to a half at the most, and a short one stays whole. A chip that fits looks as before.

**Where to find it.** `<Chip` in a narrow row, and the chips of the filters of `@verstat/dataset` and `@verstat/collection`.

**What to do.** Nothing.

**How to check.** Choose a filter with a long name and a short value, and narrow the window: the value is still read.
