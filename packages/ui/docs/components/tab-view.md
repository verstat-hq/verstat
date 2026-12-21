---
type: component
description: TabView — tabs together with their panels, which are all mounted at once or rendered lazily, each panel tied to its button for a screen reader. Read before you split a screen or a form into tabs.
---

# TabView

Tabs together with their panels: a `Tabs` strip plus the content, tied to it for a screen reader. Use `TabView` when the panels are sibling blocks of one tree; a bare `Tabs`, `node_modules/@verstat/ui/docs/components/tabs.md`, stays for when something else renders the content: for example, the tabs are routes, and the router puts in the panel.

## The panels are all mounted at once

An inactive panel is hidden by the `hidden` attribute, not unmounted. This is not an optimization but a condition of correctness for forms: a field registers in its form when it mounts, so unmounting a panel would take an edit on the next tab out of the body of the request, and a required field out of the check on the client.

What follows in practice: **the value of a control on a closed tab doesn't go anywhere**, and the state of the form doesn't depend on where the user is looking.

## Examples

```tsx
import { type TabItem, TabView } from "@verstat/ui";
```

### Uncontrolled

```tsx
const items: TabItem[] = [
  { id: "main", label: "Main" },
  { id: "contacts", label: "Contacts", badge: 2 },
];

<TabView items={items} defaultValue="main">
  <TabView.Panel id="main">…</TabView.Panel>
  <TabView.Panel id="contacts">…</TabView.Panel>
</TabView>
```

### Controlled: the value lives anywhere, in the route too

```tsx
<TabView
  items={items}
  value={searchParams.get("tab") ?? "main"}
  onChange={(id) => setSearchParams({ tab: String(id) })}
>
  …
</TabView>
```

### Lazy content

With `mount="lazy"`, the content of a panel appears when its tab is opened for the **first** time, and is not unmounted after that: leave for the next tab and come back, and it is the same block, without another trip to the network.

```tsx
<TabView items={items} defaultValue="main">
  <TabView.Panel id="main">
    {/* fields: they live all the time */}
    <MainFields />
  </TabView.Panel>
  <TabView.Panel id="history" mount="lazy">
    <HistoryList recordId={recordId} />
  </TabView.Panel>
</TabView>
```

**Fields don't get `lazy`.** A field whose tab was never opened doesn't register in the form, and only the server checks that it is required. `lazy` is for heavy self-contained blocks with their own requests.

If a restart on every opening is what you need — a rare case, when a block must show fresh data — keep `eager` and write the condition inside the panel yourself (`{tab === "history" && <HistoryList … />}`).

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `items` | `TabItem[]` | required | The tabs of the strip: `id`, `label`, `badge`, `icon`, `disabled` |
| `children` | `ReactNode` | required | The panels, `<TabView.Panel>` |
| `value` | `TabValue` | — | The active tab (controlled mode) |
| `defaultValue` | `TabValue` | the first tab | The tab active at the start (uncontrolled mode) |
| `onChange` | `(value: TabValue, item: TabItem) => void` | — | Called when the tab changes |
| `variant` | `"underline" \| "segmented"` | `"underline"` | The look of the strip |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The size of the strip |
| `fullWidth` | `boolean` | `false` | Stretches the tabs to the width |
| `className` | `string` | — | Classes of the outer container |
| `panelsClassName` | `string` | — | Classes of the container of the panels |

`TabItem`, `TabValue` and the variants of the strip are those of `Tabs`.

### `TabView.Panel`

| Property | Type | Default | Meaning |
|---|---|---|---|
| `id` | `TabValue` | required | The `id` of a tab in `items`; a panel without a match is an error |
| `children` | `ReactNode` | required | The content of the tab |
| `mount` | `"eager" \| "lazy"` | `"eager"` | `lazy`: render the content when the tab is first opened, and don't unmount it after that |
| `className` | `string` | — | Classes of the panel, applied while it is active |

## Accessibility

- The button of a tab points to its panel with `aria-controls`, and the panel to its button with `aria-labelledby`.
- The strip is one tab stop: inside it, `←` and `→` switch, `Home` and `End` go to the edges, and the selection follows the focus.
- The active panel is focusable (`tabIndex={0}`), so from the strip the focus goes into the content, not past it.

## Errors

- A `<TabView.Panel>` outside a `<TabView>` throws.
- A `<TabView.Panel>` whose `id` is not in `items` throws: nothing could show it, since it has no button, and keeping quiet would hide its content forever.

## What the component doesn't do

Nothing that needs knowledge of forms: the counter of errors on a tab and the switch to the first invalid tab belong to the code that lays out the form, which passes the ready number into the `badge` of the item.
