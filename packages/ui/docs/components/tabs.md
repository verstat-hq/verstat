---
type: component
description: Tabs — a strip of tab buttons that switches a value and renders no content, underlined or segmented, with the keyboard of the WAI-ARIA Tabs pattern. Read before you add tabs whose content something else renders, such as a router; tabs with their panels are TabView.
---

# Tabs

A strip of tabs that switches between the views of a page. A choice of which records of one list are shown is a `SegmentedControl`: `node_modules/@verstat/ui/docs/choosing.md`.

> **It is only the strip of buttons.** It doesn't show the content of the tabs and knows nothing about it. When the panels are sibling blocks of one tree, use `TabView`, `node_modules/@verstat/ui/docs/components/tab-view.md`: it ties each button to its panel for a screen reader and keeps all the panels mounted. A bare `Tabs` is for when something else renders the content: for example, the tabs are routes, and the router puts in the panel.

## Examples

```tsx
import { type TabItem, Tabs } from "@verstat/ui";
```

### Underlined, the default

```tsx
const items: TabItem[] = [
  { id: "all", label: "All records" },
  { id: "active", label: "Active", badge: 4 },
  { id: "completed", label: "Completed" },
];

<Tabs items={items} defaultValue="all" onChange={(value) => console.log(value)} />
```

### Segmented

```tsx
<Tabs items={items} defaultValue="active" variant="segmented" size="sm" />
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `items` | `TabItem[]` | required | The tabs |
| `value` | `TabValue` | — | The selected tab (controlled mode) |
| `defaultValue` | `TabValue` | the first tab | The tab selected at the start (uncontrolled mode) |
| `onChange` | `(value: TabValue, item: TabItem) => void` | — | Called when the tab changes |
| `baseId` | `string` | — | The base of the ids that tie the buttons to the panels (`aria-controls`). `TabView` passes it; a bare strip has nothing to point to |
| `variant` | `"underline" \| "segmented"` | `"underline"` | The look of the strip |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The size of the tabs |
| `fullWidth` | `boolean` | `false` | Stretches the tabs to the width of the container |
| `className` | `string` | — | Classes of the outer element |
| `id` | `string` | generated | The id of the outer element |

The ref goes to the outer element, a `<div>`. `TabValue` is `string | number`.

### `TabItem`

| Field | Type | Meaning |
|---|---|---|
| `id` | `TabValue` | The value of the tab |
| `label` | `ReactNode` | The label |
| `badge` | `ReactNode` | A counter after the label; a `0` or an empty value is not drawn |
| `icon` | `ComponentType<{ className?: string }>` | An icon before the label |
| `disabled` | `boolean` | The tab can't be selected, and the keyboard skips it |
| `data` | `T` | Data of the caller, given back with the item in `onChange` |

## Variants

- `variant="underline"` — tabs over a line, the active one underlined.
- `variant="segmented"` — tabs in a rounded track, the active one raised in it.
- `size`: `sm`, `md` and `lg`; `fullWidth` stretches the tabs evenly.

## The keyboard

The strip is **one tab stop**: `Tab` brings the focus to the active tab; then the arrows `←` and `→` switch, wrapping around the edge, and `Home` and `End` go to the first tab and the last. Disabled tabs are skipped. The selection follows the focus: no `Enter` is needed after an arrow.

## Behavior

- A long strip scrolls sideways, and the active tab is scrolled to its middle.
- The strip is a `tablist`, labeled by `ui:nav.tabs` of the kit's dictionary; each tab is a `tab` with `aria-selected`.
