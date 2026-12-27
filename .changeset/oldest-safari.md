---
"@verstat/ui": patch
---

The documents name Safari 16.4 as the oldest one, not 18.

**What changes.** Only the documents: the kit itself is the same. They said that the derived colors need Safari 18, and that an older one paints none of them. Measured in its engine, 16.4 computes them all, as Tailwind CSS 4 needs it too. An iPhone 8 or X, which stops at iOS 16.7, is within it. `ui.md` also says what to do if a page hangs in Safari before 18.

**Where to find it.** What the project holds against older phones because of "Safari 18": a note in its documentation, a page that turns such a browser away, colors written as a fallback.

**What to do.** Lower the limit there to Safari 16.4. A project that has nothing of the kind has nothing to do.

**How to check.** Nothing.
