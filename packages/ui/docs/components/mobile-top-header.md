---
type: component
description: MobileTopHeader — the header of an application on a phone, with the button of the system menu, the label of the current section and, when the application gives them, its own small control and the button of its search. Read before you change the header of a phone.
---

# MobileTopHeader

The header of navigation on a phone, `layoutMode === "mobile"`. It stands in the flow of the layout (`shrink-0`), with no `position: fixed`: the column of `AppShell`, as high as the screen, holds it at the top. `AppShell` draws it, with the label of the active module: `node_modules/@verstat/ui/docs/components/app-shell.md`.

## Examples

```tsx
import { MobileTopHeader } from "@verstat/ui";

<MobileTopHeader title="My tasks" onOpenSystemMenu={() => setSystemMenuOpen(true)} />
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `title` | `string` | — | The label of the current section: not a switcher, but the answer to "where am I" |
| `onOpenSystemMenu` | `() => void` | required | Opens the system menu, `SystemMenuSheet` |
| `onOpenSearch` | `() => void` | — | Opens the search; without it, there is no button of the search |
| `accessory` | `ReactNode` | — | A small control of the application at the right of the header, before the button of the search, such as a compact switcher of versions; it gets the height of the header |
| `className` | `string` | — | Classes of the header |

## Behavior

- **The button `☰`** opens the system menu at once.
- **The label of the current section** stands in the middle, as text, with no dropdown. There is no switcher of workspaces here: it lives in the system menu, and only there.
- **The button of the quick search `🔍`** is drawn only when `onOpenSearch` is given. Without it, a spacer of its width stands in its place and keeps the label in the middle: a button that looks working and opens the menu instead of a search promises a function that isn't there.
- **The application's control**, `accessory`, stands at the right, before the button of the search, in the height of the header; what is wider than the room left is cut. With it, the spacer goes, and the label is no longer exactly in the middle. Through `AppShell`, it is `mobileHeaderAccessory`.
- The buttons are labeled for a screen reader by `nav.openSystemMenu` and `nav.quickSearch` of the kit's dictionary.
