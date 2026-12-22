# @verstat/ui

The rules of `@verstat/ui` in short; read the full text, at the path after each rule, when you need the details.

## Colors and radii by the roles of the kit

- Don't write a color by its value in a component or a screen — no hex, no `rgb()`, no raw palette of Tailwind such as `bg-blue-500`: write a role of the kit, such as `bg-primary` or `text-on-surface`. The values of colors live only in the product's palette, where they set the roles.
- Don't write a radius by its size, such as `rounded-md` or `rounded-[6px]`: write a role, such as `rounded-control` or `rounded-container`.

Full text: `node_modules/@verstat/ui/docs/ui.md`

## Five modules in a workspace

- Don't give a workspace of `AppShell` more than five modules: the bottom navigation of a phone shows five, and a phone offers the rest nowhere.

Full text: `node_modules/@verstat/ui/docs/ui.md`
