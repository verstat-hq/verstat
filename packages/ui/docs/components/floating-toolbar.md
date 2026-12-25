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
    { icon: ChevronLeft, label: t("previous"), onClick: prev, disabled: index === 0 },
    { icon: ChevronRight, label: t("next"), onClick: next, disabled: index === total - 1 },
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
| `disabled` | `boolean` | — | The button is disabled and drops out of the moves of the arrows |

### `ToolbarPrimaryAction`

`ToolbarAction` plus one field, `iconOnly?: boolean`. With `iconOnly: true` the label isn't shown on the button, but stays its accessible name and its hint. The icon is required then, and the types show it: without the icon, the button would be empty.

```tsx
primaryAction={{ icon: Plus, label: t("book"), onClick: create, iconOnly: true }}
```

Whether to hide the label is the caller's decision: for example, when the middle of the panel lacks room.

## Decisions the code doesn't show

**The toolbar decides nothing.** It draws what it is given and calls the callbacks. Multi-selection, the page of a record, a plain list are, for it, just different sets of props; replacing one set with another, or drawing a second toolbar, is the caller's business. So the API has neither a selection nor modes: the component that knows about the list and its checkboxes gives the toolbar the cross, "3 selected" and its own actions itself.

**The primary action is a prop of its own, not a flag in the array.** The place of an action is set by the prop it was put into. A flag would allow two primary actions, and a prop of its own doesn't. For the same reason ⋯ is a `hiddenActions` of its own rather than a number of visible actions: a number ties the visibility to the order, and a reordered action would silently move into the menu.

**The search is the one built-in mechanism.** The magnifier expands into a field across the whole panel, and the toolbar keeps that state itself. Not the text: it comes in `searchValue` and goes out through `onSearch`. **Collapsing is not clearing:** the arrow and Escape only collapse the field — the user may have collapsed it to set up the filters. The cross inside the field clears it (`clearable` of `Input`); there is no separate cross next to it, and the system cross of `type="search"` isn't drawn: the field is declared `text`, with the keyboard of a search. While the text isn't empty, the magnifier has a dot: the field is collapsed, but the filter by the text acts.

**The place is held by sticking to the bottom of the container** (`position: sticky`). In a short container the toolbar stands at its end. In a long scrolling one it holds to the bottom edge of the scrolling area, and at the end it stands after the last row without covering it (WCAG 2.4.11). On a phone `AppShell` scrolls the page, and its navigation covers the bottom of the window: a toolbar of the page holds to the top of the navigation, by the height the shell gives in `--app-shell-bottom`, and goes down while the keyboard hides the navigation. In a container that scrolls itself — a card, a list with an area of its own, a sheet, a dialog — it holds to the edge of the container; it finds such a container above it itself, and the caller says nothing. Across the width it stands at the center of the container, not of the window: a toolbar centered on the window shifted by half of the side menu on a desktop.

**Nothing wraps or shrinks across the width, the text of the state included.** The width is the caller's responsibility: what is visible and what goes into ⋯, it decides through `actions` and `hiddenActions`. Shrinking the text of the state was tried: it was cut from its end, and in a narrow container "Selected: 2" became "Sel…" — losing exactly what the text stands there for. The panel gets the width of the container minus 16 px, 8 on each side; a button of an icon is 40 px, a gap is 4, and "back", the magnifier and ⋯ spend this room on a par with the actions. Measured with Ukrainian labels: the panel of a list (the magnifier, two actions, ⋯, "+ Book") takes 286 px; multi-selection (the cross, "1 selected", "Select all", ⋯, "Lend") 317; the page of a record ("back", "5 of 18", two arrows, ⋯, "Lend") 330. A container inside the `main` of a phone 360 px wide, where `main` has 16 px of padding on each side, gives the panel 312 px, and the page of a record doesn't fit there; at 390 it gives 342, and it fits.

**What doesn't fit, scrolls in the middle, and the edges are fixed.** "Back" and the primary action stay in place: they are what the panel stands for. The text of the state, the magnifier, the actions and ⋯ move sideways in their own block. There is no scrollbar, and no hint that the row goes on. It is a way out, not a way to fit more: the caller first moves the extra into `hiddenActions` or hides the label of the primary action (`iconOnly`). The scrolling block has an inner padding: scrolling clips everything that goes beyond the block, and without the padding the badge above a button and the ring of the focus would be cut off.

**The look comes from the kit, not from buttons of its own.** The buttons are `IconButton` and `Button`: one height, one rounding, `rounded-control`. Round buttons weren't taken: `IconButton` forbids a round button next to a rectangular one. The panel is `rounded-container`, an opaque `bg-surface`, the shadow of Elevation 3, like the other floating panels.

**The keyboard follows the Toolbar pattern of WAI-ARIA APG.** One stop of Tab for the whole panel, then the arrows, Home and End; disabled buttons are skipped. Coming back to the panel, one lands where the focus was. When the search collapses, the focus returns to the magnifier.

**The ⋯ menu opens upward,** as there is no room below the toolbar. It is the menu of the kit, `node_modules/@verstat/ui/docs/components/menu.md`: a panel on a wide screen, a sheet on a phone.

## What the component doesn't do

- **It doesn't react to scrolling**: it doesn't slide away or collapse. That was decided against for the first version.
- **It knows nothing of the shell of the application but the height of its navigation,** one variable of CSS, `node_modules/@verstat/ui/docs/components/app-shell.md`. Without a shell the variable is zero, and the toolbar holds to the bottom of the window.
- **It doesn't show unsaved changes**: that is for a later iteration.
