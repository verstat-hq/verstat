---
type: component
description: MobileBottomNav — the bottom navigation of a phone, up to five modules of the current workspace with their counters, and the handle and the swipe up that open the system menu. Read before you change the navigation of a phone.
---

# MobileBottomNav

The bottom navigation of a phone, `layoutMode === "mobile"`: the modules of the current workspace. It stands in the flow of the layout (`shrink-0`), with no `position: fixed`: the column of `AppShell`, as high as the screen, holds it at the bottom. `AppShell` draws it: `node_modules/@verstat/ui/docs/components/app-shell.md`. Its modules are the items of `DesktopSidebar`: `node_modules/@verstat/ui/docs/components/desktop-sidebar.md`.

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

- **Up to five modules** of the current workspace, with no central button of an action; the modules after the fifth are not shown.
- **The handle `—`** at the top tells the user that the panel can be swiped up. A swipe up of more than 40 px, or a tap on the handle, opens the system menu, `SystemMenuSheet`.
- **A short vibration** confirms the swipe on a phone that supports it, `navigator.vibrate(15)`.
- **A counter** of `0` is not drawn.
- The handle is labeled for a screen reader by `nav.openSystemMenuSwipe` of the kit's dictionary.
