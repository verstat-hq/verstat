---
type: component
description: BottomSheet — the mobile modal container that slides up from the bottom of the screen, on vaul, with its title, content and actions, a persistent mode, the swipe that closes it, the keyboard of the screen kept clear, and a sheet inside a sheet that keeps its parent mounted. Read before you open a sheet on a phone, or put a form into one.
---

# BottomSheet

The mobile modal container that slides up from the bottom of the screen.

## Examples

```tsx
import { BottomSheet } from "@verstat/ui";

// A plain list
<BottomSheet open={isOpen} onClose={() => setIsOpen(false)} title="Choose an option">
  <ul>
    {options.map((o) => <li key={o.id}>{o.name}</li>)}
  </ul>
</BottomSheet>

// A form with the buttons of the shortcuts
<BottomSheet
  open={isOpen}
  onClose={() => setIsOpen(false)}
  title="New record"
  persistent={hasUnsavedChanges}
  primaryAction={{ label: "Save", onClick: handleSave }}
  secondaryAction={{ label: "Cancel", onClick: handleCancel }}
>
  <form>...</form>
</BottomSheet>
```

## Anatomy

The sheet is a container of three parts, one under another, below the handle by which it is dragged. A part that isn't given takes no place.

1. **Title** — `title`, with the ✕ in its row. It is shown whole: a long one wraps, and a word longer than the line, such as a link in a name, breaks.
2. **Content** — `children`. The only part that scrolls, and its padding scrolls with it: below the same as at the sides, 16 px, with actions and without. Without actions the content stands at the edge of the screen, and its padding there is no less than the safe area. The content needs no bottom padding of its own.
3. **Actions** — `primaryAction` and `secondaryAction`, or `actions`, under a line.

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `open` | `boolean` | required | Open or closed |
| `onClose` | `() => void` | required | Called on closing |
| `title` | `string` | — | The title |
| `persistent` | `boolean` | `false` | Blocks every way of closing |
| `showCloseButton` | `boolean \| "auto"` | `"auto"` | Shows the ✕. `"auto"` shows it with `pointer: fine` and outside `persistent` |
| `primaryAction` | `BottomSheetAction` | — | The primary button (filled) |
| `secondaryAction` | `BottomSheetAction` | — | The secondary button (text) |
| `actions` | `ReactNode` | — | The actions, whole, of your own; they override the shortcuts |
| `onExited` | `() => void` | — | Called when the exit animation has finished, about half a second after the sheet starts to close, whoever closed it, a person or `open={false}` from the code: `useOverlayState` unmounts the sheet with it |
| `children` | `ReactNode` | required | The content |

`ref` leads to the container.

### `BottomSheetAction`

| Field | Type | Default | Meaning |
|---|---|---|---|
| `label` | `string` | required | The text of the button |
| `onClick` | `() => void` | required | Called on a press |
| `loading` | `boolean` | `false` | The loading state: a spinner, and the button is blocked |
| `disabled` | `boolean` | `false` | Disabled |

## Closing

- **A click on the backdrop** — on the dimmed background
- **A swipe down** — a gesture by its velocity
- **The ✕** — the button in the row of the title
- **Escape** — the key

`persistent: true` blocks every one of them.

The sheet comes in 240 ms and goes in 160; with less motion asked for in the settings of the system, it fades instead.

## The focus

An open sheet takes the focus itself, so `Tab` and a screen reader begin in it. It doesn't give it to its first field: a field would raise the keyboard of the phone over the sheet. A field with `autoFocus` keeps it.

On closing, the focus returns to the element that had it when the sheet opened.

## The swipe and the scrolling

- Built on the library **`vaul`**, of the ecosystem of Radix UI primitives.
- A gesture down, by its velocity, brings the sheet down smoothly, without jumps or shifts of its position.
- The scrolling of the background is locked reliably, and nothing scrolls through the sheet (body scroll lock) on iOS Safari.
- If the content is scrolled, the content scrolls, and the gesture that closes the sheet acts at `scrollTop === 0`.

## The keyboard of the screen

When a field in the sheet gets the focus and the keyboard opens, the bottom of the sheet stands on the top of the keyboard, its height is limited by the visible area, and the focused field is scrolled into the visible part of the sheet. The scroll of the page under the sheet is held in place.

The sheet does it by `visualViewport`. The own adjustment of `vaul` (`repositionInputs`) is off: on iOS 26, Safari, opening the keyboard, also scrolls the page under the sheet, and `vaul` took the sheet beyond the top of the screen. So the position isn't computed from heights but measured: the sheet is moved by as much as its bottom has drifted from the bottom of the visible area.

Checked in the simulator of an iPhone 17 Pro with iOS 26.5: a numeric field and a text field, the move to the next field by the button of the keyboard, closing the keyboard, the page scrolled and not, after a nested sheet of a choice.

## Nesting: a sheet over a sheet

A form opens a form — such as creating an option right from a select of another form. It is **an ordinary path**, not a rarity, and the parent sheet has no right to unmount meanwhile: the user would lose everything entered — exactly what the "+" of the select is there to spare.

The nesting is found **by itself**: `BottomSheet` puts into a context the mark "we are inside a sheet", and a sheet opened from a form inside another one switches to `Drawer.NestedRoot` by itself. The caller passes nothing: a forgotten prop would break the parent silently.

The context is about sheets only, not about overlays in general: `NestedRoot` requires a parent `Drawer`, and turning it on inside a modal would crash `vaul`. On a desktop, Radix stacks the dialogs itself.

Checked on three levels, a form → the form of an option → the form of its category, in both form factors: the parent stays mounted, the entered text is in place after the child form closes, and the created value comes back up.
