---
type: component
description: FloatingToolbar — a floating panel of actions at the bottom of the component that plugs it in, with "back", a text of the state, a search that expands into a field, actions of one icon, a ⋯ menu and one primary action; it decides nothing, sticks to the bottom of its container and leaves its width to the caller. Read before you give a list, a card, a sheet or a form a panel of actions.
---

# FloatingToolbar

A floating panel of actions. The component that needs it plugs it in — a list, a card, a sheet, a form — and it stands **at the bottom of that component**.

Its buttons are `IconButton` and `Button`: `node_modules/@verstat/ui/docs/components/icon-button.md` and `node_modules/@verstat/ui/docs/components/button.md`.

## Examples

```tsx
import { FloatingToolbar, type ToolbarAction } from "@verstat/ui";
```

The toolbar is put as **the last child** of the container it must stay inside.

If the content is shorter than the container, the toolbar stands right under it, not at the bottom edge. To press it to the bottom, the container is made a column, and the toolbar gets `className="mt-auto"`: the outer margins are the caller's business.

```tsx
<div className="flex h-full flex-col overflow-y-auto">
  {rows}
  <FloatingToolbar className="mt-auto" {...toolbarProps} />
</div>
```

```tsx
// A list: the search, the visible actions, ⋯ and the primary action
<div>
  {books.map(renderRow)}
  <FloatingToolbar
    onSearch={setQuery}
    searchValue={query}
    actions={[
      { icon: SlidersHorizontal, label: t("filters"), onClick: openFilters, badge: activeFilters },
      { icon: ArrowUpDown, label: t("sort"), onClick: cycleSort },
    ]}
    hiddenActions={[{ icon: Download, label: t("export"), onClick: exportAll }]}
    primaryAction={{ icon: Plus, label: t("book"), onClick: create }}
  />
</div>

// Multi-selection: the same toolbar with another set of props, which the list itself gives
<FloatingToolbar
  leadingAction={{ icon: X, label: t("clearSelection"), onClick: clearSelection }}
  status={t("selected", { count: selected.size })}
  actions={[{ icon: CheckCheck, label: t("selectAll"), onClick: selectAll }]}
  hiddenActions={[{ icon: Tag, label: t("addTag"), onClick: addTag }]}
  primaryAction={{ label: t("lend"), onClick: lend }}
/>

// The page of a record: "back" and the position in the list
<FloatingToolbar
  leadingAction={{ icon: ArrowLeft, label: t("backToList"), onClick: back }}
  status={`${index + 1} of ${total}`}
  actions={[
    { icon: ChevronLeft, label: t("previous"), onClick: prev, disabled: index === 0 && t("isFirst") },
    { icon: ChevronRight, label: t("next"), onClick: next, disabled: index === total - 1 && t("isLast") },
  ]}
/>
```

The icons come from `@verstat/ui/icons`.

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `leadingAction` | `ToolbarIconAction` | — | On the left: "back" or a cross. What happens is the caller's decision |
| `status` | `string` | — | The text of the state: "3 selected", "5 of 18". Announced as a status, with digits of one width. It doesn't shrink: the caller chooses its length |
| `onSearch` | `(value: string) => void` | — | Given, the panel has a magnifier. It gets every change of the string, clearing (`""`) included |
| `searchValue` | `string` | `""` | The text of the search. The toolbar doesn't keep it; a non-empty one puts a dot on the magnifier and its text into the magnifier's name |
| `searchPlaceholder` | `string` | `ui:searchPlaceholder` | The placeholder of the search field: what is searched here |
| `actions` | `ToolbarIconAction[]` | `[]` | The visible actions, an icon each |
| `hiddenActions` | `ToolbarAction[]` | `[]` | The actions in the ⋯ menu. Empty, there is no ⋯ button |
| `primaryAction` | `ToolbarPrimaryAction` | — | The primary action: one, on the right, fixed. With its label; `iconOnly: true` leaves the icon alone |
| `label` | `string` | `ui:toolbar.label` | The label of the panel for a screen reader |

`ui:` names a key of the kit's dictionary. The other properties of a `div` and `ref` go to the outer layer, which holds the place; the panel itself, with `role="toolbar"`, is inside it.

With nothing given, the toolbar isn't drawn.

### `ToolbarAction`

| Field | Type | Default | Meaning |
|---|---|---|---|
| `label` | `string` | required | **Always required**, even when only the icon is visible: the accessible name and the hint come from it |
| `icon` | `LucideIcon` | — | The component of the icon. Required in `leadingAction` and `actions` (`ToolbarIconAction`), not in `hiddenActions` and `primaryAction` |
| `onClick` | `() => void` | required | What happens |
| `badge` | `number` | — | A number on the button. Zero isn't shown; above 99, "99+" |
| `disabled` | `boolean \| string` | — | It can't be done now. A string says why: in a hint of the button, by a hover, by the focus and by a press, or under the name in the ⋯ menu. Such a button stays in the moves of the arrows; one with `true` drops out of them |

### `ToolbarPrimaryAction`

`ToolbarAction` plus one field, `iconOnly?: boolean`. With `iconOnly: true` the label isn't shown on the button, but stays its accessible name and its hint. The icon is required then, and the types show it: without the icon, the button would be empty.

```tsx
primaryAction={{ icon: Plus, label: t("book"), onClick: create, iconOnly: true }}
```

Whether to hide the label is the caller's decision: for example, when the middle of the panel lacks room.

## Behavior

**The toolbar decides nothing.** It draws what it is given and calls the callbacks. Multi-selection, the page of a record and a plain list are different sets of props: the component that knows about the list and its checkboxes gives the toolbar the cross, "3 selected" and the actions itself.

**The place of an action is set by the prop it is put into:** one `primaryAction` at the right, `hiddenActions` in the ⋯ menu.

**The search** expands from the magnifier into a field across the whole panel, and the toolbar keeps that state itself. The text is the caller's: it comes in `searchValue` and goes out through `onSearch`. The phone doesn't correct what is typed there: a name or a number isn't a word of its dictionary. **Collapsing is not clearing:** the arrow and Escape only collapse the field, and the cross inside the field clears it. While the text isn't empty, the magnifier has a dot: the field is collapsed, but the filter by the text acts.

**It sticks to the bottom of its container.** In a short container it stands at its end. In a long scrolling one it holds to the bottom edge of the scrolling area, and at the end it stands after the last row without covering it. On a phone a toolbar of the page holds to the top of the navigation of `AppShell`, and goes down while the keyboard hides the navigation. In a container that scrolls itself — a card, a list with an area of its own, a sheet, a dialog — it holds to the edge of the container, which it finds itself. Across the width it stands at the center of the container, not of the window.

**Nothing wraps or shrinks across the width, the text of the state included.** The caller decides what is visible and what goes into ⋯. The panel may take the width of the container minus 16 px, 8 on each side; a button of an icon is 44 px under a finger and 36 under a mouse, a gap is 4, and "back", the magnifier and ⋯ take their room on a par with the actions. In `main` of a phone 360 px wide, with its padding of 16 px, that is 312 px.

**What doesn't fit, scrolls in the middle, and the edges are fixed.** "Back" and the primary action stay in place; the text of the state, the magnifier, the actions and ⋯ move sideways. Nothing hints that the row goes on, so it is a way out, not a way to fit more: first move the extra into `hiddenActions`, or hide the label of the primary action, `iconOnly`.

**The keyboard:** one stop of Tab for the whole panel, then the arrows, Home and End; a disabled button is skipped, unless it says why. Coming back to the panel, one lands where the focus was. When the search collapses, the focus returns to the magnifier.

**The ⋯ menu opens upward.** It is the menu of the kit, `node_modules/@verstat/ui/docs/components/menu.md`: a panel on a wide screen, a sheet on a phone.

## What the component doesn't do

- **It doesn't react to scrolling**: it doesn't slide away or collapse.
- **It knows nothing of the shell of the application but the height of its navigation,** one variable of CSS, `node_modules/@verstat/ui/docs/components/app-shell.md`. Without a shell the variable is zero, and the toolbar holds to the bottom of the window.
- **It doesn't show unsaved changes.**
