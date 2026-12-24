---
type: component
description: MobileTopHeader — the header of an application on a phone, a part of the frame of AppShell — the button of the system menu and the label of the current section — with one slot of the application, its right part, such as for a compact switcher or the button of a search. Read before you change the header of a phone, or put a control into it.
---

# MobileTopHeader

The header of navigation on a phone, `layoutMode === "mobile"`. It stands in the flow of its parent (`shrink-0`), with no `position: fixed` of its own: `AppShell` fixes it to the top of the window, with the tabs under it. It keeps clear of the camera at the side of a phone turned sideways. `AppShell` draws it, with the label of the active module: `node_modules/@verstat/ui/docs/components/app-shell.md`.

## In the frame of the navigation

The header is one of the six parts of the frame of `AppShell`, the first row of a phone.

- **The frame keeps here:** the button `☰`, which opens the system menu, and the label of the current section, the answer to "where am I".
- **One slot of the application:** `trailing`, the right part of the header; through `AppShell`, `mobileHeaderTrailing`. What goes there is the product's, such as a compact switcher or the button of its search: the header draws no search of its own.

## Examples

```tsx
import { MobileTopHeader } from "@verstat/ui";

<MobileTopHeader
  title="My tasks"
  onOpenSystemMenu={() => setSystemMenuOpen(true)}
  trailing={<SearchButton />}
/>
```

`SearchButton` is the product's own component.

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `title` | `string` | — | The label of the current section: not a switcher, but the answer to "where am I" |
| `onOpenSystemMenu` | `() => void` | required | Opens the system menu, `SystemMenuSheet` |
| `trailing` | `ReactNode` | — | The right part of the header, a slot of the application; it gets the height of the header |
| `className` | `string` | — | Classes of the header |

## Behavior

- **The button `☰`** opens the system menu at once.
- **The label of the current section** stands in the middle, as text, with no dropdown; one too long for the room left ends in an ellipsis. There is no switcher of workspaces here: it lives in the system menu, and only there.
- **The right part**, `trailing`, stands at the right, in the height of the header; what is wider than the room left is cut. Without it, a spacer as wide as `☰` stands in its place and keeps the label in the middle; with it, the spacer goes, and the label is no longer exactly in the middle.
- **No search of the frame.** An application that searches puts the button of its search into `trailing`: a button that looks working and searches nothing promises a function that isn't there.
- The button `☰` is labeled for a screen reader by `nav.openSystemMenu` of the kit's dictionary.
