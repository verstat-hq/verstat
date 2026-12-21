---
type: component
description: DesktopSidebar — the side panel of navigation on a wide screen, with the logo, the switcher of tenants, the workspaces as an accordion with their modules and the tabs of the active one, the switches of the theme and the language and the user's tile, which collapses into a rail of icons and keeps that state; and the items of navigation, which AppShell takes too. Read before you change the navigation of a wide screen, or describe the workspaces, modules and tabs of an application.
---

# DesktopSidebar

The side panel of navigation on a wide screen, `layoutMode === "desktop"`. `AppShell` draws it: `node_modules/@verstat/ui/docs/components/app-shell.md`.

## Examples

```tsx
import { DesktopSidebar, type NavWorkspaceItem } from "@verstat/ui";
import { CalendarDays, Users } from "@verstat/ui/icons";

const workspaces: NavWorkspaceItem[] = [
  {
    id: "work",
    label: "Work",
    modules: [
      { id: "calendar", label: "Calendar", icon: CalendarDays },
      { id: "people", label: "People", icon: Users, badge: 2 },
    ],
  },
];

<DesktopSidebar
  workspaces={workspaces}
  activeWorkspaceId="work"
  activeModuleId="calendar"
  onSelectModule={(workspaceId, moduleId, tabId) => navigate(workspaceId, moduleId, tabId)}
/>
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `workspaces` | `NavWorkspaceItem[]` | required | The workspaces, with their modules and tabs |
| `activeWorkspaceId` | `string` | required | The active workspace: it is highlighted, and its accordion is open |
| `activeModuleId` | `string` | required | The active module of the active workspace |
| `activeTabId` | `string` | — | The active tab of the active module |
| `onSelectModule` | `(workspaceId: string, moduleId: string, tabId?: string) => void` | — | Called when the user chooses a module, with its first tab, or a tab of the active module |
| `onSelectWorkspace` | `(workspaceId: string) => void` | — | Accepted and not called: the side panel chooses a workspace only together with a module of it, through `onSelectModule` |
| `tenantSwitcher` | `ReactNode` | — | The switcher of tenants, under the logo; not shown when the panel is collapsed |
| `hideNavigation` | `boolean` | — | Hides the workspaces entirely: for a user with no tenant yet, or while one is being created |
| `collapsed` | `boolean` | — | The collapsed state, given from outside. Without it, the panel keeps the state itself, in `localStorage` |
| `onCollapseChange` | `(collapsed: boolean) => void` | — | Called with the new state when the button at the bottom is pressed |
| `userTile` | `ReactNode` | — | The tile of the user's profile, in the footer |
| `renderUserTile` | `(collapsed: boolean) => ReactNode` | — | Draws the tile by the collapsed state; takes the place of `userTile` |
| `appVersion` | `string` | — | The version of the application, shown as `v1.3.15` under the button; not shown when the panel is collapsed |

### The items of navigation

`AppShell`, `MobileBottomNav` and `MobileSubTabBar` take the same items.

| Item | Field | Type | Meaning |
|---|---|---|---|
| `NavWorkspaceItem` | `id`, `label` | `string` | The workspace and its name |
| | `icon` | `ComponentType<{ className?: string }>` | An icon before the name, optional |
| | `modules` | `NavModuleItem[]` | Its modules |
| `NavModuleItem` | `id`, `label` | `string` | The module and its name |
| | `icon` | `ComponentType<{ className?: string }>` | Its icon, required: a collapsed panel and the bottom navigation of a phone show it |
| | `tabs` | `NavTabItem[]` | Its tabs, optional |
| | `badge` | `string \| number` | A counter; a `0` or an empty string is not drawn |
| `NavTabItem` | `id`, `label` | `string` | The tab and its name |
| | `badge` | `string \| number` | A counter; a `0` or an empty string is not drawn |

An icon is a component, such as an icon of `@verstat/ui/icons`: `icon: CalendarDays`.

## Variants

- **Expanded**, about 256 px wide: the logo with the name, the switcher of tenants, the workspaces, their modules and the tabs of the active module, the switches of the theme and the language, the user's tile, the button that collapses the panel, and the version.
- **Collapsed into a navigation rail**, about 72 px wide: the logo, the icons of the modules with their names as tooltips, the user's tile and the button that expands the panel.

## Behavior

- **The button at the bottom** collapses and expands the panel. Its labels come from the kit's own dictionary, `sidebar.collapse` and `sidebar.expand` of the namespace `ui`: the panel reads no namespace of the application.
- **The state is kept** in `localStorage` under `<storagePrefix>_sidebar_collapsed`, with the prefix that `configureBrand` sets, unless the application controls it with `collapsed`.
- **A degenerate level is not drawn:** with one workspace there is no header of an accordion at all, and its modules take its place.
- **The header of a workspace** folds and unfolds its modules, and navigates nowhere. The accordion of the active workspace is open, and the accordion of a workspace that becomes active opens.
- The switches of the theme and the language: `node_modules/@verstat/ui/docs/components/theme-toggle.md` and `node_modules/@verstat/ui/docs/components/language-toggle.md`.
