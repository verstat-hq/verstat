---
type: component
description: SystemMenuSheet — the one system menu of an application on a phone, a bottom sheet with the user's tile, the switches of the theme and the language, the search line, the switcher of tenants and the switcher of workspaces, the only place where a phone switches workspaces. Read before you change the system menu, or what a phone offers besides its modules.
---

# SystemMenuSheet

The one system menu of an application on a phone, on the kit's own `BottomSheet`: it closes with a swipe down, keeps the focus inside while it is open, and is drawn in a portal. `BottomSheet`: `node_modules/@verstat/ui/docs/components/bottom-sheet.md`. `AppShell` draws the menu, and opens it by the button `☰` of `MobileTopHeader` and by a swipe up on `MobileBottomNav`: `node_modules/@verstat/ui/docs/components/app-shell.md`.

## Examples

```tsx
import { SystemMenuSheet } from "@verstat/ui";

<SystemMenuSheet
  open={isMenuOpen}
  onClose={() => setIsMenuOpen(false)}
  workspaces={workspaces}
  activeWorkspaceId="work"
  onSelectWorkspace={(workspaceId) => setActiveWorkspace(workspaceId)}
  userTile={<UserTile />}
/>
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `open` | `boolean` | required | Whether the menu is open |
| `onClose` | `() => void` | required | Called to close the menu, and after a workspace is chosen |
| `workspaces` | `NavWorkspaceItem[]` | required | The workspaces the user can open: `node_modules/@verstat/ui/docs/components/desktop-sidebar.md` |
| `activeWorkspaceId` | `string` | required | The active workspace, checked in the switcher |
| `onSelectWorkspace` | `(workspaceId: string) => void` | — | Called when the user chooses a workspace |
| `tenantSwitcher` | `ReactNode` | — | The switcher of tenants |
| `hideNavigation` | `boolean` | — | Hides the switcher of workspaces |
| `userTile` | `ReactNode` | — | The tile of the user's profile, at the top, under the heading of the account |
| `onSearch` | `(query: string) => void` | — | The search line, called with the query as it is typed. Without it, there is no line |
| `appVersion` | `string` | — | The version of the application, with the name of the brand, at the bottom |

## Behavior

The menu holds, from the top:

1. the tile of the user's profile, when there is one;
2. the settings of the interface: the switches of the theme and the language, each language named in itself;
3. the search line, only with `onSearch`: a line that looks working and searches nothing promises a function that isn't there;
4. the switcher of tenants, when there is one;
5. the switcher of workspaces, at the very bottom, within reach of the thumb. It is the only place where a phone switches workspaces, and it is shown only with more than one workspace: a control with one item has nothing to switch;
6. the version of the application, after the name of the brand that `configureBrand` sets.

Its headings and the placeholder of the search come from the section `systemMenu` of the kit's dictionary. The switches of the theme and the language: `node_modules/@verstat/ui/docs/components/theme-toggle.md` and `node_modules/@verstat/ui/docs/components/language-toggle.md`.
