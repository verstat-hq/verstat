---
"@verstat/ui": patch
---

`ValueList` with `ValueRow` shows names and their values in two columns: the attributes in a preview, or the fields of a record in a card.

**What changes.** A new component. `density="compact"` is for a card in a list: each row has a known height, `COMPACT_VALUE_LIST`, which a `VirtualList` needs before it draws the card. Digits stand one under another.

**Where to find it.** A list of names and values written by hand, usually a `<dl`, in a preview, on the page of a record or in a card.

**What to do.** Nothing is required. Replace such a list by `ValueList`: `node_modules/@verstat/ui/docs/components/value-list.md`. A preview begins with what a person opens it for, and the list goes under that: `node_modules/@verstat/ui/docs/choosing.md`.

**How to check.** Look at each replaced list on a phone and on a wide screen, with the longest value it may have.
