---
type: component
description: SystemMenuSheet — the one system menu of an application on a phone, a part of the frame of AppShell — a bottom sheet that ☰, the handle and the swipe open, with the buttons of the workspaces at its bottom, the only place where a phone switches workspaces — whose content above them is a slot of the application, a node or a function that gets the way to close the menu. Read before you change the system menu, or what a phone offers besides its modules.
---

# SystemMenuSheet

The one system menu of an application on a phone, on the kit's own `BottomSheet`: it closes with a swipe down, keeps the focus inside while it is open, and is drawn in a portal. `BottomSheet`: `node_modules/@verstat/ui/docs/components/bottom-sheet.md`. `AppShell` draws the menu, and opens it by the button `☰` of `MobileTopHeader` and by a tap on the handle or a swipe up on `MobileBottomNav`: `node_modules/@verstat/ui/docs/components/app-shell.md`.

## In the frame of the navigation

The menu is one of the six parts of the frame of `AppShell`: what concerns the whole application rather than one screen goes here on a phone.

- **The frame keeps here:** the sheet and its heading; how it opens, through `AppShell`, by `☰`, the handle and the swipe; and the buttons of the workspaces, at its very bottom, within reach of the thumb, when there are two workspaces or more.
- **One slot of the application:** the content of the menu, above the buttons of the workspaces, `children`; through `AppShell`, `systemMenuContent`. What goes there is the product's, such as the tile of the user with its exit, a switcher of a tenant, `ThemeToggle` and `LanguageToggle`, a line of a search: the menu draws no switch, no search, no tile and no version of its own.
- **The content is a `SystemMenuSlot`:** a node, or a function that gets `{ close }`, the way to close the menu, for an item of the content that leads elsewhere, such as a tile that opens the profile. The menu doesn't close by itself when its content is pressed: a switch of the theme leaves it open.

```ts
interface SystemMenuSlotState {
  close: () => void; // closes the menu
}

type SystemMenuSlot = ReactNode | ((state: SystemMenuSlotState) => ReactNode);
```

## Examples

```tsx
import { SystemMenuSheet } from "@verstat/ui";

<SystemMenuSheet
  open={isMenuOpen}
  onClose={() => setIsMenuOpen(false)}
  workspaces={workspaces}
  activeWorkspaceId="work"
  onSelectWorkspace={(workspaceId) => setActiveWorkspace(workspaceId)}
>
  {({ close }) => <UserTile onOpenProfile={() => { close(); openProfile(); }} />}
</SystemMenuSheet>
```

`UserTile` is the product's own component.

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `open` | `boolean` | required | Whether the menu is open |
| `onClose` | `() => void` | required | Called to close the menu: by the sheet, after a workspace is chosen, and by `close` of the content |
| `workspaces` | `NavWorkspaceItem[]` | required | The workspaces the user can open: `node_modules/@verstat/ui/docs/components/desktop-sidebar.md` |
| `activeWorkspaceId` | `string` | required | The active workspace, checked in the switcher |
| `onSelectWorkspace` | `(workspaceId: string) => void` | — | Called when the user chooses a workspace |
| `hideNavigation` | `boolean` | — | Hides the switcher of workspaces; the content stays |
| `children` | `SystemMenuSlot` | — | The content of the menu, above the buttons of the workspaces: a slot of the application |

## Behavior

The menu holds, from the top:

1. the content of the application, when there is any;
2. the switcher of workspaces, at the very bottom, within reach of the thumb. It is the only place where a phone switches workspaces, and it is shown only with more than one workspace: a control with one item has nothing to switch. A choice calls `onSelectWorkspace`, then closes the menu.

- **An empty content takes no room.**
- Its heading and the heading of the workspaces come from the section `systemMenu` of the kit's dictionary.
- A switch of the language in the content opens its list inside the sheet, not in `body`, so that the list takes touches: `node_modules/@verstat/ui/docs/components/language-toggle.md`.
