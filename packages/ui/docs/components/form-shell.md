---
type: component
description: FormShell — the adaptive container of a form, a DialogShell that doesn't close by accident by default and shows an alert about a failed submission, a Modal on a desktop and a BottomSheet on a phone; with useOverlayState, which lets its exit animation play. Read before you open a form in an overlay.
---

# FormShell

The adaptive container of a form: `Modal` on a desktop, `BottomSheet` on a phone.

The choice between `Modal` and `BottomSheet` is made by `DialogShell`, `node_modules/@verstat/ui/docs/components/dialog-shell.md`, and `FormShell` is its special case: `persistent` is `true` by default, and there is an alert about a failed submission, `error`. The other properties are the same, `showCloseButton` and `modalSize` included. `DialogShell` chooses by the layout mode of the environment, `useLayoutMode()`, the same rule that `AppShell` and `Select` follow, so the behavior is consistent, and a `FormShell` needs an `EnvironmentProvider` above it, and throws without one: `node_modules/@verstat/ui/docs/environment.md`.

## Examples

```tsx
import { FormShell, useOverlayState } from "@verstat/ui";
```

### With `useOverlayState`, recommended

```tsx
const editForm = useOverlayState<string>();

// The button that opens it
<Button onClick={() => editForm.open(recordId)}>Edit</Button>

// The form
{editForm.canRender && (
  <FormShell
    open={editForm.isActive}
    onClose={editForm.close}
    onExited={editForm.onExited}
    title="Edit the record"
    primaryAction={{ label: "Save", onClick: handleSave }}
    secondaryAction={{ label: "Cancel", onClick: editForm.close }}
    error={saveError}
  >
    <RecordForm recordId={editForm.data!} />
  </FormShell>
)}
```

### A plain use

```tsx
<FormShell
  open={isOpen}
  onClose={() => setIsOpen(false)}
  title="New record"
  primaryAction={{ label: "Save", onClick: handleSave }}
  secondaryAction={{ label: "Cancel", onClick: () => setIsOpen(false) }}
>
  <form>...</form>
</FormShell>
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `open` | `boolean` | required | Open or closed |
| `onClose` | `() => void` | required | Called on closing |
| `title` | `string` | — | The title |
| `persistent` | `boolean` | **`true`** | Blocks accidental closing. On for forms by default |
| `error` | `Error \| null` | — | The submission failed for a reason not tied to a field: the network, the permissions, a failure of the server. An alert at the bottom of the content, above the buttons |
| `showCloseButton` | `boolean \| "auto"` | `"auto"` | The ✕: with `"auto"` it is there with a mouse, and hidden on touch and in `persistent` |
| `modalSize` | `ModalSize` | `"md"` | The width of the modal on a desktop: `sm` · `md` · `lg` · `xl` · `xxl` |
| `primaryAction` | `OverlayAction` | — | The primary button (filled) |
| `secondaryAction` | `OverlayAction` | — | The secondary button (text) |
| `actions` | `ReactNode` | — | The actions, whole, of your own; they override the shortcuts |
| `onExited` | `() => void` | — | Called after the exit animation, for `useOverlayState` |
| `children` | `ReactNode` | required | The content. The window pads it itself, below too, with actions and without: it needs no bottom padding of its own |

## A way out without saving

**Give a form an action that leaves it without saving.** `FormShell` is `persistent` by default, so Esc, a click on the backdrop and a swipe don't close it, and the ✕ isn't there: only its actions lead out. With `primaryAction` alone a person who opened the form by mistake can only save it. The kit doesn't stop such a form: the choice is the application's.

- The usual way: `secondaryAction` with "Cancel", as in the examples above. If leaving would lose what was entered, ask first, with `useConfirm`: `node_modules/@verstat/ui/docs/components/confirm.md`.
- For a form with nothing to lose, such as a filter: `persistent={false}`. Then it closes by Esc, by the backdrop and by a swipe, and has a ✕ with a mouse.
- With `actions` of your own, the way out is yours to put there.

## Behavior

- **The layout of a desktop:** a `Modal`, at the center of the screen.
- **The layout of a phone:** a `BottomSheet`, at the bottom of the screen.
- **`persistent={true}`**: Esc, a click on the backdrop and a swipe don't close it. On a desktop the modal shakes.
- **`error`**: the alert stays until the caller takes the error away. A toast doesn't suit here: it goes away after a few seconds, while the person is looking at the fields. Its text is common, from the kit's dictionary, `ui:formShell.submitFailed`: what was entered is intact, and the attempt can be repeated.

## With `useOverlayState`

`useOverlayState` solves the problem of an unmount that comes too early:

```
open(data)  → isActive=true,  canRender=true    // the overlay is visible
close()     → isActive=false, canRender=true    // the closing animation plays
onExited()  → isActive=false, canRender=false   // unmounting
```
