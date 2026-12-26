---
"@verstat/ui": patch
---

The actions of a preview stay in one line: what doesn't fit goes into the `…` menu.

**What changes.** `PreviewActionBar`, and with it `PreviewShell`, kept three ordinary actions in the row, whatever their labels. In a narrow window the row wrapped, and `…` could stand alone in a second line. Now the row takes as many as fit into one line with `…`, three at most and one at least, and the rest are in the menu, before what destroys. The last ones go first.

**Where to find it.** `actions=` of a `<PreviewShell` with two or three ordinary actions, above all with long labels.

**What to do.** Nothing is required. Look at the order of the actions: the first is the one that stays in the row of a phone.

**How to check.** In the emulation of a phone, in each language of the application, open a preview: its actions and `…` stand in one line, and what isn't there is in the menu.
