---
"@verstat/ui": patch
---

The text of a control can't be selected any more, by quick clicks, a drag or a held finger, and data still can.

**What changes.** Two quick clicks on a button marked its words, and a drag across a screen picked up the words of the buttons with the data.

- Not selected now: the text of everything that is pressed, the labels of fields, the value in `Select`, the heads of the columns and the captions of the foldable groups of `Table`, and the heads of the panels of the pickers.
- The text of a clickable row and of a clickable `Card` is selected with a mouse, as before, and not by a finger that is held on it. Selecting it no longer presses the card, as it didn't press a row of `Table`.
- An element of the application's own with `pressable()` follows the same rule: `node_modules/@verstat/ui/docs/press.md`, "The text of what is pressed".

**Where to find it.** Only where a person of the application copies such a text, on a phone above all: a number, a code or an address on a clickable card or in a clickable row, or in the label of a field. Search for `<Card` with `interactive`, for `onRowClick`, and for a `label` that is not a plain word.

**What to do.** Give the class `select-text` to the part that has to be copied, such as `<span className="select-text">{order.code}</span>`. If no such place is found: nothing.

**How to check.** On a phone, hold a finger on that part: it is marked, and can be copied. With a mouse, double-click a button: its text isn't marked.
