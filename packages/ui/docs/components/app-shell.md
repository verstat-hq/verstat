---
type: component
description: AppShell — the shell of an application, the navigation of its workspaces, modules and tabs, as a side panel on a wide screen and as a header, tabs, a bottom navigation and a system menu on a phone, around the working area, which alone scrolls; and the mode in which a screen scrolls itself. Read before you lay out the screens of an application, or give a screen a scroll of its own.
---

# AppShell

The shell of an application. It draws the navigation by the layout mode of the device, `useLayoutMode()`, and the screen of the active module in its working area, `main`:

- on a wide screen, `DesktopSidebar` with `main` beside it;
- on a phone, `MobileTopHeader`, the tabs of the active module in `MobileSubTabBar`, `main`, `MobileBottomNav`, and `SystemMenuSheet`, which the header and the bottom navigation open.

The layout mode comes from the environment, so `AppShell` needs an `EnvironmentProvider` above it: `node_modules/@verstat/ui/docs/environment.md`.

## Examples

```tsx
import { AppShell, EnvironmentProvider, type NavWorkspaceItem } from "@verstat/ui";
import { CalendarDays, ListTodo } from "@verstat/ui/icons";

const workspaces: NavWorkspaceItem[] = [
  {
    id: "work",
    label: "Work",
    modules: [
      { id: "calendar", label: "Calendar", icon: CalendarDays },
      {
        id: "tasks",
        label: "Tasks",
        icon: ListTodo,
        tabs: [
          { id: "open", label: "Open", badge: 3 },
          { id: "done", label: "Done" },
        ],
      },
    ],
  },
];

export function App() {
  return (
    <EnvironmentProvider>
      <AppShell
        workspaces={workspaces}
        activeWorkspaceId="work"
        activeModuleId="tasks"
        activeTabId="open"
        onSelectModule={(workspaceId, moduleId, tabId) => navigate(workspaceId, moduleId, tabId)}
      >
        <div>The screen of the active module</div>
      </AppShell>
    </EnvironmentProvider>
  );
}
```

The items of the navigation, `NavWorkspaceItem`, `NavModuleItem` and `NavTabItem`, are described with the side panel: `node_modules/@verstat/ui/docs/components/desktop-sidebar.md`.

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `workspaces` | `NavWorkspaceItem[]` | required | The whole navigation: the workspaces, their modules and tabs |
| `activeWorkspaceId` | `string` | required | The active workspace. An empty string: none is active, as on a screen outside the workspaces, such as the settings of a tenant or the profile. The side panel and the system menu stay; a phone has no bottom navigation and no tabs then |
| `activeModuleId` | `string` | required | The active module; its label is the title of the header on a phone |
| `activeTabId` | `string` | — | The active tab of the module |
| `mobileTabVariant` | `"segmented" \| "underline"` | `"segmented"` | How the tabs look on a phone: `node_modules/@verstat/ui/docs/components/mobile-sub-tab-bar.md` |
| `onSelectWorkspace` | `(workspaceId: string) => void` | — | Called when the user chooses a workspace in the system menu of a phone. The side panel of a wide screen doesn't call it: it shows every workspace, and a module is chosen with its workspace through `onSelectModule` |
| `onSelectModule` | `(workspaceId: string, moduleId: string, tabId?: string) => void` | — | Called when the user chooses a module, with its first tab, or a tab |
| `tenantSwitcher` | `ReactNode` | — | The switcher of tenants: under the logo of the side panel, and in the system menu |
| `mobileHeaderAccessory` | `ReactNode` | — | A small control in the header of a phone, at its right, such as a compact switcher of versions: `accessory` of `MobileTopHeader`. A wide screen has no header, and doesn't draw it; put the control there into `tenantSwitcher` |
| `hideNavigation` | `boolean` | — | Hides the workspaces, the modules and the tabs: for a user with no tenant yet, or while one is being created |
| `userTile` | `ReactNode` | — | The tile of the user's profile: in the footer of the side panel, and at the top of the system menu |
| `renderUserTile` | `(collapsed: boolean) => ReactNode` | — | Draws the tile by whether the side panel is collapsed; on a wide screen it takes the place of `userTile` |
| `onOpenSearch` | `() => void` | — | Opens the search. Without it, the header of a phone has no magnifier |
| `onSearch` | `(query: string) => void` | — | The search line of the system menu, called with the query as it is typed. Without it, there is no line |
| `children` | `ReactNode` | required | The screen of the active module |
| `className` | `string` | — | Classes of the root |
| `appVersion` | `string` | — | The version of the application, such as `1.3.15`: at the bottom of the side panel and of the system menu |

There is no search until the application gives a handler: a control that looks working and searches nothing promises a function that isn't there.

## Layout

**`main` scrolls, not the page**, in both layouts. The panels stand in the flow around it and don't cover the content.

- **On a phone**, the root is a column exactly as high as the screen, `h-dvh`: the header, the tabs of the module, `main`, the bottom navigation. Only `main` scrolls; the header, the tabs and the navigation are rows of the column, with no `sticky` and no `fixed`.
- **On a wide screen**, the side panel and `main` stand side by side in a root of `h-screen`, and `main` scrolls too.
- **A change of the workspace, the module or the tab** scrolls `main` back to the top.

## Behavior

- **What sticks to the bottom of `main` sits above the navigation by itself**, such as a floating toolbar, `node_modules/@verstat/ui/docs/components/floating-toolbar.md`: `main` ends where the navigation begins, so the content needs no padding for it. When the document scrolled and the navigation was fixed to the window, everything stuck to the bottom of the screen went under the navigation, the floating toolbar among it, and with the keyboard of iOS open the navigation rose into the middle of the screen.
- **The shell takes no floating toolbar.** The component that needs one draws it.
- **A column, not a registry of panels as in Vuetify.** Vuetify computes the padding of `main` from the sizes of the panels registered with it (`--v-layout-*`), since its panels are any components anywhere in the tree. Here the shell draws every panel itself, and the flow of the column does the same work without a registry; an application adds no panels of its own.
- **`dvh`, not `vh`.** On iOS, `100vh` is higher than the visible area while the bars of Safari are expanded, and the navigation at the bottom of the column would go past the edge.
- **What was lost with the scroll of the document.** A tap on the status bar of iOS scrolls only the document to the top, and the bars of Safari collapse only when the document scrolls: on the screens of the shell in a browser, neither works. An installed PWA has no bars of Safari.

## A screen with its own scroll

A table needs an area of its own that scrolls on both axes: its header, its first column and the headers of its groups stick only inside it, `node_modules/@verstat/ui/docs/components/table.md`. Inside a `main` that scrolls, a wrapper that scrolls sideways takes the sticking over, and the sideways scrollbar goes under the last row. So `main` has a second mode, which a screen asks for with `useScreenOwnsScroll()`:

```tsx
import { useScreenOwnsScroll } from "@verstat/ui";

function RecordsScreen() {
  useScreenOwnsScroll(); // `main` no longer scrolls: the screen takes its height
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <RecordsToolbar />
      <div className="min-h-0 flex-1">{/* the table, with its own area of scroll */}</div>
    </div>
  );
}
```

- **While the component that called the hook is mounted,** `main` becomes a column (`flex flex-col overflow-hidden`) with the same padding; the root of the screen stretches to its height with `min-h-0 flex-1`.
- **A bottom without padding, at the screen's request:** with `useScreenOwnsScroll({ bottom: "edge" })`, the shell removes the bottom padding of `main` while the screen is there. So a list on a phone reaches down to the navigation under its floating toolbar. The screen doesn't measure the padding or undo it itself: the padding of `main` is the shell's business.
- **The mode is set by the screen that needs it,** not by the application: screens that don't call the hook scroll in `main`, as before. It is not a flag of a route either: the kit doesn't know the router of the application.
- **Several claims are counted:** when the screen changes, the new one may claim the mode before the old one releases it. Outside the shell, the hook does nothing.
- Its users: a wide screen with a `Table`, and a list of a phone with a `VirtualList` under its floating toolbar, which asks for `{ bottom: "edge" }`.
