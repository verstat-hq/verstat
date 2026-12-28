---
"@verstat/dataset": patch
"@verstat/collection": patch
---

The chips of the chosen local filters are seen in a line of any width: the search gives way for them, and in a narrow line they stand under it.

**What changes.** The search of `LocalFilterBar` kept its 300 px, and the chips had what was left: on a page of 1024 px with an open sidebar a chip lost its value, and in a window of 860 px it wasn't seen at all. Now the search gets narrower when the line is shorter than about 590 px, whether something is chosen or not, so nothing moves by a choice. In a line of less than 480 px the chips take a second line under the search, so there the first choice moves the records down, once. `CollectionShell` uses the same bar on a wide screen; its list on a phone doesn't change.

**Where to find it.** Every `CollectionShell`, and `<LocalFilterBar` in a component of the project's own.

**What to do.** With `CollectionShell`, nothing. Where something of the project's own stands beside `LocalFilterBar` in one row, such as a button, align the row by the top, `items-start`, or in a narrow window it stands between the two lines.

**How to check.** Open a list with a filter chosen at a width of 1024 px and of 800 px, with the sidebar open: the name and the value of the filter are read.
