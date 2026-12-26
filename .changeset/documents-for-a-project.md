---
"@verstat/ui": patch
---

The documents of the components say how each behaves and where its limits are, and no longer how it is made.

**What changes.** Only the documents. What they told of the inside of a component, of what it replaced and of how it was measured is gone, and what was out of date is mended, such as the width that `FloatingToolbar` takes. Two things are added: the area of a press for an element of your own, in `node_modules/@verstat/ui/docs/ui.md`, and what `exactOptionalPropertyTypes` asks for, in `node_modules/@verstat/ui/docs/install.md`.

**Where to find it.** Elements of the application that are pressed and are lower than 44 px under a finger, such as an icon that is a button of its own.

**What to do.** Nothing is required. Name them to the user, and give them the area on their word, as `ui.md` says.

**How to check.** In the emulation of a phone, a press beside such an element, within 44 px, works.
