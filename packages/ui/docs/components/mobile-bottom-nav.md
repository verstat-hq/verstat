---
type: component
description: MobileBottomNav — the bottom navigation of a phone, a part of the frame of AppShell with no slots — up to five modules of the current workspace with their counters, and the handle and the swipe up that open the system menu. Read before you change the navigation of a phone.
---

# MobileBottomNav

The bottom navigation of a phone, `layoutMode === "mobile"`: the modules of the current workspace. It stands in the flow of its parent (`shrink-0`), with no `position: fixed` of its own: `AppShell` fixes it to the bottom of the window. It keeps clear of the safe areas of the screen, at the bottom and at the sides. `AppShell` draws it: `node_modules/@verstat/ui/docs/components/app-shell.md`. Its modules are the items of `DesktopSidebar`: `node_modules/@verstat/ui/docs/components/desktop-sidebar.md`.

## In the frame of the navigation

The bottom navigation is one of the six parts of the frame of `AppShell`, the last row of a phone.

- **The frame keeps here:** up to five modules of the active workspace, from the tree the application gives, and the handle and the swipe up, which open the system menu.
- **No slots:** the bar draws only the modules it is given. What concerns the whole application goes into the system menu, through its content, and a screen's own actions into the floating toolbar of the component that needs them.

## Examples

```tsx
import { MobileBottomNav } from "@verstat/ui";
import { CalendarDays, ListTodo, Users } from "@verstat/ui/icons";

const modules = [
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "people", label: "People", icon: Users },
  { id: "tasks", label: "Tasks", icon: ListTodo, badge: 3 },
];

<MobileBottomNav
  modules={modules}
  activeModuleId="calendar"
  onSelectModule={(id) => setActiveModule(id)}
  onOpenSystemMenu={() => setSystemMenuOpen(true)}
/>
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `modules` | `NavModuleItem[]` | required | The modules of the current workspace; the first five are shown |
| `activeModuleId` | `string` | required | The active module |
| `onSelectModule` | `(moduleId: string) => void` | required | Called when the user taps a module |
| `onOpenSystemMenu` | `() => void` | — | Opens the system menu: called by a tap on the handle or by a swipe up |
| `className` | `string` | — | Classes of the panel |

## Behavior

- **Up to five modules** of the current workspace, with no central button of an action; the modules after the fifth are not shown. A workspace has at most five modules: in development, `AppShell` writes an error to the console for a workspace with more, `node_modules/@verstat/ui/docs/components/app-shell.md`.
- **The handle `—`** at the top tells the user that the panel can be swiped up. A swipe up of more than 40 px, or a tap on the handle, opens the system menu, `SystemMenuSheet`.
- **A short vibration** confirms the swipe on a phone that supports it, `navigator.vibrate(15)`.
- **The name of a module** takes one line of 64 px, and a longer one ends in an ellipsis.
- **A counter** of `0` is not drawn. It is in the main color, and red with `badgeTone: "signal"`, for a number that calls to look.
- **The active module** has `aria-current="page"`.
- The handle is labeled for a screen reader by `nav.openSystemMenuSwipe` of the kit's dictionary.
