---
"@verstat/ui": patch
---

The cells of `Table` take the whole height of the row when the last column is pinned, and a click on selected text opens the row at once.

**What changes.** Two defects are gone.

- With a column pinned to the end, `pinned: "end"`, the cells of a row and of the header didn't reach its lower edge: by 14 px in a row of 48 px, by up to 24 px in others. The line stood too high, the text stood above the middle, and the fill of a press went past the line.
- A click on the text of a row that had been selected before only took the selection away, and the row opened on the second click. Now only the click that ends the selecting is left out of `onRowClick`.

**Where to find it.** Tables with `pinned: "end"`, and styles or `render` of a column that made up for the lower cells, such as a padding on the top or a negative margin.

**What to do.** Take such styles away. If there are none: nothing.

**How to check.** Open a table with the last column pinned: the text stands in the middle between the lines, and the fill of a press ends at the line.
