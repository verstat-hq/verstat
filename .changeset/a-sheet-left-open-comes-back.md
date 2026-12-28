---
"@verstat/ui": patch
---

A `BottomSheet` that was swiped down and that its caller has left open comes back to its place.

**What changes.** A form that asks before it loses what was entered may answer `onClose` by a question, and stay open. After a swipe the sheet stayed where the finger had left it, half out of the screen. Now it returns, whole.

**Where to find it.** A `BottomSheet`, a `DialogShell` or a `FormShell` with `persistent={false}` whose `onClose` doesn't always close.

**What to do.** Nothing. If such a form was `persistent` only because of this, it may take `persistent={false}` now, and ask in `onClose`.

**How to check.** On a phone, change such a form and swipe it down: the question is over the whole sheet, and "Cancel" of the question leaves the form as it was.
