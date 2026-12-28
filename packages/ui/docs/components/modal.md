---
type: component
description: Modal — the modal container of a desktop, on Radix Dialog, with a trap of the focus, a locked background, animations, stacking, five widths, its title, content and actions, and a persistent mode that shakes instead of closing; its properties mirror BottomSheet. Read before you open a modal dialog on a desktop.
---

# Modal

The modal container of a desktop, with a trap of the focus, a locked scrolling of the background, animations of the entry and the exit, and stacking: nested modals work.

Its properties have the names of those of `BottomSheet`, `node_modules/@verstat/ui/docs/components/bottom-sheet.md`. What has to be a window on a wide screen and a sheet on a phone is a `DialogShell` or a `FormShell`.

## Examples

```tsx
import { Modal } from "@verstat/ui";
```

### The basic one

```tsx
<Modal open={isOpen} onClose={() => setIsOpen(false)} title="Edit the record">
  <p>The content of the modal</p>
</Modal>
```

### With actions

```tsx
<Modal
  open={isOpen}
  onClose={handleClose}
  title="New record"
  primaryAction={{ label: "Save", onClick: handleSave, loading: isSaving }}
  secondaryAction={{ label: "Cancel", onClick: handleClose }}
>
  <form>...</form>
</Modal>
```

### Persistent: accidental closing is blocked

```tsx
<Modal
  open={isOpen}
  onClose={handleClose}
  title="A form with unsaved data"
  persistent
>
  {/* Esc and a click on the backdrop don't close it */}
</Modal>
```

## Anatomy

The modal is a container of three parts, one under another. A part that isn't given takes no place.

1. **Title** — `title`, with the ✕ in its row. It is shown whole: a long one wraps, and a word longer than the line, such as a link in a name, breaks.
2. **Content** — `children`. The only part that scrolls, and its padding scrolls with it: below the same as at the sides, 24 px, with actions and without. The content needs no bottom padding of its own.
3. **Actions** — `primaryAction` and `secondaryAction`, or `actions`, under a line.

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `open` | `boolean` | required | Open or closed |
| `onClose` | `() => void` | required | Called on closing |
| `title` | `string` | — | The title |
| `persistent` | `boolean` | `false` | Blocks closing on Esc and on a click on the backdrop; an attempt shakes the modal |
| `showCloseButton` | `boolean \| "auto"` | `"auto"` | Shows the ✕. `"auto"` shows it only with `pointer: fine`, and hides it in `persistent` |
| `size` | `ModalSize` | `"md"` | The width: `sm` 28rem, compact forms; `md` 32rem; `lg` 40rem, forms with a grid of two columns; `xl` 48rem, complex forms; `xxl` 64rem, content that reads as a table |
| `primaryAction` | `OverlayAction` | — | The primary button (filled) |
| `secondaryAction` | `OverlayAction` | — | The secondary button (text) |
| `actions` | `ReactNode` | — | The actions, whole, of your own; they override the shortcuts |
| `onExited` | `() => void` | — | Called after the exit animation: `useOverlayState` unmounts the modal with it |
| `children` | `ReactNode` | required | The content |

`ref` leads to the container.

### `OverlayAction`

```typescript
interface OverlayAction {
  label: string;
  onClick: () => void;
  loading?: boolean;
  disabled?: boolean;
}
```

## Accessibility

- `role="dialog"`, `aria-modal="true"` (Radix Dialog)
- The title is linked through `aria-labelledby`
- A trap of the focus: Tab doesn't leave the modal
- The focus returns, on closing, to the element that had it when the modal opened, such as the button that was pressed. If the application has moved the focus on by then, it stays there
- The scrolling of the background is blocked
- Closing on Esc, except in `persistent`
- While a panel of the kit is open in the modal, such as the list of a `Select` or a calendar, Esc and a click on the backdrop close only the panel, and the next ones the modal
