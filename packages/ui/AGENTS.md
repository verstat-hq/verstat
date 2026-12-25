# @verstat/ui

The rules of `@verstat/ui` in short; read the full text, at the path after each rule, when you need the details.

## Colors and radii by the roles of the kit

- Don't write a color by its value in a component or a screen — no hex, no `rgb()`, no raw palette of Tailwind such as `bg-blue-500`: write a role of the kit, such as `bg-primary` or `text-on-surface`. The values of colors live only in the product's palette, where they set the roles.
- Don't write a radius by its size, such as `rounded-md` or `rounded-[6px]`: write a role, such as `rounded-control` or `rounded-container`.
- Don't write a focus outline, a cursor or a disabled look of an element's own where the kit's will do: its CSS gives them to your elements too.

Full text: `node_modules/@verstat/ui/docs/ui.md`

## The kit's answer to a press

- Give every element of your own that is pressed, such as a clickable row, `{...pressable(kind)}` of the kit, and don't write an `active:` class: the components of the kit answer by themselves, and yours have to answer the same way.
- Don't put buttons or links inside a clickable `<button>`: use `Card` with `interactive`, which can hold them.

Full text: `node_modules/@verstat/ui/docs/press.md`

## A way out of a form

- Don't open a `FormShell` that can only be saved: it is `persistent` by default, so Esc, the backdrop and a swipe don't close it. Give it a way out without saving, such as `secondaryAction` with "Cancel", or `persistent={false}`.

Full text: `node_modules/@verstat/ui/docs/components/form-shell.md`

## Five modules in a workspace

- Don't give a workspace of `AppShell` more than five modules: the bottom navigation of a phone shows five, and a phone offers the rest nowhere.

Full text: `node_modules/@verstat/ui/docs/ui.md`
