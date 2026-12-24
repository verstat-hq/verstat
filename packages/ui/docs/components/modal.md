---
type: component
description: Modal — the modal container of a desktop, on Radix Dialog, with a trap of the focus, a locked background, animations, stacking, five widths, buttons of the footer and a persistent mode that shakes instead of closing; its properties mirror BottomSheet. Read before you open a modal dialog on a desktop.
---

# Modal

The modal container of a desktop, with a trap of the focus, a locked scrolling of the background, animations of the entry and the exit, and stacking: nested modals work.

Its contract mirrors `BottomSheet`, `node_modules/@verstat/ui/docs/components/bottom-sheet.md`: the same names of properties let `DialogShell`, and `FormShell` through it, switch between `Modal` and `BottomSheet` without conversions.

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

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `open` | `boolean` | required | Open or closed |
| `onClose` | `() => void` | required | Called on closing |
| `title` | `string` | — | The title. A word longer than the line, such as a link in a name, breaks |
| `persistent` | `boolean` | `false` | Blocks closing on Esc and on a click on the backdrop; an attempt shakes the modal |
| `showCloseButton` | `boolean \| "auto"` | `"auto"` | Shows the ✕. `"auto"` shows it only with `pointer: fine`, and hides it in `persistent` |
| `size` | `ModalSize` | `"md"` | The width: `sm` 28rem, compact forms; `md` 32rem; `lg` 40rem, forms with a grid of two columns; `xl` 48rem, complex forms; `xxl` 64rem, content that reads as a table |
| `primaryAction` | `OverlayAction` | — | The primary button (filled) |
| `secondaryAction` | `OverlayAction` | — | The secondary button (text) |
| `actions` | `ReactNode` | — | A fully custom footer; it overrides the shortcuts |
| `onExited` | `() => void` | — | Called after the exit animation: `useOverlayState` unmounts the modal with it |
| `children` | `ReactNode` | required | The content. The modal pads its end itself, above the buttons too, so it needs no bottom padding of its own |

`ref` leads to the content of the dialog.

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
- The focus returns to the activator on closing
- The scrolling of the background is blocked
- Closing on Esc, except in `persistent`

## Dependencies

- `@radix-ui/react-dialog`
