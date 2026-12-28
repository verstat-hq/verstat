---
type: component
description: DesktopSidebar — the side panel of navigation on a wide screen, a part of the frame of AppShell — the logo of the brand, the workspaces as an accordion with their modules and the tabs of the active one, and the collapse into a rail of icons, which keeps its state — with two slots of the application, at its top and its bottom, each a node or a function of the collapsed state; and the items of navigation, which AppShell takes too. Read before you change the navigation of a wide screen, put a control into the side panel, or describe the workspaces, modules and tabs of an application.
---

# DesktopSidebar

The side panel of navigation on a wide screen, `layoutMode === "desktop"`. `AppShell` draws it: `node_modules/@verstat/ui/docs/components/app-shell.md`.

## In the frame of the navigation

The side panel is one of the six parts of the frame of `AppShell`, and the only one of a wide screen.

- **The frame keeps here:** the logo of the brand, which `configureBrand` sets; the tree of the navigation, every workspace as an accordion of its modules, with the tabs of the active module under it; and the collapse into a rail of icons, with its state kept.
- **Two slots of the application:** `top`, under the logo, and `bottom`, above the button that collapses the panel; through `AppShell`, `sidebarTop` and `sidebarBottom`. What goes there is the product's, such as a switcher of a branch at the top, and `UserMenu` with `ThemeToggle` and `LanguageToggle` at the bottom: the panel draws none of them, and no version, by itself.
- **A slot is a `SidebarSlot`:** a node, drawn as it is in both states, or a function of the panel's state, which gets `{ collapsed }` and draws what fits a rail about 72 px wide — an icon in place of a name, an avatar in place of a name with it — or `null`, to draw nothing there. A node knows nothing of the rail: in the rail it is as wide as it is.

```ts
interface SidebarSlotState {
  collapsed: boolean; // the panel is a rail of icons
}

type SidebarSlot = ReactNode | ((state: SidebarSlotState) => ReactNode);
```

## Examples

```tsx
import { DesktopSidebar, type NavWorkspaceItem, UserMenu } from "@verstat/ui";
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
  top={({ collapsed }) => (collapsed ? null : <BranchSwitcher />)}
  bottom={({ collapsed }) => (
    <UserMenu name={user.name} items={userItems} collapsed={collapsed} />
  )}
/>
```

`BranchSwitcher` is the product's own component.

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `workspaces` | `NavWorkspaceItem[]` | required | The workspaces, with their modules and tabs |
| `activeWorkspaceId` | `string` | required | The active workspace: it is highlighted, and its accordion is open |
| `activeModuleId` | `string` | required | The active module of the active workspace |
| `activeTabId` | `string` | — | The active tab of the active module |
| `onSelectModule` | `(workspaceId: string, moduleId: string, tabId?: string) => void` | — | Called when the user chooses a module, with its first tab, or a tab of the active module. A workspace is chosen only so, together with a module of it |
| `hideNavigation` | `boolean` | — | Hides the workspaces entirely: for a user who has nowhere to go yet, such as before their first company is created. The logo, the slots and the collapse stay |
| `collapsed` | `boolean` | — | The collapsed state, given from outside. Without it, the panel keeps the state itself, in `localStorage` |
| `onCollapseChange` | `(collapsed: boolean) => void` | — | Called with the new state when the button at the bottom is pressed |
| `top` | `SidebarSlot` | — | The top of the panel, under the logo: a slot of the application |
| `bottom` | `SidebarSlot` | — | The bottom of the panel, above the button that collapses it: a slot of the application |

### The items of navigation

`AppShell`, `MobileBottomNav` and `MobileSubTabBar` take the same items.

| Item | Field | Type | Meaning |
|---|---|---|---|
| `NavWorkspaceItem` | `id`, `label` | `string` | The workspace and its name |
| | `icon` | `ComponentType<{ className?: string }>` | An icon before the name, optional |
| | `modules` | `NavModuleItem[]` | Its modules, at most five: a phone shows five |
| `NavModuleItem` | `id`, `label` | `string` | The module and its name |
| | `icon` | `ComponentType<{ className?: string }>` | Its icon, required: a collapsed panel and the bottom navigation of a phone show it |
| | `tabs` | `NavTabItem[]` | Its tabs, optional |
| | `badge` | `string \| number` | A counter; a `0` or an empty string is not drawn |
| | `badgeTone` | `"count" \| "signal"` | What the number says: `"count"`, the default, only counts, grey by the name and in the main color on the icon; `"signal"` calls to look, and is red in both places |
| `NavTabItem` | `id`, `label` | `string` | The tab and its name |
| | `badge` | `string \| number` | A counter; a `0` or an empty string is not drawn |

An icon is a component, such as an icon of `@verstat/ui/icons`: `icon: CalendarDays`.

A name takes one line, and one too long for its place ends in an ellipsis: in the side panel, in the header, the bottom navigation and the system menu of a phone. The narrowest place is the bottom navigation, 64 px.

## Variants

- **Expanded**, about 256 px wide: the full logo, the top slot, the workspaces, their modules and the tabs of the active module, the bottom slot, and the button that collapses the panel.
- **Collapsed into a navigation rail**, about 72 px wide: the compact logo, the icons of the modules with their names as tooltips, what the slots draw for the rail, and the button that expands the panel.

## Behavior

- **The button at the bottom** collapses and expands the panel. Its labels come from the kit's own dictionary, `sidebar.collapse` and `sidebar.expand` of the namespace `ui`: the panel reads no namespace of the application.
- **The state is kept** in `localStorage` under `<storagePrefix>_sidebar_collapsed`, with the prefix that `configureBrand` sets, unless the application controls it with `collapsed`. Collapsing is the panel's own task: `AppShell` passes no state of it.
- **The logo stands on the line of the icons** in the rail, and at the left edge of the slot under it in the expanded panel. While the panel changes its width, the logo keeps its size and its place, and the edge of the panel uncovers it. Which logo it is: `node_modules/@verstat/ui/docs/components/logo.md`.
- **A degenerate level is not drawn:** with one workspace there is no header of an accordion at all, and its modules take its place.
- **The header of a workspace** folds and unfolds its modules, and navigates nowhere. The accordion of the active workspace is open, and the accordion of a workspace that becomes active opens.
- **Where one is:** the active module lies on the ground as a raised panel, with the main color on its icon alone; a stroke marks its active tab. For a screen reader, the innermost of the two has `aria-current="page"`. In the rail, a hairline divides the workspaces.
- **An empty slot takes no room:** a slot that draws nothing, such as a function that gives `null` in the rail, gets no wrapper and no margin.
