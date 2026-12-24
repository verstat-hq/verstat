---
"@verstat/ui": patch
---

A press on a button, a link or a field in a cell of `Table` no longer opens the row.

**What changes.** `onRowClick` isn't called for a press on a control in a cell, nor `onGroupToggle` for one in the header of a group: a button, a link, a field, a label, and an element with the role of one. Before, each of them had to stop the event itself.

**Where to find it.** Cells with `render`, and `renderGroupHeader`, that hold a control: search for `stopPropagation` near them, and for a control that was meant to open the row as well.

**What to do.**

- Take away `stopPropagation` that was there only for the row. It does no harm if it stays.
- If a press on a control has to open the row too, call the same function from the control itself.

**How to check.** Press a button in a cell: only its own action happens. Press the text beside it: the row opens.
