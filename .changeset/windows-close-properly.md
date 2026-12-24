---
"@verstat/ui": patch
---

A window gives the focus back when it closes, and a bottom sheet tells of its end after its animation, not before it.

**What changes.**

- `Modal`, `SideDrawer`, `BottomSheet` and what stands on them — `DialogShell`, `FormShell`, `PreviewShell`, a question of `useConfirm` — return the focus to the element that had it when the window opened. It went to the top of the page before, and a person with a keyboard or a screen reader had to find their place again.
- `onExited` of `BottomSheet` comes about half a second after the sheet starts to close, when it has gone from the screen. Before, it came at the start, which cut the animation; and with `open={false}` from the code it didn't come at all, so a form on a phone stayed mounted, with its data, after "Save" or "Cancel".
- A parent sheet comes back to its full size when a nested one is swiped away.

**Where to find it.** Code that made up for it: `.focus()` or a timer called after a window closes, and an `onExited` of a sheet that is also called by hand from `onClose`.

**What to do.** Take such code away; one call too many of `onExited` of `useOverlayState` does no harm. If there is none: nothing.

**How to check.** With the keyboard, open a form from a button and leave it by its "Cancel": the button has the focus again. On a phone, close the form and open it for another record: it slides out whole, and shows the data of the new one.
