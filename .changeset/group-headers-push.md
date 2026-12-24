---
"@verstat/ui": patch
---

The header of the next group in `VirtualList` and `Table` is seen whole all its way up: it pushes the stuck headers out instead of going under them.

**What changes.** With groups of two levels, the header of the next group of the upper level went under the stuck header of the second level, then under what covers the top — the chips over the list, the header of the table — and stuck only when it was gone whole. For about 50 px of the scroll no header named the group. Now it stays on top of the rows in its place, pushes out the stuck headers it meets, and sticks when it comes to the first place. The same with one level, and at a top that nothing covers.

- In `Table`, the up arrow pressed on the first row under the stuck headers brings the focus to the header of its group; before, the focus stayed on the row.
- The body of a list and of a table is a stacking context of its own now, `isolation: isolate`: a `z-index` inside a row orders things only among the rows, and what the application lays over the rows needs no more than `z-index: 1` to be above them.
- In the markup, a stuck copy of a header stands in a box of its group: in the list `li[aria-hidden] > div`, where it was the `li` itself, and in the table a `div` around the row.

No property changes.

**Where to find it.** An application that gives `groups` to `VirtualList` or `Table`:

1. A test or a style that looks for the stuck headers by the markup: search for `aria-hidden` and `sticky` next to the list or the table.
2. Something inside a row that relied on a high `z-index` to stand over what is outside the list: search `renderRow` and `render` of the columns for `z-`.

**What to do.**

1. In a test, look for the stuck header by `li[aria-hidden] > div` in the list; in the table, `[role="row"][aria-hidden]` finds it as before. Better, look for the text of the group.
2. Move such an element into a portal, as the popovers and the tooltips of the kit are.

If neither is found, nothing.

**How to check.** In the browser, at the width of a phone, scroll a list with groups slowly past the border of two groups of the upper level, with the chips over the list shown and hidden: the header of the next group is whole all the way. The same in a table with groups.
