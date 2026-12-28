---
"@verstat/ui": patch
---

`Popover`, `Menu` and the panels of the pickers are never higher than the room beside their button; `Popover` takes `maxHeight`.

**What changes.** In a low window a tall panel went past its edge, and its last lines and buttons couldn't be reached. Now the panel ends inside the window. A picker scrolls its middle, and its title and buttons stay in sight. A `Popover` whose content is higher scrolls, the whole of it. As it scrolls, what sticks out of its edge, such as a mark on its corner, is cut off.

**Where to find it.** Each `<Popover` with `max-h-` or `overflow-` in its `className`, and each whose content can grow and has a title or buttons, such as a list of filters.

**What to do.**

1. Replace `max-h-[420px]` in the `className` of a `Popover` by `maxHeight={420}`: the class takes the place of the new bound, and works as before.
2. Where a title or buttons have to stay in sight, make the panel a column, `className="flex flex-col"`, and give the part that scrolls `min-h-0 flex-1 overflow-y-auto`: `node_modules/@verstat/ui/docs/components/popover.md`.
3. A panel with `overflow-hidden` in its `className` doesn't scroll, and its end is cut off in a low window: take the class away, or do as in step 2.

**How to check.** Make the window of the browser about 400 px high and open each of these panels: its last line and its buttons can be reached.
