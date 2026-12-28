---
"@verstat/values": patch
---

`EMPTY_MARK`, the dash that stands where there is no value.

**What changes.** The package gives one more constant, `EMPTY_MARK`, `"—"`, for a field that isn't filled in. Nothing else is different.

**Where to find it.** The dash the project writes itself in place of an empty value: `"—"` in its components.

**What to do.** Nothing is required. Where such a dash stands for "no value", take `EMPTY_MARK` from `@verstat/values` in its place. Leave a dash that joins two values, as in a range, and one inside a text.

**How to check.** The type check passes, and the screens where it was changed look the same.
