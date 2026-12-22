---
type: component
description: MobileSubTabBar — the bar of the tabs of the active module on a phone, a part of the frame of AppShell with no slots, segmented or underlined, which scrolls sideways and brings the active tab to its middle. Read before you change the tabs of a module on a phone.
---

# MobileSubTabBar

The bar of the tabs of the active module on a phone, right under `MobileTopHeader`. It scrolls sideways when the tabs don't fit. `AppShell` draws it with the tabs of the active module: `node_modules/@verstat/ui/docs/components/app-shell.md`. The tabs are the items of `DesktopSidebar`: `node_modules/@verstat/ui/docs/components/desktop-sidebar.md`.

## In the frame of the navigation

The bar is one of the six parts of the frame of `AppShell`, the row of a phone under its header.

- **The frame keeps here:** the tabs of the active module, from the tree the application gives; a module with one tab or none has no bar.
- **No slots:** the bar draws only the tabs it is given.

## Examples

```tsx
import { MobileSubTabBar } from "@verstat/ui";

<MobileSubTabBar
  tabs={[
    { id: "calendar", label: "Calendar" },
    { id: "list", label: "List", badge: "12" },
  ]}
  activeTabId="list"
  onSelectTab={(tabId) => console.log(tabId)}
/>
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `tabs` | `NavTabItem[]` | — | The tabs to show |
| `activeTabId` | `string` | — | The id of the active tab |
| `onSelectTab` | `(tabId: string) => void` | required | Called when the user taps a tab |
| `variant` | `"segmented" \| "underline"` | `"segmented"` | The look of the bar: segments on a common track, or text tabs with an underline |
| `className` | `string` | — | Classes of the strip of tabs |

## Variants

- `segmented` — segments on a common track, the active one raised on it.
- `underline` — plain text tabs, the active one underlined in the accent color.

## Behavior

- **With one tab or none, the bar is not drawn:** there is nothing to switch.
- **Scrolling to the active tab.** When the page opens, and whenever `activeTabId` changes, the bar scrolls smoothly so that the active tab stands in its middle.
- **A counter** of `0` is not drawn.
- The strip is a `nav`, labeled for a screen reader by `nav.moduleTabs` of the kit's dictionary.
